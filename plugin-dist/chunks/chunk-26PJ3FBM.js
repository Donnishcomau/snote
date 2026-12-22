#!/usr/bin/env node
import { createRequire as __cr } from 'node:module';
const require = __cr(import.meta.url);
import {
  isSymlinkFolder,
  readRegularText,
  secureMkdir,
  secureOpenForRead,
  secureWriteFileSync
} from "./chunk-TW2E4AGF.js";

// src/core/crash-notice.ts
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
var CRASH_NOTICE = "snote crashed last time: press ! to report";
var MAX_CRASH_BYTES = 1024 * 1024;
var HANDED_OFF_FILE = "handed-off-crashes.json";
var MAX_HANDED_OFF = 64;
var BUNDLE_NAME = /^report-crash-[0-9a-f]{12}\.json$/;
var myUid = () => typeof process.getuid === "function" ? process.getuid() : null;
function reportStateDir(env = process.env, home = os.homedir()) {
  return env.XDG_STATE_HOME ? path.join(env.XDG_STATE_HOME, "snote") : path.join(home, ".local", "state", "snote");
}
function isSymlinkStateDir(dir) {
  if (!dir) return true;
  const clean = path.resolve(dir);
  if (isSymlinkFolder(clean) || isSymlinkFolder(dir)) return true;
  for (let c = path.dirname(clean), i = 0; i < 64; i++) {
    try {
      return fs.lstatSync(c).isSymbolicLink();
    } catch (e) {
      if (e.code !== "ENOENT") return true;
      const p = path.dirname(c);
      if (p === c) return false;
      c = p;
    }
  }
  return true;
}
function readCrashText(file) {
  let fd;
  try {
    fd = secureOpenForRead(file, { nonBlock: true });
    const st = fs.fstatSync(fd);
    const u = myUid();
    if (!st.isFile() || st.size <= 0 || st.size > MAX_CRASH_BYTES || u !== null && st.uid !== u) return null;
    const b = Buffer.allocUnsafe(st.size + 1);
    let n = 0;
    for (let r = 1; r > 0 && n <= st.size; n += r) r = fs.readSync(fd, b, n, b.length - n, null);
    return n === 0 || n > st.size ? null : b.subarray(0, n).toString("utf8");
  } catch {
    return null;
  } finally {
    if (fd !== void 0) fs.closeSync(fd);
  }
}
function latestCrashFile(dir) {
  if (isSymlinkStateDir(dir)) return null;
  const clean = path.resolve(dir);
  const u = myUid();
  let dh;
  const names = [];
  try {
    const ds = fs.lstatSync(clean);
    if (!ds.isDirectory() || u !== null && ds.uid !== u) return null;
    dh = fs.opendirSync(clean);
    for (let i = 0; i < 1024; i++) {
      const e = dh.readSync();
      if (!e) break;
      if (e.name.startsWith("crash-") && e.name.endsWith(".json")) names.push(e.name);
    }
  } catch {
    return null;
  } finally {
    try {
      dh?.closeSync();
    } catch {
    }
  }
  names.sort();
  for (let i = names.length - 1; i >= 0; i--) {
    const f = path.join(clean, names[i]);
    try {
      const st = fs.lstatSync(f);
      if (st.isFile() && st.size <= MAX_CRASH_BYTES && (u === null || st.uid === u)) return f;
    } catch {
    }
  }
  return null;
}
function crashBundlePathFromRaw(dir, crashFile, raw) {
  if (!raw || Buffer.byteLength(raw, "utf8") > MAX_CRASH_BYTES) return null;
  const h = crypto.createHash("sha256").update(`${path.basename(crashFile)}\0${raw}`).digest("hex").slice(0, 12);
  return path.join(dir, `report-crash-${h}.json`);
}
function crashBundlePath(dir, crashFile) {
  const raw = readCrashText(crashFile);
  return raw === null ? null : crashBundlePathFromRaw(dir, crashFile, raw);
}
function readHandedOff(dir) {
  if (isSymlinkStateDir(dir)) return null;
  const clean = path.resolve(dir);
  const raw = readRegularText(path.join(clean, HANDED_OFF_FILE), 16384);
  if (raw === null) return null;
  if (!raw) return [];
  try {
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? arr.filter((x) => typeof x === "string" && BUNDLE_NAME.test(x)).slice(-MAX_HANDED_OFF) : [];
  } catch {
    return [];
  }
}
function isCrashHandedOff(dir, bundlePath) {
  const name = path.basename(bundlePath);
  if (!BUNDLE_NAME.test(name)) return false;
  const list = readHandedOff(dir);
  return list !== null && list.includes(name);
}
function markCrashHandedOff(dir, bundlePath) {
  const name = path.basename(bundlePath);
  if (!BUNDLE_NAME.test(name) || isSymlinkStateDir(dir)) return;
  const clean = path.resolve(dir);
  const list = readHandedOff(clean);
  if (list === null) return;
  const next = list.filter((x) => x !== name);
  next.push(name);
  try {
    secureMkdir(clean);
    secureWriteFileSync(path.join(clean, HANDED_OFF_FILE), JSON.stringify(next.slice(-MAX_HANDED_OFF)));
  } catch {
  }
}
function hasUnreportedCrash(env = process.env, home = os.homedir()) {
  const dir = reportStateDir(env, home);
  const f = latestCrashFile(dir);
  const t = f ? crashBundlePath(dir, f) : null;
  if (!t || isCrashHandedOff(dir, t)) return false;
  try {
    const st = fs.lstatSync(t);
    const u = myUid();
    return !st.isFile() || u !== null && st.uid !== u;
  } catch {
    return true;
  }
}
function formatBytes(b) {
  return b < 1024 ? `${b} B` : b < 1048576 ? `${(b / 1024).toFixed(1)} KB` : `${(b / 1048576).toFixed(1)} MB`;
}

export {
  CRASH_NOTICE,
  reportStateDir,
  isSymlinkStateDir,
  readCrashText,
  latestCrashFile,
  crashBundlePathFromRaw,
  isCrashHandedOff,
  markCrashHandedOff,
  hasUnreportedCrash,
  formatBytes
};
