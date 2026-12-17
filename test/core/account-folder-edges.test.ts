import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';
import { describe, it, expect, beforeEach, afterEach } from 'vitest';

import { identityOf, readAccountId, recordAccountId, recordSavedAccountId, resolveAccountDir } from '../../src/core/account-id';
import { acquireInstanceLock } from '../../src/core/instance-lock';
import { forcedSignOut, keptChangesNotice, prepareDataDir, saveToken } from '../../src/core/token';
import { main } from '../../src/cli/main';
import { makeStore } from '../../src/core/store';
import { saveState } from '../../src/core/persistence';
import type { EntityId } from '@vendor/types';

const OTHER_SERVER = 'ws://127.0.0.1:8';
const MY_SERVER = 'ws://127.0.0.1:9';
const idJson = (email: string, server: string): string => JSON.stringify({ v: 1, email, server });

describe('account folder edges: the legacy move and the recorded server', () => {
  let root: string;

  beforeEach(() => {
    root = fs.mkdtempSync(path.join(os.tmpdir(), 'snote-edges-'));
  });

  afterEach(() => {
    fs.rmSync(root, { recursive: true, force: true });
  });

  const folders = (): string[] =>
    fs
      .readdirSync(root, { withFileTypes: true })
      .filter((e) => e.isDirectory())
      .map((e) => e.name)
      .sort();

  it("19: WHEN identityOf gets `https://u:p@bücher.example/` and `wss://ü:pw@é.example/x` (Latin-1 letters in the host) alternately 50000 times in one process THEN no result parses with a user name or password, and the results are `https://bücher.example/` (the cut text) and `wss://xn--9ca.example/x` (the URL's own text: it holds the user name `ü` encoded, so the cut does not apply)", () => {
    // L5 (first in the file, so the strip is still on its first optimised path when it runs): on Node 22 a warm URL.canParse says no to these hosts while new URL parses them; the strip must hold once hot
    const raws = ['https://u:p@bücher.example/', 'wss://ü:pw@é.example/x'];
    const seen = new Set<string>();
    let kept = 0;
    for (let i = 0; i < 50000; i++) {
      const got = identityOf('a@b.co', raws[i % 2]).server;
      seen.add(got);
      let u: URL | null = null;
      try { u = new URL(got); } catch { /* not a URL */ }
      if (!u || u.username !== '' || u.password !== '') kept++;
    }
    expect(kept).toBe(0);
    expect([...seen].sort()).toEqual(['https://bücher.example/', 'wss://xn--9ca.example/x']);
  });

  it("20: WHEN src/core/account-id.ts is read THEN no code line (comment lines aside) holds `canParse` (L6: on Node 22 a warm canParse says no to a Latin-1 host, so the strip parses only with new URL)", () => {
    const code = fs.readFileSync(path.join(__dirname, '../../src/core/account-id.ts'), 'utf8').split('\n').filter((l) => !l.trim().startsWith('//'));
    expect(code.filter((l) => l.includes('canParse'))).toEqual([]);
  });

  it("1: WHEN the root holds a token for a@b.co on server `ws://127.0.0.1:9`, a legacy `state.json` (text `ROOT`), and the folder `a@b.co` already names that email on server `ws://127.0.0.1:8` with its own `state.json` (text `OTHER`) and `blog.json` (text `BLOGOTHER`) THEN `await prepareDataDir(root, resolveAccountDir)` resolves `['state.json']`, `a@b.co/state.json` still reads `OTHER`, `a@b.co/blog.json` still reads `BLOGOTHER`, the root has no `blog.json`, and the other folder starts with `a@b.co~` and holds `state.json` with the text `ROOT`", async () => {
    await saveToken(root, { email: 'a@b.co', token: 't', server: MY_SERVER });
    fs.writeFileSync(path.join(root, 'state.json'), 'ROOT');
    const other = path.join(root, 'a@b.co');
    fs.mkdirSync(other);
    fs.writeFileSync(path.join(other, 'account.json'), idJson('a@b.co', OTHER_SERVER));
    fs.writeFileSync(path.join(other, 'state.json'), 'OTHER');
    fs.writeFileSync(path.join(other, 'blog.json'), 'BLOGOTHER');

    const moved = await prepareDataDir(root, resolveAccountDir);

    expect(moved).toEqual(['state.json']);
    expect(fs.readFileSync(path.join(other, 'state.json'), 'utf8')).toBe('OTHER');
    expect(fs.readFileSync(path.join(other, 'blog.json'), 'utf8')).toBe('BLOGOTHER');
    expect(fs.existsSync(path.join(root, 'blog.json'))).toBe(false);
    const mine = folders().filter((n) => n !== 'a@b.co');
    expect(mine).toHaveLength(1);
    expect(mine[0].startsWith('a@b.co~')).toBe(true);
    expect(fs.readFileSync(path.join(root, mine[0], 'state.json'), 'utf8')).toBe('ROOT');
  });

  it("2: WHEN the root holds a token for a@b.co on server `ws://127.0.0.1:9`, a legacy `state.json` (text `ROOT`) and no `a@b.co` folder THEN `await prepareDataDir(root, resolveAccountDir)` resolves `['state.json']` and `a@b.co/state.json` reads `ROOT`", async () => {
    await saveToken(root, { email: 'a@b.co', token: 't', server: MY_SERVER });
    fs.writeFileSync(path.join(root, 'state.json'), 'ROOT');

    const moved = await prepareDataDir(root, resolveAccountDir);

    expect(moved).toEqual(['state.json']);
    expect(folders()).toEqual(['a@b.co']);
    expect(fs.readFileSync(path.join(root, 'a@b.co', 'state.json'), 'utf8')).toBe('ROOT');
  });

  it('3: WHEN the folders `a@b.co`, `a@b.co~S`, `a@b.co~S~S` and `a@b.co~S~S~S` (S the 12 hex characters resolveAccountDir adds for `ws://127.0.0.1:9`) each name a different other server and the root holds a token for a@b.co on that server and a `state.json` (text `ROOT`) THEN `await prepareDataDir(root, resolveAccountDir)` resolves `[]`, the root `state.json` still reads `ROOT` and no fifth folder is created', async () => {
    await saveToken(root, { email: 'a@b.co', token: 't', server: MY_SERVER });
    fs.writeFileSync(path.join(root, 'state.json'), 'ROOT');
    const suffix = createHash('sha256').update('a@b.co\n' + MY_SERVER).digest('hex').slice(0, 12);
    let name = 'a@b.co';
    for (let i = 0; i < 4; i++) {
      fs.mkdirSync(path.join(root, name));
      fs.writeFileSync(path.join(root, name, 'account.json'), idJson('a@b.co', `ws://127.0.0.1:${100 + i}`));
      name += '~' + suffix;
    }

    const moved = await prepareDataDir(root, resolveAccountDir);

    expect(moved).toEqual([]);
    expect(fs.readFileSync(path.join(root, 'state.json'), 'utf8')).toBe('ROOT');
    expect(folders()).toHaveLength(4);
  });

  it("4: WHEN `recordAccountId` finds the id `a@b.co` on server `ws://127.0.0.1:8` in a folder after the lock and is asked for server `ws://127.0.0.1:9` THEN it throws `This data folder belongs to another account.` and the folder's `account.json` is unchanged", () => {
    const folder = path.join(root, 'a@b.co');
    fs.mkdirSync(folder);
    const before = idJson('a@b.co', OTHER_SERVER);
    fs.writeFileSync(path.join(folder, 'account.json'), before);

    expect(() => recordAccountId(folder, 'a@b.co', MY_SERVER)).toThrow('This data folder belongs to another account.');
    expect(fs.readFileSync(path.join(folder, 'account.json'), 'utf8')).toBe(before);
  });

  it("5: WHEN `identityOf` gets the server `wss://user:pw@host.example/x` THEN its server is `wss://host.example/x`, and the servers `ws://127.0.0.1:9`, `https://host.example` and `not a url` come back byte for byte, and no server gives `default`", () => {
    expect(identityOf('a@b.co', 'wss://user:pw@host.example/x').server).toBe('wss://host.example/x');
    expect(identityOf('a@b.co', 'wss://user@host.example/x').server).toBe('wss://host.example/x');
    expect(identityOf('a@b.co', MY_SERVER).server).toBe(MY_SERVER);
    expect(identityOf('a@b.co', 'https://host.example').server).toBe('https://host.example');
    expect(identityOf('a@b.co', 'not a url').server).toBe('not a url');
    expect(identityOf('a@b.co', undefined).server).toBe('default');
    // fix round 3: only the user name and password text goes; the rest is kept as typed
    expect(identityOf('a@b.co', 'wss://user:pw@host.example').server).toBe('wss://host.example');
    expect(identityOf('a@b.co', 'wss://user:pw@HOST.example:443/x').server).toBe('wss://HOST.example:443/x');
    expect(identityOf('a@b.co', 'wss://user:p@ss@host.example/x').server).toBe('wss://host.example/x');
    expect(identityOf('a@b.co', 'wss://host.example/x@y').server).toBe('wss://host.example/x@y');
    expect(identityOf('a@b.co', 'wss://user:pw@host.example')).toEqual(identityOf('a@b.co', 'wss://host.example'));
    for (const raw of [' wss://user:pw@host.example', '\twss://user:pw@host.example', 'w\tss://user:pw@host.example', 'wss:user:pw@host.example', 'wss:\\\\user:pw@host.example', 'wss://us\ter:p\nw@host.example', 'foo://user:pw@\\@z']) {
      const u = new URL(identityOf('a@b.co', raw).server);
      expect([u.username, u.password]).toEqual(['', '']);
    }
    // L3: stripping twice gives the same text as once, and no identity parses with a user name or password
    // fix round 4: WHATWG URL decides; `wss://h\@/x@y` has host h and no user name, so it is kept as typed
    expect(identityOf('a@b.co', 'wss://h\\@/x@y').server).toBe('wss://h\\@/x@y');
    expect(identityOf('a@b.co', 'wss://h\\@/u:p@x').server).toBe('wss://h\\@/u:p@x');
    // fix round 4 (CI review): two hosts that differ only before a backslash stay two identities
    const alpha = identityOf('a@b.co', 'wss://alpha.example\\p@x.example/v1').server;
    const beta = identityOf('a@b.co', 'wss://beta.example\\q@x.example/v1').server;
    expect([alpha, beta]).toEqual(['wss://alpha.example\\p@x.example/v1', 'wss://beta.example\\q@x.example/v1']);
    expect([new URL(alpha).host, new URL(beta).host]).toEqual(['alpha.example', 'beta.example']);
    for (const raw of ['wss://user:pw@host.example/x', 'wss://host.example/x@y', 'wss://h\\@/x@y', 'wss://h\\@/u:p@x', 'wss://h\\@/a@/b@/c', 'foo://user:pw@\\@z', 'wss:\\\\a@b\\@/c@d', 'not a url', MY_SERVER]) {
      const once = identityOf('a@b.co', raw).server;
      expect(identityOf('a@b.co', once).server).toBe(once);
      let u: URL | null = null;
      try { u = new URL(once); } catch { /* not a URL: nothing to parse */ }
      expect([u?.username ?? '', u?.password ?? '']).toEqual(['', '']);
    }
  });

  it('6: WHEN a@b.co signs in on `wss://user:pw@host.example/x`, then a server-forced sign-out runs THEN `account.json` exists, its text holds neither `user` nor `pw`, and it names the server `wss://host.example/x`; and signing in on `wss://host.example/x` resolves the same folder', async () => {
    await saveToken(root, { email: 'a@b.co', token: 't', server: 'wss://user:pw@host.example/x' });
    const folder = resolveAccountDir(root, 'a@b.co', 'wss://user:pw@host.example/x');
    fs.mkdirSync(folder);
    recordAccountId(folder, 'a@b.co', 'wss://user:pw@host.example/x');

    forcedSignOut(root);

    const text = fs.readFileSync(path.join(folder, 'account.json'), 'utf8');
    expect(text).not.toContain('user');
    expect(text).not.toContain('pw');
    expect(JSON.parse(text)).toEqual({ v: 1, email: 'a@b.co', server: 'wss://host.example/x' });
    expect(resolveAccountDir(root, 'a@b.co', 'wss://host.example/x')).toBe(folder);
  });

  it("7: WHEN the folder `a@b.co` holds the id a@b.co on `wss://user:pw@host.example/x` (as an older build recorded it) and a@b.co signs in again on that server THEN resolveAccountDir returns that same folder, and after `recordAccountId` its `account.json` reads exactly `{\"v\":1,\"email\":\"a@b.co\",\"server\":\"wss://host.example/x\"}`", () => {
    const folder = path.join(root, 'a@b.co');
    fs.mkdirSync(folder);
    fs.writeFileSync(path.join(folder, 'account.json'), idJson('a@b.co', 'wss://user:pw@host.example/x'));

    expect(resolveAccountDir(root, 'a@b.co', 'wss://user:pw@host.example/x')).toBe(folder);
    recordAccountId(folder, 'a@b.co', 'wss://user:pw@host.example/x');

    expect(fs.readFileSync(path.join(folder, 'account.json'), 'utf8')).toBe(idJson('a@b.co', 'wss://host.example/x'));
    expect(folders()).toEqual(['a@b.co']);
  });

  it("8: WHEN `a@b.co` records a@b.co on `ws://127.0.0.1:8` and `a@b.co~<first 12 hex of sha256(\"a@b.co\\nwss://user:pw@host.example/x\")>` (as an older build named it) records a@b.co on `wss://user:pw@host.example/x` and holds `unsynced.json` (text `MINE`) THEN start-up (prepareDataDir with resolveAccountDir, then recordSavedAccountId, token saved on that server) moves `state.json` into that folder and then renames it to `a@b.co~<first 12 hex of sha256(\"a@b.co\\nwss://host.example/x\")>` (#1051), resolveAccountDir for that server and for `wss://host.example/x` both choose the renamed folder, and after `recordAccountId` its `account.json` holds neither `user` nor `pw`, `unsynced.json` reads `MINE` and no third `a@b.co` folder exists", async () => {
    const RAW = 'wss://user:pw@host.example/x';
    const old = 'a@b.co~' + createHash('sha256').update('a@b.co\n' + RAW).digest('hex').slice(0, 12);
    fs.mkdirSync(path.join(root, 'a@b.co'));
    fs.writeFileSync(path.join(root, 'a@b.co', 'account.json'), idJson('a@b.co', OTHER_SERVER));
    const folder = path.join(root, old);
    fs.mkdirSync(folder);
    fs.writeFileSync(path.join(folder, 'account.json'), idJson('a@b.co', RAW));
    fs.writeFileSync(path.join(folder, 'unsynced.json'), 'MINE');
    await saveToken(root, { email: 'a@b.co', token: 't', server: RAW });
    fs.writeFileSync(path.join(root, 'state.json'), 'ROOT');

    expect(await prepareDataDir(root, resolveAccountDir)).toEqual(['state.json']);
    expect(fs.readdirSync(folder).sort()).toEqual(['account.json', 'state.json', 'unsynced.json']);
    await recordSavedAccountId(root);
    // #1051: renamed to the name this build makes for the identity without the user name and password
    const moved = path.join(root, 'a@b.co~' + createHash('sha256').update('a@b.co\nwss://host.example/x').digest('hex').slice(0, 12));
    expect(folders()).toEqual(['a@b.co', path.basename(moved)].sort());
    expect(fs.readdirSync(moved).sort()).toEqual(['account.json', 'state.json', 'unsynced.json']);
    expect(fs.readFileSync(path.join(moved, 'state.json'), 'utf8')).toBe('ROOT');
    expect(resolveAccountDir(root, 'a@b.co', RAW)).toBe(moved);
    expect(resolveAccountDir(root, 'a@b.co', 'wss://host.example/x')).toBe(moved);
    recordAccountId(moved, 'a@b.co', RAW);

    const text = fs.readFileSync(path.join(moved, 'account.json'), 'utf8');
    expect(text).not.toContain('user');
    expect(text).not.toContain('pw');
    expect(fs.readFileSync(path.join(moved, 'unsynced.json'), 'utf8')).toBe('MINE');
    expect(folders()).toEqual(['a@b.co', path.basename(moved)].sort());
  });

  it("9: WHEN `a@b.co` records a@b.co on `wss://host.example/x` and `a@b.co~<old suffix>` (as an older build named it) records a@b.co on the userinfo form of that URL with `unsynced.json` (text `MINE`) and a@b.co signs in on either form THEN the second folder is chosen before and after the sign-in, no account.json under the root holds `user` or `pw`, the second folder still holds only `account.json` and `unsynced.json` reading `MINE`, `a@b.co` still holds only `account.json`, and keptChangesNotice for the chosen folder is null; and once the second folder holds no kept change, `a@b.co` is chosen", () => {
    const RAW = 'wss://user:pw@host.example/x';
    const old = 'a@b.co~' + createHash('sha256').update('a@b.co\n' + RAW).digest('hex').slice(0, 12);
    for (const signIn of [RAW, 'wss://host.example/x']) {
      fs.rmSync(root, { recursive: true, force: true });
      fs.mkdirSync(path.join(root, old), { recursive: true });
      fs.mkdirSync(path.join(root, 'a@b.co'));
      fs.writeFileSync(path.join(root, 'a@b.co', 'account.json'), idJson('a@b.co', 'wss://host.example/x'));
      fs.writeFileSync(path.join(root, old, 'account.json'), idJson('a@b.co', RAW));
      fs.writeFileSync(path.join(root, old, 'unsynced.json'), 'MINE');

      const folder = resolveAccountDir(root, 'a@b.co', signIn);
      expect(folder).toBe(path.join(root, old));
      recordAccountId(folder, 'a@b.co', signIn);

      for (const name of folders()) {
        const text = fs.readFileSync(path.join(root, name, 'account.json'), 'utf8');
        expect(text).not.toContain('user');
        expect(text).not.toContain('pw');
      }
      expect(fs.readdirSync(path.join(root, old)).sort()).toEqual(['account.json', 'unsynced.json']);
      expect(fs.readFileSync(path.join(root, old, 'unsynced.json'), 'utf8')).toBe('MINE');
      expect(fs.readdirSync(path.join(root, 'a@b.co'))).toEqual(['account.json']);
      expect(keptChangesNotice(root, folder)).toBeNull();
      expect(resolveAccountDir(root, 'a@b.co', signIn)).toBe(folder);
      // fix round 3: while a snote holds the folder its changes drain and it stays chosen; after it ends, the first
      const held = acquireInstanceLock(folder);
      try {
        fs.writeFileSync(path.join(root, old, 'unsynced.json'), '{}');
        expect(resolveAccountDir(root, 'a@b.co', signIn)).toBe(folder);
      } finally {
        held.release();
      }
      expect(resolveAccountDir(root, 'a@b.co', signIn)).toBe(path.join(root, 'a@b.co'));
    }
  });

  it("10: WHEN `a@b.co` records a@b.co on `wss://host.example/x` and `a@b.co~<old suffix>` records it on the userinfo form of that URL, holds `state.json` (text `MINE`) and a folder named `account.json.tmp` (so its account.json cannot be rewritten), and a@b.co signs in on `wss://host.example/x` THEN `a@b.co` is chosen, recordAccountId throws (the sign-in fails instead of going on with a user name and password on disk), that folder's account.json is byte-identical and its state.json reads `MINE`", () => {
    const RAW = 'wss://user:pw@host.example/x';
    const old = path.join(root, 'a@b.co~' + createHash('sha256').update('a@b.co\n' + RAW).digest('hex').slice(0, 12));
    fs.mkdirSync(path.join(old, 'account.json.tmp'), { recursive: true });
    fs.mkdirSync(path.join(root, 'a@b.co'));
    fs.writeFileSync(path.join(root, 'a@b.co', 'account.json'), idJson('a@b.co', 'wss://host.example/x'));
    fs.writeFileSync(path.join(old, 'account.json'), idJson('a@b.co', RAW));
    fs.writeFileSync(path.join(old, 'state.json'), 'MINE');

    const folder = resolveAccountDir(root, 'a@b.co', 'wss://host.example/x');
    expect(folder).toBe(path.join(root, 'a@b.co'));
    expect(() => recordAccountId(folder, 'a@b.co', 'wss://host.example/x')).toThrow();
    expect(fs.readFileSync(path.join(old, 'account.json'), 'utf8')).toBe(idJson('a@b.co', RAW));
    expect(fs.readFileSync(path.join(old, 'state.json'), 'utf8')).toBe('MINE');
  });

  it("12: WHEN `a@b.co` records a@b.co on `wss://host.example/x` and `a@b.co~<old suffix>` records it on the userinfo form of that URL, holds `state.json` (text `MINE`), and its instance lock is held THEN that folder is chosen while the lock is held, and a sign-in into `a@b.co` (recordAccountId) throws, that folder's account.json is byte-identical and its state.json reads `MINE`; and once the lock is released the same sign-in succeeds and leaves no `user` or `pw` in its account.json and no `instance.lock` in it", () => {
    const RAW = 'wss://user:pw@host.example/x';
    const old = path.join(root, 'a@b.co~' + createHash('sha256').update('a@b.co\n' + RAW).digest('hex').slice(0, 12));
    fs.mkdirSync(old, { recursive: true });
    fs.mkdirSync(path.join(root, 'a@b.co'));
    fs.writeFileSync(path.join(root, 'a@b.co', 'account.json'), idJson('a@b.co', 'wss://host.example/x'));
    fs.writeFileSync(path.join(old, 'account.json'), idJson('a@b.co', RAW));
    fs.writeFileSync(path.join(old, 'state.json'), 'MINE');

    const folder = path.join(root, 'a@b.co');
    expect(resolveAccountDir(root, 'a@b.co', 'wss://host.example/x')).toBe(folder);
    const held = acquireInstanceLock(old);
    try {
      expect(resolveAccountDir(root, 'a@b.co', 'wss://host.example/x')).toBe(old);
      expect(() => recordAccountId(folder, 'a@b.co', 'wss://host.example/x')).toThrow();
      expect(fs.readFileSync(path.join(old, 'account.json'), 'utf8')).toBe(idJson('a@b.co', RAW));
    } finally {
      held.release();
    }
    expect(fs.readFileSync(path.join(old, 'state.json'), 'utf8')).toBe('MINE');
    expect(resolveAccountDir(root, 'a@b.co', 'wss://host.example/x')).toBe(folder);
    recordAccountId(folder, 'a@b.co', 'wss://host.example/x');
    expect(fs.readFileSync(path.join(old, 'account.json'), 'utf8')).toBe(idJson('a@b.co', 'wss://host.example/x'));
    expect(fs.readdirSync(old).sort()).toEqual(['account.json', 'state.json']);
  });

  it.skipIf(process.getuid?.() === 0)("11: WHEN `a@b.co` records a@b.co on the userinfo form of `wss://host.example/x` and the root cannot be listed (mode `0300`) and a@b.co signs in on `wss://host.example/x` THEN either recordAccountId throws or `a@b.co/account.json` holds neither `user` nor `pw` (skipped when the test runs as uid 0)", () => {
    const RAW = 'wss://user:pw@host.example/x';
    const bare = path.join(root, 'a@b.co');
    fs.mkdirSync(bare);
    fs.writeFileSync(path.join(bare, 'account.json'), idJson('a@b.co', RAW));
    fs.chmodSync(root, 0o300);
    let threw = false;
    try {
      recordAccountId(resolveAccountDir(root, 'a@b.co', 'wss://host.example/x'), 'a@b.co', 'wss://host.example/x');
    } catch {
      threw = true;
    } finally {
      fs.chmodSync(root, 0o700);
    }
    const text = fs.readFileSync(path.join(bare, 'account.json'), 'utf8');
    expect(threw || (!text.includes('user') && !text.includes('pw'))).toBe(true);
  });
  it("13: WHEN `a@b.co/account.json` records an email or a server holding one of U+0000, U+001F, U+007F, U+0080, U+009F THEN readAccountId returns null; and WHEN the server holds U+0020, U+007E or U+00A0 instead THEN it returns that id", () => {
    const dir = path.join(root, 'a@b.co');
    fs.mkdirSync(dir);
    const read = (email: string, server: string): unknown => {
      fs.writeFileSync(path.join(dir, 'account.json'), idJson(email, server));
      return readAccountId(dir);
    };
    for (const c of ['\u0000', '\u001f', '\u007f', '\u0080', '\u009f']) {
      expect(read('a' + c + '@b.co', 'wss://host.example/x')).toBeNull();
      expect(read('a@b.co', 'wss://host.example/x' + c)).toBeNull();
    }
    for (const c of [' ', '~', '\u00a0']) {
      expect(read('a@b.co', 'x' + c + 'y')).toEqual({ email: 'a@b.co', server: 'x' + c + 'y' });
    }
  });

  it("14: WHEN `a@b.co` records a@b.co on `wss://host.example/x` and `a@b.co~<old suffix>` records it on the userinfo form, a running snote (a live pid in its instance.lock) holds that folder after its kept changes drained (`unsynced.json` reads `{}`), and auth.json names a@b.co on the userinfo form THEN resolveAccountDir for either form returns that folder, `snote --notify-new` resolves 0 and writes new-note.request there and not in `a@b.co`", async () => {
    const RAW = 'wss://user:pw@host.example/x';
    const old = path.join(root, 'a@b.co~' + createHash('sha256').update('a@b.co\n' + RAW).digest('hex').slice(0, 12));
    const bare = path.join(root, 'a@b.co');
    fs.mkdirSync(old);
    fs.mkdirSync(bare);
    fs.writeFileSync(path.join(bare, 'account.json'), idJson('a@b.co', 'wss://host.example/x'));
    fs.writeFileSync(path.join(old, 'account.json'), idJson('a@b.co', 'wss://host.example/x'));
    fs.writeFileSync(path.join(old, 'unsynced.json'), '{}');
    await saveToken(root, { email: 'a@b.co', token: 't', server: RAW });
    const child = spawn('sleep', ['30'], { stdio: 'ignore' });
    try {
      fs.writeFileSync(path.join(old, 'instance.lock'), String(child.pid));
      expect(resolveAccountDir(root, 'a@b.co', RAW)).toBe(old);
      expect(resolveAccountDir(root, 'a@b.co', 'wss://host.example/x')).toBe(old);
      expect(await main(['--notify-new', '--data-dir', root])).toBe(0);
      expect(fs.existsSync(path.join(old, 'new-note.request'))).toBe(true);
      expect(fs.existsSync(path.join(bare, 'new-note.request'))).toBe(false);
    } finally {
      child.kill();
    }
  });

  it("15: WHEN the same two folders, the running snote's `a@b.co~<old suffix>` holds a state.json with 2 notes and `a@b.co` one with 5 THEN `snote --report` resolves 0 and its bundle counts 2 notes; and WHEN no snote runs and both folders hold kept changes THEN `a@b.co` is chosen, and once it holds none the other folder is chosen", async () => {
    const RAW = 'wss://user:pw@host.example/x';
    const old = path.join(root, 'a@b.co~' + createHash('sha256').update('a@b.co\n' + RAW).digest('hex').slice(0, 12));
    const bare = path.join(root, 'a@b.co');
    const seed = (dir: string, count: number): void => {
      const store = makeStore({ stubClient: {} });
      for (let i = 1; i <= count; i++) {
        store.dispatch({ type: 'CREATE_NOTE_WITH_ID', noteId: ('n' + i) as unknown as EntityId, note: { content: 'N' + i, systemTags: [], tags: [], deleted: false, modificationDate: 1, creationDate: 1 } });
      }
      fs.mkdirSync(dir, { recursive: true });
      saveState(store.getState(), dir);
    };
    seed(old, 2);
    seed(bare, 5);
    fs.writeFileSync(path.join(bare, 'account.json'), idJson('a@b.co', 'wss://host.example/x'));
    fs.writeFileSync(path.join(old, 'account.json'), idJson('a@b.co', 'wss://host.example/x'));
    await saveToken(root, { email: 'a@b.co', token: 't', server: RAW });
    const stateHome = process.env.XDG_STATE_HOME;
    process.env.XDG_STATE_HOME = path.join(root, 'xdg');
    const child = spawn('sleep', ['30'], { stdio: 'ignore' });
    try {
      fs.writeFileSync(path.join(old, 'instance.lock'), String(child.pid));
      expect(await main(['--report', '--data-dir', root], { log: () => {} })).toBe(0);
      const dir = path.join(root, 'xdg', 'snote');
      const files = fs.readdirSync(dir).filter((f) => f.includes('report-'));
      expect(files).toHaveLength(1);
      const bundle = JSON.parse(fs.readFileSync(path.join(dir, files[0]), 'utf8')) as { session: { noteCount: number } };
      expect(bundle.session.noteCount).toBe(2);
    } finally {
      child.kill();
      if (stateHome === undefined) delete process.env.XDG_STATE_HOME;
      else process.env.XDG_STATE_HOME = stateHome;
    }
    fs.rmSync(path.join(old, 'instance.lock'));
    fs.writeFileSync(path.join(bare, 'unsynced.json'), 'MINE');
    fs.writeFileSync(path.join(old, 'unsynced.json'), 'MINE');
    expect(resolveAccountDir(root, 'a@b.co', RAW)).toBe(bare);
    fs.writeFileSync(path.join(bare, 'unsynced.json'), '{}');
    expect(resolveAccountDir(root, 'a@b.co', RAW)).toBe(old);
  });

  it("16: WHEN a@b.co signs in twice on `wss://h\\@/x@y` (a valid URL with host `h` and no user name) and the first sign-in's folder holds `unsynced.json` (text `MINE`) THEN both sign-ins name the folder `a@b.co`, its `account.json` names the server `wss://h\\@/x@y` (host `h` kept), it is the only folder under the root and its `unsynced.json` still reads `MINE`; and WHEN a@b.co then signs in on `wss://alpha.example\\p@x.example/v1` and on `wss://beta.example\\q@x.example/v1` THEN each gets its own new folder", () => {
    const RAW = 'wss://h\\@/x@y';
    const first = resolveAccountDir(root, 'a@b.co', RAW);
    fs.mkdirSync(first);
    recordAccountId(first, 'a@b.co', RAW);
    fs.writeFileSync(path.join(first, 'unsynced.json'), 'MINE');

    const second = resolveAccountDir(root, 'a@b.co', RAW);
    fs.mkdirSync(second, { recursive: true });
    recordAccountId(second, 'a@b.co', RAW);

    expect([path.basename(first), second]).toEqual(['a@b.co', first]);
    expect(readAccountId(first)).toEqual({ email: 'a@b.co', server: RAW });
    expect(folders()).toEqual(['a@b.co']);
    expect(fs.readFileSync(path.join(first, 'unsynced.json'), 'utf8')).toBe('MINE');

    // fix round 4 (CI review): two servers whose hosts differ only before a backslash share no folder
    const dirs = ['wss://alpha.example\\p@x.example/v1', 'wss://beta.example\\q@x.example/v1'].map((s) => {
      const d = resolveAccountDir(root, 'a@b.co', s);
      fs.mkdirSync(d, { recursive: true });
      recordAccountId(d, 'a@b.co', s);
      return d;
    });
    expect(new Set([first, ...dirs]).size).toBe(3);
    expect(dirs.map((d) => new URL(readAccountId(d)?.server ?? '').host)).toEqual(['alpha.example', 'beta.example']);
  });

  it("17: WHEN the server is `wss:` + 131072 backslashes + `h`, `a:` + 65536 backslashes + 65535 `x` + `@`, `wss://` + 43690 times `/a@`, `wss:` + 131072 backslashes + `u:p@h`, or `wss://` + 65536 `u` + `:` + 65536 `p` + `@h`, through identityOf, resolveAccountDir and recordAccountId (as --server) and through auth.json (prepareDataDir with resolveAccountDir, then recordSavedAccountId) THEN each finishes inside the 3 s test timeout, the first three (no user name or password for WHATWG URL) are kept as given, and the last two give `wss:` + the 131072 backslashes + `h` and `wss://h`; recordAccountId records `wss://h` and refuses the other four with `Could not choose a data folder for this account.`, writing no account.json (their records are over 2048 bytes, #1095, #1114)", async () => {
    // L4: the strip's cost is linear in the server text; a quadratic strip takes 3.7 s to over 10 s on these
    const B = '\\';
    const cases: Array<[string, string]> = [
      ['wss:' + B.repeat(131072) + 'h', 'wss:' + B.repeat(131072) + 'h'],
      ['a:' + B.repeat(65536) + 'x'.repeat(65535) + '@', 'a:' + B.repeat(65536) + 'x'.repeat(65535) + '@'],
      ['wss://' + '/a@'.repeat(43690), 'wss://' + '/a@'.repeat(43690)],
      ['wss:' + B.repeat(131072) + 'u:p@h', 'wss:' + B.repeat(131072) + 'h'],
      ['wss://' + 'u'.repeat(65536) + ':' + 'p'.repeat(65536) + '@h', 'wss://h'],
    ];
    for (const [raw, want] of cases) {
      expect(identityOf('a@b.co', raw).server).toBe(want);
      const dir = resolveAccountDir(root, 'a@b.co', raw);
      fs.mkdirSync(dir, { recursive: true });
      // #1095, #1114: a record over 2048 bytes is refused and not written
      if (Buffer.byteLength(idJson('a@b.co', want)) > 2048) {
        expect(() => recordAccountId(dir, 'a@b.co', raw)).toThrow('Could not choose a data folder for this account.');
        expect(fs.existsSync(path.join(dir, 'account.json'))).toBe(false);
      } else {
        recordAccountId(dir, 'a@b.co', raw);
        expect(JSON.parse(fs.readFileSync(path.join(dir, 'account.json'), 'utf8')).server).toBe(want);
      }
      fs.rmSync(dir, { recursive: true });
    }
    await saveToken(root, { email: 'a@b.co', token: 't', server: cases[0][0] });
    await prepareDataDir(root, resolveAccountDir);
    await recordSavedAccountId(root);
    expect(resolveAccountDir(root, 'a@b.co', cases[0][0])).toBe(path.join(root, 'a@b.co'));
  });
  it("18: WHEN identityOf gets each server text of a hostile grid (leads, scheme spellings, slashes and backslashes, user name and password shapes, hosts and tails holding `\\` and `@`) THEN for every text WHATWG URL cannot parse, or parses with no user name or password, the server comes back as typed; for every other text the server parses to the same URL with the user name and password cleared (so the same host), with neither; every server strips to itself again; and two texts that are different URLs once the user name and password are cleared never share a server", () => {
    // fix round 4: a differential test against WHATWG URL, so the strip and the URL parser agree on the host
    const B = '\\';
    const cleared = (s: string): string => {
      const u = new URL(s);
      u.username = u.password = '';
      return u.href;
    };
    // L6: the checker parses with new URL, not URL.canParse (on Node 22 a warm canParse is wrong for Latin-1 hosts)
    const parse = (s: string): URL | null => {
      try {
        return new URL(s);
      } catch {
        return null;
      }
    };
    const owner = new Map<string, string>();
    const bad: string[] = [];
    let withCreds = 0;
    for (const lead of ['', ' \t'])
      for (const scheme of ['wss', 'WSS', 'w\tss', 'https', 'foo', 'file'])
        for (const sep of [':', '://', ':' + B + B, ':/' + B, '://' + B, ':\t//'])
          for (const info of ['', 'u@', 'u:p@', 'u:p@ss@', ':@', ':p@', 'u' + B + 'p@', 'a@b' + B, 'a@b' + B + 'c@', 'h' + B + '@', 'u%40@', 'u/p@'])
            for (const host of ['h', 'HOST.example:443', '[::1]', 'alpha.example' + B + 'p@x.example', B + '@z', ''])
              for (const tail of ['', '/x', '/x@y', B + '@/x@y', '?q@r', '#f@g', '/u:p@x']) {
                const raw = lead + scheme + sep + info + host + tail;
                const got = identityOf('a@b.co', raw).server;
                const url = parse(raw);
                const creds = !!url && (url.username !== '' || url.password !== '');
                if (creds) withCreds++;
                if (!creds && got !== raw) bad.push(`changed: ${JSON.stringify(raw)} -> ${JSON.stringify(got)}`);
                if (url && parse(got)?.href !== cleared(raw)) bad.push(`other URL: ${JSON.stringify(raw)} -> ${JSON.stringify(got)}`);
                if (parse(got) && (parse(got)?.username !== '' || parse(got)?.password !== '')) bad.push(`credential kept: ${JSON.stringify(raw)}`);
                if (identityOf('a@b.co', got).server !== got) bad.push(`not idempotent: ${JSON.stringify(raw)}`);
                const key = url ? cleared(raw) : 'text:' + raw;
                if ((owner.get(got) ?? key) !== key) bad.push(`shared: ${JSON.stringify(raw)} and ${owner.get(got)}`);
                owner.set(got, key);
              }
    expect(withCreds).toBeGreaterThan(5000);
    expect(bad.slice(0, 5)).toEqual([]);
  });
});
