// #1 and #61 (0.3.0, S4): the plugin's setup copies the launcher entry and its two icons from
// the installed build into the data folder on every run that ends with snote installed, says
// once that snote now appears in the app launcher, and uninstall removes the three files only
// when they are the build's own bytes. Every case runs in its own mkdtemp sandbox (HOME,
// XDG_DATA_HOME and a throwaway plugin clone); nothing touches the real HOME. Linux only:
// setup uses GNU realpath -m, mv -T and flock.
import { afterEach, describe, expect, it } from 'vitest';
import { spawnSync } from 'node:child_process';
import {
  chmodSync,
  copyFileSync,
  existsSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  readlinkSync,
  rmSync,
  statSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  type Sandbox,
  cleanup,
  fillDataFolder,
  makeSandbox,
  runSetup,
  runUninstall,
  setBuild,
  treeFingerprint,
} from '../helpers/omarchy-sandbox';

const ROOT = process.cwd();
const ENTRY = 'applications/snote.desktop';
const SVG = 'icons/hicolor/scalable/apps/snote.svg';
const PNG = 'icons/hicolor/256x256/apps/snote.png';
const SOURCES: Array<[string, string, string]> = [
  ['snote.desktop', ENTRY, join(ROOT, 'packaging', 'snote.desktop')],
  ['snote.svg', SVG, join(ROOT, 'packaging', 'icons', 'snote.svg')],
  ['snote-256.png', PNG, join(ROOT, 'packaging', 'icons', 'snote-256.png')],
];
const ADDED = '==> snote now appears in your Omarchy app launcher. Search for snote.';
const TIMEOUT = 30_000;

const sandboxes: Sandbox[] = [];
const temps: string[] = [];
afterEach(() => {
  for (const s of sandboxes.splice(0)) cleanup(s);
  for (const t of temps.splice(0)) rmSync(t, { recursive: true, force: true });
});

/** A plugin user's sandbox: `0.2.13` installed by an earlier setup (no entry files), 1 note, a bar widget and a key binding file. */
function existingInstall(): Sandbox {
  const s = makeSandbox('0.2.13');
  sandboxes.push(s);
  expect(runSetup(s).status).toBe(0);
  fillDataFolder(s);
  writeFileSync(join(s.clone, 'BarWidget.qml'), '// the bar widget\n');
  writeFileSync(join(s.clone, 'manifest.json'), '{"id":"io.github.donnishcomau.snote-simplenote"}\n');
  mkdirSync(join(s.home, '.config', 'hypr'), { recursive: true });
  writeFileSync(join(s.home, '.config', 'hypr', 'bindings.conf'), 'bindd = SUPER, N, Notes, exec, snote\n');
  return s;
}

/** The clone ships `version` with the three files of the build (copied from packaging/). */
function shipWithEntry(s: Sandbox, version: string): void {
  setBuild(s, version);
  for (const [name, , src] of SOURCES) copyFileSync(src, join(s.clone, 'plugin-dist', name));
}

const at = (s: Sandbox, rel: string): string => join(s.xdg, rel);
const lines = (text: string): string[] => text.split('\n').filter((l) => l !== '');
const tempNames = (s: Sandbox): string[] =>
  [ENTRY, SVG, PNG].flatMap((rel) => {
    const dir = join(at(s, rel), '..');
    return existsSync(dir) && lstatSync(dir).isDirectory() ? readdirSync(dir).filter((n) => n.startsWith('.snote-launcher-tmp.')) : [];
  });

