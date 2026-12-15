// #1049: auth.json keeps no user name or password from a --server URL, an older auth.json that holds them keeps
// the user signed in and is rewritten without them, a real server change still asks for a sign-in, and the saved server
// picks the same account folder as the typed one; a rewrite that fails does not stop the start.
import { createHash } from 'node:crypto';
import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';
import React from 'react';
import { describe, it, expect, beforeEach, afterEach, vi, type Mock } from 'vitest';
import { render } from 'ink-testing-library';
import type { Store } from 'redux';

import { Root, type Auth } from '../../src/tui/Root';
import { waitForFrame, waitForInput } from '../helpers/ink-waits';
import { makeStore, type State } from '../../src/core/store';
import { loadToken, saveToken } from '../../src/core/token';
import { resolveAccountDir } from '../../src/core/account-id';

const RAW = 'wss://user:pw@host.example/x';
const KEPT = 'wss://host.example/x';

const until = async (fn: () => boolean | Promise<boolean>, ms = 1000): Promise<void> => {
  const end = Date.now() + ms;
  while (!(await fn()) && Date.now() < end) await new Promise((r) => setTimeout(r, 10));
};

describe('#1049 auth.json keeps the server without its user name and password', () => {
  let dir: string;
  let spy: Mock;
  const requestCode = vi.fn().mockResolvedValue(undefined);
  const completeLogin = vi.fn().mockResolvedValue('tok2');
  const passwordLogin = vi.fn().mockResolvedValue('tok9');

  beforeEach(() => {
    dir = fs.mkdtempSync(path.join(os.tmpdir(), 'snote-root-userinfo-'));
    spy = vi.fn((_auth: Auth, _onLogout: () => void) => makeStore({ stubClient: {} }) as Store<State>);
  });

  afterEach(() => {
    fs.rmSync(dir, { recursive: true, force: true });
  });

  const authText = (): string => fs.readFileSync(path.join(dir, 'auth.json'), 'utf8');
  const show = (server: string) =>
    render(
      <Root dataDir={dir} server={server} width={80} height={24} makeStoreFor={spy} requestCode={requestCode} completeLogin={completeLogin} passwordLogin={passwordLogin} />
    );
  const signIn = async (server: string): Promise<void> => {
    const { stdin, lastFrame, unmount } = show(server);
    await waitForInput(stdin);
    await waitForFrame(lastFrame, 'Email:');
    stdin.write('a@b.co');
    await waitForFrame(lastFrame, 'Email: a@b.co');
    stdin.write('\t');
    await waitForFrame(lastFrame, 'Password login for a@b.co');
    stdin.write('hunter2secret');
    await waitForFrame(lastFrame, 'Password: *************');
    stdin.write('\r');
    await until(() => spy.mock.calls.length === 1);
    unmount();
  };
  const start = async (server: string, want: 'app' | 'login'): Promise<string> => {
    const { lastFrame, unmount } = show(server);
    if (want === 'login') await waitForFrame(lastFrame, 'Email:');
    else await until(() => spy.mock.calls.length === 1);
    const frame = lastFrame() ?? '';
    unmount();
    return frame;
  };

  it('1: WHEN a@b.co signs in with a password on the RAW server (user name `user`, password `pw` in the URL) THEN auth.json holds { email: a@b.co, token: tok9, server: `wss://host.example/x` } and neither `user` nor `pw`', async () => {
    await signIn(RAW);
    expect(await loadToken(dir)).toEqual({ email: 'a@b.co', token: 'tok9', server: KEPT });
    expect(authText()).not.toContain('user');
    expect(authText()).not.toContain('pw');
  });

  it('2: WHEN an older auth.json holds a@b.co with server RAW and snote starts on RAW THEN the app opens (makeStoreFor called once, no `Email:`) and auth.json is rewritten to server `wss://host.example/x`, token `realtok` kept, neither `user` nor `pw`', async () => {
    await saveToken(dir, { email: 'a@b.co', token: 'realtok', server: RAW });
    expect(await start(RAW, 'app')).not.toContain('Email:');
    expect(spy).toHaveBeenCalledTimes(1);
    await until(() => !authText().includes('pw'));
    expect(await loadToken(dir)).toEqual({ email: 'a@b.co', token: 'realtok', server: KEPT });
    expect(authText()).not.toContain('user');
  });

  it('3: WHEN auth.json holds server `wss://host.example/x` and snote starts on RAW, or holds `not a url` and starts on `not a url`, THEN the app opens each time and auth.json is byte-identical', async () => {
    for (const [saved, typed] of [[KEPT, RAW], ['not a url', 'not a url']]) {
      spy.mockClear();
      await saveToken(dir, { email: 'a@b.co', token: 'realtok', server: saved });
      const before = authText();
      expect(await start(typed, 'app')).not.toContain('Email:');
      expect(spy).toHaveBeenCalledTimes(1);
      expect(authText()).toBe(before);
    }
  });

  it('4: WHEN auth.json holds `wss://host.example/x` and snote starts on `wss://user:pw@other.example/x`, or holds RAW and starts on `wss://other.example/x`, THEN the login screen shows (`Email:`), makeStoreFor is never called, and auth.json keeps token `realtok` with server `wss://host.example/x`', async () => {
    for (const [saved, typed] of [[KEPT, 'wss://user:pw@other.example/x'], [RAW, 'wss://other.example/x']]) {
      await saveToken(dir, { email: 'a@b.co', token: 'realtok', server: saved });
      expect(await start(typed, 'login')).toContain('Email:');
      expect(spy).not.toHaveBeenCalled();
      await until(() => !authText().includes('pw'));
      expect(await loadToken(dir)).toEqual({ email: 'a@b.co', token: 'realtok', server: KEPT });
    }
  });

  it('5: WHEN `a@b.co` records another server and `a@b.co~<old suffix of RAW>` records RAW with unsynced.json `MINE`, THEN after a start on an older RAW auth.json, and after a sign-in on RAW, resolveAccountDir for the saved server and for RAW both give that folder, unsynced.json reads `MINE` and no third folder exists', async () => {
    const old = 'a@b.co~' + createHash('sha256').update('a@b.co\n' + RAW).digest('hex').slice(0, 12);
    const idJson = (server: string): string => JSON.stringify({ v: 1, email: 'a@b.co', server });
    fs.mkdirSync(path.join(dir, 'a@b.co'));
    fs.writeFileSync(path.join(dir, 'a@b.co', 'account.json'), idJson('ws://127.0.0.1:8'));
    const folder = path.join(dir, old);
    fs.mkdirSync(folder);
    fs.writeFileSync(path.join(folder, 'account.json'), idJson(RAW));
    fs.writeFileSync(path.join(folder, 'unsynced.json'), 'MINE');
    const folders = () => fs.readdirSync(dir, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name).sort();

    await saveToken(dir, { email: 'a@b.co', token: 'realtok', server: RAW });
    await start(RAW, 'app');
    await until(() => !authText().includes('pw'));
    expect(resolveAccountDir(dir, 'a@b.co', (await loadToken(dir))?.server)).toBe(folder);

    fs.rmSync(path.join(dir, 'auth.json'));
    spy.mockClear();
    await signIn(RAW);
    expect(resolveAccountDir(dir, 'a@b.co', (await loadToken(dir))?.server)).toBe(folder);
    expect(resolveAccountDir(dir, 'a@b.co', RAW)).toBe(folder);
    expect(fs.readFileSync(path.join(folder, 'unsynced.json'), 'utf8')).toBe('MINE');
    expect(folders()).toEqual(['a@b.co', old]);
  });

  it('6: WHEN an older auth.json holds RAW, `auth.json.tmp` is a non-empty folder so the rewrite fails, and snote starts on RAW THEN the app opens (makeStoreFor called once, no `Email:`), auth.json is byte-identical and no unhandled rejection is raised', async () => {
    await saveToken(dir, { email: 'a@b.co', token: 'realtok', server: RAW });
    fs.mkdirSync(path.join(dir, 'auth.json.tmp'));
    fs.writeFileSync(path.join(dir, 'auth.json.tmp', 'keep'), 'KEEP');
    const before = authText();
    const rejections: unknown[] = [];
    const onRejection = (reason: unknown): void => void rejections.push(reason);
    process.on('unhandledRejection', onRejection);
    try {
      expect(await start(RAW, 'app')).not.toContain('Email:');
      await until(() => rejections.length > 0, 300);
    } finally {
      process.off('unhandledRejection', onRejection);
    }
    expect(rejections).toEqual([]);
    expect(spy).toHaveBeenCalledTimes(1);
    expect(authText()).toBe(before);
  });

  it('7: WHEN auth.json holds `wss://alpha.example\\p@x.example/v1` (host alpha.example to the URL parser, no user name) and snote starts on `wss://beta.example\\q@x.example/v1` THEN the login screen shows (`Email:`), makeStoreFor is never called, and auth.json is byte-identical', async () => {
    await saveToken(dir, { email: 'a@b.co', token: 'realtok', server: 'wss://alpha.example\\p@x.example/v1' });
    const before = authText();
    expect(await start('wss://beta.example\\q@x.example/v1', 'login')).toContain('Email:');
    expect(spy).not.toHaveBeenCalled();
    await until(() => authText() !== before, 300);
    expect(authText()).toBe(before);
  });
});
