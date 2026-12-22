/**
 * #1139: after a restart, the start-up catch-up's newest note is at the top of the list and selected.
 * The selection follows a note by id (T89) only once the note channel's first catch-up is applied or
 * the user has moved; before that it stays on its row. Width 100 with a tag, so the tags pane is open.
 * #1433 ( a): a note-acting key before follow does not trash the highlighted row (test 8).
 */
import { describe, it, expect, afterEach, vi } from 'vitest';
import { render } from 'ink-testing-library';
import { mkdtempSync, rmSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import React from 'react';

import { FakeSimperiumServer } from '../fake-simperium/server';
import { buildStore } from '../../src/cli/main';
import { pendingCount } from '../../src/core/simperium-reducer';
import { whenCatchUpApplied, whenFirstCatchUpApplied } from '../../src/core/simperium-reconnect-fix';
import { App } from '../../src/tui/App';
import { waitForFrame, waitForInput } from '../helpers/ink-waits';

const APP_ID = 'test-app';
const NOTES = 50;
const CHANGES = 10;
type Built = ReturnType<typeof buildStore>;

const servers: FakeSimperiumServer[] = [];
const dirs: string[] = [];
const open: Built[] = [];
const unmounts: (() => void)[] = [];

afterEach(() => {
  for (const u of unmounts.splice(0)) u();
  for (const b of open.splice(0)) close(b);
  for (const s of servers.splice(0)) s.stop();
  for (const d of dirs.splice(0)) rmSync(d, { recursive: true, force: true });
});

function close(b: Built): void {
  b.stopSaving();
  (b.store.client as unknown as { end?: () => void })?.end?.();
  b.store.stopSync?.();
}

const note = (content: string, modificationDate: number) => ({
  content, creationDate: 1000, deleted: false, modificationDate, systemTags: [], tags: ['work'],
});

function savedNotes(dir: string): number {
  try {
    const state = JSON.parse(readFileSync(join(dir, 'state.json'), 'utf8')) as { data?: { notes?: { __map?: unknown[] } } };
    return state.data?.notes?.__map?.length ?? 0;
  } catch {
    return 0;
  }
}

/** Sync 50 notes into a fresh data dir, quit, then change perf-0..9 on the server (newer than every other note). */
async function syncedThenChanged(): Promise<{ server: FakeSimperiumServer; dir: string }> {
  const server = new FakeSimperiumServer();
  await server.start();
  servers.push(server);
  server.seedBucket(APP_ID, 'tag', [{ id: 'work', data: { name: 'work' } }]);
  server.seedBucket(APP_ID, 'note', Array.from({ length: NOTES }, (_, i) => ({ id: `perf-${i}`, data: note(`Note ${i}\nbody ${i}`, 1700000000 + i), version: 1 })));
  const dir = mkdtempSync(join(tmpdir(), 'snote-catchup-list-top-'));
  dirs.push(dir);
  const first = buildStore({ dataDir: dir, appId: APP_ID, server: server.url }, { email: 'test@example.com', token: 'test-token' }, () => {});
  open.push(first);
  await vi.waitFor(() => {
    expect(first.store.getState().data.notes.size).toBe(NOTES);
    expect(pendingCount(first.store.getState().simperium)).toBe(0);
    expect(savedNotes(dir)).toBe(NOTES);
  }, { timeout: 8000, interval: 25 });
  close(first);
  open.splice(open.indexOf(first), 1);
  await vi.waitFor(() => expect(server.openSockets.size).toBe(0), { timeout: 4000, interval: 25 });
  for (let i = 0; i < CHANGES; i++) server.serverChange('note', `perf-${i}`, note(`CATCHUP ${i}\nbody ${i}`, 1800000000 + i));
  return { server, dir };
}

function restart(server: FakeSimperiumServer, dir: string) {
  const second = buildStore({ dataDir: dir, appId: APP_ID, server: server.url }, { email: 'test@example.com', token: 'test-token' }, () => {});
  open.push(second);
  const r = render(<App store={second.store} width={100} height={29} />);
  unmounts.push(r.unmount);
  return { second, r };
}

const content = (b: Built, id: string) => b.store.getState().data.notes.get(id as never)?.content;

describe('#1139 the start-up catch-up keeps the newest note at the top of the list', () => {
  it('1: WHEN 50 synced notes are restarted at width 100 (tags pane open) into 10 newer server changes THEN the list shows `>CATCHUP 9` selected at the top', async () => {
    const { server, dir } = await syncedThenChanged();
    const { second, r } = restart(server, dir);
    await vi.waitFor(() => expect(content(second, 'perf-9')).toBe('CATCHUP 9\nbody 9'), { timeout: 8000, interval: 25 });
    const frame = await waitForFrame(r.lastFrame, '>CATCHUP 9', 4000);
    expect(frame).toContain('Tags');
  }, 30000);

  it('2: WHEN the user presses `j` before the catch-up arrives THEN `>Note 48` stays selected after the 10 changes are applied', async () => {
    const { server, dir } = await syncedThenChanged();
    server.catchUpDelayMs = 1500;
    const { second, r } = restart(server, dir);
    await waitForInput(r.stdin);
    await waitForFrame(r.lastFrame, '>Note 49', 4000);
    r.stdin.write('j');
    await waitForFrame(r.lastFrame, '>Note 48', 4000);
    expect(content(second, 'perf-9')).toBe('Note 9\nbody 9');
    await vi.waitFor(() => expect(content(second, 'perf-9')).toBe('CATCHUP 9\nbody 9'), { timeout: 8000, interval: 25 });
    const frame = await waitForFrame(r.lastFrame, 'CATCHUP 0', 4000);
    expect(frame).toContain('>Note 48');
  }, 30000);

  it('3: WHEN, in the same tick the catch-up is reported applied, a newer note from another device reaches the store THEN `>CATCHUP 9` stays selected and `LIVE NEWEST` is listed above it', async () => {
    const { server, dir } = await syncedThenChanged();
    const { second, r } = restart(server, dir);
    // the list's own signal; this callback runs right after the list's, before React can commit anything
    await whenFirstCatchUpApplied(second.store.client, 'note').then(() => {
      expect(content(second, 'perf-9')).toBe('CATCHUP 9\nbody 9');
      second.store.dispatch({ type: 'REMOTE_NOTE_UPDATE', noteId: 'perf-48', note: note('LIVE NEWEST\nbody 48', 1900000000) } as never);
    });
    const frame = await waitForFrame(r.lastFrame, 'LIVE NEWEST', 4000);
    expect(frame).toContain('>CATCHUP 9');
    expect(frame).not.toContain('>LIVE NEWEST');
  }, 30000);

  it('4: WHEN the list is first drawn after the catch-up was applied and another device then makes a newer note THEN `>CATCHUP 9` stays selected', async () => {
    const { server, dir } = await syncedThenChanged();
    const second = buildStore({ dataDir: dir, appId: APP_ID, server: server.url }, { email: 'test@example.com', token: 'test-token' }, () => {});
    open.push(second);
    await whenCatchUpApplied(second.store.client, 'note', false);
    const r = render(<App store={second.store} width={100} height={29} />);
    unmounts.push(r.unmount);
    await waitForFrame(r.lastFrame, '>CATCHUP 9', 4000);
    server.serverChange('note', 'perf-49', note('LIVE NEWEST\nbody 49', 1900000000));
    const frame = await waitForFrame(r.lastFrame, 'LIVE NEWEST', 4000);
    expect(frame).toContain('>CATCHUP 9');
  }, 30000);

  it('5: WHEN the server also changed `Note 49` during the gap and, after the catch-up, the user moves to `>Note 49`, opens it with `i`, types `X` and presses Ctrl+S THEN the server and the store hold exactly `Note 49\\nSERVER 49X` and nothing is pending (kept, not lost)', async () => {
    const { server, dir } = await syncedThenChanged();
    server.serverChange('note', 'perf-49', note('Note 49\nSERVER 49', 1700000049));
    const { second, r } = restart(server, dir);
    await whenCatchUpApplied(second.store.client, 'note', false);
    await waitForInput(r.stdin);
    await waitForFrame(r.lastFrame, '>CATCHUP 9', 4000);
    for (let k = 1; k <= CHANGES; k++) {
      r.stdin.write('j');
      await waitForFrame(r.lastFrame, k < CHANGES ? `>CATCHUP ${CHANGES - 1 - k}` : '>Note 49', 4000);
    }
    r.stdin.write('i');
    await waitForFrame(r.lastFrame, 'Ctrl+S save now', 4000);
    r.stdin.write('X');
    await waitForFrame(r.lastFrame, 'SERVER 49X', 4000);
    r.stdin.write('\x13');
    await vi.waitFor(() => {
      expect(server.getObject(APP_ID, 'note', 'perf-49')?.data.content).toBe('Note 49\nSERVER 49X');
      expect(content(second, 'perf-49')).toBe('Note 49\nSERVER 49X');
      expect(pendingCount(second.store.getState().simperium)).toBe(0);
    }, { timeout: 8000, interval: 25 });
  }, 30000);

  it('6: WHEN one change of the start-up catch-up is still being applied more than 10 ms after \'ready\' (its ghost read held 300 ms) THEN `>CATCHUP 9` is selected at the top once it lands', async () => {
    const { server, dir } = await syncedThenChanged();
    server.catchUpDelayMs = 300;
    const { second, r } = restart(server, dir);
    // hold perf-9's ghost read, so its queue is still open well after the reply's 'ready' (a long catch-up, at any size)
    const buckets = (second.store.client as unknown as { buckets: { name: string; channel: { store: { get: (id: string) => Promise<unknown> } } }[] }).buckets;
    const ghosts = buckets.find((b) => b.name === 'note')!.channel.store;
    const get = ghosts.get.bind(ghosts);
    ghosts.get = (id: string) => (id === 'perf-9' ? new Promise((res) => setTimeout(res, 300)).then(() => get(id)) : get(id));
    await vi.waitFor(() => expect(content(second, 'perf-8')).toBe('CATCHUP 8\nbody 8'), { timeout: 8000, interval: 10 });
    expect(content(second, 'perf-9')).toBe('Note 9\nbody 9');
    await vi.waitFor(() => expect(content(second, 'perf-9')).toBe('CATCHUP 9\nbody 9'), { timeout: 8000, interval: 10 });
    const frame = await waitForFrame(r.lastFrame, 'CATCHUP 9', 4000);
    expect(frame).toContain('>CATCHUP 9');
    expect(frame).not.toContain('>CATCHUP 8');
  }, 30000);

  it('7: WHEN, before the catch-up arrives, the user moves to `>Note 9` (listed under its old title), opens it with `i`, types `X` and presses Ctrl+S THEN after the catch-up the server and the store hold exactly `CATCHUP 9\nbody 9X` and nothing is pending (kept, not lost)', async () => {
    const { server, dir } = await syncedThenChanged();
    server.catchUpDelayMs = 4000;
    const { second, r } = restart(server, dir);
    await waitForInput(r.stdin);
    await waitForFrame(r.lastFrame, '>Note 49', 4000);
    for (let n = 48; n >= 9; n--) {
      r.stdin.write('j');
      await waitForFrame(r.lastFrame, (f) => new RegExp(`>Note ${n}(?!\\d)`).test(f), 4000);
    }
    r.stdin.write('i');
    await waitForFrame(r.lastFrame, 'Ctrl+S save now', 4000);
    r.stdin.write('X');
    await waitForFrame(r.lastFrame, 'body 9X', 4000);
    r.stdin.write('\x13');
    await vi.waitFor(() => expect(content(second, 'perf-9')).toBe('Note 9\nbody 9X'), { timeout: 4000, interval: 10 });
    expect(content(second, 'perf-0')).toBe('Note 0\nbody 0'); // saved before the catch-up was applied
    await vi.waitFor(() => {
      expect(server.getObject(APP_ID, 'note', 'perf-9')?.data.content).toBe('CATCHUP 9\nbody 9X');
      expect(content(second, 'perf-9')).toBe('CATCHUP 9\nbody 9X');
      expect(pendingCount(second.store.getState().simperium)).toBe(0);
    }, { timeout: 12000, interval: 25 });
  }, 40000);

  it('8: WHEN the user presses `d` before the catch-up arrives and has not moved THEN the highlighted note is not trashed', async () => {
    const { server, dir } = await syncedThenChanged();
    server.catchUpDelayMs = 1500;
    const { second, r } = restart(server, dir);
    await waitForInput(r.stdin);
    await waitForFrame(r.lastFrame, '>Note 49', 4000);
    expect(second.store.getState().data.notes.get('perf-49' as never)?.deleted).toBe(false);
    r.stdin.write('d');
    await new Promise((res) => setTimeout(res, 100));
    expect(second.store.getState().data.notes.get('perf-49' as never)?.deleted, 'd before follow must not trash the row').toBe(false);
    expect(content(second, 'perf-9')).toBe('Note 9\nbody 9');
    await vi.waitFor(() => expect(content(second, 'perf-9')).toBe('CATCHUP 9\nbody 9'), { timeout: 8000, interval: 25 });
    expect(second.store.getState().data.notes.get('perf-49' as never)?.deleted).toBe(false);
  }, 30000);
});
