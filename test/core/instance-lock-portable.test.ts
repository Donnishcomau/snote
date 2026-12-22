/**
 * #388: portable data-folder instance lock with zero /usr/bin/flock dependency.
 * Proves atomic exclusive create + atomic link(2), mode 0600, O_NOFOLLOW symlink
 * refusal on lock/temp/sweep paths, live heartbeat refresh via futimesSync,
 * stale-heartbeat and dead-PID reclamation, and multi-process exclusion on macOS.
 */
import { spawn, type ChildProcess } from 'node:child_process';
import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  acquireInstanceLock,
  HEARTBEAT_INTERVAL_MS,
  HEARTBEAT_TTL_MS,
  isHeartbeatExpired,
} from '../../src/core/instance-lock';
import {
  fileId,
  readRegularText,
  secureExclusiveCreate,
  secureLink,
  secureTouchIfId,
} from '../../src/core/secure-fs';

const ROOT = process.cwd();
const LOCK_TS = path.join(ROOT, 'src', 'core', 'instance-lock.ts');
const HELD = 'it holds the instance lock';

const dirs: string[] = [];
const releases: (() => void)[] = [];
const kids: ChildProcess[] = [];

const fresh = (): string => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'snote-portable-lock-'));
  dirs.push(d);
  return d;
};

const modeOf = (p: string): number => fs.lstatSync(p).mode & 0o777;

const spawnTsx = (code: string, env: NodeJS.ProcessEnv = process.env): ChildProcess => {
  const child = spawn(process.execPath, ['--import', 'tsx', '-e', code], {
    cwd: ROOT,
    env,
    stdio: ['pipe', 'pipe', 'inherit'],
  });
  kids.push(child);
  return child;
};

const firstLine = (child: ChildProcess, timeoutMs = 2_500): Promise<string> =>
  new Promise((resolve, reject) => {
    let buf = '';
    const timer = setTimeout(() => reject(new Error(`timed out waiting for child output (got: ${JSON.stringify(buf)})`)), timeoutMs);
    child.stdout?.on('data', (chunk: Buffer) => {
      buf += String(chunk);
      const nl = buf.indexOf('\n');
      if (nl >= 0) {
        clearTimeout(timer);
        resolve(buf.slice(0, nl));
      }
    });
    child.once('exit', () => {
      clearTimeout(timer);
      resolve(buf.trim());
    });
  });

const waitUntil = (pred: () => boolean, timeoutMs = 1_500, stepMs = 10): Promise<void> =>
  new Promise((resolve, reject) => {
    const deadline = Date.now() + timeoutMs;
    const poll = (): void => {
      if (pred()) {
        resolve();
        return;
      }
      if (Date.now() >= deadline) {
        reject(new Error(`timed out after ${timeoutMs} ms waiting for condition`));
        return;
      }
      setTimeout(poll, stepMs);
    };
    poll();
  });

afterEach(() => {
  for (const r of releases.splice(0)) r();
  for (const k of kids.splice(0)) {
    try {
      k.kill('SIGKILL');
    } catch {
      // already gone
    }
  }
  for (const d of dirs.splice(0)) fs.rmSync(d, { recursive: true, force: true });
});

