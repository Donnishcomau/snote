#!/usr/bin/env node
import { createRequire as __cr } from 'node:module';
const require = __cr(import.meta.url);
import {
  __commonJS
} from "./chunk-SRSFEH3H.js";

// node_modules/react/cjs/react-jsx-runtime.production.js
var require_react_jsx_runtime_production = __commonJS({
  "node_modules/react/cjs/react-jsx-runtime.production.js"(exports) {
    "use strict";
    var REACT_ELEMENT_TYPE = /* @__PURE__ */ Symbol.for("react.transitional.element");
    var REACT_FRAGMENT_TYPE = /* @__PURE__ */ Symbol.for("react.fragment");
    function jsxProd(type, config, maybeKey) {
      var key = null;
      void 0 !== maybeKey && (key = "" + maybeKey);
      void 0 !== config.key && (key = "" + config.key);
      if ("key" in config) {
        maybeKey = {};
        for (var propName in config)
          "key" !== propName && (maybeKey[propName] = config[propName]);
      } else maybeKey = config;
      config = maybeKey.ref;
      return {
        $$typeof: REACT_ELEMENT_TYPE,
        type,
        key,
        ref: void 0 !== config ? config : null,
        props: maybeKey
      };
    }
    exports.Fragment = REACT_FRAGMENT_TYPE;
    exports.jsx = jsxProd;
    exports.jsxs = jsxProd;
  }
});

// node_modules/react/jsx-runtime.js
var require_jsx_runtime = __commonJS({
  "node_modules/react/jsx-runtime.js"(exports, module) {
    "use strict";
    if (true) {
      module.exports = require_react_jsx_runtime_production();
    } else {
      module.exports = null;
    }
  }
});

// src/cli/env-check.ts
import { delimiter, join } from "node:path";
import fs from "node:fs";

// src/core/clipboard.ts
import { spawnSync } from "node:child_process";
var COPY_TIMEOUT_MS = 1e3;
var COPY_COMMAND = { darwin: ["/usr/bin/pbcopy"] };
var copyCommand = (platform = process.platform) => [...COPY_COMMAND[platform] ?? ["wl-copy"]];
function copyToClipboard(text, command = copyCommand()) {
  if (!text || command.length === 0) {
    return false;
  }
  const result = spawnSync(command[0], command.slice(1), {
    input: text,
    stdio: ["pipe", "ignore", "ignore"],
    timeout: COPY_TIMEOUT_MS,
    killSignal: "SIGKILL",
    // #219, see the docstring
    maxBuffer: 1048576
  });
  return result.error === void 0 && result.status === 0;
}

// src/cli/env-check.ts
function findOnPath(command, pathVar, exists = fs.existsSync) {
  if (command.includes("/")) {
    return exists(command) ? command : null;
  }
  if (!pathVar) return null;
  const dirs = pathVar.split(delimiter);
  for (const dir of dirs) {
    if (dir === "") continue;
    const candidate = join(dir, command);
    if (exists(candidate)) return candidate;
  }
  return null;
}
var PLATFORM_COMMANDS = [
  { cmd: "wl-copy", purpose: "copies a note to the clipboard on Wayland" },
  { cmd: "omarchy-launch-tui", purpose: "opens snote from the Omarchy launcher" }
];
var PLATFORM_ROWS = {
  darwin: [{ cmd: "pbcopy", at: copyCommand("darwin")[0], purpose: "copies a note to the clipboard" }]
};
function envReport(env, exists = fs.existsSync, platform = process.platform) {
  const editorRaw = env.EDITOR?.trim() ?? "";
  const editorCommand = editorRaw ? editorRaw.split(/\s+/)[0] : "nvim";
  const onOmarchy = (env.PATH ?? "").split(delimiter).some((dir) => dir.replace(/\/+$/, "").endsWith("/omarchy/bin"));
  const commands = [{ cmd: editorCommand, purpose: "" }, ...PLATFORM_ROWS[platform] ?? PLATFORM_COMMANDS];
  const lines = [];
  for (const { cmd, at, purpose } of commands) {
    const found = findOnPath(at ?? cmd, env.PATH, exists);
    if (found) {
      lines.push(`ok       ${cmd}: ${found}`);
    } else if (purpose === "" || onOmarchy) {
      lines.push(`missing  ${cmd}`);
    } else {
      lines.push(`optional ${cmd}: not found (${purpose})`);
    }
  }
  return lines.join("\n");
}
async function installLines() {
  return (await import("./install-kind-6O3D7BUB.js")).runningInstallReport();
}

