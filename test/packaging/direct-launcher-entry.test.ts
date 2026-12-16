/**
 * Issue #60: a direct install (packaging/direct/install, also shipped as update-helper) copies the launcher entry
 * and its two icons from the build it just installed into ~/.local/share, mode 0644, leaving a symlink or folder
 * at any target untouched with one stderr line and still exiting 0.
 * Runner: Linux only (flock, GNU tar). No network.
 */
import { spawn, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import {
  copyFileSync,
  existsSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  readlinkSync,
  rmSync,
  statSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';

import { buildSplitDist } from '../helpers/bundle-size';

const repo = process.cwd();
const installer = join(repo, 'packaging', 'direct', 'install');
const desktopSrc = join(repo, 'packaging', 'snote.desktop');
const svgSrc = join(repo, 'packaging', 'icons', 'snote.svg');
const pngSrc = join(repo, 'packaging', 'icons', 'snote-256.png');

const work = mkdtempSync(join(tmpdir(), 'direct-launcher-entry-'));
afterAll(() => rmSync(work, { recursive: true, force: true }));

const sha = (b: Buffer): string => createHash('sha256').update(b).digest('hex');
const put = (file: string, text: string, mode = 0o644): void => {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, text, { mode });
};
const realTar = spawnSync('sh', ['-c', 'command -v tar'], { encoding: 'utf8' }).stdout.trim();

const PAIRS: ReadonlyArray<{ buildName: string; relDest: string; src: string }> = [
  { buildName: 'snote.desktop', relDest: 'applications/snote.desktop', src: desktopSrc },
  { buildName: 'snote.svg', relDest: 'icons/hicolor/scalable/apps/snote.svg', src: svgSrc },
  { buildName: 'snote-256.png', relDest: 'icons/hicolor/256x256/apps/snote.png', src: pngSrc },
];

let n = 0;
function release(ver: string, withEntry: boolean): Buffer {
  const dir = join(work, `rel-${n++}`);
  put(join(dir, 'cli.js'), `console.log('snote ${ver}');\n`);
  put(join(dir, 'VERSION'), ver + '\n');
  put(join(dir, 'allowed_signers'), '# no keys in the fixture\n');
  put(join(dir, 'update-helper'), '#!/bin/sh\nexit 0\n', 0o755);
  const list = ['VERSION', 'allowed_signers', 'cli.js', 'update-helper'];
  if (withEntry) {
    for (const p of PAIRS) {
      copyFileSync(p.src, join(dir, p.buildName));
      list.push(p.buildName);
    }
  }
  const out = `${dir}.tgz`;
  writeFileSync(`${dir}.list`, list.join('\n') + '\n');
  const r = spawnSync(realTar, ['-C', dir, '--mtime=@0', '--owner=0', '--group=0', '--numeric-owner', '--no-recursion', '-T', `${dir}.list`, '-czf', out]);
  expect(r.status).toBe(0);
  return readFileSync(out);
}

function makeHome(): string {
  const home = join(work, `home-${n++}`);
  put(join(home, '.local', 'share', 'snote', 'notes.json'), '{"notes":["kept"]}\n');
  return home;
}

type Run = { status: number | null; stdout: string; stderr: string };
function runInstaller(home: string, tgz: Buffer, ver: string): Promise<Run> {
  const stdin = Buffer.concat([Buffer.from(`${sha(tgz)} ${ver}\n`), tgz]);
  return new Promise((done) => {
    const env = { PATH: '/usr/bin:/bin', HOME: home, SNOTE_NODE: process.execPath };
    const c = spawn('bash', [installer, '--from-stdin'], { cwd: home, env, stdio: ['pipe', 'pipe', 'pipe'] });
    let stdout = '';
    let stderr = '';
    c.stdout.on('data', (d) => (stdout += d));
    c.stderr.on('data', (d) => (stderr += d));
    c.stdin.on('error', () => {});
    c.stdin.end(stdin);
    c.on('close', (status) => done({ status, stdout, stderr }));
  });
}

function snapshot(dir: string, base = dir): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).sort().flatMap((name) => {
    const p = join(dir, name);
    const st = statSync(p, { throwIfNoEntry: false });
    if (!st) return [];
    return st.isDirectory() ? [`d ${p.slice(base.length)}`, ...snapshot(p, base)] : [`f ${p.slice(base.length)} ${sha(readFileSync(p))}`];
  });
}

