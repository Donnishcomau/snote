/**
 * Issues #339 and #340, lane L1 of the 0.2.12 update chain (#556, slice 60a), and #1085 (#434 B6): packaging/direct/install,
 * the direct installer. It downloads PROGRAMS.SHA256SUMS and its signature, checks the signature with its own release-key lines,
 * reads the five-line list strictly, downloads the linux-x64 program tarball (.tar.xz), checks its SHA-256, unpacks the xz stream
 * into a capped file, lists then unpacks it into a stage, and swaps it in under ~/.local/share/snote-app with a shim at
 * ~/.local/bin/snote. The fixture release (test/helpers/direct-program.ts: a flat program tarball, owner 0/0, mtime 0, the five-line
 * list signed with a throwaway key that a copy of the installer holds) is served by a loopback server through the
 * SNOTE_INSTALL_BASE test seam. Runner: Linux x86_64 only (flock, GNU tar listing, the installer refuses other machines). No
 * network beyond 127.0.0.1.
 */
import { spawn, spawnSync, type ChildProcess } from 'node:child_process';
import {
  chmodSync, existsSync, linkSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync, rmSync, statSync, symlinkSync, truncateSync, writeFileSync,
} from 'node:fs';
import { createServer, type IncomingMessage, type Server, type ServerResponse } from 'node:http';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { bigDictionary, COMMIT, INSTALLER, keyLines, keyedInstaller, programFiles, programName, programsList, put, sha, sign, throwawayKey, xzTar, type Signer } from '../helpers/direct-program';
import { exclusiveFree, fdsOn, launchedChild, ownFds, probeCli, stop, swapProbe } from '../helpers/launcher-lock';

const work = mkdtempSync(join(tmpdir(), 'direct-install-'));
afterAll(() => rmSync(work, { recursive: true, force: true }));

const VER = '0.2.9';
const TXZ = programName(VER);
const sh = (cmd: string, args: string[], cwd = work) => spawnSync(cmd, args, { cwd, encoding: 'utf8', timeout: 20000, stdio: ['ignore', 'pipe', 'pipe'] });

/** The fixture release: the signed list, its signature and the program tarball; `installer` is the keyed copy under test. */
let sums = '';
let sig: Buffer = Buffer.alloc(0);
let tarball: Buffer = Buffer.alloc(0);
let installer = '';
let signer: Signer;
let other: Signer;
const FAKE_CLI = `console.log('snote ${VER}');\n`;
const PAYLOAD = ['VERSION', 'allowed_signers', 'cli.js', 'snote', 'update-helper'];
/** The list text signed by the release key (or `by`). */
const signed = (text: string, by: Signer = signer): { sums: string; sig: Buffer } => ({ sums: text, sig: sign(by, text, work) });
function buildRelease(): void {
  signer = throwawayKey(join(work, 'keys'), 'main');
  other = throwawayKey(join(work, 'keys'), 'other');
  // the copy holds the throwaway key and the backup key's line from the shipped installer (2 lines, as the shipped file has)
  installer = keyedInstaller(join(work, 'snote-install'), [signer.line, keyLines(readFileSync(INSTALLER, 'utf8'))[1]]);
  const dist = mkdtempSync(join(work, 'rel-'));
  programFiles(dist, VER, FAKE_CLI);
  tarball = xzTar(dist, PAYLOAD, join(mkdtempSync(join(work, 'rel-out-')), TXZ));
  ({ sums, sig } = signed(programsList(VER, tarball, readFileSync(installer))));
}

/** The loopback release server. `mode` picks the misbehaviour; `served` records what was asked for. */
interface Mode {
  sums?: string | Buffer;
  sig?: Buffer;
  tarball?: Buffer;
  tarballFault?: 'truncate' | 'stall' | 'redirect-other-host';
  sumsFault?: 'redirect-other-host';
}
let mode: Mode = {};
const served: string[] = [];
let stalled: (() => void) | undefined;
let server: Server;
let port = 0;
beforeAll(async () => {
  buildRelease();
  server = createServer((req: IncomingMessage, res: ServerResponse) => {
    const url = req.url ?? '';
    served.push(url);
    if (url === '/latest/download/PROGRAMS.SHA256SUMS' || url === '/latest/download/PROGRAMS.SHA256SUMS.sig') {
      const file = url.slice('/latest/download/'.length);
      if (mode.sumsFault === 'redirect-other-host') {
        res.writeHead(302, { location: `http://localhost:${port}/elsewhere/${file}` }).end();
        return;
      }
      res.writeHead(302, { location: `/download/v${VER}/${file}` }).end();
    } else if (url === `/download/v${VER}/PROGRAMS.SHA256SUMS` || url === '/elsewhere/PROGRAMS.SHA256SUMS') {
      res.writeHead(200, { 'content-type': 'application/octet-stream' }).end(mode.sums ?? sums);
    } else if (url === `/download/v${VER}/PROGRAMS.SHA256SUMS.sig` || url === '/elsewhere/PROGRAMS.SHA256SUMS.sig') {
      res.writeHead(200, { 'content-type': 'application/octet-stream' }).end(mode.sig ?? sig);
    } else if (url === `/download/v${VER}/${TXZ}`) {
      const body = mode.tarball ?? tarball;
      if (mode.tarballFault === 'redirect-other-host') {
        res.writeHead(302, { location: `http://localhost:${port}/elsewhere/${TXZ}` }).end();
      } else if (mode.tarballFault === 'truncate' || mode.tarballFault === 'stall') {
        res.writeHead(200, { 'content-length': String(body.length) });
        res.write(body.subarray(0, Math.floor(body.length / 2)));
        if (mode.tarballFault === 'truncate') setTimeout(() => req.socket.destroy(), 50);
        else stalled?.();
      } else res.writeHead(200, { 'content-length': String(body.length) }).end(body);
    } else if (url === `/elsewhere/${TXZ}`) {
      res.writeHead(200).end(tarball);
    } else res.writeHead(404).end();
  });
  await new Promise<void>((ok) => server.listen(0, '127.0.0.1', ok));
  port = (server.address() as AddressInfo).port;
}, 60000);
afterAll(() => {
  server?.closeAllConnections();
  server?.close();
});

interface Home {
  home: string;
  tmp: string;
  bin: string;
  shim: string;
  appRoot: string;
}
let homes = 0;
function makeHome(): Home {
  const home = join(work, `home-${homes++}`);
  const tmp = join(work, `tmp-${homes}`);
  mkdirSync(home, { recursive: true });
  mkdirSync(tmp, { recursive: true });
  // the data folder holds a note cache the installer must never touch
  put(join(home, '.local', 'share', 'snote', 'notes.json'), '{"notes":["kept"]}\n');
  return { home, tmp, bin: join(home, '.local', 'bin'), shim: join(home, '.local', 'bin', 'snote'), appRoot: join(home, '.local', 'share', 'snote-app') };
}
const envFor = (h: Home, extra: Record<string, string> = {}): NodeJS.ProcessEnv => ({
  PATH: process.env.PATH ?? '/usr/bin:/bin', HOME: h.home, TMPDIR: h.tmp, SNOTE_INSTALL_BASE: `http://127.0.0.1:${port}`, ...extra,
});
/** Run the installer to completion. */
function install(h: Home, extra: Record<string, string> = {}, file = installer): Promise<{ status: number | null; signal: string | null; stdout: string; stderr: string }> {
  return new Promise((done) => {
    const c = spawn('bash', [file], { cwd: h.home, env: envFor(h, extra), stdio: ['ignore', 'pipe', 'pipe'] });
    let stdout = '';
    let stderr = '';
    c.stdout.on('data', (d) => (stdout += d));
    c.stderr.on('data', (d) => (stderr += d));
    c.on('close', (status, signal) => done({ status, signal, stdout, stderr }));
  });
}
/** Every path under dir with its type, mode and content hash: a change anywhere shows up. */
function snapshot(dir: string, base = dir): string[] {
  const out: string[] = [];
  for (const name of readdirSync(dir).sort()) {
    const p = join(dir, name);
    const rel = p.slice(base.length);
    const st = statSync(p, { throwIfNoEntry: false });
    if (!st) continue;
    if (st.isDirectory()) out.push(`d ${rel} ${(st.mode & 0o777).toString(8)}`, ...snapshot(p, base));
    else out.push(`f ${rel} ${(st.mode & 0o777).toString(8)} ${sha(readFileSync(p))}`);
  }
  return out;
}
const notInstalled = (h: Home): void => {
  expect(existsSync(join(h.appRoot, 'app'))).toBe(false);
  expect(existsSync(h.shim)).toBe(false);
};
/** The app folder holds no stage or download leftover. */
const noScratch = (h: Home): void => {
  expect(existsSync(h.appRoot) ? readdirSync(h.appRoot).filter((n) => /^app\.[A-Za-z0-9]{6}$/.test(n)) : []).toEqual([]);
  expect(readdirSync(h.tmp)).toEqual([]);
};
const dataFolder = (h: Home): string[] => snapshot(join(h.home, '.local', 'share', 'snote'));