// src/core/editor-select.ts
import { existsSync, readFileSync } from "node:fs";
import { basename, join as join2 } from "node:path";
var TERMINAL_EDITORS = /* @__PURE__ */ new Set(["nvim", "vim", "vi", "nano", "micro", "hx", "helix", "fresh"]);
function isTerminalEditor(cmd) {
  const first = cmd.trim().split(/\s+/)[0] ?? "";
  return TERMINAL_EDITORS.has(basename(first));
}
function defaultReadFirstLine(file) {
  try {
    const content = readFileSync(file, "utf-8");
    const first = content.split("\n")[0]?.trim();
    return first ? first : null;
  } catch {
    return null;
  }
}
function selectEditor(env, exists = existsSync, readFirstLine = defaultReadFirstLine) {
  const snoteEditor = env.SNOTE_EDITOR?.trim();
  if (snoteEditor) {
    return snoteEditor;
  }
  const stateDir = env.XDG_STATE_HOME ?? (env.HOME ? join2(env.HOME, ".local/state") : null);
  if (stateDir) {
    const defaultsFile = join2(stateDir, "omarchy/defaults/editor");
    if (exists(defaultsFile)) {
      const line = readFirstLine(defaultsFile)?.trim();
      if (line) {
        const firstToken = line.split(/\s+/)[0];
        if (findOnPath(firstToken, env.PATH, exists)) {
          return line;
        }
      }
    }
  }
  if (findOnPath("nvim", env.PATH, exists)) {
    return "nvim";
  }
  const editor = env.EDITOR?.trim();
  if (editor && !editor.startsWith("omarchy-launch-editor")) {
    return editor;
  }
  if (findOnPath("omawrite", env.PATH, exists)) {
    return "omawrite";
  }
  return "vi";
}
function editorFinishHint(editorCmd) {
  const cmd = editorCmd.split(/\s+/)[0];
  const name = basename(cmd);
  if (name === "omawrite") {
    return "save with Ctrl+S and close the window to return";
  }
  if (name === "nvim" || name === "vim") {
    return "Esc then :wq to save and return";
  }
  return "save and close the editor to return";
}

// src/core/shown-version.ts
var shown;
function setShownVersion(version) {
  shown = version;
}
function withVersion(title) {
  return shown === void 0 ? title : `${title}  snote ${shown}`;
}
function statusTag() {
  return shown === void 0 ? "" : `v${shown}`;
}

// src/tui/theme.ts
var theme = {
  heading: { bold: true },
  headingFocused: { bold: true, inverse: true },
  muted: { dimColor: true },
  accent: { color: "blue" },
  selection: { bold: true, inverse: true },
  error: { color: "red" },
  warning: { color: "yellow" },
  success: { color: "green" },
  link: { color: "blue", underline: true },
  code: { color: "yellow" }
};
var headingTheme = {
  heading1: { color: "blue", bold: true },
  heading2: { color: "magenta", bold: true },
  heading3: { color: "cyan", bold: true }
};
function headingStyle(level) {
  return level <= 1 ? headingTheme.heading1 : level === 2 ? headingTheme.heading2 : headingTheme.heading3;
}

// src/tui/ink-host.ts
var ink;
function setInk(parts) {
  ink = parts;
}

