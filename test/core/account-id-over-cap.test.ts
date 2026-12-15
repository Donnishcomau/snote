/**
 * #1095: readAccountId reads an account.json of at most 2048 bytes. A larger one is not read, and it counts as
 * another account's id, so the folder holding it is never taken as free: resolveAccountDir passes it by,
 * recordAccountId refuses it, and the start-up record leaves it as it is. snote itself never writes an id over the
 * cap: #1114 fails that sign-in instead, so no sign-in leaves a folder with kept changes and no id for
 * another identity to take.
 */
import { createHash } from 'node:crypto';
import * as fs from 'node:fs';
import * as http from 'node:http';
import * as os from 'node:os';
import * as path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { readAccountId, recordAccountId, recordSavedAccountId, resolveAccountDir } from '../../src/core/account-id';
import { hasKept, keptChangesNotice, saveToken } from '../../src/core/token';
import { accountStore } from '../../src/cli/main';
import { endSyncClient } from '../../src/core/store';
import { FakeSimperiumServer } from '../fake-simperium/server';

const OTHER_SERVER = 'ws://127.0.0.1:8';
const MY_SERVER = 'ws://127.0.0.1:9';
const CAP = 2048;
const idJson = (email: string, server: string): string => JSON.stringify({ v: 1, email, server });
/** The id of a@b.co on OTHER_SERVER, padded with trailing spaces (still valid JSON) to exactly `bytes` bytes. */
const padded = (bytes: number): string => {
  const t = idJson('a@b.co', OTHER_SERVER);
  return t + ' '.repeat(bytes - Buffer.byteLength(t));
};
/** A server under MY_SERVER whose a@b.co record is exactly `bytes` bytes, filled with `fill` (one or two bytes each). */
const serverOfBytes = (bytes: number, fill: string): string => {
  let s = `${MY_SERVER}/`;
  while (Buffer.byteLength(idJson('a@b.co', s + fill)) <= bytes) s += fill;
  while (Buffer.byteLength(idJson('a@b.co', s)) < bytes) s += 'x';
  return s;
};
const suffix = (server: string): string => createHash('sha256').update(`a@b.co\n${server}`).digest('hex').slice(0, 12);

