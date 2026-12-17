import { createHash } from 'node:crypto';
import * as fs from 'node:fs';
import * as path from 'node:path';

import { acquireInstanceLock } from './instance-lock';
import { secureMkdir, secureOpenForRead, secureRename, secureUnlink, secureWriteFileSync } from './secure-fs';
import { accountDir, hasKept, loadToken } from './token';

// #109 — the account id: each account folder holds `account.json`
// (`{"v":1,"email":...,"server":...}`, mode 0600). The identity is the pair
// (normalised email, server). Folder names are lossy, the id is not: a folder
// whose id differs is never read, written to or merged with.
// proof: test/cli/account-id.test.ts
// proof: test/core/secure-fs-symlink.test.ts
// proof: test/core/secure-fs-helpers.test.ts
// proof: test/core/r7-claims-294.test.ts
export const ACCOUNT_ID_FILE = 'account.json';

const MAX_ID_BYTES = 2048;
const NO_DIR = 'Could not choose a data folder for this account.';

export interface AccountIdentity {
  email: string;
  server: string;
}

const normaliseEmail = (email: string): string => email.trim().normalize('NFC').toLowerCase();

// #250 ( d, fix round 4): WHATWG URL decides what the user name and password are, so the strip and the
// URL parser agree on the host. A server that does not parse, or parses with neither, is kept as typed. Else
// their text (as the URL holds it) is cut once, and the cut text is kept only when it parses to the same URL
// without them; otherwise the URL's own text without them. No result holds a user name or password, a second
// strip changes nothing, and each step (a URL parse, one text search) is linear. L5: parsed with new URL, not
// URL.canParse (on Node 22 its fast path says no to a Latin-1 host once hot). proof: test/core/account-folder-edges.test.ts
const withoutUserinfo = (t: string): string => {
  try {
    const u = new URL(t), c = u.username + (u.password && ':' + u.password), o = t.replace(c + '@', '');
    if (!c) return t;
    u.username = u.password = '';
    t = u.href;
    if (new URL(o).href === t) t = o;
  } catch {
    // not a URL: kept as typed; a cut text that is not a URL: the URL's own text, set before the cut is parsed
  }
  return t;
};

export function identityOf(email: string, server?: string): AccountIdentity {
  return { email: normaliseEmail(email), server: server ? withoutUserinfo(server) : 'default' };
}

/**
 * The id recorded in `folder`, or null for "no id": a missing file, a
 * symlink (never followed), anything but a regular small file, non-JSON, any
 * version but 1, a wrong type, a control character, or an email that is not
 * in its own normal form. #1095: except that a regular file over MAX_ID_BYTES
 * is not read and gives `{}`, an id no sign-in matches, so its folder counts as
 * another account's and is not taken as free. proof: test/core/account-id-over-cap.test.ts
 */
export function readAccountId(folder: string): Partial<AccountIdentity> | null {
  const p = path.join(folder, ACCOUNT_ID_FILE);
  let raw: string;
  try {
    const st = fs.lstatSync(p);
    if (!st.isFile()) return null;
    if (st.size > MAX_ID_BYTES) return {};
    const fd = secureOpenForRead(p);
    try {
      raw = fs.readFileSync(fd, 'utf8');
    } finally {
      fs.closeSync(fd);
    }
  } catch {
    return null;
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return null;
  }
  if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
  const o = parsed as Record<string, unknown>;
  if (o.v !== 1 || typeof o.email !== 'string' || typeof o.server !== 'string') return null;
  // #250 (fix round 2): the control-character check as one pattern over both texts, the same characters as
  // before (C0, DEL, C1), to pay its start bytes. proof: test/core/account-folder-edges.test.ts
  if (!o.email || !o.server || /[\0-\x1f\x7f-\x9f]/.test(o.email + o.server)) return null;
  return o.email === normaliseEmail(o.email) ? { email: o.email, server: o.server } : null;
}

// #250 ( d): `b` is an identityOf result, so its server has no user name or password; a recorded id
// an older build wrote with them still matches. proof: test/core/account-folder-edges.test.ts
const sameIdentity = (a: Partial<AccountIdentity> | null, b: AccountIdentity): boolean =>
  a?.email === b.email && withoutUserinfo(a.server as string) === b.server;

// #250 ( d): the folders whose recorded id is this identity (the bare name first, then
// each `<name>~...` folder in name order), found by their id and not by their name, so a folder
// an older build named from a server text with a user name or password is still found.
// proof: test/core/account-folder-edges.test.ts
function recordedFolders(root: string, email: string, want: AccountIdentity): string[] {
  const name = path.basename(accountDir(root, email));
  try {
    return fs
      .readdirSync(root, { withFileTypes: true })
      .filter((e) => e.isDirectory() && e.name.split('~')[0] === name)
      .map((e) => path.join(root, e.name))
      .filter((dir) => sameIdentity(readAccountId(dir), want))
      .sort();
  } catch {
    return [];
  }
}

/**
 * The folder this identity uses; creates and writes nothing. Start at
 * accountDir(root, email); a folder with no id (new, or from 0.2.8) or with
 * this id is it; a folder naming a different identity is skipped for
 * `<name>~<first 12 hex of sha256(email + "\n" + server)>`, repeated.
 */
