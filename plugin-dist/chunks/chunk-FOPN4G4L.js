#!/usr/bin/env node
import { createRequire as __cr } from 'node:module';
const require = __cr(import.meta.url);
import {
  INVISIBLE_FORMAT,
  KEPT_FLAG
} from "./chunk-C2S7DXWY.js";

// src/core/sanitize.ts
var ESC = "\x1B";
var CSI_OR_OSC = new RegExp(
  ESC + "\\[[\\d?;]*[@-~]|" + ESC + "\\](?:[^" + ESC + "\x07]|" + ESC + "\\\\)*(?:\x07|" + ESC + "\\\\)",
  "g"
);
var ANY_ESC_PAIR = new RegExp(ESC + ".", "g");
var CONTROL_BYTES = new RegExp("[\\u0080-\\u009f\\x00-\\x08\\x0b-\\x1f\\x7f]", "g");
var VARIATION_SELECTORS = /[\uFE0F\uFE0E]/g;
var BIDI_INVISIBLES = new RegExp(`(${KEPT_FLAG.source})|(?!\\u200D)${INVISIBLE_FORMAT.source}`, "gu");
function sanitizeForTerminal(s) {
  return s.replace(CSI_OR_OSC, "").replace(ANY_ESC_PAIR, "").replace(CONTROL_BYTES, "").replace(BIDI_INVISIBLES, (_m, flag) => flag ?? "").replace(VARIATION_SELECTORS, "");
}

export {
  sanitizeForTerminal
};
