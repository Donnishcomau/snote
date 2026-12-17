/**
 * #836: run 2 of the live update harness logs downloadVerified's own refusal reason, and the harness passes only when
 * that reason is the signed-hash refusal, so a network failure in run 2 cannot stand in for the flipped-byte refusal.
 * Every run here has fetch replaced by a stub that throws (NODE_OPTIONS --import, inherited by the bundled entry).
 * Each run gets its own TMPDIR, removed after the test, and a kill timer that ends the run's whole process group (the
 * wrapper runs the bundled entry as a child of its own, which a kill of the wrapper alone would leave running).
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

function live(args: string[], killAfterMs: number, armOn?: { pattern: RegExp; seen: () => void }): Promise<{ code: number | null; out: string }> {
  const tmp = mkdtempSync(join(tmpdir(), 'snote-update-reason-'));
  dirs.push(tmp);
  return new Promise((done) => {
    const child = spawn(process.execPath, args, { env: { ...process.env, NODE_OPTIONS: NO_NETWORK, SNOTE_LIVE_UPDATE: '1', TMPDIR: tmp }, stdio: ['ignore', 'pipe', 'pipe'], detached: true });
    groups.push(child.pid as number);
    let out = '';
    let kill: ReturnType<typeof setTimeout> | undefined;
    const arm = (): void => {
      if (kill !== undefined) return;
      kill = setTimeout(() => process.kill(-(child.pid as number), 'SIGKILL'), killAfterMs);
    };
    const take = (d: Buffer): void => {
      out += String(d);
      if (armOn !== undefined && kill === undefined && armOn.pattern.test(out)) {
        arm();
        armOn.seen();
      }
    };
    child.stdout.on('data', take);
    child.stderr.on('data', take);
    if (armOn === undefined) arm();
    child.on('close', (code) => {
      if (kill !== undefined) clearTimeout(kill);
      done({ code, out });
    });
  });
}

describe('#836 run 2 logs the refusal reason', () => {
  it("12: WHEN every fetch fails THEN run 2's summary names downloadVerified's reason, and the harness prints FAILED and exits 1", { timeout: 30000 }, async () => {
    const r = await live(['scripts/live-direct-update.mjs'], KILL_AFTER_MS);
    expect(r.out).toContain("live-direct-update: run 2 (one tarball byte flipped): line 'snote did not update: the update could not be downloaded and checked', app 0.2.11, app.prev -, reason 'The release could not be downloaded.'\n");
    expect([r.code, r.out.includes('live-direct-update: FAILED'), r.out.includes('live-direct-update: ok')]).toEqual([1, true, false]);
  });

  it('13: WHEN the entry text is read THEN its pass rule requires run 2 reason to be the signed-hash refusal that src/core/direct-download.ts returns', () => {
    const entry = readFileSync('scripts/live-direct-update-entry.ts', 'utf8');
    expect(entry).toContain("const HASH_REFUSAL = 'The release does not match its signed hash.';");
    expect(entry).toContain('two.reason === HASH_REFUSAL');
    expect(readFileSync('src/core/direct-download.ts', 'utf8')).toContain("return no('The release does not match its signed hash.');");
  });

  it('14: WHEN a run hangs with a child of its own that holds its output (as the wrapper holds the bundled entry) THEN the kill timer ends both within 2 s and the run settles with no exit code', async () => {
    const hang = "require('node:child_process').spawnSync(process.execPath, ['-e', 'console.log(\"grandchild \" + process.pid); setInterval(() => {}, 1000)'], { stdio: 'inherit' })";
    let noLineTimer: ReturnType<typeof setTimeout> | undefined;
    let settleTimer: ReturnType<typeof setTimeout> | undefined;
    const noLine = new Promise<'no grandchild line'>((done) => {
      noLineTimer = setTimeout(() => done('no grandchild line'), 1800);
    });
    let run!: Promise<{ code: number | null; out: string }>;
    let settleBound!: Promise<'unsettled'>;
    const seen = new Promise<true>((resolve) => {
      run = live(['-e', hang], 200, {
        pattern: /grandchild \d+\n/,
        seen: () => {
          settleBound = new Promise<'unsettled'>((done) => {
            settleTimer = setTimeout(() => done('unsettled'), 800);
          });
          resolve(true);
        },
      });
    });
    try {
      const line = await Promise.race([seen, noLine]);
      expect(line).not.toBe('no grandchild line');
      // 'close' waits for every holder of the run's pipes; the grandchild holds them, so a settled run is the event that the group kill ended it
      const r = await Promise.race([run, settleBound]);
      expect(r).not.toBe('unsettled');
      const settled = r as { code: number | null; out: string };
      expect([settled.code, Number(/grandchild (\d+)/.exec(settled.out)?.[1]) > 0]).toEqual([null, true]);
    } finally {
      clearTimeout(noLineTimer);
      clearTimeout(settleTimer);
    }
  });
});
