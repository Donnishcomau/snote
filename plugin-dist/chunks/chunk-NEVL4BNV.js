#!/usr/bin/env node
import { createRequire as __cr } from 'node:module';
const require = __cr(import.meta.url);
import {
  isShownInvisible,
  keptFlagAt
} from "./chunk-C2S7DXWY.js";

// src/core/output-guard.ts
import { StringDecoder } from "node:string_decoder";

// src/core/hyperlink.ts
var SIGNUP_URL = "https://app.simplenote.com/signup/";
var SIGNUP_LINK = "\x1B]8;;" + SIGNUP_URL + "\x1B\\" + SIGNUP_URL + "\x1B]8;;\x1B\\";
function signupLink(terminal) {
  return terminal ? SIGNUP_LINK : SIGNUP_URL;
}

// src/core/output-guard.ts
var ESC = 27;
var MAX_HELD = 64;
var DISPLAY_FINALS = new Set("ABCDEFGHJKSTfmsu");
var MODES_KEPT = /* @__PURE__ */ new Set(["25", "1049", "2004", "2026"]);
var STRING_INTRODUCERS = /* @__PURE__ */ new Set(["]", "P", "X", "^", "_"]);
var C1_STRING_INTRODUCERS = /* @__PURE__ */ new Set([144, 152, 157, 158, 159]);
var plain = false;
function setPlainOutput(on) {
  plain = on;
}
function keepCsi(params, final, asPlain) {
  if (asPlain && final === "m") return false;
  if (final === "h" || final === "l") {
    return params.startsWith("?") && params.slice(1).split(";").every((m) => MODES_KEPT.has(m));
  }
  return DISPLAY_FINALS.has(final) && /^[0-9;:]*$/.test(params);
}
function createFilter(alwaysPlain = false) {
  let held = "";
  let inString = false;
  return (input) => {
    const pl = plain || alwaysPlain;
    const s = held + input;
    held = "";
    let out = "";
    let i = 0;
    while (i < s.length) {
      const c = s.charCodeAt(i);
      if (inString) {
        if (c === ESC) {
          if (i + 1 >= s.length) {
            held = s.slice(i);
            break;
          }
          inString = false;
          if (s.charCodeAt(i + 1) === 92) i += 2;
          continue;
        }
        if (c === 7 || c === 156 || c === 24 || c === 26) inString = false;
        i += 1;
        continue;
      }
      if (c === ESC) {
        if (i + 1 >= s.length) {
          held = s.slice(i);
          break;
        }
        const next = s[i + 1];
        if (!pl && next === "]" && s.startsWith(SIGNUP_LINK, i)) {
          out += SIGNUP_LINK;
          i += SIGNUP_LINK.length;
          continue;
        }
        if (STRING_INTRODUCERS.has(next)) {
          inString = true;
          i += 2;
          continue;
        }
        let j = i + 1;
        if (next === "[") {
          j = i + 2;
          while (j < s.length && s.charCodeAt(j) >= 48 && s.charCodeAt(j) <= 63) j += 1;
        }
        while (j < s.length && s.charCodeAt(j) >= 32 && s.charCodeAt(j) <= 47) j += 1;
        if (j >= s.length) {
          if (s.length - i <= MAX_HELD) held = s.slice(i);
          break;
        }
        const f = s.charCodeAt(j);
        if (next === "[" && (f < 64 || f > 126)) {
          i = j;
          continue;
        }
        if (next === "[" && keepCsi(s.slice(i + 2, j), s[j], pl)) out += s.slice(i, j + 1);
        i = j + 1;
        continue;
      }
      if (C1_STRING_INTRODUCERS.has(c)) {
        inString = true;
      } else if (c >= 32 ? c < 127 || c > 159 : c === 9 || c === 10 || c === 13) {
        const flag = pl ? keptFlagAt(s, i) : 0;
        if (!pl) out += s[i];
        else if (flag > 0) {
          out += s.slice(i, i + flag);
          i += flag - 1;
        } else if (s.codePointAt(i) > 65535 && isShownInvisible(s.codePointAt(i))) i += 1;
        else if (!(c === 13 || isShownInvisible(c))) out += s[i];
      }
      i += 1;
    }
    return out;
  };
}
function guardOutputStream(stream, opts = {}) {
  const original = stream.write.bind(stream);
  const filter = createFilter(opts.plain === true);
  const decoder = new StringDecoder("utf8");
  stream.write = (chunk, ...args) => {
    const encoding = typeof args[0] === "string" ? args[0] : "utf8";
    let text;
    if (typeof chunk === "string") {
      const utf8 = /^utf-?8$/i.test(encoding) || !Buffer.isEncoding(encoding);
      text = utf8 ? chunk : decoder.write(Buffer.from(chunk, encoding));
    } else if (ArrayBuffer.isView(chunk)) {
      text = decoder.write(Buffer.from(chunk.buffer, chunk.byteOffset, chunk.byteLength));
    } else {
      return original(chunk, ...args);
    }
    const rest = typeof args[0] === "string" ? args.slice(1) : args;
    return original(filter(text), ...rest);
  };
  return stream;
}

export {
  signupLink,
  setPlainOutput,
  guardOutputStream
};
