/**
 * #1135 (, F621a-c, F626b/c): what a failed sign-in leaves behind. A start that fails (here: recordAccountId refuses
 * the folder, the last step, after the status watcher and the deletion re-send have started) writes nothing more into the
 * account folder or the bar status dir: the tombstone re-send that was waiting on the ghost store writes no tombstones.json
 * and sends no removal; an empty status dir stays empty (F621a, F626c) and another snote's status.json keeps its
 * bytes (F626b); the drafts folder no longer points at the refused account (F621b); no state.json is written. The vendored connection monitor's
 * 1 s timer ends once its client is ended (F621c). A delete forever that reaches a stopped store records no tombstone.
 */
import { EventEmitter } from 'node:events';
import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { accountStore } from '../../src/cli/main';
import { resolveAccountDir } from '../../src/core/account-id';
import { draftsDir } from '../../src/core/editor-drafts';
import { endSyncClient } from '../../src/core/store';
import { start } from '@vendor/state/simperium/functions/connection-monitor';
import { FakeSimperiumServer } from '../fake-simperium/server';

const fail = vi.hoisted(() => ({ step: '' }));
vi.mock('../../src/core/account-id', async (importOriginal) => {
  const real = await importOriginal<typeof import('../../src/core/account-id')>();
  return { ...real, recordAccountId: (...a: Parameters<typeof real.recordAccountId>) => { if (fail.step === 'recordAccountId') throw new Error('STEP-FAILED recordAccountId'); return real.recordAccountId(...a); } };
});
vi.mock('../../src/core/simperium-stale-change-fix', async (importOriginal) => {
  const real = await importOriginal<typeof import('../../src/core/simperium-stale-change-fix')>();
  return { ...real, installStaleChangeFix: (...a: Parameters<typeof real.installStaleChangeFix>) => { if (fail.step === 'installStaleChangeFix') throw new Error('STEP-FAILED installStaleChangeFix'); return real.installStaleChangeFix(...a); } };
});

const OTHER = '{"version":1,"count":7,"last":null,"synced":null,"alive":"2026-12-13T05:00:00.000Z"}';

