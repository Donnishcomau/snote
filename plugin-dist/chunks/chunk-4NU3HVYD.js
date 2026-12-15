#!/usr/bin/env node
import { createRequire as __cr } from 'node:module';
const require = __cr(import.meta.url);

// src/core/net-messages.ts
var CODE_REQUEST_REFUSED = "Simplenote refused the login code request. Press Tab to log in with your password. No password yet? Set one at app.simplenote.com.";
var unexpectedReply = (host, status) => `unexpected reply from ${host} (${status})`;
var loginHostSilent = (host) => `${host} is not answering from this network. It may be pausing your connection after failed logins. Wait a while, then try once more.`;
var hostSilent = (host) => `${host} is not answering from this network. Try again in a minute.`;
var hostNotFound = (host) => `Cannot find ${host}. Check your internet connection and DNS settings.`;
var hostRefused = (host) => `${host} refused the connection. Try again in a minute.`;
var tooManyFailures = (seconds) => `Too many failed logins. Wait ${seconds} s, then try again.`;
var LOGIN_BASE_REFUSED = "This --server address is not allowed for login, so snote sent nothing. Start snote again with wss://, or ws:// to localhost, 127.0.0.1 or [::1], and no username or password.";

export {
  CODE_REQUEST_REFUSED,
  unexpectedReply,
  loginHostSilent,
  hostSilent,
  hostNotFound,
  hostRefused,
  tooManyFailures,
  LOGIN_BASE_REFUSED
};
