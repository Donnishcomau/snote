/**
 * (#1157): a network change that lands on a note holding unsent local text never drops that text.
 * After a restart the user replaces a whole note before a late catch-up that also replaced it on the
 * server: the sync library's character rebase (channel.js updateObjectVersion, jsondiff
 * transform_object_diff) could not place the local hunk and dropped it, so the note and the server ended
 * with the server text only. The note now takes mergeKeepingText (#115): a merge when one is safe, else
 * both versions in one note (the conflict block), sent to the server.
 */
import { describe, it, expect, afterEach, vi } from 'vitest';
import { mkdtempSync, rmSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';

import { FakeSimperiumServer } from '../fake-simperium/server';
import { buildStore } from '../../src/cli/main';
import { pendingCount } from '../../src/core/simperium-reducer';
import { conflictBlock } from '../../src/core/editor-conflict-merge';
import { editNote } from '@vendor/state/data/actions';

const APP_ID = 'test-app';
const NOTES = 50;
type Built = ReturnType<typeof buildStore>;
const servers: FakeSimperiumServer[] = [];
const dirs: string[] = [];
const open: Built[] = [];

afterEach(() => {
  for (const b of open.splice(0)) close(b);
  for (const s of servers.splice(0)) s.stop();
  for (const d of dirs.splice(0)) rmSync(d, { recursive: true, force: true });
});

function close(b: Built): void {
  b.stopSaving();
  (b.store.client as unknown as { end?: () => void })?.end?.();
  b.store.stopSync?.();
}

const note = (content: string, modificationDate: number, tags = ['work']) => ({ content, creationDate: 1000, deleted: false, modificationDate, systemTags: [], tags });

function savedNotes(dir: string): number {
  try {
    return (JSON.parse(readFileSync(join(dir, 'state.json'), 'utf8')) as { data?: { notes?: { __map?: unknown[] } } }).data?.notes?.__map?.length ?? 0;
  } catch {
    return 0;
  }
}

/** Sync 50 notes, quit, let the server change `perf-49` to `serverText` (same date), restart with the catch-up reply 600 ms late. */
async function restartIntoLateCatchUp(model: 'reject' | 'rebase', serverText: string): Promise<{ server: FakeSimperiumServer; second: Built }> {
  const server = new FakeSimperiumServer();
  server.staleSvModel = model;
  return restartIntoLateCatchUpWith(server, (srv) => srv.serverChange('note', 'perf-49', note(serverText, 1700000049)));
}

/** Sync 50 notes, quit, make `change` on the server, restart with the catch-up reply `delayMs` late (600: inside the 2 s edit delay). */
async function restartIntoLateCatchUpWith(server: FakeSimperiumServer, change: (s: FakeSimperiumServer) => void, delayMs = 600): Promise<{ server: FakeSimperiumServer; second: Built }> {
  await server.start();
  servers.push(server);
  server.seedBucket(APP_ID, 'tag', [{ id: 'work', data: { name: 'work' } }]);
  server.seedBucket(APP_ID, 'note', Array.from({ length: NOTES }, (_, i) => ({ id: `perf-${i}`, data: note(`Note ${i}\nbody ${i}`, 1700000000 + i), version: 1 })));
  const dir = mkdtempSync(join(tmpdir(), 'snote-f670-'));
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
  change(server);
  server.catchUpDelayMs = delayMs;
  const second = buildStore({ dataDir: dir, appId: APP_ID, server: server.url }, { email: 'test@example.com', token: 'test-token' }, () => {});
  open.push(second);
  await vi.waitFor(() => expect(second.store.getState().data.notes.size).toBe(NOTES), { timeout: 4000, interval: 10 });
  expect(second.store.getState().data.notes.get('perf-49' as never)?.content).toBe('Note 49\nbody 49');
  return { server, second };
}

const content = (b: Built, id: string) => b.store.getState().data.notes.get(id as never)?.content;
const holding = (b: Built, text: string) => [...b.store.getState().data.notes.values()].filter((n) => (n.content ?? '').includes(text)).length;

describe('a network change never drops a note\'s unsent local text', () => {
  for (const model of ['rebase', 'reject'] as const) {
    it(`${model === 'rebase' ? 1 : 2}: WHEN (${model} model) the user replaces a whole note before a late catch-up that also replaced it THEN the store and the server hold both texts as the conflict block, once, and nothing is pending`, async () => {
      const { server, second } = await restartIntoLateCatchUp(model, 'COMPLETELY REPLACED BY SERVER');
      second.store.dispatch(editNote('perf-49' as never, { content: 'COMPLETELY REPLACED BY LOCAL' }) as never);
      const both = conflictBlock('COMPLETELY REPLACED BY LOCAL', 'COMPLETELY REPLACED BY SERVER');
      await vi.waitFor(() => {
        expect(server.getObject(APP_ID, 'note', 'perf-49')?.data.content).toBe(both);
        expect(content(second, 'perf-49')).toBe(both);
        expect(pendingCount(second.store.getState().simperium)).toBe(0);
      }, { timeout: 8000, interval: 25 });
      expect(second.store.getState().data.notes.size).toBe(NOTES);
      expect(holding(second, 'BY LOCAL')).toBe(1);
    }, 30000);
  }

  it('3: WHEN the user appends a line before a late catch-up that appended another line THEN both lines are kept with no conflict block (a clean merge stays a merge)', async () => {
    const { server, second } = await restartIntoLateCatchUp('rebase', 'Note 49\nbody 49\nSERVER LINE');
    second.store.dispatch(editNote('perf-49' as never, { content: 'Note 49\nbody 49\nLOCAL LINE' }) as never);
    await vi.waitFor(() => {
      const s = String(server.getObject(APP_ID, 'note', 'perf-49')?.data.content);
      expect(s.split('\n').sort()).toEqual(['LOCAL LINE', 'Note 49', 'SERVER LINE', 'body 49']);
      expect(content(second, 'perf-49')).toBe(s);
      expect(pendingCount(second.store.getState().simperium)).toBe(0);
    }, { timeout: 8000, interval: 25 });
  }, 30000);

  it('4: WHEN the user replaces the text and adds a tag before a late catch-up that replaced the text THEN the conflict block and the tag are both on the store and the server', async () => {
    const { server, second } = await restartIntoLateCatchUp('rebase', 'COMPLETELY REPLACED BY SERVER');
    second.store.dispatch(editNote('perf-49' as never, { content: 'COMPLETELY REPLACED BY LOCAL', tags: ['work', 'mine'] }) as never);
    const both = conflictBlock('COMPLETELY REPLACED BY LOCAL', 'COMPLETELY REPLACED BY SERVER');
    await vi.waitFor(() => {
      const s = server.getObject(APP_ID, 'note', 'perf-49')?.data as { content?: string; tags?: string[] };
      expect(s.content).toBe(both);
      expect([...(s.tags ?? [])].sort()).toEqual(['mine', 'work']);
      expect(content(second, 'perf-49')).toBe(both);
      expect(pendingCount(second.store.getState().simperium)).toBe(0);
    }, { timeout: 8000, interval: 25 });
  }, 30000);

  it('5: WHEN the user adds a tag before a late catch-up whose change to the note keeps its date (no field in common with the edit) THEN the tag is on the store and the server', async () => {
    const { server, second } = await restartIntoLateCatchUp('rebase', 'COMPLETELY REPLACED BY SERVER');
    second.store.dispatch(editNote('perf-49' as never, { tags: ['work', 'mine'] }) as never);
    await vi.waitFor(() => {
      const s = server.getObject(APP_ID, 'note', 'perf-49')?.data as { content?: string; tags?: string[] };
      expect(s.content).toBe('COMPLETELY REPLACED BY SERVER');
      expect([...(s.tags ?? [])].sort()).toEqual(['mine', 'work']);
      expect([...(second.store.getState().data.notes.get('perf-49' as never)?.tags ?? [])].sort()).toEqual(['mine', 'work']);
      expect(pendingCount(second.store.getState().simperium)).toBe(0);
    }, { timeout: 8000, interval: 25 });
  }, 30000);

  it('6: WHEN the user edits the text while another device only pins the note (systemTags, same date) before a late catch-up THEN the edit and the pin are both on the store and the server', async () => {
    const server = new FakeSimperiumServer();
    const { second, server: s2 } = await restartIntoLateCatchUpWith(server, (srv) => srv.serverChange('note', 'perf-49', { ...note('Note 49\nbody 49', 1700000049), systemTags: ['pinned'] }));
    second.store.dispatch(editNote('perf-49' as never, { content: 'Note 49\nbody 49 EDITED' }) as never);
    await vi.waitFor(() => {
      const s = s2.getObject(APP_ID, 'note', 'perf-49')?.data as { content?: string; systemTags?: string[] };
      expect(s.content).toBe('Note 49\nbody 49 EDITED');
      expect(s.systemTags).toEqual(['pinned']);
      expect(content(second, 'perf-49')).toBe('Note 49\nbody 49 EDITED');
      expect(second.store.getState().data.notes.get('perf-49' as never)?.systemTags).toEqual(['pinned']);
      expect(pendingCount(second.store.getState().simperium)).toBe(0);
    }, { timeout: 8000, interval: 25 });
  }, 30000);

  it('7: WHEN, with no restart, the user replaces a whole note and another device replaces it before the edit is sent (the 2 s edit delay) THEN the store and the server hold both texts as the conflict block, once', async () => {
    const server = new FakeSimperiumServer();
    server.staleSvModel = 'rebase';
    await server.start();
    servers.push(server);
    server.seedBucket(APP_ID, 'tag', [{ id: 'work', data: { name: 'work' } }]);
    server.seedBucket(APP_ID, 'note', Array.from({ length: NOTES }, (_, i) => ({ id: `perf-${i}`, data: note(`Note ${i}\nbody ${i}`, 1700000000 + i), version: 1 })));
    const dir = mkdtempSync(join(tmpdir(), 'snote-f670-'));
    dirs.push(dir);
    const b = buildStore({ dataDir: dir, appId: APP_ID, server: server.url }, { email: 'test@example.com', token: 'test-token' }, () => {});
    open.push(b);
    await vi.waitFor(() => {
      expect(b.store.getState().data.notes.size).toBe(NOTES);
      expect(pendingCount(b.store.getState().simperium)).toBe(0);
    }, { timeout: 8000, interval: 25 });
    b.store.dispatch(editNote('perf-49' as never, { content: 'COMPLETELY REPLACED BY LOCAL' }) as never);
    server.serverChange('note', 'perf-49', note('COMPLETELY REPLACED BY SERVER', 1800000049));
    const both = conflictBlock('COMPLETELY REPLACED BY LOCAL', 'COMPLETELY REPLACED BY SERVER');
    await vi.waitFor(() => {
      expect(server.getObject(APP_ID, 'note', 'perf-49')?.data.content).toBe(both);
      expect(content(b, 'perf-49')).toBe(both);
      expect(pendingCount(b.store.getState().simperium)).toBe(0);
    }, { timeout: 8000, interval: 25 });
    expect(holding(b, 'BY LOCAL')).toBe(1);
  }, 30000);

  it('8: WHEN (reject model) the catch-up reply comes 4 s after the restart, so the whole-note replace went out first and was refused (405), and the catch-up also replaced the note THEN the store and the server hold both texts as the conflict block and nothing is pending', async () => {
    const server = new FakeSimperiumServer();
    const { second } = await restartIntoLateCatchUpWith(server, (srv) => srv.serverChange('note', 'perf-49', note('COMPLETELY REPLACED BY SERVER', 1700000049)), 4000);
    second.store.dispatch(editNote('perf-49' as never, { content: 'COMPLETELY REPLACED BY LOCAL' }) as never);
    const both = conflictBlock('COMPLETELY REPLACED BY LOCAL', 'COMPLETELY REPLACED BY SERVER');
    await vi.waitFor(() => {
      expect(server.getObject(APP_ID, 'note', 'perf-49')?.data.content).toBe(both);
      expect(content(second, 'perf-49')).toBe(both);
      expect(pendingCount(second.store.getState().simperium)).toBe(0);
    }, { timeout: 12000, interval: 25 });
  }, 30000);

  /** One synced note and its `work` tag, still connected, so a local edit can meet a live server change. */
  async function liveOne(): Promise<{ server: FakeSimperiumServer; b: Built }> {
    const server = new FakeSimperiumServer();
    await server.start();
    servers.push(server);
    server.seedBucket(APP_ID, 'tag', [{ id: 'work', data: { name: 'work' }, version: 1 }]);
    server.seedBucket(APP_ID, 'note', [{ id: 'n1', data: note('Note', 1700000001), version: 1 }]);
    const dir = mkdtempSync(join(tmpdir(), 'snote-f670-'));
    dirs.push(dir);
    const b = buildStore({ dataDir: dir, appId: APP_ID, server: server.url }, { email: 'test@example.com', token: 'test-token' }, () => {});
    open.push(b);
    await vi.waitFor(() => {
      expect(b.store.getState().data.notes.size).toBe(1);
      expect(b.store.getState().data.tags.get('work' as never)?.name).toBe('work');
      expect(pendingCount(b.store.getState().simperium)).toBe(0);
    }, { timeout: 8000, interval: 25 });
    return { server, b };
  }

  it('L1: WHEN an unsent local tag edit is pending and another device changes a different field of that tag THEN the tag in the store and on the server gains neither content nor modificationDate', async () => {
    const { server, b } = await liveOne();
    b.store.dispatch({ type: 'REMOTE_TAG_UPDATE', tagHash: 'work', tag: { name: 'work', index: 1 } } as never);
    expect(b.store.getState().data.tags.get('work' as never)).toEqual({ name: 'work', index: 1 });
    server.serverChange('tag', 'work', { name: 'work-other' });
    await vi.waitFor(() => {
      const storeTag = b.store.getState().data.tags.get('work' as never) as Record<string, unknown> | undefined;
      const serverTag = server.getObject(APP_ID, 'tag', 'work')?.data;
      expect(storeTag?.name).toBe('work-other');
      expect(serverTag?.name).toBe('work-other');
      expect(storeTag).not.toHaveProperty('content');
      expect(storeTag).not.toHaveProperty('modificationDate');
      expect(serverTag).not.toHaveProperty('content');
      expect(serverTag).not.toHaveProperty('modificationDate');
    }, { timeout: 8000, interval: 25 });
  }, 30000);

  it('L2: WHEN a content-only local edit keeps the note\'s modificationDate and another device only pins the note THEN the store and the server keep the local text and the pin', async () => {
    const { server, b } = await liveOne();
    const id = 'n1' as never;
    const before = b.store.getState().data.notes.get(id)!;
    const date = before.modificationDate;
    b.store.dispatch({ type: 'REMOTE_NOTE_UPDATE', noteId: 'n1', note: { ...before, content: 'Note EDITED' } } as never);
    const edited = b.store.getState().data.notes.get(id)!;
    expect(edited.content).toBe('Note EDITED');
    expect(edited.modificationDate).toBe(date);
    server.serverChange('note', 'n1', { ...note('Note', date), systemTags: ['pinned'] });
    await vi.waitFor(() => {
      const s = server.getObject(APP_ID, 'note', 'n1')?.data as { content?: string; systemTags?: string[] };
      expect(s.content).toBe('Note EDITED');
      expect(s.systemTags).toEqual(['pinned']);
      expect(content(b, 'n1')).toBe('Note EDITED');
      expect(b.store.getState().data.notes.get(id)?.systemTags).toEqual(['pinned']);
      expect(pendingCount(b.store.getState().simperium)).toBe(0);
    }, { timeout: 8000, interval: 25 });
  }, 30000);

  // F670b: the rebase model with the catch-up reply 4 s late, so the edit leaves at the old version after the 2 s edit
  // delay, the server rebases it, its transform drops the edit, and it acknowledges a version without it
  const lateRebase = (change: (s: FakeSimperiumServer) => void) => {
    const server = new FakeSimperiumServer();
    server.staleSvModel = 'rebase';
    return restartIntoLateCatchUpWith(server, change, 4000);
  };

  it('9: WHEN (rebase model) the catch-up reply comes 4 s after the restart, so the whole-note replace was sent at the old version and the server acknowledged it without the local text THEN the store and the server hold both texts as the conflict block, once, and nothing is pending', async () => {
    const { server, second } = await lateRebase((srv) => srv.serverChange('note', 'perf-49', note('COMPLETELY REPLACED BY SERVER', 1700000049)));
    second.store.dispatch(editNote('perf-49' as never, { content: 'COMPLETELY REPLACED BY LOCAL' }) as never);
    const both = conflictBlock('COMPLETELY REPLACED BY LOCAL', 'COMPLETELY REPLACED BY SERVER');
    await vi.waitFor(() => {
      expect(server.getObject(APP_ID, 'note', 'perf-49')?.data.content).toBe(both);
      expect(content(second, 'perf-49')).toBe(both);
      expect(pendingCount(second.store.getState().simperium)).toBe(0);
    }, { timeout: 12000, interval: 25 });
    expect(holding(second, 'BY LOCAL')).toBe(1);
  }, 30000);

  it('10: WHEN the same with a tag the user added THEN the conflict block and the tag are both on the store and the server', async () => {
    const { server, second } = await lateRebase((srv) => srv.serverChange('note', 'perf-49', note('COMPLETELY REPLACED BY SERVER', 1700000049)));
    second.store.dispatch(editNote('perf-49' as never, { content: 'COMPLETELY REPLACED BY LOCAL', tags: ['work', 'mine'] }) as never);
    const both = conflictBlock('COMPLETELY REPLACED BY LOCAL', 'COMPLETELY REPLACED BY SERVER');
    await vi.waitFor(() => {
      const s = server.getObject(APP_ID, 'note', 'perf-49')?.data as { content?: string; tags?: string[] };
      expect(s.content).toBe(both);
      expect([...(s.tags ?? [])].sort()).toEqual(['mine', 'work']);
      expect(content(second, 'perf-49')).toBe(both);
      expect([...(second.store.getState().data.notes.get('perf-49' as never)?.tags ?? [])].sort()).toEqual(['mine', 'work']);
      expect(pendingCount(second.store.getState().simperium)).toBe(0);
    }, { timeout: 12000, interval: 25 });
  }, 30000);

  it('11: WHEN the same with only a tag added while the server replaced the text THEN the tag is on the store and the server and the text is the server\'s', async () => {
    const { server, second } = await lateRebase((srv) => srv.serverChange('note', 'perf-49', note('COMPLETELY REPLACED BY SERVER', 1700000049)));
    second.store.dispatch(editNote('perf-49' as never, { tags: ['work', 'mine'] }) as never);
    await vi.waitFor(() => {
      const s = server.getObject(APP_ID, 'note', 'perf-49')?.data as { content?: string; tags?: string[] };
      expect(s.content).toBe('COMPLETELY REPLACED BY SERVER');
      expect([...(s.tags ?? [])].sort()).toEqual(['mine', 'work']);
      expect([...(second.store.getState().data.notes.get('perf-49' as never)?.tags ?? [])].sort()).toEqual(['mine', 'work']);
      expect(content(second, 'perf-49')).toBe('COMPLETELY REPLACED BY SERVER');
      expect(pendingCount(second.store.getState().simperium)).toBe(0);
    }, { timeout: 12000, interval: 25 });
  }, 30000);

  it('12: WHEN the same but the server placed the whole edit (the user appended a line, the catch-up appended another) THEN both lines are kept, there is no conflict block and no extra version', async () => {
    const { server, second } = await lateRebase((srv) => srv.serverChange('note', 'perf-49', note('Note 49\nbody 49\nSERVER LINE', 1700000049)));
    second.store.dispatch(editNote('perf-49' as never, { content: 'Note 49\nbody 49\nLOCAL LINE' }) as never);
    await vi.waitFor(() => {
      const s = String(server.getObject(APP_ID, 'note', 'perf-49')?.data.content);
      expect(s.split('\n').sort()).toEqual(['LOCAL LINE', 'Note 49', 'SERVER LINE', 'body 49']);
      expect(content(second, 'perf-49')).toBe(s);
      expect(pendingCount(second.store.getState().simperium)).toBe(0);
    }, { timeout: 12000, interval: 25 });
    expect(server.getObject(APP_ID, 'note', 'perf-49')?.version).toBe(3);
  }, 30000);
});
