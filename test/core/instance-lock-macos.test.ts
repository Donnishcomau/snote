/**
 * #388 + #953: on macOS the instance lock uses the portable atomic-link + heartbeat lock with no external
 * flock binary (neither /usr/bin/flock nor Homebrew's flock), and checks recycled foreign PIDs via /bin/ps.
 */
import { spawn, type ChildProcess } from 'node:child_process';
import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { acquireInstanceLock } from '../../src/core/instance-lock';
import { hostileText } from '../fixtures/hostile';
import { restorePlatform, setPlatform } from '../helpers/platform';

const LOCK_TS = path.join(process.cwd(), 'src', 'core', 'instance-lock.ts');
type SpawnOpts = { stdio?: unknown[]; encoding?: string; env?: Record<string, string>; timeout?: number; killSignal?: string; maxBuffer?: number; shell?: boolean };
const fake = vi.hoisted(() => ({
  on: false,
  calls: [] as { file: string; args: string[]; opts: SpawnOpts }[],
  ps: { status: 1 as number | null, stdout: '' },
}));

vi.mock('node:child_process', async (orig) => {
  const real = await orig<typeof import('node:child_process')>();
  return {
    ...real,
    spawnSync: (file: string, ...rest: unknown[]) => {
      if (fake.on && (file === '/bin/ps' || file.endsWith('/ps'))) {
        fake.calls.push({ file, args: rest[0] as string[], opts: (rest[1] ?? {}) as SpawnOpts });
        return { status: fake.ps.status, signal: null, stdout: fake.ps.stdout, stderr: '' };
      }
      if (fake.on && (file === '/usr/bin/flock' || file.endsWith('/flock'))) {
        fake.calls.push({ file, args: rest[0] as string[], opts: (rest[1] ?? {}) as SpawnOpts });
        return { status: null, signal: null, error: Object.assign(new Error('ENOENT'), { code: 'ENOENT' }) };
      }
      return (real.spawnSync as (...a: unknown[]) => unknown)(file, ...rest);
    },
  };
});

const realArch = Object.getOwnPropertyDescriptor(process, 'arch') as PropertyDescriptor;
const setArch = (value: string): void => {
  Object.defineProperty(process, 'arch', { ...realArch, value });
};
const asDarwin = (arch = 'arm64'): void => {
  setPlatform('darwin');
  setArch(arch);
};
const dirs: string[] = [];
const releases: (() => void)[] = [];
const kids: ChildProcess[] = [];
const fresh = (): string => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'snote-maclock-'));
  dirs.push(dir);
  return dir;
};
const acquire = (dir: string) => {
  const lock = acquireInstanceLock(dir);
  releases.push(lock.release);
  return lock;
};

afterEach(() => {
  restorePlatform();
  Object.defineProperty(process, 'arch', realArch);
  for (const r of releases.splice(0)) r();
  for (const k of kids.splice(0)) {
    try { k.kill('SIGKILL'); } catch { /* already gone */ }
  }
  for (const d of dirs.splice(0)) fs.rmSync(d, { recursive: true, force: true });
  Object.assign(fake, { on: false, calls: [], ps: { status: 1, stdout: '' } });
});