describe('packaging/omarchy/setup and uninstall: the launcher entry and icons (#1, #61)', () => {
  it('1: WHEN a plugin user with `0.2.13` and 1 note runs setup for `0.3.0` THEN it exits `0`, the 3 files are added at mode `644`, the added line shows once, and notes, bar widget and bindings are unchanged', () => {
    const s = existingInstall();
    const notes = treeFingerprint(s.dataDir);
    const clone = treeFingerprint(s.clone);
    const bindings = readFileSync(join(s.home, '.config', 'hypr', 'bindings.conf'), 'utf8');
    shipWithEntry(s, '0.3.0');
    const clone2 = treeFingerprint(s.clone);

    const r = runSetup(s);

    expect(r.status).toBe(0);
    expect(r.stderr).toBe('');
    expect(lines(r.stdout).filter((l) => l === ADDED)).toHaveLength(1);
    for (const [, rel, src] of SOURCES) {
      expect(readFileSync(at(s, rel))).toEqual(readFileSync(src));
      expect(statSync(at(s, rel)).mode & 0o777).toBe(0o644);
      expect(readdirSync(join(at(s, rel), '..'))).toEqual([rel.split('/').pop()]);
    }
    expect(readdirSync(s.xdg).sort()).toEqual(['applications', 'icons', 'omarchy-snote-plugin', 'snote']);
    expect(treeFingerprint(s.dataDir)).toEqual(notes);
    expect(clone2.filter((l) => l.includes('BarWidget.qml') || l.includes('manifest.json'))).toEqual(
      clone.filter((l) => l.includes('BarWidget.qml') || l.includes('manifest.json')),
    );
    expect(treeFingerprint(s.clone)).toEqual(clone2);
    expect(readFileSync(join(s.home, '.config', 'hypr', 'bindings.conf'), 'utf8')).toBe(bindings);
  }, TIMEOUT);

  it('2: WHEN setup runs again for `0.3.0` THEN there is no added line and one file per folder; WHEN the user deleted the entry THEN the next run puts it back with the added line once', () => {
    const s = existingInstall();
    shipWithEntry(s, '0.3.0');
    expect(runSetup(s).status).toBe(0);

    const again = runSetup(s);

    expect(again.status).toBe(0);
    expect(again.stdout).not.toContain(ADDED);
    expect(again.stdout).toContain('nothing to do');
    for (const [, rel, src] of SOURCES) {
      expect(readFileSync(at(s, rel))).toEqual(readFileSync(src));
      expect(readdirSync(join(at(s, rel), '..'))).toHaveLength(1);
    }

    rmSync(at(s, ENTRY));
    const back = runSetup(s);

    expect(back.status).toBe(0);
    expect(lines(back.stdout).filter((l) => l === ADDED)).toHaveLength(1);
    expect(readFileSync(at(s, ENTRY))).toEqual(readFileSync(SOURCES[0][2]));
  }, TIMEOUT);

  it('3: WHEN the entry path is a symlink or a folder THEN setup exits `0`, stderr is one `snote setup: left` line, the link and folder are unchanged and both icons are added', () => {
    for (const kind of ['link', 'folder'] as const) {
      const s = existingInstall();
      shipWithEntry(s, '0.3.0');
      const target = join(s.root, 'mine.desktop');
      writeFileSync(target, '[Desktop Entry]\nName=mine\n');
      mkdirSync(join(s.xdg, 'applications'), { recursive: true });
      if (kind === 'link') symlinkSync(target, at(s, ENTRY));
      else mkdirSync(at(s, ENTRY));

      const r = runSetup(s);

      expect(r.status).toBe(0);
      expect(lines(r.stderr)).toEqual([`snote setup: left ${at(s, ENTRY)} unchanged (it is a symlink or a folder)`]);
      expect(r.stdout).not.toContain(ADDED);
      if (kind === 'link') expect(readlinkSync(at(s, ENTRY))).toBe(target);
      else expect(readdirSync(at(s, ENTRY))).toEqual([]);
      expect(readFileSync(target, 'utf8')).toBe('[Desktop Entry]\nName=mine\n');
      expect(readFileSync(at(s, SVG))).toEqual(readFileSync(SOURCES[1][2]));
      expect(readFileSync(at(s, PNG))).toEqual(readFileSync(SOURCES[2][2]));
    }
  }, TIMEOUT);

  it('4: WHEN the build holds none of the three files THEN setup exits `0` with empty stderr, no added line, and no `applications` or `icons` folder', () => {
    const s = existingInstall();
    setBuild(s, '0.3.0');

    const r = runSetup(s);

    expect(r.status).toBe(0);
    expect(r.stderr).toBe('');
    expect(r.stdout).not.toContain(ADDED);
    expect(existsSync(join(s.xdg, 'applications'))).toBe(false);
    expect(existsSync(join(s.xdg, 'icons'))).toBe(false);
  }, TIMEOUT);

  it('5: WHEN `icons` is a file, or `applications` a dangling link THEN setup exits `0`, one `snote setup: could not write` line per file not written, the other files added, no `.snote-launcher-tmp.` file left', () => {
    const a = existingInstall();
    shipWithEntry(a, '0.3.0');
    writeFileSync(join(a.xdg, 'icons'), 'not a folder\n');

    const ra = runSetup(a);

    expect(ra.status).toBe(0);
    expect(existsSync(a.shim)).toBe(true);
    expect(lines(ra.stderr)).toEqual([`snote setup: could not write ${at(a, SVG)}`, `snote setup: could not write ${at(a, PNG)}`]);
    expect(readFileSync(join(a.xdg, 'icons'), 'utf8')).toBe('not a folder\n');
    expect(readFileSync(at(a, ENTRY))).toEqual(readFileSync(SOURCES[0][2]));
    expect(tempNames(a)).toEqual([]);

    const b = existingInstall();
    shipWithEntry(b, '0.3.0');
    symlinkSync(join(b.root, 'gone'), join(b.xdg, 'applications'));

    const rb = runSetup(b);

    expect(rb.status).toBe(0);
    expect(existsSync(b.shim)).toBe(true);
    expect(lines(rb.stderr)).toEqual([`snote setup: could not write ${at(b, ENTRY)}`]);
    expect(readlinkSync(join(b.xdg, 'applications'))).toBe(join(b.root, 'gone'));
    expect(readFileSync(at(b, SVG))).toEqual(readFileSync(SOURCES[1][2]));
    expect(readFileSync(at(b, PNG))).toEqual(readFileSync(SOURCES[2][2]));
    expect(tempNames(b)).toEqual([]);
  }, TIMEOUT);

  it('6: WHEN uninstall runs THEN each own file goes with one `==> removed` line; an edited entry and a symlinked PNG stay with `is not the copy snote installed`', () => {
    const s = existingInstall();
    shipWithEntry(s, '0.3.0');
    expect(runSetup(s).status).toBe(0);

    const u = runUninstall(s);

    expect(u.status).toBe(0);
    for (const rel of [ENTRY, SVG, PNG]) {
      expect(existsSync(at(s, rel))).toBe(false);
      expect(lines(u.stdout).filter((l) => l === `==> removed ${at(s, rel)}`)).toHaveLength(1);
    }

    const t = existingInstall();
    shipWithEntry(t, '0.3.0');
    expect(runSetup(t).status).toBe(0);
    writeFileSync(at(t, ENTRY), '[Desktop Entry]\nName=edited by the user\n');
    const png = join(t.root, 'mine.png');
    writeFileSync(png, 'my own icon\n');
    rmSync(at(t, PNG));
    symlinkSync(png, at(t, PNG));

    const v = runUninstall(t);

    expect(v.status).toBe(0);
    expect(readFileSync(at(t, ENTRY), 'utf8')).toBe('[Desktop Entry]\nName=edited by the user\n');
    expect(readlinkSync(at(t, PNG))).toBe(png);
    expect(readFileSync(png, 'utf8')).toBe('my own icon\n');
    expect(existsSync(at(t, SVG))).toBe(false);
    expect(lines(v.stdout).filter((l) => l.endsWith('is not the copy snote installed; leaving it in place'))).toEqual([
      `==> ${at(t, ENTRY)} is not the copy snote installed; leaving it in place`,
      `==> ${at(t, PNG)} is not the copy snote installed; leaving it in place`,
    ]);
  }, TIMEOUT);

  // root can unlink a file in a 0o555 folder, so the read-only case cannot hold when the suite runs as root
  // (the same guard as omarchy-setup-os-errors.test.ts).
  it.skipIf(process.getuid?.() === 0)('6b: WHEN uninstall runs and the folder holding snote.svg is read-only THEN it exits 0, says `==> could not remove` for the SVG and leaves it, and still removes the entry', () => {
    const w = existingInstall();
    shipWithEntry(w, '0.3.0');
    expect(runSetup(w).status).toBe(0);
    const svgDir = join(at(w, SVG), '..');
    chmodSync(svgDir, 0o555);
    try {
      const x = runUninstall(w);

      expect(x.status).toBe(0);
      expect(lines(x.stdout)).toContain(`==> could not remove ${at(w, SVG)}`);
      expect(readFileSync(at(w, SVG))).toEqual(readFileSync(SOURCES[1][2]));
      expect(existsSync(at(w, ENTRY))).toBe(false);
    } finally {
      chmodSync(svgDir, 0o755);
    }
  }, TIMEOUT);

  it('6c: WHEN a user updates `0.2.13` to `0.3.0`, rolls back and uninstalls THEN the rollback removes the 3 files with one `==> removed` line each and uninstall finds none; WHEN the two builds hold other entry bytes THEN the rollback puts back the older entry and uninstall removes all 3; an icon with other bytes stays', () => {
    const s = existingInstall();
    shipWithEntry(s, '0.3.0');
    expect(runSetup(s).status).toBe(0);

    const r = runSetup(s, ['--rollback']);

    expect(r.status).toBe(0);
    expect(r.stderr).toBe('');
    for (const rel of [ENTRY, SVG, PNG]) {
      expect(existsSync(at(s, rel))).toBe(false);
      expect(lines(r.stdout).filter((l) => l === `==> removed ${at(s, rel)}`)).toHaveLength(1);
    }
    const u = runUninstall(s);
    expect(u.status).toBe(0);
    expect(u.stdout).not.toContain('leaving it in place');
    for (const rel of [ENTRY, SVG, PNG]) expect(existsSync(at(s, rel))).toBe(false);

    const t = existingInstall();
    shipWithEntry(t, '0.3.0');
    expect(runSetup(t).status).toBe(0);
    shipWithEntry(t, '0.3.1');
    writeFileSync(join(t.clone, 'plugin-dist', 'snote.desktop'), '[Desktop Entry]\nName=snote 0.3.1\n');
    expect(runSetup(t).status).toBe(0);
    expect(readFileSync(at(t, ENTRY), 'utf8')).toBe('[Desktop Entry]\nName=snote 0.3.1\n');

    const v = runSetup(t, ['--rollback']);

    expect(v.status).toBe(0);
    expect(v.stderr).toBe('');
    expect(v.stdout).not.toContain('==> removed');
    expect(v.stdout).not.toContain(ADDED);
    expect(readFileSync(at(t, ENTRY))).toEqual(readFileSync(SOURCES[0][2]));
    const w = runUninstall(t);
    expect(w.status).toBe(0);
    for (const rel of [ENTRY, SVG, PNG]) {
      expect(existsSync(at(t, rel))).toBe(false);
      expect(lines(w.stdout).filter((l) => l === `==> removed ${at(t, rel)}`)).toHaveLength(1);
    }

    const x = existingInstall();
    shipWithEntry(x, '0.3.0');
    expect(runSetup(x).status).toBe(0);
    writeFileSync(at(x, SVG), '<svg>my own icon</svg>\n');

    const y = runSetup(x, ['--rollback']);

    expect(y.status).toBe(0);
    expect(readFileSync(at(x, SVG), 'utf8')).toBe('<svg>my own icon</svg>\n');
    expect(lines(y.stdout).filter((l) => l.startsWith('==> removed '))).toEqual([`==> removed ${at(x, ENTRY)}`, `==> removed ${at(x, PNG)}`]);
  }, TIMEOUT);

  it('6d: WHEN snote-install\'s shim replaced the plugin\'s and the plugin is uninstalled THEN the 3 files stay with one `may belong to another snote install` line each, and setup refuses while that shim is there', () => {
    const s = existingInstall();
    shipWithEntry(s, '0.3.0');
    expect(runSetup(s).status).toBe(0);
    rmSync(s.shim);
    const directShim = '#!/bin/bash\n# snote-direct-shim v1 (packaging/direct/install) \u2014 safe to remove\nexec true\n';
    writeFileSync(s.shim, directShim, { mode: 0o755 });
    expect(runSetup(s).status).toBe(1);

    const u = runUninstall(s);

    expect(u.status).toBe(0);
    expect(readFileSync(s.shim, 'utf8')).toBe(directShim);
    expect(existsSync(join(s.xdg, 'omarchy-snote-plugin'))).toBe(false);
    for (const [, rel, src] of SOURCES) expect(readFileSync(at(s, rel))).toEqual(readFileSync(src));
    expect(lines(u.stdout).filter((l) => l.endsWith('may belong to another snote install; leaving it in place'))).toEqual(
      [ENTRY, SVG, PNG].map((rel) => `==> ${at(s, rel)} may belong to another snote install; leaving it in place`),
    );
  }, TIMEOUT);

  it('6e: WHEN the shim is a symlink and the plugin is uninstalled THEN the 3 files stay with one `may belong to another snote install` line each', () => {
    const s = existingInstall();
    shipWithEntry(s, '0.3.0');
    expect(runSetup(s).status).toBe(0);
    const copy = join(s.root, 'shim-copy');
    copyFileSync(s.shim, copy);
    rmSync(s.shim);
    symlinkSync(copy, s.shim);

    const u = runUninstall(s);

    expect(u.status).toBe(0);
    expect(readlinkSync(s.shim)).toBe(copy);
    for (const [, rel, src] of SOURCES) expect(readFileSync(at(s, rel))).toEqual(readFileSync(src));
    expect(lines(u.stdout).filter((l) => l.endsWith('may belong to another snote install; leaving it in place'))).toEqual(
      [ENTRY, SVG, PNG].map((rel) => `==> ${at(s, rel)} may belong to another snote install; leaving it in place`),
    );
  }, TIMEOUT);

  it('7: WHEN install.sh installs into an empty data folder THEN entry and icon are at mode `644`, and all four installers name `applications/snote.desktop` and `icons/hicolor/scalable/apps/snote.svg`', () => {
    const data = mkdtempSync(join(tmpdir(), 'omarchy-setup-launcher-entry-'));
    temps.push(data);

    const r = spawnSync('sh', [join(ROOT, 'packaging', 'omarchy', 'install.sh')], {
      encoding: 'utf8',
      env: { PATH: '/usr/bin:/bin', HOME: data, XDG_DATA_HOME: data },
      timeout: 10_000,
    });

    expect(r.status).toBe(0);
    expect(statSync(join(data, ENTRY)).mode & 0o777).toBe(0o644);
    expect(statSync(join(data, SVG)).mode & 0o777).toBe(0o644);
    for (const file of ['omarchy/setup', 'omarchy/uninstall', 'omarchy/install.sh', 'direct/install']) {
      const text = readFileSync(join(ROOT, 'packaging', file), 'utf8');
      expect(text, file).toContain('applications/snote.desktop');
      expect(text, file).toContain('icons/hicolor/scalable/apps/snote.svg');
    }
  }, TIMEOUT);
});
