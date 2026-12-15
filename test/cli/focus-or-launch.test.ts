// #1022: snote --focus-or-launch focuses only a window whose class is exactly org.omarchy.snote; a window that only
// carries the name in its title is never focused, and on any doubt snote is launched instead.
import { spawnSync } from 'node:child_process';
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

import { bundle } from '../../scripts/build.mjs';

import { focusOrLaunch, focusOrLaunchRequest } from '../../src/core/focus-or-launch';
import { buildSplitDist, chunkGraph, type ChunkGraph } from '../helpers/bundle-size';

const HOSTILE = [
  { class: 'firefox', title: 'org omarchy snote - Mozilla Firefox', address: '0x1a' },
  { class: 'chromium', title: 'x org.omarchy.snote y', address: '0x2b' },
  { class: 'foot', title: 'org-omarchy-snote', address: '0x3c' },
  { class: 'org.omarchy.snotes', title: 'snote', address: '0x4d' },
  { class: 'ORG.OMARCHY.SNOTE', title: 'snote', address: '0x5e' },
];
const SNOTE = { class: 'org.omarchy.snote', title: 'snote', address: '0xabc123' };

let dir: string;
let bin: string;
let log: string;
let savedPath: string | undefined;

function fake(name: string, body: string): void {
  writeFileSync(join(bin, name), `#!/bin/sh\n${body}\n`);
  chmodSync(join(bin, name), 0o755);
}

// A dispatch prints `ok` and exits 0 unless an option says otherwise (hyprctl 0.57: `ok` only for a dispatch it ran).
function fakeHyprctl(clientsOutput: string, opts: { luaFails?: boolean; luaOut?: string; dispatchOut?: string } = {}): void {
  writeFileSync(join(dir, 'clients.out'), clientsOutput);
  const lua = opts.luaFails === true ? 'case "$2" in hl.dsp.*) exit 3;; esac\n' : opts.luaOut !== undefined ? `case "$2" in hl.dsp.*) echo '${opts.luaOut}'; exit 0;; esac\n` : '';
  fake('hyprctl', `echo "hyprctl $*" >> '${log}'\nif [ "$1" = clients ]; then while IFS= read -r l || [ -n "$l" ]; do printf '%s\\n' "$l"; done < '${join(dir, 'clients.out')}'; exit 0; fi\n${lua}echo '${opts.dispatchOut ?? 'ok'}'\nexit 0`);
}

function lines(): string[] {
  return existsSync(log) ? readFileSync(log, 'utf8').split('\n').filter((l) => l !== '') : [];
}

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'snote-focus-or-launch-'));
  bin = join(dir, 'bin');
  log = join(dir, 'log');
  mkdirSync(bin);
  savedPath = process.env.PATH;
  process.env.PATH = bin;
});

afterEach(() => {
  process.env.PATH = savedPath;
  rmSync(dir, { recursive: true, force: true });
});

