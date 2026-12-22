/**
 * #1135: a sign-in owns the stop of everything it starts. This file walks the start-up: one step at a time is made
 * to throw (every buildStore step in start order, then accountStore's recordAccountId), and after each failed start
 * nothing the start began keeps running: the account folder (a waiting draft and two dropped request files included) is
 * byte for byte as the failed start left it after 3 s of fake time, the server has had no upgrade request and no
 * websocket, and the same account signs in again (the lock is free). Then the exits of a running sign-in: its stop with
 * the sync client still connected (the stop a quit runs) leaves no tracker writing (the owed-ack record and the unsynced
 * record are the two parts no other test observes, #1118 retired their mutations), and a user sign-out and a sign-out
 * forced by the server release the lock and leave no tracker writing. The library's ghost files belong to the sync
 * client, which the stop does not end; they are left out of the stop rows by name (GHOSTS).
 */
import * as crypto from 'node:crypto';
import * as fs from 'node:fs';
import * as http from 'node:http';
import * as os from 'node:os';
import * as path from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { accountStore } from '../../src/cli/main';
import { endSyncClient } from '../../src/core/store';
import { pendingCount } from '../../src/core/simperium-reducer';
import { saveInlineEdit } from '../../src/tui/app-actions';
import { FakeSimperiumServer } from '../fake-simperium/server';

const fail = vi.hoisted(() => ({ step: '', ran: [] as string[] }));
const boom = (step: string): void => {
  fail.ran.push(step);
  if (fail.step === step) throw new Error(`STEP-FAILED ${step}`);
};
// One wrapper per start step: the real function runs unless that step is the one made to throw.
vi.mock('../../src/core/token', async (o) => { const r = await o<typeof import('../../src/core/token')>(); return { ...r, sweepStaleTemps: (...a: Parameters<typeof r.sweepStaleTemps>) => (boom('sweepStaleTemps'), r.sweepStaleTemps(...a)) }; });
vi.mock('../../src/core/unsynced', async (o) => { const r = await o<typeof import('../../src/core/unsynced')>(); return { ...r, loadUnsynced: (...a: Parameters<typeof r.loadUnsynced>) => (boom('loadUnsynced'), r.loadUnsynced(...a)), trackUnsynced: (...a: Parameters<typeof r.trackUnsynced>) => (boom('trackUnsynced'), r.trackUnsynced(...a)) }; });
vi.mock('../../src/core/store', async (o) => { const r = await o<typeof import('../../src/core/store')>(); return { ...r, makeStore: (...a: Parameters<typeof r.makeStore>) => (boom('makeStore'), r.makeStore(...a)) }; });
vi.mock('../../src/core/own-echoes', async (o) => { const r = await o<typeof import('../../src/core/own-echoes')>(); return { ...r, trackOwnEchoes: (...a: Parameters<typeof r.trackOwnEchoes>) => (boom('trackOwnEchoes'), r.trackOwnEchoes(...a)) }; });
vi.mock('../../src/core/persistence', async (o) => { const r = await o<typeof import('../../src/core/persistence')>(); return { ...r, persistOnChange: (...a: Parameters<typeof r.persistOnChange>) => (boom('persistOnChange'), r.persistOnChange(...a)) }; });
vi.mock('../../src/core/drafts-dir', async (o) => { const r = await o<typeof import('../../src/core/drafts-dir')>(); return { ...r, setDraftsDir: (...a: Parameters<typeof r.setDraftsDir>) => (boom('setDraftsDir'), r.setDraftsDir(...a)) }; });
vi.mock('../../src/core/new-request', async (o) => { const r = await o<typeof import('../../src/core/new-request')>(); return { ...r, watchNewRequests: (...a: Parameters<typeof r.watchNewRequests>) => (boom(a[2]?.file === undefined ? 'watchNewRequests' : 'updateAskWatch'), r.watchNewRequests(...a)) }; });
vi.mock('../../src/core/ghost-restore', async (o) => { const r = await o<typeof import('../../src/core/ghost-restore')>(); return { ...r, restoreNotesFromGhosts: (...a: Parameters<typeof r.restoreNotesFromGhosts>) => (boom('restoreNotesFromGhosts'), r.restoreNotesFromGhosts(...a)) }; });
vi.mock('../../src/core/tombstones', async (o) => { const r = await o<typeof import('../../src/core/tombstones')>(); return { ...r, trackDeletions: (...a: Parameters<typeof r.trackDeletions>) => (boom('trackDeletions'), r.trackDeletions(...a)) }; });
vi.mock('../../src/core/simperium-tombstone-index-fix', async (o) => { const r = await o<typeof import('../../src/core/simperium-tombstone-index-fix')>(); return { ...r, installTombstoneIndexFix: (...a: Parameters<typeof r.installTombstoneIndexFix>) => (boom('installTombstoneIndexFix'), r.installTombstoneIndexFix(...a)) }; });
vi.mock('../../src/core/simperium-stale-change-fix', async (o) => { const r = await o<typeof import('../../src/core/simperium-stale-change-fix')>(); return { ...r, installStaleChangeFix: (...a: Parameters<typeof r.installStaleChangeFix>) => (boom('installStaleChangeFix'), r.installStaleChangeFix(...a)) }; });
vi.mock('../../src/core/status-file', async (o) => { const r = await o<typeof import('../../src/core/status-file')>(); return { ...r, watchStatus: (...a: Parameters<typeof r.watchStatus>) => (boom('watchStatus'), r.watchStatus(...a)) }; });
vi.mock('../../src/core/account-id', async (o) => { const r = await o<typeof import('../../src/core/account-id')>(); return { ...r, recordAccountId: (...a: Parameters<typeof r.recordAccountId>) => (boom('recordAccountId'), r.recordAccountId(...a)) }; });