describe('#388 portable zero-flock data-folder lock', () => {
  it('1: WHEN two concurrent processes acquire the same folder on macOS with empty PATH (no flock binary) THEN exactly one wins with a 0600 lock holding its pid, the second is refused with `it holds the instance lock`, and after the winner exits a new start acquires cleanly', async () => {
    const dir = fresh();
    const holdCode = `
      const { acquireInstanceLock } = await import(${JSON.stringify(LOCK_TS)});
      const l = acquireInstanceLock(${JSON.stringify(dir)});
      console.log('WON ' + process.pid + ' unlocked=' + String(l.unlocked));
      process.stdin.once('data', () => { l.release(); console.log('RELEASED'); process.exit(0); });
    `;
    const tryCode = `
      const { acquireInstanceLock } = await import(${JSON.stringify(LOCK_TS)});
      try {
        const l = acquireInstanceLock(${JSON.stringify(dir)});
        l.release();
        console.log('WON ' + process.pid);
      } catch (e) {
        console.log('REFUSED ' + e.message);
      }
      process.exit(0);
    `;
    const emptyPathEnv = { ...process.env, PATH: '' };
    const holder = spawnTsx(holdCode, emptyPathEnv);
    const holderLine = await firstLine(holder);
    expect(holderLine).toBe(`WON ${holder.pid} unlocked=undefined`);

    const lockPath = path.join(dir, 'instance.lock');
    expect(modeOf(lockPath)).toBe(0o600);
    expect(fs.readFileSync(lockPath, 'utf8')).toBe(String(holder.pid));
    expect(fs.readdirSync(dir)).toEqual(['instance.lock']);

    const contender = spawnTsx(tryCode, emptyPathEnv);
    const contenderLine = await firstLine(contender);
    expect(contenderLine).toContain('REFUSED ');
    expect(contenderLine).toContain(HELD);
    expect(contenderLine).toContain(`(pid ${holder.pid})`);
    expect(fs.readFileSync(lockPath, 'utf8')).toBe(String(holder.pid));

    const released = new Promise<void>((res) => holder.once('close', () => res()));
    holder.stdin?.write('quit\n');
    await released;
    expect(fs.readdirSync(dir)).toEqual([]);

    const after = acquireInstanceLock(dir);
    releases.push(after.release);
    expect(after.unlocked).toBeUndefined();
    expect(fs.readFileSync(lockPath, 'utf8')).toBe(String(process.pid));
    expect(modeOf(lockPath)).toBe(0o600);
  });

  it('2: WHEN a live child holds the lock with a fresh heartbeat THEN its mtime advances past an aged timestamp, a second process still cannot steal the lock, and clean release removes the lock even after heartbeat updates changed ctimeNs', async () => {
    const dir = fresh();
    const lockPath = path.join(dir, 'instance.lock');
    const holdCode = `
      const { acquireInstanceLock } = await import(${JSON.stringify(LOCK_TS)});
      const l = acquireInstanceLock(${JSON.stringify(dir)}, { heartbeatIntervalMs: 30, heartbeatTtlMs: 250 });
      console.log('HELD ' + process.pid);
      process.stdin.once('data', () => { l.release(); console.log('DONE'); process.exit(0); });
    `;
    const holder = spawnTsx(holdCode);
    expect(await firstLine(holder)).toBe(`HELD ${holder.pid}`);

    // Backdate mtime deterministically so the heartbeat tick's jump is observable without a fixed sleep.
    const aged = new Date(Date.now() - 2_000);
    fs.utimesSync(lockPath, aged, aged);
    const agedMtime = fs.lstatSync(lockPath).mtimeMs;
    await waitUntil(() => fs.lstatSync(lockPath).mtimeMs > agedMtime + 1_000, 1_500);
    expect(fs.lstatSync(lockPath).mtimeMs).toBeGreaterThan(agedMtime + 1_000);

    // Second acquire using the same TTL must still be refused because the lock is held by a live owner.
    expect(() => acquireInstanceLock(dir, { heartbeatTtlMs: 250 })).toThrow(HELD);
    expect(fs.readFileSync(lockPath, 'utf8')).toBe(String(holder.pid));

    // Releasing after heartbeat updates must still remove instance.lock.
    const done = new Promise<void>((res) => holder.once('close', () => res()));
    holder.stdin?.write('stop\n');
    await done;
    expect(fs.existsSync(lockPath)).toBe(false);
    expect(fs.readdirSync(dir)).toEqual([]);
  });

  it('3: WHEN a lock is held by a dead PID THEN it is reclaimed cleanly with mode 0600, AND WHEN a lock is held by a confirmed live local PID whose start time pre-dates the lock write (even if mtime is aged past heartbeatTtlMs, e.g. laptop sleep/resume) THEN acquireInstanceLock REFUSES to steal it', () => {
    // 3a: dead PID reclaimed immediately
    const deadDir = fresh();
    const deadLock = path.join(deadDir, 'instance.lock');
    fs.writeFileSync(deadLock, '999999999');
    const reclaimedDead = acquireInstanceLock(deadDir);
    releases.push(reclaimedDead.release);
    expect(reclaimedDead.unlocked).toBeUndefined();
    expect(fs.readFileSync(deadLock, 'utf8')).toBe(String(process.pid));
    expect(modeOf(deadLock)).toBe(0o600);

    // 3b: live local PID whose start time is known and within/before lock write, with mtime aged past heartbeatTtlMs
    // (simulates laptop sleep/resume or SIGSTOP pause where monotonic heartbeat lags wall clock): MUST REFUSE!
    const sleeper = spawn('/bin/sleep', ['30'], { stdio: 'ignore' });
    kids.push(sleeper);
    const sleeperPid = sleeper.pid as number;
    expect(sleeperPid).toBeGreaterThan(0);

    const sleepDir = fresh();
    const sleepLock = path.join(sleepDir, 'instance.lock');
    fs.writeFileSync(sleepLock, String(sleeperPid));
    const lagged = new Date(Date.now() - 500); // > 200 ms TTL, well within START_MARGIN_MS (2000 ms) of sleeper start
    fs.utimesSync(sleepLock, lagged, lagged);
    expect(() => acquireInstanceLock(sleepDir, { heartbeatTtlMs: 200 })).toThrow(HELD);
    expect(fs.readFileSync(sleepLock, 'utf8')).toBe(String(sleeperPid));

    // 3c: live local PID whose confirmed start time pre-dates an mtime aged past default HEARTBEAT_TTL_MS:
    // confirmed live local owner MUST NOT be stolen on heartbeat age alone (works even in short-lived containers).
    const defaultTtlDir = fresh();
    const defaultTtlLock = path.join(defaultTtlDir, 'instance.lock');
    fs.writeFileSync(defaultTtlLock, String(sleeperPid));
    const expired = new Date(Date.now() - HEARTBEAT_TTL_MS - 10_000);
    fs.utimesSync(defaultTtlLock, expired, expired);
    expect(() => acquireInstanceLock(defaultTtlDir, { pidStartTime: () => expired.getTime() - 10_000 })).toThrow(HELD);
    expect(fs.readFileSync(defaultTtlLock, 'utf8')).toBe(String(sleeperPid));
    expect(HEARTBEAT_INTERVAL_MS).toBeGreaterThan(0);
    expect(HEARTBEAT_TTL_MS).toBeGreaterThan(HEARTBEAT_INTERVAL_MS);
  });

  it('4: WHEN symlinks sit at the lock path, a temp path, the sweep path, or replace a held lock THEN O_NOFOLLOW and link(2) refuse to follow them, targets stay byte-identical and mode-identical, and the acquired lock is a regular 0600 file', () => {
    const root = fresh();
    const dir = path.join(root, 'data');
    fs.mkdirSync(dir);
    const victim = path.join(root, 'victim.txt');
    fs.writeFileSync(victim, 'DO-NOT-TOUCH');
    fs.chmodSync(victim, 0o644);
    const victimBeforeMtime = fs.lstatSync(victim).mtimeMs;

    // 4a: secureExclusiveCreate refuses symlink at temp path (O_CREAT|O_EXCL|O_NOFOLLOW)
    const tmpLink = path.join(dir, '.instance.lock.tmp-link');
    fs.symlinkSync(victim, tmpLink);
    expect(() => secureExclusiveCreate(tmpLink, '12345')).toThrow(/EEXIST/);
    expect(fs.readFileSync(victim, 'utf8')).toBe('DO-NOT-TOUCH');
    expect(modeOf(victim)).toBe(0o644);
    fs.unlinkSync(tmpLink);

    // 4b: secureLink refuses symlink and dangling symlink at destination
    const srcFile = path.join(dir, 'src-candidate');
    secureExclusiveCreate(srcFile, '12345');
    const dstLink = path.join(dir, 'dst-link');
    fs.symlinkSync(victim, dstLink);
    expect(() => secureLink(srcFile, dstLink)).toThrow(/EEXIST/);
    expect(fs.readFileSync(victim, 'utf8')).toBe('DO-NOT-TOUCH');
    const danglingTarget = path.join(root, 'never-created');
    const danglingLink = path.join(dir, 'dangling-link');
    fs.symlinkSync(danglingTarget, danglingLink);
    expect(() => secureLink(srcFile, danglingLink)).toThrow(/EEXIST/);
    expect(fs.existsSync(danglingTarget)).toBe(false);
    fs.unlinkSync(srcFile);
    fs.unlinkSync(dstLink);
    fs.unlinkSync(danglingLink);

    // 4c: symlink at instance.lock AND symlink at instance.lock.sweep -> replaced cleanly without touching victim
    const lockPath = path.join(dir, 'instance.lock');
    const sweepPath = path.join(dir, 'instance.lock.sweep');
    fs.symlinkSync(victim, lockPath);
    fs.symlinkSync(victim, sweepPath);
    // Monotonic sweep generation claims gen 1, cleans the gen 0 symlink, removes the lock symlink, and acquires on the first call
    const l = acquireInstanceLock(dir);
    releases.push(l.release);
    expect(fs.lstatSync(lockPath).isFile()).toBe(true);
    expect(modeOf(lockPath)).toBe(0o600);
    expect(fs.readFileSync(lockPath, 'utf8')).toBe(String(process.pid));
    expect(fs.readdirSync(dir)).toEqual(['instance.lock']);
    expect(fs.readFileSync(victim, 'utf8')).toBe('DO-NOT-TOUCH');
    expect(modeOf(victim)).toBe(0o644);

    // 4d: secureTouchIfId never touches a symlink or a foreign file
    const st = fs.lstatSync(lockPath, { bigint: true });
    const realId = fileId(st);
    const linkToVictim = path.join(dir, 'touch-link');
    fs.symlinkSync(victim, linkToVictim);
    expect(secureTouchIfId(linkToVictim, realId)).toBeNull();
    expect(fs.lstatSync(victim).mtimeMs).toBe(victimBeforeMtime);
    expect(secureTouchIfId(lockPath, '0:0:0')).toBeNull();
  });

  it('5: WHEN a child holding the lock exits cleanly on SIGTERM or crashes on SIGKILL THEN the lock frees cleanly and leftover old temp files are swept while young concurrent temp files stay', async () => {
    // 5a: clean release on SIGTERM handler
    const dir1 = fresh();
    const sigCode = `
      const { acquireInstanceLock } = await import(${JSON.stringify(LOCK_TS)});
      const l = acquireInstanceLock(${JSON.stringify(dir1)});
      process.once('SIGTERM', () => { l.release(); process.exit(0); });
      console.log('READY ' + process.pid);
      setInterval(() => {}, 1000);
    `;
    const c1 = spawnTsx(sigCode);
    expect(await firstLine(c1)).toBe(`READY ${c1.pid}`);
    const exited1 = new Promise<void>((res) => c1.once('close', () => res()));
    c1.kill('SIGTERM');
    await exited1;
    expect(fs.readdirSync(dir1)).toEqual([]);

    // 5b: SIGKILL crash + stale temp file sweep + young temp preserved
    const dir2 = fresh();
    const c2 = spawnTsx(`
      const { acquireInstanceLock } = await import(${JSON.stringify(LOCK_TS)});
      acquireInstanceLock(${JSON.stringify(dir2)});
      console.log('READY ' + process.pid);
      setInterval(() => {}, 1000);
    `);
    expect(await firstLine(c2)).toBe(`READY ${c2.pid}`);
    const exited2 = new Promise<void>((res) => c2.once('close', () => res()));
    c2.kill('SIGKILL');
    await exited2;

    const oldTmp = path.join(dir2, '.instance.lock.99999.deadbeef0000');
    const youngTmp = path.join(dir2, '.instance.lock.99998.feedface0000');
    fs.writeFileSync(oldTmp, '99999');
    const oldTime = new Date(Date.now() - 10_000);
    fs.utimesSync(oldTmp, oldTime, oldTime);
    fs.writeFileSync(youngTmp, '99998');

    const lock2 = acquireInstanceLock(dir2);
    releases.push(lock2.release);
    expect(fs.existsSync(oldTmp)).toBe(false);
    expect(fs.existsSync(youngTmp)).toBe(true);
    expect(fs.readFileSync(path.join(dir2, 'instance.lock'), 'utf8')).toBe(String(process.pid));
  });

  it('6: WHEN src/core/instance-lock.ts and docs/reference/instance-lock.md are read THEN instance-lock.ts does not invoke flock and the #388 design record exists', () => {
    const src = fs.readFileSync(LOCK_TS, 'utf8');
    expect(src).not.toContain('/usr/bin/flock');
    expect(src).not.toContain('/opt/homebrew/opt/flock');
    expect(src).not.toContain('flockBin');
    const doc = fs.readFileSync(path.join(ROOT, 'docs', 'reference', 'instance-lock.md'), 'utf8');
    expect(doc).toContain('#388');
    expect(doc).toContain('O_NOFOLLOW');
    expect(doc).toContain('0600');
    expect(doc).toContain('HEARTBEAT_TTL_MS');
  });

  it('7: WHEN instance.lock is a 2 MiB corrupted file THEN readRegularText with a 256-byte cap reads at most 256 bytes and acquireInstanceLock handles both corrupted and live-PID-prefixed 2 MiB locks safely', () => {
    const TWO_MIB = 2 * 1024 * 1024;

    // 7a: 2 MiB corrupted non-PID lock file is read within 256 bytes and reclaimed cleanly
    const corruptDir = fresh();
    const corruptLock = path.join(corruptDir, 'instance.lock');
    fs.writeFileSync(corruptLock, Buffer.alloc(TWO_MIB, 0x58)); // 'X' * 2 MiB
    const capped = readRegularText(corruptLock, 256);
    expect(capped).toBe('X'.repeat(256));
    expect(Buffer.byteLength(capped ?? '', 'utf8')).toBe(256);
    expect(readRegularText(corruptLock, 0)).toBe('');
    expect(readRegularText(corruptLock, -10)).toBe('');
    expect(readRegularText(corruptLock, Number.NaN)).toBe('');
    expect(readRegularText(corruptLock, Infinity)).toBe('');

    const reclaimed = acquireInstanceLock(corruptDir);
    releases.push(reclaimed.release);
    expect(fs.readFileSync(corruptLock, 'utf8')).toBe(String(process.pid));
    expect(modeOf(corruptLock)).toBe(0o600);

    // 7b: 2 MiB corrupted instance.lock.sweep alongside a dead lock is also bounded to 256 bytes and swept cleanly in one call via gen 1
    const sweepDir = fresh();
    const sweepLock = path.join(sweepDir, 'instance.lock');
    const sweepFile = path.join(sweepDir, 'instance.lock.sweep');
    fs.writeFileSync(sweepLock, '999999999');
    fs.writeFileSync(sweepFile, Buffer.alloc(TWO_MIB, 0x59));
    const afterSweep = acquireInstanceLock(sweepDir);
    releases.push(afterSweep.release);
    expect(fs.existsSync(sweepFile)).toBe(false);
    expect(fs.readFileSync(sweepLock, 'utf8')).toBe(String(process.pid));
    expect(fs.readdirSync(sweepDir)).toEqual(['instance.lock']);

    // 7c: 2 MiB file prefixed with a live PID is read within 256 bytes and still refuses cleanly
    const liveDir = fresh();
    const liveLock = path.join(liveDir, 'instance.lock');
    const prefix = `${process.ppid} `;
    const bigLive = Buffer.alloc(TWO_MIB, 0x41);
    bigLive.write(prefix, 0, 'utf8');
    fs.writeFileSync(liveLock, bigLive);
    const liveCapped = readRegularText(liveLock, 256);
    expect(liveCapped?.startsWith(prefix)).toBe(true);
    expect(Buffer.byteLength(liveCapped ?? '', 'utf8')).toBe(256);
    expect(() => acquireInstanceLock(liveDir)).toThrow(HELD);
    expect(fs.lstatSync(liveLock).size).toBe(TWO_MIB);
  });

  it('8: WHEN isHeartbeatExpired receives non-finite mtime (-Infinity, Infinity, NaN, null) or non-positive/non-finite ttlMs (0, -1, NaN, Infinity, -Infinity) THEN it fails closed (returns false)', () => {
    const past = Date.now() - 120_000;
    const recent = Date.now() - 1_000;
    const future = Date.now() + 60_000;

    expect(isHeartbeatExpired(null, HEARTBEAT_TTL_MS)).toBe(false);
    expect(isHeartbeatExpired(-Infinity, HEARTBEAT_TTL_MS)).toBe(false);
    expect(isHeartbeatExpired(Infinity, HEARTBEAT_TTL_MS)).toBe(false);
    expect(isHeartbeatExpired(Number.NaN, HEARTBEAT_TTL_MS)).toBe(false);

    expect(isHeartbeatExpired(past, 0)).toBe(false);
    expect(isHeartbeatExpired(past, -1)).toBe(false);
    expect(isHeartbeatExpired(past, -Infinity)).toBe(false);
    expect(isHeartbeatExpired(past, Infinity)).toBe(false);
    expect(isHeartbeatExpired(past, Number.NaN)).toBe(false);

    expect(isHeartbeatExpired(future, 10_000)).toBe(false);
    expect(isHeartbeatExpired(recent, 60_000)).toBe(false);
    expect(isHeartbeatExpired(past, 60_000)).toBe(true);
  });

  it('9: WHEN acquireInstanceLock receives invalid heartbeatIntervalMs or heartbeatTtlMs (0, -1, NaN, Infinity, -Infinity, or > 32-bit max) THEN it falls back/clamps to safe positive timings and never spins a 1 ms timer or falsely expires a live lock', () => {
    const spy = vi.spyOn(globalThis, 'setInterval');
    try {
      for (const bad of [0, -1, Number.NaN, Infinity, -Infinity]) {
        spy.mockClear();
        const dir = fresh();
        const lock = acquireInstanceLock(dir, { heartbeatIntervalMs: bad, heartbeatTtlMs: bad });
        releases.push(lock.release);
        expect(spy).toHaveBeenCalledTimes(1);
        expect(spy.mock.calls[0]?.[1]).toBe(HEARTBEAT_INTERVAL_MS);
        lock.release();
      }

      // Overflowing 32-bit signed int delay is clamped rather than wrapping to 1 ms in Node timers
      spy.mockClear();
      const bigDir = fresh();
      const bigLock = acquireInstanceLock(bigDir, { heartbeatIntervalMs: 1e15 });
      releases.push(bigLock.release);
      expect(spy).toHaveBeenCalledTimes(1);
      expect(spy.mock.calls[0]?.[1]).toBe(2_147_483_647);
      const tick = spy.mock.calls[0]?.[0] as () => void;
      fs.unlinkSync(path.join(bigDir, 'instance.lock'));
      expect(() => tick()).not.toThrow();
      bigLock.release();
    } finally {
      spy.mockRestore();
    }

    // Invalid heartbeatTtlMs must fall back to HEARTBEAT_TTL_MS and never falsely expire a fresh live lock
    const heldDir = fresh();
    const heldLock = path.join(heldDir, 'instance.lock');
    fs.writeFileSync(heldLock, String(process.ppid));
    for (const badTtl of [0, -100, Number.NaN, -Infinity, Infinity]) {
      expect(() => acquireInstanceLock(heldDir, { heartbeatTtlMs: badTtl })).toThrow(HELD);
    }
    expect(fs.readFileSync(heldLock, 'utf8')).toBe(String(process.ppid));
  });

  it('10: WHEN local PID start-time verification is unavailable (pidStartTime returns null, e.g. cross-host/EPERM) THEN a fresh heartbeat refuses with the manual-removal hint, while an expired heartbeat reclaims cleanly with mode 0600', () => {
    const sleeper = spawn('/bin/sleep', ['30'], { stdio: 'ignore' });
    kids.push(sleeper);
    const sleeperPid = sleeper.pid as number;
    expect(sleeperPid).toBeGreaterThan(0);

    const dir = fresh();
    const lockPath = path.join(dir, 'instance.lock');
    fs.writeFileSync(lockPath, String(sleeperPid));

    // Fresh heartbeat + unknown start time -> fail closed (refuse with manual-removal hint).
    let freshErr = '';
    expect(() => {
      try {
        acquireInstanceLock(dir, { heartbeatTtlMs: 200, pidStartTime: () => null });
      } catch (err) {
        freshErr = (err as Error).message;
        throw err;
      }
    }).toThrow(HELD);
    expect(freshErr).toContain('If that process is not snote, remove');
    expect(fs.readFileSync(lockPath, 'utf8')).toBe(String(sleeperPid));

    // Expired heartbeat + unknown start time -> reclaim cleanly.
    const expired = new Date(Date.now() - 500);
    fs.utimesSync(lockPath, expired, expired);
    const reclaimed = acquireInstanceLock(dir, { heartbeatTtlMs: 200, pidStartTime: () => null });
    releases.push(reclaimed.release);
    expect(reclaimed.unlocked).toBeUndefined();
    expect(fs.readFileSync(lockPath, 'utf8')).toBe(String(process.pid));
    expect(modeOf(lockPath)).toBe(0o600);
  });

  it('11: WHEN an external chmod changes instance.lock ctimeNs while held THEN heartbeat refresh still updates mtime and release() still removes the lock, while a foreign file replacing the inode is neither touched nor removed', () => {
    vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] });
    try {
      // 11a: chmod changes ctimeNs -> heartbeat still refreshes mtime -> release removes lock
      const dir1 = fresh();
      const lockPath1 = path.join(dir1, 'instance.lock');
      const lock1 = acquireInstanceLock(dir1, { heartbeatIntervalMs: 1_000 });
      releases.push(lock1.release);
      const before1 = fs.lstatSync(lockPath1, { bigint: true });
      const past = new Date(Date.now() - 5_000);
      fs.utimesSync(lockPath1, past, past);
      // Linux coarse kernel clock ticks every ~4 ms; toggle chmod until ctimeNs visibly advances
      const deadline = Date.now() + 200;
      let afterChmod1 = fs.lstatSync(lockPath1, { bigint: true });
      for (let k = 0; afterChmod1.ctimeNs === before1.ctimeNs && Date.now() < deadline; k++) {
        fs.chmodSync(lockPath1, k % 2 === 0 ? 0o640 : 0o600);
        afterChmod1 = fs.lstatSync(lockPath1, { bigint: true });
      }
      expect(afterChmod1.dev).toBe(before1.dev);
      expect(afterChmod1.ino).toBe(before1.ino);
      expect(afterChmod1.ctimeNs).not.toBe(before1.ctimeNs);

      vi.advanceTimersByTime(1_000);
      expect(fs.lstatSync(lockPath1).mtimeMs).toBeGreaterThan(past.getTime() + 1_000);
      lock1.release();
      expect(fs.existsSync(lockPath1)).toBe(false);

      // 11b: chmod changes ctimeNs -> immediate release() before any heartbeat tick still removes lock
      const dir2 = fresh();
      const lockPath2 = path.join(dir2, 'instance.lock');
      const lock2 = acquireInstanceLock(dir2, { heartbeatIntervalMs: 60_000 });
      releases.push(lock2.release);
      fs.chmodSync(lockPath2, 0o640);
      lock2.release();
      expect(fs.existsSync(lockPath2)).toBe(false);

      // 11c: foreign file (different inode) renamed over instance.lock is neither heartbeated nor removed
      const dir3 = fresh();
      const lockPath3 = path.join(dir3, 'instance.lock');
      const lock3 = acquireInstanceLock(dir3, { heartbeatIntervalMs: 1_000 });
      releases.push(lock3.release);
      const otherPath = path.join(dir3, 'other.lock');
      fs.writeFileSync(otherPath, '424242');
      fs.utimesSync(otherPath, past, past);
      fs.renameSync(otherPath, lockPath3);
      const foreignMtime = fs.lstatSync(lockPath3).mtimeMs;

      vi.advanceTimersByTime(1_000);
      expect(fs.lstatSync(lockPath3).mtimeMs).toBe(foreignMtime);
      lock3.release();
      expect(fs.existsSync(lockPath3)).toBe(true);
      expect(fs.readFileSync(lockPath3, 'utf8')).toBe('424242');
    } finally {
      vi.useRealTimers();
    }
  });

  it('12: WHEN stale gen-0 `instance.lock.sweep` sits next to a dead lock THEN takeover claims monotonic `instance.lock.sweep.1`, cleans stale gen-0, wins `instance.lock`, and leaves only `instance.lock`; WHEN a live `instance.lock.sweep.1` exists THEN contenders refuse without unlinking any sweep; AND WHEN `MAX_SWEEP_GEN` is reached THEN acquire refuses fail-closed', async () => {
    // 12a: stale gen 0 sweep + dead lock -> claims instance.lock.sweep.1 before unlinking gen 0, wins lock, leaves only instance.lock
    const dir1 = fresh();
    const lock1 = path.join(dir1, 'instance.lock');
    const sweep0 = path.join(dir1, 'instance.lock.sweep');
    const sweep1 = path.join(dir1, 'instance.lock.sweep.1');
    fs.writeFileSync(lock1, '999999999');
    fs.writeFileSync(sweep0, '');
    const old = new Date(Date.now() - 10_000);
    fs.utimesSync(lock1, old, old);
    fs.utimesSync(sweep0, old, old);

    const traceCode = `
      import fs from 'node:fs';
      import { syncBuiltinESMExports } from 'node:module';
      const dir = ${JSON.stringify(dir1)};
      const ops = [];
      const { openSync, unlinkSync } = fs;
      fs.openSync = (p, ...a) => {
        if (String(p).startsWith(dir + '/instance.lock.sweep')) ops.push('open:' + String(p).slice(dir.length + 1));
        return openSync(p, ...a);
      };
      fs.unlinkSync = (p, ...a) => {
        if (String(p).startsWith(dir + '/instance.lock')) ops.push('unlink:' + String(p).slice(dir.length + 1));
        return unlinkSync(p, ...a);
      };
      syncBuiltinESMExports();
      const { acquireInstanceLock } = await import(${JSON.stringify(LOCK_TS)});
      const l = acquireInstanceLock(dir);
      console.log(JSON.stringify({ pid: process.pid, ops, files: fs.readdirSync(dir) }));
      l.release();
      process.exit(0);
    `;
    const child = spawnTsx(traceCode);
    const traceLine = await firstLine(child);
    const closed = new Promise<void>((res) => child.once('close', () => res()));
    await closed;
    const trace = JSON.parse(traceLine) as { pid: number; ops: string[]; files: string[] };
    const openSweep1 = trace.ops.indexOf('open:instance.lock.sweep.1');
    const unlinkSweep0 = trace.ops.indexOf('unlink:instance.lock.sweep');
    const unlinkLock = trace.ops.indexOf('unlink:instance.lock');
    const unlinkSweep1 = trace.ops.indexOf('unlink:instance.lock.sweep.1');
    expect(openSweep1).toBeGreaterThanOrEqual(0);
    expect(unlinkSweep0).toBeGreaterThan(openSweep1);
    expect(unlinkLock).toBeGreaterThan(unlinkSweep0);
    expect(unlinkSweep1).toBeGreaterThan(unlinkLock);
    expect(trace.files).toEqual(['instance.lock']);
    expect(fs.existsSync(sweep0)).toBe(false);
    expect(fs.existsSync(sweep1)).toBe(false);
    expect(fs.readdirSync(dir1)).toEqual([]);

    // 12b: live gen 1 sweep (owned by a live process) alongside stale gen 0 and dead lock -> contender refuses and unlinks NOTHING
    const sleeper = spawn('/bin/sleep', ['30'], { stdio: 'ignore' });
    kids.push(sleeper);
    const sleeperPid = sleeper.pid as number;
    expect(sleeperPid).toBeGreaterThan(0);

    const dir2 = fresh();
    const lock2 = path.join(dir2, 'instance.lock');
    const dir2Sweep0 = path.join(dir2, 'instance.lock.sweep');
    const dir2Sweep1 = path.join(dir2, 'instance.lock.sweep.1');
    fs.writeFileSync(lock2, '999999999');
    fs.writeFileSync(dir2Sweep0, '');
    fs.utimesSync(dir2Sweep0, old, old);
    fs.writeFileSync(dir2Sweep1, String(sleeperPid));
    expect(() => acquireInstanceLock(dir2)).toThrow(HELD);
    expect(fs.existsSync(dir2Sweep0)).toBe(true);
    expect(fs.existsSync(dir2Sweep1)).toBe(true);
    expect(fs.readFileSync(dir2Sweep1, 'utf8')).toBe(String(sleeperPid));
    expect(fs.readFileSync(lock2, 'utf8')).toBe('999999999');

    // 12c: dead gen 1 sweep -> takes over via gen 2, cleans both gen 0 and gen 1, leaves only instance.lock
    const dir3 = fresh();
    const lock3 = path.join(dir3, 'instance.lock');
    const dir3Sweep0 = path.join(dir3, 'instance.lock.sweep');
    const dir3Sweep1 = path.join(dir3, 'instance.lock.sweep.1');
    fs.writeFileSync(lock3, '999999999');
    fs.writeFileSync(dir3Sweep0, '');
    fs.writeFileSync(dir3Sweep1, '999999998');
    fs.utimesSync(dir3Sweep0, old, old);
    fs.utimesSync(dir3Sweep1, old, old);
    const acquired3 = acquireInstanceLock(dir3);
    releases.push(acquired3.release);
    expect(fs.readFileSync(lock3, 'utf8')).toBe(String(process.pid));
    expect(fs.readdirSync(dir3)).toEqual(['instance.lock']);

    // 12d: sweep generation at cap (1_000_000) -> fail-closed refusal without unlinking
    const dir4 = fresh();
    const lock4 = path.join(dir4, 'instance.lock');
    const cappedSweep = path.join(dir4, 'instance.lock.sweep.1000000');
    fs.writeFileSync(lock4, '999999999');
    fs.writeFileSync(cappedSweep, '999999998');
    fs.utimesSync(cappedSweep, old, old);
    expect(() => acquireInstanceLock(dir4)).toThrow(HELD);
    expect(fs.existsSync(cappedSweep)).toBe(true);
    expect(fs.readFileSync(lock4, 'utf8')).toBe('999999999');
  });
});
