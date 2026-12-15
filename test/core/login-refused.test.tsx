/**
 * #1050 lane A: Simplenote's request-login now wants a reCAPTCHA token, so the fake answers as the live server does
 * (400, Werkzeug's text/html page) and snote shows CODE_REQUEST_REFUSED, never the page; an HTML error body reads
 * `unexpected reply from <host> (<status>)`; a failed connect is worded by its cause code, host names only.
 */
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import React from 'react';
import { render } from 'ink-testing-library';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { FakeSimperiumServer, WERKZEUG_400 } from '../fake-simperium/server';
import { completeLogin, loginWithPassword, requestLoginCode } from '../../src/core/auth';
import { boundedRequest } from '../../src/core/bounded-request';
import { loginCalls } from '../../src/cli/login-calls';
import {
  CODE_REQUEST_REFUSED,
  hostNotFound,
  hostRefused,
  hostSilent,
  loginHostSilent,
  tooManyFailures,
  unexpectedReply,
} from '../../src/core/net-messages';
import { Login } from '../../src/tui/Login';
import { hostileText } from '../fixtures/hostile';
import { waitForFrame, waitForInput } from '../helpers/ink-waits';

const failing = (code: string): typeof fetch =>
  (async () => {
    throw new TypeError('fetch failed', { cause: { code } });
  }) as unknown as typeof fetch;

