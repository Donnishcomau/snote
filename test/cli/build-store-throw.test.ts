/**
 * #1118: a start-up step that throws inside buildStore leaves nothing running. The sign-in reports that step's own
 * error, its sync client is ended with its socket closed (it never connects, and never reconnects after the library's
 * 3 s delay), and the instance lock is released, so the same account can sign in again. A start that never took the lock
 * (another start holds it) releases nothing. One step is made to throw per test: loadUnsynced (before the client
 * starts), trackOwnEchoes (after the client starts, before the full stop exists), installStaleChangeFix (after it),
 * sweepStaleTemps (the first step after the lock,) and watchNewRequests (the last step before the bar's status
 * watcher, a failed start writes no status.json), and the update-ask watcher alone (with a draft waiting,
 * nothing of the failed start keeps running after its lock is released: no state.json is saved, no request is taken and,
 * F626a, the draft is not read and no notice is published).
 */
import * as fs from 'node:fs';
import * as http from 'node:http';
import * as os from 'node:os';
import * as path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { accountStore } from '../../src/cli/main';
import { currentProblem } from '../../src/core/problem-signal';
import { endSyncClient } from '../../src/core/store';
import { FakeSimperiumServer } from '../fake-simperium/server';

const fail = vi.hoisted(() => ({ step: '' }));
const boom = (step: string): void => {
  if (fail.step === step) throw new Error(`STEP-FAILED ${step}`);
};

const recoverCalls = vi.hoisted(() => ({ n: 0 }));
vi.mock('../../src/core/editor-drafts', async (importOriginal) => {
  const real = await importOriginal<typeof import('../../src/core/editor-drafts')>();
  return { ...real, recoverDrafts: (...a: Parameters<typeof real.recoverDrafts>) => (recoverCalls.n++, real.recoverDrafts(...a)) };
});
vi.mock('../../src/core/unsynced', async (importOriginal) => {
  const real = await importOriginal<typeof import('../../src/core/unsynced')>();
  return { ...real, loadUnsynced: (...a: Parameters<typeof real.loadUnsynced>) => (boom('loadUnsynced'), real.loadUnsynced(...a)) };
});
vi.mock('../../src/core/own-echoes', async (importOriginal) => {
  const real = await importOriginal<typeof import('../../src/core/own-echoes')>();
  return { ...real, trackOwnEchoes: (...a: Parameters<typeof real.trackOwnEchoes>) => (boom('trackOwnEchoes'), real.trackOwnEchoes(...a)) };
});
const lockSeen = vi.hoisted(() => ({ calls: [] as boolean[], lockFile: '' }));
vi.mock('../../src/core/secure-fs', async (importOriginal) => {
  const real = await importOriginal<typeof import('../../src/core/secure-fs')>();
  const nfs = await import('node:fs');
  return { ...real, secureWriteFileSync: (...a: Parameters<typeof real.secureWriteFileSync>) => { if (lockSeen.lockFile && String(a[0]).endsWith('state.json')) lockSeen.calls.push(nfs.existsSync(lockSeen.lockFile)); return real.secureWriteFileSync(...a); } };
});
vi.mock('../../src/core/token', async (importOriginal) => {
  const real = await importOriginal<typeof import('../../src/core/token')>();
  return { ...real, sweepStaleTemps: (...a: Parameters<typeof real.sweepStaleTemps>) => (boom('sweepStaleTemps'), real.sweepStaleTemps(...a)) };
});
vi.mock('../../src/core/new-request', async (importOriginal) => {
  const real = await importOriginal<typeof import('../../src/core/new-request')>();
  // The first call watches new-note.request; the second (with a `file`) is the update ask: `updateAskWatch` fails only that one.
  return { ...real, watchNewRequests: (...a: Parameters<typeof real.watchNewRequests>) => (boom(a[2]?.file === undefined ? 'watchNewRequests' : 'updateAskWatch'), real.watchNewRequests(...a)) };
});
vi.mock('../../src/core/simperium-stale-change-fix', async (importOriginal) => {
  const real = await importOriginal<typeof import('../../src/core/simperium-stale-change-fix')>();
  return { ...real, installStaleChangeFix: (...a: Parameters<typeof real.installStaleChangeFix>) => (boom('installStaleChangeFix'), real.installStaleChangeFix(...a)) };
});

