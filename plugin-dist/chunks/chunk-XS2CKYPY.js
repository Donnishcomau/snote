#!/usr/bin/env node
import { createRequire as __cr } from 'node:module';
const require = __cr(import.meta.url);

// src/tui/ink-extra.ts
var EXTRA_SYM = /* @__PURE__ */ Symbol.for("snote.extraInk");
var host = globalThis;
var extraInk = host[EXTRA_SYM];
function setExtraInk(parts) {
  extraInk = parts;
  host[EXTRA_SYM] = parts;
}

export {
  extraInk,
  setExtraInk
};
