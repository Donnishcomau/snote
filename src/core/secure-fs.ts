import {
  closeSync,
  constants,
  fchmodSync,
  fstatSync,
  fsyncSync,
  futimesSync,
  linkSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  openSync,
  readFileSync,
  readSync,
  renameSync,
  rmdirSync,
  rmSync,
  unlinkSync,
  writeFileSync,
  writeSync,
} from 'node:fs';
import { dirname } from 'node:path';

/**
 * #1083: the open flags every guard in this file relies on. On a runtime that lacks O_NOFOLLOW, O_EXCL, O_DIRECTORY,
 * O_CREAT or O_NONBLOCK (or gives 0 for one), a guard would silently turn off (O_EXCL without O_CREAT overwrites an
 * existing file; reads without O_NONBLOCK hang on a named pipe), so this fails closed: it throws one plain sentence,
 * and because the five are read when this file loads (main.tsx imports it before anything runs), snote stops instead of
 * running without them. No flag falls back to 0. O_RDONLY (0 is its value) and O_WRONLY (missing, the write fails) stay
 * on constants.
 * proof: test/core/secure-fs-flags.test.ts
 */
export const openFlag = (n: number | undefined): number => {
  if (!((n as number) > 0)) throw new Error('snote cannot start: this runtime lacks O_NOFOLLOW, O_EXCL, O_DIRECTORY, O_CREAT or O_NONBLOCK.');
  return n as number;
};
const [NOFOLLOW, EXCL, DIRECTORY, CREAT, NONBLOCK] = [constants.O_NOFOLLOW, constants.O_EXCL, constants.O_DIRECTORY, constants.O_CREAT, constants.O_NONBLOCK].map(openFlag);

/**
 * True when `dir` is a symlink (a missing path, or one under a file, is not: mkdir then fails as before).
 * proof: test/core/secure-mkdir-symlink.test.ts
 */
export function isSymlinkFolder(dir: string): boolean {
  try {
    return lstatSync(dir).isSymbolicLink();
  } catch {
    return false;
  }
}

/**
 * Create a directory (recursively). A symlink at `dir` is refused (throws)
 * before any mkdir, so nothing is created or changed through the link (#214).
 * Used as is for folders snote does not own (the bar plugin's folder, the
 * update-check state folder); `secureMkdir` adds the 0700 mode.
 * proof: test/core/secure-mkdir-symlink.test.ts
 */
export function ensureDir(dir: string, mode?: number): void {
  if (isSymlinkFolder(dir)) {
    throw new Error(`symlink: ${dir}`);
  }
  mkdirSync(dir, { recursive: true, mode });
}

/**
 * Create a directory (recursively) and force its mode to 0o700. A symlink at
 * `dir` is refused before any mkdir or chmod, so the link's target keeps its
 * mode. The recursive mkdir only applies `mode` to directories IT creates,
 * and even then masked by umask, so the chmod afterwards is what guarantees
 * an already-existing group/other-readable dir gets tightened on every call;
 * it runs on a descriptor opened with O_NOFOLLOW|O_DIRECTORY, so a link
 * planted between the check and the chmod is refused too.
 * proof: test/core/secure-mkdir-symlink.test.ts
 * proof: test/core/secure-mkdir-race.test.ts
 */
export function secureMkdir(dir: string): void {
  ensureDir(dir, 0o700);
  const fd = openSync(dir, DIRECTORY | NOFOLLOW);
  try {
    fchmodSync(fd, 0o700);
  } finally {
    closeSync(fd); // #630: also when the chmod throws
  }
}

/**
 * The one way snote writes a file (#194). The data goes to
 * `<path>.tmp`, created fresh with O_CREAT|O_EXCL|O_NOFOLLOW at mode 0o600
 * (a planted file or symlink at the temp name is unlinked first, never
 * written through), is fsynced, and is then renamed over `path`. A rename
 * replaces a symlink at `path` itself and never writes into its target.
 * Callers pass the FINAL path; they do not make a temp name or rename.
 * #682: `durable: false` skips the fsync (the rename stays atomic, so a reader
 * only sees a whole file, but a crash or power cut can lose the last write).
 * Only for files whose loss costs nothing: status.json (rewritten by the heartbeat),
 * new-note.request (read and removed at once) and the update-check caches (re-fetched).
 * Note data and every sync record keep the fsync: a save is on disk before it counts.
 * proof: test/core/secure-fs-symlink.test.ts
 * proof: test/core/fsync-scope.test.ts
 */