describe('#1022 snote --focus-or-launch', () => {
  it('1: WHEN the only clients carry org.omarchy.snote in their title, a near class or another case THEN nothing is focused and omarchy-launch-tui gets snote as its first word', async () => {
    fakeHyprctl(JSON.stringify(HOSTILE));
    fake('omarchy-launch-tui', `echo "launch $*" >> '${log}'`);
    const code = await focusOrLaunch({ extra: [] });
    await vi.waitFor(() => expect(lines()).toEqual(['hyprctl clients -j', 'launch snote']), { timeout: 2500 });
    expect(code).toBe(0);
  });

  it('2: WHEN a window with class exactly org.omarchy.snote follows the hostile ones THEN only that address is focused and nothing is launched', async () => {
    fakeHyprctl(JSON.stringify([...HOSTILE, SNOTE]));
    fake('omarchy-launch-tui', `echo "launch $*" >> '${log}'`);
    const code = await focusOrLaunch({ extra: ['--new'] });
    expect({ code, lines: lines() }).toEqual({ code: 0, lines: ['hyprctl clients -j', 'hyprctl dispatch hl.dsp.focus({ window = "address:0xabc123" })'] });
  });

  it('3: WHEN the Lua dispatch exits non-zero THEN focuswindow address:<address> is dispatched', async () => {
    fakeHyprctl(JSON.stringify([SNOTE]), { luaFails: true });
    const code = await focusOrLaunch({ extra: [] });
    expect({ code, lines: lines() }).toEqual({
      code: 0,
      lines: ['hyprctl clients -j', 'hyprctl dispatch hl.dsp.focus({ window = "address:0xabc123" })', 'hyprctl dispatch focuswindow address:0xabc123'],
    });
  });

  it.each<readonly [string, string, string | undefined]>([
    ['4a', 'hyprctl prints no JSON', "Couldn't connect to /run/user/1000/hypr/x/.socket.sock. (4)"],
    ['4b', 'hyprctl is missing', undefined],
    ['4c', 'the exact-class address is not plain hex', JSON.stringify([{ class: 'org.omarchy.snote', title: 'snote', address: '0xab" }) os.exit() --' }])],
    ['4d', 'hyprctl prints a JSON object instead of an array', JSON.stringify({ class: 'org.omarchy.snote', address: '0xabc' })],
  ])('%s: WHEN %s THEN nothing is dispatched and snote is launched with --new passed on', async (_id, _label, out) => {
    fake('omarchy-launch-tui', `echo "launch $*" >> '${log}'`);
    if (out !== undefined) fakeHyprctl(out);
    const code = await focusOrLaunch({ extra: ['--new'] });
    await vi.waitFor(() => expect(lines().filter((l) => !l.startsWith('hyprctl clients'))).toEqual(['launch snote --new']), { timeout: 2500 });
    expect(code).toBe(0);
  });

  it('5: WHEN omarchy-launch-tui is absent THEN xdg-terminal-exec gets --app-id=org.omarchy.snote -e snote; with neither the exit code is 1 and the message names both', async () => {
    fake('xdg-terminal-exec', `echo "xdg $*" >> '${log}'`);
    const code = await focusOrLaunch({ extra: [] });
    await vi.waitFor(() => expect(lines()).toEqual(['xdg --app-id=org.omarchy.snote -e snote']), { timeout: 2500 });
    expect(code).toBe(0);
    rmSync(join(bin, 'xdg-terminal-exec'));
    const err: string[] = [];
    const none = await focusOrLaunch({ extra: [] }, (s) => err.push(s));
    expect({ none, err: err.join('') }).toEqual({ none: 1, err: 'snote: found neither omarchy-launch-tui nor xdg-terminal-exec to open a terminal\n' });
  });

  it('6: WHEN argv is read THEN only --focus-or-launch alone or with --new is a launcher call; any other word after it is usage (exit 2, nothing run)', async () => {
    expect(focusOrLaunchRequest([])).toBeUndefined();
    expect(focusOrLaunchRequest(['--new'])).toBeUndefined();
    expect(focusOrLaunchRequest(['--focus-or-launch'])).toEqual({ extra: [] });
    expect(focusOrLaunchRequest(['--focus-or-launch', '--new'])).toEqual({ extra: ['--new'] });
    fakeHyprctl(JSON.stringify([SNOTE]));
    for (const argv of [['--focus-or-launch', '--data-dir', '/x'], ['--focus-or-launch', '--new', '--new'], ['--focus-or-launch', '$(id)']]) {
      const req = focusOrLaunchRequest(argv);
      const err: string[] = [];
      expect({ req, code: await focusOrLaunch(req ?? 'usage', (s) => err.push(s)), err: err.join(''), lines: lines() }).toEqual({
        req: 'usage',
        code: 2,
        err: 'usage: snote --focus-or-launch [--new]\n',
        lines: [],
      });
    }
  });

  const focusLua = 'hyprctl dispatch hl.dsp.focus({ window = "address:0xabc123" })';
  const focusOld = 'hyprctl dispatch focuswindow address:0xabc123';
  it.each<readonly [string, string, Parameters<typeof fakeHyprctl>[1], string[], boolean]>([
    ['10a', 'hl.dsp.focus exits 0 without printing ok THEN focuswindow is tried next', { luaOut: 'warning: hl.focus: window not found' }, ['hyprctl clients -j', focusLua, focusOld], false],
    ['10b', 'neither dispatch prints ok THEN snote is launched', { dispatchOut: 'Invalid dispatcher' }, ['hyprctl clients -j', focusLua, focusOld, 'launch snote'], true],
  ])('%s: WHEN %s', async (_id, _label, opts, expected, waitsForLaunch) => {
    fake('omarchy-launch-tui', `echo "launch $*" >> '${log}'`);
    fakeHyprctl(JSON.stringify([SNOTE]), opts);
    const code = await focusOrLaunch({ extra: [] });
    if (waitsForLaunch) {
      await vi.waitFor(() => expect(lines()).toEqual(expected), { timeout: 2500 });
      expect(code).toBe(0);
    } else {
      expect({ code, lines: lines() }).toEqual({ code: 0, lines: expected });
    }
  });

  describe('the bundled CLI', () => {
    let bundleDir: string;
    let outfile: string;
    beforeAll(async () => {
      bundleDir = mkdtempSync(join(tmpdir(), 'snote-focus-or-launch-bundle-'));
      outfile = join(bundleDir, 'snote.js');
      await bundle({ entry: 'src/cli/index.ts', outfile });
    }, 20000);
    afterAll(() => {
      rmSync(bundleDir, { recursive: true, force: true });
    });

    it('7: WHEN the bundle of src/cli/index.ts runs `--focus-or-launch` with an exact-class window THEN it exits 0 and focuses it; with `--focus-or-launch --data-dir /x` it exits 2 and runs nothing', () => {
      fakeHyprctl(JSON.stringify([...HOSTILE, SNOTE]));
      const env = { PATH: bin, HOME: join(dir, 'home'), XDG_DATA_HOME: join(dir, 'xdg-data'), XDG_CACHE_HOME: join(dir, 'xdg-cache'), XDG_STATE_HOME: join(dir, 'xdg-state'), XDG_CONFIG_HOME: join(dir, 'xdg-config') };
      const ok = spawnSync(process.execPath, [outfile, '--focus-or-launch'], { encoding: 'utf8', env, cwd: dir });
      expect({ status: ok.status, lines: lines() }).toEqual({ status: 0, lines: ['hyprctl clients -j', 'hyprctl dispatch hl.dsp.focus({ window = "address:0xabc123" })'] });
      rmSync(log, { force: true });
      const bad = spawnSync(process.execPath, [outfile, '--focus-or-launch', '--data-dir', '/x'], { encoding: 'utf8', env, cwd: dir });
      expect({ status: bad.status, stderr: bad.stderr, lines: lines() }).toEqual({ status: 2, stderr: 'usage: snote --focus-or-launch [--new]\n', lines: [] });
    }, 12000);

    it('8: WHEN the bundle runs `--focus-or-launch` with no exact-class window and a stand-in omarchy-launch-tui that keeps running for 6 s THEN the CLI exits 0 within 5 s and the stand-in was started', async () => {
      fakeHyprctl(JSON.stringify(HOSTILE));
      const pidFile = join(dir, 'tui.pid');
      fake('omarchy-launch-tui', `echo "tui $*" >> '${log}'\necho $$ > '${pidFile}'\nexec /bin/sleep 6`);
      const env = { PATH: bin, HOME: join(dir, 'home'), XDG_DATA_HOME: join(dir, 'xdg-data'), XDG_CACHE_HOME: join(dir, 'xdg-cache'), XDG_STATE_HOME: join(dir, 'xdg-state'), XDG_CONFIG_HOME: join(dir, 'xdg-config') };
      const run = spawnSync(process.execPath, [outfile, '--focus-or-launch'], { encoding: 'utf8', env, cwd: dir, timeout: 5000 });
      try {
        expect({ status: run.status, signal: run.signal }).toEqual({ status: 0, signal: null });
        await vi.waitFor(() => expect(lines()).toEqual(['hyprctl clients -j', 'tui snote']), { timeout: 2000 });
      } finally {
        const pid = existsSync(pidFile) ? Number(readFileSync(pidFile, 'utf8').trim()) : 0;
        if (pid > 0) {
          try { process.kill(pid); } catch { /* already gone */ }
        }
      }
    }, 12000);
  });
});

// FIX ROUND 2: the launcher runs only for `snote --focus-or-launch`, so it is loaded with import() and is not in the start set
describe('the launcher stays out of the start set', () => {
  let dist = '';
  let graph: ChunkGraph;
  beforeAll(async () => {
    dist = await buildSplitDist();
    graph = chunkGraph(dist);
  }, 60000);
  afterAll(() => {
    if (dist !== '') rmSync(dist, { recursive: true, force: true });
  });

  it('9: WHEN the split plugin-dist is built THEN no start-set file defines `exactWindow` or `focusOrLaunch`, and one chunk outside the start set defines both', () => {
    const defines = (rel: string, name: string): boolean => new RegExp(`function ${name}\\d*\\(`).test(readFileSync(join(dist, rel), 'utf8'));
    const lazy = readdirSync(join(dist, 'chunks')).map((f) => join('chunks', f)).filter((rel) => !graph.start.has(rel));
    for (const name of ['exactWindow', 'focusOrLaunch']) {
      expect({ name, start: [...graph.start.keys()].filter((rel) => defines(rel, name)) }).toEqual({ name, start: [] });
      expect({ name, lazy: lazy.filter((rel) => defines(rel, name)).length }).toEqual({ name, lazy: 1 });
    }
  });
});