function expectInstalledPair(home: string, pair: { relDest: string; src: string }): void {
  const dest = join(home, '.local', 'share', pair.relDest);
  expect(readFileSync(dest).equals(readFileSync(pair.src))).toBe(true);
  expect(statSync(dest).mode & 0o777).toBe(0o644);
  expect(readdirSync(dirname(dest))).toEqual([basename(dest)]);
}

describe('issue #60: direct install adds the launcher entry and icons from the build', () => {
  it('1: WHEN a build holding snote.desktop, snote.svg and snote-256.png is installed into a home with none THEN it exits 0 with empty stderr, writes all three with mode 0644 and no leftover temp files, leaves the notes folder unchanged, and packaging/omarchy/install.sh names the same entry and scalable icon paths', async () => {
    const home = makeHome();
    const notesBefore = snapshot(join(home, '.local', 'share', 'snote'));
    const r = await runInstaller(home, release('0.3.0', true), '0.3.0');
    expect([r.status, r.stderr]).toEqual([0, '']);
    expect(r.stdout).toContain('snote 0.3.0 is installed');
    for (const pair of PAIRS) expectInstalledPair(home, pair);
    expect(readdirSync(join(home, '.local', 'share')).sort()).toEqual(['applications', 'icons', 'snote', 'snote-app']);
    expect(snapshot(join(home, '.local', 'share', 'snote'))).toEqual(notesBefore);
    const installSh = readFileSync(join(repo, 'packaging', 'omarchy', 'install.sh'), 'utf8');
    expect(installSh).toContain('/applications/snote.desktop"');
    expect(installSh).toContain('/icons/hicolor/scalable/apps/snote.svg"');
  }, 30000);

  it('2: WHEN it runs again (an update to another version) THEN it exits 0 and each of the three folders still holds exactly the one snote file with the same bytes', async () => {
    const home = makeHome();
    const first = await runInstaller(home, release('0.3.0', true), '0.3.0');
    expect([first.status, first.stderr]).toEqual([0, '']);
    const second = await runInstaller(home, release('0.3.1', true), '0.3.1');
    expect([second.status, second.stderr]).toEqual([0, '']);
    expect(second.stdout).toContain('snote 0.3.1 is installed');
    for (const pair of PAIRS) expectInstalledPair(home, pair);
  }, 30000);

  it('3: WHEN applications/snote.desktop is a symlink to a file elsewhere, or a folder THEN it exits 0 with `snote 0.3.0 is installed` on stdout, stderr is exactly the one left-unchanged line naming that path, the symlink, its target bytes and the folder are unchanged, and both icons are still added', async () => {
    // symlink to a file elsewhere
    const homeLink = makeHome();
    const elsewhere = join(work, 'elsewhere-target.txt');
    writeFileSync(elsewhere, 'keep-target-bytes\n');
    const linkDest = join(homeLink, '.local', 'share', 'applications', 'snote.desktop');
    mkdirSync(dirname(linkDest), { recursive: true });
    symlinkSync(elsewhere, linkDest);
    const rLink = await runInstaller(homeLink, release('0.3.0', true), '0.3.0');
    expect(rLink.status).toBe(0);
    expect(rLink.stdout).toContain('snote 0.3.0 is installed');
    expect(rLink.stderr).toBe(`snote install: left ${linkDest} unchanged (it is a symlink or a folder)\n`);
    expect(lstatSync(linkDest).isSymbolicLink()).toBe(true);
    expect(readlinkSync(linkDest)).toBe(elsewhere);
    expect(readFileSync(elsewhere, 'utf8')).toBe('keep-target-bytes\n');
    expect(readdirSync(dirname(linkDest))).toEqual(['snote.desktop']);
    for (const pair of PAIRS.slice(1)) expectInstalledPair(homeLink, pair);

    // folder at applications/snote.desktop
    const homeDir = makeHome();
    const dirDest = join(homeDir, '.local', 'share', 'applications', 'snote.desktop');
    mkdirSync(dirDest, { recursive: true });
    writeFileSync(join(dirDest, 'keep'), 'folder-bytes\n');
    const rDir = await runInstaller(homeDir, release('0.3.0', true), '0.3.0');
    expect(rDir.status).toBe(0);
    expect(rDir.stdout).toContain('snote 0.3.0 is installed');
    expect(rDir.stderr).toBe(`snote install: left ${dirDest} unchanged (it is a symlink or a folder)\n`);
    expect(lstatSync(dirDest).isDirectory()).toBe(true);
    expect(readdirSync(dirDest)).toEqual(['keep']);
    expect(readFileSync(join(dirDest, 'keep'), 'utf8')).toBe('folder-bytes\n');
    expect(readdirSync(dirname(dirDest))).toEqual(['snote.desktop']);
    for (const pair of PAIRS.slice(1)) expectInstalledPair(homeDir, pair);
  }, 30000);

  it('4: WHEN the build holds none of the three files THEN it exits 0 with empty stderr and no applications or icons folder exists', async () => {
    const home = makeHome();
    const r = await runInstaller(home, release('0.2.12', false), '0.2.12');
    expect([r.status, r.stderr]).toEqual([0, '']);
    expect(existsSync(join(home, '.local', 'share', 'applications'))).toBe(false);
    expect(existsSync(join(home, '.local', 'share', 'icons'))).toBe(false);
    expect(readdirSync(join(home, '.local', 'share')).sort()).toEqual(['snote', 'snote-app']);
  }, 30000);

  it('5: WHEN plugin-dist is built THEN it holds snote.desktop, snote.svg and snote-256.png with the bytes of the packaging files, each listed in SHA256SUMS, and the sha256 of snote-256.png and snote.svg match the pinned hashes', async () => {
    const dir = await buildSplitDist();
    try {
      const sums = readFileSync(join(dir, 'SHA256SUMS'), 'utf8').split('\n');
      for (const pair of PAIRS) {
        const bytes = readFileSync(join(dir, pair.buildName));
        expect(bytes.equals(readFileSync(pair.src))).toBe(true);
        expect(sums).toContain(`${sha(bytes)}  ${pair.buildName}`);
      }
      expect([sha(readFileSync(join(dir, 'snote-256.png'))), sha(readFileSync(join(dir, 'snote.svg')))]).toEqual([
        'd6f9ed8cc0f435f614f6540e1b22eca4ccfbe327b0338f22595ad308aa613a04',
        'c355c09b5b8f4dc9c015c071da863138f172e332404d0b8750fbdb4b731a253b',
      ]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  }, 60000);

  it('6: WHEN ~/.local/share/icons is a regular file, and in a second home ~/.local/share/applications is a dangling symlink THEN each run exits 0 with one could-not-write stderr line per blocked target, leaves the blocker unchanged, installs the other targets, and leaves no temp files', async () => {
    // first home: ~/.local/share/icons is a regular file
    const homeFile = makeHome();
    const iconsFile = join(homeFile, '.local', 'share', 'icons');
    writeFileSync(iconsFile, 'blocker-file\n');
    const rFile = await runInstaller(homeFile, release('0.3.0', true), '0.3.0');
    const svgDest1 = join(homeFile, '.local', 'share', PAIRS[1].relDest);
    const pngDest1 = join(homeFile, '.local', 'share', PAIRS[2].relDest);
    expect(rFile.status).toBe(0);
    expect(rFile.stdout).toContain('snote 0.3.0 is installed');
    expect(rFile.stderr).toBe(`snote install: could not write ${svgDest1}\nsnote install: could not write ${pngDest1}\n`);
    expect(lstatSync(iconsFile).isFile()).toBe(true);
    expect(readFileSync(iconsFile, 'utf8')).toBe('blocker-file\n');
    expectInstalledPair(homeFile, PAIRS[0]);

    // second home: ~/.local/share/applications is a dangling symlink
    const homeDangling = makeHome();
    const appsLink = join(homeDangling, '.local', 'share', 'applications');
    const danglingTarget = join(work, 'missing-applications-target');
    symlinkSync(danglingTarget, appsLink);
    const rDangling = await runInstaller(homeDangling, release('0.3.0', true), '0.3.0');
    const desktopDest2 = join(homeDangling, '.local', 'share', PAIRS[0].relDest);
    expect(rDangling.status).toBe(0);
    expect(rDangling.stdout).toContain('snote 0.3.0 is installed');
    expect(rDangling.stderr).toBe(`snote install: could not write ${desktopDest2}\n`);
    expect(lstatSync(appsLink).isSymbolicLink()).toBe(true);
    expect(readlinkSync(appsLink)).toBe(danglingTarget);
    for (const pair of PAIRS.slice(1)) expectInstalledPair(homeDangling, pair);
  }, 30000);
});
