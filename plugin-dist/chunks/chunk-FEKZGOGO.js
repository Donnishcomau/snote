#!/usr/bin/env node
import { createRequire as __cr } from 'node:module';
const require = __cr(import.meta.url);
import {
  findOnPath
} from "./chunk-ILZ6VJOP.js";

// src/core/editor-select.ts
import { existsSync, readFileSync } from "node:fs";
import { basename, join } from "node:path";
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
  const stateDir = env.XDG_STATE_HOME ?? (env.HOME ? join(env.HOME, ".local/state") : null);
  if (stateDir) {
    const defaultsFile = join(stateDir, "omarchy/defaults/editor");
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

export {
  isTerminalEditor,
  selectEditor,
  editorFinishHint
};
