import * as fs from 'node:fs';
import * as path from 'node:path';

import { activeAccount } from './active-account';
import { sanitizeForTerminal } from './sanitize';

const KEPT_FILES = ['unsynced.json', 'sent-changes.json', 'tombstones.json'];

/** True when `dir` holds a real (>2 B) kept file or a real `drafts/snote-*` folder (lstat only, reads no file). */
function dirHasKept(dir: string): boolean {
  for (const name of KEPT_FILES) {
    const st = fs.lstatSync(path.join(dir, name), { throwIfNoEntry: false });
    if (st?.isFile() && st.size > 2) return true;
  }
  try {
    if (!fs.lstatSync(path.join(dir, 'drafts')).isDirectory()) return false;
    return fs.readdirSync(path.join(dir, 'drafts'), { withFileTypes: true }).some((d) => d.isDirectory() && d.name.startsWith('snote-'));
  } catch {
    return false;
  }
}

interface FolderListLine {
  text: string;
  keyLen: number;
  bold?: boolean;
}

/**
 * Clean one folder basename for terminal display (control/escape/bidi bytes stripped, newlines and tabs folded).
 * proof: test/tui/kept-folders-help.test.tsx
 */
export function sanitizeFolderName(name: string): string {
  return sanitizeForTerminal(name).replace(/[\n\t]/g, ' ');
}

/**
 * #1153: list every account folder under `root` (other than `ownFolder`) that holds unsent edits (`hasKept`).
 * Matches #1057's keptChangesNotice: refuses a symlinked or foreign-owned `root` via lstat, looks through at most
 * one direct link in `root` to a folder, skips dangling/looping/file/own links, and relies on `hasKept`'s lstat checks.
 * proof: test/tui/kept-folders-help.test.tsx
 */
export function keptAccountFolders(root: string, ownFolder: string): string[] {
  let rootStat: fs.Stats;
  try {
    rootStat = fs.lstatSync(root);
  } catch {
    return [];
  }
  if (!rootStat.isDirectory()) return [];
  if (typeof process.getuid === 'function' && rootStat.uid !== process.getuid()) return [];

  const own = path.basename(ownFolder);
  let entries: fs.Dirent[];
  try {
    entries = fs.readdirSync(root, { withFileTypes: true });
  } catch {
    return [];
  }
  let ownStat: fs.Stats | undefined;
  try {
    ownStat = fs.statSync(ownFolder);
  } catch {
    /* missing or looping own folder: skip inode match */
  }
  const kept: string[] = [];
  for (const entry of entries) {
    const sub = path.join(root, entry.name);
    try {
      const s = fs.statSync(sub);
      if (s.isDirectory() && entry.name !== own && (s.ino !== ownStat?.ino || s.dev !== ownStat.dev) && dirHasKept(sub)) {
        kept.push(sanitizeFolderName(entry.name));
      }
    } catch {
      /* skip dangling, looping, or unreadable entries */
    }
  }
  return kept.sort();
}

/** Kept account folders for the signed-in account, or empty when none is set. */
export function activeKeptFolders(): string[] {
  const acct = activeAccount();
  return acct === null ? [] : keptAccountFolders(acct.root, acct.ownFolder);
}

/**
 * Build wrapped Help list lines for kept folders so every full sanitized name fits within `innerWidth`.
 * proof: test/tui/kept-folders-help.test.tsx
 */
export function keptFolderLines(folders: string[], innerWidth: number): FolderListLine[] {
  if (folders.length === 0) return [];
  const w = Math.max(1, innerWidth);
  const firstPrefix = w >= 4 ? '- ' : '';
  const contPrefix = w >= 4 ? '  ' : '';
  const chunkW = Math.max(1, w - firstPrefix.length);
  const lines: FolderListLine[] = [{ text: `Unsent edits (${folders.length})`, keyLen: 0, bold: true }];
  for (const raw of folders) {
    const chars = Array.from(sanitizeFolderName(raw));
    if (chars.length === 0) {
      lines.push({ text: firstPrefix, keyLen: 0 });
      continue;
    }
    for (let i = 0; i < chars.length; i += chunkW) {
      lines.push({ text: (i === 0 ? firstPrefix : contPrefix) + chars.slice(i, i + chunkW).join(''), keyLen: 0 });
    }
  }
  return lines;
}
