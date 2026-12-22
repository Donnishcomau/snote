#!/usr/bin/env node
import { createRequire as __cr } from 'node:module';
const require = __cr(import.meta.url);
import {
  afterNextSave,
  draftsDir
} from "./chunk-S6EX7GRT.js";
import {
  secureMkdir,
  secureOpenForRead,
  secureRemoveTree,
  secureWriteFileSync
} from "./chunk-TW2E4AGF.js";

// src/core/editor-drafts.ts
import { createHash } from "node:crypto";
import { closeSync, fstatSync, lstatSync, lutimesSync, readdirSync, readSync } from "node:fs";
import { join } from "node:path";
var MAX_DRAFT_BYTES = 1048576;
var SOURCE_FILE = "source.json";
var SOURCE_MAX_BYTES = 4096;
var NOTE_ID_SHAPE = /^[A-Za-z0-9_-]{1,64}$/;
var SHA256_SHAPE = /^[0-9a-f]{64}$/;
var sha256 = (text) => createHash("sha256").update(text, "utf8").digest("hex");
function writeSource(folder, noteId, text, draft) {
  try {
    secureWriteFileSync(join(folder, SOURCE_FILE), JSON.stringify({ v: 1, noteId, sha256: sha256(text) }));
    if (draft) lutimesSync(join(folder, SOURCE_FILE), Date.now() / 1e3, lstatSync(draft).mtimeMs / 1e3 - 1.5);
  } catch {
  }
}
function readSource(folder) {
  const read = readDraft(join(folder, SOURCE_FILE), SOURCE_MAX_BYTES);
  if (read === null || !("text" in read)) return null;
  try {
    const j = JSON.parse(read.text);
    if (typeof j !== "object" || j === null) return null;
    const { v, noteId, sha256: hash } = j;
    if (v !== 1 || typeof noteId !== "string" || typeof hash !== "string") return null;
    return NOTE_ID_SHAPE.test(noteId) && SHA256_SHAPE.test(hash) ? { noteId, sha256: hash, at: lstatSync(join(folder, SOURCE_FILE)).mtimeMs } : null;
  } catch {
    return null;
  }
}
function isRealDir(p) {
  try {
    return lstatSync(p).isDirectory();
  } catch {
    return false;
  }
}
function ensureDraftsDir() {
  const dir = draftsDir();
  let exists = true;
  try {
    lstatSync(dir);
  } catch {
    exists = false;
  }
  if (exists && !isRealDir(dir)) throw new Error("drafts folder is not a folder: " + dir);
  secureMkdir(dir);
  return dir;
}
function readDraft(path, cap = MAX_DRAFT_BYTES) {
  let fd;
  try {
    fd = secureOpenForRead(path, { nonBlock: true });
  } catch {
    const st = lstatSync(path, { throwIfNoEntry: false });
    return st && !st.isSymbolicLink() ? { unreadable: true } : null;
  }
  try {
    const st = fstatSync(fd);
    if (!st.isFile()) return null;
    if (st.size > cap) return { tooLarge: st.size };
    const buf = Buffer.alloc(st.size + 1);
    let n = 0;
    while (n < buf.length) {
      const got = readSync(fd, buf, n, buf.length - n, n);
      if (got === 0) break;
      n += got;
    }
    if (n > st.size) return { tooLarge: n };
    return { text: buf.toString("utf-8", 0, n) };
  } catch {
    return { unreadable: true };
  } finally {
    closeSync(fd);
  }
}
function removeDrafts(folders) {
  for (const folder of folders) {
    try {
      secureRemoveTree(folder);
    } catch {
    }
  }
}
function readFolder(folder) {
  const r = { texts: [], kept: 0, at: 0, sig: "", big: [] };
  for (const f of readdirSync(folder).filter((n) => n.endsWith(".md"))) {
    const draft = readDraft(join(folder, f));
    if (draft === null) continue;
    r.at = lstatSync(join(folder, f)).mtimeMs;
    if ("text" in draft) {
      r.texts.push(draft.text);
      r.sig += JSON.stringify([f, r.at, draft.text]);
    } else {
      r.kept++;
      if ("tooLarge" in draft) r.big.push(draft.tooLarge);
    }
  }
  return r;
}
function unchanged(folder, sig) {
  try {
    const r = readFolder(folder);
    return r.kept === 0 && r.sig === sig;
  } catch {
    return false;
  }
}
function recoverDrafts(store, dir = draftsDir(), tooLarge, report) {
  if (!isRealDir(dir)) return 0;
  let folders;
  try {
    folders = readdirSync(dir).filter((n) => n.startsWith("snote-"));
  } catch {
    return 0;
  }
  const restored = [];
  let count = 0;
  for (const name of folders) {
    const folder = join(dir, name);
    let read;
    try {
      if (!isRealDir(folder)) continue;
      read = readFolder(folder);
    } catch {
      continue;
    }
    const { texts, kept, at, sig } = read;
    for (const bytes of read.big) tooLarge?.push({ folder, bytes });
    const notes = [...store.getState().data.notes.values()].map((n) => n.content);
    const fresh = texts.filter((t) => t.trim() !== "" && !notes.includes(t));
    const source = fresh.length === 1 && texts.length === 1 && kept === 0 ? readSource(folder) : null;
    const target = source ? store.getState().data.notes.get(source.noteId) : void 0;
    if (source && target && !target.deleted && sha256(fresh[0]) === source.sha256 && Math.abs(at - source.at - 1500) < 2) {
      removeDrafts([folder]);
      continue;
    }
    if (source && target && !target.deleted && sha256(target.content ?? "") === source.sha256) {
      store.dispatch({ type: "EDIT_NOTE", noteId: source.noteId, changes: { content: fresh[0] } });
    } else {
      if (source && report) report.changed++;
      for (const content of fresh) {
        store.dispatch({
          type: "CREATE_NOTE_WITH_ID",
          noteId: crypto.randomUUID(),
          note: { content, systemTags: [], tags: [] }
        });
      }
    }
    count += fresh.length;
    if (fresh.length > 0 && kept === 0) restored.push([folder, sig]);
    else if (texts.length > 0 && kept === 0) removeDrafts([folder]);
  }
  if (restored.length > 0) afterNextSave(() => removeDrafts(restored.filter(([f, s]) => unchanged(f, s)).map(([f]) => f)));
  return count;
}
function recoveryNotice(restored, tooLarge, changed = 0) {
  const parts = [];
  const plain = restored - changed;
  if (plain > 0) parts.push(`Restored ${plain} ${plain === 1 ? "note" : "notes"} from an unfinished editor session`);
  if (changed > 0) parts.push(`Restored ${changed} ${changed === 1 ? "note as a new note" : "notes as new notes"}: the original changed meanwhile`);
  if (tooLarge.length === 1) {
    parts.push(`Draft too large to restore (${Math.ceil(tooLarge[0].bytes / 1024)} KB), kept on disk: ${tooLarge[0].folder}`);
  } else if (tooLarge.length > 1) {
    parts.push(`${tooLarge.length} drafts too large to restore, kept on disk in ${draftsDir()}`);
  }
  return parts.length > 0 ? parts.join(". ") : null;
}

export {
  MAX_DRAFT_BYTES,
  SOURCE_FILE,
  writeSource,
  ensureDraftsDir,
  readDraft,
  removeDrafts,
  recoverDrafts,
  recoveryNotice
};