export function resolveAccountDir(root: string, email: string, server?: string): string {
  const want = identityOf(email, server);
  // #250 (fix round 3): of the folders recorded for this identity, the first that a snote holds (its
  // instance.lock) or that holds kept changes (unsynced or sent changes, drafts) is chosen, else the first.
  // A running snote's folder is the first of these for its whole run, so every caller, in this process or
  // another, names the same folder; between runs the folder with kept changes comes first, so it syncs.
  // proof: test/core/account-folder-edges.test.ts
  const found = recordedFolders(root, email, want),
    own = found.find((d) => fs.existsSync(path.join(d, 'instance.lock')) || hasKept(d)) ?? found[0];
  if (own) return own;
  for (const dir of madeNames(root, email, want)) {
    const id = readAccountId(dir);
    if (!id || sameIdentity(id, want)) return dir;
  }
  throw Error(NO_DIR);
}

// The names this build gives a folder for `want`, in the order it tries them: accountDir, then
// `~<first 12 hex of sha256(email + "\n" + server)>` added up to three times.
const madeNames = (root: string, email: string, want: AccountIdentity): string[] => {
  const s = '~' + createHash('sha256').update(want.email + '\n' + want.server).digest('hex').slice(0, 12),
    n = [accountDir(root, email)];
  while (n.length < 4) n.push(n[n.length - 1] + s);
  return n;
};

// #1051: a folder an older build named from a server text with a user name and password keeps that
// text's hash in its name. At start-up, before a folder is locked for the run, each folder recorded for the
// saved identity whose name this build does not make is renamed to the first made name with nothing there,
// under its own instance lock (a running snote's folder stays); the lock file moves with it and is removed.
// A held lock, no free name or a failed rename leaves the folder as it is. proof: test/core/account-folder-rename.test.ts
function renameOldFolders(root: string, email: string, server?: string): void {
  const want = identityOf(email, server),
    names = madeNames(root, email, want);
  for (const dir of recordedFolders(root, email, want)) {
    const to = names.find((n) => !fs.lstatSync(n, { throwIfNoEntry: false }));
    if (names.includes(dir) || !to) continue;
    let lock: { release: () => void };
    try {
      lock = acquireInstanceLock(dir);
    } catch {
      continue;
    }
    try {
      secureRename(dir, to);
      secureUnlink(path.join(to, 'instance.lock'));
    } catch {
      // kept as it is
    } finally {
      lock.release();
    }
  }
}

function writeAccountId(folder: string, id: AccountIdentity): void {
  // The helper unlinks a planted .tmp, creates it exclusively and renames it
  // over account.json without following a link there.
  // proof: test/core/account-id-exclusive-tmp.test.ts
  // proof: test/core/secure-fs-symlink.test.ts
  // #1095, #1114: an id over MAX_ID_BYTES is not written (readAccountId would count it as another
  // account's); the sign-in fails instead, so a folder a sign-in used always records its id and no other
  // identity can take it. proof: test/core/account-id-over-cap.test.ts
  const text = JSON.stringify({ v: 1, email: id.email, server: id.server });
  if (Buffer.byteLength(text) > MAX_ID_BYTES) throw Error(NO_DIR);
  secureWriteFileSync(path.join(folder, ACCOUNT_ID_FILE), text);
}

/**
 * Sign-in, once the folder is chosen (resolveAccountDir) and its instance lock
 * is held by the caller: record the id when the folder has none (a new folder,
 * or one from 0.2.8; nothing in it is moved or removed). A folder that names
 * this identity keeps it, written again only to drop a server user name or
 * password; one that names another identity fails the sign-in (the folder
 * changed hands between the choice and the lock). Every other folder recorded
 * for this identity is written only under its own instance lock.
 */
export function recordAccountId(folder: string, email: string, server?: string): void {
  const want = identityOf(email, server),
    id = readAccountId(folder);
  if (id && !sameIdentity(id, want)) throw Error('This data folder belongs to another account.');
  // #250 ( d, L1, L2): this folder (its first record too) and every other folder whose recorded
  // id is this identity (an older build may have made two) get account.json written when its server
  // text differs, so none keeps a user name or password; their data files stay as they are. A failed
  // write fails the sign-in. The chosen folder comes first on its own, so its write does not depend
  // on listing the root (L2: a root without the read bit lists nothing). Fix round 2: another folder is
  // written only while this process holds its instance lock; a lock another snote holds fails the sign-in.
  // proof: test/core/account-folder-edges.test.ts
  for (const dir of [folder, ...recordedFolders(path.dirname(folder), email, want)]) {
    if (readAccountId(dir)?.server === want.server) continue;
    const lock = dir === folder ? null : acquireInstanceLock(dir);
    try {
      writeAccountId(dir, want);
    } finally {
      lock?.release();
    }
  }
}

/**
 * Start-up (before Root runs, after prepareDataDir): a 0.2.8 folder holds data
 * only while the root auth.json names its owner (every 0.2.8 sign-out sweeps
 * all folders), so record (saved email, saved server) in that folder now. Only
 * when the folder exists as a real folder, has no readable id, and no other
 * running snote holds its instance lock; writes only account.json; any
 * failure leaves the folder as it was (sign-in records the id then).
 */
export async function recordSavedAccountId(root: string): Promise<void> {
  const saved = await loadToken(root);
  if (!saved) return;
  renameOldFolders(root, saved.email, saved.server);
  let lock: { release: () => void };
  let folder: string;
  try {
    folder = resolveAccountDir(root, saved.email, saved.server);
    if (!fs.lstatSync(folder).isDirectory() || readAccountId(folder) !== null) return;
    lock = acquireInstanceLock(folder);
  } catch {
    return;
  }
  try {
    writeAccountId(folder, identityOf(saved.email, saved.server));
  } catch {
    // sign-in records it
  } finally {
    lock.release();
  }
}