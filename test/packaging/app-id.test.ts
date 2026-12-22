// #2: single window class (org.omarchy.snote), launch-or-focus, and second-writer lock guard.

import { afterEach, beforeEach, describe, it, expect, vi } from 'vitest';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { main } from '../../src/cli/main';
import { acquireInstanceLock } from '../../src/core/instance-lock';
import { APP_CLASS, focusOrLaunch, focusOrLaunchRequest, type FocusOrLaunchRequest } from '../../src/core/focus-or-launch';
import { restorePlatform, setPlatform } from '../helpers/platform';

const ROOT = process.cwd();
const GENERIC_DESKTOP = 'packaging/snote.desktop';
const LAUNCH_FILES = [
  GENERIC_DESKTOP,
  'BarWidget.qml',
  'README.md',
  'src/core/update-handoff.ts',
] as const;
// What may stand right before `--focus-or-launch`: the bar and the update hand-off run the shim setup installed by its
// path (never a `snote` found on PATH); the desktop entries and README run `snote`.
const FOCUS_PREFIXES: Record<string, string[]> = {
  'BarWidget.qml': ['root.shellEscapeSingleQuoted(root.snoteShim) + "\' ', 'q(shim) + " '],
  'src/core/update-handoff.ts': ['${shim} '],
};

let savedTestHome: string | undefined;
let testHomeDir: string;

beforeEach(() => {
  testHomeDir = mkdtempSync(join(tmpdir(), 'snote-app-class-home-'));
  savedTestHome = process.env.HOME;
  process.env.HOME = testHomeDir;
});

afterEach(() => {
  if (savedTestHome === undefined) delete process.env.HOME;
  else process.env.HOME = savedTestHome;
  rmSync(testHomeDir, { recursive: true, force: true });
});

// Runs the launcher with no snote window open and the given terminal launcher as the only one on PATH; returns the
// words that terminal launcher received.
async function launchedWords(request: FocusOrLaunchRequest, terminal: 'omarchy-launch-tui' | 'xdg-terminal-exec'): Promise<string[]> {
  const bin = mkdtempSync(join(tmpdir(), 'snote-app-class-launch-'));
  const home = join(bin, 'home');
  const log = join(bin, 'log');
  const savedPath = process.env.PATH;
  const savedHome = process.env.HOME;
  try {
    setPlatform('linux');
    mkdirSync(home);
    writeFileSync(join(bin, 'hyprctl'), '#!/bin/sh\necho "[]"\n', { mode: 0o755 });
    writeFileSync(join(bin, terminal), `#!/bin/sh\necho "$*" > '${log}'\n`, { mode: 0o755 });
    process.env.PATH = bin;
    process.env.HOME = home;
    expect(await focusOrLaunch(request, undefined, undefined, 'linux', { home, sysDirs: [] })).toBe(0);
    await vi.waitFor(() => expect(existsSync(log) && readFileSync(log, 'utf8').endsWith('\n')).toBe(true), { timeout: 2500 });
    return readFileSync(log, 'utf8').trim().split(' ');
  } finally {
    restorePlatform();
    if (savedPath === undefined) delete process.env.PATH;
    else process.env.PATH = savedPath;
    if (savedHome === undefined) delete process.env.HOME;
    else process.env.HOME = savedHome;
    rmSync(bin, { recursive: true, force: true });
  }
}

function execLines(relPath: string): string[] {
  return readFileSync(join(ROOT, relPath), 'utf8')
    .split('\n')
    .filter((line) => line.startsWith('Exec='));
}

function argsAfterLastSnote(execLine: string): string[] {
  const words = execLine.slice('Exec='.length).trim().split(/\s+/);
  const idx = words.lastIndexOf('snote');
  expect(idx, execLine).toBeGreaterThanOrEqual(0);
  return words.slice(idx + 1);
}