/** A program tarball with the fixture payload changed by `make`, and the signed list that matches it. */
function hostile(make: (dir: string, list: string[]) => void): { sums: string; sig: Buffer; tarball: Buffer } {
  const dir = mkdtempSync(join(work, 'hostile-'));
  programFiles(dir, VER, FAKE_CLI);
  const list = [...PAYLOAD];
  make(dir, list);
  const bytes = xzTar(dir, list, join(mkdtempSync(join(work, 'hostile-out-')), TXZ));
  rmSync(dir, { recursive: true, force: true });
  return { ...signed(programsList(VER, bytes, readFileSync(installer))), tarball: bytes };
}

describe('issues #339 and #340 (lane L1): the direct installer', () => {
  it('1: WHEN the installer runs against a fixture release on a home with no snote THEN snote is under `~/.local/share/snote-app/app` with a shim `~/.local/bin/snote` that holds the direct marker, the exit is `0`, stdout names the download before it starts, the data folder `~/.local/share/snote` is byte-identical, nothing else appears in the home folder, nothing is written to the temp folder, and the app files have modes 0700 for the folder, the program `snote` and update-helper, 0600 for other files, and no Node is looked for', async () => {
    mode = {};
    const h = makeHome();
    const dataBefore = dataFolder(h);
    chmodSync(h.tmp, 0o500);
    const r = await install(h);
    chmodSync(h.tmp, 0o700);
    expect(r.stderr).toBe('');
    expect(r.status).toBe(0);
    expect(existsSync(join(h.appRoot, 'app', 'snote'))).toBe(true);
    expect(readFileSync(join(h.appRoot, 'app', 'VERSION'), 'utf8')).toBe(VER + '\n');
    expect(readFileSync(join(h.appRoot, 'app', 'cli.js'), 'utf8')).toBe(FAKE_CLI);
    const shim = readFileSync(h.shim, 'utf8');
    expect(shim).toContain('# snote-direct-shim v1 (packaging/direct/install)');
    expect(statSync(h.shim).mode & 0o777).toBe(0o755);
    expect(dataFolder(h)).toEqual(dataBefore);
    const top = (d: string) => readdirSync(d).sort();
    expect(top(h.home)).toEqual(['.local']);
    expect(top(join(h.home, '.local'))).toEqual(['bin', 'share']);
    expect(top(join(h.home, '.local', 'share'))).toEqual(['snote', 'snote-app']);
    expect(top(h.bin)).toEqual(['snote']);
    expect(top(h.appRoot)).toEqual(['app', 'run.lock']);
    const mod = (rel: string) => (statSync(join(h.appRoot, 'app', rel)).mode & 0o777).toString(8);
    expect([mod('.'), mod('snote'), mod('update-helper'), mod('cli.js'), mod('VERSION'), mod('allowed_signers')]).toEqual(['700', '700', '700', '600', '600', '600']);
    expect(r.stdout.split('\n').slice(0, 2)).toEqual([
      `Downloading snote ${VER} for Linux x86_64 from github.com, at most 64 MiB.`,
      'It needs about 111 MB of disk. An update keeps the previous version too and needs up to about 370 MB free while it runs.',
    ]);
    expect(r.stdout).toContain(`snote ${VER} is installed: run snote`);
    expect(shim).not.toMatch(/node|cli\.js/);
    noScratch(h);
    const ran = spawnSync(h.shim, ['--version'], { env: envFor(h), encoding: 'utf8', timeout: 10000 });
    expect(ran.stdout).toBe(`snote ${VER}\n`);
    expect(served.slice(0, 2)).toEqual(['/latest/download/PROGRAMS.SHA256SUMS', `/download/v${VER}/PROGRAMS.SHA256SUMS`]);
    expect(served.some((u) => u.includes('ASSETS'))).toBe(false);
  }, 30000);

  it('2: WHEN the tarball sha256 does not match, or the list is signed by another key, or the connection closes partway, or the list or the program tarball is over its size cap (4 KiB, 64 MiB), or the run is interrupted during the download THEN it exits non-zero saying `checksum mismatch`, `could not be verified` or `download failed`, installs nothing, leaves an existing install byte for byte as it was, and removes its stage', async () => {
    mode = {};
    const h = makeHome();
    expect((await install(h)).status).toBe(0);
    const before = snapshot(h.home);
    const refused = async (m: Mode, text: string): Promise<void> => {
      mode = m;
      const r = await install(h);
      expect(r.status).not.toBe(0);
      expect(r.stderr).toContain(text);
      expect(snapshot(h.home)).toEqual(before);
      noScratch(h);
    };
    // a valid program tarball of the same version that is not the listed one: the hash check refuses it before xz or tar runs
    const otherDir = mkdtempSync(join(work, 'other-build-'));
    programFiles(otherDir, VER, `console.log('snote ${VER}'); // another build\n`);
    const otherBuild = xzTar(otherDir, PAYLOAD, join(mkdtempSync(join(work, 'other-build-out-')), TXZ));
    await refused({ tarball: otherBuild }, 'snote install: checksum mismatch: the download is not the release it should be; nothing was installed');
    await refused({ sig: sign(other, sums, work) }, 'the signed list of programs could not be verified; nothing was installed');
    await refused({ tarballFault: 'truncate' }, 'download failed');
    await refused({ sums: 'x'.repeat(5000) + '\n' }, 'download failed'); // over the 4 KiB cap
    await refused({ tarball: Buffer.alloc(64 * 1024 * 1024 + 1) }, 'download failed'); // over the 64 MiB cap
    // #1085: a curl that ignores --max-filesize (before 8.4.0, for a body of unannounced size) and exits 0 with an
    // over-cap file: a stand-in first on PATH drops that option and runs the real curl, so the installer's own size check must refuse
    const realCurl = sh('bash', ['-c', 'command -v curl']).stdout.trim();
    const oldCurl = join(work, 'old-curl');
    mkdirSync(oldCurl);
    put(join(oldCurl, 'curl'), `#!/bin/bash\na=()\nwhile [ $# -gt 0 ]; do\n  if [ "$1" = --max-filesize ]; then shift 2; continue; fi\n  a+=("$1"); shift\ndone\nexec ${realCurl} "\${a[@]}"\n`, 0o755);
    const oldCurlPath = `${oldCurl}:${process.env.PATH ?? '/usr/bin:/bin'}`;
    for (const m of [{ sums: 'x'.repeat(5000) + '\n' }, { tarball: Buffer.alloc(64 * 1024 * 1024 + 1) }] as Mode[]) {
      mode = m;
      const r = await install(h, { PATH: oldCurlPath });
      expect({ status: r.status === 0 ? 0 : 'non-zero', said: r.stderr.includes('download failed') }).toEqual({ status: 'non-zero', said: true });
      expect(snapshot(h.home)).toEqual(before);
      noScratch(h);
    }
    // interrupted: the server holds the connection open after half the tarball; SIGINT to the installer
    mode = { tarballFault: 'stall' };
    const waiting = new Promise<void>((ok) => (stalled = ok));
    const fresh = makeHome();
    const c: ChildProcess = spawn('bash', [installer], { cwd: fresh.home, env: envFor(fresh), stdio: 'ignore' });
    const closed = new Promise<{ code: number | null; signal: string | null }>((ok) => c.on('close', (code, signal) => ok({ code, signal })));
    await waiting;
    c.kill('SIGINT');
    const end = await closed;
    expect(end.code === 130 || end.signal === 'SIGINT').toBe(true);
    notInstalled(fresh);
    noScratch(fresh);
    mode = {};
  }, 60000);

  it('3: WHEN it runs a second time THEN it exits `0` with one shim and the data folder unchanged, the first build kept as app.prev', async () => {
    mode = {};
    const h = makeHome();
    expect((await install(h)).status).toBe(0);
    const dataBefore = dataFolder(h);
    const r = await install(h);
    expect(r.status).toBe(0);
    expect(readdirSync(h.bin)).toEqual(['snote']);
    expect(dataFolder(h)).toEqual(dataBefore);
    expect(readdirSync(h.appRoot).sort()).toEqual(['app', 'app.prev', 'run.lock']);
    expect(readFileSync(join(h.appRoot, 'app', 'VERSION'), 'utf8')).toBe(VER + '\n');
    expect(readFileSync(join(h.appRoot, 'app.prev', 'VERSION'), 'utf8')).toBe(VER + '\n');
    noScratch(h);
  }, 30000);

  it('4: WHEN `~/.local/bin/snote` exists and is the plugin shim, any file without the direct-install marker, or a symlink, or `snote-app`, `app` or `app.prev` is a symlink THEN it refuses with `snote is already installed by the plugin: remove it first` or `symlink` and changes nothing', async () => {
    mode = {};
    const plugin = '#!/bin/sh\n# snote-omarchy-shim v1 (packaging/omarchy/setup) — safe to remove\nexec node /somewhere/cli.js "$@"\n';
    const cases: Array<[string, (h: Home) => void, string]> = [
      ['plugin shim', (h) => put(h.shim, plugin, 0o755), 'snote is already installed by the plugin: remove it first'],
      ['unrelated file', (h) => put(h.shim, 'not a shim\n'), 'snote is already installed by the plugin: remove it first'],
      ['symlinked shim', (h) => (mkdirSync(h.bin, { recursive: true }), symlinkSync('/usr/bin/true', h.shim)), 'snote is already installed by the plugin: remove it first'],
      ['symlinked snote-app', (h) => (mkdirSync(dirname(h.appRoot), { recursive: true }), symlinkSync(h.tmp, h.appRoot)), 'symlink'],
      ['symlinked app', (h) => (mkdirSync(h.appRoot, { recursive: true }), symlinkSync(h.tmp, join(h.appRoot, 'app'))), 'symlink'],
      ['symlinked app.prev', (h) => (mkdirSync(h.appRoot, { recursive: true }), symlinkSync(h.tmp, join(h.appRoot, 'app.prev'))), 'symlink'],
    ];
    for (const [label, arrange, text] of cases) {
      const h = makeHome();
      arrange(h);
      const before = snapshot(h.home);
      const r = await install(h);
      expect(r.status, label).not.toBe(0);
      expect(r.stderr).toContain(text);
      expect(snapshot(h.home)).toEqual(before);
      expect(readdirSync(h.tmp)).toEqual([]);
    }
  }, 60000);

  it('5: WHEN the program tarball holds an absolute path, a name in a folder (a `..` segment, a subfolder), a folder, a symlink, a hardlink, a fifo, a backslash or control character in a name, more than 64 entries, an xz stream over 160 MiB unpacked (a member, or a second stream after a valid archive), an xz stream whose dictionary needs more than 256 MiB, no program `snote`, or a VERSION other than the list version THEN it installs nothing', async () => {
    const cases: Array<[string, (dir: string, list: string[]) => void, string]> = [
      ['absolute', (dir, list) => (put(join(dir, 'abs.js'), 'x\n'), list.push(join(dir, 'abs.js'))), 'absolute path'],
      ['dot dot', (dir, list) => (put(join(dir, 'sub', 'x.js'), 'x\n'), list.push('sub/../sub/x.js')), 'a name in a folder'],
      ['subfolder', (dir, list) => (put(join(dir, 'sub', 'x.js'), 'x\n'), list.push('sub/x.js')), 'a name in a folder'],
      ['folder', (dir, list) => (mkdirSync(join(dir, 'chunks')), list.push('chunks')), 'not a plain file'],
      ['symlink', (dir, list) => (symlinkSync('cli.js', join(dir, 'link.js')), list.push('link.js')), 'not a plain file'],
      ['hardlink', (dir, list) => (linkSync(join(dir, 'cli.js'), join(dir, 'hard.js')), list.push('hard.js')), 'not a plain file'],
      ['fifo', (dir, list) => (expect(sh('mkfifo', [join(dir, 'pipe.js')]).status).toBe(0), list.push('pipe.js')), 'not a plain file'],
      ['backslash', (dir, list) => (put(join(dir, 'back\\slash.js'), 'x\n'), list.push('back\\slash.js')), 'control character or a backslash'],
      ['newline', (dir, list) => (put(join(dir, 'new\nline.js'), 'x\n'), list.push('new\nline.js')), 'control character or a backslash'],
      ['another version', (dir) => put(join(dir, 'VERSION'), '0.0.1\n'), 'another version'],
      ['no program', (dir, list) => list.splice(list.indexOf('snote'), 1), 'not a snote build'],
      ['too many entries', (dir, list) => {
        for (let i = 0; i < 60; i++) {
          put(join(dir, `f${i}`), '');
          list.push(`f${i}`);
        }
      }, 'too large'],
      ['too large', (dir, list) => {
        writeFileSync(join(dir, 'big.bin'), '');
        truncateSync(join(dir, 'big.bin'), 160 * 1024 * 1024 + 1); // zeros: a few KiB as xz, over 160 MiB unpacked
        list.push('big.bin');
      }, 'too large'],
      ['stream past the archive', () => undefined, 'too large'],
    ];
    for (const [label, make, text] of cases) {
      const evil = hostile(make);
      if (label === 'stream past the archive') {
        // a valid small archive, then a second xz stream of zeros: tar lists only the archive (zero blocks end it), so only
        // the cap on the unpacked stream refuses it
        const pad = join(mkdtempSync(join(work, 'pad-')), 'pad');
        writeFileSync(pad, '');
        truncateSync(pad, 160 * 1024 * 1024 + 64 * 1024 + 10240 + 1);
        expect(sh('xz', ['-k', '-T1', pad]).status).toBe(0);
        const tarball = Buffer.concat([evil.tarball, readFileSync(`${pad}.xz`)]);
        Object.assign(evil, signed(programsList(VER, tarball, readFileSync(installer))), { tarball });
      }
      mode = { sums: evil.sums, sig: evil.sig, tarball: evil.tarball };
      const h = makeHome();
      const before = dataFolder(h);
      const r = await install(h);
      expect(r.status, label).not.toBe(0);
      expect(r.stderr, label).toContain(text);
      expect(r.stderr, label).toContain('nothing was installed');
      expect(dataFolder(h), label).toEqual(before);
      notInstalled(h);
      noScratch(h);
    }
    // dictionary over the memory bound: a valid archive whose xz dictionary needs 1 GiB, with its own hash in the signed list;
    // only the decoder's memory limit refuses it (#1085 security line L1)
    const big = bigDictionary(hostile(() => undefined).tarball);
    mode = { ...signed(programsList(VER, big, readFileSync(installer))), tarball: big };
    const h = makeHome();
    const before = dataFolder(h);
    const r = await install(h);
    expect(r.status, 'dictionary over the memory bound').toBe(1);
    expect(r.stderr, 'dictionary over the memory bound').toContain('snote install: the download is not a valid archive');
    expect(dataFolder(h), 'dictionary over the memory bound').toEqual(before);
    notInstalled(h);
    noScratch(h);
    mode = {};
  }, 120000);

  it('6: WHEN `id -u` prints `0`, or `SNOTE_INSTALL_BASE` is not the default or `http://127.0.0.1:<port>`, or the download is redirected to another host, or `HOME` is not an absolute folder, or a snote holds `run.lock`, THEN it refuses with a plain sentence, writes nothing, and the script holds the A3 curl flags, no `sudo`, `su` or `pkexec`, no `-k` or `--insecure`, no `sha256sum -c` and no other host', async () => {
    mode = {};
    // root: a PATH-shimmed id
    const shimDir = mkdtempSync(join(work, 'fakeid-'));
    put(join(shimDir, 'id'), '#!/bin/sh\necho 0\n', 0o755);
    chmodSync(join(shimDir, 'id'), 0o755);
    const root0 = makeHome();
    const asRoot = await install(root0, { PATH: `${shimDir}:${process.env.PATH ?? ''}` });
    expect(asRoot.status).not.toBe(0);
    expect(asRoot.stderr).toContain('do not run this as root');
    expect(existsSync(join(root0.home, '.local', 'bin'))).toBe(false);
    expect(existsSync(root0.appRoot)).toBe(false);
    const rel = makeHome();
    const relHome = await install(rel, { HOME: '.' }); // a relative HOME that exists (the working folder is the temp home)
    expect(relHome.status).not.toBe(0);
    expect(relHome.stderr).toContain('HOME must be an absolute folder you own');
    expect(existsSync(rel.appRoot)).toBe(false);
    // the seam accepts only the default or a loopback address
    for (const bad of ['http://example.com', 'http://127.0.0.1.evil.example:1', 'https://127.0.0.1:1', 'http://localhost:1', 'http://127.0.0.1:1/x']) {
      const h = makeHome();
      const r = await install(h, { SNOTE_INSTALL_BASE: bad });
      expect(r.status).not.toBe(0);
      expect(r.stderr).toContain('SNOTE_INSTALL_BASE is not allowed');
      expect(existsSync(h.appRoot)).toBe(false);
    }
    // a redirect to a host that is not GitHub (here localhost against the 127.0.0.1 seam), for the list and for the tarball
    for (const m of [{ sumsFault: 'redirect-other-host' }, { tarballFault: 'redirect-other-host' }] as Mode[]) {
      mode = m;
      const h = makeHome();
      const r = await install(h);
      expect(r.status).not.toBe(0);
      expect(r.stderr).toContain('download refused: unexpected host');
      notInstalled(h);
      noScratch(h);
    }
    mode = {};
    // a running snote: a shared lock on run.lock
    const h = makeHome();
    expect((await install(h)).status).toBe(0);
    const before = snapshot(h.home);
    // the holder's child runs until its input closes, so no process outlives the test and the lock is free once both have exited
    const holder = spawn('flock', ['-s', join(h.appRoot, 'run.lock'), 'sh', '-c', 'echo $$; exec cat >/dev/null'], { stdio: ['pipe', 'pipe', 'ignore'] });
    const released = new Promise<void>((ok) => holder.on('close', () => ok()));
    const child = await new Promise<number>((ok) => holder.stdout?.once('data', (d) => ok(Number(String(d).trim())))); // the lock is held once the child prints its pid
    const busy = await install(h);
    holder.stdin?.end();
    await released;
    expect(() => process.kill(child, 0)).toThrow(); // the child under flock has exited too
    expect(busy.status).not.toBe(0);
    expect(busy.stderr).toContain('snote is running: quit it and run the installer again');
    expect(snapshot(h.home)).toEqual(before);
    expect((await install(h)).status).toBe(0); // the lock went with the holder: nothing else holds it
    // the script text
    const code = readFileSync(installer, 'utf8').split('\n').filter((l) => !l.trim().startsWith('#')).join('\n');
    expect(code).toContain("--proto '=https' --proto-redir '=https'");
    for (const flag of ['--tlsv1.2', '-fsSL', '--max-redirs 3', '--max-time 120', '--max-filesize', "-w '%{url_effective}'"]) expect(code).toContain(flag);
    expect(code).not.toMatch(/(^|[\s;&|(])(sudo|su|pkexec)([\s;&|)]|$)/m);
    expect(code).not.toMatch(/(^|\s)(-k|--insecure|--proxy\S*)(\s|$)/m);
    expect(code).not.toMatch(/\|\s*(ba|z|da)?sh\b/);
    expect(code).not.toContain('sha256sum -c');
    expect(code).not.toContain('raw.githubusercontent.com');
    expect(code).not.toContain('api.github.com');
    expect(code).toContain('BASE_DEFAULT="https://github.com/Donnishcomau/snote/releases"');
    expect(code).toContain('case "$host" in github.com|release-assets.githubusercontent.com|objects.githubusercontent.com) ;; *) fail "download refused: unexpected host $host" ;; esac');
  }, 90000);

  it('7: WHEN the new build does not start THEN an update exits non-zero with `update failed: the new build did not start, so the old one was kept` and leaves the home byte for byte as it was (the kept build back in app, the shim unchanged, no stage), and a first install exits non-zero with `install failed: the new build did not start, so nothing was installed` and installs nothing', async () => {
    mode = {};
    const h = makeHome();
    expect((await install(h)).status).toBe(0);
    const before = snapshot(h.home);
    const broken = hostile((dir) => put(join(dir, 'cli.js'), 'process.exit(3);\n'));
    mode = { sums: broken.sums, sig: broken.sig, tarball: broken.tarball };
    const update = await install(h);
    expect(update.status).not.toBe(0);
    expect(update.stderr).toContain('update failed: the new build did not start, so the old one was kept');
    expect(snapshot(h.home)).toEqual(before);
    noScratch(h);
    const fresh = makeHome();
    const first = await install(fresh);
    expect(first.status).not.toBe(0);
    expect(first.stderr).toContain('install failed: the new build did not start, so nothing was installed');
    notInstalled(fresh);
    noScratch(fresh);
    mode = {};
  }, 60000);

  it('8: WHEN snote runs through the shim THEN the installer refuses with `snote is running: quit it and run the installer again` until snote quits and installs after, and WHEN app is missing and app.prev holds a build THEN the shim runs the kept build', async () => {
    mode = {};
    const h = makeHome();
    expect((await install(h)).status).toBe(0);
    // a snote that runs until its input closes
    writeFileSync(join(h.appRoot, 'app', 'cli.js'), "process.stdout.write('running\\n'); process.stdin.resume(); process.stdin.on('end', () => process.exit(0));\n");
    const app = spawn(h.shim, [], { env: envFor(h), stdio: ['pipe', 'pipe', 'ignore'] });
    const quit = new Promise<number | null>((ok) => app.on('close', (code) => ok(code)));
    await new Promise<void>((ok) => app.stdout?.once('data', () => ok())); // snote is running once it prints
    const busy = await install(h);
    app.stdin?.end();
    expect(await quit).toBe(0);
    expect(busy.status).not.toBe(0);
    expect(busy.stderr).toContain('snote is running: quit it and run the installer again');
    expect((await install(h)).status).toBe(0);
    // between the two renames of an update: no app/cli.js, the kept build in app.prev
    writeFileSync(join(h.appRoot, 'app.prev', 'cli.js'), "console.log('snote kept');\n");
    rmSync(join(h.appRoot, 'app'), { recursive: true, force: true });
    const ran = spawnSync(h.shim, ['--version'], { env: envFor(h), encoding: 'utf8', timeout: 10000 });
    expect(ran.stdout).toBe('snote kept\n');
  }, 60000);

  it('9: WHEN `~/.local/bin/snote` becomes a symlink after the first check (here the new build makes it during its start check) THEN it refuses with `is a symlink; refusing to use it` before the swap, installs nothing, leaves the symlink as it was and leaves no shim temp file in `~/.local/bin`', async () => {
    const h = makeHome();
    // the start check runs with a temp HOME, so the build names the real shim path
    const racing = hostile((dir, list) => {
      put(join(dir, 'shim-path'), h.shim);
      list.push('shim-path');
      put(join(dir, 'cli.js'), `import('node:fs').then((fs) => { fs.symlinkSync('/usr/bin/true', fs.readFileSync(new URL('./shim-path', 'file://' + process.argv[1]), 'utf8')); console.log('snote ${VER}'); });\n`);
    });
    mode = { sums: racing.sums, sig: racing.sig, tarball: racing.tarball };
    const r = await install(h);
    expect(r.status).not.toBe(0);
    expect(r.stderr).toContain('is a symlink; refusing to use it');
    expect(readdirSync(h.bin)).toEqual(['snote']);
    expect(lstatSync(h.shim).isSymbolicLink()).toBe(true);
    expect(existsSync(join(h.appRoot, 'app'))).toBe(false);
    noScratch(h);
    mode = {};
  }, 30000);

  it('10: WHEN the new build hangs in its start check THEN the check ends at its bound (here SNOTE_INSTALL_START_SECS=0.5), the hung build is gone, an update exits non-zero with `update failed: the new build did not start, so the old one was kept` and leaves the home byte for byte as it was', async () => {
    mode = {};
    const h = makeHome();
    expect((await install(h)).status).toBe(0);
    const before = snapshot(h.home);
    const pidFile = join(work, `hung-${homes}.pid`);
    // it would print its version after 4 s: only the bound stops it from passing
    const hung = hostile((dir) =>
      put(join(dir, 'cli.js'), `require('node:fs').writeFileSync(${JSON.stringify(pidFile)}, String(process.pid)); setTimeout(() => console.log('snote ${VER}'), 4000);\n`),
    );
    mode = { sums: hung.sums, sig: hung.sig, tarball: hung.tarball };
    const r = await install(h, { SNOTE_INSTALL_START_SECS: '0.5' });
    mode = {};
    expect(r.status).not.toBe(0);
    expect(r.stderr).toContain('update failed: the new build did not start, so the old one was kept');
    const pid = Number(readFileSync(pidFile, 'utf8'));
    expect(() => process.kill(pid, 0)).toThrow();
    expect(snapshot(h.home)).toEqual(before);
    noScratch(h);
    expect(readFileSync(installer, 'utf8')).toContain('\nstart_secs=10\n'); // the bound without the seam
  }, 60000);

  it('11: WHEN the new build exits 0 but its stdout is not exactly `snote <ver>` (a warning only, the version on stderr only, an extra line, another version) THEN an update exits non-zero with `update failed: the new build did not start, so the old one was kept` and leaves the home byte for byte as it was', async () => {
    mode = {};
    const h = makeHome();
    expect((await install(h)).status).toBe(0);
    const before = snapshot(h.home);
    const bodies = [
      "console.log('warning: something is off');\n",
      `console.error('snote ${VER}');\n`,
      `console.log('snote ${VER}'); console.log('extra');\n`,
      "console.log('snote 0.2.8');\n",
    ];
    for (const body of bodies) {
      const bad = hostile((dir) => put(join(dir, 'cli.js'), body));
      mode = { sums: bad.sums, sig: bad.sig, tarball: bad.tarball };
      const r = await install(h);
      expect({ body, status: r.status === 0 }).toEqual({ body, status: false });
      expect(r.stderr).toContain('update failed: the new build did not start, so the old one was kept');
      expect(snapshot(h.home)).toEqual(before);
    }
    mode = {};
    noScratch(h);
  }, 90000);

  it('12: WHEN the start check runs THEN the build sees only PATH, a temp HOME and temp XDG_* folders inside the stage and SNOTE_UPDATE_CHECK=off, the real data folder stays byte-identical even when the build writes its HOME, the temp HOME is gone after, and a process the build leaves behind does not hold run.lock (the next install exits 0)', async () => {
    mode = {};
    const h = makeHome();
    const dataBefore = dataFolder(h);
    const rec = join(work, `probe-${homes}.json`);
    const probe = hostile((dir) =>
      put(
        join(dir, 'cli.js'),
        [
          "const fs = require('node:fs');",
          "const home = process.env.HOME || '/nonexistent';",
          "fs.mkdirSync(home + '/.local/share/snote', { recursive: true });",
          "fs.writeFileSync(home + '/.local/share/snote/notes.json', 'clobbered');",
          // the leftover keeps every descriptor the build was given, fd 9 included when it is open
          "let stdio = ['ignore', 'ignore', 'ignore'];",
          "try { fs.fstatSync(9); stdio = ['ignore', 'ignore', 'ignore', 'ignore', 'ignore', 'ignore', 'ignore', 'ignore', 'ignore', 9]; } catch { /* fd 9 is closed */ }",
          "const left = require('node:child_process').spawn('/bin/sh', ['-c', 'exec sleep 20'], { detached: true, stdio });",
          'left.unref();',
          `fs.writeFileSync(${JSON.stringify(rec)}, JSON.stringify({ env: process.env, left: left.pid }));`,
          `console.log('snote ${VER}');`,
        ].join('\n') + '\n',
      ),
    );
    mode = { sums: probe.sums, sig: probe.sig, tarball: probe.tarball };
    const left: number[] = [];
    try {
      const r = await install(h);
      expect(existsSync(rec)).toBe(true); // the start check ran the build
      const seen = JSON.parse(readFileSync(rec, 'utf8')) as { env: Record<string, string>; left: number };
      left.push(seen.left);
      expect(r.stderr).toBe('');
      expect(r.status).toBe(0);
      expect(Object.keys(seen.env).sort()).toEqual(['HOME', 'PATH', 'SNOTE_UPDATE_CHECK', 'XDG_CACHE_HOME', 'XDG_CONFIG_HOME', 'XDG_DATA_HOME', 'XDG_STATE_HOME']);
      expect(seen.env.PATH).toBe('/usr/bin:/bin');
      expect(seen.env.SNOTE_UPDATE_CHECK).toBe('off');
      expect(seen.env.HOME.startsWith(join(h.appRoot, 'app.'))).toBe(true);
      for (const k of ['XDG_CACHE_HOME', 'XDG_CONFIG_HOME', 'XDG_DATA_HOME', 'XDG_STATE_HOME']) expect(seen.env[k].startsWith(join(h.appRoot, 'app.'))).toBe(true);
      expect(existsSync(seen.env.HOME)).toBe(false);
      expect(dataFolder(h)).toEqual(dataBefore);
      expect(() => process.kill(seen.left, 0)).not.toThrow(); // the leftover still runs
      const again = await install(h);
      left.push((JSON.parse(readFileSync(rec, 'utf8')) as { left: number }).left);
      expect(again.stderr).toBe('');
      expect(again.status).toBe(0);
      noScratch(h);
    } finally {
      mode = {};
      for (const p of left) {
        try {
          process.kill(p, 'SIGKILL');
        } catch {
          // already gone
        }
      }
    }
  }, 60000);

  /** Wait (polling every 25 ms, at most `ms`) until `ok()` holds; false when it never did. */
  async function until(ok: () => boolean, ms = 8000): Promise<boolean> {
    for (const end = Date.now() + ms; Date.now() < end; await new Promise((r) => setTimeout(r, 25))) if (ok()) return true;
    return ok();
  }
  const alive = (pid: number): boolean => {
    try {
      process.kill(pid, 0);
      return true;
    } catch {
      return false;
    }
  };
  /** `reaped` once /proc has no entry for `pid` (ENOENT only); otherwise its State and PPid (a zombie is dead but not reaped: kill(pid, 0)
   * still succeeds on it). Any other read error throws, so a missing or hidden /proc can never pass as reaped. */
  const reapState = (pid: number): string => {
    let s: string;
    try {
      s = readFileSync(`/proc/${pid}/status`, 'utf8');
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code === 'ENOENT') return 'reaped';
      throw e;
    }
    return ['State', 'PPid'].map((k) => new RegExp(`^${k}:\\s*(.*)$`, 'm').exec(s)?.[1] ?? '?').join(' | PPid: ');
  };
  /** True once /proc/<pid>/status shows both SIGINT (bit 1) and SIGTERM (bit 14) caught — i.e., `bounded()` has finished
   * forking the watchdog and re-installed `trap cleanup EXIT`, `INT` and `TERM` after its `trap -` (#1021). */
  const trapsArmed = (pid: number): boolean => {
    try {
      const m = /^SigCgt:\s*([0-9a-f]+)$/mi.exec(readFileSync(`/proc/${pid}/status`, 'utf8'));
      return m !== null && (BigInt('0x' + m[1]) & 0x4002n) === 0x4002n;
    } catch {
      return false;
    }
  };
  /** The installer's parent in test 13: a child subreaper (PR_SET_CHILD_SUBREAPER) that waits for the installer only and reaps
   * nothing else until its stdin closes. Every process the installer orphans is re-parented to it, never to PID 1, so a build the
   * installer did not reap is still there (`Z (zombie)` or running, PPid the wrapper) when the installer has exited, whether or not
   * PID 1 reaps (#1162 --init). After stdin closes it reaps only the orphans already dead (WNOHANG) and exits: a live one (a bounded
   * watchdog's `sleep`, up to 120 s) moves on to the next reaper, as it did before. SIGPIPE and SIGXFSZ go back to default before the
   * exec (Python ignores them); SIGINT and SIGTERM are also reset to SIG_DFL so bash can never inherit them ignored (#1021). */
  const SUBREAPER = [
    'import ctypes, os, signal, sys',
    'if ctypes.CDLL(None, use_errno=True).prctl(36, 1, 0, 0, 0) != 0: sys.exit(97)',
    'pid = os.fork()',
    'if pid == 0:',
    '    signal.signal(signal.SIGPIPE, signal.SIG_DFL); signal.signal(signal.SIGXFSZ, signal.SIG_DFL); signal.signal(signal.SIGINT, signal.SIG_DFL); signal.signal(signal.SIGTERM, signal.SIG_DFL)',
    '    os.dup2(os.open(os.devnull, os.O_RDONLY), 0)',
    '    os.execvp(sys.argv[1], sys.argv[1:])',
    'print("child", pid, flush=True)',
    'print("exited", os.waitstatus_to_exitcode(os.waitpid(pid, 0)[1]), flush=True)',
    'sys.stdin.read()',
    'while True:',
    '    try:',
    '        if os.waitpid(-1, os.WNOHANG)[0] == 0: break',
    '    except ChildProcessError: break',
  ].join('\n');

  it('13: WHEN the installer gets SIGINT, or SIGTERM, while the new build blocks in its start check (an update after two installs, and a first install) THEN it exits non-zero, the blocked build is gone and reaped by the installer before it exits (checked under a non-reaping subreaper parent, so it holds whether or not PID 1 reaps), the update leaves the home byte for byte as it was (app, app.prev and the shim) and the first install installs nothing (no app, no shim), the data folder is unchanged and no stage is left', async () => {
    // /proc must be readable, or reapState / trapsArmed could not observe the build or installer (, #1021)
    const selfStatus = readFileSync('/proc/self/status', 'utf8');
    expect(selfStatus).toMatch(/^PPid:\s*\d+$/m);
    expect(selfStatus).toMatch(/^SigCgt:\s*[0-9a-f]+$/mi);
    mode = {};
    const upd = makeHome();
    expect((await install(upd)).status).toBe(0);
    expect((await install(upd)).status).toBe(0);
    for (const [h, signal] of [[upd, 'SIGINT'], [makeHome(), 'SIGTERM']] as const) {
      const before = snapshot(h.home);
      const pidFile = join(work, `blocked-${homes}-${signal}.pid`);
      const pidTmp = `${pidFile}.tmp`;
      // the build writes its pid atomically and then never exits: only the signal (well inside the 10 s bound) ends the run; under
      // SUBREAPER an unreaped child stays visible as Z (zombie) until the installer calls wait "$bpid"
      const blocked = hostile((dir) => put(join(dir, 'cli.js'), `globalThis.held = Buffer.alloc(4 * 1024 * 1024, 1); const fs = require('node:fs'); fs.writeFileSync(${JSON.stringify(pidTmp)}, String(process.pid)); fs.renameSync(${JSON.stringify(pidTmp)}, ${JSON.stringify(pidFile)}); setInterval(() => {}, 1000);\n`));
      mode = { sums: blocked.sums, sig: blocked.sig, tarball: blocked.tarball };
      const w = spawn('python3', ['-I', '-c', SUBREAPER, 'bash', installer], { cwd: h.home, env: envFor(h), stdio: ['pipe', 'pipe', 'pipe'] });
      let out = '';
      let err = '';
      w.stdout.on('data', (d) => (out += d));
      w.stderr.on('data', (d) => (err += d));
      const closed = new Promise<number | null>((ok) => w.on('close', (status) => ok(status)));
      let pid = 0;
      try {
        expect(await until(() => /^child \d+$/m.test(out), 20000), err).toBe(true);
        const child = Number(/^child (\d+)$/m.exec(out)?.[1]);
        // wait for BOTH the build's start marker AND bash re-arming INT/TERM traps after `bounded()`'s `trap -` (#1021)
        expect(await until(() => existsSync(pidFile) && /^\d+$/.test(readFileSync(pidFile, 'utf8')) && trapsArmed(child), 20000), err).toBe(true);
        pid = Number(readFileSync(pidFile, 'utf8'));
        process.kill(child, signal);
        expect(await until(() => /^exited -?\d+$/m.test(out), 20000), err).toBe(true);
        mode = {};
        expect(Number(/^exited (-?\d+)$/m.exec(out)?.[1])).not.toBe(0);
        // reaped by the installer itself before it exits: the wrapper reaps nothing yet, so an orphaned build is still its child here
        expect(reapState(pid)).toBe('reaped');
        if (h === upd) expect(snapshot(h.home)).toEqual(before);
        else notInstalled(h);
        expect(dataFolder(h)).toEqual(dataFolder(upd));
        noScratch(h);
      } finally {
        mode = {};
        if (pid && alive(pid)) process.kill(pid, 'SIGKILL');
        w.stdin.end();
        expect(await closed).toBe(0);
      }
    }
  }, 60000);

  it('14: WHEN an update whose build does not start runs on a home installed twice (so app.prev holds the first build) THEN it exits non-zero with `update failed: the new build did not start, so the old one was kept` and app.prev, app and the shim are byte for byte as they were', async () => {
    mode = {};
    const h = makeHome();
    expect((await install(h)).status).toBe(0);
    expect((await install(h)).status).toBe(0);
    expect(existsSync(join(h.appRoot, 'app.prev', 'cli.js'))).toBe(true);
    const before = snapshot(h.home);
    const broken = hostile((dir) => put(join(dir, 'cli.js'), 'process.exit(3);\n'));
    mode = { sums: broken.sums, sig: broken.sig, tarball: broken.tarball };
    const r = await install(h);
    mode = {};
    expect(r.status).not.toBe(0);
    expect(r.stderr).toContain('update failed: the new build did not start, so the old one was kept');
    expect(snapshot(h.home)).toEqual(before);
    noScratch(h);
  }, 60000);

  it('15: WHEN the installer gets SIGINT, SIGTERM or SIGHUP after app became app.prev and before the shim is written (a copy of the installer that waits there; the shipped file is not edited) on an update after two installs THEN it exits 0, app is the new build, app.prev is byte for byte the old app and the shim runs', async () => {
    const anchor = '  mv_dir "$app_dir" "$prev_dir"\n';
    const src = readFileSync(installer, 'utf8');
    expect(src.split(anchor).length).toBe(2);
    // the copy marks the window and waits there until the test has sent the signal
    const paused = join(work, 'install-paused');
    writeFileSync(paused, src.replace(anchor, `${anchor}  : > "$HOME/in-window"; until [ -e "$HOME/go" ]; do sleep 0.05; done\n`), { mode: 0o700 });
    for (const signal of ['SIGINT', 'SIGTERM', 'SIGHUP'] as const) {
      mode = {};
      const h = makeHome();
      expect((await install(h)).status).toBe(0);
      expect((await install(h)).status).toBe(0);
      const oldApp = snapshot(join(h.appRoot, 'app'));
      const next = hostile((dir) => put(join(dir, 'cli.js'), `console.log('snote ${VER}'); // the new build\n`));
      mode = { sums: next.sums, sig: next.sig, tarball: next.tarball };
      const c = spawn('bash', [paused], { cwd: h.home, env: envFor(h), stdio: ['ignore', 'pipe', 'pipe'] });
      let stdout = '';
      c.stdout.on('data', (d) => (stdout += d));
      const closed = new Promise<number | null>((ok) => c.on('close', (status) => ok(status)));
      expect(await until(() => existsSync(join(h.home, 'in-window')))).toBe(true);
      c.kill(signal);
      writeFileSync(join(h.home, 'go'), '');
      const status = await closed;
      mode = {};
      rmSync(join(h.home, 'in-window'), { force: true });
      rmSync(join(h.home, 'go'), { force: true });
      expect({ signal, status }).toEqual({ signal, status: 0 });
      expect(stdout).toContain('is installed');
      expect(readFileSync(join(h.appRoot, 'app', 'cli.js'), 'utf8')).toContain('// the new build');
      expect(snapshot(join(h.appRoot, 'app.prev'))).toEqual(oldApp);
      const run = spawnSync('sh', [h.shim, '--version'], { cwd: h.home, env: envFor(h), encoding: 'utf8', timeout: 20000 });
      expect(run.stdout).toBe(`snote ${VER}\n`);
      noScratch(h);
    }
  }, 60000);

  it('16: WHEN the signed programs list has a NUL byte, no final newline, no bytes, other than 5 lines (4, 6 in the ruling 9 form with a darwin-x64 line, 6 with a repeated line, a blank 6th line), CRLF line ends, a line 1 that is not `snote-programs <3 or 4 numbers> <40 lowercase hex>` (the 0.2.x `snote-assets` head, a path-like version), a hash that is not 64 lowercase hex, one space, lines 2 to 4 swapped, or a name other than this version\'s darwin-arm64 tarball, linux-x64 tarball (the .tar.gz name, another version, another target, darwin-x64 in either tarball line), snote-install and PROGRAMS.PROVENANCE THEN it exits non-zero with `the checksum list is not valid (<the check>)`; each list is signed, so the parse itself refuses it; it never asks for the tarball, leaves the existing install byte for byte as it was and removes its stage, and the well-formed list still installs', async () => {
    mode = {};
    const h = makeHome();
    expect((await install(h)).status).toBe(0);
    const before = snapshot(h.home);
    const [l1, l2, l3, l4, l5] = sums.split('\n');
    const hx = l3.slice(0, 64);
    const list = (...l: string[]): string => l.join('\n') + '\n';
    const bad = (why: string): string => `the checksum list is not valid (${why})`;
    const intel = (h: string): string => `${h}  snote-${VER}-darwin-x64.tar.xz`;
    const cases: [string, string][] = [
      [`snote-programs\0 ${VER} ${COMMIT}\n${l2}\n${l3}\n${l4}\n${l5}\n`, bad('NUL byte')],
      [sums.slice(0, -1), bad('no final newline')],
      ['', bad('no final newline')],
      [list(l1, l2, l3, l4), bad('not 5 lines')],
      [list(l1, l2, intel(l2.slice(0, 64)), l3, l4, l5), bad('not 5 lines')],
      [`${sums}${l5}\n`, bad('not 5 lines')],
      [`${sums}\n`, bad('not 5 lines')],
      [sums.replace(/\n/g, '\r\n'), bad('line 1')],
      [list(l1.replace('snote-programs', 'snote-assets'), l2, l3, l4, l5), bad('line 1')],
      [list(l1.replace(VER, '../0.2.9'), l2, l3, l4, l5), bad('line 1')],
      [list(l1.replace(VER, '0.2/9'), l2, l3, l4, l5), bad('line 1')],
      [list(l1.replace(VER, '0.2'), l2, l3, l4, l5), bad('line 1')],
      [list(l1.replace(VER, '0.2.9.1.1'), l2, l3, l4, l5), bad('line 1')],
      [list(l1.replace(COMMIT, COMMIT.slice(1)), l2, l3, l4, l5), bad('line 1')],
      [list(l1.replace(COMMIT, COMMIT.toUpperCase()), l2, l3, l4, l5), bad('line 1')],
      [list(l1, l4, l3, l2, l5), bad('line 2')],
      [list(l1, l3, l2, l4, l5), bad('line 2')],
      [list(l1, l2.slice(1), l3, l4, l5), bad('line 2')],
      [list(l1, `0${l2}`, l3, l4, l5), bad('line 2')],
      [list(l1, intel(l2.slice(0, 64)), l3, l4, l5), bad('line 2')],
      [list(l1, l2, intel(hx), l4, l5), bad('line 3')],
      [list(l1, l2, l3.slice(1), l4, l5), bad('line 3')],
      [list(l1, l2, `0${l3}`, l4, l5), bad('line 3')],
      [list(l1, l2, `${hx.toUpperCase()}${l3.slice(64)}`, l4, l5), bad('line 3')],
      [list(l1, l2, `${hx} ${l3.slice(66)}`, l4, l5), bad('line 3')],
      [list(l1, l2, `${hx}  snote-${VER}-linux-x64.tar.gz`, l4, l5), bad('line 3')],
      [list(l1, l2, `${hx}  snote-0.2.8-linux-x64.tar.xz`, l4, l5), bad('line 3')],
      [list(l1, l2, `${hx}  snote-${VER}-linux-arm64.tar.xz`, l4, l5), bad('line 3')],
      [list(l1, l2, `${hx}  ../${l3.slice(66)}`, l4, l5), bad('line 3')],
      [list(l1, l2, `${hx}  x/${l3.slice(66)}`, l4, l5), bad('line 3')],
      [list(l1, l2, `${hx}  /${l3.slice(66)}`, l4, l5), bad('line 3')],
      [list(l1, l2, l3, l4.slice(1), l5), bad('line 4')],
      [list(l1, l2, l3, `${l4.slice(0, 64)}  ./snote-install`, l5), bad('line 4')],
      [list(l1, l2, l3, l4, `${l5} `), bad('line 5')],
    ];
    for (const [text, why] of cases) {
      mode = signed(text);
      const asked = served.length;
      const r = await install(h);
      mode = {};
      expect({ text, status: r.status === 0 ? 0 : 'non-zero', why: r.stderr.includes(why) }).toEqual({ text, status: 'non-zero', why: true });
      expect({ text, tarball: served.slice(asked).filter((u) => u.endsWith('.tar.xz')) }).toEqual({ text, tarball: [] });
      expect(snapshot(h.home)).toEqual(before);
      noScratch(h);
    }
    expect((await install(h)).status).toBe(0);
    noScratch(h);
  }, 90000);

  it('17: WHEN the shim runs `--focus-or-launch` and the build starts a detached child and exits THEN the exclusive flock a swap needs fails while the build runs, the build held no fd on run.lock, the child holds none and an exclusive flock on run.lock succeeds while the child runs; with any other first word the build holds run.lock', async () => {
    mode = {};
    const h = makeHome();
    expect((await install(h)).status).toBe(0);
    const pidFile = join(h.tmp, 'child.pid');
    const lock = realpathSync(join(h.appRoot, 'run.lock'));
    writeFileSync(join(h.appRoot, 'app', 'cli.js'), probeCli(VER, pidFile, lock));

    const launcher = await launchedChild(h.shim, ['--focus-or-launch'], envFor(h), pidFile);
    try {
      expect({ status: launcher.status, started: launcher.pid > 0 }).toEqual({ status: 0, started: true });
      expect(swapProbe(pidFile)).toBe('1');
      expect(ownFds(pidFile)).not.toContain(lock);
      expect(fdsOn(launcher.pid, lock)).toEqual([]);
      expect(exclusiveFree(lock)).toBe(0);
    } finally {
      stop(launcher.pid);
    }
    rmSync(pidFile, { force: true });

    const other = await launchedChild(h.shim, ['--not-the-launcher'], envFor(h), pidFile);
    stop(other.pid);
    expect(other.status).toBe(0);
    expect(ownFds(pidFile)).toContain(lock);
  }, 60000);

  it('18: WHEN `uname` reports a Mac on Apple silicon, an Intel Mac or Linux on arm64, or xz is not on PATH THEN it exits 1 with its one line (the Apple silicon line names `brew install donnishcomau/snote/snote`; an Intel Mac has no program, ruling 10), asks the server for nothing and writes nothing in the home; WHEN an install of 0.3.0 is there and the list offers 0.2.9 (or 0.2.10, or 0.2.9.1) THEN it exits 1 with `the list offers snote 0.2.9, which is older than the 0.3.0 you have; nothing was changed`, never asks for the tarball and leaves the home byte for byte as it was; WHEN the installed VERSION is not plain digits or cannot be read (mode 000) THEN it sets no floor and installs', async () => {
    mode = {};
    const fake = (os: string, cpu: string): string => {
      const d = mkdtempSync(join(work, 'uname-'));
      put(join(d, 'uname'), `#!/bin/sh\ncase "$1" in -s) echo '${os}' ;; -m) echo '${cpu}' ;; *) exit 2 ;; esac\n`, 0o755);
      return `${d}:${process.env.PATH ?? '/usr/bin:/bin'}`;
    };
    const cases: Array<[string, string, string]> = [
      ['Darwin', 'arm64', 'snote install: this installer is for Linux x86_64. On a Mac, run: brew install donnishcomau/snote/snote\n'],
      ['Darwin', 'x86_64', 'snote install: snote has no program for Intel Macs, only for Apple silicon and Linux x86_64; nothing was installed\n'],
      ['Linux', 'aarch64', 'snote install: snote has no program for Linux aarch64, only for Linux x86_64 and Apple silicon Macs; nothing was installed\n'],
      ['Linux', 'x86_64\u001b[2J', 'snote install: snote has no program for Linux x86_64__2J, only for Linux x86_64 and Apple silicon Macs; nothing was installed\n'],
    ];
    for (const [os, cpu, line] of cases) {
      const h = makeHome();
      const before = snapshot(h.home);
      const asked = served.length;
      const r = await install(h, { PATH: fake(os, cpu) });
      expect({ os, cpu, status: r.status, stderr: r.stderr }).toEqual({ os, cpu, status: 1, stderr: line });
      expect(served.length).toBe(asked);
      expect(snapshot(h.home)).toEqual(before);
    }
    // no xz: a PATH of links to every tool the installer uses except xz
    const tools = mkdtempSync(join(work, 'no-xz-'));
    for (const t of ['bash', 'tar', 'flock', 'sha256sum', 'mktemp', 'cmp', 'head', 'curl', 'uname', 'id', 'grep', 'sed', 'tr', 'wc', 'tail', 'cat', 'find', 'chmod', 'mkdir', 'mv', 'rm', 'sleep', 'kill', 'env', 'dirname', 'cp']) {
      const at = sh('sh', ['-c', `command -v ${t}`]).stdout.trim();
      if (at.startsWith('/')) symlinkSync(at, join(tools, t));
    }
    const nx = makeHome();
    const asked = served.length;
    const noXz = await install(nx, { PATH: tools });
    expect(noXz.status).toBe(1);
    expect(noXz.stderr).toBe('snote install: xz is needed to check and unpack the download and was not found; nothing was installed\n');
    expect(served.length).toBe(asked);
    notInstalled(nx);
    // the version floor
    const h = makeHome();
    expect((await install(h)).status).toBe(0);
    writeFileSync(join(h.appRoot, 'app', 'VERSION'), '0.3.0\n');
    const before = snapshot(h.home);
    const from = served.length;
    const older = await install(h);
    expect(older.status).toBe(1);
    expect(older.stderr).toBe(`snote install: the list offers snote ${VER}, which is older than the 0.3.0 you have; nothing was changed\n`);
    expect(served.slice(from).filter((u) => u.endsWith('.tar.xz'))).toEqual([]);
    expect(snapshot(h.home)).toEqual(before);
    noScratch(h);
    // numeric, not string, order: 0.2.10 and 0.2.9.1 are newer than 0.2.9
    for (const have of ['0.2.10', '0.2.9.1']) {
      writeFileSync(join(h.appRoot, 'app', 'VERSION'), `${have}\n`);
      const was = snapshot(h.home);
      const r = await install(h);
      expect([have, r.status, r.stderr]).toEqual([have, 1, `snote install: the list offers snote ${VER}, which is older than the ${have} you have; nothing was changed\n`]);
      expect(snapshot(h.home)).toEqual(was);
    }
    // a VERSION that is not plain digits sets no floor (a broken install can be repaired)
    writeFileSync(join(h.appRoot, 'app', 'VERSION'), 'garbage\n');
    expect((await install(h)).status).toBe(0);
    // nor does one that cannot be read
    chmodSync(join(h.appRoot, 'app', 'VERSION'), 0o000);
    const unreadable = await install(h);
    expect([unreadable.status, unreadable.stderr]).toEqual([0, '']);
    expect(readFileSync(join(h.appRoot, 'app', 'VERSION'), 'utf8')).toBe(`${VER}\n`);
  }, 90000);

  it('19: WHEN the shim starts snote with BUN_OPTIONS=--preload <a file in the working folder>, BUN_BE_BUN=1 and another BUN_* variable set THEN the program sees no BUN_* variable, and the other variables and the arguments arrive unchanged (#1101); WHEN `env` and `sed` stubs are first on PATH THEN the shim runs neither and still removes BUN_INSPECT', async () => {
    mode = {};
    const h = makeHome();
    expect((await install(h)).status).toBe(0);
    writeFileSync(join(h.appRoot, 'app', 'cli.js'), "console.log(JSON.stringify({ bun: Object.keys(process.env).filter((k) => k.startsWith('BUN_')), keep: process.env.KEEP_ME, args: process.argv.slice(2) }));\n");
    const r = spawnSync(h.shim, ['--version', 'two words'], {
      cwd: h.home, encoding: 'utf8', timeout: 10000,
      env: { ...envFor(h), BUN_OPTIONS: '--preload ./x.cjs', BUN_BE_BUN: '1', BUN_CONFIG_REGISTRY: 'http://127.0.0.1:9', BUN_INSTALL: '/x', KEEP_ME: 'kept' },
    });
    expect(r.status).toBe(0);
    expect(JSON.parse(r.stdout)).toEqual({ bun: [], keep: 'kept', args: ['--version', 'two words'] });
    // env and sed from PATH: stubs that write a marker and print nothing
    const stubs = mkdtempSync(join(work, 'env-stub-'));
    const marker = join(h.tmp, 'stub-ran');
    for (const t of ['env', 'sed']) put(join(stubs, t), `#!/bin/sh\necho ${t} >> ${JSON.stringify(marker)}\n`, 0o755);
    const s = spawnSync(h.shim, ['--version'], {
      cwd: h.home, encoding: 'utf8', timeout: 10000,
      env: { ...envFor(h), PATH: `${stubs}:${process.env.PATH ?? '/usr/bin:/bin'}`, BUN_INSPECT: '127.0.0.1:9', KEEP_ME: 'kept' },
    });
    expect([s.status, s.stderr]).toEqual([0, '']);
    expect(JSON.parse(s.stdout)).toEqual({ bun: [], keep: 'kept', args: ['--version'] });
    expect(existsSync(marker)).toBe(false);
  }, 30000);

  it('20: WHEN the shipped installer is read THEN its release-key lines are exactly the key lines of packaging/release/allowed_signers in order (at least 2), its program caps are 64 MiB, 160 MiB and 64 entries, and the three 0.2.x cap lines scripts/release-asset.sh reads for the Node bridge are the 0.2.13 values', () => {
    const text = readFileSync(INSTALLER, 'utf8');
    const signers = readFileSync(join(process.cwd(), 'packaging', 'release', 'allowed_signers'), 'utf8').split('\n').filter((l) => l.trim() !== '' && !l.startsWith('#'));
    expect(signers.length).toBeGreaterThanOrEqual(2);
    expect(keyLines(text)).toEqual(signers);
    const lines = text.split('\n');
    for (const l of ['MAX_PROGRAM_TARBALL=67108864', 'MAX_PROGRAM_UNPACKED=167772160', 'MAX_PROGRAM_ENTRIES=64', 'MAX_TARBALL=8388608', 'MAX_UNPACKED=67108864', 'MAX_ENTRIES=2000']) {
      expect(lines.filter((x) => x === l), l).toEqual([l]);
    }
  });

  it('21: WHEN the shim runs `--focus-or-launch` and the build exits 1 or 2, or run.lock is missing, symlinked or unwritable, or app/snote is absent during a swap with app.prev/snote present THEN the shim propagates the exact exit status without fd-9 errors and falls back to app.prev/snote (#1268 point 4)', async () => {
    mode = {};
    const h = makeHome();
    expect((await install(h)).status).toBe(0);
    expect((await install(h)).status).toBe(0);
    const appCli = join(h.appRoot, 'app', 'cli.js');
    const prevCli = join(h.appRoot, 'app.prev', 'cli.js');
    const lockPath = join(h.appRoot, 'run.lock');

    // (a) non-zero exit propagation through `( run_cli "$@" ) 9>&-; exit`
    for (const code of [1, 2]) {
      writeFileSync(appCli, `process.exit(${code});\n`);
      const r = spawnSync(h.shim, ['--focus-or-launch'], { cwd: h.home, env: envFor(h), encoding: 'utf8', timeout: 10000 });
      expect({ code, status: r.status, stderr: r.stderr }).toEqual({ code, status: code, stderr: '' });
    }

    // (b) run.lock unwritable, symlinked, or missing: fd 9 was never opened, yet 9>&- succeeds cleanly and preserves exit codes
    writeFileSync(appCli, 'process.exit(process.argv.includes("--fail") ? 2 : 0);\n');
    chmodSync(lockPath, 0o400);
    expect(spawnSync(h.shim, ['--focus-or-launch'], { cwd: h.home, env: envFor(h), encoding: 'utf8', timeout: 10000 })).toMatchObject({ status: 0, stderr: '' });
    expect(spawnSync(h.shim, ['--focus-or-launch', '--fail'], { cwd: h.home, env: envFor(h), encoding: 'utf8', timeout: 10000 })).toMatchObject({ status: 2, stderr: '' });
    chmodSync(lockPath, 0o600);
    rmSync(lockPath);
    expect(spawnSync(h.shim, ['--focus-or-launch'], { cwd: h.home, env: envFor(h), encoding: 'utf8', timeout: 10000 })).toMatchObject({ status: 0, stderr: '' });
    expect(spawnSync(h.shim, ['--focus-or-launch', '--fail'], { cwd: h.home, env: envFor(h), encoding: 'utf8', timeout: 10000 })).toMatchObject({ status: 2, stderr: '' });
    const target = join(h.tmp, 'lock-target');
    writeFileSync(target, '');
    symlinkSync(target, lockPath);
    expect(spawnSync(h.shim, ['--focus-or-launch'], { cwd: h.home, env: envFor(h), encoding: 'utf8', timeout: 10000 })).toMatchObject({ status: 0, stderr: '' });
    expect(spawnSync(h.shim, ['--focus-or-launch', '--fail'], { cwd: h.home, env: envFor(h), encoding: 'utf8', timeout: 10000 })).toMatchObject({ status: 2, stderr: '' });
    rmSync(lockPath);
    writeFileSync(lockPath, '', { mode: 0o600 });

    // (c) app.prev/snote fallback inside run_cli() under --focus-or-launch (closing fd 9 and propagating exit code)
    const pidFile = join(h.tmp, 'prev-child.pid');
    const lock = realpathSync(lockPath);
    writeFileSync(prevCli, probeCli(VER, pidFile, lock));
    rmSync(join(h.appRoot, 'app', 'snote'));
    const prevRun = await launchedChild(h.shim, ['--focus-or-launch'], envFor(h), pidFile);
    try {
      expect({ status: prevRun.status, started: prevRun.pid > 0 }).toEqual({ status: 0, started: true });
      expect(ownFds(pidFile)).not.toContain(lock);
      expect(fdsOn(prevRun.pid, lock)).toEqual([]);
    } finally {
      stop(prevRun.pid);
    }
    writeFileSync(prevCli, 'process.exit(2);\n');
    expect(spawnSync(h.shim, ['--focus-or-launch'], { cwd: h.home, env: envFor(h), encoding: 'utf8', timeout: 10000 })).toMatchObject({ status: 2, stderr: '' });
  }, 60000);
});