describe('#1118 a start-up step that throws leaves no client running and no lock held', () => {
  let root: string;
  let server: FakeSimperiumServer;

  beforeEach(async () => {
    root = fs.mkdtempSync(path.join(os.tmpdir(), 'snote-1118-'));
    server = new FakeSimperiumServer();
    server.silentUpgrades = 1000; // an upgrade request that arrives is held unanswered: a client that was not ended stays connecting
    await server.start();
    fail.step = '';
    statusDir = undefined;
  });

  afterEach(() => {
    fail.step = '';
    vi.useRealTimers();
    server.stop();
    fs.rmSync(root, { recursive: true, force: true });
  });

  let statusDir: string | undefined;
  const signIn = () => accountStore({ dataDir: root, appId: 'test-app', server: server.url, statusDir, statusDelayMs: 10 }, { email: 'a@b.co', token: 'test-token' }, () => {});
  // Two HTTP round trips to the server: an upgrade request the client had sent by then reaches the server first.
  const get = (): Promise<void> => new Promise((resolve) => http.get(`${server.url.replace('ws:', 'http:')}/`, (res) => { res.resume(); res.on('end', () => resolve()); }).on('error', () => resolve()));
  const seen = async (): Promise<{ upgrades: number; websockets: number }> => {
    await get();
    await get();
    return { upgrades: server.handshakeHeaders.length, websockets: server.connectionsOpened };
  };
  /** The same account signs in again with no step failing; it throws if the failed start left the lock held. */
  const signInAgain = (): void => {
    fail.step = '';
    const again = signIn();
    again.stopSaving();
    endSyncClient(again.store);
  };

  const failedStart = async (step: string): Promise<void> => {
    fail.step = step;
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval'] });
    expect(() => signIn()).toThrow(`STEP-FAILED ${step}`);
    expect(await seen()).toEqual({ upgrades: 0, websockets: 0 });
    // The library's reconnect delay is 3 s after a failed connect; a client not ended would connect again now.
    await vi.advanceTimersByTimeAsync(3100);
    expect(await seen()).toEqual({ upgrades: 0, websockets: 0 });
    if (statusDir) expect(fs.readdirSync(statusDir)).toEqual([]); // nothing written into the bar's status dir
    vi.useRealTimers();
    expect(() => signInAgain()).not.toThrow();
  };

  it('1: WHEN a bar status dir exists and installStaleChangeFix (the last buildStore step that can throw) throws `STEP-FAILED installStaleChangeFix` during a@b.co\'s sign-in at a fake server that holds every upgrade request THEN the sign-in throws that error; the status dir stays empty; two HTTP round trips later, and again after the 3 s reconnect delay (fake timers), the server has had no upgrade request and no websocket; and a@b.co then signs in again without an error', async () => {
    statusDir = fs.mkdtempSync(path.join(root, 'status-')); // F621a: the last step before the status watcher starts
    await failedStart('installStaleChangeFix');
  });

  it('2: WHEN trackOwnEchoes throws `STEP-FAILED trackOwnEchoes` (the client has started, the full stop is not yet built) THEN the same as test 1: that error, no upgrade request and no websocket before and after the 3 s delay, and a@b.co signs in again without an error', async () => {
    await failedStart('trackOwnEchoes');
  });

  it('3: WHEN loadUnsynced throws `STEP-FAILED loadUnsynced` (after the lock is taken, before the client starts) THEN the sign-in throws that error, the server has had no upgrade request and no websocket, and a@b.co signs in again without an error', async () => {
    await failedStart('loadUnsynced');
  });

  it('4: (unchanged) WHEN a@b.co is signed in and a second sign-in for a@b.co starts THEN the second throws `another snote is already using` and releases nothing: a third sign-in throws the same; after the first stops, a@b.co signs in again without an error', () => {
    const first = signIn();
    try {
      expect(() => signIn()).toThrow('another snote is already using');
      expect(() => signIn()).toThrow('another snote is already using');
    } finally {
      first.stopSaving();
      endSyncClient(first.store);
    }
    expect(() => signInAgain()).not.toThrow();
  });

  it('5: WHEN sweepStaleTemps throws `STEP-FAILED sweepStaleTemps` (the first step after the lock is taken) THEN the sign-in throws that error, the server has had no upgrade request and no websocket, and a@b.co then signs in again without an error', async () => {
    await failedStart('sweepStaleTemps');
  });

  it('6: WHEN a bar status dir exists and watchNewRequests throws `STEP-FAILED watchNewRequests` THEN the same as test 1, and after the 3 s delay (fake timers, status delay 10 ms) the status dir is still empty (no status.json, no heartbeat) before a@b.co signs in again without an error', async () => {
    statusDir = fs.mkdtempSync(path.join(root, 'status-'));
    await failedStart('watchNewRequests');
  });

  it('7: WHEN a draft `RECOVER-ME` waits in a@b.co\'s drafts folder and only the update-ask watcher (the second watchNewRequests call) throws `STEP-FAILED updateAskWatch` THEN the sign-in throws that error; after the failure a `new-note.request` is dropped in the account folder and fake timers advance 3 s (past the 500 ms save, the 0 ms drafts timer and the 1 s request poll): the folder has no state.json and no unsynced.json, the draft file is still there, and the request file is still there (nobody took it), no notice was published (no `Restored 1 note`, F626a), the bar status dir is empty, and the server had no upgrade; a@b.co then signs in again without an error', async () => {
    const folder = path.join(root, 'a@b.co');
    const draft = path.join(folder, 'drafts', 'snote-1118', 'note.md');
    fs.mkdirSync(path.dirname(draft), { recursive: true, mode: 0o700 });
    fs.writeFileSync(draft, 'RECOVER-ME', { mode: 0o600 });
    const blank = path.join(folder, 'drafts', 'snote-blank', 'note.md'); // an empty draft is removed the moment a start reads it
    fs.mkdirSync(path.dirname(blank), { recursive: true, mode: 0o700 });
    fs.writeFileSync(blank, '  \n', { mode: 0o600 });
    statusDir = fs.mkdtempSync(path.join(root, 'status-'));
    fail.step = 'updateAskWatch';
    currentProblem(); // the notice slot starts empty
    recoverCalls.n = 0;
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval'] });
    expect(() => signIn()).toThrow('STEP-FAILED updateAskWatch');
    const request = path.join(folder, 'new-note.request');
    fs.writeFileSync(request, String(Date.now()), { mode: 0o600 });
    await vi.advanceTimersByTimeAsync(3000);
    expect({ state: fs.existsSync(path.join(folder, 'state.json')), unsynced: fs.existsSync(path.join(folder, 'unsynced.json')), draft: fs.existsSync(draft), blank: fs.existsSync(blank), request: fs.existsSync(request) }).toEqual({ state: false, unsynced: false, draft: true, blank: true, request: true });
    expect(currentProblem()).toBeNull(); // F626a: the failed start's drafts timer published no notice
    expect(recoverCalls.n).toBe(0); // failed start's 0 ms drafts timer never invokes recoverDrafts
    expect(await seen()).toEqual({ upgrades: 0, websockets: 0 });
    expect(fs.readdirSync(statusDir)).toEqual([]);
    vi.useRealTimers();
    fs.rmSync(request);
    expect(() => signInAgain()).not.toThrow();
  });

  it('8: (order) WHEN a@b.co is signed in with a note change not yet saved and its stop runs THEN the last save of state.json happens while a@b.co\'s instance lock file still exists, and the lock file is gone after the stop', () => {
    const built = signIn();
    lockSeen.lockFile = path.join(root, 'a@b.co', 'instance.lock');
    lockSeen.calls = [];
    built.store.dispatch({ type: 'CREATE_NOTE_WITH_ID', noteId: 'n-1118', note: { content: 'PENDING-SAVE', systemTags: [], tags: [] } } as never);
    built.stopSaving();
    endSyncClient(built.store);
    expect(lockSeen.calls.length).toBeGreaterThan(0);
    expect(lockSeen.calls).not.toContain(false);
    expect(fs.existsSync(lockSeen.lockFile)).toBe(false);
    lockSeen.lockFile = '';
  });

  it('9: (every watcher) WHEN installStaleChangeFix throws and, after the failure, a `new-note.request` and an `update-ask.request` are dropped in a@b.co\'s folder and fake timers advance 3 s THEN both files are still there (neither poller took them), and a@b.co then signs in again without an error', async () => {
    fail.step = 'installStaleChangeFix';
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval'] });
    expect(() => signIn()).toThrow('STEP-FAILED installStaleChangeFix');
    const folder = path.join(root, 'a@b.co');
    const files = ['new-note.request', 'update-ask.request'].map((n) => path.join(folder, n));
    for (const f of files) fs.writeFileSync(f, String(Date.now()), { mode: 0o600 });
    await vi.advanceTimersByTimeAsync(3000);
    expect(files.map((f) => fs.existsSync(f))).toEqual([true, true]);
    vi.useRealTimers();
    for (const f of files) fs.rmSync(f);
    expect(() => signInAgain()).not.toThrow();
  });
});
