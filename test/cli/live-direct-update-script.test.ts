/**
 * #836 (the #556 AC2 live proof), lane L5d of #30: scripts/live-direct-update.mjs is opt-in and never reaches the network in
 * the suite. Every run here has fetch replaced by a stub that throws (NODE_OPTIONS --import, inherited by the bundled entry),
 * so even a broken opt-in check cannot download anything. The live run itself is the release lane's step on #836.
 * #990: each run gets its own TMPDIR, removed after the test (also when an expect fails), and a kill timer that ends the
 * run's whole process group (the wrapper's children, such as the bundler, would outlive a kill of the wrapper alone).
 */
import { spawn } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';

const NO_NETWORK = "--import=data:text/javascript,globalThis.fetch%3Dasync()%3D%3E%7Bthrow%20new%20Error('no%20network%20in%20tests')%7D";
const KILL_AFTER_MS = 25000;

const dirs: string[] = [];
const groups: number[] = [];
afterEach(() => {
  for (const g of groups.splice(0)) {
    try {
      process.kill(-g, 'SIGKILL');
    } catch {
      // the group has already ended
    }
  }
  for (const d of dirs.splice(0)) rmSync(d, { recursive: true, force: true });
});

type Run = { code: number | null; out: string; ms: number; armedMs: number | undefined };

// ms: from before the mkdtemp to 'close'; armedMs: from the moment the kill timer was armed to 'close' (child start-up not counted)
function run(argv: string[], killAfterMs: number, armOn?: RegExp): Promise<Run> {
  const start = Date.now();
  const tmp = mkdtempSync(join(tmpdir(), 'snote-update-script-'));
  dirs.push(tmp);
  return new Promise((done) => {
    const { SNOTE_LIVE_UPDATE: _drop, ...rest } = process.env;
    const child = spawn(process.execPath, argv, { env: { ...rest, NODE_OPTIONS: NO_NETWORK, TMPDIR: tmp }, stdio: ['ignore', 'pipe', 'pipe'], detached: true });
    groups.push(child.pid as number);
    let out = '';
    let kill: ReturnType<typeof setTimeout> | undefined;
    let armedAt: number | undefined;
    const arm = (): void => {
      if (kill !== undefined) return;
      armedAt = Date.now();
      kill = setTimeout(() => {
        try {
          process.kill(-(child.pid as number), 'SIGKILL');
        } catch {
          // the group has already ended (ESRCH), as in the afterEach
        }
      }, killAfterMs);
    };
    const take = (d: Buffer): void => {
      out += String(d);
      if (armOn !== undefined && armOn.test(out)) arm();
    };
    child.stdout.on('data', take);
    child.stderr.on('data', take);
    if (armOn === undefined) arm();
    child.on('close', (code) => {
      if (kill !== undefined) clearTimeout(kill);
      const now = Date.now();
      done({ code, out, ms: now - start, armedMs: armedAt === undefined ? undefined : now - armedAt });
    });
  });
}

const runScript = (args: string[]): Promise<Run> =>
  run(['scripts/live-direct-update.mjs', ...args], KILL_AFTER_MS);

describe('#836 the live direct update harness', () => {
  it('3: WHEN `node scripts/live-direct-update.mjs` runs without SNOTE_LIVE_UPDATE=1 THEN within 2 s it exits 0 and prints only `live-direct-update: skipped (set SNOTE_LIVE_UPDATE=1 to run it against the published GitHub release)`', { timeout: 30000 }, async () => {
    const r = await runScript([]);
    expect([r.code, r.out.trim(), r.ms < 2000]).toEqual([0, 'live-direct-update: skipped (set SNOTE_LIVE_UPDATE=1 to run it against the published GitHub release)', true]);
  });

  it('4: WHEN it runs with `--check` THEN it bundles scripts/live-direct-update-entry.ts, prints `live-direct-update: bundled`, exits 0 and runs no update; the entry passes runningVersion `0.2.11` to downloadVerified as a parameter, flips a tarball byte for run 2, and neither file is shipped in plugin-dist', { timeout: 30000 }, async () => {
    const r = await runScript(['--check']);
    expect([r.code, r.out.trim()]).toEqual([0, 'live-direct-update: bundled']);
    const entry = readFileSync('scripts/live-direct-update-entry.ts', 'utf8');
    expect(entry).toContain("const RUNNING = '0.2.11';");
    expect(entry).toContain('downloadVerified({ ...o, runningVersion: RUNNING, ...(flip ? { fetch: flipping } : {}) })');
    expect(entry).toContain("const two = await run('run2', true);");
    expect(readFileSync('scripts/build-plugin-dist.mjs', 'utf8')).not.toContain('live-direct-update');
  });

  it('5: WHEN a run hangs with a child of its own that holds its output (as the wrapper holds the bundler and the bundled entry) THEN the kill timer, armed once the child has printed, ends both and the run settles within 2 s of the arming (child start-up not counted) with no exit code', { timeout: 10000 }, async () => {
    const hang = "require('node:child_process').spawnSync(process.execPath, ['-e', 'console.log(\"grandchild \" + process.pid); setInterval(() => {}, 1000)'], { stdio: 'inherit' })";
    // 'close' waits for every holder of the run's pipes; the grandchild holds them, so a settled run is the event that the group kill ended it
    const r = await run(['-e', hang], 200, /grandchild \d+\n/);
    expect([r.code, Number(/grandchild (\d+)/.exec(r.out)?.[1]) > 0, r.armedMs !== undefined && r.armedMs < 2000, r.armedMs !== undefined && r.armedMs < r.ms]).toEqual([null, true, true, true]);
  });

  it('6: WHEN the run\'s process group has already ended when its kill timer fires (the only holder of its output is a grandchild in a group of its own, which ends itself 1 s later) THEN the timer\'s group kill is not an error and the run settles with the child\'s exit code 0', { timeout: 10000 }, async () => {
    // the grandchild prints only once kill(parent, 0) fails, that is once this process has reaped the run's leader, so the group is gone when the 0 ms timer fires
    const orphan = "const p = Number(process.argv[1]); const t = setInterval(() => { try { process.kill(p, 0); } catch { clearInterval(t); console.log('orphan ' + process.pid); setTimeout(() => {}, 1000); } }, 10);";
    const leave = `require('node:child_process').spawn(process.execPath, ['-e', ${JSON.stringify(orphan)}, String(process.pid)], { stdio: 'inherit', detached: true }).unref()`;
    const r = await run(['-e', leave], 0, /orphan \d+\n/);
    expect([r.code, Number(/orphan (\d+)/.exec(r.out)?.[1]) > 0, r.armedMs !== undefined]).toEqual([0, true, true]);
  });
});
