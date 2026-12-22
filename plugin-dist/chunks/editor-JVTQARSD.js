#!/usr/bin/env node
import { createRequire as __cr } from 'node:module';
const require = __cr(import.meta.url);
import {
  ensureDraftsDir,
  readDraft,
  removeDrafts,
  writeSource
} from "./chunk-QVSJE5EQ.js";
import {
  expectNote,
  handBackDraft,
  releaseDraftsAfterSave,
  takeExpectedNote
} from "./chunk-YIGIWR5D.js";
import {
  isTerminalEditor,
  selectEditor
} from "./chunk-FEKZGOGO.js";
import {
  findOnPath
} from "./chunk-ILZ6VJOP.js";
import {
  afterNextSave
} from "./chunk-S6EX7GRT.js";
import {
  exportFileName
} from "./chunk-SBKO4XSA.js";
import "./chunk-C2S7DXWY.js";
import {
  secureMkdtemp,
  secureWriteFileSync
} from "./chunk-TW2E4AGF.js";
import "./chunk-JU3QH7IU.js";

// src/core/editor.ts
import { spawn } from "node:child_process";
import { readFileSync } from "node:fs";
import { join, basename } from "node:path";
function releaseDraftsAfterSave2() {
  releaseDraftsAfterSave();
}
var NVIM_HINT = "snote \xB7 i insert \xB7 Esc done \xB7 :w save & sync \xB7 :wq save & return \xB7 :q! discard";
var NVIM_SAVED = "last saved TIME \xB7 :w save & sync \xB7 :wq save & return \xB7 :q! keep last save";
var UNSAVED_WARN_MS = 3e4;
var UNSAVED_WARN_TYPED = 200;
var UNSAVED_ALERT_MS = 12e4;
function nvimHintLuaString(text) {
  const level = text.includes("]") ? "=" : "";
  const safe = text.replaceAll("%", "%%");
  return "[" + level + "[" + safe + "]" + level + "]";
}
function leadAndRest(text) {
  const at = text.indexOf(" \xB7 ");
  return [nvimHintLuaString(text.slice(0, at)), nvimHintLuaString(text.slice(at))];
}
function nvimHintArgs() {
  const [hintLead, hintRest] = leadAndRest(NVIM_HINT);
  const [savedLead, savedRest] = leadAndRest(NVIM_SAVED);
  const isNote = "vim.api.nvim_get_current_buf() == vim.g.snote_buf";
  const bar = '_G.snote_bar = function() local a = vim.g.snote_alert local s = a and ("%#" .. a .. "#" .. vim.g.snote_lead .. vim.g.snote_rest) or ("%#" .. vim.g.snote_hl .. "#" .. vim.g.snote_lead .. "%#Comment#" .. vim.g.snote_rest) for _, w in ipairs(vim.fn.win_findbuf(vim.g.snote_buf)) do if vim.api.nvim_win_get_config(w).relative == "" then vim.api.nvim_set_option_value("winbar", s, { win = w }) end end end';
  const tick = "_G.snote_tick = function() local b = vim.g.snote_buf if not vim.api.nvim_buf_is_valid(b) then return end local a = nil if vim.bo[b].modified then local now = vim.fn.localtime() if vim.g.snote_dirty == nil then vim.g.snote_dirty = now end local age = (now - vim.g.snote_dirty) * 1000 if age >= " + UNSAVED_ALERT_MS + ' then a = "DiagnosticError" elseif age >= ' + UNSAVED_WARN_MS + " or vim.g.snote_typed >= " + UNSAVED_WARN_TYPED + ' then a = "DiagnosticWarn" end else vim.g.snote_dirty = nil vim.g.snote_typed = 0 end if a ~= vim.g.snote_alert then vim.g.snote_alert = a _G.snote_bar() end end';
  const recordBuf = "vim.g.snote_buf = vim.api.nvim_get_current_buf() vim.g.snote_file = vim.api.nvim_buf_get_name(0) vim.g.snote_lead = " + hintLead + " vim.g.snote_rest = " + hintRest + ' vim.g.snote_hl = "Comment" vim.g.snote_typed = 0 ' + bar + " " + tick + ' _G.snote_bar() vim.fn.timer_start(1000, function() _G.snote_tick() end, { ["repeat"] = -1 }) vim.api.nvim_create_autocmd("InsertCharPre", { callback = function() if ' + isNote + " then vim.g.snote_typed = vim.g.snote_typed + 1 end end })";
  const onWrite = 'if tonumber(vim.fn.expand("<abuf>")) == vim.g.snote_buf and vim.fn.expand("<afile>:p") == vim.g.snote_file then vim.g.snote_lead = ((' + savedLead + '):gsub("TIME", os.date("%H:%M"))) vim.g.snote_rest = ' + savedRest + ' vim.g.snote_hl = "DiagnosticOk" vim.g.snote_dirty = nil vim.g.snote_typed = 0 vim.g.snote_alert = nil _G.snote_bar() end';
  const guard = 'if vim.api.nvim_win_get_config(0).relative == "" and ' + isNote + " then _G.snote_bar() end";
  return [
    "-c",
    "lua " + recordBuf,
    "-c",
    "autocmd BufWinEnter,WinEnter * lua " + guard,
    "-c",
    "autocmd BufWritePost * lua " + onWrite
  ];
}
async function runChild(cmd, args, stdio, stdin) {
  const shared = stdio === "inherit";
  if (shared) {
    await new Promise((r) => setImmediate(r));
    stdin.pause();
  }
  const result = await new Promise((resolve) => {
    let done = false;
    const finish = (r) => {
      if (done) return;
      done = true;
      resolve(r);
    };
    try {
      const child = spawn(cmd, args, { stdio });
      child.once("error", (error) => finish({ error, status: null }));
      child.once("close", (status) => finish({ status }));
    } catch (error) {
      finish({ error, status: null });
    }
  });
  if (shared) stdin.resume();
  return result;
}
var QUICK_RETURN = "Set SNOTE_EDITOR to a command that waits, e.g. code --wait. Nothing was saved";
async function editInEditor(initial, opts) {
  const editor = opts?.editor ?? selectEditor(process.env);
  const { editing: noteId, creating: fresh } = takeExpectedNote();
  const target = noteId ?? fresh?.id ?? null;
  const parts = editor.split(/\s+/);
  const cmd = parts[0];
  const args = parts.slice(1);
  const tmpDir = secureMkdtemp(join(ensureDraftsDir(), "snote-"));
  const stem = exportFileName(initial);
  const tmpFile = join(tmpDir, `${stem}.md`);
  secureWriteFileSync(tmpFile, initial);
  if (noteId !== null) writeSource(tmpDir, noteId, initial);
  let stopWatch;
  let closed = false;
  let renewSidecar;
  const onWrite = opts?.onWrite ?? fresh?.onWrite;
  if (onWrite && target !== null) {
    let sidecar;
    let stampedText;
    const handOn = (text) => {
      stampedText = void 0;
      onWrite(text);
      const waiting = sidecar !== void 0;
      sidecar = text;
      if (!waiting) {
        afterNextSave(() => {
          try {
            if (sidecar !== void 0) {
              writeSource(tmpDir, target, sidecar, tmpFile);
              stampedText = sidecar;
            }
          } finally {
            sidecar = void 0;
          }
        });
      }
    };
    renewSidecar = (text) => {
      if (sidecar === void 0 && text === stampedText) writeSource(tmpDir, target, text, tmpFile);
    };
    void import("./editor-write-watch-JFLZZCRT.js").then((m) => {
      if (!closed) stopWatch = m.watchDraftWrites(tmpFile, initial, readDraft, handOn, void 0, renewSidecar);
    }).catch(() => void 0);
  }
  const direct = process.env.SNOTE_EDITOR_DIRECT === "1";
  const uwsm = direct ? null : findOnPath("uwsm", process.env.PATH);
  const hint = basename(cmd) === "nvim" ? nvimHintArgs() : [];
  const stdin = opts?.stdin ?? process.stdin;
  const ignored = ["ignore", "ignore", "ignore"];
  const terminal = isTerminalEditor(cmd);
  const startedAt = performance.now();
  const result = terminal ? await runChild(cmd, [...args, ...hint, tmpFile], "inherit", stdin) : uwsm ? await runChild("uwsm", ["app", "-S", "both", "--", cmd, ...args, tmpFile], ignored, stdin) : await runChild(cmd, [...args, tmpFile], ignored, stdin);
  closed = true;
  const last = stopWatch?.() ?? initial;
  const kept = ". Your text is kept in " + tmpFile;
  if (result.error) {
    throw new Error(
      "editor failed: " + (result.error.code ?? result.error.message) + kept
    );
  }
  if (result.status !== 0) {
    throw new Error("editor failed: exit " + result.status + kept);
  }
  const edited = readFileSync(tmpFile, "utf-8");
  if (edited === initial && last === initial) {
    removeDrafts([tmpDir]);
    const raw = process.env.SNOTE_EDITOR_QUICK_MS;
    const quick = raw !== void 0 && /^\d{1,7}$/.test(raw) ? parseInt(raw, 10) : 2e3;
    if (!terminal && quick > 0 && performance.now() - startedAt <= quick) {
      throw new Error(QUICK_RETURN);
    }
    return null;
  }
  if (edited === last) renewSidecar?.(edited);
  handBackDraft(tmpDir, removeDrafts);
  return edited;
}
export {
  NVIM_HINT,
  NVIM_SAVED,
  UNSAVED_ALERT_MS,
  UNSAVED_WARN_MS,
  UNSAVED_WARN_TYPED,
  editInEditor,
  expectNote,
  nvimHintArgs,
  releaseDraftsAfterSave2 as releaseDraftsAfterSave
};
