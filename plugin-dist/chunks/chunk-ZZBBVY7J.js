#!/usr/bin/env node
import { createRequire as __cr } from 'node:module';
const require = __cr(import.meta.url);

// src/core/crash-redact.ts
var KNOWN_WORDS = new Set(
  "a an and are as at be before by cannot could not is it of on or to the in for from with within no such file directory open read write stat unlink rename scandir mkdir permission denied operation permitted already exists exist too many files connection refused reset timed out undefined null reading properties property function defined object iterable constructor unexpected token json position end input string number invalid valid hook call maximum update depth exceeded stack size access initialization assignment constant variable raw mode supported enoent eacces eexist eperm enotdir eisdir emfile econnrefused econnreset etimedout enotfound epipe eaddrinuse err http blog origin configured unauthorized rate limited title required long editor failed exit timeout waiting notes load another snote using pid holds enospc enotempty eai_again ebusy einval exdev erofs enfile err_invalid_arg_type err_invalid_arg_value err_out_of_range err_stream_destroyed err_stream_premature_close err_socket_closed err_unhandled_rejection err_module_not_found err_require_esm instance lock answer reach must start https got non empty".split(" ")
);
var MARK = "";
var QUOTED = /"[^"]*"|'[^']*'|`[^`]*`/g;
var WORD = /<(?:w|str)>|[^\s()[\]{}<>,:;\u0001]+/g;
var CONTROL = /[\u0000-\u001f\u007f-\u009f‪-‮]/g;
function redactMessage(raw) {
  const text = raw.replace(CONTROL, " ").replace(QUOTED, MARK).replace(
    WORD,
    (word) => KNOWN_WORDS.has(word.toLowerCase()) || /^\d{1,3}$/.test(word) || word === "<w>" || word === "<str>" ? word : "<w>"
  ).replaceAll(MARK, "<str>");
  return text.replace(/\s+/g, " ").trim().slice(0, 200);
}
function redactStack(stack, home, name, message) {
  const header = message ? `${name}: ${message}` : name;
  let body;
  if (stack.startsWith(header) && (stack.length === header.length || stack[header.length] === "\n")) {
    body = stack.slice(header.length);
  } else {
    return [];
  }
  const lines = body.split("\n");
  const cut = lines.findIndex((line) => CAUSE_MARKER.test(line));
  return frameLines(cut < 0 ? lines : lines.slice(0, cut), home);
}
var CAUSE_MARKER = /^\s*(?:caused by:|\[cause\]:|\[errors\]:)/i;
var FRAME = /^ {4}at (?:(?:async |new )?[^\s()]+ \()?(?:[^\s()]+:\d+:\d+|<anonymous>|native)\)?$/;
function frameLines(lines, home) {
  return lines.filter((line) => FRAME.test(line)).map((line) => home ? line.replaceAll(home, "~") : line).map((line) => line.replace(/[^\s/()]*@[^\s/()]*/g, "<w>")).slice(0, 12);
}
function safeName(name) {
  return typeof name === "string" && /^[A-Za-z][A-Za-z0-9]{0,40}$/.test(name) ? name : "Error";
}
function safeCode(code) {
  return typeof code === "string" && /^[A-Z][A-Z0-9_]{1,40}$/.test(code) && KNOWN_WORDS.has(code.toLowerCase()) ? code : void 0;
}
function storedFrames(e, home) {
  const lines = e.stack.filter((l) => typeof l === "string");
  if (lines.every((line) => FRAME.test(line))) return frameLines(lines, home);
  return typeof e.message === "string" ? redactStack(lines.join("\n"), home, String(e.name), e.message) : [];
}
function redactStoredError(error, home) {
  if (typeof error !== "object" || error === null) return void 0;
  const e = error;
  const code = safeCode(e.code);
  return {
    name: safeName(e.name),
    message: typeof e.message === "string" ? redactMessage(e.message) : "Unknown",
    ...code === void 0 ? {} : { code },
    stack: Array.isArray(e.stack) ? storedFrames(e, home) : []
  };
}
var COMMAND_KEYS = new Set("/?abcegEhijJkKLnNqrRstvwxyY".split(""));
var KEY_FLAG_NAMES = [
  "upArrow",
  "downArrow",
  "leftArrow",
  "rightArrow",
  "pageDown",
  "pageUp",
  "home",
  "end",
  "return",
  "escape",
  "ctrl",
  "shift",
  "tab",
  "backspace",
  "delete",
  "meta",
  "super",
  "hyper",
  "capsLock",
  "numLock"
];
var KEY_EVENT_TYPES = /* @__PURE__ */ new Set(["press", "repeat", "release"]);
function safeKey(key) {
  if (typeof key !== "object" || key === null) return {};
  const k = key;
  const out = {};
  for (const name of KEY_FLAG_NAMES) {
    if (typeof k[name] === "boolean") out[name] = k[name];
  }
  const eventType = k.eventType;
  if (typeof eventType === "string" && KEY_EVENT_TYPES.has(eventType)) out.eventType = eventType;
  return out;
}
function redactStoredKeys(keys) {
  if (!Array.isArray(keys)) return [];
  const out = [];
  for (const k of keys) {
    if (typeof k !== "object" || k === null) continue;
    const { input, key } = k;
    const keep = input === "" || typeof input === "string" && COMMAND_KEYS.has(input);
    out.push({
      input: keep ? input : "<text>",
      key: safeKey(key)
    });
  }
  return out;
}
function isLockError(err) {
  try {
    const msg = err instanceof Error ? err.message : String(err);
    return typeof msg === "string" && msg.includes("holds the instance lock");
  } catch {
    return false;
  }
}

export {
  redactMessage,
  redactStack,
  frameLines,
  safeName,
  safeCode,
  redactStoredError,
  redactStoredKeys,
  isLockError
};