// src/core/keymap.ts
var keymap = [
  { key: "j", action: "move_down", description: "Move down" },
  { key: "k", action: "move_up", description: "Move up" },
  { key: "Enter", action: "open_note", description: "Open note" },
  { key: "Tab", action: "next_pane", description: "Next pane" },
  { key: "q", action: "quit", description: "Quit" },
  { key: "v", action: "toggle_preview", description: "Toggle rendered markdown preview" },
  { key: "?", action: "help", description: "Show this help" },
  { key: "Escape", action: "close", description: "Close overlay / back" },
  { key: "e", action: "edit_note", description: "Edit in $EDITOR" },
  { key: "n", action: "new_note", description: "New note" },
  { key: "g", action: "edit_tags", description: "Edit tags of the selected note" },
  { key: "w", action: "export_note", description: "Export note to .md" },
  { key: "b", action: "send_blog", description: "Send to blog as draft" },
  { key: "L", action: "logout", description: "Log out (asks first)" },
  { key: "d", action: "trash_note", description: "Move to trash" },
  { key: "u", action: "restore_note", description: "Restore from trash (trash view)" },
  { key: "D", action: "delete_forever", description: "Delete forever (trash view)" },
  { key: "T", action: "toggle_trash", description: "Show trash / all notes" },
  { key: "E", action: "empty_trash", description: "Empty the trash (trash view)" },
  { key: "p", action: "toggle_pin", description: "Pin / unpin" },
  { key: "m", action: "toggle_markdown", description: "Markdown on / off" },
  { key: "s", action: "cycle_sort", description: "Sort: modified, created, a-z" },
  { key: "S", action: "reverse_sort", description: "Reverse the sort order" },
  { key: "/", action: "search", description: "Search notes" },
  { key: "t", action: "focus_tags", description: "Show / focus the tags pane" },
  { key: "J", action: "move_tag_down", description: "Move tag down (tags pane)" },
  { key: "K", action: "move_tag_up", description: "Move tag up (tags pane)" },
  { key: "R", action: "rename_tag", description: "Rename tag (tags pane)" },
  { key: "x", action: "delete_tag", description: "Delete tag (tags pane)" },
  { key: "r", action: "force_sync", description: "Sync now" },
  { key: "P", action: "toggle_publish", description: "Publish / unpublish" },
  { key: "y", action: "copy_link", description: "Copy the public link" },
  { key: "h", action: "history", description: "Note history (Enter restores)" },
  { key: "c", action: "toggle_check", description: "Tick / untick item (note)" },
  { key: "a", action: "add_check_item", description: "Add checklist item (note)" },
  { key: "U", action: "update_snote", description: "Update snote (when offered)" },
  { key: "i", action: "edit_note_inline", description: "Edit inline (built-in editor)" }
];
function keyNameFromEvent(key) {
  if (key.return) return "Enter";
  if (key.tab) return "Tab";
  if (key.escape) return "Escape";
  if (key.upArrow) return "upArrow";
  if (key.downArrow) return "downArrow";
  if (key.leftArrow) return "leftArrow";
  if (key.rightArrow) return "rightArrow";
  return null;
}

export {
  copyToClipboard,
  findOnPath,
  envReport,
  installLines,
  isTerminalEditor,
  selectEditor,
  editorFinishHint,
  setShownVersion,
  withVersion,
  statusTag,
  theme,
  headingTheme,
  headingStyle,
  require_jsx_runtime,
  ink,
  setInk,
  keymap,
  keyNameFromEvent
};
/*! Bundled license information:

react/cjs/react-jsx-runtime.production.js:
  (**
   * @license React
   * react-jsx-runtime.production.js
   *
   * Copyright (c) Meta Platforms, Inc. and affiliates.
   *
   * This source code is licensed under the MIT license found in the
   * LICENSE file in the root directory of this source tree.
   *)
*/
