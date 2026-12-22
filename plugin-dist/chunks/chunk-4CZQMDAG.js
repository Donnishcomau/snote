#!/usr/bin/env node
import { createRequire as __cr } from 'node:module';
const require = __cr(import.meta.url);
import {
  redactStoredError,
  redactStoredKeys
} from "./chunk-ZZBBVY7J.js";

// src/core/crash-bundle.ts
var TOP_TEXT = ["version", "when", "terminal"];
var SESSION_TEXT = ["version", "terminal", "collectionType"];
var SESSION_COUNTS = ["noteCount", "tagCount"];
function isCount(value) {
  return typeof value === "number" && Number.isFinite(value);
}
function storedSession(raw) {
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) {
    return void 0;
  }
  const old = raw;
  const session = {};
  for (const name of SESSION_TEXT) {
    if (typeof old[name] === "string") {
      session[name] = old[name];
    }
  }
  for (const name of SESSION_COUNTS) {
    if (isCount(old[name])) {
      session[name] = old[name];
    }
  }
  if (Array.isArray(old.noteLengths) && old.noteLengths.every(isCount)) {
    session.noteLengths = old.noteLengths;
  }
  if (old.keysMasked === true) {
    session.keys = redactStoredKeys(old.keys);
    session.keysMasked = true;
  } else {
    session.keys = [];
    session.keysDropped = "older version";
  }
  return session;
}
function storedCrashBundle(old, home) {
  const bundle = {};
  for (const name of TOP_TEXT) {
    if (typeof old[name] === "string") {
      bundle[name] = old[name];
    }
  }
  const error = redactStoredError(old.error, home);
  if (error !== void 0) {
    bundle.error = error;
  }
  const session = storedSession(old.session);
  if (session !== void 0) {
    bundle.session = session;
  }
  bundle.source = "crash";
  return bundle;
}

export {
  storedCrashBundle
};
