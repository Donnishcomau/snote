/**
 * #1429: two online clients add different tags to one note at the same time.
 * The fake server rebases a stale sv (as the live service does). After both settle, the
 * server and both clients hold both tags (not one client's whole-list replace).
 */
import { describe, it, expect, afterEach } from 'vitest';
import { mkdtempSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { FakeSimperiumServer } from '../fake-simperium/server';
import { buildStore } from '../../src/cli/main';
import { pendingCount } from '../../src/core/simperium-reducer';

const APP_ID = 'test-app';
const BASE = { content: 'n1', creationDate: 1000, deleted: false, modificationDate: 2000, systemTags: [] as string[], tags: ['a', 'b'] };
type Built = ReturnType<typeof buildStore>;

const sleep = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));
async function waitFor(cond: () => boolean, ms: number): Promise<boolean> {
  const start = Date.now();
  while (!cond()) {
    if (Date.now() - start > ms) return false;
    await sleep(10);
  }
  return true;
}

const servers: FakeSimperiumServer[] = [];
const dirs: string[] = [];
const open: Built[] = [];
afterEach(() => {
  for (const b of open.splice(0)) {
    b.stopSaving();
    b.store.stopSync?.();
  }
  for (const s of servers.splice(0)) s.stop();
  for (const d of dirs.splice(0)) rmSync(d, { recursive: true, force: true });
});

function client(server: FakeSimperiumServer, tag: string): Built {
  const dir = mkdtempSync(join(process.env.TMPDIR ?? tmpdir(), `snote-ct-${tag}-`));
  dirs.push(dir);
  const built = buildStore(
    { dataDir: dir, appId: APP_ID, server: server.url, noteEditDelayMs: 10 },
    { email: 'store1@example.com', token: 'store1-token' },
    () => {}
  );
  open.push(built);
  return built;
}
const tags = (b: Built): string[] | undefined => b.store.getState().data.notes.get('n1' as never)?.tags as string[] | undefined;
const pending = (b: Built): number => pendingCount(b.store.getState().simperium);
const serverTags = (server: FakeSimperiumServer): string[] => (server.getObject(APP_ID, 'note', 'n1')?.data.tags as string[]) ?? [];
const sorted = (t: string[] | undefined): string[] => [...(t ?? [])].sort();

describe('#1429 concurrent tag adds are both kept', () => {
  it('1: WHEN A adds `mine` and B adds `other` at the same moment (the second send is stale) THEN the server, A and B hold tags `a`, `b`, `mine` and `other`', async () => {
    const server = new FakeSimperiumServer();
    servers.push(server);
    await server.start();
    server.staleSvModel = 'rebase';
    server.seedBucket(APP_ID, 'note', [{ id: 'n1', version: 1, data: { ...BASE, tags: [...BASE.tags] } }]);
    const a = client(server, 'A');
    const b = client(server, 'B');
    expect(await waitFor(() => sorted(tags(a)).join() === 'a,b' && sorted(tags(b)).join() === 'a,b', 8000), `indexed A=${JSON.stringify(tags(a))} B=${JSON.stringify(tags(b))}`).toBe(true);
    server.sendDelayMs = 150;
    a.store.dispatch({ type: 'ADD_NOTE_TAG', noteId: 'n1', tagName: 'mine' } as never);
    b.store.dispatch({ type: 'ADD_NOTE_TAG', noteId: 'n1', tagName: 'other' } as never);
    const settled = (): boolean => {
      const want = 'a,b,mine,other';
      return pending(a) === 0 && pending(b) === 0 && sorted(serverTags(server)).join() === want && sorted(tags(a)).join() === want && sorted(tags(b)).join() === want;
    };
    expect(await waitFor(settled, 10000), `settled (server ${JSON.stringify(serverTags(server))}, A ${JSON.stringify(tags(a))}, B ${JSON.stringify(tags(b))}, pending ${pending(a)}/${pending(b)}, rebases ${server.staleRebases})`).toBe(true);
    expect(server.staleRebases).toBeGreaterThanOrEqual(1);
  }, 20000);

  it('2: WHEN A adds `mine` and B removes `b` at the same moment THEN the server, A and B hold `a` and `mine` and not `b`', async () => {
    const server = new FakeSimperiumServer();
    servers.push(server);
    await server.start();
    server.staleSvModel = 'rebase';
    server.seedBucket(APP_ID, 'note', [{ id: 'n1', version: 1, data: { ...BASE, tags: [...BASE.tags] } }]);
    const a = client(server, 'A');
    const b = client(server, 'B');
    expect(await waitFor(() => sorted(tags(a)).join() === 'a,b' && sorted(tags(b)).join() === 'a,b', 8000), `indexed A=${JSON.stringify(tags(a))} B=${JSON.stringify(tags(b))}`).toBe(true);
    server.sendDelayMs = 150;
    a.store.dispatch({ type: 'ADD_NOTE_TAG', noteId: 'n1', tagName: 'mine' } as never);
    b.store.dispatch({ type: 'REMOVE_NOTE_TAG', noteId: 'n1', tagName: 'b' } as never);
    const settled = (): boolean => {
      const want = 'a,mine';
      return pending(a) === 0 && pending(b) === 0 && sorted(serverTags(server)).join() === want && sorted(tags(a)).join() === want && sorted(tags(b)).join() === want;
    };
    expect(await waitFor(settled, 10000), `settled (server ${JSON.stringify(serverTags(server))}, A ${JSON.stringify(tags(a))}, B ${JSON.stringify(tags(b))}, pending ${pending(a)}/${pending(b)})`).toBe(true);
  }, 20000);
});
