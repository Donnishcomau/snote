/**
 * #1087 (#434): packaging/omarchy/setup installs snote as a program. It uses a package's /usr/bin/snote when
 * one is there (here SNOTE_SETUP_PACKAGE, the test seam, names a root-owned non-symlink bash binary, invoked with
 * `-c env` so it also acts as the BUN_* probe) and downloads nothing;
 * otherwise it shows one screen and runs the installer the plugin ships (plugin-dist/update-helper) only after a y,
 * with every BUN_* variable removed (#1101). A declined or failed install leaves the user's shim, the plugin's old
 * build folder and snote's data folder as they were. The installer here is a stand-in that keeps the #1085 contract:
 * it refuses when ~/.local/bin/snote is there, and on success writes the direct shim (its marker line) and the app.
 * Runner: Linux only (stat -c, find -perm). Each case runs in its own mkdtemp sandbox; nothing touches the real HOME.
 */
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { chmodSync, copyFileSync, existsSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';

const SETUP = join(process.cwd(), 'packaging', 'omarchy', 'setup');
const BAR_UPDATE = join(process.cwd(), 'packaging', 'omarchy', 'bar-update');
const PLUGIN_MARKER = '# snote-omarchy-shim v1 (packaging/omarchy/setup) — safe to remove';
const DIRECT_MARKER = '# snote-direct-shim v1 (packaging/direct/install) — safe to remove';
const sha = (b: Buffer | string): string => createHash('sha256').update(b).digest('hex');

const INSTALLER = `#!/usr/bin/env bash
env > "$HOME/installer-env"
[ ! -e "$HOME/.local/bin/snote" ] || { echo "snote install: snote is already installed by the plugin: remove it first" >&2; exit 1; }
[ ! -f "$HOME/installer-fail" ] || exit 1
app="$HOME/.local/share/snote-app/app"
mkdir -p "$app" "$HOME/.local/bin"
printf '#!/bin/sh\\nenv > "$HOME/program-env"\\necho "snote 9.9.9"\\n' > "$app/snote"
chmod 755 "$app/snote"
echo 9.9.9 > "$app/VERSION"
printf '#!/bin/sh\\n${DIRECT_MARKER}\\nexec "%s/snote" "$@"\\n' "$app" > "$HOME/.local/bin/snote"
chmod 755 "$HOME/.local/bin/snote"
echo "snote 9.9.9 is installed: run snote"
`;

interface Box {
  root: string;
  home: string;
  xdg: string;
  clone: string;
  shim: string;
  dataFile: string;
  oldBuild: string;
}
let box: Box | undefined;
afterEach(() => {
  if (box) rmSync(box.root, { recursive: true, force: true });
  box = undefined;
});

function makeBox(opts: { pluginShim?: boolean; sums?: 'good' | 'bad' } = {}): Box {
  const root = mkdtempSync(join(tmpdir(), 'setup-binary-'));
  const home = join(root, 'home');
  const xdg = join(home, '.local', 'share');
  const clone = join(root, 'clone');
  mkdirSync(join(clone, 'packaging', 'omarchy'), { recursive: true });
  copyFileSync(SETUP, join(clone, 'packaging', 'omarchy', 'setup'));
  mkdirSync(join(clone, 'plugin-dist'), { recursive: true });
  writeFileSync(join(clone, 'plugin-dist', 'VERSION'), '9.9.9\n');
  writeFileSync(join(clone, 'plugin-dist', 'update-helper'), INSTALLER, { mode: 0o755 });
  if (opts.sums) {
    const h = opts.sums === 'good' ? sha(INSTALLER) : sha('another installer');
    writeFileSync(join(clone, 'SHA256SUMS'), `${h}  plugin-dist/update-helper\n${sha('9.9.9\n')}  plugin-dist/VERSION\n`);
  }
  const shim = join(home, '.local', 'bin', 'snote');
  mkdirSync(join(home, '.local', 'bin'), { recursive: true });
  if (opts.pluginShim) writeFileSync(shim, `#!/bin/sh\n${PLUGIN_MARKER}\nexec node old/cli.js "$@"\n`, { mode: 0o755 });
  // snote's data folder and the plugin's old Node build: neither may change
  const dataFile = join(xdg, 'snote', 'state.json');
  mkdirSync(join(xdg, 'snote'), { recursive: true });
  writeFileSync(dataFile, '{"notes":1}\n');
  const oldBuild = join(xdg, 'omarchy-snote-plugin', 'app', 'cli.js');
  mkdirSync(join(xdg, 'omarchy-snote-plugin', 'app'), { recursive: true });
  writeFileSync(oldBuild, 'old build\n');
  box = { root, home, xdg, clone, shim, dataFile, oldBuild };
  return box;
}

const baseEnv = (b: Box): Record<string, string> => ({ PATH: process.env.PATH ?? '/usr/bin:/bin', HOME: b.home, XDG_DATA_HOME: b.xdg, LC_ALL: 'C' });
const hostileEnv = (b: Box): Record<string, string> => ({ ...baseEnv(b), BUN_OPTIONS: `--preload ${join(b.root, 'evil.cjs')}`, BUN_BE_BUN: '1', BUN_CONFIG_X: 'y' });
function setup(b: Box, input: string, env: Record<string, string> = baseEnv(b), args: string[] = []) {
  return spawnSync('bash', [join(b.clone, 'packaging', 'omarchy', 'setup'), ...args], { env, input, encoding: 'utf8', timeout: 20000 });
}
const bunLines = (file: string): string[] => readFileSync(file, 'utf8').split('\n').filter((l) => l.startsWith('BUN_'));

function resolveRootBash(): string {
  for (const p of ['/usr/bin/bash', '/bin/bash']) {
    try {
      const l = lstatSync(p);
      if (l.isSymbolicLink()) continue;
      const s = statSync(p);
      if (s.isFile() && s.uid === 0 && (s.mode & 0o022) === 0 && (s.mode & 0o111) !== 0) return p;
    } catch { /* try next candidate */ }
  }
  throw new Error('no root-owned non-symlink bash binary found');
}

describe('setup installs snote as a program (#1087)', () => {
  it('1: WHEN the package path names a root-owned non-symlink program (bash) THEN setup downloads nothing, writes its marked shim that runs it with no BUN_* variable, and --check says installed; WHEN the path names a file the caller owns THEN setup does not use it', () => {
    const b = makeBox({ pluginShim: true });
    const pkgBin = resolveRootBash();
    const env = { ...baseEnv(b), SNOTE_SETUP_PACKAGE: pkgBin };
    const r = setup(b, '', env);
    expect(r.status).toBe(0);
    expect(r.stdout).toContain(`Using the installed snote package (${pkgBin}). Nothing was downloaded.`);
    expect(existsSync(join(b.home, 'installer-env'))).toBe(false);
    const text = readFileSync(b.shim, 'utf8');
    expect(text.split('\n')[1]).toBe(PLUGIN_MARKER);
    expect(text).toContain(`exec ${pkgBin} "$@"`);
    // run bash -c env through the package shim to prove HOME is intact and every BUN_* variable is stripped
    const run = spawnSync(b.shim, ['-c', 'env'], { env: hostileEnv(b), encoding: 'utf8' });
    expect(run.status).toBe(0);
    expect(run.stdout).toContain(`HOME=${b.home}`);
    expect(run.stdout.split('\n').filter((l) => l.startsWith('BUN_'))).toEqual([]);
    expect(setup(b, '', env, ['--check']).status).toBe(0);
    expect(readFileSync(b.dataFile, 'utf8')).toBe('{"notes":1}\n');
    // a program the caller owns is not a package: setup asks instead, and n leaves the shim as it is
    const own = join(b.root, 'own-snote');
    writeFileSync(own, '#!/bin/sh\necho own\n', { mode: 0o755 });
    chmodSync(own, 0o755);
    const shimBefore = readFileSync(b.shim);
    const mine = setup(b, 'n\n', { ...baseEnv(b), SNOTE_SETUP_PACKAGE: own });
    expect(mine.stdout).toContain('[y/N]');
    expect(mine.stdout).not.toContain('Using the installed snote package');
    expect(readFileSync(b.shim).equals(shimBefore)).toBe(true);
  });

  it('2: WHEN there is no package and the answer is n, empty or end of input THEN setup names the download, github.com and the signature check, asks [y/N], runs no installer and leaves the shim byte-identical', () => {
    for (const input of ['n\n', '\n', '', 'yes please\n']) {
      const b = makeBox({ pluginShim: true });
      const before = readFileSync(b.shim);
      const r = setup(b, input);
      expect(r.status).toBe(0);
      expect(r.stdout).toContain('snote needs its program, and it is not on this machine yet.');
      expect(r.stdout).toContain('github.com');
      expect(r.stdout).toContain('signature');
      expect(r.stdout).toContain('Download snote now? [y/N]');
      expect(r.stdout).toContain('Nothing was downloaded. Click the snote button again when you want it.');
      expect(existsSync(join(b.home, 'installer-env'))).toBe(false);
      expect(readFileSync(b.shim).equals(before)).toBe(true);
      expect(setup(b, '', baseEnv(b), ['--check']).status).toBe(1);
      rmSync(b.root, { recursive: true, force: true });
      box = undefined;
    }
  });

  it('3: WHEN the answer is y with BUN_OPTIONS and BUN_BE_BUN set THEN the shipped installer runs with no BUN_* variable, the plugin shim is replaced by the direct shim, the plugin folder is mode 0700, --check says installed, and the data folder and old build are unchanged', () => {
    const b = makeBox({ pluginShim: true, sums: 'good' });
    const r = setup(b, 'y\n', hostileEnv(b));
    expect(r.status).toBe(0);
    expect(r.stdout).toContain('snote 9.9.9 is installed: run snote');
    expect(bunLines(join(b.home, 'installer-env'))).toEqual([]);
    expect(existsSync(join(b.home, 'program-env'))).toBe(true);
    expect(bunLines(join(b.home, 'program-env'))).toEqual([]);
    expect(readFileSync(b.shim, 'utf8').split('\n')[1]).toBe(DIRECT_MARKER);
    expect(existsSync(join(b.xdg, 'omarchy-snote-plugin', 'shim.aside'))).toBe(false);
    expect(statSync(join(b.xdg, 'omarchy-snote-plugin')).mode & 0o777).toBe(0o700);
    expect(setup(b, '', baseEnv(b), ['--check']).status).toBe(0);
    expect(readFileSync(b.dataFile, 'utf8')).toBe('{"notes":1}\n');
    expect(readFileSync(b.oldBuild, 'utf8')).toBe('old build\n');
    // a second run: installed as a program, so no screen and no installer, and --version check still clears BUN_*
    rmSync(join(b.home, 'installer-env'));
    rmSync(join(b.home, 'program-env'));
    const again = setup(b, '', hostileEnv(b));
    expect(again.status).toBe(0);
    expect(again.stdout).not.toContain('[y/N]');
    expect(existsSync(join(b.home, 'installer-env'))).toBe(false);
    expect(existsSync(join(b.home, 'program-env'))).toBe(true);
    expect(bunLines(join(b.home, 'program-env'))).toEqual([]);
  });

  it('4: WHEN the answer is y and the installer fails THEN setup exits 1 and the plugin shim is back byte-identical, with the data folder unchanged', () => {
    const b = makeBox({ pluginShim: true });
    writeFileSync(join(b.home, 'installer-fail'), '');
    const before = readFileSync(b.shim);
    const r = setup(b, 'y\n');
    expect(r.status).toBe(1);
    expect(r.stderr).toContain('the snote program was not installed');
    expect(existsSync(join(b.home, 'installer-env'))).toBe(true);
    expect(existsSync(b.shim)).toBe(true);
    expect(readFileSync(b.shim).equals(before)).toBe(true);
    expect(existsSync(join(b.xdg, 'omarchy-snote-plugin', 'shim.aside'))).toBe(false);
    expect(readFileSync(b.dataFile, 'utf8')).toBe('{"notes":1}\n');
  });

  it('5: WHEN the clone SHA256SUMS does not match plugin-dist/update-helper, or --verified-update has no SHA256SUMS THEN setup refuses after the y, runs no installer and leaves the shim byte-identical', () => {
    const bad = makeBox({ pluginShim: true, sums: 'bad' });
    const before = readFileSync(bad.shim);
    const r = setup(bad, 'y\n');
    expect(r.status).toBe(1);
    expect(r.stderr).toContain('update refused: the download could not be verified');
    expect(existsSync(join(bad.home, 'installer-env'))).toBe(false);
    expect(readFileSync(bad.shim).equals(before)).toBe(true);
    rmSync(bad.root, { recursive: true, force: true });
    box = undefined;
    const none = makeBox({ pluginShim: true });
    const r2 = setup(none, 'y\n', baseEnv(none), ['--verified-update']);
    expect(r2.status).toBe(1);
    expect(r2.stderr).toContain('update refused: the download could not be verified');
    expect(existsSync(join(none.home, 'installer-env'))).toBe(false);
  });

  it('6: WHEN bar-update is read THEN its fetch cap is still 32 MiB and it never names the installer or a program tarball, so the program download never goes through its git fetch', () => {
    const text = readFileSync(BAR_UPDATE, 'utf8');
    expect(text).toContain('dl_cap=33554432');
    expect(text).not.toMatch(/update-helper|snote-install|\.tar\.xz|PROGRAMS\.SHA256SUMS/);
  });

  it('7: WHEN a cp that does not escape names (a stand-in first on PATH) fails on the installer copy and prints `ESC [31m` and a BEL THEN setup stops with `snote setup: could not copy the installer; nothing was downloaded: cp: cannot open`, its output holds no byte below 0x20 but newline, and the installer never ran', () => {
    const b = makeBox({ pluginShim: true });
    const bin = join(b.root, 'fake-bin');
    mkdirSync(bin);
    const realCp = spawnSync('bash', ['-c', 'command -v cp'], { encoding: 'utf8' }).stdout.trim();
    writeFileSync(join(bin, 'cp'), `#!/bin/bash\ncase "$*" in *update-helper*) printf "cp: cannot open 'x\\033[31mred\\007': Permission denied\\n" >&2; exit 1;; esac\nexec ${realCp} "$@"\n`, { mode: 0o755 });
    const e = baseEnv(b);
    const r = setup(b, 'y\n', { ...e, PATH: `${bin}:${e.PATH}` });
    expect(r.status).toBe(1);
    expect(r.stderr).toContain('snote setup: could not copy the installer; nothing was downloaded: cp: cannot open');
    expect(r.stderr).toContain('[31mred');
    expect([...`${r.stdout}${r.stderr}`].filter((c) => (c < ' ' && c !== '\n') || c === '\x7f')).toEqual([]);
    expect(existsSync(join(b.home, 'installer-env'))).toBe(false);
  });

  it('8: WHEN plugin-dist/VERSION is a FIFO THEN setup ends with no signal and exit 1, says `plugin-dist/VERSION is a symlink or special file. Nothing installed. Download again.`, and the installer never ran', () => {
    const b = makeBox({ pluginShim: true });
    const v = join(b.clone, 'plugin-dist', 'VERSION');
    rmSync(v);
    expect(spawnSync('mkfifo', [v]).status).toBe(0);
    const r = setup(b, 'y\n');
    expect(r.signal).toBeNull();
    expect(r.status).toBe(1);
    expect(r.stderr).toContain('snote setup: plugin-dist/VERSION is a symlink or special file. Nothing installed. Download again.');
    expect(existsSync(join(b.home, 'installer-env'))).toBe(false);
  });

  it('9: WHEN snote is installed as a program THEN setup --verify-release runs through the installed shim with BUN_* cleared and SNOTE_UPDATE_CHECK=off (never requiring legacy cli.js)', () => {
    const b = makeBox({ pluginShim: true });
    expect(setup(b, 'y\n').status).toBe(0);
    // Replace the stand-in direct shim's target binary with a probe that records argv and env.
    const probeOut = join(b.home, 'verify-probe');
    writeFileSync(
      b.shim,
      `#!/bin/sh\n# snote-direct-shim v1 (packaging/direct/install) — safe to remove\nprintf '%s\\n' "$*" > ${JSON.stringify(probeOut)}\nenv >> ${JSON.stringify(probeOut)}\nexit 0\n`,
      { mode: 0o755 },
    );
    const r = setup(b, '', { ...baseEnv(b), BUN_OPTIONS: '--preload ./x.js', BUN_BE_BUN: '1' }, ['--verify-release', '0'.repeat(40), 'v0.2.16']);
    expect(r.status).toBe(0);
    const got = readFileSync(probeOut, 'utf8');
    expect(got).toContain(`--verify-release ${b.clone} ${'0'.repeat(40)} v0.2.16`);
    expect(got).toContain('SNOTE_UPDATE_CHECK=off');
    expect(got).not.toMatch(/^BUN_/m);
  });

  it('10: WHEN a second setup runs while run.lock is already held THEN it refuses before moving shim.aside or running the installer, leaving the user shim intact', () => {
    const b = makeBox({ pluginShim: true });
    const pluginDir = join(b.xdg, 'omarchy-snote-plugin');
    mkdirSync(pluginDir, { recursive: true, mode: 0o700 });
    const lock = join(pluginDir, 'run.lock');
    writeFileSync(lock, '', { mode: 0o600 });
    const before = readFileSync(b.shim);
    const r = spawnSync(
      'flock',
      ['-x', lock, 'bash', '-c', 'exec bash "$1" <<< "y"', '_', join(b.clone, 'packaging/omarchy/setup')],
      { encoding: 'utf8', env: baseEnv(b), timeout: 20_000 },
    );
    expect(r.status).toBe(1);
    expect(r.stderr).toContain('snote is running');
    expect(existsSync(join(b.home, 'installer-env'))).toBe(false);
    expect(readFileSync(b.shim).equals(before)).toBe(true);
    expect(existsSync(join(pluginDir, 'shim.aside'))).toBe(false);
  });
});