export function secureWriteFileSync(path: string, data: string, opts: { durable?: boolean } = {}): void {
  const tmpPath = path + '.tmp';
  try {
    unlinkSync(tmpPath);
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code !== 'ENOENT') throw folderCode(e, tmpPath);
  }
  const flags =
    constants.O_WRONLY | CREAT | EXCL | NOFOLLOW;
  const fd = openSync(tmpPath, flags, 0o600);
  try {
    writeFileSync(fd, data);
    if (opts.durable !== false) fsyncSync(fd);
  } catch (e) {
    closeSync(fd);
    try {
      unlinkSync(tmpPath);
    } catch {
      // already gone
    }
    throw e;
  }
  closeSync(fd);
  try {
    renameSync(tmpPath, path);
  } catch (e) {
    try {
      unlinkSync(tmpPath);
    } catch {
      // already gone
    }
    throw e;
  }
}

/**
 * Create `path` exclusively (O_CREAT|O_EXCL|O_NOFOLLOW) and write `data`:
 * it throws EEXIST when anything, a file or a symlink, dangling or not, is
 * already there, and never writes through a link. Mode 0o600 unless a mode
 * is given (a user-facing export asks for 0o666, which the umask narrows).
 * The whole text is written (a short write is continued) or the call throws
 * and removes the file it created, so no partly written file is left.
 * The instance lock and the note export use it.
 * proof: test/core/secure-fs-helpers.test.ts
 * proof: test/core/secure-fs-short-write.test.ts
 */
/** #634 rev2: who a file is: device, inode and change time (ns), so a reused inode number does not match. */
export const fileId = (st: { dev: bigint; ino: bigint; ctimeNs: bigint }): string => `${st.dev}:${st.ino}:${st.ctimeNs}`;

/** #388: true when `st` has the same device and inode as a `fileId` string (ignores post-create ctimeNs changes). */
export const sameDevIno = (id: string, st: { dev: bigint; ino: bigint }): boolean =>
  id.startsWith(`${st.dev}:${st.ino}:`);

export function secureExclusiveCreate(path: string, data: string, mode: number = 0o600): string {
  const buf = Buffer.from(data, 'utf8');
  const fd = openSync(path, constants.O_WRONLY | CREAT | EXCL | NOFOLLOW, mode);
  let complete = false;
  try {
    let off = 0;
    while (off < buf.length) {
      const n = writeSync(fd, buf, off, buf.length - off);
      if (!(n > 0)) {
        throw new Error(`short write: ${off} of ${buf.length} bytes written`);
      }
      off += n;
    }
    complete = true;
    return fileId(fstatSync(fd, { bigint: true })); // #634 rev2: taken from the descriptor, so it names the file this call made
  } finally {
    try {
      // #634: while fd is open its inode is not reused, so a path that names another inode is another start's file
      if (!complete && sameInode(fd, lstatSync(path))) secureUnlink(path);
    } catch {
      // already gone
    } finally {
      closeSync(fd);
    }
  }
}

function sameInode(fd: number, st: { dev: number; ino: number }): boolean {
  const own = fstatSync(fd);
  return own.dev === st.dev && own.ino === st.ino;
}

/**
 * Open `path` read-only without following a symlink (ELOOP for a link) and
 * return the descriptor; the caller reads and closes it. `nonBlock` keeps a
 * named pipe from hanging the open. There is no write-mode variant.
 * proof: test/core/secure-fs-helpers.test.ts
 */
export function secureOpenForRead(path: string, opts: { nonBlock?: boolean } = {}): number {
  return openSync(
    path,
    constants.O_RDONLY | NOFOLLOW | (opts.nonBlock === true ? NONBLOCK : 0)
  );
}

/**
 * #676 / #388: the text of `path` when it is a regular file; '' when nothing is there or it is unreadable; null when
 * something else is there (a link, a FIFO, a device, a socket, a folder). One descriptor does it all: the open
 * refuses a symlink and does not wait on a named pipe (nonBlock), fstat of that descriptor must say regular
 * file, and the read uses that same descriptor, so no second lookup of the path can be swapped. When `maxBytes`
 * is given, reads at most `maxBytes` bytes via `readSync` on that descriptor so an oversized file is capped.
 * It returns at once.
 * proof: test/core/instance-lock-nonregular.test.ts
 * proof: test/core/instance-lock-portable.test.ts
 */
export function readRegularText(path: string, maxBytes?: number): string | null {
  let fd: number | undefined;
  try {
    fd = secureOpenForRead(path, { nonBlock: true });
    if (!fstatSync(fd).isFile()) return null;
    if (maxBytes === undefined) return readFileSync(fd, 'utf8');
    if (!Number.isFinite(maxBytes) || maxBytes <= 0) return '';
    const cap = Math.floor(maxBytes);
    if (cap <= 0) return '';
    const buf = Buffer.alloc(cap);
    let off = 0;
    while (off < cap) {
      const n = readSync(fd, buf, off, cap - off, off);
      if (n <= 0) break;
      off += n;
    }
    return buf.toString('utf8', 0, off);
  } catch (e) {
    const code = (e as { code?: string }).code;
    return code === 'ELOOP' || code === 'ENXIO' ? null : '';
  } finally {
    if (fd !== undefined) {
      try {
        closeSync(fd);
      } catch {
        // close error (e.g. EIO/ESTALE) ignored on read-only fd
      }
    }
  }
}

