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

// src/tui/PaneHeading.tsx
var import_jsx_runtime = __toESM(require_jsx_runtime(), 1);
function PaneHeading({ label, focused = false, width }) {
  const { Box, Text } = ink;
  if (focused && width !== void 0) {
    return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Box, { height: 1, overflow: "hidden", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, { ...theme.headingFocused, ...theme.accent, children: label.padEnd(width) }) });
  }
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, { ...focused ? theme.headingFocused : { ...theme.accent, ...theme.heading }, children: label });
}

export {
  PaneHeading
};