describe('#1095 an account.json over 2048 bytes counts as another account', () => {
  let root: string;
  let folder: string;

  beforeEach(() => {
    root = fs.mkdtempSync(path.join(os.tmpdir(), 'snote-over-cap-'));
    folder = path.join(root, 'a@b.co');
    fs.mkdirSync(folder);
  });

  afterEach(() => {
    fs.rmSync(root, { recursive: true, force: true });
  });

  it('1: WHEN the folder `a@b.co` holds an account.json of 2049 bytes (the id of a@b.co on `ws://127.0.0.1:8` and trailing spaces) THEN resolveAccountDir for a@b.co on `ws://127.0.0.1:9` gives `a@b.co~<first 12 hex of sha256("a@b.co\\nws://127.0.0.1:9")>`; WHEN the file is 2048 bytes THEN readAccountId reads it as a@b.co on `ws://127.0.0.1:8` and the same folder is passed by', () => {
    fs.writeFileSync(path.join(folder, 'account.json'), padded(CAP + 1));
    expect(resolveAccountDir(root, 'a@b.co', MY_SERVER)).toBe(path.join(root, `a@b.co~${suffix(MY_SERVER)}`));
    fs.writeFileSync(path.join(folder, 'account.json'), padded(CAP));
    expect(readAccountId(folder)).toEqual({ email: 'a@b.co', server: OTHER_SERVER });
    expect(resolveAccountDir(root, 'a@b.co', MY_SERVER)).toBe(path.join(root, `a@b.co~${suffix(MY_SERVER)}`));
  });

  it('2: WHEN recordAccountId runs for a@b.co on `ws://127.0.0.1:9` on the folder holding the 2049-byte account.json THEN it throws `This data folder belongs to another account.` and the file keeps its 2049 bytes', () => {
    const before = padded(CAP + 1);
    fs.writeFileSync(path.join(folder, 'account.json'), before);
    expect(() => recordAccountId(folder, 'a@b.co', MY_SERVER)).toThrow('This data folder belongs to another account.');
    expect(fs.readFileSync(path.join(folder, 'account.json'), 'utf8')).toBe(before);
  });

  it('3: WHEN the root holds a token for a@b.co on `ws://127.0.0.1:9` and the folder `a@b.co` holds the 2049-byte account.json THEN the start-up record leaves that file as it was and makes no other folder', async () => {
    const before = padded(CAP + 1);
    fs.writeFileSync(path.join(folder, 'account.json'), before);
    await saveToken(root, { email: 'a@b.co', token: 't', server: MY_SERVER });
    await recordSavedAccountId(root);
    expect(fs.readFileSync(path.join(folder, 'account.json'), 'utf8')).toBe(before);
    expect(fs.readdirSync(root, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name)).toEqual(['a@b.co']);
  });

  it('4: WHEN a@b.co signs in on a server whose record is 2048 bytes THEN account.json is written and read back as that id; WHEN the record would be 2049 bytes (two-byte `é` letters, so fewer than 2049 characters) THEN recordAccountId throws `Could not choose a data folder for this account.` (#1114), writes no account.json, and resolveAccountDir for that account still gives that folder', () => {
    const fits = serverOfBytes(CAP, 'x');
    recordAccountId(folder, 'a@b.co', fits);
    expect(fs.statSync(path.join(folder, 'account.json')).size).toBe(CAP);
    expect(readAccountId(folder)).toEqual({ email: 'a@b.co', server: fits });

    const other = path.join(root, 'c@d.co');
    fs.mkdirSync(other);
    const long = serverOfBytes(CAP + 1, 'é');
    expect(idJson('c@d.co', long).length).toBeLessThan(CAP + 1);
    expect(Buffer.byteLength(idJson('c@d.co', long))).toBe(CAP + 1);
    expect(() => recordAccountId(other, 'c@d.co', long)).toThrow('Could not choose a data folder for this account.');
    expect(fs.readdirSync(other)).toEqual([]);
    expect(resolveAccountDir(root, 'c@d.co', long)).toBe(other);
  });

  it('5: (upgrade, L1) WHEN the folder `a@b.co` holds its own id written by an earlier build with a server whose record is 2049 bytes, and `unsynced.json` (text `MINE`) THEN resolveAccountDir for that account gives `a@b.co~<first 12 hex of sha256("a@b.co\\n" + that server)>`, the old folder keeps both files byte for byte, and keptChangesNotice for the new folder names `a@b.co`', () => {
    const long = serverOfBytes(CAP + 1, 'x');
    const before = idJson('a@b.co', long);
    expect(Buffer.byteLength(before)).toBe(CAP + 1);
    fs.writeFileSync(path.join(folder, 'account.json'), before);
    fs.writeFileSync(path.join(folder, 'unsynced.json'), 'MINE');
    const chosen = resolveAccountDir(root, 'a@b.co', long);
    expect(chosen).toBe(path.join(root, `a@b.co~${suffix(long)}`));
    expect(fs.readFileSync(path.join(folder, 'account.json'), 'utf8')).toBe(before);
    expect(fs.readFileSync(path.join(folder, 'unsynced.json'), 'utf8')).toBe('MINE');
    expect(keptChangesNotice(root, chosen)).toContain('a@b.co');
  });

  it('6: (#1114,) WHEN a@b.co signs in on a server whose record is over 2048 bytes THEN the sign-in throws `Could not choose a data folder for this account.`, its folder holds no account.json and no kept change; WHEN a@b.co then signs in on `ws://127.0.0.1:9` THEN there is one account folder and its account.json names `ws://127.0.0.1:9`', () => {
    fs.rmdirSync(folder);
    const long = serverOfBytes(CAP + 1, 'x');
    const store = (server: string) => accountStore({ dataDir: root, appId: 'app', server }, { email: 'a@b.co', token: 't' }, () => {});
    expect(() => store(long)).toThrow('Could not choose a data folder for this account.');
    expect(fs.existsSync(path.join(folder, 'account.json'))).toBe(false);
    expect(hasKept(folder)).toBe(false);
    const built = store(MY_SERVER);
    built.stopSaving();
    endSyncClient(built.store); // no client left retrying into test 7's fake timers
    expect(fs.readdirSync(root, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name)).toEqual(['a@b.co']);
    expect(readAccountId(folder)).toEqual({ email: 'a@b.co', server: MY_SERVER });
  });

  it('7: (#1114,) WHEN a@b.co signs in at a fake server (app `test-app`, seeded with the note `fromA`) through a URL whose record is over 2048 bytes THEN the sign-in throws `Could not choose a data folder for this account.` and its sync client is ended before it connects and never reconnects: after the throw and again after the 3 s reconnect delay (fake timers), two HTTP round trips later that server has had no websocket upgrade request and no websocket, and the folder holds no ghosts file', async () => {
    const a = new FakeSimperiumServer();
    await a.start();
    const now = Date.now();
    a.seedBucket('test-app', 'note', [{ id: 'fromA', data: { content: 'FROM-A', creationDate: now, deleted: 0, modificationDate: now, systemTags: [], tags: [] } }]);
    // Two HTTP round trips to that server after the step: an upgrade request the refused client had sent by then reaches the server first.
    const get = (): Promise<void> => new Promise((resolve) => http.get(`${a.url.replace('ws:', 'http:')}/`, (res) => { res.resume(); res.on('end', () => resolve()); }).on('error', () => resolve()));
    const seen = async (): Promise<{ upgrades: number; websockets: number; ghosts: string[] }> => {
      await get();
      await get();
      return { upgrades: a.handshakeHeaders.length, websockets: a.connectionsOpened, ghosts: fs.readdirSync(folder).filter((f) => f.startsWith('ghosts-')) };
    };
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval'] });
    try {
      expect(() => accountStore({ dataDir: root, appId: 'test-app', server: `${a.url}/${'x'.repeat(2100)}` }, { email: 'a@b.co', token: 'test-token' }, () => {})).toThrow('Could not choose a data folder for this account.');
      expect(await seen()).toEqual({ upgrades: 0, websockets: 0, ghosts: [] });
      // The library's reconnect delay is 3 s after a failed connect; a client not ended would connect again now.
      await vi.advanceTimersByTimeAsync(3100);
      expect(await seen()).toEqual({ upgrades: 0, websockets: 0, ghosts: [] });
    } finally {
      vi.useRealTimers();
      a.stop();
    }
  });
});