describe('single app id and launch-or-focus', () => {
  it('1: WHEN the desktop entry is read THEN it has one Exec= line with the expected launch command', () => {
    expect(execLines(GENERIC_DESKTOP)).toEqual(['Exec=snote --focus-or-launch']);
  });

  it('2: WHEN every launch surface is read THEN none uses TUI.float, TUI.tile or omarchy-launch-or-focus, every --app-id is org.omarchy.snote, the launcher starts omarchy-launch-tui with its launch target (#1349: launchTarget) as its first word and xdg-terminal-exec with --app-id=APP_CLASS (org.omarchy.snote), and every --focus-or-launch runs snote or the installed shim', () => {
    let focusCount = 0;

    for (const file of LAUNCH_FILES) {
      const text = readFileSync(join(ROOT, file), 'utf8');
      expect(text, file).not.toContain('TUI.float');
      expect(text, file).not.toContain('TUI.tile');

      for (const match of text.matchAll(/--app-id=([^\s"'`;]*)/g)) {
        expect(match[1], `${file}: ${match[0]}`).toBe('org.omarchy.snote');
      }

      expect(text, file).not.toContain('omarchy-launch-or-focus');
      for (const match of text.matchAll(/--focus-or-launch/g)) {
        focusCount += 1;
        const before = text.slice(0, match.index);
        expect((FOCUS_PREFIXES[file] ?? ['snote ']).some((p) => before.endsWith(p)), `${file}: ${text.slice(Math.max(0, (match.index ?? 0) - 60), match.index)}--focus-or-launch`).toBe(true);
      }
    }

    expect(focusCount).toBeGreaterThan(0);
    const launcher = readFileSync(join(ROOT, 'src/core/focus-or-launch.ts'), 'utf8');
    expect(APP_CLASS).toBe('org.omarchy.snote');
    expect(launcher.match(/spawnDetached\('omarchy-launch-tui', \[target, \.\.\.request\.extra\]\)/g)).toHaveLength(1);
    expect(launcher.match(/spawnDetached\('xdg-terminal-exec', \[`--app-id=\$\{APP_CLASS\}`, '-e', target, \.\.\.request\.extra\]\)/g)).toHaveLength(1);
    expect(launcher.match(/const target = launchTarget\(runningInstallKind\(\), os\.homedir\(\)\);/g)).toHaveLength(1);
  });

  it('3: WHEN README.md is read THEN the hotkey binding uses snote --focus-or-launch', () => {
    const readme = readFileSync(join(ROOT, 'README.md'), 'utf8');
    expect(readme).toContain('snote --focus-or-launch');
    expect(readme).not.toContain('SUPER + SHIFT + N');
  });

  it('4: WHEN each desktop Exec runs the launcher and the words it passes after snote (to omarchy-launch-tui as its first word snote, to xdg-terminal-exec after --app-id=org.omarchy.snote -e) go to main() against a held instance lock THEN main() exits non-zero, logs the lock refusal, and leaves the account folder unchanged', async () => {
    for (const desktop of [GENERIC_DESKTOP]) {
      const lines = execLines(desktop);
      expect(lines, desktop).toHaveLength(1);
      expect(argsAfterLastSnote(lines[0] ?? ''), desktop).toEqual(['--focus-or-launch']);
      const request = focusOrLaunchRequest(argsAfterLastSnote(lines[0] ?? ''));
      expect(request, desktop).toEqual({ extra: [] });
      const tui = await launchedWords(request as FocusOrLaunchRequest, 'omarchy-launch-tui');
      const xdg = await launchedWords(request as FocusOrLaunchRequest, 'xdg-terminal-exec');
      expect(tui[0], desktop).toBe('snote');
      expect(xdg.slice(0, 3), desktop).toEqual(['--app-id=org.omarchy.snote', '-e', 'snote']);
      const argv = tui.slice(1);
      expect(xdg.slice(3), desktop).toEqual(argv);

      const xdgRoot = mkdtempSync(join(tmpdir(), 'snote-app-class-'));
      const dataDir = join(xdgRoot, 'snote');
      const acctDir = join(dataDir, 'a@b.c');
      const prevXdg = process.env.XDG_DATA_HOME;
      let lock: ReturnType<typeof acquireInstanceLock> | undefined;

      try {
        mkdirSync(acctDir, { recursive: true });
        writeFileSync(join(dataDir, 'auth.json'), JSON.stringify({ email: 'a@b.c', token: 'tok' }));
        lock = acquireInstanceLock(acctDir);
        const filesBefore = readdirSync(acctDir).sort();

        process.env.XDG_DATA_HOME = xdgRoot;
        const logged: string[] = [];
        const io = { log: (text: string) => { logged.push(text); } };

        let exitCode: number | undefined;
        const exitSpy = vi.spyOn(process, 'exit').mockImplementation(((code?: number | string | null) => {
          exitCode = code === undefined || code === null ? 0 : Number(code);
          throw new Error(`process.exit:${exitCode}`);
        }) as never);

        let result: number | undefined;
        try {
          result = await main(argv, io);
        } catch (err: unknown) {
          if (err instanceof Error && err.message.startsWith('process.exit:')) {
            result = exitCode;
          } else {
            throw err;
          }
        } finally {
          exitSpy.mockRestore();
        }

        expect(typeof result, desktop).toBe('number');
        expect(result, desktop).not.toBe(0);
        const combined = logged.join('\n');
        expect(combined, desktop).toContain('holds the instance lock');
        expect(combined, desktop).not.toContain('Email:');
        expect(readdirSync(acctDir).sort(), desktop).toEqual(filesBefore);
      } finally {
        if (prevXdg === undefined) {
          delete process.env.XDG_DATA_HOME;
        } else {
          process.env.XDG_DATA_HOME = prevXdg;
        }
        lock?.release();
        rmSync(xdgRoot, { recursive: true, force: true });
      }
    }
  });
});
