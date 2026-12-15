#!/usr/bin/env node
import { createRequire as __cr } from 'node:module';
const require = __cr(import.meta.url);
import {
  editorFinishHint,
  ink,
  keymap,
  require_jsx_runtime,
  theme,
  withVersion
} from "./chunk-UFZVR2US.js";
import {
  require_react
} from "./chunk-MB2YZ7IC.js";
import {
  __toESM
} from "./chunk-SRSFEH3H.js";

// src/tui/Help.tsx
var import_react = __toESM(require_react(), 1);

// src/core/help-sections.ts
var SECTIONS = [
  {
    name: "Navigate",
    actions: [
      "move_down",
      "move_up",
      "open_note",
      "next_pane",
      "search",
      "toggle_preview",
      "help",
      "close"
    ]
  },
  {
    name: "Notes",
    actions: [
      "new_note",
      "edit_note",
      "edit_note_inline",
      "toggle_pin",
      "toggle_markdown",
      "history",
      "toggle_check",
      "add_check_item",
      "export_note",
      "send_blog"
    ]
  },
  {
    name: "Tags",
    actions: [
      "edit_tags",
      "focus_tags",
      "move_tag_down",
      "move_tag_up",
      "rename_tag",
      "delete_tag"
    ]
  },
  {
    name: "Trash",
    actions: [
      "trash_note",
      "restore_note",
      "delete_forever",
      "toggle_trash",
      "empty_trash"
    ]
  },
  {
    name: "Sync & Sort",
    actions: [
      "cycle_sort",
      "reverse_sort",
      "force_sync",
      "toggle_publish",
      "copy_link"
    ]
  },
  {
    name: "App",
    actions: [
      "quit",
      "logout",
      "update_snote"
    ]
  }
];

// src/core/help-layout.ts
function layoutHelp(cols, rows, editor = "nvim") {
  const grouped = SECTIONS.map((section) => ({
    name: section.name,
    entries: keymap.filter((e) => section.actions.includes(e.action))
  }));
  const sectionLines = (groups) => {
    const lines = [];
    for (const g of groups) {
      lines.push(g.name);
      for (const entry of g.entries) {
        lines.push(entry.key.padEnd(8) + "  " + entry.description);
      }
    }
    return lines;
  };
  const footers = [
    "Found a bug? Run snote --report to save a report bundle.",
    "Editing: " + editorFinishHint(editor)
  ];
  if (cols >= 100) {
    const leftLines = sectionLines(grouped.slice(0, 3));
    const rightLines = sectionLines(grouped.slice(3));
    const colWidth = Math.floor((cols - 4) / 2);
    const rowCount = Math.max(leftLines.length, rightLines.length);
    const mergedRows = [];
    for (let i = 0; i < rowCount; i++) {
      const row = (leftLines[i] ?? "").padEnd(colWidth) + (rightLines[i] ?? "");
      mergedRows.push(row.replace(/\s+$/, ""));
    }
    return [
      "Help - Keyboard Shortcuts",
      ...mergedRows,
      ...footers
    ];
  }
  const totalEntryRows = grouped.reduce((sum, g) => sum + g.entries.length, 0);
  const availableContent = Math.max(1, rows - 4 - grouped.length);
  const stacked = [];
  for (const g of grouped) {
    const maxRows = Math.max(1, Math.round(availableContent * g.entries.length / totalEntryRows));
    stacked.push(g.name);
    for (const entry of g.entries.slice(0, maxRows)) {
      stacked.push(entry.key.padEnd(8) + "  " + entry.description);
    }
  }
  return [
    "Help - Keyboard Shortcuts",
    ...stacked,
    ...footers
  ];
}

// src/core/help-list.ts
function cutLine(s, w) {
  if (s.length <= w) return s;
  return w <= 1 ? s.slice(0, Math.max(0, w)) : s.slice(0, w - 1) + "\u2026";
}
function helpListLines(editor = "nvim") {
  const lines = [{ text: "Help - Keyboard Shortcuts", keyLen: 0, bold: true }];
  for (const section of SECTIONS) {
    lines.push({ text: section.name, keyLen: 0, bold: true });
    for (const e of keymap.filter((k) => section.actions.includes(k.action))) {
      lines.push({ text: e.key.padEnd(8) + "  " + e.description, keyLen: 8 });
    }
  }
  lines.push({ text: "Found a bug? Run snote --report to save a report bundle.", keyLen: 0 });
  lines.push({ text: "Editing: " + editorFinishHint(editor), keyLen: 0 });
  return lines;
}
function helpListWindow(lines, offset, innerWidth, innerHeight) {
  const visible = Math.max(1, innerHeight - 1);
  const start = Math.min(Math.max(0, offset), Math.max(0, lines.length - visible));
  const shown = lines.slice(start, start + visible).map((l) => ({ ...l, text: cutLine(l.text, innerWidth) }));
  const last = start + shown.length;
  const counter = cutLine(`${start + 1}-${last}/${lines.length} j/k scroll`, innerWidth);
  return { shown, counter, offset: start };
}

