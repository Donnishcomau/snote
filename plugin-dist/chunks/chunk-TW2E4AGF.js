#!/usr/bin/env node
import { createRequire as __cr } from 'node:module';
const require = __cr(import.meta.url);

// src/core/secure-fs.ts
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
  writeSync
} from "node:fs";
import { dirname } from "node:path";
var openFlag = (n) => {
  if (!(n > 0)) throw new Error("snote cannot start: this runtime lacks O_NOFOLLOW, O_EXCL, O_DIRECTORY, O_CREAT or O_NONBLOCK.");
  return n;
};
var [NOFOLLOW, EXCL, DIRECTORY, CREAT, NONBLOCK] = [constants.O_NOFOLLOW, constants.O_EXCL, constants.O_DIRECTORY, constants.O_CREAT, constants.O_NONBLOCK].map(openFlag);
function isSymlinkFolder(dir) {
  try {
    return lstatSync(dir).isSymbolicLink();
  } catch {
    return false;
  }
}
function ensureDir(dir, mode) {
  if (isSymlinkFolder(dir)) {
    throw new Error(`symlink: ${dir}`);
  }
  mkdirSync(dir, { recursive: true, mode });
}
function secureMkdir(dir) {
  ensureDir(dir, 448);
  const fd = openSync(dir, DIRECTORY | NOFOLLOW);
  try {
    fchmodSync(fd, 448);
  } finally {
    closeSync(fd);
  }
}
function secureWriteFileSync(path, data, opts = {}) {
  const tmpPath = path + ".tmp";
  try {
    unlinkSync(tmpPath);
  } catch (e) {
    if (e.code !== "ENOENT") throw folderCode(e, tmpPath);
  }
  const flags = constants.O_WRONLY | CREAT | EXCL | NOFOLLOW;
  const fd = openSync(tmpPath, flags, 384);
  try {
    writeFileSync(fd, data);
    if (opts.durable !== false) fsyncSync(fd);
  } catch (e) {
    closeSync(fd);
    try {
      unlinkSync(tmpPath);
    } catch {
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
    }
    throw e;
  }
}
var fileId = (st) => `${st.dev}:${st.ino}:${st.ctimeNs}`;
var sameDevIno = (id, st) => id.startsWith(`${st.dev}:${st.ino}:`);
function secureExclusiveCreate(path, data, mode = 384) {
  const buf = Buffer.from(data, "utf8");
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
    return fileId(fstatSync(fd, { bigint: true }));
  } finally {
    try {
      if (!complete && sameInode(fd, lstatSync(path))) secureUnlink(path);
    } catch {
    } finally {
      closeSync(fd);
    }
  }
}
function sameInode(fd, st) {
  const own = fstatSync(fd);
  return own.dev === st.dev && own.ino === st.ino;
}
function secureOpenForRead(path, opts = {}) {
  return openSync(
    path,
    constants.O_RDONLY | NOFOLLOW | (opts.nonBlock === true ? NONBLOCK : 0)
  );
}
function readRegularText(path, maxBytes) {
  let fd;
  try {
    fd = secureOpenForRead(path, { nonBlock: true });
    if (!fstatSync(fd).isFile()) return null;
    if (maxBytes === void 0) return readFileSync(fd, "utf8");
    if (!Number.isFinite(maxBytes) || maxBytes <= 0) return "";
    const cap = Math.floor(maxBytes);
    if (cap <= 0) return "";
    const buf = Buffer.alloc(cap);
    let off = 0;
    while (off < cap) {
      const n = readSync(fd, buf, off, cap - off, off);
      if (n <= 0) break;
      off += n;
    }
    return buf.toString("utf8", 0, off);
  } catch (e) {
    const code = e.code;
    return code === "ELOOP" || code === "ENXIO" ? null : "";
  } finally {
    if (fd !== void 0) {
      try {
        closeSync(fd);
      } catch {
      }
    }
  }
}
function secureRename(from, to) {
  renameSync(from, to);
}
function secureLink(from, to) {
  linkSync(from, to);
}
function secureTouchIfId(path, expectedId) {
  let fd;
  try {
    fd = secureOpenForRead(path, { nonBlock: true });
    const st = fstatSync(fd, { bigint: true });
    if (!st.isFile() || !sameDevIno(expectedId, st)) return null;
    const now = /* @__PURE__ */ new Date();
    futimesSync(fd, now, now);
    return fileId(fstatSync(fd, { bigint: true }));
  } catch {
    return null;
  } finally {
    if (fd !== void 0) {
      try {
        closeSync(fd);
      } catch {
      }
    }
  }
}
function secureMkdtemp(prefix) {
  const parent = dirname(`${prefix}x`).replace(/(\/\.?)+$/, "");
  if (isSymlinkFolder(parent)) {
    throw new Error(`symlink: ${parent}`);
  }
  return mkdtempSync(prefix);
}
function secureUnlink(path) {
  try {
    unlinkSync(path);
  } catch (e) {
    throw folderCode(e, path);
  }
}
function folderCode(e, path) {
  const err = e;
  try {
    if (err.code === "EPERM" && lstatSync(path).isDirectory()) err.code = "EISDIR";
  } catch {
  }
  return e;
}
function secureRmdir(path) {
  rmdirSync(path);
}
function secureRemoveTree(path) {
  rmSync(path, { recursive: true, force: true });
}

export {
  isSymlinkFolder,
  ensureDir,
  secureMkdir,
  secureWriteFileSync,
  fileId,
  sameDevIno,
  secureExclusiveCreate,
  secureOpenForRead,
  readRegularText,
  secureRename,
  secureLink,
  secureTouchIfId,
  secureMkdtemp,
  secureUnlink,
  secureRmdir,
  secureRemoveTree
};
