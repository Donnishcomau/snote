#!/usr/bin/env node
import { createRequire as __cr } from 'node:module';
const require = __cr(import.meta.url);
import {
  tagHashOf
} from "./chunk-VKQLQAZT.js";
import {
  splitPastedInput
} from "./chunk-WTNNMZA2.js";
import {
  ink,
  require_jsx_runtime,
  theme
} from "./chunk-JEIENNCC.js";
import {
  sanitizeForTerminal
} from "./chunk-MRU7ONUA.js";
import "./chunk-C2S7DXWY.js";
import {
  require_react
} from "./chunk-EKR3KJML.js";
import {
  __toESM
} from "./chunk-JU3QH7IU.js";

// src/tui/TagEditor.tsx
var import_react = __toESM(require_react(), 1);

// src/tui/tag-input.ts
function suggestTag(input, allTags, tags) {
  if (input === "") return null;
  const inputLower = input.toLowerCase();
  const existingHashes = new Set(tags.map((t) => tagHashOf(t)));
  for (const name of allTags) {
    if (name.toLowerCase().startsWith(inputLower)) {
      const hash = tagHashOf(name);
      if (!existingHashes.has(hash)) {
        return name;
      }
    }
  }
  return null;
}
function tagInputStep(text, input, key, tags, allTags) {
  if (key.escape) {
    return { text, close: true };
  }
  if (key.return) {
    const t = text.trim();
    if (t === "") return { text };
    const tHash = tagHashOf(t);
    for (const tagName of tags) {
      if (tagHashOf(tagName) === tHash) {
        return { text: "" };
      }
    }
    return { text: "", add: t };
  }
  if (key.tab) {
    const suggestion = suggestTag(text, allTags, tags);
    return { text: suggestion ?? text };
  }
  if (key.backspace || key.delete) {
    if (text !== "") {
      return { text: text.slice(0, -1) };
    } else if (tags.length > 0) {
      return { text: "", remove: tags[tags.length - 1] };
    } else {
      return { text: "" };
    }
  }
  if (key.ctrl || key.meta) {
    return { text };
  }
  if (input === "") {
    return { text };
  }
  return { text: text + input };
}

// src/tui/TagEditor.tsx
var import_jsx_runtime = __toESM(require_jsx_runtime(), 1);
var { Box, Text, useInput } = ink;
function TagEditor({ tags, allTags, onAdd, onRemove, onClose }) {
  const [text, setText] = (0, import_react.useState)("");
  const suggestion = suggestTag(text, allTags, tags);
  useInput((input, key) => {
    const pasted = splitPastedInput(input);
    if (pasted) {
      let next = text;
      for (const ch of pasted) {
        const step2 = ch === "\r" ? tagInputStep(next, "", { ...key, return: true }, tags, allTags) : tagInputStep(next, ch, key, tags, allTags);
        next = step2.text;
        if (step2.add) onAdd(step2.add);
        if (step2.remove) onRemove(step2.remove);
        if (step2.close) onClose();
      }
      setText(next);
      return;
    }
    const step = tagInputStep(text, input, key, tags, allTags);
    setText(step.text);
    if (step.add) onAdd(step.add);
    if (step.remove) onRemove(step.remove);
    if (step.close) onClose();
  });
  const displayTags = tags.map((t) => `[${sanitizeForTerminal(t)}] `);
  let display = "tags: ";
  display += displayTags.join("");
  display += text === "" ? "+ type to add" : "+ ";
  if (suggestion) {
    const restOfSuggestion = sanitizeForTerminal(suggestion.slice(text.length));
    return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Box, { children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Text, { bold: true, inverse: true, children: [
        display,
        sanitizeForTerminal(text)
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, { ...theme.muted, children: restOfSuggestion })
    ] });
  }
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Box, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Text, { bold: true, inverse: true, children: [
    display,
    sanitizeForTerminal(text)
  ] }) });
}
export {
  TagEditor,
  suggestTag
};
