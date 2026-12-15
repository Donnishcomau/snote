/**
 * Authentication helpers for the headless client.
 *
 * All three functions perform a single HTTP POST and return the JSON body
 * (or throw on non-2xx).  The functions accept explicit URL base so that
 * tests can pass in the fake-server endpoint.
 */

import { AUTH_BASE, ACCOUNT_BASE, APP_ID, API_KEY } from './config';
import { boundedRequest, BoundedError, type BoundedReply } from './bounded-request';
import { CODE_REQUEST_REFUSED, loginHostSilent, tooManyFailures, unexpectedReply } from './net-messages';

/**
 * Options object for auth functions.
 */
export interface AuthOpts {
  accountBase?: string;
  authBase?: string;
  appId?: string;
  apiKey?: string;
  /** Milliseconds before a call gives up (default 15000). */
  timeoutMs?: number;
  /** #1050: when the last three refused logins (4xx) through this object happened (filled here; one loginCalls() trio shares one object). */
  failedAt?: number[];
  /** #1050: the last password or code login through this object (answered or not), so the next one starts only after it is answered (filled here). */
  sending?: Promise<unknown>;
}

/** Fallback give-up time for a single auth request (ms). */
const DEFAULT_TIMEOUT_MS = 15000;

/**
 * Bound a server-supplied error text to a single readable line:
 * fold every run of whitespace into one space, trim, and cut to
 * the first 200 characters (no ellipsis).
 */
function summarizeErrorText(text: string): string {
  return text.replace(/\s+/g, ' ').trim().slice(0, 200);
}

/** #1050: an HTML page (by its content type or a tag in the text) is replaced by C5, so no markup reaches the screen. */
function isHtml(res: BoundedReply, text: string): boolean {
  return /html/i.test(res.headers.get('content-type') ?? '') || /<[a-z!/]/i.test(text);
}

/** #1050: the message for an error reply: C5 for HTML, else `<status> <one line of the server's text>`. */
function replyError(res: BoundedReply, url: string, text: string): Error {
  if (isHtml(res, text)) return new Error(unexpectedReply(new URL(url).host, res.status));
  return new Error(`${res.status} ${summarizeErrorText(text)}`);
}

/**
 * POST through the shared bounded request (src/core/bounded-request.ts): one
 * deadline of `timeoutMs` covers connect, headers AND the whole body, the body
 * is capped at 1 MiB while it streams, and failures read `no answer from
 * <host> within <N> s`, `could not reach <host>` or `reply from <host> is
 * larger than <N> bytes`. HTTP error replies keep the caller's formatting.
 * proof: test/core/auth-bounded-response.test.ts
 */
async function fetchBounded(url: string, init: RequestInit, timeoutMs: number): Promise<BoundedReply> {
  try {
    return await boundedRequest(url, init, { timeoutMs });
  } catch (e) {
    // #1050: a login call whose connect timed out gets C6 (the host may be pausing this connection)
    if (e instanceof BoundedError && e.reason === 'connect-timeout') throw new Error(loginHostSilent(new URL(url).host));
    throw e;
  }
}

/**
 * #1050: one loginCalls() trio (src/cli/login-calls.ts) passes one options object to every call, so it is one
 * login session. When three password or code logins through it were refused with a 4xx reply within a minute, the
 * next call is refused with C9 and sends nothing until that minute is over. A refused code request, a failed connect
 * and a 5xx reply do not count, and a login that succeeds clears the count. A password or code login waits for the
 * one before it to be answered (at most as long as that call takes), so the count is known before the next is sent.
 * Calls without an options object are not paced. No call is repeated here.
 */
const PAUSE_MS = 60000;

/** #1050: the pause runs on the monotonic clock, so a wall clock set back does not stretch it past 60 s. */
const sinceStart = (): number => performance.now();

/** #1050: a 4xx reply to a password or code login, the only failure that counts toward the pause. */
class LoginRejected extends Error {}

function paced<T>(opts: AuthOpts | undefined, call: () => Promise<T>, signIn = false): Promise<T> {
  if (opts === undefined) return call();
  const log = (opts.failedAt ??= []);
  const run = (): Promise<T> => {
    const left = (log.length === 3 ? log[0] : -PAUSE_MS) + PAUSE_MS - sinceStart();
    if (left > 0) return Promise.reject(new Error(tooManyFailures(Math.ceil(left / 1000))));
    return call().then((v) => {
      if (signIn) log.length = 0;
      return v;
    }, (e: unknown) => {
      if (e instanceof LoginRejected && log.push(sinceStart()) > 3) log.shift();
      throw e;
    });
  };
  if (!signIn) return run();
  // #1050: a password or code login starts only after the one before it was answered, so a refused reply is in the
  // count before the next call is checked (ten quick Enters send at most three).
  const turn = (opts.sending ?? Promise.resolve()).then(run);
  opts.sending = turn.catch(() => undefined);
  return turn;
}

