/**
 * #1116: a sign-out while the sync client is still connecting closes that socket. The library's end() closes
 * only an open socket, so before #1116 the user's own sign-out (REALLY_LOG_OUT -> end()) left a connecting socket
 * open, and it could still connect and sync after the sign-out. Every sign-out path (saved token, fresh sign-in) runs endSyncClient, which ends
 * the client and closes its socket (#1114 test 7 covers the refused sign-in, whose client end() alone would reconnect).
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render } from 'ink-testing-library';
import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';
import React from 'react';

import { saveToken } from '../../src/core/token';
import { Root, type Auth } from '../../src/tui/Root';
import { makeStore } from '../../src/core/store';
import { waitForInput, waitForFrame } from '../helpers/ink-waits';
import { FakeSimperiumServer } from '../fake-simperium/server';
import type { Store } from 'redux';
import type { State } from '../../src/core/store';

describe('#1116 a sign-out while the sync client is connecting closes its socket', () => {
  let tmp: string;
  let dir: string;
  let server: FakeSimperiumServer;
  let forced: (() => void) | null;

  beforeEach(async () => {
    tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'snote-1116-'));
    dir = path.join(tmp, 'data');
    fs.mkdirSync(dir, { recursive: true });
    server = new FakeSimperiumServer();
    server.silentUpgrades = 1000; // every upgrade request is held unanswered: the client stays connecting
    await server.start();
    await saveToken(dir, { email: 'a@b.co', token: 'test-token' });
    forced = null;
  });

  afterEach(() => {
    server.stop();
    fs.rmSync(tmp, { recursive: true, force: true });
  });

  const show = () =>
    render(
      <Root
        dataDir={dir}
        width={80}
        height={24}
        makeStoreFor={(_auth: Auth, onLogout: () => void) => {
          forced = onLogout;
          const s = makeStore({ sync: { appId: 'test-app', token: 'test-token', username: 'a@b.co', clientOptions: { url: server.url }, onLogout } });
          s.dispatch({ type: 'CREATE_NOTE_WITH_ID', noteId: 'n1' as never, note: { content: 'Root note', systemTags: [], tags: [] } } as never);
          return s as Store<State>;
        }}
        requestCode={vi.fn().mockResolvedValue(undefined)}
        completeLogin={vi.fn().mockResolvedValue('tok2')}
        passwordLogin={vi.fn().mockResolvedValue('test-token')}
      />
    );

  /** The client's upgrade request has reached the server and is held: one TCP connection, one handshake, no websocket. */
  const connecting = async (): Promise<void> => {
    await vi.waitFor(() => expect({ sockets: server.openSockets.size, upgrades: server.handshakeHeaders.length }).toEqual({ sockets: 1, upgrades: 1 }), { timeout: 2000, interval: 10 });
  };

  it('1: WHEN the user signs out (L, then `logout` and Enter) while the client is still connecting THEN the login screen shows and the server sees that connection closed, with no websocket opened', async () => {
    const { stdin, lastFrame, unmount } = show();
    await waitForInput(stdin);
    await waitForFrame(lastFrame, 'Root note');
    await connecting();
    stdin.write('L');
    await waitForFrame(lastFrame, "Please type 'logout' to confirm"); // the note is unsynced: the typed confirmation
    stdin.write('logout');
    await waitForFrame(lastFrame, (f) => /confirm: ?logout/.test(f));
    stdin.write('\r');
    await waitForFrame(lastFrame, 'Email:');
    await vi.waitFor(() => expect({ sockets: server.openSockets.size, websockets: server.connectionsOpened }).toEqual({ sockets: 0, websockets: 0 }), { timeout: 2000, interval: 10 });
    unmount();
  });

  it('2: WHEN the server-forced sign-out (the store\'s logout callback) runs while the client is still connecting THEN the login screen shows and the server sees that connection closed, with no websocket opened', async () => {
    const { stdin, lastFrame, unmount } = show();
    await waitForInput(stdin);
    await waitForFrame(lastFrame, 'Root note');
    await connecting();
    expect(forced).not.toBeNull();
    forced!();
    await waitForFrame(lastFrame, 'Email:');
    await vi.waitFor(() => expect({ sockets: server.openSockets.size, websockets: server.connectionsOpened }).toEqual({ sockets: 0, websockets: 0 }), { timeout: 2000, interval: 10 });
    unmount();
  });

  it('3: WHEN the user signs in from the login screen (password login) and signs out (L, then `logout` and Enter) while the client is still connecting THEN the login screen shows and the server sees that connection closed, with no websocket opened', async () => {
    fs.rmSync(path.join(dir, 'auth.json'));
    const { stdin, lastFrame, unmount } = show();
    await waitForInput(stdin);
    await waitForFrame(lastFrame, 'Email:');
    stdin.write('a@b.co');
    await waitForFrame(lastFrame, 'Email: a@b.co');
    stdin.write('\t');
    await waitForFrame(lastFrame, 'Password login for a@b.co');
    stdin.write('hunter2secret');
    await waitForFrame(lastFrame, 'Password: *************');
    stdin.write('\r');
    await waitForFrame(lastFrame, 'Root note');
    await connecting();
    stdin.write('L');
    await waitForFrame(lastFrame, "Please type 'logout' to confirm");
    stdin.write('logout');
    await waitForFrame(lastFrame, (f) => /confirm: ?logout/.test(f));
    stdin.write('\r');
    await waitForFrame(lastFrame, 'Email:');
    await vi.waitFor(() => expect({ sockets: server.openSockets.size, websockets: server.connectionsOpened }).toEqual({ sockets: 0, websockets: 0 }), { timeout: 2000, interval: 10 });
    unmount();
  });
});