/** Every start step, in start order (buildStore, then accountStore's recordAccountId). A new start step gets a row here. */
const STEPS = ['sweepStaleTemps', 'loadUnsynced', 'makeStore', 'trackOwnEchoes', 'persistOnChange', 'setDraftsDir', 'trackUnsynced', 'watchNewRequests', 'updateAskWatch', 'restoreNotesFromGhosts', 'trackDeletions', 'installTombstoneIndexFix', 'installStaleChangeFix', 'watchStatus', 'recordAccountId'];
/** The sync library's own files (its ghost store), written by the client, which a stop does not end. */
const GHOSTS = /^ghosts?[-.]/;
const APP_ID = 'test-app';
const AUTH = { email: 'a@b.co', token: 'test-token' };
const BASE = 'line1\nline2';

/** path -> size, mtime and sha256 of every file under dir (mtime too: a rewrite with the same bytes is still a write after the stop). */
function snapshot(dir: string, skip?: RegExp): Record<string, string> {
  const out: Record<string, string> = {};
  const walk = (d: string): void => {
    if (!fs.existsSync(d)) return;
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) walk(p);
      else if (!skip?.test(e.name)) out[path.relative(dir, p)] = `${fs.statSync(p).size}:${fs.statSync(p).mtimeMs}:${crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex').slice(0, 12)}`;
    }
  };
  walk(dir);
  return out;
}

async function waitFor(cond: () => boolean, timeoutMs: number, label: string): Promise<void> {
  const start = Date.now();
  while (!cond()) {
    if (Date.now() - start > timeoutMs) throw new Error(`timed out (${timeoutMs} ms): ${label}`);
    await new Promise((r) => setTimeout(r, 10));
  }
}

