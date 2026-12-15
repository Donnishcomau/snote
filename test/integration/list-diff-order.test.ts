/**
 * #1145: a list diff from the server is applied whole and in order, so the next tag edit (which snote sends as
 * a full replace of the list) loses no tag on the server. A real `0:c:` frame from the fake server (its list diff of
 * another device's tags change) reaches a synced client built by makeStore, as the app is; this file never calls
 * installListDiffFix itself, so it also proves the store installs it.
 */
import { describe, it, expect, afterEach } from 'vitest';
import { FakeSimperiumServer } from '../fake-simperium/server';
import { makeStore, waitForNotes } from '../../src/core/store';
import { waitHeld } from '../helpers/wait-held';

const t = (n: number, from = 0): string[] => Array.from({ length: n }, (_, i) => `t${from + i}`);
const servers: FakeSimperiumServer[] = [];
const stores: Array<ReturnType<typeof makeStore>> = [];

afterEach(() => {
  for (const s of stores.splice(0)) s.stopSync?.();
  for (const s of servers.splice(0)) s.stop();
});

const range = (p: string, a: number, b: number): string[] => Array.from({ length: b - a }, (_, i) => `${p}${a + i}`);
// [case, tags before, tags after]: the probe cases (#1147); every one lost or resurrected tags at the base
const cases: Array<[string, string[], string[]]> = [
  ['add-12', [], t(12)],
  ['add-20', [], t(20)],
  ['add-50', [], t(50)],
  ['M5: 9 to 11, across index 9/10', t(9), t(11)],
  ['M6: an insert before a kept tag', ['a', 'z'], ['a', 'b', 'z']],
  ['M1: remove 2, add 12', range('old', 0, 5), ['old0', 'old2', 'old4', ...range('new', 0, 12)]],
  ['M2: remove 12 leading, keep 3', t(15), ['t12', 't13', 't14']],
  ['M2b: remove 12 leading, add 1, keep 3', t(15), ['added0', 't12', 't13', 't14']],
];

describe('#1145 a list diff from the server lands whole, and the next tag edit loses nothing', () => {
  it.each(cases)("1 (%s): WHEN another device changes n1's tags (the fake server relays its list diff in one change frame) and snote then adds the tag `after` THEN the synced client held the server's tags in order, and the server ends with those tags and `after`", async (_name, before, after) => {
    const server = new FakeSimperiumServer();
    await server.start();
    servers.push(server);
    const now = Date.now();
    const note = { content: 'One', creationDate: now, modificationDate: now, deleted: false, systemTags: [], tags: before };
    server.seedBucket('test-app', 'note', [{ id: 'n1', data: note, version: 1 }]);
    const store = makeStore({ sync: { appId: 'test-app', token: 'test-token', username: 'test@example.com', clientOptions: { url: server.url }, noteEditDelayMs: 10 } });
    stores.push(store);
    await waitForNotes(store, 2500);
    server.serverChange('note', 'n1', { ...note, tags: after, modificationDate: now + 1 });
    const tags = (): unknown => (store.getState().data.notes.get('n1' as never) as { tags?: unknown } | undefined)?.tags;
    await waitHeld(() => JSON.stringify(tags()) !== JSON.stringify(before), 'the change applied');
    expect(tags()).toEqual(after);
    store.dispatch({ type: 'ADD_NOTE_TAG', noteId: 'n1', tagName: 'after' } as never);
    await waitHeld(() => (server.getObject('test-app', 'note', 'n1')?.version ?? 0) >= 3, 'the tag edit reached the server');
    expect(server.getObject('test-app', 'note', 'n1')?.data.tags).toEqual([...after, 'after']);
  }, 20_000);

  it("2: WHEN another device pins n1 (systemTags ['markdown', 'published'] to ['markdown', 'pinned', 'published'], relayed as a list diff) THEN the synced client holds the three system tags in order", async () => {
    const server = new FakeSimperiumServer();
    await server.start();
    servers.push(server);
    const now = Date.now();
    const note = { content: 'One', creationDate: now, modificationDate: now, deleted: false, systemTags: ['markdown', 'published'], tags: [] };
    server.seedBucket('test-app', 'note', [{ id: 'n1', data: note, version: 1 }]);
    const store = makeStore({ sync: { appId: 'test-app', token: 'test-token', username: 'test@example.com', clientOptions: { url: server.url }, noteEditDelayMs: 10 } });
    stores.push(store);
    await waitForNotes(store, 2500);
    server.serverChange('note', 'n1', { ...note, systemTags: ['markdown', 'pinned', 'published'], modificationDate: now + 1 });
    const sys = (): unknown => (store.getState().data.notes.get('n1' as never) as { systemTags?: unknown } | undefined)?.systemTags;
    await waitHeld(() => JSON.stringify(sys()) !== JSON.stringify(['markdown', 'published']), 'the change applied');
    expect(sys()).toEqual(['markdown', 'pinned', 'published']);
  }, 20_000);
});
