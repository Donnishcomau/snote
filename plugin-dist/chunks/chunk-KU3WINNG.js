#!/usr/bin/env node
import { createRequire as __cr } from 'node:module';
const require = __cr(import.meta.url);
import {
  caretMove
} from "./chunk-RQU6LRXR.js";
import {
  splitPastedInput
} from "./chunk-WTNNMZA2.js";
import {
  extraInk
} from "./chunk-XS2CKYPY.js";
import {
  ink,
  require_jsx_runtime,
  theme
} from "./chunk-JEIENNCC.js";
import {
  sanitizeForTerminal
} from "./chunk-MRU7ONUA.js";
import {
  require_react
} from "./chunk-EKR3KJML.js";
import {
  __toESM
} from "./chunk-JU3QH7IU.js";

// src/tui/Prompt.tsx
var import_react = __toESM(require_react(), 1);
var import_jsx_runtime = __toESM(require_jsx_runtime(), 1);
var { Box, Text, useInput } = ink;
function Prompt({ label, initial, onSubmit, onCancel, onKeep }) {
  const [text, setText] = import_react.default.useState(initial);
  const [caret, setCaret] = import_react.default.useState(initial.length);
  const textRef = import_react.default.useRef(text);
  const caretRef = import_react.default.useRef(initial.length);
  const write = (next2, at) => {
    textRef.current = next2;
    caretRef.current = at;
    setText(next2);
    setCaret(at);
  };
  const step = (at, dir) => caretMove(textRef.current, at, "", { [dir]: true }, 0)?.caret ?? at;
  const handle = (input, key) => {
    if (key.escape) {
      onCancel();
      return true;
    }
    if (key.return) {
      const trimmed = textRef.current.trim();
      if (trimmed === "" || trimmed === initial) {
        (trimmed !== "" && onKeep ? onKeep : onCancel)();
      } else {
        onSubmit(trimmed);
      }
      return true;
    }
    const t = textRef.current;
    const at = caretRef.current;
    if (key.backspace) {
      const p = step(at, "leftArrow");
      write(t.slice(0, p) + t.slice(at), p);
      return true;
    }
    if (key.ctrl && input === "u") {
      write("", 0);
      return true;
    }
    if (key.home || key.end) {
      write(t, key.home ? 0 : t.length);
      return true;
    }
    if (key.upArrow || key.downArrow) return true;
    const move = caretMove(t, at, input, key, 0);
    if (move) {
      write(move.value, move.caret);
      return true;
    }
    if (key.ctrl || key.meta) {
      return true;
    }
    if (input !== "") {
      write(t.slice(0, at) + input + t.slice(at), at + input.length);
    }
    return false;
  };
  useInput((input, key) => {
    const chars = splitPastedInput(input);
    if (chars) {
      for (const ch of chars) {
        const stop = ch === "\r" ? handle("", { ...key, return: true, escape: false }) : handle(ch, { ...key, return: false, escape: false });
        if (stop) return;
      }
      return;
    }
    handle(input, key);
  });
  const next = caretMove(text, caret, "", { rightArrow: true }, 0)?.caret ?? caret;
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Box, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Text, { bold: true, inverse: true, children: [
      label,
      ": "
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, { bold: true, inverse: true, children: sanitizeForTerminal(text.slice(0, caret)) }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, { bold: true, children: sanitizeForTerminal(text.slice(caret, next)) || " " }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, { bold: true, inverse: true, children: sanitizeForTerminal(text.slice(next)) })
  ] });
}
function Confirm({ question, onYes, onNo, destructive }) {
  const { useReadGate } = extraInk;
  useReadGate({ confirm: true });
  useInput((input, key) => {
    if (key.escape) {
      onNo();
      return;
    }
    if (input === "y" || input === "Y") {
      onYes();
      return;
    }
    if (input === "n" || input === "N") {
      onNo();
      return;
    }
  });
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Box, { children: destructive ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Text, { bold: true, ...theme.error, children: [
    question,
    " y/n"
  ] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Text, { children: [
    question,
    " y/n"
  ] }) });
}
var Prompt_default = Prompt;

export {
  Prompt,
  Confirm,
  Prompt_default
};