/** As waitFor, for a test on fake timers: each turn of the event loop (setImmediate and Date are real here) moves fake time 10 ms, so socket and file I/O run and the timers they schedule fire. */
async function waitForIo(cond: () => boolean, timeoutMs: number, label: string): Promise<void> {
  const start = Date.now();
  while (!cond()) {
    if (Date.now() - start > timeoutMs) throw new Error(`timed out (${timeoutMs} ms): ${label}`);
    await new Promise((r) => setImmediate(r));
    await vi.advanceTimersByTimeAsync(10);
  }
}
/** Past the slowest timer a stop has to end: the 500 ms state.json save, the status write, the 1 s request poll (as test 1). */
const PAST_TIMERS_MS = 3100;
const FAKE = { toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval'] as const };

describe('#1135 every exit stops what a sign-in started', () => {
  let root: string;
  let folder: string;
  let statusDir: string;
  let server: FakeSimperiumServer;
  const open: Array<ReturnType<typeof accountStore>> = [];

  beforeEach(async () => {
    root = fs.mkdtempSync(path.join(os.tmpdir(), 'snote-1135-'));
    folder = path.join(root, 'a@b.co');
    statusDir = fs.mkdtempSync(path.join(os.tmpdir(), 'snote-1135-status-'));
    server = new FakeSimperiumServer();
    await server.start();
    fail.step = '';
    fail.ran = [];
  });

  afterEach(() => {
    fail.step = '';
    vi.useRealTimers();
    for (const b of open.splice(0)) { b.stopSaving(); endSyncClient(b.store); }
    server.stop();
    for (const s of server.openSockets) s.destroy();
    fs.rmSync(root, { recursive: true, force: true });
    fs.rmSync(statusDir, { recursive: true, force: true });
  });

  const signIn = (onLogout: () => void = () => {}, delay?: number) => accountStore({ dataDir: root, appId: APP_ID, server: server.url, statusDir, statusDelayMs: 10, noteEditDelayMs: delay }, AUTH, onLogout);
  const get = (): Promise<void> => new Promise((resolve) => http.get(`${server.url.replace('ws:', 'http:')}/`, (res) => { res.resume(); res.on('end', () => resolve()); }).on('error', () => resolve()));
  /** Two HTTP round trips: an upgrade request the client had sent by then reaches the server first. */
  const seen = async (): Promise<{ upgrades: number; websockets: number }> => {
    await get();
    await get();
    return { upgrades: server.handshakeHeaders.length, websockets: server.connectionsOpened };
  };
  /** The same account signs in again with no step failing; it throws if the lock is still held. */
  const signInAgain = (): void => {
    fail.step = '';
    const again = signIn();
    again.stopSaving();
    endSyncClient(again.store);
  };

  it.each(STEPS)('1: WHEN start step %s throws THEN the sign-in throws `STEP-FAILED`, and after 3.1 s nothing in the folder or status dir has changed, no upgrade reached the server, and a@b.co signs in again', async (step) => {
    server.silentUpgrades = 1000;
    const draft = path.join(folder, 'drafts', 'snote-1135', 'note.md');
    fs.mkdirSync(path.dirname(draft), { recursive: true, mode: 0o700 });
    fs.writeFileSync(draft, 'RECOVER-ME', { mode: 0o600 });
    fail.step = step;
    vi.useFakeTimers({ toFake: [...FAKE.toFake] });
    expect(() => signIn()).toThrow(`STEP-FAILED ${step}`);
    for (const n of ['new-note.request', 'update-ask.request']) fs.writeFileSync(path.join(folder, n), '1', { mode: 0o600 });
    const after = { folder: snapshot(folder), status: snapshot(statusDir) };
    expect(Object.keys(after.folder)).toEqual(expect.arrayContaining(['new-note.request', 'update-ask.request', path.join('drafts', 'snote-1135', 'note.md')]));
    await vi.advanceTimersByTimeAsync(PAST_TIMERS_MS);
    expect({ folder: snapshot(folder), status: snapshot(statusDir) }).toEqual(after);
    expect(await seen()).toEqual({ upgrades: 0, websockets: 0 });
    vi.useRealTimers();
    for (const n of ['new-note.request', 'update-ask.request']) fs.rmSync(path.join(folder, n));
    expect(() => signInAgain()).not.toThrow();
  });

  /** a@b.co signed in at the fake server holding note n1, synced and caught up. */
  async function synced(onLogout: () => void = () => {}): Promise<ReturnType<typeof accountStore>> {
    server.seedBucket(APP_ID, 'note', [{ id: 'n1', data: { content: BASE, creationDate: 1000, deleted: false, modificationDate: 2000, systemTags: [], tags: [] }, version: 1 }]);
    const b = signIn(onLogout, 10);
    open.push(b);
    const caughtUp = (): boolean => (b.store as unknown as Record<symbol, unknown>)[Symbol.for('snote.noteCatchUpApplied')] === true;
    await waitFor(() => b.store.getState().data.notes.get('n1' as never)?.content === BASE && b.store.getState().simperium.connectionStatus === 'green' && caughtUp(), 8000, 'synced');
    return b;
  }
  function edit(b: ReturnType<typeof accountStore>, content: string): void {
    const note = b.store.getState().data.notes.get('n1' as never)!;
    saveInlineEdit({ store: b.store, selectedEntry: { id: 'n1' as never, note }, base: note.content, local: content });
  }
  const sentTo = (text: string): boolean => server.received.some((m) => m.includes(text));

  it('2: WHEN a synced sign-in is stopped with its client still connected and an edit `STOP-EDIT` is then sent THEN after 3.1 s more no folder file but the ghost files changes (owed-ack, unsynced too), nor the status dir', { timeout: 12000 }, async () => {
    const b = await synced();
    b.stopSaving();
    const before = snapshot(folder, GHOSTS);
    const beforeStatus = snapshot(statusDir);
    vi.useFakeTimers({ toFake: [...FAKE.toFake] });
    edit(b, `${BASE}\nSTOP-EDIT`);
    await vi.advanceTimersByTimeAsync(PAST_TIMERS_MS);
    await waitForIo(() => sentTo('STOP-EDIT'), 8000, 'the edit reached the server');
    await waitForIo(() => pendingCount(b.store.getState().simperium) === 0, 8000, 'the server acknowledged the edit');
    await vi.advanceTimersByTimeAsync(PAST_TIMERS_MS);
    expect(snapshot(folder, GHOSTS)).toEqual(before);
    expect(snapshot(statusDir)).toEqual(beforeStatus);
  });

  it.each(['user', 'server'])('3: WHEN a synced sign-in is signed out by the %s and an edit `OUT-EDIT` is made in the signed-out store THEN after 3.1 s no folder file but the ghost files changes, and a@b.co signs in again at once', async (by) => {
    const calls = { n: 0 };
    const b = await synced(() => { calls.n += 1; });
    if (by === 'user') b.store.dispatch({ type: 'REALLY_LOG_OUT' } as never);
    else {
      const priv = server as unknown as Record<string, (...args: unknown[]) => void>;
      const real = priv.handleInit.bind(server);
      priv.handleInit = (conn: unknown, ws: unknown, data: unknown, channel: unknown) => { const init = JSON.parse(String(data)) as Record<string, unknown>; init.token = 'revoked-token'; real(conn, ws, JSON.stringify(init), channel); };
      server.dropClient('test@example.com'); // the fake server names a connection by its token's account: test-token is test@example.com
    }
    await waitFor(() => calls.n >= 1, 8000, 'onLogout called');
    endSyncClient(b.store); // Root ends the client after the store's onLogout (#79, #1116)
    const before = snapshot(folder, GHOSTS);
    vi.useFakeTimers({ toFake: [...FAKE.toFake] });
    edit(b, `${BASE}\nOUT-EDIT`);
    await vi.advanceTimersByTimeAsync(PAST_TIMERS_MS);
    expect(pendingCount(b.store.getState().simperium)).toBeGreaterThanOrEqual(1);
    expect(snapshot(folder, GHOSTS)).toEqual(before);
    vi.useRealTimers();
    expect(() => signInAgain()).not.toThrow();
  }, 12000);

  it('4: (#1371) WHEN a sign-in completes THEN the wrapped start steps that ran are STEPS in that order, and src/cli/main.tsx calls each (updateAskWatch as the second watchNewRequests)', () => {
    const b = signIn();
    expect(fail.ran).toEqual(STEPS);
    b.stopSaving();
    endSyncClient(b.store);
    const src = fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), '../../src/cli/main.tsx'), 'utf8');
    const start = src.slice(src.indexOf('export function buildStore'), src.indexOf('export function accountStore'));
    const account = src.slice(src.indexOf('export function accountStore'), src.indexOf('function stateDir'));
    for (const name of STEPS) {
      const n = name === 'updateAskWatch' ? 'watchNewRequests' : name;
      const body = name === 'recordAccountId' ? account : start;
      expect(body, name).toContain(`${n}(`);
    }
    expect([...start.matchAll(/\bwatchNewRequests\s*\(/g)].length).toBe(2);
  });
});
