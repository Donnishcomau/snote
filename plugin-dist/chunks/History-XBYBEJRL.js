#!/usr/bin/env node
import { createRequire as __cr } from 'node:module';
const require = __cr(import.meta.url);
import {
  PaneHeading
} from "./chunk-LZBXGT2O.js";
import {
  ink,
  require_jsx_runtime
} from "./chunk-JEIENNCC.js";
import {
  __toESM
} from "./chunk-JU3QH7IU.js";

// src/tui/History.tsx
var import_jsx_runtime = __toESM(require_jsx_runtime(), 1);
var { Box, Text } = ink;
function History({
  rows,
  selectedIndex,
  loading,
  width,
  height
}) {
  const listHeight = height - 3;
  const colWidth = Math.floor(width * 0.4);
  const visibleStart = Math.max(0, selectedIndex - Math.floor(listHeight / 2));
  const visibleEnd = Math.min(rows.length, visibleStart + listHeight);
  const truncate = (text) => {
    if (text.length > colWidth - 2) {
      return text.slice(0, colWidth - 4) + "..";
    }
    return text;
  };
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Box, { flexDirection: "column", height: listHeight, width: colWidth, children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PaneHeading, { label: "History", focused: true, width: colWidth }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Box, { flexDirection: "column", children: rows.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Box, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, { children: loading ? "loading..." : "no earlier versions" }) }) : rows.slice(visibleStart, visibleEnd).map((row, idx) => {
      const actualIndex = visibleStart + idx;
      const isSelected = actualIndex === selectedIndex;
      const truncated = truncate(row);
      return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Box, { children: [
        isSelected && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, { bold: true, children: ">" }),
        !isSelected && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, { children: " " }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, { children: truncated })
      ] }, idx);
    }) })
  ] });
}
var History_default = History;
export {
  History,
  History_default as default
};
