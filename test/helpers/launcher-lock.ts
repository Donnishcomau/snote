// The run lock never reaches the terminal `snote --focus-or-launch` starts (both shims hold a shared flock on run.lock
// through fd 9). A stand-in build for the shim tests: `--version` prints `snote <v>` for the start checks; any other run
// writes the targets of its own open fds to <pidfile>.fds, then starts `/bin/sh -c 'echo $$ > <pidfile>; exec sleep 20'`
// detached with stdio ignored, as the launcher starts the terminal, and exits. Given the run lock, it first tries the
// exclusive flock a swap needs and writes its exit code to <pidfile>.swap (non-zero: no swap while this build runs).
// Linux only (/proc, flock); the callers are listed in test/linux-only.txt.
import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, readlinkSync } from 'node:fs';

export const probeCli = (ver: string, pidFile: string, lockFile = ''): string =>
  [
    `if (process.argv[2] === '--version') { console.log('snote ${ver}'); process.exit(0); }`,
    "Promise.all([import('node:child_process'), import('node:fs')]).then(([{ spawn, spawnSync }, fs]) => {",
    `  const lock = ${JSON.stringify(lockFile)};`,
    `  if (lock) fs.writeFileSync(${JSON.stringify(pidFile + '.swap')}, String(spawnSync('flock', ['-x', '-n', lock, 'true'], { timeout: 5000 }).status));`,
    "  const own = fs.readdirSync('/proc/self/fd').map((f) => { try { return fs.readlinkSync('/proc/self/fd/' + f); } catch { return ''; } });",
    `  fs.writeFileSync(${JSON.stringify(pidFile + '.fds')}, own.join('\\n'));`,
    `  const c = spawn('/bin/sh', ['-c', 'echo $$ > "$0"; exec sleep 20', ${JSON.stringify(pidFile)}], { detached: true, stdio: 'ignore' });`,
    '  c.unref();',
    "  c.once('spawn', () => process.exit(0));",
    '});',
    '',
  ].join('\n');

/** Run `shim args` to its exit, then wait (bounded, polled) for the pid of the child it started. */
export async function launchedChild(shim: string, args: string[], env: NodeJS.ProcessEnv, pidFile: string): Promise<{ status: number | null; stderr: string; pid: number }> {
  const r = spawnSync(shim, args, { env, encoding: 'utf8', timeout: 10000, killSignal: 'SIGKILL' });
  const end = Date.now() + 2500;
  while (Date.now() < end) {
    const t = existsSync(pidFile) ? readFileSync(pidFile, 'utf8').trim() : '';
    if (/^[0-9]+$/.test(t) && existsSync(`/proc/${t}/fd`)) return { status: r.status, stderr: r.stderr, pid: Number(t) };
    await new Promise((ok) => setImmediate(ok));
  }
  return { status: r.status, stderr: r.stderr, pid: 0 };
}

/** Exit code of the exclusive flock the stand-in build tried on the run lock while it ran (0: a swap could have run). */
export const swapProbe = (pidFile: string): string => readFileSync(pidFile + '.swap', 'utf8');

/** The fd targets the stand-in build wrote for itself, as the shim started it. */
export const ownFds = (pidFile: string): string[] => readFileSync(pidFile + '.fds', 'utf8').split('\n');

/** Every open fd of `pid` that resolves to `file`. */
export const fdsOn = (pid: number, file: string): string[] =>
  readdirSync(`/proc/${pid}/fd`).filter((fd) => {
    try {
      return readlinkSync(`/proc/${pid}/fd/${fd}`) === file;
    } catch {
      return false;
    }
  });

/** Exit code of `flock -x -n <file> true`: 0 when no one holds the lock. */
export const exclusiveFree = (file: string): number | null => spawnSync('flock', ['-x', '-n', file, 'true'], { timeout: 5000 }).status;

/** SIGKILL a started child; quiet when it is already gone. */
export const stop = (pid: number): void => {
  try {
    if (pid > 0) process.kill(pid, 'SIGKILL');
  } catch {
    /* already gone */
  }
};
