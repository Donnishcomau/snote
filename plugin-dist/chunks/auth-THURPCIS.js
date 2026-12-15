#!/usr/bin/env node
import { createRequire as __cr } from 'node:module';
const require = __cr(import.meta.url);
import {
  BoundedError,
  boundedRequest
} from "./chunk-YOOON77L.js";
import {
  CODE_REQUEST_REFUSED,
  loginHostSilent,
  tooManyFailures,
  unexpectedReply
} from "./chunk-4NU3HVYD.js";
import {
  ACCOUNT_BASE,
  API_KEY,
  APP_ID,
  AUTH_BASE
} from "./chunk-S4I2QST2.js";
import "./chunk-SRSFEH3H.js";

// src/core/auth.ts
var DEFAULT_TIMEOUT_MS = 15e3;
function summarizeErrorText(text) {
  return text.replace(/\s+/g, " ").trim().slice(0, 200);
}
function isHtml(res, text) {
  return /html/i.test(res.headers.get("content-type") ?? "") || /<[a-z!/]/i.test(text);
}
function replyError(res, url, text) {
  if (isHtml(res, text)) return new Error(unexpectedReply(new URL(url).host, res.status));
  return new Error(`${res.status} ${summarizeErrorText(text)}`);
}
async function fetchBounded(url, init, timeoutMs) {
  try {
    return await boundedRequest(url, init, { timeoutMs });
  } catch (e) {
    if (e instanceof BoundedError && e.reason === "connect-timeout") throw new Error(loginHostSilent(new URL(url).host));
    throw e;
  }
}
var PAUSE_MS = 6e4;
var sinceStart = () => performance.now();
var LoginRejected = class extends Error {
};
function paced(opts, call, signIn = false) {
  if (opts === void 0) return call();
  const log = opts.failedAt ??= [];
  const run = () => {
    const left = (log.length === 3 ? log[0] : -PAUSE_MS) + PAUSE_MS - sinceStart();
    if (left > 0) return Promise.reject(new Error(tooManyFailures(Math.ceil(left / 1e3))));
    return call().then((v) => {
      if (signIn) log.length = 0;
      return v;
    }, (e) => {
      if (e instanceof LoginRejected && log.push(sinceStart()) > 3) log.shift();
      throw e;
    });
  };
  if (!signIn) return run();
  const turn = (opts.sending ?? Promise.resolve()).then(run);
  opts.sending = turn.catch(() => void 0);
  return turn;
}
function tokenIn(json, field, url) {
  const t = json?.[field];
  if (typeof t !== "string" || t === "") throw new Error(`unexpected reply from ${new URL(url).host}`);
  return t;
}
function requestLoginCode(email, opts) {
  return paced(opts, () => requestLoginCodeOnce(email, opts));
}
async function requestLoginCodeOnce(email, opts) {
  const accountUrl = opts?.accountBase ?? ACCOUNT_BASE;
  const url = `${accountUrl}/account/request-login`;
  const timeoutMs = opts?.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  const res = await fetchBounded(
    url,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        username: email.trim().toLowerCase(),
        request_source: "electron"
      })
    },
    timeoutMs
  );
  if (!res.ok) {
    if (res.status === 400 || res.status < 500 && !isJsonText(res.text)) throw new Error(CODE_REQUEST_REFUSED);
    throw replyError(res, url, res.text);
  }
}
function isJsonText(text) {
  try {
    JSON.parse(text);
    return true;
  } catch {
    return false;
  }
}
function completeLogin(email, code, opts) {
  return paced(opts, () => completeLoginOnce(email, code, opts), true);
}
async function completeLoginOnce(email, code, opts) {
  const accountUrl = opts?.accountBase ?? ACCOUNT_BASE;
  const url = `${accountUrl}/account/complete-login`;
  const timeoutMs = opts?.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  const res = await fetchBounded(
    url,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        username: email.trim().toLowerCase(),
        auth_code: code.trim().toUpperCase()
      })
    },
    timeoutMs
  );
  if (!res.ok) {
    let message = `completeLogin failed: ${res.status}`;
    try {
      const errBody = res.json();
      if (errBody.message) message = String(errBody.message);
    } catch {
    }
    const err = replyError(res, url, message);
    throw res.status < 500 ? new LoginRejected(err.message) : err;
  }
  const json = res.json();
  return tokenIn(json, "sync_token", url);
}
function loginWithPassword(email, password, opts) {
  return paced(opts, () => loginWithPasswordOnce(email, password, opts), true);
}
async function loginWithPasswordOnce(email, password, opts) {
  const authUrl = opts?.authBase ?? AUTH_BASE;
  const appId = opts?.appId ?? APP_ID;
  const apiKey = opts?.apiKey ?? API_KEY;
  const url = `${authUrl}/1/${appId}/authorize/`;
  const timeoutMs = opts?.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  const res = await fetchBounded(
    url,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Simperium-API-Key": apiKey
      },
      body: JSON.stringify({
        username: email.trim().toLowerCase(),
        password
      })
    },
    timeoutMs
  );
  if (!res.ok) {
    const err = replyError(res, url, res.text);
    throw res.status < 500 ? new LoginRejected(err.message) : err;
  }
  const json = res.json();
  return tokenIn(json, "access_token", url);
}
export {
  completeLogin,
  loginWithPassword,
  requestLoginCode
};