// src/core/help-fit.ts
function maxFitColumns(width) {
  return Math.max(0, Math.floor((width - 6) / 23));
}

// src/tui/Help.tsx
var import_jsx_runtime = __toESM(require_jsx_runtime(), 1);
var { Box, Text, useInput, useIsScreenReaderEnabled } = ink;
function helpColumns(entries, rows) {
  const n = Math.max(1, rows);
  if (entries.length === 0) return [];
  const result = [];
  for (let i = 0; i < entries.length; i += n) {
    result.push(entries.slice(i, i + n));
  }
  return result;
}
function Section({
  name,
  entries,
  rowWidth,
  colCount
}) {
  const subCols = helpColumns(entries, Math.ceil(entries.length / colCount));
  const subColWidth = Math.floor(rowWidth / colCount);
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Box, { flexDirection: "column", children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Box, { paddingX: 1, children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, { bold: true, children: name }) }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Box, { flexDirection: "row", children: subCols.map((colEntries, ci) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Box, { flexDirection: "column", width: subColWidth, children: colEntries.map((entry) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Box, { flexDirection: "row", children: (() => {
      const full = entry.key.padEnd(8) + "  " + entry.description;
      const sliced = cutLine(full, full.length === subColWidth - 1 ? subColWidth - 2 : subColWidth - 1);
      const keyLen = Math.min(8, sliced.length);
      const keyPart = sliced.slice(0, keyLen);
      const restPart = sliced.slice(keyLen);
      return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, { ...theme.accent, children: keyPart }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, { children: restPart })
      ] });
    })() }, entry.action)) }, ci)) })
  ] });
}
function Help({ width, height, entries, editor }) {
  const [scroll, setScroll] = (0, import_react.useState)(0);
  const screenReader = useIsScreenReaderEnabled();
  const withVersion2 = (t) => withVersion(t) + (screenReader ? "  screen-reader mode" : "");
  const contentRows = Math.max(1, height - 4);
  const displayEntries = entries ?? keymap;
  const columns = helpColumns(displayEntries, contentRows);
  const colWidth = Math.floor((width - 6) / Math.max(1, columns.length));
  const sectionEntries = SECTIONS.map(
    (section) => keymap.filter((e) => section.actions.includes(e.action))
  );
  const twoCols = width >= 100;
  const leftSections = twoCols ? sectionEntries.slice(0, 3) : sectionEntries;
  const rightSections = twoCols ? sectionEntries.slice(3) : [];
  const sectionCount = twoCols ? 3 : SECTIONS.length;
  const innerWidth = Math.max(1, width - 6);
  const editorHint = editorFinishHint(editor ?? "nvim");
  const footerRows = [
    "Found a bug? Run snote --report to save a report bundle.",
    "Editing: " + editorHint
  ].reduce((n, l) => n + Math.ceil(l.length / innerWidth), 0);
  const availableContent = Math.max(1, height - 3 - footerRows - sectionCount);
  const rowsAt = (n) => (twoCols ? [sectionEntries.slice(0, 3), sectionEntries.slice(3)] : [sectionEntries]).reduce(
    (m, group) => Math.max(m, group.reduce((sum, s) => sum + Math.ceil(s.length / n), 0)),
    0
  );
  let sectionCols = 1;
  while (sectionCols < 4 && rowsAt(sectionCols) > availableContent) sectionCols++;
  const sectionRowWidth = twoCols ? width - 4 : innerWidth;
  const sectioned = width >= 100 && height >= 30 || width >= 80 && height >= 24 || width >= 50 && width < 100 && height >= 30 && sectionCols <= maxFitColumns(width);
  const list = entries === void 0 && !sectioned;
  const listLines = list ? helpListLines(editor ?? "nvim").map((l, i) => i === 0 ? { ...l, text: withVersion2(l.text) } : l) : [];
  const win = helpListWindow(listLines, scroll, Math.max(1, width - 2), Math.max(1, height - 2));
  useInput(
    (input, key) => {
      const top = Math.max(0, listLines.length - Math.max(1, height - 3));
      if (input === "j" || key.downArrow) setScroll((s) => Math.min(top, s + 1));
      else if (input === "k" || key.upArrow) setScroll((s) => Math.max(0, s - 1));
    },
    { isActive: list }
  );
  const wide = entries === void 0 && !list && width >= 100 && height >= 30;
  const wideLines = wide ? layoutHelp(width, height, editor ?? "nvim") : [];
  const flatContent = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Box, { flexDirection: "column", width, height, children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Box, { paddingX: 2, children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, { bold: true, children: withVersion2("Help - Keyboard Shortcuts") }) }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Box, { flexDirection: "row", paddingX: 2, children: columns.map((colEntries, ci) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Box, { flexDirection: "column", width: colWidth, children: colEntries.map((entry) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Box, { flexDirection: "row", children: (() => {
      const full = entry.key.padEnd(8) + "  " + entry.description;
      const sliced = full.slice(0, colWidth - 1);
      const keyLen = Math.min(8, sliced.length);
      const keyPart = sliced.slice(0, keyLen);
      const restPart = sliced.slice(keyLen);
      return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, { ...theme.accent, children: keyPart }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, { children: restPart })
      ] });
    })() }, entry.action)) }, ci)) }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Box, { paddingX: 2, children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, { children: "Found a bug? Run snote --report to save a report bundle." }) })
  ] });
  const narrow = entries === void 0 && !list && height < 30;
  const narrowCols = narrow ? helpColumns(displayEntries, Math.ceil(displayEntries.length / 2)) : [];
  const narrowColWidth = narrow ? Math.floor((width - 6) / 2) : 0;
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
    Box,
    {
      flexDirection: "column",
      width,
      height: wide ? Math.min(height, wideLines.length + 2) : height,
      borderStyle: "single",
      borderTop: !wide || height >= wideLines.length + 1,
      borderBottom: !wide || height >= wideLines.length + 2,
      children: list ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
        win.shown.map((l, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Text, { bold: l.bold, children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, { ...theme.accent, children: l.text.slice(0, l.keyLen) }),
          l.text.slice(l.keyLen)
        ] }, i)),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, { children: win.counter })
      ] }) : wide ? wideLines.map((line, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, { children: i === 0 ? withVersion2(line) : line }, i)) : narrow ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Box, { paddingX: 2, children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, { bold: true, children: withVersion2("Help - Keyboard Shortcuts") }) }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Box, { flexDirection: "row", paddingX: 2, children: narrowCols.map((colEntries, ci) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Box, { flexDirection: "column", width: narrowColWidth, children: colEntries.map((entry) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Box, { flexDirection: "row", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, { ...theme.accent, children: entry.key.padEnd(8) }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, { children: cutLine(entry.description, narrowColWidth - 9) })
        ] }, entry.action)) }, ci)) }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Box, { paddingX: 2, children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, { children: "Found a bug? Run snote --report to save a report bundle." }) }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Box, { paddingX: 2, children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Text, { children: [
          "Editing: ",
          editorHint
        ] }) })
      ] }) : entries !== void 0 ? flatContent : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Box, { paddingX: 2, children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, { bold: true, children: withVersion2("Help - Keyboard Shortcuts") }) }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Box, { flexDirection: twoCols ? "row" : "column", paddingX: 2, children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Box, { flexDirection: "column", children: leftSections.map((sec, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
            Section,
            {
              name: SECTIONS[i].name,
              entries: sec,
              rowWidth: sectionRowWidth,
              colCount: sectionCols
            },
            SECTIONS[i].name
          )) }),
          rightSections.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Box, { flexDirection: "column", children: rightSections.map((sec, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
            Section,
            {
              name: SECTIONS[i + 3].name,
              entries: sec,
              rowWidth: sectionRowWidth,
              colCount: sectionCols
            },
            SECTIONS[i + 3].name
          )) })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Box, { paddingX: 2, children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, { children: "Found a bug? Run snote --report to save a report bundle." }) }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Box, { paddingX: 2, children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Text, { children: [
          "Editing: ",
          editorHint
        ] }) })
      ] })
    }
  );
}
var Help_default = Help;
export {
  Help,
  Help_default as default,
  helpColumns
};
