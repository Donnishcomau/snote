#!/usr/bin/env node
import { createRequire as __cr } from 'node:module';
const require = __cr(import.meta.url);
import {
  activeAccount,
  setActiveAccountRef
} from "./chunk-DY5DUY5Y.js";
import {
  sanitizeForTerminal
} from "./chunk-MRU7ONUA.js";
import {
  secureMkdir,
  secureRemoveTree,
  secureRename,
  secureRmdir,
  secureUnlink,
  secureWriteFileSync
} from "./chunk-TW2E4AGF.js";

// src/core/token.ts
import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";

// src/core/problem-signal.ts
var current = null;
var currentInfo = false;
var listeners = /* @__PURE__ */ new Set();
function publishProblem(message) {
  emit(message, false);
}
function publishInfo(message) {
  emit(message, true);
}
function notify(line, info, cleared = false) {
  for (const listener of listeners) {
    try {
      listener(line, info, ...cleared ? [true] : []);
    } catch {
    }
  }
}
function emit(message, info) {
  const line = message.replace(/\s+/g, " ");
  current = line;
  currentInfo = info;
  notify(line, info);
}
function currentProblem() {
  const taken = current;
  current = null;
  currentInfo = false;
  return taken;
}
function currentProblemIsInfo() {
  return current !== null && currentInfo;
}
function onProblem(listener) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
function clearProblem(only) {
  if (only !== void 0 && current !== only) return;
  const line = only !== void 0 ? only : "";
  current = null;
  currentInfo = false;
  notify(line, false, true);
}
function problemText(label, err) {
  if (typeof err === "object" && err !== null && typeof err.code === "string") {
    return `${label}: ${err.code}`;
  }
  if (err instanceof Error) {
    return `${label}: ${err.message}`;
  }
  return `${label}: ${String(err)}`;
}

// src/core/ghost-store.ts
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
var COALESCE_WINDOW_MS = 100;
var logoutSweeps = 0;
function endGhostWrites() {
  logoutSweeps += 1;
}
var FileGhostStore = class {
  dir;
  filePath;
  cv;
  ghosts;
  // coalescing state.
  lastWrite = 0;
  timer = null;
  _dirExists = false;
  // OMARCHY: boundary cast
  sweepsAtStart = logoutSweeps;
  // #1127: set while the start-up hand-off holds notes (src/core/requeue.ts); see gate()
  before = null;
  constructor(dir, bucketName) {
    this.dir = dir;
    this.filePath = join(dir, `ghosts-${bucketName}.json`);
    this.cv = "";
    this.ghosts = /* @__PURE__ */ new Map();
    this._dirExists = existsSync(this.dir);
    if (existsSync(this.filePath)) {
      try {
        const raw = readFileSync(this.filePath, "utf8");
        const file = JSON.parse(raw);
        if (file.version !== 1) {
          return;
        }
        this.cv = file.cv ?? "";
        for (const entry of file.ghosts) {
          this.ghosts.set(entry.key, {
            key: entry.key,
            version: entry.version,
            data: entry.data
          });
        }
      } catch {
      }
    }
  }
  persist() {
    if (this.sweepsAtStart !== logoutSweeps) return;
    if (!existsSync(this.dir)) {
      if (this._dirExists) {
        return;
      }
      secureMkdir(this.dir);
      this._dirExists = true;
    }
    const file = {
      version: 1,
      cv: this.cv,
      // Every entry stored in this.ghosts is constructed here (constructor / put)
      // with the exact `{ key, version, data }` shape, so serialize directly
      // without cloning each entry.
      ghosts: Array.from(this.ghosts.values())
    };
    this.before?.();
    secureWriteFileSync(this.filePath, JSON.stringify(file));
    this._dirExists = true;
  }
  /**
   * #1127: while `before` is set, it runs ahead of every write of this file. #1155: a change version
   * set within 100 ms of the last write shares one delayed write with the puts whether or not the gate is
   * set. A chain of catch-up changes then costs one ghost write per 100 ms, not one each per change. The
   * pair on disk only moves forward together (ghosts with their cv in one file), so a stop inside the window
   * restarts from the last pair and the catch-up brings the rest again.
   * proof: test/integration/change-frame-cost-saves.test.ts, test/core/ghost-store-batch.test.ts tests 2, 7 and 8
   */
  gate(before) {
    this.before = before;
  }
  // a lone write goes at once; writes within 100 ms of the last write on disk share ONE delayed write.
  soon() {
    if (this.timer !== null) return;
    if (Date.now() - this.lastWrite >= COALESCE_WINDOW_MS) {
      this.writeNow();
      return;
    }
    this.timer = setTimeout(() => {
      this.timer = null;
      try {
        if (existsSync(this.filePath)) {
          this.persist();
          this.lastWrite = Date.now();
        }
      } catch {
      }
    }, COALESCE_WINDOW_MS);
    this.timer.unref();
  }
  // write everything now, cancelling any delayed write.
  writeNow() {
    if (this.timer !== null) {
      clearTimeout(this.timer);
      this.timer = null;
    }
    try {
      this.persist();
      this.lastWrite = Date.now();
    } catch (err) {
      publishProblem(problemText("could not save sync state", err));
    }
  }
  getChangeVersion() {
    return Promise.resolve(this.cv);
  }
  setChangeVersion(version) {
    this.cv = version;
    this.soon();
    return Promise.resolve();
  }
  get(entityId) {
    const ghost = this.ghosts.get(entityId);
    if (ghost) {
      return Promise.resolve(ghost);
    }
    return Promise.resolve({ key: entityId, version: 0, data: {} });
  }
  put(entityId, version, data) {
    const ghost = { key: entityId, version, data };
    this.ghosts.set(entityId, ghost);
    this.soon();
    return Promise.resolve(ghost);
  }
  remove(entityId) {
    const ghost = this.ghosts.get(entityId);
    this.ghosts.delete(entityId);
    this.writeNow();
    return Promise.resolve(ghost ?? { key: entityId, version: 0, data: {} });
  }
  eachGhost(iterator) {
    this.ghosts.forEach((ghost) => iterator(ghost));
  }
  flush() {
    this.writeNow();
    return Promise.resolve();
  }
  flushPending() {
    if (this.timer !== null) this.writeNow();
  }
};