/**
 * Rename `from` to `to` (an existing `to` is replaced; a symlink at `to` is
 * replaced, never followed). The one place a plain rename lives.
 * proof: test/core/secure-rename.test.ts
 */
export function secureRename(from: string, to: string): void {
  renameSync(from, to);
}

/**
 * Atomically create a hard link `to` pointing to `from`. POSIX `link(2)` fails
 * with EEXIST when anything (file, symlink, dangling symlink, FIFO, folder) sits
 * at `to` and never follows a symlink at `to` (#388).
 * proof: test/core/instance-lock-portable.test.ts
 */
export function secureLink(from: string, to: string): void {
  linkSync(from, to);
}

/**
 * Refresh `path`'s timestamps only while it is a regular file matching `expectedId`
 * (same device and inode). Opens with O_RDONLY|O_NOFOLLOW|O_NONBLOCK so a
 * symlink or FIFO is never followed or waited on, verifies fstat on that descriptor,
 * and updates timestamps via futimesSync on the same descriptor (#388).
 * proof: test/core/instance-lock-portable.test.ts
 */
export function secureTouchIfId(path: string, expectedId: string): string | null {
  let fd: number | undefined;
  try {
    fd = secureOpenForRead(path, { nonBlock: true });
    const st = fstatSync(fd, { bigint: true });
    if (!st.isFile() || !sameDevIno(expectedId, st)) return null;
    const now = new Date();
    futimesSync(fd, now, now);
    return fileId(fstatSync(fd, { bigint: true }));
  } catch {
    return null;
  } finally {
    if (fd !== undefined) {
      try {
        closeSync(fd);
      } catch {
        // close error (e.g. EIO/ESTALE) ignored so heartbeat stays exception-safe
      }
    }
  }
}

/**
 * Create a new, uniquely named folder from `prefix` (mkdtemp) with mode 0o700.
 * A symlink as the folder that will hold the new one is refused (throws), however
 * the prefix spells it (trailing separators, `.` components): the new folder would
 * otherwise be created under the link's target. Returns the folder's path.
 * proof: test/core/secure-mkdtemp.test.ts
 */
export function secureMkdtemp(prefix: string): string {
  // The holding folder (the 'x' makes a trailing '/' count), trailing '/' and '.' components dropped (`link/.` lstats as a plain folder).
  const parent = dirname(`${prefix}x`).replace(/(\/\.?)+$/, '');
  if (isSymlinkFolder(parent)) {
    throw new Error(`symlink: ${parent}`);
  }
  return mkdtempSync(prefix);
}

/**
 * Remove one file or symlink (a link is removed, never followed). Throws as
 * unlinkSync does (ENOENT for a missing path, EISDIR or EPERM for a folder);
 * except that (#871) a folder's EPERM, which macOS gives, is thrown as EISDIR:
 * a folder is EISDIR on every platform and any other EPERM stays EPERM.
 * Callers decide which codes they ignore. The one place a plain unlink lives.
 * proof: test/structure/fs-delete-ban.test.ts
 * proof: test/core/unlink-folder-eperm.test.ts
 */
export function secureUnlink(path: string): void {
  try {
    unlinkSync(path);
  } catch (e) {
    throw folderCode(e, path);
  }
}

/** #871: the error of a failed unlink of `path`, with code EISDIR when it is EPERM and `path` is a folder (not a link). */
function folderCode(e: unknown, path: string): unknown {
  const err = e as NodeJS.ErrnoException;
  try {
    if (err.code === 'EPERM' && lstatSync(path).isDirectory()) err.code = 'EISDIR';
  } catch {
    // lstat failed: keep the error as it is
  }
  return e;
}

/**
 * Remove an empty folder (a symlink is refused, never followed). The one place
 * a plain rmdir lives.
 * proof: test/structure/fs-delete-ban.test.ts
 */
export function secureRmdir(path: string): void {
  rmdirSync(path);
}

/**
 * Remove a file or a whole folder tree, ignoring a missing path. A symlink at
 * `path` or inside the tree is removed as a link: its target is untouched.
 * The one place a recursive remove lives.
 * proof: test/structure/fs-delete-ban.test.ts
 */
export function secureRemoveTree(path: string): void {
  rmSync(path, { recursive: true, force: true });
}
