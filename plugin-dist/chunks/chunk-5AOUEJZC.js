#!/usr/bin/env node
import { createRequire as __cr } from 'node:module';
const require = __cr(import.meta.url);
import {
  ink,
  require_jsx_runtime,
  theme
} from "./chunk-JEIENNCC.js";
import {
  __toESM
} from "./chunk-JU3QH7IU.js";

// src/tui/Divider.tsx
var import_jsx_runtime = __toESM(require_jsx_runtime(), 1);
function Divider({ height }) {
  const { Box, Text } = ink;
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Box, { width: 1, height, flexDirection: "column", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, { ...theme.muted, children: Array.from({ length: Math.max(0, height) }, () => "\u2502").join("\n") }) });
}

export {
  Divider
};
