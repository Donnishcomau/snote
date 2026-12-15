/**
 * Sync socket URL guard: the --server value also drives the sync socket, and the sync
 * socket carries the account token (simperium's init frame, sent after `open`). So the socket opens only to
 * wss:// (or https://) with a host, or plain ws:// (or http://) to localhost, 127.0.0.1 or [::1], and never
 * to a URL with a user name or password; anything else is refused before any request is made, the same rule
 * as the login base (src/core/endpoint-check.ts isAllowed).
 */
import { EventEmitter } from 'node:events';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

vi.mock('node:http', async (orig) => {
  const m = await orig<typeof import('node:http')>();
  return { ...m, default: m, request: vi.fn() };
});
vi.mock('node:https', async (orig) => {
  const m = await orig<typeof import('node:https')>();
  return { ...m, default: m, request: vi.fn() };
});

import * as http from 'node:http';
import * as https from 'node:https';
import { makeStore } from '../../src/core/store';
import { snoteWebsocketProvider, connectFailure, SYNC_SOCKET_REFUSED, type SnoteSocket } from '../../src/core/websocket-provider';

const httpRequest = vi.mocked(http.request);
const httpsRequest = vi.mocked(https.request);

/** A request stand-in that fails on its own, so no test here opens a connection. */
function stubRequest(): http.ClientRequest {
  const r = new EventEmitter() as EventEmitter & { end(): void; destroy(): void };
  r.end = () => { setImmediate(() => r.emit('error', new Error('stub request'))); };
  r.destroy = () => undefined;
  return r as unknown as http.ClientRequest;
}

function watch(s: SnoteSocket): { events: string[]; messages: (string | undefined)[] } {
  const seen = { events: [] as string[], messages: [] as (string | undefined)[] };
  s.addEventListener('open', () => seen.events.push('open'));
  s.addEventListener('error', (e) => { seen.events.push('error'); seen.messages.push(e.message); });
  s.addEventListener('close', (e) => seen.events.push(`close ${e.code}`));
  return seen;
}

describe('#1103 the sync socket refuses plain ws:// to a host that is not the loopback', () => {
  beforeEach(() => {
    httpRequest.mockReset().mockImplementation(stubRequest as never);
    httpsRequest.mockReset().mockImplementation(stubRequest as never);
  });
  afterEach(() => {
    vi.clearAllMocks();
  });

  for (const url of ['ws://example.invalid/sock/1/app/websocket', 'http://example.invalid/sock/1/app/websocket', 'ws://user:pw@127.0.0.1:9/x', 'wss://user:pw@h.example:9/x']) {
    it(`1: WHEN the provider gets ${url} THEN \`error\` with SYNC_SOCKET_REFUSED then \`close 1006\` fire, send() throws, and no http or https request was made`, async () => {
      const s = snoteWebsocketProvider(url, 1000);
      const seen = watch(s);
      await vi.waitFor(() => expect(seen.events).toEqual(['error', 'close 1006']));
      expect(seen.messages).toEqual([SYNC_SOCKET_REFUSED]);
      expect(() => s.send('0:init:{"token":"t"}')).toThrow();
      expect([httpRequest.mock.calls.length, httpsRequest.mock.calls.length]).toEqual([0, 0]);
    });
  }

  it('2: WHEN the provider gets wss://h.example:9/x THEN one https request goes to host h.example port 9 (wss to any host stays allowed)', async () => {
    const seen = watch(snoteWebsocketProvider('wss://h.example:9/x', 1000));
    await vi.waitFor(() => expect(seen.events).toContain('close 1006'));
    expect(httpsRequest).toHaveBeenCalledTimes(1);
    expect(httpsRequest.mock.calls[0]![0]).toMatchObject({ hostname: 'h.example', port: '9' });
    expect(httpRequest).toHaveBeenCalledTimes(0);
    expect(seen.messages).not.toContain(SYNC_SOCKET_REFUSED);
  });

  for (const [url, host] of [['ws://127.0.0.1:9/x', '127.0.0.1'], ['ws://localhost:9/x', 'localhost'], ['ws://[::1]:9/x', '::1']] as const) {
    it(`3: WHEN the provider gets ${url} THEN one plain http request goes to ${host} (ws to the loopback stays allowed)`, async () => {
      const seen = watch(snoteWebsocketProvider(url, 1000));
      await vi.waitFor(() => expect(seen.events).toContain('close 1006'));
      expect(httpRequest).toHaveBeenCalledTimes(1);
      expect(httpRequest.mock.calls[0]![0]).toMatchObject({ hostname: host, port: '9' });
      expect(seen.messages).not.toContain(SYNC_SOCKET_REFUSED);
    });
  }

  it('4: WHEN a store with a saved token syncs against ws://example.invalid THEN its connect attempt fails as `unreachable` and no http or https request was made (the token is not sent)', async () => {
    const store = makeStore({
      sync: { appId: 'test-app', token: 'saved-token', username: 'a@b.co', clientOptions: { url: 'ws://example.invalid/sock/1/test-app/websocket' }, noteEditDelayMs: 10 },
    }) as ReturnType<typeof makeStore> & { stopSync?: () => void };
    try {
      await vi.waitFor(() => expect(connectFailure()).toBe('unreachable'));
      expect([httpRequest.mock.calls.length, httpsRequest.mock.calls.length]).toEqual([0, 0]);
    } finally {
      store.stopSync?.();
    }
  });

  it('5: WHEN this test file is read THEN it holds no fixed sleep', () => {
    const src = readFileSync(fileURLToPath(import.meta.url), 'utf8');
    expect(src.split(['set', 'Timeout('].join('')).length - 1).toBe(0);
  });
});
