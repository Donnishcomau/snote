/**
 * #1127: a held note (an offline edit waiting for the start-up hand-off) gets a chain of catch-up changes.
 * Before: each change cost one state.json write and two ghosts-note.json writes (the #657b save and the change
 * version, which always wrote at once). Now the hand-off gates the note ghost store (src/core/ghost-store.ts
 * `gate()`): state.json still goes before every ghost write (the #657b order), and both are bounded by the
 * 100 ms coalescing window. The chain reaches the client as the fake server's catch-up reply.
 */
import { describe, it, expect, afterEach, vi } from 'vitest';
import { cpSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { basename, join } from 'node:path';
import { tmpdir } from 'node:os';

type Write = { name: string; data: string };
const writes: Write[] = [];
let onWrite: ((w: Write) => void) | null = null;
vi.mock('../../src/core/secure-fs', async (orig) => {
  const m = await orig<typeof import('../../src/core/secure-fs')>();
  return {
    ...m,
    secureWriteFileSync: (p: string, d: string, o?: { durable?: boolean }) => {
      m.secureWriteFileSync(p, d, o);
      const w = { name: basename(p), data: d };
      writes.push(w);
      onWrite?.(w);
    },
  };
});

import { FakeSimperiumServer } from '../fake-simperium/server';
import { buildStore } from '../../src/cli/main';
import { isHeld } from '../../src/core/held-unsynced';
import { FileGhostStore } from '../../src/core/ghost-store';
import { waitHeld } from '../helpers/wait-held';

const APP_ID = 'test-app';
const BASE = 'line1\nline2';
const OFF = 'line1\nline2\nOFF';
const OFFLINE_URL = 'ws://127.0.0.1:9';
const CHAIN = 1000;
const LAST = `line0 ${CHAIN - 1}`;

type Built = ReturnType<typeof buildStore>;
const servers: FakeSimperiumServer[] = [];
const dirs: string[] = [];
const open: Built[] = [];

afterEach(() => {
  onWrite = null;
  for (const b of open.splice(0)) stop(b);
  for (const s of servers.splice(0)) s.stop();
  for (const d of dirs.splice(0)) rmSync(d, { recursive: true, force: true });
});

function tmp(): string {
  const d = mkdtempSync(join(tmpdir(), 'snote-f576-'));
  dirs.push(d);
  return d;
}
function openAt(dataDir: string, url: string): Built {
  const built = buildStore({ dataDir, appId: APP_ID, server: url, noteEditDelayMs: 10 }, { email: 'test@example.com', token: 'test-token' }, () => {});
  open.push(built);
  return built;
}
function stop(b: Built): void {
  const i = open.indexOf(b);
  if (i >= 0) open.splice(i, 1);
  b.stopSaving();
  (b.store.client as unknown as { end?: () => void })?.end?.();
  b.store.stopSync?.();
}
const read = (dir: string, name: string): string => {
  try {
    return readFileSync(join(dir, name), 'utf8');
  } catch {
    return '';
  }
};
const n1 = (b: Built): string => String((b.store.getState().data.notes.get('n1' as never) as { content?: string } | undefined)?.content ?? '');
const serverN1 = (s: FakeSimperiumServer): string => String(s.getObject(APP_ID, 'note', 'n1')?.data.content ?? '');
const stateN1 = (data: string): string => {
  try {
    const s = JSON.parse(data) as { data: { notes: { __map?: Array<[string, { content?: string }]> } } };
    return String(new Map(s.data.notes.__map ?? []).get('n1')?.content ?? '');
  } catch {
    return '';
  }
};
const ghostN1 = (data: string): string => {
  try {
    const g = JSON.parse(data) as { ghosts: Array<{ key: string; data: { content?: string } }> };
    return String(g.ghosts.find((x) => x.key === 'n1')?.data.content ?? '');
  } catch {
    return '';
  }
};
const count = (name: string): number => writes.filter((w) => w.name === name).length;

/** Synced at BASE, an offline edit OFF saved, then CHAIN changes to n1 on the server while snote is closed. */
async function heldNoteWithChain(): Promise<{ server: FakeSimperiumServer; dir: string }> {
  const server = new FakeSimperiumServer();
  await server.start();
  servers.push(server);
  server.seedBucket(APP_ID, 'note', [{ id: 'n1', data: { content: BASE, creationDate: 1000, deleted: false, modificationDate: 2000, systemTags: [], tags: [] }, version: 3 }]);
  const dir = tmp();
  const a = openAt(dir, server.url);
  await waitHeld(() => n1(a) === BASE && read(dir, 'ghosts-note.json').includes('n1'), 'first sync');
  stop(a);
  // the first client's socket must be closed before the chain, or it applies the chain to this folder itself
  await waitHeld(() => server.openSockets.size === 0, 'the first client closed');
  const b = openAt(dir, OFFLINE_URL);
  b.store.dispatch({ type: 'EDIT_NOTE', noteId: 'n1', changes: { content: OFF } } as never);
  await waitHeld(() => read(dir, 'unsynced.json').includes('n1'), 'offline save');
  stop(b);
  for (let i = 0; i < CHAIN; i++) {
    const cur = server.getObject(APP_ID, 'note', 'n1')!.data;
    server.serverChange('note', 'n1', { ...cur, content: `line0 ${i}\nline1\nline2`, modificationDate: 2500 + i });
  }
  return { server, dir };
}

const handedOff = (b: Built, server: FakeSimperiumServer): boolean =>
  !isHeld(b.store, 'n1') && n1(b).includes('OFF') && n1(b).includes(LAST) && serverN1(server) === n1(b);

describe('#1127 state.json and ghost writes per catch-up change to a held note are bounded', () => {
  it(`a: WHEN a held note's catch-up carries ${CHAIN} chained changes THEN state.json and ghosts-note.json are each written at most once per 100 ms of the hand-off (plus 4), and the store and the server end with the last server line and OFF, once`, async () => {
    const { server, dir } = await heldNoteWithChain();
    writes.length = 0;
    const t0 = Date.now();
    const c = openAt(dir, server.url);
    await waitHeld(() => handedOff(c, server), 'the hand-off done', 50);
    const bound = Math.ceil((Date.now() - t0) / 100) + 4;
    expect(count('state.json'), `state.json writes, bound ${bound}`).toBeLessThanOrEqual(bound);
    expect(count('ghosts-note.json'), `ghosts-note.json writes, bound ${bound}`).toBeLessThanOrEqual(bound);
    for (const text of [n1(c), serverN1(server)]) expect(text.split('\n')).toEqual([LAST, 'line1', 'line2', 'OFF']);
  }, 120_000);

  it('b: WHEN the same chain is handed off THEN every ghosts-note.json write whose n1 ghost holds a catch-up change comes after a state.json write whose n1 holds that change and OFF (the #657b order)', async () => {
    const { server, dir } = await heldNoteWithChain();
    writes.length = 0;
    const c = openAt(dir, server.url);
    await waitHeld(() => handedOff(c, server), 'the hand-off done', 50);
    let lastState = '';
    const bad: string[] = [];
    let checked = 0;
    for (const w of writes) {
      if (w.name === 'state.json') lastState = stateN1(w.data) || w.data;
      if (w.name !== 'ghosts-note.json') continue;
      const g = ghostN1(w.data);
      if (!g.startsWith('line0 ')) continue;
      checked++;
      const first = g.split('\n')[0];
      if (!((lastState.includes(`${first}\n`) || lastState.includes(`${first}\\n`)) && lastState.includes('OFF'))) bad.push(`ghost ${JSON.stringify(first)} after state ${JSON.stringify(lastState.slice(0, 120))}`);
    }
    expect(checked).toBeGreaterThan(0);
    expect(bad).toEqual([]);
  }, 120_000);

  it('c: WHEN a copy of the folder is taken after the first ghosts-note.json write of the hand-off that holds a catch-up change, and that copy restarts online THEN the store and the server end with the last server line and OFF, once', async () => {
    const { server, dir } = await heldNoteWithChain();
    writes.length = 0;
    const dead = tmp();
    let copied = 0;
    onWrite = (w) => {
      if (w.name !== 'ghosts-note.json') return;
      const g = ghostN1(w.data);
      if (!g.startsWith('line0 ')) return;
      cpSync(dir, dead, { recursive: true, filter: (f) => !f.includes('instance.lock') });
      copied = 1;
      onWrite = null;
    };
    const c = openAt(dir, server.url);
    await waitHeld(() => handedOff(c, server) && copied === 1, 'the first hand-off done and a catch-up ghost copied', 50);
    stop(c);
    const d = openAt(dead, server.url);
    await waitHeld(() => !isHeld(d.store, 'n1') && n1(d) === serverN1(server) && n1(d).includes(LAST), 'the restart synced', 50);
    for (const text of [n1(d), serverN1(server)]) expect(text.split('\n')).toEqual([LAST, 'line1', 'line2', 'OFF']);
  }, 120_000);

  it('d: WHEN the gate is set THEN a change version set within 100 ms of the last write waits for the next write, which runs the gate first; WHEN it is cleared THEN a change version set within 100 ms of the last write still waits (#1155), and one 150 ms later writes at once', async () => {
    const dir = tmp();
    const g = new FileGhostStore<{ content: string }>(dir, 'note');
    const order: string[] = [];
    onWrite = (w) => order.push(w.name);
    await g.put('k', 1, { content: 'x' });
    g.gate(() => order.push('gate'));
    await g.setChangeVersion('cv1');
    expect(read(dir, 'ghosts-note.json')).not.toContain('cv1');
    await g.flush();
    expect(read(dir, 'ghosts-note.json')).toContain('cv1');
    expect(order).toEqual(['ghosts-note.json', 'gate', 'ghosts-note.json']);
    g.gate(null);
    await g.setChangeVersion('cv2');
    expect(read(dir, 'ghosts-note.json')).not.toContain('cv2');
    await new Promise((r) => setTimeout(r, 150));
    expect(read(dir, 'ghosts-note.json')).toContain('cv2');
  });
});