// src/core/token.ts
function defaultDataDir() {
  const xdg = process.env.XDG_DATA_HOME;
  if (xdg && xdg !== "") {
    return path.join(xdg, "snote");
  }
  return path.join(os.homedir(), ".local", "share", "snote");
}
async function saveToken(dir, { email, token, server }) {
  const filePath = path.join(dir, "auth.json");
  secureMkdir(dir);
  const payload = server === void 0 ? { email, token } : { email, token, server };
  const data = JSON.stringify(payload);
  secureWriteFileSync(filePath, data);
}
async function loadToken(dir) {
  let p;
  try {
    p = JSON.parse(fs.readFileSync(path.join(dir, "auth.json"), "utf8"));
  } catch {
    return null;
  }
  if (typeof p?.email !== "string" || typeof p.token !== "string") return null;
  return { email: p.email, token: p.token, ...typeof p.server === "string" ? { server: p.server } : {} };
}
var SNOTE_FILES = [
  "state.json",
  "tombstones.json",
  "ghosts-account.json",
  "ghosts-note.json",
  "ghosts-preferences.json",
  "ghosts-tag.json",
  "new-note.request",
  // #30 L5b - the bar's update ask: logout removes it with the others.
  "update-ask.request",
  // #30 L5c - a direct install's release check cache (a time and a version).
  "direct-release-check.json",
  "unsynced.json",
  // #336a — the notes behind the record.
  "unsynced-notes.json",
  // #545 — an unloadable state.json kept aside at start-up.
  "state.json.corrupt",
  // the owed-ack record: logout sweeps it like the others.
  "sent-changes.json",
  // #109 - the account id: logout removes it; a forced sign-out keeps it.
  "account.json"
  // every name but the lock also lists its `.tmp` sibling (#247)
].flatMap((n) => [n, n + ".tmp"]);
function sweepStaleTemps(dir) {
  for (const n of SNOTE_FILES) if (n.endsWith(".tmp") && !/^(new|acc)/.test(n)) removeIfFile(path.join(dir, n));
}
function isSnoteFile(name) {
  return name === "instance.lock" || name === "instance.lock.sweep" || SNOTE_FILES.includes(name);
}
function removeIfFile(p) {
  try {
    secureUnlink(p);
  } catch (e) {
    const code = e.code;
    if (code !== "ENOENT" && code !== "EISDIR") {
      throw e;
    }
  }
}
async function logout(dir) {
  logoutNow(dir);
}
function logoutShown(dir, show) {
  logout(dir).catch((e) => show(problemText("could not log out", e)));
}
function logoutNow(dir) {
  endGhostWrites();
  if (fs.existsSync(dir)) {
    for (const name of ["auth.json", "auth.json.tmp", "blog.json", "blog.json.tmp", "blog-sent.json", "blog-sent.json.tmp"]) {
      removeIfFile(path.join(dir, name));
    }
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      if (entry.isFile() && isSnoteFile(entry.name)) {
        removeIfFile(path.join(dir, entry.name));
      }
    }
    for (const entry of entries) {
      if (!entry.isDirectory()) {
        continue;
      }
      const sub = path.join(dir, entry.name);
      let removedAny = false;
      const drafts = path.join(sub, "drafts");
      if (fs.lstatSync(drafts, { throwIfNoEntry: false })?.isDirectory()) {
        for (const d of fs.readdirSync(drafts, { withFileTypes: true })) {
          if (d.isDirectory() && /^snote-[A-Za-z0-9]{6}$/.test(d.name)) {
            secureRemoveTree(path.join(drafts, d.name));
            removedAny = true;
          }
        }
        if (fs.readdirSync(drafts).length === 0) secureRmdir(drafts);
      }
      for (const child of fs.readdirSync(sub, { withFileTypes: true })) {
        if (child.isFile() && isSnoteFile(child.name)) {
          removeIfFile(path.join(sub, child.name));
          removedAny = true;
        }
      }
      if (removedAny && fs.readdirSync(sub).length === 0) {
        secureRmdir(sub);
      }
    }
  }
  secureMkdir(dir);
}
function forcedSignOut(dir) {
  endGhostWrites();
  for (const name of ["auth.json", "auth.json.tmp", "blog.json", "blog.json.tmp"]) {
    removeIfFile(path.join(dir, name));
  }
}
var KEPT_FILES = ["unsynced.json", "sent-changes.json", "tombstones.json"];
function realDraftCount(dir) {
  try {
    if (!fs.lstatSync(path.join(dir, "drafts")).isDirectory()) return 0;
    return fs.readdirSync(path.join(dir, "drafts"), { withFileTypes: true }).filter((d) => d.isDirectory() && d.name.startsWith("snote-")).length;
  } catch {
    return 0;
  }
}
function hasKept(dir) {
  for (const name of KEPT_FILES) {
    const st = fs.lstatSync(path.join(dir, name), { throwIfNoEntry: false });
    if (st?.isFile() && st.size > 2) return true;
  }
  return realDraftCount(dir) > 0;
}
function keptCount(dir) {
  const ids = /* @__PURE__ */ new Set();
  for (const name of KEPT_FILES) {
    const file = path.join(dir, name);
    const st = fs.lstatSync(file, { throwIfNoEntry: false });
    if (!st?.isFile() || st.size > 1e6) continue;
    try {
      const parsed = JSON.parse(fs.readFileSync(file, "utf8"));
      const list = Array.isArray(parsed) ? parsed : parsed && typeof parsed === "object" ? Object.keys(parsed) : [];
      for (const id of list) ids.add(String(id));
    } catch {
    }
  }
  return ids.size + realDraftCount(dir);
}
function unsyncedChanges(n) {
  return `${n} unsent ${n === 1 ? "change" : "changes"}`;
}
function keptElsewhereCount(root2, ownFolder, warn = true) {
  const own = path.basename(ownFolder);
  let total = 0;
  const bad = (e) => warn || e.code !== "EACCES" ? 1 : 0;
  let entries = [];
  try {
    entries = fs.readdirSync(root2, { withFileTypes: true });
  } catch (e) {
    if (bad(e) === 0) return 0;
    return Math.max(1, total);
  }
  for (const entry of entries) {
    try {
      const sub = path.join(root2, entry.name);
      if (entry.isDirectory() && entry.name !== own && hasKept(sub)) total += Math.max(1, keptCount(sub));
    } catch (e) {
      total += bad(e);
    }
  }
  return total;
}
function signOutByServer(root2, dir) {
  if (!hasKept(dir) && keptElsewhereCount(root2, dir, false) === 0) {
    try {
      logoutNow(root2);
    } catch (e) {
      return sanitizeForTerminal(problemText("could not log out", e));
    }
    return null;
  }
  forcedSignOut(root2);
  if (!hasKept(dir)) return null;
  const n = Math.max(1, keptCount(dir));
  return `Signed out by the server. ${unsyncedChanges(n)} ${n === 1 ? "is" : "are"} kept in ${sanitizeForTerminal(path.basename(dir))}. Log in again to sync them, or log out to remove them.`;
}
function keptChangesNotice(root2, ownFolder) {
  const own = path.basename(ownFolder);
  const kept = [];
  let entries = [];
  try {
    entries = fs.readdirSync(root2, { withFileTypes: true });
  } catch {
    return null;
  }
  let o;
  try {
    o = fs.statSync(ownFolder);
  } catch {
  }
  for (const entry of entries) {
    const sub = path.join(root2, entry.name);
    try {
      const s = fs.statSync(sub);
      if (s.isDirectory() && entry.name !== own && (s.ino !== o?.ino || s.dev !== o.dev) && hasKept(sub)) kept.push(sanitizeForTerminal(entry.name));
    } catch {
    }
  }
  if (kept.length === 0) return null;
  return kept.length === 1 ? `Unsent changes kept on disk: ${kept[0]}` : `Unsent changes kept in ${kept.length} account folders (README: Sync and data)`;
}
function accountDir(root2, email) {
  const name = email.trim().toLowerCase().replace(/[^a-z0-9 @._+\-]/g, "_");
  const safe = name === "" || name === "." || name === ".." ? "_" : name;
  return path.join(root2, safe);
}
var LEGACY_ROOT_FILES = [
  "state.json",
  "tombstones.json",
  "ghosts-account.json",
  "ghosts-note.json",
  "ghosts-preferences.json",
  "ghosts-tag.json"
].flatMap((n) => [n, n + ".tmp"]);
function migrateLegacyData(root2, email, folder) {
  if (!fs.existsSync(root2)) return [];
  const acctPath = folder ?? accountDir(root2, email);
  for (const name of ["blog.json", "blog-sent.json"]) {
    const from = path.join(acctPath, name);
    const to = path.join(root2, name);
    if (fs.existsSync(from) && !fs.existsSync(to)) secureRename(from, to);
  }
  const filesToMove = fs.readdirSync(root2, { withFileTypes: true }).filter((e) => e.isFile() && LEGACY_ROOT_FILES.includes(e.name));
  if (filesToMove.length === 0) return [];
  secureMkdir(acctPath);
  const moved = [];
  for (const entry of filesToMove) {
    const from = path.join(root2, entry.name);
    const to = path.join(acctPath, entry.name);
    if (!fs.existsSync(to)) {
      secureRename(from, to);
      moved.push(entry.name);
    }
  }
  return moved.sort();
}
async function prepareDataDir(root2, folderOf) {
  const saved = await loadToken(root2);
  if (!saved) return [];
  let folder;
  try {
    folder = folderOf?.(root2, saved.email, saved.server);
  } catch {
    return [];
  }
  return migrateLegacyData(root2, saved.email, folder);
}

// src/core/data-root.ts
var root = null;
function setDataRoot(dir) {
  root = dir;
}
function setActiveAccount(root2, ownFolder = "") {
  setActiveAccountRef(root2, ownFolder);
}
function keptElsewhere() {
  const acct = activeAccount();
  return acct === null ? 0 : keptElsewhereCount(acct.root, acct.ownFolder);
}
function dataRoot() {
  return root ?? defaultDataDir();
}

export {
  publishProblem,
  publishInfo,
  currentProblem,
  currentProblemIsInfo,
  onProblem,
  clearProblem,
  problemText,
  endGhostWrites,
  FileGhostStore,
  defaultDataDir,
  saveToken,
  loadToken,
  sweepStaleTemps,
  logout,
  logoutShown,
  hasKept,
  unsyncedChanges,
  signOutByServer,
  keptChangesNotice,
  accountDir,
  prepareDataDir,
  setDataRoot,
  setActiveAccount,
  keptElsewhere,
  dataRoot
};
