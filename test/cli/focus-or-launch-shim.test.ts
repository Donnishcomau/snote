// #1349: with no snote window open, the launcher opens the shim of the install it runs from by its path (as the bar
// and the update hand-off do), never a `snote` found first on PATH. Each stand-in terminal launcher runs the words it got,
// so the test sees which snote actually started: the shim, or the PATH decoy.
import { copyFileSync, chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { focusOrLaunch } from '../../src/core/focus-or-launch';
import { launchTarget, type InstallKind } from '../../src/core/install-kind';
import { pluginHandOffArgv } from '../../src/core/update-handoff';
import { PIN, pinDir, sha256 } from '../helpers/omarchy-pin';
import { restorePlatform, setPlatform } from '../helpers/platform';

let dir: string;
let bin: string;
let home: string;
let log: string;
const saved = { path: process.env.PATH, home: process.env.HOME, xdg: process.env.XDG_DATA_HOME, entry: process.argv[1] };

function exe(file: string, body: string): void {
  mkdirSync(join(file, '..'), { recursive: true });
  writeFileSync(file, `#!/bin/sh\n${body}\n`);
  chmodSync(file, 0o755);
}

function lines(): string[] {
  return existsSync(log) ? readFileSync(log, 'utf8').split('\n').filter((l) => l !== '') : [];
}

/** Makes `kind` the running install: process.argv[1] is a real file where installKind() files that kind. */
function runAs(kind: 'plugin' | 'direct' | 'unknown'): void {
  const data = join(dir, 'data');
  const entry = { plugin: join(data, 'omarchy-snote-plugin', 'app', 'snote.js'), direct: join(home, '.local', 'share', 'snote-app', 'app', 'cli.js'), unknown: join(dir, 'elsewhere', 'cli.js') }[kind];
  mkdirSync(join(entry, '..'), { recursive: true });
  writeFileSync(entry, '');
  process.env.XDG_DATA_HOME = data;
  process.argv[1] = entry;
}

beforeEach(() => {
  setPlatform('linux');
  dir = mkdtempSync(join(tmpdir(), 'snote-launch-shim-'));
  bin = join(dir, 'bin');
  home = join(dir, 'home');
  log = join(dir, 'log');
  mkdirSync(bin);
  mkdirSync(join(dir, 'data'));
  exe(join(bin, 'hyprctl'), 'echo "[]"');
  exe(join(bin, 'snote'), `echo decoy "$@" >> '${log}'`);
  exe(join(home, '.local', 'bin', 'snote'), `echo shim "$@" >> '${log}'`);
  process.env.PATH = bin;
  process.env.HOME = home;
});

afterEach(() => {
  restorePlatform();
  process.env.PATH = saved.path;
  process.env.HOME = saved.home;
  if (saved.xdg === undefined) delete process.env.XDG_DATA_HOME;
  else process.env.XDG_DATA_HOME = saved.xdg;
  process.argv[1] = saved.entry as string;
  rmSync(dir, { recursive: true, force: true });
});

describe('#1349 the cold launch opens the shim by its path', () => {
  it('1: WHEN the plugin install launches with no snote window, a decoy snote first on PATH and a shim at ~/.local/bin/snote THEN omarchy-launch-tui gets the shim path as its first word, with and without --new, and only the shim runs', async () => {
    runAs('plugin');
    exe(join(bin, 'omarchy-launch-tui'), `echo "launch $*" >> '${log}'\nexec "$@"`);
    const shim = join(home, '.local', 'bin', 'snote');
    for (const [extra, want] of [[[], [`launch ${shim}`, 'shim']], [['--new'], [`launch ${shim} --new`, 'shim --new']]] as const) {
      rmSync(log, { force: true });
      expect(await focusOrLaunch({ extra: [...extra] })).toBe(0);
      await vi.waitFor(() => expect(lines()).toEqual(want), { timeout: 2500 });
    }
  });

  it('2: WHEN the direct install launches with only xdg-terminal-exec on PATH, next to the decoy THEN xdg-terminal-exec gets --app-id=org.omarchy.snote -e <shim path> --new and only the shim runs', async () => {
    runAs('direct');
    exe(join(bin, 'xdg-terminal-exec'), `echo "xdg $*" >> '${log}'\nshift 2\nexec "$@"`);
    const shim = join(home, '.local', 'bin', 'snote');
    expect(await focusOrLaunch({ extra: ['--new'] })).toBe(0);
    await vi.waitFor(() => expect(lines()).toEqual([`xdg --app-id=org.omarchy.snote -e ${shim} --new`, 'shim --new']), { timeout: 2500 });
  });

  it('3: WHEN launchTarget is read for every install kind THEN plugin, direct and binary give <home>/.local/bin/snote and the other four give snote; an unknown install still launches snote from PATH', async () => {
    const kinds: InstallKind[] = ['plugin', 'direct', 'binary', 'homebrew', 'package', 'dev', 'unknown'];
    expect(Object.fromEntries(kinds.map((k) => [k, launchTarget(k, '/H')]))).toEqual({ plugin: '/H/.local/bin/snote', direct: '/H/.local/bin/snote', binary: '/H/.local/bin/snote', homebrew: 'snote', package: 'snote', dev: 'snote', unknown: 'snote' });
    runAs('unknown');
    exe(join(bin, 'omarchy-launch-tui'), `echo "launch $*" >> '${log}'\nexec "$@"`);
    expect(await focusOrLaunch({ extra: [] })).toBe(0);
    await vi.waitFor(() => expect(lines()).toEqual(['launch snote', 'decoy']), { timeout: 2500 });
  });

  it('4: WHEN launchTarget(plugin) is compared with the update hand-off and BarWidget.qml THEN all three name the same shim, <home>/.local/bin/snote', () => {
    const target = launchTarget('plugin', '/H');
    expect(pluginHandOffArgv('/H', {})[1]).toContain(`'${target}' --focus-or-launch`);
    expect(readFileSync(join(process.cwd(), 'BarWidget.qml'), 'utf8')).toContain('readonly property string snoteShim: Quickshell.env("HOME") + "/.local/bin/snote"');
    expect(target).toBe('/H/.local/bin/snote');
  });
});

describe.skipIf(process.platform !== 'linux')('#1349 the shim path through the pinned omarchy-launch-tui', () => {
  it('5: WHEN the plugin install launches through the PINNED omarchy-launch-tui THEN the script asks the terminal for class org.omarchy.snote running the shim path', async () => {
    runAs('plugin');
    const pinned = join(pinDir(), 'bin', 'omarchy-launch-tui');
    expect(existsSync(pinned), `omarchy pin missing at ${pinDir()}: fetch it as check.yml does (tag ${PIN.tag})`).toBe(true);
    expect(sha256(pinned)).toBe(PIN.scripts['omarchy-launch-tui']);
    copyFileSync(pinned, join(bin, 'omarchy-launch-tui'));
    chmodSync(join(bin, 'omarchy-launch-tui'), 0o755);
    const realBasename = spawnSync('sh', ['-c', 'command -v basename'], { encoding: 'utf8', env: { PATH: saved.path } }).stdout.trim();
    expect(realBasename).not.toBe('');
    symlinkSync(realBasename, join(bin, 'basename'));
    exe(join(bin, 'setsid'), 'exec "$@"');
    exe(join(bin, 'uwsm-app'), '[ "$1" = -- ] && shift\nexec "$@"');
    exe(join(bin, 'xdg-terminal-exec'), `echo "xdg-terminal-exec $*" >> '${log}'`);
    expect(await focusOrLaunch({ extra: ['--new'] })).toBe(0);
    await vi.waitFor(() => expect(lines()).toEqual([`xdg-terminal-exec --app-id=org.omarchy.snote -e ${join(home, '.local', 'bin', 'snote')} --new`]), { timeout: 2500 });
  });
});