/** #627: the token a 2xx reply carries, a non-empty string; any other reply throws, so nothing is saved. */
function tokenIn(json: unknown, field: string, url: string): string {
  const t = (json as Record<string, unknown> | null)?.[field];
  if (typeof t !== 'string' || t === '') throw new Error(`unexpected reply from ${new URL(url).host}`);
  return t;
}

/**
 * Requests a login code for *email* to be sent via email.
 *
 * POSTs `{ username: email, request_source: "electron" }` to
 * `POST /account/request-login` under the account base with a JSON
 * content type.
 *
 * @param email   - The user's email address.
 * @param opts    - Optional overrides (tests use fake server).
 * @throws Error on non-2xx response.
 */
export function requestLoginCode(
  email: string,
  opts?: AuthOpts,
): Promise<void> {
  return paced(opts, () => requestLoginCodeOnce(email, opts));
}

async function requestLoginCodeOnce(
  email: string,
  opts?: AuthOpts,
): Promise<void> {
  const accountUrl = opts?.accountBase ?? ACCOUNT_BASE;
  const url = `${accountUrl}/account/request-login`;
  const timeoutMs = opts?.timeoutMs ?? DEFAULT_TIMEOUT_MS;

  const res = await fetchBounded(
    url,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: email.trim().toLowerCase(),
        request_source: 'electron',
      }),
    },
    timeoutMs,
  );

  if (!res.ok) {
    // #1050: a 400, or a 4xx body that is not JSON, is Simplenote refusing the request (reCAPTCHA): C4, not the page. A 5xx is the service or a proxy failing, not a refusal: it keeps replyError (C5 for a page, `<status> <text>` otherwise)
    if (res.status === 400 || (res.status < 500 && !isJsonText(res.text))) throw new Error(CODE_REQUEST_REFUSED);
    throw replyError(res, url, res.text);
  }
}

function isJsonText(text: string): boolean {
  try {
    JSON.parse(text);
    return true;
  } catch {
    return false;
  }
}

/**
 * Completes login using the code received via email.
 *
 * POSTs `{ username, auth_code }` to `POST /account/complete-login` and
 * returns the `sync_token` on success.
 *
 * @param email   - The user's email address.
 * @param code    - The auth code received via email.
 * @param opts    - Optional overrides (tests use fake server).
 * @throws Error on non-2xx response.
 */
export function completeLogin(
  email: string,
  code: string,
  opts?: AuthOpts,
): Promise<string> {
  return paced(opts, () => completeLoginOnce(email, code, opts), true);
}

async function completeLoginOnce(
  email: string,
  code: string,
  opts?: AuthOpts,
): Promise<string> {
  const accountUrl = opts?.accountBase ?? ACCOUNT_BASE;
  const url = `${accountUrl}/account/complete-login`;
  const timeoutMs = opts?.timeoutMs ?? DEFAULT_TIMEOUT_MS;

  const res = await fetchBounded(
    url,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: email.trim().toLowerCase(),
        auth_code: code.trim().toUpperCase(),
      }),
    },
    timeoutMs,
  );

  if (!res.ok) {
    let message = `completeLogin failed: ${res.status}`;
    try {
      const errBody = res.json() as Record<string, unknown>;
      if (errBody.message) message = String(errBody.message);
    } catch { /* ignore */ }
    const err = replyError(res, url, message);
    throw res.status < 500 ? new LoginRejected(err.message) : err;
  }

  const json = res.json() as { sync_token?: string };
  return tokenIn(json, 'sync_token', url);
}

/**
 * Authenticates with username / password.
 *
 * POSTs `{ username, password }` to `POST /1/<APP_ID>/authorize/` under
 * the auth base with the API_KEY header.  Returns the access_token on success.
 *
 * @param email     - The user's login email.
 * @param password  - The user's password (kept as-is, case-sensitive).
 * @param opts      - Optional overrides (tests use fake server).
 * @throws Error on non-2xx response.
 */
export function loginWithPassword(
  email: string,
  password: string,
  opts?: AuthOpts,
): Promise<string> {
  return paced(opts, () => loginWithPasswordOnce(email, password, opts), true);
}

async function loginWithPasswordOnce(
  email: string,
  password: string,
  opts?: AuthOpts,
): Promise<string> {
  const authUrl = opts?.authBase ?? AUTH_BASE;
  const appId = opts?.appId ?? APP_ID;
  const apiKey = opts?.apiKey ?? API_KEY;
  const url = `${authUrl}/1/${appId}/authorize/`;
  const timeoutMs = opts?.timeoutMs ?? DEFAULT_TIMEOUT_MS;

  const res = await fetchBounded(
    url,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Simperium-API-Key': apiKey,
      },
      body: JSON.stringify({
        username: email.trim().toLowerCase(),
        password,
      }),
    },
    timeoutMs,
  );

  if (!res.ok) {
    const err = replyError(res, url, res.text);
    throw res.status < 500 ? new LoginRejected(err.message) : err;
  }

  const json = res.json() as { access_token?: string; userid?: string };
  return tokenIn(json, 'access_token', url);
}