describe('#1135 a failed sign-in leaves the folder and the status dir as they were', () => {
  let root: string;
  let server: FakeSimperiumServer;
  let statusDir: string;

  beforeEach(async () => {
    root = fs.mkdtempSync(path.join(os.tmpdir(), 'snote-1135s-'));
    statusDir = fs.mkdtempSync(path.join(root, 'status-'));
    server = new FakeSimperiumServer();
    server.silentUpgrades = 1000;
    await server.start();
  });

  afterEach(() => {
    fail.step = '';
    vi.useRealTimers();
    server.stop();
    fs.rmSync(root, { recursive: true, force: true });
  });

  const signIn = () => accountStore({ dataDir: root, appId: 'test-app', server: server.url, statusDir, statusDelayMs: 10 }, { email: 'a@b.co', token: 'test-token' }, () => {});
  const failedStart = async (step: string): Promise<void> => {
    fail.step = step;
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval'] });
    expect(() => signIn()).toThrow(`STEP-FAILED ${step}`);
    await vi.advanceTimersByTimeAsync(3100); // past the 10 ms status write, the 0 ms drafts timer and the re-send's wait
    vi.useRealTimers();
  };

  it('1: WHEN tombstones.json holds ["n1"], the note ghost holds n1 at version 1 and recordAccountId throws `STEP-FAILED recordAccountId` THEN after 3.1 s tombstones.json is the same file (inode and bytes)', async () => {
    const dir = resolveAccountDir(root, 'a@b.co', server.url);
    fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
    fs.writeFileSync(path.join(dir, 'tombstones.json'), '["n1"]', { mode: 0o600 });
    fs.writeFileSync(path.join(dir, 'ghosts-note.json'), JSON.stringify({ version: 1, cv: '', ghosts: [{ key: 'n1', version: 1, data: { content: 'x' } }] }), { mode: 0o600 });
    const before = fs.statSync(path.join(dir, 'tombstones.json')).ino;
    await failedStart('recordAccountId');
    expect(fs.statSync(path.join(dir, 'tombstones.json')).ino).toBe(before);
    expect(fs.readFileSync(path.join(dir, 'tombstones.json'), 'utf8')).toBe('["n1"]');
  });

  it('2: (F621a, F626c) WHEN the bar status dir is empty and recordAccountId throws `STEP-FAILED recordAccountId` (the status watcher has started) THEN after 3.1 s the status dir is still empty', async () => {
    await failedStart('recordAccountId');
    expect(fs.readdirSync(statusDir)).toEqual([]);
  });

  it.each(['recordAccountId', 'installStaleChangeFix'])('3: (F626b) WHEN the bar status dir holds another snote\'s status.json `{"version":1,"count":7,...}` and %s throws THEN after 3.1 s that status.json has the same bytes (it is not marked not running)', async (step) => {
    fs.writeFileSync(path.join(statusDir, 'status.json'), OTHER, { mode: 0o600 });
    await failedStart(step);
    expect(fs.readFileSync(path.join(statusDir, 'status.json'), 'utf8')).toBe(OTHER);
    expect(fs.readdirSync(statusDir)).toEqual(['status.json']);
  });

  it('4: (F621b) WHEN recordAccountId throws `STEP-FAILED recordAccountId` THEN the drafts folder is no longer the refused account\'s `<folder>/drafts`', async () => {
    await failedStart('recordAccountId');
    expect(draftsDir()).not.toBe(path.join(resolveAccountDir(root, 'a@b.co', server.url), 'drafts'));
  });

  it('7: (#1370,) WHEN the folder holds a note ghost and recordAccountId throws `STEP-FAILED recordAccountId` THEN after 3.1 s the refused account folder has no state.json', async () => {
    const dir = resolveAccountDir(root, 'a@b.co', server.url);
    fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
    fs.writeFileSync(path.join(dir, 'ghosts-note.json'), JSON.stringify({ version: 1, cv: '', ghosts: [{ key: 'n1', version: 1, data: { content: 'x' } }] }), { mode: 0o600 });
    await failedStart('recordAccountId');
    expect(fs.existsSync(path.join(dir, 'state.json'))).toBe(false);
  });

  it('6: WHEN a@b.co signs in, its start is stopped (a quit or sign-out stop) and a `DELETE_NOTE_FOREVER` for n2 then reaches the stopped store THEN no tombstones.json is written', () => {
    const built = signIn();
    built.stopSaving();
    endSyncClient(built.store);
    built.store.dispatch({ type: 'DELETE_NOTE_FOREVER', noteId: 'n2' } as never);
    expect(fs.existsSync(path.join(resolveAccountDir(root, 'a@b.co', server.url), 'tombstones.json'))).toBe(false);
  });
});

describe('#1135 (F621c) the vendored connection monitor stops with its client', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('5: WHEN a green connection\'s client is ended (client.end() sets reconnect to false) THEN within 1 s the monitor\'s timer is gone and 10 s later it has dispatched nothing (no `red`)', async () => {
    vi.useFakeTimers();
    vi.stubGlobal('window', { addEventListener: () => {} });
    vi.stubGlobal('navigator', { onLine: true });
    const client = Object.assign(new EventEmitter(), { reconnect: true });
    const dispatch = vi.fn();
    start(client as never, { dispatch, getState: () => ({ simperium: { connectionStatus: 'green' } }) } as never);
    expect(vi.getTimerCount()).toBe(1);
    client.reconnect = false;
    await vi.advanceTimersByTimeAsync(1000);
    expect(vi.getTimerCount()).toBe(0);
    await vi.advanceTimersByTimeAsync(10_000);
    expect(dispatch).not.toHaveBeenCalled();
  });
});
