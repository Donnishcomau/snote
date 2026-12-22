// #1022: snote --focus-or-launch focuses only a window whose class is exactly org.omarchy.snote; a window that only
// carries the name in its title is never focused, and on any doubt snote is launched instead.
import { spawn, spawnSync } from 'node:child_process';
import { chmodSync, existsSync, lstatSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, statSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

import { bundle } from '../../scripts/build.mjs';

import { exactWindow, focusOrLaunch, focusOrLaunchRequest, LINUX_ONLY_LINE, NO_NEW_NOTE_LINE, NO_TERMINAL_LINE, resolveTool, USAGE_LINE } from '../../src/core/focus-or-launch';
import { buildSplitDist, chunkGraph, type ChunkGraph } from '../helpers/bundle-size';
import { restorePlatform, setPlatform } from '../helpers/platform';

const HOSTILE = [
  { class: 'firefox', title: 'org omarchy snote - Mozilla Firefox', address: '0x1a' },
  { class: 'chromium', title: 'x org.omarchy.snote y', address: '0x2b' },
  { class: 'foot', title: 'org-omarchy-snote', address: '0x3c' },
  { class: 'org.omarchy.snotes', title: 'snote', address: '0x4d' },
  { class: 'ORG.OMARCHY.SNOTE', title: 'snote', address: '0x5e' },
];
const HOST_PLATFORM = process.platform;
const SNOTE = { class: 'org.omarchy.snote', title: 'snote', address: '0xabc123' };

let dir: string;
let bin: string;
let home: string;
let log: string;
let savedPath: string | undefined;
let savedHome: string | undefined;

function fake(name: string, body: string): void {
  writeFileSync(join(bin, name), `#!/bin/sh\n${body}\n`);
  chmodSync(join(bin, name), 0o755);
}

// A dispatch prints `ok` and exits 0 unless an option says otherwise (hyprctl 0.57: `ok` only for a dispatch it ran).
function fakeHyprctl(
  clientsOutput: string,
  opts: { luaFails?: boolean; luaOut?: string; dispatchOut?: string; clientsExit?: number; focusFails?: boolean } = {},
): void {
  writeFileSync(join(dir, 'clients.out'), clientsOutput);
  const lua = opts.luaFails === true ? 'case "$2" in hl.dsp.*) exit 3;; esac\n' : opts.luaOut !== undefined ? `case "$2" in hl.dsp.*) echo '${opts.luaOut}'; exit 0;; esac\n` : '';
  const focus = opts.focusFails === true ? 'case "$2" in focuswindow) exit 4;; esac\n' : '';
  const clientsExit = opts.clientsExit ?? 0;
  fake('hyprctl', `echo "hyprctl $*" >> '${log}'\nif [ "$1" = clients ]; then while IFS= read -r l || [ -n "$l" ]; do printf '%s\\n' "$l"; done < '${join(dir, 'clients.out')}'; exit ${clientsExit}; fi\n${lua}${focus}echo '${opts.dispatchOut ?? 'ok'}'\nexit 0`);
}

function lines(): string[] {
  return existsSync(log) ? readFileSync(log, 'utf8').split('\n').filter((l) => l !== '') : [];
}

beforeEach(() => {
  setPlatform('linux');
  dir = mkdtempSync(join(tmpdir(), 'snote-focus-launch-'));
  bin = join(dir, 'bin');
  home = join(dir, 'home');
  log = join(dir, 'log');
  mkdirSync(bin);
  mkdirSync(home);
  savedPath = process.env.PATH;
  savedHome = process.env.HOME;
  process.env.PATH = bin;
  process.env.HOME = home;
});

afterEach(() => {
  restorePlatform();
  if (savedPath === undefined) delete process.env.PATH;
  else process.env.PATH = savedPath;
  if (savedHome === undefined) delete process.env.HOME;
  else process.env.HOME = savedHome;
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

  it('2: WHEN a window with class exactly org.omarchy.snote follows the hostile ones THEN only that address is focused, nothing is launched, and --new notifies the running account', async () => {
    fakeHyprctl(JSON.stringify([...HOSTILE, SNOTE]));
    fake('omarchy-launch-tui', `echo "launch $*" >> '${log}'`);
    const err: string[] = [];
    const notify = vi.fn(() => true);
    const code = await focusOrLaunch({ extra: ['--new'] }, (s) => err.push(s), notify);
    expect({ code, lines: lines(), notified: notify.mock.calls.length, err }).toEqual({
      code: 0,
      lines: ['hyprctl clients -j', 'hyprctl dispatch hl.dsp.focus({ window = "address:0xabc123" })'],
      notified: 1,
      err: [],
    });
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
    expect({ none, err: err.join('') }).toEqual({ none: 1, err: NO_TERMINAL_LINE });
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
        err: USAGE_LINE,
        lines: [],
      });
    }
  });

  const focusLua = 'hyprctl dispatch hl.dsp.focus({ window = "address:0xabc123" })';
  const focusOld = 'hyprctl dispatch focuswindow address:0xabc123';
  it.each<readonly [string, string, Parameters<typeof fakeHyprctl>[1], string[], boolean]>([
    ['10a', 'hl.dsp.focus exits 0 without printing ok THEN focuswindow is tried next', { luaOut: 'warning: hl.focus: window not found' }, ['hyprctl clients -j', focusLua, focusOld], false],
    ['10b', 'neither dispatch prints ok THEN snote is launched', { dispatchOut: 'Invalid dispatcher' }, ['hyprctl clients -j', focusLua, focusOld, 'launch snote'], true],
    ['10c', 'both hl.dsp.focus and focuswindow exit non-zero THEN snote is launched', { luaFails: true, focusFails: true }, ['hyprctl clients -j', focusLua, focusOld, 'launch snote'], true],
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

  it('11: #1032 WHEN focusing an existing window THEN --new calls notifyNew (including on focuswindow fallback), omits notifyNew when --new is absent or when cold-launching, and writes NO_NEW_NOTE_LINE if delivery fails', async () => {
    // 11a: focusing WITHOUT --new never notifies and prints nothing
    fakeHyprctl(JSON.stringify([SNOTE]));
    const errA: string[] = [];
    const notifyA = vi.fn(() => true);
    expect(await focusOrLaunch({ extra: [] }, (s) => errA.push(s), notifyA)).toBe(0);
    expect({ notified: notifyA.mock.calls.length, err: errA }).toEqual({ notified: 0, err: [] });

    // 11b: focusing WITH --new via fallback focuswindow still notifies once and prints nothing
    fakeHyprctl(JSON.stringify([SNOTE]), { luaFails: true });
    const errB: string[] = [];
    const notifyB = vi.fn(async () => true);
    expect(await focusOrLaunch({ extra: ['--new'] }, (s) => errB.push(s), notifyB)).toBe(0);
    expect({ notified: notifyB.mock.calls.length, err: errB }).toEqual({ notified: 1, err: [] });

    // 11c: focusing WITH --new when delivery fails prints one plain line and exits 0 (no silent loss)
    fakeHyprctl(JSON.stringify([SNOTE]));
    const errC: string[] = [];
    const notifyC = vi.fn(async () => false);
    expect(await focusOrLaunch({ extra: ['--new'] }, (s) => errC.push(s), notifyC)).toBe(0);
    expect({ notified: notifyC.mock.calls.length, err: errC }).toEqual({ notified: 1, err: [NO_NEW_NOTE_LINE] });

    // 11d: cold-launching WITH --new never notifies an existing instance
    fakeHyprctl(JSON.stringify(HOSTILE));
    fake('omarchy-launch-tui', `echo "launch $*" >> '${log}'`);
    const errD: string[] = [];
    const notifyD = vi.fn(() => true);
    rmSync(log, { force: true });
    expect(await focusOrLaunch({ extra: ['--new'] }, (s) => errD.push(s), notifyD)).toBe(0);
    await vi.waitFor(() => expect(lines().filter((l) => !l.startsWith('hyprctl'))).toEqual(['launch snote --new']), { timeout: 2500 });
    expect({ notified: notifyD.mock.calls.length, err: errD }).toEqual({ notified: 0, err: [] });
  });

  it('14: WHEN hyprctl clients -j exits non-zero, times out, or exceeds maxBuffer THEN focusOrLaunch fails closed without throwing and launches snote (#1268 point 3)', async () => {
    const fast = { home, sysDirs: [], hyprctlTimeoutMs: 120, probeMs: 60 };
    fake('omarchy-launch-tui', `echo "launch $*" >> '${log}'`);
    // non-zero exit (unreachable Hyprland socket)
    fakeHyprctl("Couldn't connect to socket", { clientsExit: 4 });
    expect(await focusOrLaunch({ extra: ['--new'] }, undefined, undefined, 'linux', fast)).toBe(0);
    await vi.waitFor(() => expect(lines().filter((l) => !l.startsWith('hyprctl clients'))).toEqual(['launch snote --new']), { timeout: 2500 });
    // maxBuffer (> 1 MiB)
    rmSync(log, { force: true });
    fake('hyprctl', 'exec dd if=/dev/zero bs=65536 count=20 2>/dev/null');
    expect(await focusOrLaunch({ extra: [] }, undefined, undefined, 'linux', { home, sysDirs: [], probeMs: 60 })).toBe(0);
    await vi.waitFor(() => expect(lines()).toEqual(['launch snote']), { timeout: 2500 });
    // timeout (injected hyprctlTimeoutMs kills hung hyprctl via SIGKILL and falls back well under Vitest's 3 s limit)
    rmSync(log, { force: true });
    fake('hyprctl', `echo "hyprctl-start" >> '${log}'\nexec /bin/sleep 5`);
    expect(await focusOrLaunch({ extra: [] }, undefined, undefined, 'linux', fast)).toBe(0);
    await vi.waitFor(() => expect(lines()).toEqual(['hyprctl-start', 'launch snote']), { timeout: 2500 });
  });

  it('15: WHEN exactWindow reads non-object/null elements or an invalid-address org.omarchy.snote entry before a valid one THEN it skips them and returns the valid address (#1268 point 3)', () => {
    expect(exactWindow(JSON.stringify([null, 42, 'str', true]))).toBeUndefined();
    const badAddr = { class: 'org.omarchy.snote', title: 'snote', address: '0xzz_not_hex' };
    expect(exactWindow(JSON.stringify([null, 42, 'str', badAddr, SNOTE]))).toBe('0xabc123');
  });

  it('16: WHEN NODE_OPTIONS and BUN_* (any case) are set THEN children receive none while other vars stay; resolveTool prefers trusted dirs, rejects group/world-writable + earlier PATH decoys without fallback, and rejects non-executable or root-0700 candidates (#1268 point 2)', async () => {
    const savedEnv = {
      NODE_OPTIONS: process.env.NODE_OPTIONS,
      node_options: process.env.node_options,
      BUN_OPTIONS: process.env.BUN_OPTIONS,
      bun_be_bun: process.env.bun_be_bun,
      SNOTE_TEST_KEEP: process.env.SNOTE_TEST_KEEP,
      HOME: process.env.HOME,
    };
    process.env.NODE_OPTIONS = '--require /nonexistent';
    process.env.node_options = '--require /lower';
    process.env.BUN_OPTIONS = '--preload ./evil.cjs';
    process.env.bun_be_bun = '1';
    process.env.SNOTE_TEST_KEEP = 'kept';
    try {
      const dump = `printf '%s:%s:%s:%s:%s:%s\\n' "$0" "\${NODE_OPTIONS-}" "\${node_options-}" "\${BUN_OPTIONS-}" "\${bun_be_bun-}" "\${SNOTE_TEST_KEEP-}" >> '${log}'`;
      fake('hyprctl', `${dump}\necho '[]'`);
      fake('omarchy-launch-tui', dump);
      expect(await focusOrLaunch({ extra: [] })).toBe(0);
      await vi.waitFor(() => expect(lines()).toHaveLength(2), { timeout: 2500 });
      for (const line of lines()) expect(line.endsWith(':::::kept'), line).toBe(true);
      rmSync(log, { force: true });
      rmSync(join(bin, 'omarchy-launch-tui'));
      fake('xdg-terminal-exec', dump);
      expect(await focusOrLaunch({ extra: [] })).toBe(0);
      await vi.waitFor(() => expect(lines()).toHaveLength(2), { timeout: 2500 });
      for (const line of lines()) expect(line.endsWith(':::::kept'), line).toBe(true);

      // (a) trusted Omarchy bin and trusted system dir beat earlier PATH decoy; group/world-writable 0775 in trusted dir rejects BOTH and fails closed (never executes either)
      const decoyDir = join(dir, 'decoy');
      const sysDir = join(dir, 'sys');
      const fakeHome = join(dir, 'fake-home');
      const omarchyBin = join(fakeHome, '.local', 'share', 'omarchy', 'bin');
      for (const d of [decoyDir, sysDir, omarchyBin]) mkdirSync(d, { recursive: true });
      for (const f of [join(decoyDir, 'hyprctl'), join(sysDir, 'hyprctl'), join(decoyDir, 'omarchy-launch-tui'), join(omarchyBin, 'omarchy-launch-tui')]) {
        writeFileSync(f, `#!/bin/sh\necho "ran:${f}" >> '${log}'\nexit 0\n`);
        chmodSync(f, 0o755);
      }
      const env = { PATH: `::.:relative/bin:${decoyDir}:${sysDir}:${decoyDir}` };
      expect(resolveTool('hyprctl', env, fakeHome, [sysDir])).toBe(realpathSync(join(sysDir, 'hyprctl')));
      expect(resolveTool('omarchy-launch-tui', { PATH: decoyDir }, fakeHome, [sysDir])).toBe(realpathSync(join(omarchyBin, 'omarchy-launch-tui')));
      // Trusted dir has group-writable 0775 binary + earlier PATH decoy -> reject BOTH and return undefined (no bare-name fallback)
      chmodSync(join(sysDir, 'hyprctl'), 0o775);
      expect(resolveTool('hyprctl', env, fakeHome, [sysDir])).toBeUndefined();
      // End-to-end fail-closed check: tampered 0775 in trusted omarchyBin + 0755 earlier PATH decoy executes NEITHER
      rmSync(log, { force: true });
      chmodSync(join(omarchyBin, 'omarchy-launch-tui'), 0o775);
      expect(resolveTool('omarchy-launch-tui', { PATH: decoyDir }, fakeHome, [sysDir])).toBeUndefined();
      process.env.HOME = fakeHome;
      process.env.PATH = decoyDir;
      rmSync(join(decoyDir, 'hyprctl'));
      const errFail: string[] = [];
      expect({ code: await focusOrLaunch({ extra: [] }, (s) => errFail.push(s)), err: errFail.join(''), lines: lines() }).toEqual({
        code: 1,
        err: NO_TERMINAL_LINE,
        lines: [],
      });
      // Group-writable 0775 in untrusted PATH dir with no other candidate also returns undefined (no bare-name fallback)
      chmodSync(join(decoyDir, 'omarchy-launch-tui'), 0o775);
      expect(resolveTool('omarchy-launch-tui', { PATH: decoyDir }, join(dir, 'empty-home'), [sysDir])).toBeUndefined();

      // (b) non-executable (0644), owner-non-exec with other-exec (0601), root-owned 0700 for non-root caller, and other-uid candidates are rejected
      const permDir = join(dir, 'perm');
      mkdirSync(permDir);
      const cand = join(permDir, 'hyprctl');
      writeFileSync(cand, '#!/bin/sh\nexit 0\n');
      chmodSync(cand, 0o644);
      expect(resolveTool('hyprctl', { PATH: permDir }, fakeHome, [])).toBeUndefined();
      chmodSync(cand, 0o601);
      expect(resolveTool('hyprctl', { PATH: permDir }, fakeHome, [])).toBeUndefined();
      chmodSync(cand, 0o755);
      const uidSpy = process.getuid ? vi.spyOn(process, 'getuid').mockReturnValue(1000) : undefined;
      try {
        expect(resolveTool('hyprctl', { PATH: permDir }, fakeHome, [], () => ({ isFile: () => true, mode: 0o100700, uid: 0 }))).toBeUndefined();
        expect(resolveTool('hyprctl', { PATH: permDir }, fakeHome, [], () => ({ isFile: () => true, mode: 0o100755, uid: 2000 }))).toBeUndefined();
        expect(resolveTool('hyprctl', { PATH: permDir }, fakeHome, [], () => ({ isFile: () => true, mode: 0o100755, uid: 0 }))).toBe(realpathSync(cand));
      } finally {
        uidSpy?.mockRestore();
      }
    } finally {
      for (const [k, v] of Object.entries(savedEnv)) {
        if (v === undefined) delete process.env[k];
        else process.env[k] = v;
      }
    }
  });

  it('17: WHEN omarchy-launch-tui is non-executable (EACCES) or exits non-zero before probeMs THEN focusOrLaunch falls back to xdg-terminal-exec, while exit 0 or staying alive past probeMs succeeds without fallback, and when both fail it prints NO_TERMINAL_LINE and returns 1 (#1268 point 5)', async () => {
    const fast = { probeMs: 60 };
    fake('xdg-terminal-exec', `echo "xdg $*" >> '${log}'`);
    // EACCES / non-executable fallback
    fake('omarchy-launch-tui', `echo "tui $*" >> '${log}'`);
    chmodSync(join(bin, 'omarchy-launch-tui'), 0o644);
    expect(await focusOrLaunch({ extra: [] }, undefined, undefined, 'linux', fast)).toBe(0);
    await vi.waitFor(() => expect(lines()).toEqual(['xdg --app-id=org.omarchy.snote -e snote']), { timeout: 2500 });
    // immediate exit 127 fallback (missing setsid/uwsm-app)
    rmSync(log, { force: true });
    fake('omarchy-launch-tui', 'exit 127');
    expect(await focusOrLaunch({ extra: ['--new'] }, undefined, undefined, 'linux', fast)).toBe(0);
    await vi.waitFor(() => expect(lines()).toEqual(['xdg --app-id=org.omarchy.snote -e snote --new']), { timeout: 2500 });
    // immediate exit 1 fallback (uwsm-app failure before terminal hand-off)
    rmSync(log, { force: true });
    fake('omarchy-launch-tui', 'exit 1');
    expect(await focusOrLaunch({ extra: [] }, undefined, undefined, 'linux', fast)).toBe(0);
    await vi.waitFor(() => expect(lines()).toEqual(['xdg --app-id=org.omarchy.snote -e snote']), { timeout: 2500 });
    // exit 0 (pinned omarchy-launch-tui setsid fork-and-exit success) -> no fallback
    rmSync(log, { force: true });
    fake('omarchy-launch-tui', `echo "tui $*" >> '${log}'\nexit 0`);
    expect(await focusOrLaunch({ extra: [] }, undefined, undefined, 'linux', fast)).toBe(0);
    await vi.waitFor(() => expect(lines()).toEqual(['tui snote']), { timeout: 2500 });
    // stays alive past probeMs (long-lived terminal) -> succeeds without fallback
    rmSync(log, { force: true });
    const pidFile = join(dir, 'probe-tui.pid');
    fake('omarchy-launch-tui', `echo "tui-live $*" >> '${log}'\necho $$ > '${pidFile}'\nexec /bin/sleep 5`);
    try {
      expect(await focusOrLaunch({ extra: [] }, undefined, undefined, 'linux', fast)).toBe(0);
      await vi.waitFor(() => expect(lines()).toEqual(['tui-live snote']), { timeout: 2500 });
    } finally {
      const pid = existsSync(pidFile) ? Number(readFileSync(pidFile, 'utf8').trim()) : 0;
      if (pid > 0) {
        try { process.kill(pid); } catch { /* already gone */ }
      }
    }
    // both exit non-zero before probeMs -> NO_TERMINAL_LINE and exit 1
    fake('omarchy-launch-tui', 'exit 127');
    fake('xdg-terminal-exec', 'exit 1');
    const err: string[] = [];
    expect({ code: await focusOrLaunch({ extra: [] }, (s) => err.push(s), undefined, 'linux', fast), err: err.join('') }).toEqual({ code: 1, err: NO_TERMINAL_LINE });
  });

  it('18: WHEN platform is not linux (e.g. darwin) THEN focusOrLaunch exits 1 with LINUX_ONLY_LINE without spawning hyprctl or any terminal launcher, while usage still exits 2 (#1268 point 7)', async () => {
    setPlatform('darwin');
    fakeHyprctl(JSON.stringify([SNOTE]));
    fake('omarchy-launch-tui', `echo "launch $*" >> '${log}'`);
    const err: string[] = [];
    expect({ code: await focusOrLaunch({ extra: [] }, (s) => err.push(s)), err: err.join(''), lines: lines() }).toEqual({
      code: 1,
      err: LINUX_ONLY_LINE,
      lines: [],
    });
    const usageErr: string[] = [];
    expect({ code: await focusOrLaunch('usage', (s) => usageErr.push(s)), err: usageErr.join('') }).toEqual({
      code: 2,
      err: USAGE_LINE,
    });
  });

  it('19: WHEN focusOrLaunch uses its default stderr writer twice THEN process.stderr.write is wrapped once, not re-wrapped on each call (#1268 point 8)', async () => {
    const origWrite = process.stderr.write;
    const chunks: string[] = [];
    const mock = ((chunk: unknown) => {
      chunks.push(String(chunk));
      return true;
    }) as typeof process.stderr.write;
    process.stderr.write = mock;
    try {
      expect(await focusOrLaunch('usage')).toBe(2);
      const afterFirst = process.stderr.write;
      expect(afterFirst).not.toBe(mock);
      expect(await focusOrLaunch('usage')).toBe(2);
      expect(process.stderr.write).toBe(afterFirst);
      expect(chunks).toEqual([USAGE_LINE, USAGE_LINE]);
    } finally {
      process.stderr.write = origWrite;
    }
  });

  describe('the bundled CLI', () => {
    let bundleDir: string;
    let outfile: string;
    let linuxPreload: string;
    let darwinPreload: string;
    const spawnBundle = (args: string[], opts: { env: NodeJS.ProcessEnv; cwd: string; timeout?: number }, targetPlatform: 'linux' | 'darwin' = 'linux') => {
      const preload = HOST_PLATFORM === targetPlatform ? [] : ['--import', pathToFileURL(targetPlatform === 'linux' ? linuxPreload : darwinPreload).href];
      return spawnSync(process.execPath, [...preload, outfile, ...args], { encoding: 'utf8', ...opts });
    };
    beforeAll(async () => {
      bundleDir = mkdtempSync(join(tmpdir(), 'snote-focus-launch-bundle-'));
      outfile = join(bundleDir, 'snote.js');
      linuxPreload = join(bundleDir, 'linux-platform.mjs');
      darwinPreload = join(bundleDir, 'darwin-platform.mjs');
      writeFileSync(linuxPreload, "Object.defineProperty(process, 'platform', { value: 'linux' });\n");
      writeFileSync(darwinPreload, "Object.defineProperty(process, 'platform', { value: 'darwin' });\n");
      await bundle({ entry: 'src/cli/index.ts', outfile });
    }, 20000);
    afterAll(() => {
      rmSync(bundleDir, { recursive: true, force: true });
    });

    it('7: WHEN the bundle of src/cli/index.ts runs `--focus-or-launch` THEN on linux it focuses an exact-class window and exits 0; with an extra word it exits 2 and runs nothing; on darwin it exits 1 with LINUX_ONLY_LINE and runs nothing', () => {
      fakeHyprctl(JSON.stringify([...HOSTILE, SNOTE]));
      const env = { PATH: bin, HOME: home, XDG_DATA_HOME: join(dir, 'xdg-data'), XDG_CACHE_HOME: join(dir, 'xdg-cache'), XDG_STATE_HOME: join(dir, 'xdg-state'), XDG_CONFIG_HOME: join(dir, 'xdg-config') };
      const ok = spawnBundle(['--focus-or-launch'], { env, cwd: dir }, 'linux');
      expect({ status: ok.status, lines: lines() }).toEqual({ status: 0, lines: ['hyprctl clients -j', 'hyprctl dispatch hl.dsp.focus({ window = "address:0xabc123" })'] });
      rmSync(log, { force: true });
      const bad = spawnBundle(['--focus-or-launch', '--data-dir', '/x'], { env, cwd: dir }, 'linux');
      expect({ status: bad.status, stderr: bad.stderr, lines: lines() }).toEqual({ status: 2, stderr: USAGE_LINE, lines: [] });
      const nonLinux = spawnBundle(['--focus-or-launch'], { env, cwd: dir }, 'darwin');
      expect({ status: nonLinux.status, stderr: nonLinux.stderr, lines: lines() }).toEqual({ status: 1, stderr: LINUX_ONLY_LINE, lines: [] });
    }, 12000);

    it('8: WHEN the bundle runs `--focus-or-launch` with no exact-class window and a stand-in omarchy-launch-tui that keeps running for 6 s THEN the CLI exits 0 within 5 s and the stand-in was started', async () => {
      fakeHyprctl(JSON.stringify(HOSTILE));
      const pidFile = join(dir, 'tui.pid');
      fake('omarchy-launch-tui', `echo "tui $*" >> '${log}'\necho $$ > '${pidFile}'\nexec /bin/sleep 6`);
      const env = { PATH: bin, HOME: home, XDG_DATA_HOME: join(dir, 'xdg-data'), XDG_CACHE_HOME: join(dir, 'xdg-cache'), XDG_STATE_HOME: join(dir, 'xdg-state'), XDG_CONFIG_HOME: join(dir, 'xdg-config') };
      const run = spawnBundle(['--focus-or-launch'], { env, cwd: dir, timeout: 5000 }, 'linux');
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

    it('12: #1032 WHEN the bundle runs `--focus-or-launch --new` with an open window and a running account THEN it focuses the window and writes a 0600 new-note.request; without `--new` no request is written; without a running instance it warns on stderr', () => {
      fakeHyprctl(JSON.stringify([...HOSTILE, SNOTE]));
      fake('omarchy-launch-tui', `echo "launch $*" >> '${log}'`);
      const xdgData = join(dir, 'xdg-data');
      const dataDir = join(xdgData, 'snote');
      const acct = join(dataDir, 'a@b.c');
      const reqPath = join(acct, 'new-note.request');
      mkdirSync(acct, { recursive: true });
      writeFileSync(join(dataDir, 'auth.json'), JSON.stringify({ email: 'a@b.c', token: 't' }));
      const env = { PATH: bin, HOME: home, XDG_DATA_HOME: xdgData, XDG_CACHE_HOME: join(dir, 'xdg-cache'), XDG_STATE_HOME: join(dir, 'xdg-state'), XDG_CONFIG_HOME: join(dir, 'xdg-config') };
      const sleeper = spawn('/bin/sleep', ['30'], { stdio: 'ignore' });
      sleeper.unref();
      try {
        writeFileSync(join(acct, 'instance.lock'), String(sleeper.pid));
        // With --new: focuses and delivers new-note.request (regular 0600 file, valid JSON, no stderr)
        const withNew = spawnBundle(['--focus-or-launch', '--new'], { env, cwd: dir }, 'linux');
        const st = lstatSync(reqPath);
        const payload = JSON.parse(readFileSync(reqPath, 'utf8')) as { v: number; t: number };
        expect({
          status: withNew.status,
          stderr: withNew.stderr,
          lines: lines(),
          isFile: st.isFile(),
          isSymlink: st.isSymbolicLink(),
          mode: st.mode & 0o777,
          v: payload.v,
          hasTime: typeof payload.t === 'number',
        }).toEqual({
          status: 0,
          stderr: '',
          lines: ['hyprctl clients -j', 'hyprctl dispatch hl.dsp.focus({ window = "address:0xabc123" })'],
          isFile: true,
          isSymlink: false,
          mode: 0o600,
          v: 1,
          hasTime: true,
        });

        // Without --new: focuses only and writes NO new-note.request
        rmSync(reqPath);
        rmSync(log, { force: true });
        const withoutNew = spawnBundle(['--focus-or-launch'], { env, cwd: dir }, 'linux');
        expect({ status: withoutNew.status, stderr: withoutNew.stderr, lines: lines(), exists: existsSync(reqPath) }).toEqual({
          status: 0,
          stderr: '',
          lines: ['hyprctl clients -j', 'hyprctl dispatch hl.dsp.focus({ window = "address:0xabc123" })'],
          exists: false,
        });

        // With --new but no live instance lock: focuses, writes nothing, reports one plain line on stderr
        rmSync(join(acct, 'instance.lock'));
        rmSync(log, { force: true });
        const noLock = spawnBundle(['--focus-or-launch', '--new'], { env, cwd: dir }, 'linux');
        expect({ status: noLock.status, stderr: noLock.stderr, lines: lines(), exists: existsSync(reqPath) }).toEqual({
          status: 0,
          stderr: NO_NEW_NOTE_LINE,
          lines: ['hyprctl clients -j', 'hyprctl dispatch hl.dsp.focus({ window = "address:0xabc123" })'],
          exists: false,
        });
      } finally {
        sleeper.kill();
      }
    }, 12000);

    it('13: #1032 WHEN symlinks sit at new-note.request, new-note.request.tmp, instance.lock or the data dir THEN `--focus-or-launch --new` never writes through any symlink and keeps 0600 mode', () => {
      fakeHyprctl(JSON.stringify([SNOTE]));
      const xdgData = join(dir, 'xdg-data');
      const dataDir = join(xdgData, 'snote');
      const acct = join(dataDir, 'a@b.c');
      const reqPath = join(acct, 'new-note.request');
      const victim = join(dir, 'victim.txt');
      mkdirSync(acct, { recursive: true });
      writeFileSync(join(dataDir, 'auth.json'), JSON.stringify({ email: 'a@b.c', token: 't' }));
      writeFileSync(victim, 'victim-original');
      chmodSync(victim, 0o644);
      const env = { PATH: bin, HOME: home, XDG_DATA_HOME: xdgData, XDG_CACHE_HOME: join(dir, 'xdg-cache'), XDG_STATE_HOME: join(dir, 'xdg-state'), XDG_CONFIG_HOME: join(dir, 'xdg-config') };
      const sleeper = spawn('/bin/sleep', ['30'], { stdio: 'ignore' });
      sleeper.unref();
      try {
        writeFileSync(join(acct, 'instance.lock'), String(sleeper.pid));
        symlinkSync(victim, reqPath);
        symlinkSync(victim, `${reqPath}.tmp`);
        const run1 = spawnBundle(['--focus-or-launch', '--new'], { env, cwd: dir }, 'linux');
        const st = lstatSync(reqPath);
        expect({
          status: run1.status,
          stderr: run1.stderr,
          victimText: readFileSync(victim, 'utf8'),
          victimMode: statSync(victim).mode & 0o777,
          isFile: st.isFile(),
          isSymlink: st.isSymbolicLink(),
          mode: st.mode & 0o777,
          tmpLeft: existsSync(`${reqPath}.tmp`),
        }).toEqual({
          status: 0,
          stderr: '',
          victimText: 'victim-original',
          victimMode: 0o644,
          isFile: true,
          isSymlink: false,
          mode: 0o600,
          tmpLeft: false,
        });

        // Symlinked instance.lock is refused (no new-note.request written)
        rmSync(reqPath);
        rmSync(join(acct, 'instance.lock'));
        const pidTarget = join(dir, 'pid.txt');
        writeFileSync(pidTarget, String(sleeper.pid));
        symlinkSync(pidTarget, join(acct, 'instance.lock'));
        const run2 = spawnBundle(['--focus-or-launch', '--new'], { env, cwd: dir }, 'linux');
        expect({ status: run2.status, stderr: run2.stderr, exists: existsSync(reqPath) }).toEqual({
          status: 0,
          stderr: NO_NEW_NOTE_LINE,
          exists: false,
        });

        // Symlinked dataDir is refused before reading auth or writing new-note.request
        const xdgLink = join(dir, 'xdg-link');
        mkdirSync(xdgLink);
        const realTarget = join(dir, 'real-snote');
        const realAcct = join(realTarget, 'a@b.c');
        mkdirSync(realAcct, { recursive: true });
        writeFileSync(join(realTarget, 'auth.json'), JSON.stringify({ email: 'a@b.c', token: 't' }));
        writeFileSync(join(realAcct, 'instance.lock'), String(sleeper.pid));
        symlinkSync(realTarget, join(xdgLink, 'snote'));
        const run3 = spawnBundle(['--focus-or-launch', '--new'], { env: { ...env, XDG_DATA_HOME: xdgLink }, cwd: dir }, 'linux');
        expect({ status: run3.status, stderr: run3.stderr, exists: existsSync(join(realAcct, 'new-note.request')) }).toEqual({
          status: 0,
          stderr: NO_NEW_NOTE_LINE,
          exists: false,
        });
      } finally {
        sleeper.kill();
      }
    }, 12000);

    it('20: WHEN the bundle runs `--focus-or-launch` with neither omarchy-launch-tui nor xdg-terminal-exec on PATH THEN it exits 1 and writes NO_TERMINAL_LINE to stderr (#1268 point 6)', () => {
      fakeHyprctl(JSON.stringify(HOSTILE));
      const env = { PATH: bin, HOME: home, XDG_DATA_HOME: join(dir, 'xdg-data'), XDG_CACHE_HOME: join(dir, 'xdg-cache'), XDG_STATE_HOME: join(dir, 'xdg-state'), XDG_CONFIG_HOME: join(dir, 'xdg-config') };
      const run = spawnBundle(['--focus-or-launch'], { env, cwd: dir, timeout: 5000 }, 'linux');
      expect({ status: run.status, stderr: run.stderr }).toEqual({ status: 1, stderr: NO_TERMINAL_LINE });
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