describe('#388/#953 macOS portable instance lock (zero flock) and /bin/ps start-time check', () => {
  it('1: WHEN process.platform is `darwin` on `arm64` or `x64` THEN acquireInstanceLock spawns zero flock binaries and returns unlocked `undefined`', () => {
    for (const arch of ['arm64', 'x64']) {
      asDarwin(arch);
      fake.on = true;
      fake.calls = [];
      const dir = fresh();
      const lock = acquire(dir);
      expect(fake.calls.filter((c) => c.file.includes('flock'))).toEqual([]);
      expect(lock.unlocked).toBeUndefined();
      expect(fs.readFileSync(path.join(dir, 'instance.lock'), 'utf8')).toBe(String(process.pid));
    }
  });

  it('2: WHEN process.platform is `darwin` and `arm64` and a lock is acquired and released THEN no flock binary is spawned and the folder is empty after release', () => {
    asDarwin('arm64');
    fake.on = true;
    const dir = fresh();
    const lock = acquire(dir);
    expect(fake.calls).toEqual([]);
    expect(lock.unlocked).toBeUndefined();
    lock.release();
    expect(fs.readdirSync(dir)).toEqual([]);
  });

  it('3: WHEN process.platform is `darwin` and two acquires run on the same folder without releasing THEN the first has unlocked `undefined` and the second throws `it holds the instance lock` with zero flock spawns', () => {
    asDarwin();
    fake.on = true;
    const dir = fresh();
    expect(acquire(dir).unlocked).toBeUndefined();
    expect(() => acquire(dir)).toThrow('it holds the instance lock');
    expect(fake.calls.filter((c) => c.file.includes('flock'))).toEqual([]);
  });

  it.skipIf(process.platform !== 'darwin')('4: WHEN, on macOS with no flock binary needed, snote holds the instance lock of a folder THEN the lock has no `unlocked` reason, a second real process trying to acquire that folder is refused with `it holds the instance lock`, and after release a second process acquires cleanly', async () => {
    const dir = fresh();
    const tryCode = `const { acquireInstanceLock } = await import(${JSON.stringify(LOCK_TS)}); try { const l = acquireInstanceLock(${JSON.stringify(dir)}); l.release(); console.log('ACQUIRED'); } catch (e) { console.log('REFUSED ' + e.message); } process.exit(0);`;
    const probe = (): Promise<string> => new Promise((resolve) => {
      const child = spawn(process.execPath, ['--import', 'tsx', '-e', tryCode], { cwd: process.cwd(), env: { ...process.env, PATH: '' }, stdio: ['ignore', 'pipe', 'inherit'] });
      kids.push(child);
      let out = '';
      child.stdout?.on('data', (b: Buffer) => { out += String(b); });
      child.once('close', () => resolve(out.trim()));
    });
    const lock = acquire(dir);
    const held = await probe();
    lock.release();
    const after = await probe();
    expect(lock.unlocked).toBeUndefined();
    expect(held).toContain('REFUSED ');
    expect(held).toContain('it holds the instance lock');
    expect(after).toBe('ACQUIRED');
  });

  it('5: WHEN process.platform is `darwin` and process.arch is `x64` (Intel) THEN acquireInstanceLock spawns zero flock binaries and returns unlocked `undefined`', () => {
    asDarwin('x64');
    fake.on = true;
    const lock = acquire(fresh());
    expect(fake.calls).toEqual([]);
    expect(lock.unlocked).toBeUndefined();
  });

  it("6: WHEN darwin, ps status 1, lock is ppid plus hostileText('P') THEN the message contains `it holds the instance lock`, `(pid ` + ppid, and `instance.lock`, the file is unchanged, and hostileText('P') is absent", () => {
    asDarwin();
    fake.on = true;
    const dir = fresh();
    const lockPath = path.join(dir, 'instance.lock');
    const pid = String(process.ppid);
    const hostile = hostileText('P');
    const body = pid + hostile;
    fs.writeFileSync(lockPath, body);
    let message = '';
    expect(() => {
      try {
        acquire(dir);
      } catch (err) {
        message = (err as Error).message;
        throw err;
      }
    }).toThrow(Error);
    const psCalls = fake.calls.filter((c) => c.file === '/bin/ps');
    const psOpts = { encoding: 'utf8', env: { LC_ALL: 'C', TZ: 'UTC' }, timeout: 1000, killSignal: 'SIGKILL', maxBuffer: 1048576, shell: false };
    expect(message).toContain('it holds the instance lock');
    expect(message).toContain(`(pid ${pid}`);
    expect(message).toContain(lockPath);
    expect(message).not.toContain(hostile);
    expect(fs.readFileSync(lockPath, 'utf8')).toBe(body);
    expect(psCalls.length).toBeGreaterThan(0);
    expect(psCalls.map((c) => c.args)).toEqual(psCalls.map(() => ['-o', 'lstart=', '-p', pid]));
    expect(psCalls.every((c) => !c.args[3]?.includes(hostile))).toBe(true);
    expect(psCalls.map((c) => c.opts)).toEqual(psCalls.map(() => psOpts));
  });

  it('7: WHEN darwin and ps stdout is a lstart the parser accepts with year 2020, and the lock holds `String(process.ppid)` written now THEN the throw does not contain `If that process is not snote, remove` and the file bytes are unchanged', () => {
    asDarwin();
    fake.on = true;
    fake.ps = { status: 0, stdout: 'Wed Jan  1 00:00:00 2020\n' };
    const dir = fresh();
    const lockPath = path.join(dir, 'instance.lock');
    const body = String(process.ppid);
    fs.writeFileSync(lockPath, body);
    let message = '';
    expect(() => {
      try {
        acquire(dir);
      } catch (err) {
        message = (err as Error).message;
        throw err;
      }
    }).toThrow(Error);
    expect(message).not.toContain('If that process is not snote, remove');
    expect(fs.readFileSync(lockPath, 'utf8')).toBe(body);
  });

  it('8: WHEN this process already holds the lock, platform is darwin, and ps status is 1 THEN the throw contains `String(process.pid)` and does not contain `If that process is not snote, remove`', () => {
    asDarwin();
    fake.on = true;
    fake.ps = { status: 1, stdout: '' };
    const dir = fresh();
    acquire(dir);
    let message = '';
    expect(() => {
      try {
        acquire(dir);
      } catch (err) {
        message = (err as Error).message;
        throw err;
      }
    }).toThrow(Error);
    expect(message).toContain(String(process.pid));
    expect(message).not.toContain('If that process is not snote, remove');
  });

  it('9: WHEN darwin, the lock holds ppid with mtime Mon Jan 5 2026 10:00:00 UTC, and ps answers the lstart Mon Jan  5 11:00:00 2026 THEN acquire does not throw and the file holds String(process.pid)', () => {
    asDarwin();
    fake.on = true;
    fake.ps = { status: 0, stdout: 'Mon Jan  5 11:00:00 2026\n' };
    const dir = fresh();
    const lockPath = path.join(dir, 'instance.lock');
    fs.writeFileSync(lockPath, String(process.ppid));
    const mtime = new Date(Date.UTC(2026, 0, 5, 10, 0, 0));
    fs.utimesSync(lockPath, mtime, mtime);
    const lock = acquire(dir);
    expect(lock.unlocked).toBeUndefined();
    expect(fs.readFileSync(lockPath, 'utf8')).toBe(String(process.pid));
  });

  it('10: WHEN darwin, the lock holds ppid with mtime Thu Jan 15 2026 10:00:00 UTC, and ps answers the lstart Thu Jan 15 11:00:00 2026 THEN acquire does not throw and the file holds String(process.pid)', () => {
    asDarwin();
    fake.on = true;
    fake.ps = { status: 0, stdout: 'Thu Jan 15 11:00:00 2026\n' };
    const dir = fresh();
    const lockPath = path.join(dir, 'instance.lock');
    fs.writeFileSync(lockPath, String(process.ppid));
    const mtime = new Date(Date.UTC(2026, 0, 15, 10, 0, 0));
    fs.utimesSync(lockPath, mtime, mtime);
    const lock = acquire(dir);
    expect(lock.unlocked).toBeUndefined();
    expect(fs.readFileSync(lockPath, 'utf8')).toBe(String(process.pid));
  });

  it('11: WHEN darwin, ps fails with status 1, and the lock holds ppid THEN the throw contains `it holds the instance lock`, `(pid ` + ppid, and `If that process is not snote, remove`, and the file is unchanged', () => {
    asDarwin();
    fake.on = true;
    fake.ps = { status: 1, stdout: '' };
    const dir = fresh();
    const lockPath = path.join(dir, 'instance.lock');
    const body = String(process.ppid);
    fs.writeFileSync(lockPath, body);
    let message = '';
    expect(() => {
      try {
        acquire(dir);
      } catch (err) {
        message = (err as Error).message;
        throw err;
      }
    }).toThrow(Error);
    expect(message).toContain('it holds the instance lock');
    expect(message).toContain(`(pid ${body}`);
    expect(message).toContain('If that process is not snote, remove');
    expect(fs.readFileSync(lockPath, 'utf8')).toBe(body);
  });

  it('12: WHEN darwin, the lock holds ppid written now and ps fails with status 1 THEN the throw contains `If that process is not snote, remove` and ps was run exactly 1 time', () => {
    asDarwin();
    fake.on = true;
    fake.ps = { status: 1, stdout: '' };
    const dir = fresh();
    const lockPath = path.join(dir, 'instance.lock');
    const body = String(process.ppid);
    fs.writeFileSync(lockPath, body);
    let message = '';
    expect(() => {
      try {
        acquire(dir);
      } catch (err) {
        message = (err as Error).message;
        throw err;
      }
    }).toThrow(Error);
    expect(message).toContain('If that process is not snote, remove');
    expect(fake.calls.filter((c) => c.file === '/bin/ps')).toHaveLength(1);
    expect(fs.readFileSync(lockPath, 'utf8')).toBe(body);
  });

  it('13: WHEN darwin, the lock holds String(process.pid) with a last write 3600 s before this process started, and this folder is not held in-process THEN acquire does not throw, the file holds String(process.pid), and /bin/ps was not run', () => {
    asDarwin();
    fake.on = true;
    const dir = fresh();
    const lockPath = path.join(dir, 'instance.lock');
    fs.writeFileSync(lockPath, String(process.pid));
    const mtime = new Date(Date.now() - process.uptime() * 1000 - 3600000);
    fs.utimesSync(lockPath, mtime, mtime);
    const lock = acquire(dir);
    expect(lock.unlocked).toBeUndefined();
    expect(fs.readFileSync(lockPath, 'utf8')).toBe(String(process.pid));
    expect(fake.calls.filter((c) => c.file === '/bin/ps')).toHaveLength(0);
  });

  it('14: WHEN darwin, the lock holds String(process.pid) with a last write now, and this folder is not held in-process THEN the throw contains `it holds the instance lock` and does not contain `If that process is not snote, remove`, and the file is unchanged', () => {
    asDarwin();
    fake.on = true;
    const dir = fresh();
    const lockPath = path.join(dir, 'instance.lock');
    const body = String(process.pid);
    fs.writeFileSync(lockPath, body);
    let message = '';
    expect(() => {
      try {
        acquire(dir);
      } catch (err) {
        message = (err as Error).message;
        throw err;
      }
    }).toThrow(Error);
    expect(message).toContain('it holds the instance lock');
    expect(message).not.toContain('If that process is not snote, remove');
    expect(fs.readFileSync(lockPath, 'utf8')).toBe(body);
  });

  it('15: WHEN darwin and ps status 0 answers a line the parser must reject (Feb 30, trailing text, a localised weekday, minute 60, second 60) THEN for each acquire throws `it holds the instance lock`, the message contains `If that process is not snote, remove`, and the file bytes are unchanged', () => {
    const rows = [
      'Mon Feb 30 11:00:00 2026',
      'Mon Jan  5 11:00:00 2026 extra',
      'lun. Jan  5 11:00:00 2026',
      'Mon Jan  5 10:60:00 2026',
      'Mon Jan  5 10:00:60 2026',
    ];
    const seen: [string, boolean, boolean, string][] = [];
    const nowSpy = vi.spyOn(Date, 'now').mockReturnValue(Date.UTC(2026, 0, 5, 10, 0, 10));
    try {
      for (const row of rows) {
        asDarwin();
        fake.on = true;
        fake.ps = { status: 0, stdout: `${row}\n` };
        const dir = fresh();
        const lockPath = path.join(dir, 'instance.lock');
        const body = String(process.ppid);
        fs.writeFileSync(lockPath, body);
        const mtime = new Date(Date.UTC(2026, 0, 5, 10, 0, 0));
        fs.utimesSync(lockPath, mtime, mtime);
        let message = '';
        try {
          acquire(dir);
        } catch (err) {
          message = (err as Error).message;
        }
        seen.push([row, message.includes('it holds the instance lock'), message.includes('If that process is not snote, remove'), fs.readFileSync(lockPath, 'utf8')]);
      }
    } finally {
      nowSpy.mockRestore();
    }
    expect(seen).toEqual(rows.map((row) => [row, true, true, String(process.ppid)]));
  });
});
