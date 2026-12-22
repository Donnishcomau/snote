import { spawnSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { lstatSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import {
  fileId,
  readRegularText,
  sameDevIno,
  secureExclusiveCreate,
  secureLink,
  secureTouchIfId,
  secureUnlink,
} from './secure-fs';

/**
 * Per-directory single-instance lock.
 *
 * Two snote processes sharing one account dir last-write-wins the ghost and
 * state files (`FileGhostStore.persist` and `saveState` each overwrite the
 * whole file from their own memory), so a stale second process resurrects
 * deleted-forever notes. Upstream prevents that with Electron's
 * `app.requestSingleInstanceLock()`; this is the CLI equivalent: one
 * `<dir>/instance.lock` file holding the owning pid, created atomically with
 * `O_EXCL` (`fs.openSync(path, 'wx')`).
 *
 * A lock whose owning process no longer exists is reclaimed; a lock a live
 * process still holds makes `acquireInstanceLock` throw synchronously with a
 * message naming the pid. A live pid is not proof of an owner, though: when
 * the OS recycles a dead owner's number for an unrelated process, the
 * process start time gives it away (a process cannot have written the file
 * before it existed), so such a lock is reclaimed like a dead one.
 */

const LOCK_FILE = 'instance.lock';
const SWEEP_PREFIX = `${LOCK_FILE}.sweep`;
const SWEEP_GEN_RE = /^instance\.lock\.sweep\.([1-9]\d*)$/;
const MAX_SWEEP_GEN = 1_000_000;
const TEMP_PREFIX = '.instance.lock.';
const YOUNG_MS = 2000;
const LOCK_READ_MAX_BYTES = 256;
const MAX_TIMER_MS = 2_147_483_647;

function parseSweepGen(name: string): number | null {
  if (name === SWEEP_PREFIX) return 0;
  const m = SWEEP_GEN_RE.exec(name);
  if (!m) return null;
  const n = Number(m[1]);
  return Number.isSafeInteger(n) ? n : MAX_SWEEP_GEN + 1;
}

/** #388: portable heartbeat interval and stale-heartbeat expiry (ms). */
export const HEARTBEAT_INTERVAL_MS = 10_000;
export const HEARTBEAT_TTL_MS = 60_000;

const positiveFiniteOr = (value: number | undefined, fallback: number): number =>
  typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : fallback;

/** Optional timing/probe overrides for acquireInstanceLock (used by tests). */
export interface InstanceLockOptions {
  heartbeatIntervalMs?: number;
  heartbeatTtlMs?: number;
  pidStartTime?: (pid: number) => number | null;
}

/** #385: why a start runs without the kernel lock, and the notice line for each (kept for callers; #388 never degrades). */
export type Unlocked = 'missing' | 'refused' | 'timeout';
export const UNLOCKED_NOTICE: Record<Unlocked, string> = {
  missing: 'No kernel lock (flock not installed): two copies started at once may both run.',
  refused: 'No kernel lock (folder may refuse it): two copies started at once may both run.',
  timeout: 'No kernel lock (flock timed out): two copies started at once may both run.',
};

/**
 * Locks this process acquired and never released, keyed by resolved lock
 * file path. The pid file answers "is the owner alive", which a recycled pid
 * can lie about; this registry is what makes the check exact: our own
 * unreleased lock keeps refusing while we live — it is a second snote on the
 * same dir inside this process, and the second writer is exactly the bug —
 * and once the process dies every path in the set goes with it, so a crash
 * or kill -9 leaves nothing but the stale file, which the pid probe reclaims.
 */
const heldByProcess = new Set<string>();

/** True when `pid` names a live process we may signal. */
function isPidAlive(pid: number): boolean {
  if (!Number.isInteger(pid) || pid <= 0) {
    return false;
  }
  try {
    // Signal 0 performs the error checks without sending anything:
    // throws ESRCH for a dead pid, succeeds for a live one.
    process.kill(pid, 0);
    return true;
  } catch (err) {
    // EPERM: a live process we simply may not signal.
    return (err as { code?: string }).code === 'EPERM';
  }
}

/**
 * A live pid whose process started more than this many milliseconds after
 * the lock file's last write cannot have written that file: the OS recycled
 * the dead owner's pid, so the lock is stale and gets reclaimed.
 */
const START_MARGIN_MS = 2000;

/** Cached boot time in epoch milliseconds, or null when /proc says nothing. */
let bootTimeMs: number | null | undefined;

function systemBootTimeMs(): number | null {
  if (bootTimeMs === undefined) {
    bootTimeMs = readBootTimeMs();
  }
  return bootTimeMs;
}

function readBootTimeMs(): number | null {
  try {
    for (const line of readFileSync('/proc/stat', 'utf8').split('\n')) {
      if (line.startsWith('btime ')) {
        const seconds = Number.parseInt(line.slice('btime '.length).trim(), 10);
        return Number.isFinite(seconds) ? seconds * 1000 : null;
      }
    }
    return null;
  } catch {
    return null; // no /proc: the start-time rule must not answer at all
  }
}

/**
 * When the process `pid` started, in epoch milliseconds, or null when that
 * cannot be read (no /proc, EACCES, parse failure). Linux: field 22 of
 * `/proc/<pid>/stat` counts clock ticks since boot; fields are counted from
 * after the `)` that closes the command name, which may itself hold spaces.
 * Darwin: /bin/ps -o lstart= for a foreign pid, LC_ALL=C and TZ=UTC, then Date.UTC
 * of the five fields of one strict form. Any other answer is null and the lock stays.
 */
function processStartMs(pid: number): number | null {
  if (process.platform === 'darwin') {
    return darwinStartMs(pid);
  }
  try {
    const stat = readFileSync(`/proc/${pid}/stat`, 'utf8');
    const close = stat.lastIndexOf(')');
    const fields = stat.slice(close + 1).trim().split(/\s+/);
    const ticks = Number.parseInt(fields[19] ?? '', 10); // field 22 overall
    if (!Number.isFinite(ticks)) {
      return null;
    }
    const boot = systemBootTimeMs();
    if (boot === null) {
      return null;
    }
    // CLK_TCK is 100 on every Linux target here (verified with getconf);
    // the POSIX default keeps the math honest without an untyped syscall.
    return boot + (ticks / 100) * 1000;
  } catch {
    return null;
  }
}

/** BSD `lstart` under LC_ALL=C and TZ=UTC. A single-digit day is space-padded. Anything else is null. */
const LSTART_RE = /^(Mon|Tue|Wed|Thu|Fri|Sat|Sun) (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) +([0-9]{1,2}) ([0-9]{2}):([0-9]{2}):([0-9]{2}) ([0-9]{4})$/;
const LSTART_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function parseLstart(text: string): number | null {
  const m = LSTART_RE.exec(text.trim());
  if (!m) {
    return null;
  }
  const month = LSTART_MONTHS.indexOf(m[2] ?? '');
  const day = Number(m[3]);
  const hour = Number(m[4]);
  const minute = Number(m[5]);
  const second = Number(m[6]);
  const year = Number(m[7]);
  if (month < 0 || day < 1 || hour > 23 || minute > 59 || second > 59) {
    return null;
  }
  // The second is epoch ms at that second, truncated down (no Date.parse on the line).
  const started = Date.UTC(year, month, day, hour, minute, second);
  const back = new Date(started);
  if (back.getUTCFullYear() !== year || back.getUTCMonth() !== month || back.getUTCDate() !== day) {
    return null;
  }
  return started;
}

/** #953: on darwin, this process's own pid answers the time the process began, with no ps. A bad pid or an odd line is null and does not run ps. */
function darwinStartMs(n: number): number | null {
  if (!Number.isSafeInteger(n) || n <= 0) {
    return null;
  }
  if (n === process.pid) {
    return Date.now() - process.uptime() * 1000;
  }
  try {
    const r = spawnSync('/bin/ps', ['-o', 'lstart=', '-p', String(n)], { encoding: 'utf8', env: { LC_ALL: 'C', TZ: 'UTC' }, timeout: 1000, killSignal: 'SIGKILL', maxBuffer: 1048576, shell: false });
    if (r.status !== 0 || typeof r.stdout !== 'string') {
      return null;
    }
    return parseLstart(r.stdout);
  } catch {
    return null;
  }
}

/**
 * True when the lock file cannot have been written by its still-alive pid
 * owner: that process started clearly after the last write, so the OS gave
 * a dead owner's pid to an unrelated process. Unknown start times and mtimes
 * keep the caller's answer (alive).
 */
function startedAfterLockWrite(
  pid: number,
  lockMtimeMs: number | null,
  readStart: (n: number) => number | null = processStartMs,
): boolean {
  if (lockMtimeMs === null) {
    return false;
  }
  const started = readStart(pid);
  return started !== null && started - lockMtimeMs > START_MARGIN_MS;
}

/** #388: true when a lock file's heartbeat mtime is older than `ttlMs` (fails closed on missing/non-finite mtime, non-positive/non-finite ttlMs, or backward clock skew). */
export function isHeartbeatExpired(mtimeMs: number | null, ttlMs: number): boolean {
  return mtimeMs !== null && Number.isFinite(mtimeMs) && Number.isFinite(ttlMs) && ttlMs > 0 && Date.now() - mtimeMs > ttlMs;
}

/** Regular-file mtime via lstat (no link following; proof: test/core/instance-lock-portable.test.ts). */
function lockMtimeMs(lockPath: string): number | null {
  try {
    const st = lstatSync(lockPath, { throwIfNoEntry: false });
    return st?.isFile() ? st.mtimeMs : null;
  } catch {
    return null;
  }
}

/** Entry mtime via lstat for age checks on sweep/temp entries (no link following; proof: test/core/instance-lock-portable.test.ts). */
function entryMtimeMs(path: string): number | null {
  try {
    return lstatSync(path, { throwIfNoEntry: false })?.mtimeMs ?? null;
  } catch {
    return null;
  }
}

/** Entry identity via lstat, or '' if missing or unreadable. */
function lstatFileId(path: string): string {
  try {
    const st = lstatSync(path, { bigint: true, throwIfNoEntry: false });
    return st ? fileId(st) : '';
  } catch {
    return '';
  }
}

// #676 / #388: a FIFO, link or device at the lock path is not a pid file (it reads as text no pid matches, so the lock is
// stale and gets replaced, as a link already was); the read returns at once and is bounded to LOCK_READ_MAX_BYTES.
// proof: test/core/instance-lock-nonregular.test.ts
// proof: test/core/instance-lock-portable.test.ts
function readLockPid(lockPath: string): string {
  return (readRegularText(lockPath, LOCK_READ_MAX_BYTES) ?? 'not a regular file').trim();
}

/**
 * Claim `<dir>/instance.lock` for this process using a portable, zero-flock
 * atomic-link lock with a periodic heartbeat (#388).
 *
 * @returns `release()`, which stops the heartbeat and removes the lock file.
 * Synchronous, and safe to call twice.
 * @throws Error naming the owning pid when a live process still holds it.
 */
export function acquireInstanceLock(
  dir: string,
  opts?: InstanceLockOptions,
): { release: () => void; unlocked?: Unlocked } {
  const lockPath = join(dir, LOCK_FILE);
  const sweep = `${lockPath}.sweep`;
  const heartbeatIntervalMs = Math.min(
    positiveFiniteOr(opts?.heartbeatIntervalMs, HEARTBEAT_INTERVAL_MS),
    MAX_TIMER_MS,
  );
  const heartbeatTtlMs = positiveFiniteOr(opts?.heartbeatTtlMs, HEARTBEAT_TTL_MS);

  const rm = (path: string): void => {
    try {
      secureUnlink(path);
    } catch {
      // already gone
    }
  };

  // #388: create a unique mode-0600 temp file with O_CREAT|O_EXCL|O_NOFOLLOW holding our full pid,
  // then atomically link(2) it to instance.lock (POSIX & NFS-safe, never follows symlinks at lockPath).
  // Falls back to direct O_CREAT|O_EXCL|O_NOFOLLOW only when the filesystem does not support hard links.
  // proof: test/core/instance-lock-portable.test.ts
  const writeLock = (): string => {
    const tmpPath = join(dir, `${TEMP_PREFIX}${process.pid}.${randomBytes(6).toString('hex')}`);
    const tmpId = secureExclusiveCreate(tmpPath, String(process.pid));
    try {
      secureLink(tmpPath, lockPath);
    } catch (err) {
      const code = (err as { code?: string }).code;
      if (code === 'EPERM' || code === 'ENOTSUP' || code === 'EOPNOTSUPP' || code === 'EXDEV' || code === 'ENOSYS') {
        rm(tmpPath);
        return secureExclusiveCreate(lockPath, String(process.pid));
      }
      throw err;
    } finally {
      rm(tmpPath);
    }
    const st = lstatSync(lockPath, { bigint: true, throwIfNoEntry: false });
    if (!st?.isFile() || !sameDevIno(tmpId, st)) {
      throw Object.assign(new Error(`EEXIST: lock replaced during link '${lockPath}'`), { code: 'EEXIST' });
    }
    return fileId(st);
  };

  const readStart = opts?.pidStartTime ?? processStartMs;
  // One start read per pid for this call. A later acquire reads again. 0 means empty: startOf is only asked for a pid above 0.
  let memoPid = 0;
  let memoStart: number | null = null;
  const startOf = (p: number): number | null => {
    if (memoPid === p) {
      return memoStart;
    }
    const v = readStart(p);
    memoPid = p;
    memoStart = v;
    return v;
  };
  const young = (path: string): boolean => Math.abs(Date.now() - (entryMtimeMs(path) ?? Date.now())) < YOUNG_MS;
  const live = (): string => {
    const owner = readLockPid(lockPath);
    const pid = Number.parseInt(owner, 10);
    const mtime = lockMtimeMs(lockPath);
    return heldByProcess.has(lockPath)
      ? String(process.pid)
      : isPidAlive(pid) && !startedAfterLockWrite(pid, mtime, startOf) && !(isHeartbeatExpired(mtime, heartbeatTtlMs) && startOf(pid) === null)
        ? String(pid)
        : !owner && young(lockPath)
          ? '?'
          : '';
  };
  const sweepPathFor = (gen: number): string => (gen === 0 ? sweep : `${sweep}.${gen}`);
  const sweepLive = (path: string): boolean => {
    const owner = readLockPid(path);
    const pid = Number.parseInt(owner, 10);
    const mtime = lockMtimeMs(path);
    if (isPidAlive(pid)) {
      if (!isHeartbeatExpired(mtime, heartbeatTtlMs)) {
        return true;
      }
      if (startOf(pid) !== null && !startedAfterLockWrite(pid, mtime, startOf)) {
        return true;
      }
    }
    return !owner && young(path);
  };
  const scanSweeps = (): { path: string; gen: number; id: string }[] => {
    const entries: { path: string; gen: number; id: string }[] = [];
    for (const name of readdirSync(dir)) {
      const gen = parseSweepGen(name);
      if (gen === null) continue;
      const path = join(dir, name);
      entries.push({ path, gen, id: lstatFileId(path) });
    }
    return entries;
  };

  // #634 rev2: the lock and the marker this start made, by the identity their create returned; the path is lstat-ed,
  // not opened: a same-pid file of another start, a symlink or a FIFO there stays, and release does not wait on it
  // proof: test/core/instance-lock-own-files.test.ts
  let lockId = '';
  let sweepId = '';
  // rev3: any lstat error (EACCES, EIO, ENOTDIR) keeps the file and is not thrown on;
  // ENOENT stays the plain "already gone"
  const rmMine = (path: string, id: string): void => {
    let st;
    try {
      st = lstatSync(path, { bigint: true, throwIfNoEntry: false });
    } catch {
      st = undefined; // rev3: an lstat error removes nothing
    }
    if (st?.isFile() && sameDevIno(id, st)) rm(path);
  };
  // #388: remove a stale lock, sweep or temp entry only while its lstat identity matches what we observed (closes R2).
  const rmObserved = (path: string, id: string): void => {
    if (!id) return;
    let st;
    try {
      st = lstatSync(path, { bigint: true, throwIfNoEntry: false });
    } catch {
      st = undefined;
    }
    if (st && id === fileId(st)) rm(path);
  };
  const refuse = (pid: string): never => {
    const n = Number(pid);
    const clause = Number.isSafeInteger(n) && n > 0 && n !== process.pid && startOf(n) === null ? `. If that process is not snote, remove ${lockPath}` : '';
    throw new Error(`another snote is already using ${dir}${pid ? ` (pid ${pid})` : ''} — it holds the instance lock${clause}`);
  };

  for (let attempt = 0; ; attempt++) {
    try {
      lockId = writeLock();
      break;
    } catch (err) {
      if ((err as { code?: string }).code !== 'EEXIST') {
        throw err;
      }
      if (live() || attempt > 1) {
        refuse(live());
      }
      // stale: monotonic sweep generations (gen 0 = instance.lock.sweep, gen N = instance.lock.sweep.N);
      // a stale sweep is only unlinked by the sole live holder of a strictly higher generation.
      const observedLockId = lstatFileId(lockPath);
      const seenSweeps = scanSweeps();
      let maxGen = -1;
      for (const s of seenSweeps) {
        if (sweepLive(s.path)) {
          refuse('');
        }
        if (s.gen > maxGen) maxGen = s.gen;
      }
      const nextGen = maxGen + 1;
      if (nextGen > MAX_SWEEP_GEN) {
        refuse('');
      }
      const mySweepPath = sweepPathFor(nextGen);
      try {
        sweepId = secureExclusiveCreate(mySweepPath, String(process.pid));
      } catch {
        refuse('');
      }
      try {
        const afterSweeps = scanSweeps();
        for (const s of afterSweeps) {
          if (s.gen > nextGen || (s.gen < nextGen && sweepLive(s.path))) {
            refuse('');
          }
        }
        const currentLive = live();
        if (currentLive) {
          refuse(currentLive);
        }
        if (!observedLockId || lstatFileId(lockPath) !== observedLockId) {
          refuse(live());
        }
        for (const s of afterSweeps) {
          if (s.gen < nextGen) {
            rmObserved(s.path, s.id);
          }
        }
        rmObserved(lockPath, observedLockId);
      } finally {
        rmMine(mySweepPath, sweepId);
      }
    }
  }
  try {
    for (const name of readdirSync(dir)) {
      if (name.startsWith(TEMP_PREFIX)) {
        const p = join(dir, name);
        const id = lstatFileId(p);
        if (id && !young(p)) rmObserved(p, id);
      } else if (parseSweepGen(name) !== null) {
        const p = join(dir, name);
        const id = lstatFileId(p);
        if (id && !young(p) && !sweepLive(p)) rmObserved(p, id);
      }
    }
  } catch {
    // dir unreadable or gone
  }

  heldByProcess.add(lockPath);
  const heartbeat = setInterval(() => {
    try {
      const nextId = secureTouchIfId(lockPath, lockId);
      if (nextId !== null) lockId = nextId;
    } catch {
      // ignore transient FS errors (e.g. EIO/ESTALE) in the heartbeat timer
    }
  }, heartbeatIntervalMs);
  heartbeat.unref();

  let released = false;
  return {
    unlocked: undefined,
    release: () => {
      if (released) {
        return;
      }
      released = true;
      clearInterval(heartbeat);
      heldByProcess.delete(lockPath);
      rmMine(lockPath, lockId); // already gone (e.g. a logout wiped the dir) is fine; another start's lock stays (#634)
    },
  };
}
