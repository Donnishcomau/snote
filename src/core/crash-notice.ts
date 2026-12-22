import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import { isSymlinkFolder, readRegularText, secureMkdir, secureOpenForRead, secureWriteFileSync } from './secure-fs';

export const CRASH_NOTICE = 'snote crashed last time: press ! to report';
export const MAX_CRASH_BYTES = 1024 * 1024;
const HANDED_OFF_FILE = 'handed-off-crashes.json';
const MAX_HANDED_OFF = 64;
const BUNDLE_NAME = /^report-crash-[0-9a-f]{12}\.json$/;
const myUid = (): number | null => (typeof process.getuid === 'function' ? process.getuid() : null);

export function reportStateDir(env: NodeJS.ProcessEnv = process.env, home: string = os.homedir()): string {
  return env.XDG_STATE_HOME ? path.join(env.XDG_STATE_HOME, 'snote') : path.join(home, '.local', 'state', 'snote');
}

export function isSymlinkStateDir(dir: string): boolean {
  if (!dir) return true;
  const clean = path.resolve(dir);
  if (isSymlinkFolder(clean) || isSymlinkFolder(dir)) return true;
  for (let c = path.dirname(clean), i = 0; i < 64; i++) {
    try { return fs.lstatSync(c).isSymbolicLink(); } catch (e) {
      if ((e as NodeJS.ErrnoException).code !== 'ENOENT') return true;
      const p = path.dirname(c);
      if (p === c) return false;
      c = p;
    }
  }
  return true;
}

export function readCrashText(file: string): string | null {
  let fd: number | undefined;
  try {
    fd = secureOpenForRead(file, { nonBlock: true });
    const st = fs.fstatSync(fd);
    const u = myUid();
    if (!st.isFile() || st.size <= 0 || st.size > MAX_CRASH_BYTES || (u !== null && st.uid !== u)) return null;
    const b = Buffer.allocUnsafe(st.size + 1);
    let n = 0;
    for (let r = 1; r > 0 && n <= st.size; n += r) r = fs.readSync(fd, b, n, b.length - n, null);
    return n === 0 || n > st.size ? null : b.subarray(0, n).toString('utf8');
  } catch { return null; } finally { if (fd !== undefined) fs.closeSync(fd); }
}

export function latestCrashFile(dir: string): string | null {
  if (isSymlinkStateDir(dir)) return null;
  const clean = path.resolve(dir);
  const u = myUid();
  let dh: fs.Dir | undefined;
  const names: string[] = [];
  try {
    const ds = fs.lstatSync(clean);
    if (!ds.isDirectory() || (u !== null && ds.uid !== u)) return null;
    dh = fs.opendirSync(clean);
    for (let i = 0; i < 1024; i++) {
      const e = dh.readSync();
      if (!e) break;
      if (e.name.startsWith('crash-') && e.name.endsWith('.json')) names.push(e.name);
    }
  } catch { return null; } finally { try { dh?.closeSync(); } catch { /* ignore */ } }
  names.sort();
  for (let i = names.length - 1; i >= 0; i--) {
    const f = path.join(clean, names[i]);
    try {
      const st = fs.lstatSync(f);
      if (st.isFile() && st.size <= MAX_CRASH_BYTES && (u === null || st.uid === u)) return f;
    } catch { /* skip */ }
  }
  return null;
}

export function crashBundlePathFromRaw(dir: string, crashFile: string, raw: string): string | null {
  if (!raw || Buffer.byteLength(raw, 'utf8') > MAX_CRASH_BYTES) return null;
  const h = crypto.createHash('sha256').update(`${path.basename(crashFile)}\0${raw}`).digest('hex').slice(0, 12);
  return path.join(dir, `report-crash-${h}.json`);
}

export function crashBundlePath(dir: string, crashFile: string): string | null {
  const raw = readCrashText(crashFile);
  return raw === null ? null : crashBundlePathFromRaw(dir, crashFile, raw);
}

function readHandedOff(dir: string): string[] | null {
  if (isSymlinkStateDir(dir)) return null;
  const clean = path.resolve(dir);
  const raw = readRegularText(path.join(clean, HANDED_OFF_FILE), 16_384);
  if (raw === null) return null;
  if (!raw) return [];
  try {
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? arr.filter((x): x is string => typeof x === 'string' && BUNDLE_NAME.test(x)).slice(-MAX_HANDED_OFF) : [];
  } catch { return []; }
}

export function isCrashHandedOff(dir: string, bundlePath: string): boolean {
  const name = path.basename(bundlePath);
  if (!BUNDLE_NAME.test(name)) return false;
  const list = readHandedOff(dir);
  return list !== null && list.includes(name);
}

export function markCrashHandedOff(dir: string, bundlePath: string): void {
  const name = path.basename(bundlePath);
  if (!BUNDLE_NAME.test(name) || isSymlinkStateDir(dir)) return;
  const clean = path.resolve(dir);
  const list = readHandedOff(clean);
  if (list === null) return;
  const next = list.filter((x) => x !== name);
  next.push(name);
  try { secureMkdir(clean); secureWriteFileSync(path.join(clean, HANDED_OFF_FILE), JSON.stringify(next.slice(-MAX_HANDED_OFF))); } catch { /* ignore */ }
}

export function hasUnreportedCrash(env: NodeJS.ProcessEnv = process.env, home: string = os.homedir()): boolean {
  const dir = reportStateDir(env, home);
  const f = latestCrashFile(dir);
  const t = f ? crashBundlePath(dir, f) : null;
  if (!t || isCrashHandedOff(dir, t)) return false;
  try {
    const st = fs.lstatSync(t);
    const u = myUid();
    return !st.isFile() || (u !== null && st.uid !== u);
  } catch { return true; }
}

export function formatBytes(b: number): string {
  return b < 1024 ? `${b} B` : b < 1048576 ? `${(b / 1024).toFixed(1)} KB` : `${(b / 1048576).toFixed(1)} MB`;
}