describe('#1050 refused code request and plain network errors', () => {
  let fake: FakeSimperiumServer;
  let base: string;
  let plain: Server;
  let plainBase: string;
  let status = 500;
  let type = 'text/plain';
  let body = '';

  beforeEach(async () => {
    fake = new FakeSimperiumServer();
    base = (await fake.start()).url.replace(/^ws/, 'http');
    plain = createServer((req, res) => {
      req.resume();
      req.on('end', () => {
        res.writeHead(status, { 'Content-Type': type });
        res.end(body);
      });
    });
    await new Promise<void>((resolve) => plain.listen(0, '127.0.0.1', resolve));
    plainBase = `http://127.0.0.1:${(plain.address() as AddressInfo).port}`;
  });

  afterEach(async () => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    fake.stop();
    await new Promise<void>((resolve) => plain.close(() => resolve()));
  });

  it('1: WHEN the fake gets POST /account/request-login with a username and no recaptcha_response THEN it answers 400, text/html, WERKZEUG_400; with a recaptcha_response it answers 200', async () => {
    const post = (b: object): Promise<Response> =>
      fetch(`${base}/account/request-login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) });
    const refused = await post({ username: 'a@b.co', request_source: 'electron' });
    expect(refused.status).toBe(400);
    expect(refused.headers.get('content-type')).toContain('text/html');
    expect(await refused.text()).toBe(WERKZEUG_400);
    expect(WERKZEUG_400.startsWith('<!doctype html>')).toBe(true);
    expect((await post({ username: 'a@b.co', recaptcha_response: 'tok' })).status).toBe(200);
  });

  it('2: WHEN requestLoginCode runs against the fake THEN it rejects with exactly CODE_REQUEST_REFUSED (no `<`) and the fake recorded one request', async () => {
    const err = await requestLoginCode('a@b.co', { accountBase: base }).catch((e: unknown) => e as Error);
    expect((err as Error).message).toBe(CODE_REQUEST_REFUSED);
    expect(CODE_REQUEST_REFUSED).not.toContain('<');
    expect(fake.httpRequests).toHaveLength(1);
  });

  it('3: WHEN <Login> without passwordLogin sends a@b.co to the fake with Enter THEN the frame shows CODE_REQUEST_REFUSED and no `<`, `doctype` or `Bad Request`', async () => {
    const { stdin, lastFrame, unmount } = render(
      <Login width={200} height={24} requestCode={(e) => requestLoginCode(e, { accountBase: base })}
        completeLogin={vi.fn()} onLoggedIn={vi.fn()} />,
    );
    await waitForInput(stdin);
    stdin.write('a@b.co');
    await waitForFrame(lastFrame, 'Email: a@b.co');
    stdin.write('\r');
    const frame = await waitForFrame(lastFrame, CODE_REQUEST_REFUSED);
    expect(frame).not.toContain('<');
    expect(frame).not.toContain('doctype');
    expect(frame).not.toContain('Bad Request');
    unmount();
  });

  it('4: WHEN request-login answers 503 with a JSON body THEN requestLoginCode rejects with `503 ` plus the text; WHEN it answers 502 text/plain `bad gateway` THEN `502 bad gateway`; WHEN it answers 503 text/html THEN unexpectedReply(host, 503); WHEN it answers 403 text/html or 404 text/plain THEN CODE_REQUEST_REFUSED (a 5xx is the service failing, not a refusal)', async () => {
    const host = new URL(plainBase).host;
    status = 503; type = 'application/json'; body = '{"error":"busy"}';
    await expect(requestLoginCode('a@b.co', { accountBase: plainBase })).rejects.toThrow('503 {"error":"busy"}');
    status = 502; type = 'text/plain'; body = 'bad gateway';
    await expect(requestLoginCode('a@b.co', { accountBase: plainBase })).rejects.toThrow('502 bad gateway');
    status = 503; type = 'text/html'; body = '<html><title>Maintenance</title></html>';
    const page = await requestLoginCode('a@b.co', { accountBase: plainBase }).catch((e: unknown) => e as Error);
    expect((page as Error).message).toBe(unexpectedReply(host, 503));
    status = 403; type = 'text/html'; body = '<html>denied</html>';
    expect(((await requestLoginCode('a@b.co', { accountBase: plainBase }).catch((e: unknown) => e)) as Error).message).toBe(CODE_REQUEST_REFUSED);
    status = 404; type = 'text/plain'; body = 'not found';
    expect(((await requestLoginCode('a@b.co', { accountBase: plainBase }).catch((e: unknown) => e)) as Error).message).toBe(CODE_REQUEST_REFUSED);
  });

  it('5: WHEN loginWithPassword gets 500 text/plain with a page-like `<body>` in it THEN unexpectedReply(host, 500); WHEN it gets 500 text/plain `oops` plus 5000 x THEN `500 oops x...` cut to 204 characters with no newline', async () => {
    const opts = { authBase: plainBase, appId: 'a', apiKey: 'k' };
    status = 500; type = 'text/plain'; body = 'error <body>x</body>';
    const host = new URL(plainBase).host;
    await expect(loginWithPassword('a@b.co', 'pw', opts)).rejects.toThrow(unexpectedReply(host, 500));
    body = `oops\n${'x'.repeat(5000)}`;
    const err = await loginWithPassword('a@b.co', 'pw', opts).catch((e: unknown) => e as Error);
    expect((err as Error).message.startsWith('500 oops x')).toBe(true);
    expect((err as Error).message).toHaveLength(204);
    expect((err as Error).message).not.toContain('\n');
  });

  it('6: WHEN boundedRequest gets a fetch failing with cause code UND_ERR_CONNECT_TIMEOUT, ETIMEDOUT, ENOTFOUND, EAI_AGAIN, ECONNREFUSED or ECONNRESET THEN it rejects with hostSilent, hostSilent, hostNotFound, hostNotFound, hostRefused or `could not reach h.example:9`', async () => {
    const want: Array<[string, string]> = [
      ['UND_ERR_CONNECT_TIMEOUT', hostSilent('h.example:9')],
      ['ETIMEDOUT', hostSilent('h.example:9')],
      ['ENOTFOUND', hostNotFound('h.example:9')],
      ['EAI_AGAIN', hostNotFound('h.example:9')],
      ['ECONNREFUSED', hostRefused('h.example:9')],
      ['ECONNRESET', 'could not reach h.example:9'],
    ];
    for (const [code, message] of want) {
      const err = await boundedRequest('https://h.example:9/x', {}, { timeoutMs: 2000, fetch: failing(code) }).catch((e: unknown) => e as Error);
      expect((err as Error).message).toBe(message);
    }
  });

  it('7: WHEN the global fetch fails with cause code UND_ERR_CONNECT_TIMEOUT THEN loginWithPassword, requestLoginCode and completeLogin each reject with loginHostSilent of their host and the fetch ran once per call', async () => {
    const f = vi.fn(failing('UND_ERR_CONNECT_TIMEOUT'));
    vi.stubGlobal('fetch', f);
    await expect(loginWithPassword('a@b.co', 'pw', { authBase: 'https://auth.example', appId: 'a', apiKey: 'k' })).rejects.toThrow(loginHostSilent('auth.example'));
    await expect(requestLoginCode('a@b.co', { accountBase: 'https://app.example' })).rejects.toThrow(loginHostSilent('app.example'));
    await expect(completeLogin('a@b.co', 'C', { accountBase: 'https://app.example' })).rejects.toThrow(loginHostSilent('app.example'));
    expect(f).toHaveBeenCalledTimes(3);
  });

  it('8: WHEN boundedRequest gets a fetch that never answers within 300 ms THEN it still rejects with `no answer from h.example:9 within 1 s`', async () => {
    const never = (() => new Promise<Response>(() => undefined)) as unknown as typeof fetch;
    await expect(boundedRequest('https://h.example:9/x', {}, { timeoutMs: 300, fetch: never })).rejects.toThrow('no answer from h.example:9 within 1 s');
  });

  it('9: WHEN three passwordLogin calls through one loginCalls() trio get 401 within a minute THEN the 4th and a requestCode reject with tooManyFailures(60) and tooManyFailures(1) 59.5 s later and send nothing; 60 s after the third failure calls reach the server again, and three more failures pause a completeLogin with tooManyFailures(60); a second trio and a direct loginWithPassword are not paused', async () => {
    status = 401; type = 'text/plain'; body = 'invalid login';
    let hits = 0;
    plain.on('request', () => { hits += 1; });
    vi.useFakeTimers({ toFake: ['Date', 'performance'] });
    vi.setSystemTime(new Date('2026-12-10T10:00:00Z'));
    const calls = loginCalls(plainBase.replace(/^http/, 'ws'), 'a');
    for (let i = 0; i < 3; i += 1) await expect(calls.passwordLogin('a@b.co', 'pw')).rejects.toThrow('401 invalid login');
    expect(hits).toBe(3);
    await expect(calls.passwordLogin('a@b.co', 'pw')).rejects.toThrow(tooManyFailures(60));
    vi.advanceTimersByTime(59500);
    await expect(calls.requestCode('a@b.co')).rejects.toThrow(tooManyFailures(1));
    expect(hits).toBe(3);
    await expect(loginCalls(plainBase.replace(/^http/, 'ws'), 'a').passwordLogin('a@b.co', 'pw')).rejects.toThrow('401 invalid login');
    await expect(loginWithPassword('a@b.co', 'pw', { authBase: plainBase, appId: 'a', apiKey: 'k' })).rejects.toThrow('401 invalid login');
    expect(hits).toBe(5);
    vi.advanceTimersByTime(500);
    for (let i = 0; i < 3; i += 1) await expect(calls.passwordLogin('a@b.co', 'pw')).rejects.toThrow('401 invalid login');
    expect(hits).toBe(8);
    await expect(calls.completeLogin('a@b.co', 'C1')).rejects.toThrow(tooManyFailures(60));
    expect(hits).toBe(8);
  });

  it('10: WHEN the #1050 messages are read for host auth.simperium.com, status 400 and 25 s THEN each is the approved copy C4 to C9 exactly, ASCII only', () => {
    const h = 'auth.simperium.com';
    const want = [
      [CODE_REQUEST_REFUSED, 'Simplenote refused the login code request. Press Tab to log in with your password. No password yet? Set one at app.simplenote.com.'],
      [unexpectedReply(h, 400), 'unexpected reply from auth.simperium.com (400)'],
      [loginHostSilent(h), 'auth.simperium.com is not answering from this network. It may be pausing your connection after failed logins. Wait a while, then try once more.'],
      [hostSilent(h), 'auth.simperium.com is not answering from this network. Try again in a minute.'],
      [hostNotFound(h), 'Cannot find auth.simperium.com. Check your internet connection and DNS settings.'],
      [hostRefused(h), 'auth.simperium.com refused the connection. Try again in a minute.'],
      [tooManyFailures(25), 'Too many failed logins. Wait 25 s, then try again.'],
    ];
    for (const [got, exact] of want) {
      expect(got).toBe(exact);
      expect(/^[\x20-\x7e]+$/.test(got)).toBe(true);
    }
  });

  it('11: WHEN three calls through one loginCalls() trio fail and the wall clock is then set back one hour THEN the next call is refused with tooManyFailures(60) and sends nothing, and a call 60 s later reaches the server', async () => {
    status = 401; type = 'text/plain'; body = 'invalid login';
    let hits = 0;
    plain.on('request', () => { hits += 1; });
    vi.useFakeTimers({ toFake: ['Date', 'performance'] });
    const t0 = new Date('2026-12-10T10:00:00Z').getTime();
    vi.setSystemTime(t0);
    const calls = loginCalls(plainBase.replace(/^http/, 'ws'), 'a');
    for (let i = 0; i < 3; i += 1) await expect(calls.passwordLogin('a@b.co', 'pw')).rejects.toThrow('401 invalid login');
    vi.setSystemTime(t0 - 3600000);
    const err = await calls.passwordLogin('a@b.co', 'pw').catch((e: unknown) => e as Error);
    expect((err as Error).message).toBe(tooManyFailures(60));
    expect(hits).toBe(3);
    vi.advanceTimersByTime(60000);
    await expect(calls.passwordLogin('a@b.co', 'pw')).rejects.toThrow('401 invalid login');
    expect(hits).toBe(4);
  });

  it('13: WHEN a code request is refused with C4 and three password logins then get 401 through one loginCalls() trio THEN all three reach the server and fail with `401 invalid login`, and only the 4th password login is refused with tooManyFailures(60) and sends nothing', async () => {
    let hits = 0;
    plain.on('request', () => { hits += 1; });
    vi.useFakeTimers({ toFake: ['Date', 'performance'] });
    vi.setSystemTime(new Date('2026-12-10T10:00:00Z'));
    const calls = loginCalls(plainBase.replace(/^http/, 'ws'), 'a');
    status = 400; type = 'text/html'; body = '<!doctype html><title>400 Bad Request</title>';
    await expect(calls.requestCode('a@b.co')).rejects.toThrow(CODE_REQUEST_REFUSED);
    status = 401; type = 'text/plain'; body = 'invalid login';
    for (let i = 0; i < 3; i += 1) await expect(calls.passwordLogin('a@b.co', 'pw')).rejects.toThrow('401 invalid login');
    expect(hits).toBe(4);
    await expect(calls.passwordLogin('a@b.co', 'pw')).rejects.toThrow(tooManyFailures(60));
    expect(hits).toBe(4);
  });

  it('14: WHEN three password logins through one loginCalls() trio fail with a refused connection, and three more get 503, THEN a 4th call in each run still reaches the fetch or the server and none is refused with tooManyFailures', async () => {
    const f = vi.fn(failing('ECONNREFUSED'));
    vi.stubGlobal('fetch', f);
    const down = loginCalls('wss://h.example:9', 'a');
    for (let i = 0; i < 3; i += 1) await expect(down.passwordLogin('a@b.co', 'pw')).rejects.toThrow(hostRefused('h.example:9'));
    await expect(down.passwordLogin('a@b.co', 'pw')).rejects.toThrow(hostRefused('h.example:9'));
    expect(f).toHaveBeenCalledTimes(4);
    vi.unstubAllGlobals();
    status = 503; type = 'text/plain'; body = 'busy';
    let hits = 0;
    plain.on('request', () => { hits += 1; });
    const busy = loginCalls(plainBase.replace(/^http/, 'ws'), 'a');
    for (let i = 0; i < 3; i += 1) await expect(busy.passwordLogin('a@b.co', 'pw')).rejects.toThrow('503 busy');
    await expect(busy.completeLogin('a@b.co', 'C1')).rejects.toThrow('503 completeLogin failed: 503');
    expect(hits).toBe(4);
  });

  it('15: WHEN two password logins get 401, a third succeeds, and two more get 401 through one loginCalls() trio THEN the 5th call reaches the server and fails with `401 invalid login` (the success cleared the count), and only the call after that is refused with tooManyFailures', async () => {
    let hits = 0;
    plain.on('request', () => { hits += 1; });
    vi.useFakeTimers({ toFake: ['Date', 'performance'] });
    vi.setSystemTime(new Date('2026-12-10T10:00:00Z'));
    const calls = loginCalls(plainBase.replace(/^http/, 'ws'), 'a');
    status = 401; type = 'text/plain'; body = 'invalid login';
    for (let i = 0; i < 2; i += 1) await expect(calls.passwordLogin('a@b.co', 'pw')).rejects.toThrow('401 invalid login');
    status = 200; type = 'application/json'; body = '{"access_token":"tok"}';
    await expect(calls.passwordLogin('a@b.co', 'pw')).resolves.toBe('tok');
    status = 401; type = 'text/plain'; body = 'invalid login';
    for (let i = 0; i < 3; i += 1) await expect(calls.passwordLogin('a@b.co', 'pw')).rejects.toThrow('401 invalid login');
    expect(hits).toBe(6);
    await expect(calls.passwordLogin('a@b.co', 'pw')).rejects.toThrow(tooManyFailures(60));
    expect(hits).toBe(6);
  });

  it('16: WHEN four passwordLogin calls start together through one loginCalls() trio against a 401 server THEN the server gets 3 requests, the first three reject with `401 invalid login`, the 4th rejects with tooManyFailures(60) and sent nothing, and a completeLogin started in the same batch is refused too', async () => {
    let hits = 0;
    plain.on('request', () => { hits += 1; });
    vi.useFakeTimers({ toFake: ['Date', 'performance'] });
    vi.setSystemTime(new Date('2026-12-10T10:00:00Z'));
    status = 401; type = 'text/plain'; body = 'invalid login';
    const calls = loginCalls(plainBase.replace(/^http/, 'ws'), 'a');
    const done = await Promise.allSettled([
      calls.passwordLogin('a@b.co', 'pw'), calls.passwordLogin('a@b.co', 'pw'), calls.passwordLogin('a@b.co', 'pw'),
      calls.passwordLogin('a@b.co', 'pw'), calls.completeLogin('a@b.co', 'C1'),
    ]);
    const says = done.map((d) => (d.status === 'rejected' ? (d.reason as Error).message : 'resolved'));
    expect(says).toEqual(['401 invalid login', '401 invalid login', '401 invalid login', tooManyFailures(60), tooManyFailures(60)]);
    expect(hits).toBe(3);
  });

  it('17: WHEN a first passwordLogin is still waiting for its reply and a code request through the same trio has reached the server THEN a second passwordLogin started before that request has not, and it is sent once the first was answered', async () => {
    const seen: string[] = [];
    let release: () => void = () => undefined;
    let held = false;
    const logins = (): number => seen.filter((u) => u.includes('authorize')).length;
    const slow = createServer((req, res) => {
      req.resume();
      seen.push(req.url ?? '');
      const send = (): void => { res.writeHead(401, { 'Content-Type': 'text/plain' }); res.end('invalid login'); };
      if (req.url?.includes('authorize') && !held) { held = true; release = send; } else send();
    });
    await new Promise<void>((resolve) => slow.listen(0, '127.0.0.1', resolve));
    const calls = loginCalls(`ws://127.0.0.1:${(slow.address() as AddressInfo).port}`, 'a');
    const first = calls.passwordLogin('a@b.co', 'one').catch((e: unknown) => e as Error);
    const second = calls.passwordLogin('a@b.co', 'two').catch((e: unknown) => e as Error);
    // The code request is not queued: once the server has it, a login started before it that was not queued would be here too.
    const probe = calls.requestCode('a@b.co').catch((e: unknown) => e as Error);
    await vi.waitFor(() => expect([seen.some((u) => u.includes('request-login')), logins() > 0]).toEqual([true, true]));
    expect(logins()).toBe(1);
    release();
    expect(((await first) as Error).message).toBe('401 invalid login');
    expect(((await second) as Error).message).toBe('401 invalid login');
    await probe;
    expect(logins()).toBe(2);
    await new Promise<void>((resolve) => slow.close(() => resolve()));
  });

  it('12: WHEN loginWithPassword through <Login> gets 500 text/plain hostileText(SRV) THEN the frame at width 120 and 80 shows `Error: 500 SRV` and none of the fixture characters outside printable ASCII (ESC, C0, C1, bidi, zero-width, format)', async () => {
    status = 500; type = 'text/plain'; body = hostileText('SRV');
    expect(body).not.toContain('<');
    const bad = [...new Set(body)].filter((c) => !/[\x20-\x7e]/.test(c));
    expect(bad).toContain(String.fromCharCode(27));
    for (const width of [120, 80]) {
      const { stdin, lastFrame, unmount } = render(
        <Login width={width} height={24} requestCode={vi.fn()} completeLogin={vi.fn()} onLoggedIn={vi.fn()}
          passwordLogin={(e, p) => loginWithPassword(e, p, { authBase: plainBase, appId: 'a', apiKey: 'k' })} />,
      );
      await waitForInput(stdin);
      stdin.write('a@b.co');
      await waitForFrame(lastFrame, 'Email: a@b.co');
      stdin.write('\t');
      await waitForFrame(lastFrame, 'Password login for a@b.co');
      stdin.write('pw');
      await waitForFrame(lastFrame, 'Password: **');
      stdin.write('\r');
      const frame = await waitForFrame(lastFrame, 'Error: 500 SRV');
      expect(bad.filter((c) => frame.includes(c))).toEqual([]);
      unmount();
    }
  });
});
