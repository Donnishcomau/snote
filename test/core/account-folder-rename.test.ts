import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';
import { describe, it, expect, beforeEach, afterEach } from 'vitest';

import { recordSavedAccountId, resolveAccountDir } from '../../src/core/account-id';
import { acquireInstanceLock } from '../../src/core/instance-lock';
import { prepareDataDir, saveToken } from '../../src/core/token';

// #1051: a folder an older build named from a --server text with a user name and password is renamed at
// start-up to a name this build makes, under its instance lock, onto a name with nothing there.
const RAW = 'wss://user:pw@host.example/x';
const CLEAN = 'wss://host.example/x';
const OTHER = 'ws://127.0.0.1:8';
const hash = (server: string): string => createHash('sha256').update('a@b.co\n' + server).digest('hex').slice(0, 12);
const OLD = 'a@b.co~' + hash(RAW);
const NEW = 'a@b.co~' + hash(CLEAN);
const idJson = (server: string): string => JSON.stringify({ v: 1, email: 'a@b.co', server });

describe('#1051: start-up renames an account folder named from a server text with a user name and password', () => {
  let root: string;

  beforeEach(() => {
    root = fs.mkdtempSync(path.join(os.tmpdir(), 'snote-rename-'));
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
  const folder = (name: string, server: string, files: Record<string, string> = {}): void => {
    fs.mkdirSync(path.join(root, name));
    fs.writeFileSync(path.join(root, name, 'account.json'), idJson(server));
    for (const [f, t] of Object.entries(files)) fs.writeFileSync(path.join(root, name, f), t);
  };
  const start = async (server: string): Promise<void> => {
    await saveToken(root, { email: 'a@b.co', token: 't', server });
    await prepareDataDir(root, resolveAccountDir);
    await recordSavedAccountId(root);
  };

  it('1: WHEN `a@b.co` records another server and `a@b.co~<first 12 hex of sha256("a@b.co\\n" + RAW)>` records RAW with unsynced.json `MINE`, and snote starts with a token saved on RAW THEN the folders are `a@b.co` and `a@b.co~<first 12 hex of sha256("a@b.co\\nwss://host.example/x")>`, the renamed folder holds unsynced.json `MINE` and no instance.lock, resolveAccountDir for RAW and for the plain URL both give it, and its instance lock can be taken', async () => {
    folder('a@b.co', OTHER);
    folder(OLD, RAW, { 'unsynced.json': 'MINE' });
    await start(RAW);
    expect(folders()).toEqual(['a@b.co', NEW].sort());
    const dir = path.join(root, NEW);
    expect(fs.readFileSync(path.join(dir, 'unsynced.json'), 'utf8')).toBe('MINE');
    expect(fs.existsSync(path.join(dir, 'instance.lock'))).toBe(false);
    expect(resolveAccountDir(root, 'a@b.co', RAW)).toBe(dir);
    expect(resolveAccountDir(root, 'a@b.co', CLEAN)).toBe(dir);
    acquireInstanceLock(dir).release();
  });

  it('2: WHEN only `a@b.co~<old suffix>` exists (recording RAW, state.json `S`) and snote starts on RAW THEN it is renamed to `a@b.co` (the first free name) with state.json `S`', async () => {
    folder(OLD, RAW, { 'state.json': 'S' });
    await start(RAW);
    expect(folders()).toEqual(['a@b.co']);
    expect(fs.readFileSync(path.join(root, 'a@b.co', 'state.json'), 'utf8')).toBe('S');
  });

  it('3: WHEN every name this build makes for the identity (`a@b.co` and 1 to 3 times the new suffix) holds another account`s folder THEN the old folder keeps its name and every folder`s files are byte-identical', async () => {
    const names = ['a@b.co'];
    while (names.length < 4) names.push(names[names.length - 1] + '~' + hash(CLEAN));
    names.forEach((n, i) => folder(n, OTHER + i, { 'state.json': 'THEIRS' + i }));
    folder(OLD, RAW, { 'unsynced.json': 'MINE' });
    await start(RAW);
    expect(folders()).toEqual([...names, OLD].sort());
    names.forEach((n, i) => expect(fs.readFileSync(path.join(root, n, 'state.json'), 'utf8')).toBe('THEIRS' + i));
    expect(fs.readFileSync(path.join(root, OLD, 'unsynced.json'), 'utf8')).toBe('MINE');
  });

  it('4: WHEN a running snote (a live pid in its instance.lock) holds `a@b.co~<old suffix>` THEN start-up leaves that folder, its lock file and unsynced.json `MINE` as they were', async () => {
    folder('a@b.co', OTHER);
    folder(OLD, RAW, { 'unsynced.json': 'MINE' });
    const child = spawn('sleep', ['30'], { stdio: 'ignore' });
    try {
      fs.writeFileSync(path.join(root, OLD, 'instance.lock'), String(child.pid));
      await start(RAW);
      expect(folders()).toEqual(['a@b.co', OLD].sort());
      expect(fs.readFileSync(path.join(root, OLD, 'instance.lock'), 'utf8')).toBe(String(child.pid));
      expect(fs.readFileSync(path.join(root, OLD, 'unsynced.json'), 'utf8')).toBe('MINE');
    } finally {
      child.kill();
    }
  });

  it('5: WHEN `a@b.co` and `a@b.co~<new suffix>` both record the identity (each with unsynced.json) and snote starts twice THEN neither folder is renamed and the folders are unchanged after each start', async () => {
    folder('a@b.co', CLEAN, { 'unsynced.json': 'A' });
    folder(NEW, CLEAN, { 'unsynced.json': 'B' });
    for (const server of [RAW, CLEAN]) {
      await start(server);
      expect(folders()).toEqual(['a@b.co', NEW].sort());
      expect(fs.readFileSync(path.join(root, 'a@b.co', 'unsynced.json'), 'utf8')).toBe('A');
      expect(fs.readFileSync(path.join(root, NEW, 'unsynced.json'), 'utf8')).toBe('B');
    }
  });
});
