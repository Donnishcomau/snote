#!/usr/bin/env node
import { createRequire as __cr } from 'node:module';
const require = __cr(import.meta.url);

// src/core/hyperlink.ts
var SIGNUP_URL = "https://app.simplenote.com/signup/";
var SIGNUP_LINK = "\x1B]8;;" + SIGNUP_URL + "\x1B\\" + SIGNUP_URL + "\x1B]8;;\x1B\\";
function signupLink(terminal) {
  return terminal ? SIGNUP_LINK : SIGNUP_URL;
}

export {
  SIGNUP_LINK,
  signupLink
};
