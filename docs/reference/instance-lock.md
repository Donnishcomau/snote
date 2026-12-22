# Portable Data-Folder Instance Lock (#388)

## Problem

Two `snote` processes sharing one account data folder overwrite `state.json` and `ghosts-*.json` from their own in-memory state, so a second writer can resurrect deleted notes or lose edits.

Previously, `src/core/instance-lock.ts` combined a per-folder `instance.lock` PID file with a kernel `flock(1)` gate (`/usr/bin/flock` on Linux, Homebrew's `flock` formula on macOS). That depended on an external binary absent from macOS by default and unreliable or refused on NFS mounts, and left a stale-takeover race when `flock(1)` was unavailable.

## Design

`acquireInstanceLock(dir, opts?)` in `src/core/instance-lock.ts` uses a synchronous, zero-external-binary portable lock built on POSIX filesystem primitives in `src/core/secure-fs.ts`:

1. **Atomic exclusive claim (`O_CREAT | O_EXCL | O_NOFOLLOW` + atomic `link(2)`):**
   - Each acquire writes `String(process.pid)` to a unique mode-`0600` temp file `.instance.lock.<pid>.<random>` via `secureExclusiveCreate` (`O_WRONLY | O_CREAT | O_EXCL | O_NOFOLLOW`), so a symlink planted at the temp path is refused with `EEXIST` and the full PID is written before the lock becomes visible.
   - `secureLink` (`link(2)`) atomically links the temp file to `<dir>/instance.lock`. POSIX `link(2)` is atomic across local filesystems and NFS, fails with `EEXIST` if any entry (regular file, symlink, dangling symlink, FIFO, or directory) already exists at `instance.lock`, and never follows a symlink at the destination.
   - If the underlying filesystem does not support hard links (`EPERM`, `ENOTSUP`, `EOPNOTSUPP`, `EXDEV`, `ENOSYS`), the claim removes the temp file and falls back to `secureExclusiveCreate(lockPath, String(process.pid))` (`O_CREAT | O_EXCL | O_NOFOLLOW`, `0600`).
   - After unlinking the temp file, `lstatSync` verifies the `(dev, ino)` identity and records the post-unlink `fileId` (`dev:ino:ctimeNs`).

2. **Periodic heartbeat without TOCTOU (`secureTouchIfId`):**
   - While held, an `unref()`'d interval (`HEARTBEAT_INTERVAL_MS = 10_000`) refreshes `instance.lock`'s timestamps through `secureTouchIfId(lockPath, lockId)`.
   - `secureTouchIfId` opens `lockPath` with `O_RDONLY | O_NOFOLLOW | O_NONBLOCK`, verifies `fstatSync(fd).isFile()` and `sameDevIno(expectedId, st)` on that descriptor (so external metadata/ctime changes such as `chmod` or xattrs do not break heartbeat refresh), calls `futimesSync(fd, now, now)` on the same descriptor, and returns the updated `fileId` (reflecting the new `ctimeNs`). Symlinks and FIFOs are never followed or waited on, and a file replaced by another inode is never touched.

3. **Liveness, recycled-PID detection, and heartbeat expiry:**
   - Same-process re-entry is tracked in `heldByProcess` and always refused while held.
   - Lock text is read via `readRegularText` (`O_RDONLY | O_NOFOLLOW | O_NONBLOCK` + `fstatSync().isFile()`), so symlinks, FIFOs, and non-regular entries never block and are treated as stale.
   - Lock `mtime` is read via `lstatSync` (never following symlinks).
   - A lock is considered stale and reclaimable when:
     - its PID is dead (`process.kill(pid, 0)` throws `ESRCH`),
     - its PID was recycled by the OS (process start time via `/proc/<pid>/stat` on Linux or `/bin/ps -o lstart=` on macOS is more than `START_MARGIN_MS` = 2000 ms after `mtime`),
     - local PID start-time verification is unavailable (`startOf(pid) === null`, e.g., cross-host/foreign PID or unreadable start time) AND its heartbeat has expired (`Date.now() - mtime > HEARTBEAT_TTL_MS`, default 60,000 ms), or
     - it is an empty file older than 2000 ms (or a non-regular file).
   - When a local PID is alive and its start time is confirmed to pre-date the lock write, the lock is never stolen on heartbeat age alone (protecting live owners across laptop sleep/resume or `SIGSTOP` pauses). When `startOf(pid)` cannot be determined and the heartbeat is fresh, the lock fails closed and refuses with the manual-removal hint.

4. **Monotonic-generation stale-lock takeover (`instance.lock.sweep`, `instance.lock.sweep.<N>`) and identity-pinned cleanup:**
   - Stale takeover uses monotonic sweep generations (`instance.lock.sweep` for generation `0`, `instance.lock.sweep.<N>` for `N >= 1`, capped at `MAX_SWEEP_GEN = 1_000_000`) to eliminate the sweep-file ABA race without `flock(1)`.
   - Before claiming a sweep, a contender scans all sweep files in the folder and checks `sweepLive(path)` (live owner PID within `heartbeatTtlMs`, confirmed live local owner whose start time pre-dates the sweep write, or empty and young). If any existing sweep is live, the contender refuses immediately without unlinking anything.
   - Otherwise it computes `nextGen = maxGen + 1` (failing closed if `nextGen > MAX_SWEEP_GEN`) and claims `nextGen` exclusively via `secureExclusiveCreate` containing `String(process.pid)`. On `EEXIST`, losers refuse immediately without unlinking any sweep file.
   - Inside `try { ... } finally { rmMine(mySweepPath, sweepId); }`, the winner re-scans for any higher generation (`gen > nextGen`) or other live sweep, and re-verifies `live()` and `instance.lock`'s `lstat` `fileId` before unlinking older dead sweeps (`gen < nextGen`) and the stale `instance.lock` via `rmObserved`.
   - After winning `writeLock()`, post-win cleanup removes any old dead sweep markers and leftover `.instance.lock.*` temp files via `rmObserved`.
   - `release()` clears the heartbeat timer, removes the path from `heldByProcess`, and unlinks `instance.lock` only while `lstat` shows a regular file with the same `(dev, ino)` (`rmMine`), leaving foreign files, symlinks, and FIFOs untouched while surviving external `ctime` changes.

## Verification Scope

- **macOS (`0.2.16`):** Native proof on macOS with zero `/usr/bin/flock` or Homebrew `flock` dependency (`test/core/instance-lock-portable.test.ts`, `test/core/instance-lock-macos.test.ts`, `test/core/instance-lock-race.test.ts`, `test/core/instance-lock-own-files.test.ts`, `test/core/instance-lock-nonregular.test.ts`, `test/core/instance-lock-recycled.test.ts`).
- **NFS (`0.3.0` follow-up):** Atomic `link(2)` + mtime heartbeat expiry is designed for NFS; dedicated two-host/NFS mount proof is tracked as a `0.3.0` follow-up.
