/**
 * #836: the live update proof (scripts/live-direct-update-entry.ts) waits for the update helper that startDirectHandOff
 * starts detached and unrefs. On 14 Nov the live run quit with exit 13 (unsettled top-level await) because nothing held
 * node's event loop while the unref'd helper ran. Each case runs scripts/live-direct-update-wait.mjs in its own plain
 * node process that holds nothing but that helper, as the bundled entry does. No network.
 */
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { describe, expect, it } from 'vitest';

const WAIT = pathToFileURL(resolve('scripts/live-direct-update-wait.mjs')).href;

/** A plain node process: the helper is a detached process-group leader that starts its own child, unref'd as startDirectHandOff does, then waited on with helperExit. The driven process checks the leader and that child before this function's cleanup. */
function drive(sleep: string, limitMs: number): Promise<{ code: number | null; out: string }> {
  const dir = mkdtempSync(join(tmpdir(), 'wait836-'));
  const gfile = join(dir, 'grandchild');
  const src = [
    "import { spawn } from 'node:child_process';",
    "import { readFileSync } from 'node:fs';",
    `import { helperExit } from '${WAIT}';`,
    `const c = spawn('sh', ['-c', 'sleep ${sleep} & echo $! > ${gfile}; wait; exit 3'], { stdio: ['pipe', 'ignore', 'ignore'], detached: true });`,
    'console.log(`pid ${c.pid}`);',
    "const exited = new Promise((d) => c.once('exit', d));",
    'c.stdin.end(() => c.unref());',
    'const tick = () => new Promise((d) => setTimeout(d, 10));',
    'const readG = () => { try { return Number(readFileSync(' + JSON.stringify(gfile) + ", 'utf8').trim()); } catch { return 0; } };",
    'let g = 0;',
    'for (const end = Date.now() + 1000; !(Number.isInteger(g) && g > 0) && Date.now() < end; await tick()) g = readG();',
    'if (!(Number.isInteger(g) && g > 0)) throw new Error(`no child pid ${g}`);',
    `const r = await helperExit(exited, c.pid, ${limitMs});`,
    "const dead = (p) => { try { process.kill(p, 0); } catch (e) { if (e.code === 'ESRCH') return true; throw e; } try { const st = readFileSync(`/proc/${p}/stat`, 'utf8'); return /^[ZX]$/.test(st.slice(st.lastIndexOf(')') + 2, st.lastIndexOf(')') + 3)); } catch { return false; } };",
    'const gone = dead(c.pid);',
    'let ggone = dead(g);',
    'for (const end = Date.now() + 1000; !ggone && Date.now() < end; await tick()) ggone = dead(g);',
    'console.log(`result ${r} gone ${gone} child gone ${ggone}`);',
  ].join('\n');
  return new Promise((done) => {
    const child = spawn(process.execPath, ['--input-type=module', '-e', src], { stdio: ['ignore', 'pipe', 'pipe'] });
    let out = '';
    child.stdout.on('data', (d) => (out += d));
    child.stderr.on('data', (d) => (out += d));
    const kill = setTimeout(() => child.kill('SIGKILL'), 2400);
    child.on('close', (code) => {
      clearTimeout(kill);
      const pid = Number(/^pid (\d+)$/m.exec(out)?.[1] ?? 0);
      if (pid > 0) {
        try {
          process.kill(-pid, 'SIGKILL');
        } catch {
          // already gone
        }
      }
      rmSync(dir, { recursive: true, force: true });
      done({ code, out });
    });
  });
}

describe('#836 the live update proof waits for the detached helper', () => {
  it('5: WHEN an unref\'d detached helper exits 3 after 0.3 s and helperExit waits with a 2000 ms limit in a process that holds nothing else THEN the process prints `result 3 gone true child gone true` and exits 0, not exit 13', async () => {
    const r = await drive('0.3', 2000);
    expect([r.code, /^result .*$/m.exec(r.out)?.[0]]).toEqual([0, 'result 3 gone true child gone true']);
  });

  it('6: WHEN the helper would run 30 s and the limit is 500 ms THEN within 2400 ms the process prints `result timeout gone true child gone true` and exits 0: the helper\'s process group, child included, was killed and its exit seen', async () => {
    const r = await drive('30', 500);
    expect([r.code, /^result .*$/m.exec(r.out)?.[0]]).toEqual([0, 'result timeout gone true child gone true']);
  });

  it('7: WHEN the entry runs a stand-in THEN it waits through helperExit with a 120000 ms limit before it reads app/ and app.prev', () => {
    const entry = readFileSync('scripts/live-direct-update-entry.ts', 'utf8');
    expect(entry).toContain("import { helperExit } from './live-direct-update-wait.mjs';");
    expect(entry).toContain('const HELPER_LIMIT_MS = 120000;');
    expect(entry).not.toContain('const code = await exited;');
    const wait = entry.indexOf('const code = await helperExit(exited, pid, HELPER_LIMIT_MS);');
    expect([wait > 0, wait < entry.indexOf("v('app.prev')")]).toEqual([true, true]);
  });

  // scripts/export.d is private (the export does not carry it): the export-tree run skips this case and the CI split re-runs the file in the repo.
  it.skipIf(!existsSync('scripts/export.d'))('8: WHEN the private export entries are present THEN line 1 of scripts/export.d/include/scripts-live-direct-update-wait-mjs is `scripts/live-direct-update-wait.mjs`, so the public export includes the wait module', () => {
    expect(readFileSync('scripts/export.d/include/scripts-live-direct-update-wait-mjs', 'utf8').split('\n')[0]).toBe('scripts/live-direct-update-wait.mjs');
  });
});
