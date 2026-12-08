#!/usr/bin/env node
import { createRequire as __cr } from 'node:module';
const require = __cr(import.meta.url);

// src/core/endpoint-check.ts
var ENDPOINT_VARS = [
  "SNOTE_AUTH_BASE",
  "SNOTE_ACCOUNT_BASE",
  "SNOTE_BLOG_ORIGIN"
];
function isAllowed(value) {
  let url;
  try {
    url = new URL(value);
  } catch {
    return false;
  }
  if (url.username !== "" || url.password !== "") return false;
  if (url.protocol === "https:") return url.hostname !== "";
  if (url.protocol === "http:") {
    return url.hostname === "localhost" || url.hostname === "127.0.0.1" || url.hostname === "[::1]";
  }
  return false;
}
function checkEndpoints(env) {
  const warnings = [];
  const errors = [];
  for (const name of ENDPOINT_VARS) {
    const value = env[name];
    if (value !== void 0 && value !== "" && !isAllowed(value)) {
      errors.push(
        `error: ${name} must be an https:// address without a username or password (http:// is allowed only for localhost, 127.0.0.1 and [::1])`
      );
    }
  }
  if (env.NODE_TLS_REJECT_UNAUTHORIZED === "0") {
    warnings.push(
      "warning: NODE_TLS_REJECT_UNAUTHORIZED=0 turns off certificate checks for login and sync"
    );
  }
  return { warnings, errors };
}

// src/core/id-record.ts
function idRecord() {
  return /* @__PURE__ */ Object.create(null);
}

export {
  idRecord,
  isAllowed,
  checkEndpoints
};
