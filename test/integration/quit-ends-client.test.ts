/**
 * #1134: a normal quit ends the sync client and its ghost writes before stopSaving releases the instance lock,
 * so an update hand-off that keeps the process alive (a direct download, up to 120 s) never syncs into the account
 * folder without the lock. Test 1 pins main()'s order in src/cli/main.tsx; test 2 runs that order on the REAL
 * buildStore against the fake server and shows what it keeps: the socket closes, and a remote change made after the
 * quit reaches no client and writes no ghost file.
 */
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { FakeSimperiumServer } from '../fake-simperium/server';
import { buildStore } from '../../src/cli/main';
import { endGhostWrites } from '../../src/core/ghost-store';
import { sendBeforeQuit } from '../../src/core/quit-send';
import { endSyncClient } from '../../src/core/store';

const APP_ID = 'test-app';
const AUTH = { email: 'test@example.com', token: 'test-token' };
const BASE = 'line1\nline2';
const REMOTE = 'line1\nline2\nREMOTE-AFTER-QUIT';

const servers: FakeSimperiumServer[] = [];
const dirs: string[] = [];

afterEach(() => {
  for (const s of servers.splice(0)) {
    s.stop();
    for (const socket of s.openSockets) socket.destroy();
  }
  for (const d of dirs.splice(0)) rmSync(d, { recursive: true, force: true });
});

describe('#1134 the quit ends the sync client before the lock is released', () => {
  it('1: WHEN src/cli/main.tsx is read THEN, after the settleDraftWrites() call that follows the quit send, `endSyncClient(quitStore);` and then `endGhostWrites();` come before `  stopSignalFlush();` and `  stopSaving();`, and before handOffRequested() is read', () => {
    const main = readFileSync('src/cli/main.tsx', 'utf8');
    // Code tokens only: the export scrub rewrites comment ids and leaves this statement unchanged.
    const afterSend = main.indexOf(
      "} catch { /* quit as before */ }\n    try { (await import('../core/editor-write-watch')).settleDraftWrites(); } catch { /* quit as before */ }",
    );
    const end = main.indexOf('\n  endSyncClient(quitStore);\n', afterSend);
    const ghosts = main.indexOf('\n  endGhostWrites();\n', afterSend);
    const flush = main.indexOf('\n  stopSignalFlush();\n  stopSaving();\n', afterSend);
    const handOff = main.indexOf('handOffRequested();', afterSend);
    expect(afterSend).toBeGreaterThan(0);
    expect(end).toBeGreaterThan(afterSend);
    expect(ghosts).toBeGreaterThan(end);
    expect(flush).toBeGreaterThan(ghosts);
    expect(handOff).toBeGreaterThan(flush);
  });

  it('2: WHEN a synced store runs the quit as main() wires it (sendBeforeQuit, endSyncClient, endGhostWrites, stopSaving) THEN the fake server sees `0` open sockets, and a server change to n1 made after that reaches no client and leaves ghosts-note.json byte for byte as it was', { timeout: 20000 }, async () => {
    const server = new FakeSimperiumServer();
    await server.start();
    servers.push(server);
    server.seedBucket(APP_ID, 'note', [{ id: 'n1', data: { content: BASE, creationDate: 1000, deleted: false, modificationDate: 2000, systemTags: [], tags: [] }, version: 3 }]);
    const dir = mkdtempSync(join(tmpdir(), 'snote-f618-'));
    dirs.push(dir);
    const b = buildStore({ dataDir: dir, appId: APP_ID, server: server.url, noteEditDelayMs: 10 }, AUTH, () => {});
    const ghostFile = join(dir, 'ghosts-note.json');
    await vi.waitFor(() => {
      expect(b.store.getState().data.notes.has('n1' as never)).toBe(true);
      expect(existsSync(ghostFile)).toBe(true);
      expect(server.openSockets.size).toBe(1);
    }, { timeout: 5000, interval: 20 });
    const before = readFileSync(ghostFile);

    await sendBeforeQuit(b.store, 1500);
    endSyncClient(b.store);
    endGhostWrites();
    b.stopSaving();

    await vi.waitFor(() => expect(server.openSockets.size).toBe(0), { timeout: 3000, interval: 20 });
    server.serverChange('note', 'n1', { content: REMOTE, creationDate: 1000, deleted: false, modificationDate: 3000, systemTags: [], tags: [] });
    const open = [...(server as unknown as { connections: Set<{ ws?: { readyState: number; OPEN: number } }> }).connections]
      .filter((c) => c.ws && c.ws.readyState === c.ws.OPEN).length;
    expect(open).toBe(0);
    expect(readFileSync(ghostFile).equals(before)).toBe(true);
    b.store.stopSync?.();
  });
});
