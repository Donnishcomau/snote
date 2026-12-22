/**
 * #434 B1: scripts/build-binary.mjs compiles the snote program for one target with the bun release pinned in
 * packaging/bun-version.txt and packs it as a reproducible tarball. These tests run the script with a stand-in bun (a Node
 * script inside zip archives the tests make and pin), so they need no network and no real bun; the real builds are the
 * brief's proof commands. Runs on Linux and macOS (needs `xz` on PATH — e.g. `brew install xz` on macOS; release builds pin `xz 5.8.4` in packaging/xz-version.txt: #1150), on every build host the script has a runner for (linux-x64,
 * linux-arm64 such as the CI pool, darwin-arm64): the expectations name this host's runner archive (#1080 fix round 1). The
 * targets are linux-x64 and darwin-arm64 only (#434 ruling 10: no darwin-x64). Each stand-in archive holds a different body
 * that names its own archive, so a test can tell which archive ran the build and which one the program embeds (#1100 review).
 */
import { spawn, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, symlinkSync, utimesSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { deflateRawSync, inflateRawSync } from 'node:zlib';
import { afterAll, describe, expect, it, vi } from 'vitest';
import { HOSTILE } from '../fixtures/hostile';

const root = join(__dirname, '..', '..');
const script = join(root, 'scripts', 'build-binary.mjs');
const work = mkdtempSync(join(tmpdir(), 'binary-build-'));
afterAll(() => rmSync(work, { recursive: true, force: true }));
const sha = (b: Buffer): string => createHash('sha256').update(b).digest('hex');
// CRC-32 here, not node:zlib's crc32, which needs Node 22.2 while package.json allows 22.0 (test 21)
const CRC = new Int32Array(256).map((_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c;
});
const crc = (buf: Buffer): number => {
  let c = -1;
  for (const b of buf) c = (CRC[(c ^ b) & 0xff] as number) ^ (c >>> 8);
  return (c ^ -1) >>> 0;
};
const ZIPS = { 'linux-x64': 'bun-linux-x64-baseline.zip', 'darwin-arm64': 'bun-darwin-aarch64.zip' } as const;
// the archive that runs the build on each build host (scripts/build-binary.mjs RUNNERS); bun-linux-aarch64.zip is a build tool only
const RUNNERS: Record<string, string> = { 'linux-x64': 'bun-linux-x64-baseline.zip', 'linux-arm64': 'bun-linux-aarch64.zip', 'darwin-arm64': 'bun-darwin-aarch64.zip' };
const HOST_RUNNER = RUNNERS[`${process.platform}-${process.arch}`] as string;
// a target whose archive is not this host's runner, so the runner and the embedded bun differ on every host (darwin-arm64 on
// Linux, linux-x64 on a darwin-arm64 host)
const CROSS = (Object.keys(ZIPS) as Array<keyof typeof ZIPS>).find((t) => ZIPS[t] !== HOST_RUNNER) as keyof typeof ZIPS;
let n = 0;
const fresh = (name: string): string => mkdtempSync(join(work, `${name}-${n++}-`));

// a stand-in bun from one archive: `--version` prints its version; `build` logs what it was given and which archive ran, and writes
// a program naming the hash of the bun it embeds and of cli.js, or, given `fail`, writes that text to stderr and exits 1. Given
// `hold`, `build` first writes hold.ready and waits (at most 30 s) for hold.go, so a test can signal the run while bun builds
interface Hold { ready: string; go: string }
const standIn = (archive: string, version: string, log: string, fail?: string, hold?: Hold): string =>
  [
    '#!/usr/bin/env node',
    `// stand-in bun from ${archive}`,
    "const fs = require('fs'); const crypto = require('crypto');",
    'const a = process.argv.slice(2);',
    `if (a[0] === '--version') { console.log(${JSON.stringify(version)}); process.exit(0); }`,
    fail === undefined ? '' : `process.stderr.write(${JSON.stringify(fail)}); process.exit(1);`,
    hold === undefined ? '' : `fs.writeFileSync(${JSON.stringify(hold.ready)}, ''); for (const t0 = Date.now(); !fs.existsSync(${JSON.stringify(hold.go)}) && Date.now() - t0 < 30000; ) Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 50);`,
    "const val = (k) => (a.find((x) => x.startsWith(k + '=')) || '').slice(k.length + 1);",
    `fs.appendFileSync(${JSON.stringify(log)}, JSON.stringify({ ran: ${JSON.stringify(archive)}, argv: a, files: fs.readdirSync('.').sort(), env: Object.keys(process.env).sort() }) + '\\n');`,
    "const h = (p) => crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');",
    "fs.writeFileSync(val('--outfile'), 'PROGRAM ' + h(val('--compile-executable-path')) + ' ' + h('cli.js') + '\\n');",
    '',
  ].join('\n');
// one zip entry `<stem>/bun`, deflated, as the bun releases pack it
function zip(stem: string, body: Buffer): Buffer {
  const name = Buffer.from(`${stem}/bun`);
  const data = deflateRawSync(body);
  const local = Buffer.alloc(30);
  local.writeUInt32LE(0x04034b50, 0); local.writeUInt16LE(20, 4); local.writeUInt16LE(8, 8);
  local.writeUInt32LE(crc(body), 14); local.writeUInt32LE(data.length, 18); local.writeUInt32LE(body.length, 22); local.writeUInt16LE(name.length, 26);
  const central = Buffer.alloc(46);
  central.writeUInt32LE(0x02014b50, 0); central.writeUInt16LE(20, 4); central.writeUInt16LE(20, 6); central.writeUInt16LE(8, 10);
  central.writeUInt32LE(crc(body), 16); central.writeUInt32LE(data.length, 20); central.writeUInt32LE(body.length, 24); central.writeUInt16LE(name.length, 28);
  const cdOff = local.length + name.length + data.length;
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(1, 8); end.writeUInt16LE(1, 10); end.writeUInt32LE(central.length + name.length, 12); end.writeUInt32LE(cdOff, 16);
  return Buffer.concat([local, name, data, central, name, end]);
}
interface Kit { bunDir: string; pins: string; xzPin: string; log: string; zips: Record<string, Buffer> }
// the version of this host's xz (and its liblzma), which each kit pins, so the tests run on whatever xz the host has (#1150)
const XZ_SAID = spawnSync('xz', ['--version'], { encoding: 'utf8', env: { PATH: process.env.PATH ?? '/usr/bin:/bin', LC_ALL: 'C' } }).stdout ?? '';
const HOST_XZ_MATCH = /^xz \(XZ Utils\) ([0-9]+\.[0-9]+\.[0-9]+)\n/.exec(XZ_SAID);
if (HOST_XZ_MATCH === null) throw new Error('test/packaging/binary-build.test.ts requires `xz` (XZ Utils) on PATH (install xz 5.8.4, e.g. `brew install xz` on macOS)');
const HOST_XZ = HOST_XZ_MATCH[1] as string;
const xzPinFile = (text: string): string => { const f = join(fresh('xzpin'), 'xz-version.txt'); writeFileSync(f, text); return f; };
// xz run by the test itself, with PATH only: `xz <args>` over the given bytes
const xzRun = (args: string[], input: Buffer): Buffer => spawnSync('xz', args, { input, env: { PATH: process.env.PATH ?? '/usr/bin:/bin' }, maxBuffer: 64 * 1024 * 1024 }).stdout;
/** a stand-in archive for every target and every build host's runner, and a pins file listing them; `say` is what each bun prints for --version */
function bunKit(say = '9.9.9', pinVersion = '9.9.9', fail?: string, hold?: Hold): Kit {
  const dir = fresh('bun');
  const log = join(dir, 'calls.log');
  const zips: Record<string, Buffer> = {};
  for (const z of new Set([...Object.values(ZIPS), ...Object.values(RUNNERS)])) {
    zips[z] = zip(z.replace(/\.zip$/, ''), Buffer.from(standIn(z, say, log, fail, hold)));
    writeFileSync(join(dir, z), zips[z]);
  }
  const pins = join(dir, 'pins.txt');
  writeFileSync(pins, `# test pins\nbun ${pinVersion}\n` + Object.entries(zips).map(([z, b]) => `${sha(b)}  ${z}\n`).join(''));
  return { bunDir: dir, pins, xzPin: xzPinFile(`# test pin\nxz ${HOST_XZ}\n`), log, zips };
}
const calls = (k: Kit): Array<{ ran: string; argv: string[]; files: string[]; env: string[] }> =>
  existsSync(k.log) ? readFileSync(k.log, 'utf8').trim().split('\n').map((l) => JSON.parse(l) as { ran: string; argv: string[]; files: string[]; env: string[] }) : [];
/** a plugin-dist: the files build-plugin-dist writes (JS, a chunk, notices, VERSION, the helper) and its SHA256SUMS */
function distTree(edit: (d: string) => void = () => undefined): string {
  const d = fresh('dist');
  const files: Record<string, string> = {
    'cli.js': 'console.log("snote 0.3.0")\n', 'snote-main.js': 'main\n', 'chunks/a-1.js': 'chunk\n', VERSION: '0.3.0\n', 'update-helper': '#!/usr/bin/env bash\n',
    allowed_signers: 'snote-release key\n', LICENSE: 'GPL\n', NOTICE: 'notice\n', 'THIRD-PARTY-NOTICES': 'third\n', 'snote.desktop': '[Desktop Entry]\n',
  };
  for (const [p, t] of Object.entries(files)) {
    mkdirSync(dirname(join(d, p)), { recursive: true });
    writeFileSync(join(d, p), t);
  }
  writeFileSync(join(d, 'SHA256SUMS'), Object.keys(files).sort().map((p) => `${sha(readFileSync(join(d, p)))}  ${p}\n`).join(''));
  edit(d);
  return d;
}
const build = (k: Kit, dist: string, out: string, ...more: string[]) =>
  spawnSync(process.execPath, [script, '--target', 'linux-x64', '--bun-dir', k.bunDir, '--dist', dist, '--out', out, '--pins', k.pins, '--xz-pin', k.xzPin, ...more], {
    encoding: 'utf8', timeout: 20000, env: { ...process.env, BUN_OPTIONS: '--preload /x.js', BUN_BE_BUN: '1', NODE_OPTIONS: '--no-deprecation' },
  });
/** one run of the script for any target, with its own TMPDIR; `left` is what the run left in that TMPDIR */
function buildIn(k: Kit, target: string, dist: string, out: string, ...more: string[]) {
  const tmp = fresh('tmp');
  const r = spawnSync(process.execPath, [script, '--target', target, '--bun-dir', k.bunDir, '--dist', dist, '--out', out, '--pins', k.pins, '--xz-pin', k.xzPin, ...more], { encoding: 'utf8', timeout: 20000, env: { ...process.env, TMPDIR: tmp } });
  return { status: r.status, stdout: r.stdout, stderr: r.stderr, left: readdirSync(tmp) };
}
interface Entry { name: string; mode: number; uid: number; gid: number; mtime: number; type: string; data: Buffer }
function untar(txz: Buffer): Entry[] {
  const t = xzRun(['-dc'], txz);
  const out: Entry[] = [];
  for (let p = 0; p + 512 <= t.length && t[p] !== 0; ) {
    const s = (o: number, l: number): string => t.toString('ascii', p + o, p + o + l).replace(/\0.*$/s, '');
    const size = parseInt(s(124, 12), 8);
    out.push({ name: s(0, 100), mode: parseInt(s(100, 8), 8), uid: parseInt(s(108, 8), 8), gid: parseInt(s(116, 8), 8), mtime: parseInt(s(136, 12), 8), type: s(156, 1), data: t.subarray(p + 512, p + 512 + size) });
    p += 512 + Math.ceil(size / 512) * 512;
  }
  return out;
}
const BUN_ARGV = ['build', '--compile', '--target=bun-linux-x64-baseline', '--compile-executable-path=../bun/target', '--no-compile-autoload-dotenv', '--no-compile-autoload-bunfig', '--outfile=../out/snote', './cli.js'];

describe('#434 B1: one pinned, reproducible bun program per target', { timeout: 60_000 }, () => {
  it('1: WHEN it builds linux-x64 from a plugin-dist THEN it exits 0 with `BUILT snote-0.3.0-linux-x64.tar.xz <sha256> <bytes>`, the out folder holds only that tarball and its .build.json, the tarball holds `snote` (mode 0755, the compiled program) and every plugin-dist file that is not JavaScript and not SHA256SUMS (mode 0644), sorted, owner 0, mtime 0, compressed by `xz -9 -T1`, and the build record holds exactly the D7 keys; WHEN --builder is given THEN the record\'s builder is that text', () => {
    const k = bunKit();
    const out = fresh('out');
    const r = build(k, distTree(), out);
    expect(r.status).toBe(0);
    const tgz = readFileSync(join(out, 'snote-0.3.0-linux-x64.tar.xz'));
    expect(r.stdout.trim().split('\n').at(-1)).toBe(`BUILT snote-0.3.0-linux-x64.tar.xz ${sha(tgz)} ${tgz.length}`);
    expect(readdirSync(out).sort()).toEqual(['snote-0.3.0-linux-x64.build.json', 'snote-0.3.0-linux-x64.tar.xz']);
    // an xz stream (magic FD 37 7A 58 5A 00, CRC64 check), and exactly what `xz -9 -T1` makes of the tar inside it (#1150)
    expect([tgz.subarray(0, 6).toString('hex'), tgz[7]]).toEqual(['fd377a585a00', 4]);
    expect(sha(xzRun(['-9', '-T1', '-c'], xzRun(['-dc'], tgz)))).toBe(sha(tgz));
    const entries = untar(tgz);
    const names = ['LICENSE', 'NOTICE', 'THIRD-PARTY-NOTICES', 'VERSION', 'allowed_signers', 'snote', 'snote.desktop', 'update-helper'];
    expect(entries.map((e) => e.name)).toEqual(names);
    for (const e of entries) expect({ name: e.name, mode: e.mode, uid: e.uid, gid: e.gid, mtime: e.mtime, type: e.type }).toEqual({ name: e.name, mode: e.name === 'snote' ? 0o755 : 0o644, uid: 0, gid: 0, mtime: 0, type: '0' });
    const cli = Buffer.from('console.log("snote 0.3.0")\n');
    const bun = bunOf(k.zips['bun-linux-x64-baseline.zip'] as Buffer);
    expect(entries.find((e) => e.name === 'snote')?.data.toString()).toBe(`PROGRAM ${sha(bun)} ${sha(cli)}\n`);
    const rec = JSON.parse(readFileSync(join(out, 'snote-0.3.0-linux-x64.build.json'), 'utf8')) as Record<string, unknown>;
    expect(rec).toEqual({
      schema: 'snote-build/1', file: 'snote-0.3.0-linux-x64.tar.xz', sha256: sha(tgz), bytes: tgz.length, version: '0.3.0', target: 'linux-x64', entries: names, xz: HOST_XZ,
      bun: { version: '9.9.9', runner: { name: HOST_RUNNER, sha256: sha(k.zips[HOST_RUNNER] as Buffer) }, target: { name: 'bun-linux-x64-baseline.zip', sha256: sha(k.zips['bun-linux-x64-baseline.zip'] as Buffer) } },
      packageLock: sha(readFileSync(join(root, 'package-lock.json'))), dist: sha(cli), command: ['bun', ...BUN_ARGV], builder: `${process.platform}-${process.arch} node ${process.version}`,
    });
    const named = fresh('out');
    expect(build(k, distTree(), named, '--builder', 'release host 1').status).toBe(0);
    expect((JSON.parse(readFileSync(join(named, 'snote-0.3.0-linux-x64.build.json'), 'utf8')) as { builder: string }).builder).toBe('release host 1');
  });
});

/** the `bun` file of a one-entry test zip, inflated */
function bunOf(z: Buffer): Buffer {
  const nlen = z.readUInt16LE(26);
  return inflateRawSync(z.subarray(30 + nlen, 30 + nlen + z.readUInt32LE(18)));
}

describe('#434 B1: what the build refuses, and what it hands bun', { timeout: 60_000 }, () => {
  it('2: WHEN it builds the same plugin-dist twice into two out folders, with every dist file\'s mtime changed in between THEN the two tarballs are byte-identical', () => {
    const k = bunKit();
    const d = distTree();
    const a = fresh('out');
    const b = fresh('out');
    expect(build(k, d, a).status).toBe(0);
    for (const f of ['cli.js', 'VERSION', 'LICENSE', 'update-helper']) utimesSync(join(d, f), 1234567, 1234567);
    expect(build(k, d, b).status).toBe(0);
    expect(sha(readFileSync(join(b, 'snote-0.3.0-linux-x64.tar.xz')))).toBe(sha(readFileSync(join(a, 'snote-0.3.0-linux-x64.tar.xz'))));
  });

  it('3: WHEN the bun archive for the target differs by one byte from its pinned SHA-256, is a symlink to the right bytes, or is missing THEN it exits 2 naming the archive with `nothing written`, and the out folder holds no tarball', () => {
    const cases: Array<[string, (k: Kit) => void, string]> = [
      ['changed', (k) => { const z = Buffer.from(k.zips['bun-linux-x64-baseline.zip'] as Buffer); z[z.length - 30] ^= 1; writeFileSync(join(k.bunDir, 'bun-linux-x64-baseline.zip'), z); }, 'is not the pinned one'],
      ['symlink', (k) => { writeFileSync(join(k.bunDir, 'real.zip'), k.zips['bun-linux-x64-baseline.zip'] as Buffer); rmSync(join(k.bunDir, 'bun-linux-x64-baseline.zip')); symlinkSync(join(k.bunDir, 'real.zip'), join(k.bunDir, 'bun-linux-x64-baseline.zip')); }, 'is not a plain file'],
      ['missing', (k) => rmSync(join(k.bunDir, 'bun-linux-x64-baseline.zip')), 'is missing'],
    ];
    for (const [what, edit, says] of cases) {
      const k = bunKit();
      edit(k);
      const out = fresh('out');
      const r = build(k, distTree(), out);
      expect({ what, status: r.status, names: r.stderr.includes('bun-linux-x64-baseline.zip'), says: r.stderr.includes(says), nothing: r.stderr.includes('nothing written') }).toEqual({ what, status: 2, names: true, says: true, nothing: true });
      expect({ what, out: readdirSync(out).filter((f) => !f.startsWith('.')) }).toEqual({ what, out: [] });
    }
  });

  it('4: WHEN the pinned archives hold a bun that says another version than the pins file\'s `bun <version>` line THEN it exits 2 with `not the pinned 9.9.9` and writes no tarball', () => {
    const k = bunKit('9.9.8', '9.9.9');
    const out = fresh('out');
    const r = build(k, distTree(), out);
    expect(r.status).toBe(2);
    expect(r.stderr).toContain('not the pinned 9.9.9');
    expect(existsSync(join(out, 'snote-0.3.0-linux-x64.tar.xz'))).toBe(false);
  });

  it('5: WHEN it builds, with BUN_OPTIONS, BUN_BE_BUN and NODE_OPTIONS set by the caller THEN bun runs exactly `build --compile --target=bun-linux-x64-baseline --compile-executable-path=../bun/target --no-compile-autoload-dotenv --no-compile-autoload-bunfig --outfile=../out/snote ./cli.js` in a folder holding only the plugin-dist files, with the environment HOME, NO_COLOR, PATH and TMPDIR only, and the build record\'s command is that call; WHEN the target\'s archive is not this host\'s runner THEN the program is built against that target\'s own pinned archive, not the runner\'s', () => {
    const k = bunKit();
    const out = fresh('out');
    expect(build(k, distTree(), out).status).toBe(0);
    const call = calls(k).at(-1) as { argv: string[]; files: string[]; env: string[] };
    expect(call.argv).toEqual(BUN_ARGV);
    expect(call.files).toEqual(['LICENSE', 'NOTICE', 'THIRD-PARTY-NOTICES', 'VERSION', 'allowed_signers', 'chunks', 'cli.js', 'snote-main.js', 'snote.desktop', 'update-helper']);
    expect(call.env.filter((e) => e !== '__CF_USER_TEXT_ENCODING')).toEqual(['HOME', 'NO_COLOR', 'PATH', 'TMPDIR']);
    expect((JSON.parse(readFileSync(join(out, 'snote-0.3.0-linux-x64.build.json'), 'utf8')) as { command: string[] }).command).toEqual(['bun', ...call.argv]);
    const cross = fresh('out');
    const r = buildIn(k, CROSS, distTree(), cross);
    expect({ t: CROSS, status: r.status }).toEqual({ t: CROSS, status: 0 });
    const prog = untar(readFileSync(join(cross, `snote-0.3.0-${CROSS}.tar.xz`))).find((e) => e.name === 'snote')?.data.toString() ?? '';
    expect({ t: CROSS, against: prog.split(' ')[1] }).toEqual({ t: CROSS, against: sha(bunOf(k.zips[ZIPS[CROSS]] as Buffer)) });
  });

  it('6: WHEN the plugin-dist holds a file its SHA256SUMS does not list, a listed file was changed, SHA256SUMS lists a `../` path, or VERSION is not one version line THEN it exits 2 naming the file and writes no tarball', () => {
    const cases: Array<[string, (d: string) => void, string]> = [
      ['extra', (d) => writeFileSync(join(d, 'extra.js'), 'x\n'), 'extra.js is not in its SHA256SUMS'],
      ['changed', (d) => writeFileSync(join(d, 'chunks', 'a-1.js'), 'changed\n'), 'a-1.js does not match its SHA256SUMS line'],
      ['dotdot', (d) => writeFileSync(join(d, 'SHA256SUMS'), readFileSync(join(d, 'SHA256SUMS'), 'utf8') + `${'0'.repeat(64)}  ../x\n`), 'SHA256SUMS has a line that is not'],
      ['version', (d) => { writeFileSync(join(d, 'VERSION'), '0.3.0\n0.3.1\n'); writeFileSync(join(d, 'SHA256SUMS'), readFileSync(join(d, 'SHA256SUMS'), 'utf8').replace(/^[0-9a-f]{64}(?=  VERSION$)/m, sha(Buffer.from('0.3.0\n0.3.1\n')))); }, 'VERSION is not one version line'],
    ];
    for (const [what, edit, says] of cases) {
      const out = fresh('out');
      const r = build(bunKit(), distTree(edit), out);
      expect({ what, status: r.status, says: r.stderr.includes(says) }).toEqual({ what, status: 2, says: true });
      expect({ what, out: readdirSync(out) }).toEqual({ what, out: [] });
    }
  });

  it('7: WHEN --target is linux-arm64 or darwin-x64 (not release targets: #434 rulings 8 and 10), windows-x64 or missing THEN it exits 2 with `unknown target` or `--target is required` and writes nothing; WHEN --builder holds C1 or escape characters, or is over 100 characters THEN it exits 2 with `--builder must be printable ASCII`, echoes none of it and writes nothing', () => {
    const k = bunKit();
    for (const t of ['linux-arm64', 'darwin-x64', 'windows-x64']) {
      const r = spawnSync(process.execPath, [script, '--target', t, '--bun-dir', k.bunDir, '--dist', distTree(), '--out', fresh('out'), '--pins', k.pins, '--xz-pin', k.xzPin], { encoding: 'utf8', timeout: 20000 });
      expect({ t, status: r.status, says: r.stderr.includes(`unknown target ${t}`) }).toEqual({ t, status: 2, says: true });
    }
    const r = spawnSync(process.execPath, [script, '--bun-dir', k.bunDir, '--dist', distTree(), '--out', fresh('out')], { encoding: 'utf8', timeout: 20000 });
    expect(r.status).toBe(2);
    expect(r.stderr).toContain('--target is required');
    for (const [what, text] of [['c1', `release ${HOSTILE.c1}`], ['escape', `release ${HOSTILE.osc52Bel}`], ['long', 'b'.repeat(101)]] as const) {
      const out = fresh('out');
      const b = build(k, distTree(), out, '--builder', text);
      expect({ what, status: b.status, says: b.stderr.includes('--builder must be printable ASCII'), escapes: /[\x07\x1b\x80-\x9f]/u.test(b.stderr), out: readdirSync(out) }).toEqual({ what, status: 2, says: true, escapes: false, out: [] });
    }
  });

  it('8: WHEN --compare names a list whose line for the tarball holds the same SHA-256 THEN it prints `REPRODUCED <name> <sha256>` and exits 0; WHEN the line holds another SHA-256 THEN `DIFFERS` and exit 1; WHEN no line names the tarball THEN exit 2', () => {
    const k = bunKit();
    const d = distTree();
    const first = fresh('out');
    expect(build(k, d, first).status).toBe(0);
    const h = sha(readFileSync(join(first, 'snote-0.3.0-linux-x64.tar.xz')));
    const list = (text: string): string => { const f = join(fresh('list'), 'PROGRAMS.SHA256SUMS'); writeFileSync(f, text); return f; };
    const same = build(k, d, fresh('out'), '--compare', list(`snote-programs 0.3.0 ${'a'.repeat(40)}\n${h}  snote-0.3.0-linux-x64.tar.xz\n`));
    expect(same.status).toBe(0);
    expect(same.stdout).toContain(`REPRODUCED snote-0.3.0-linux-x64.tar.xz ${h}`);
    const other = build(k, d, fresh('out'), '--compare', list(`${h.replace(/^./, h[0] === '0' ? '1' : '0')}  snote-0.3.0-linux-x64.tar.xz\n`));
    expect(other.status).toBe(1);
    expect(other.stdout).toContain('DIFFERS snote-0.3.0-linux-x64.tar.xz');
    expect(build(k, d, fresh('out'), '--compare', list(`${h}  snote-0.3.0-darwin-arm64.tar.xz\n`)).status).toBe(2);
  });

  it('9: WHEN packaging/bun-version.txt is read THEN it pins `bun 1.4.4` and exactly the archives bun-darwin-aarch64.zip, bun-linux-aarch64.zip (a build tool only, said so in the file) and bun-linux-x64-baseline.zip, each with a 64-hex SHA-256, and names no darwin-x64 archive (#434 ruling 10)', () => {
    const text = readFileSync(join(root, 'packaging', 'bun-version.txt'), 'utf8');
    const lines = text.split('\n').filter((l) => l !== '' && !l.startsWith('#'));
    expect(lines[0]).toBe('bun 1.4.4');
    expect(lines.slice(1).map((l) => /^[0-9a-f]{64} {2}(\S+)$/.exec(l)?.[1]).sort()).toEqual(['bun-darwin-aarch64.zip', 'bun-linux-aarch64.zip', 'bun-linux-x64-baseline.zip']);
    expect(text).toContain('bun-linux-aarch64.zip only runs the build on a linux-arm64 host');
    expect(text).not.toContain('darwin-x64');
  });

  it('10: WHEN it builds, on this host, a target whose archive is not this host\'s runner THEN the runner archive ran bun, the program is built against the target\'s archive, and the build record names both with their pins; WHEN the pins file does not pin this host\'s runner archive THEN it exits 2 with `pins no <runner archive>` and writes nothing (the runner is the host\'s, never the target\'s)', () => {
    const k = bunKit();
    const out = fresh('out');
    expect(buildIn(k, CROSS, distTree(), out).status).toBe(0);
    expect(calls(k).map((c) => c.ran)).toEqual([HOST_RUNNER]);
    const prog = untar(readFileSync(join(out, `snote-0.3.0-${CROSS}.tar.xz`))).find((e) => e.name === 'snote')?.data.toString() ?? '';
    expect(prog.split(' ')[1]).toBe(sha(bunOf(k.zips[ZIPS[CROSS]] as Buffer)));
    const rec = JSON.parse(readFileSync(join(out, `snote-0.3.0-${CROSS}.build.json`), 'utf8')) as { bun: { runner: unknown; target: unknown } };
    expect(rec.bun).toEqual({ version: '9.9.9', runner: { name: HOST_RUNNER, sha256: sha(k.zips[HOST_RUNNER] as Buffer) }, target: { name: ZIPS[CROSS], sha256: sha(k.zips[ZIPS[CROSS]] as Buffer) } });
    const pins = join(fresh('pins'), 'pins.txt');
    writeFileSync(pins, readFileSync(k.pins, 'utf8').split('\n').filter((l) => !l.endsWith(`  ${HOST_RUNNER}`)).join('\n'));
    const o2 = fresh('out');
    const r = spawnSync(process.execPath, [script, '--target', CROSS, '--bun-dir', k.bunDir, '--dist', distTree(), '--out', o2, '--pins', pins, '--xz-pin', k.xzPin], { encoding: 'utf8', timeout: 20000 });
    expect({ status: r.status, says: r.stderr.includes(`pins no ${HOST_RUNNER}`), out: readdirSync(o2) }).toEqual({ status: 2, says: true, out: [] });
  });

  it('11: WHEN the build runs on this host for a target whose archive is not this host\'s runner, and the runner archive differs by one byte from its pin, is a symlink to the right bytes, or is missing THEN it exits 2 naming the runner archive with `nothing written`, and the out folder holds nothing', () => {
    const cases: Array<[string, (k: Kit) => void, string]> = [
      ['changed', (k) => { const z = Buffer.from(k.zips[HOST_RUNNER] as Buffer); z[z.length - 30] ^= 1; writeFileSync(join(k.bunDir, HOST_RUNNER), z); }, 'is not the pinned one'],
      ['symlink', (k) => { writeFileSync(join(k.bunDir, 'real.zip'), k.zips[HOST_RUNNER] as Buffer); rmSync(join(k.bunDir, HOST_RUNNER)); symlinkSync(join(k.bunDir, 'real.zip'), join(k.bunDir, HOST_RUNNER)); }, 'is not a plain file'],
      ['missing', (k) => rmSync(join(k.bunDir, HOST_RUNNER)), 'is missing'],
    ];
    for (const [what, edit, says] of cases) {
      const k = bunKit();
      edit(k);
      const out = fresh('out');
      const r = spawnSync(process.execPath, [script, '--target', CROSS, '--bun-dir', k.bunDir, '--dist', distTree(), '--out', out, '--pins', k.pins, '--xz-pin', k.xzPin], { encoding: 'utf8', timeout: 20000 });
      expect({ what, target: CROSS, status: r.status, names: r.stderr.includes(HOST_RUNNER), says: r.stderr.includes(says), nothing: r.stderr.includes('nothing written') }).toEqual({ what, target: CROSS, status: 2, names: true, says: true, nothing: true });
      expect({ what, out: readdirSync(out) }).toEqual({ what, out: [] });
    }
  });

  it('12: WHEN it builds under umask 002 into an out folder it makes, two levels below a folder that exists THEN the tarball and the .build.json are mode 0644 and every folder it made is 0755 (release-programs.mjs refuses an input other users can write)', () => {
    const k = bunKit();
    const top = fresh('umask');
    const out = join(top, 'a', 'b', 'made');
    const r = spawnSync(
      process.execPath,
      [
        '-e',
        "process.umask(0o002); const { spawnSync } = require('node:child_process'); const r = spawnSync(process.execPath, process.argv.slice(1), { stdio: 'inherit' }); process.exit(r.status ?? 1);",
        script, '--target', 'linux-x64', '--bun-dir', k.bunDir, '--dist', distTree(), '--out', out, '--pins', k.pins, '--xz-pin', k.xzPin,
      ],
      { encoding: 'utf8', timeout: 20000 },
    );
    expect(r.status).toBe(0);
    const mode = (p: string): string => (statSync(p).mode & 0o777).toString(8);
    expect({ tgz: mode(join(out, 'snote-0.3.0-linux-x64.tar.xz')), json: mode(join(out, 'snote-0.3.0-linux-x64.build.json')), a: mode(join(top, 'a')), b: mode(join(top, 'a', 'b')), out: mode(out) }).toEqual({ tgz: '644', json: '644', a: '755', b: '755', out: '755' });
  });

  it('13: WHEN a --pins line, a plugin-dist SHA256SUMS line, a plugin-dist file name, the name of a plugin-dist folder that cannot be read, the runner bun\'s --version output or bun\'s stderr carries OSC 52, OSC 8, CSI and C1 escapes THEN it exits 2 and stderr holds no ESC, BEL or C1 character; WHEN an error that is not a refusal names such a path (--out below a file) THEN it exits 1 with its stack, and stderr holds none of them either', () => {
    const evil = HOSTILE.c1 + HOSTILE.osc52Bel + HOSTILE.csi + HOSTILE.osc8;
    const bad = /[\x07\x1b\x80-\x9f]/u;
    const cases: Array<[string, () => { k: Kit; d: string }]> = [
      ['pins', () => { const k = bunKit(); writeFileSync(k.pins, readFileSync(k.pins, 'utf8') + `${evil}\n`); return { k, d: distTree() }; }],
      ['sums', () => ({ k: bunKit(), d: distTree((d) => writeFileSync(join(d, 'SHA256SUMS'), readFileSync(join(d, 'SHA256SUMS'), 'utf8') + `${evil}\n`)) })],
      ['name', () => ({ k: bunKit(), d: distTree((d) => writeFileSync(join(d, `x${HOSTILE.osc52Bel}${HOSTILE.csi}`), 'x\n')) })],
      ['folder', () => ({ k: bunKit(), d: distTree((d) => { const f = join(d, `x${HOSTILE.osc52Bel}${HOSTILE.csi}${HOSTILE.c1}`); mkdirSync(f); chmodSync(f, 0); locked.push(f); }) })],
      ['version', () => ({ k: bunKit(`9.9.9${evil}`, '9.9.9'), d: distTree() })],
      ['bun', () => ({ k: bunKit('9.9.9', '9.9.9', `error: ${evil}\n`), d: distTree() })],
    ];
    const locked: string[] = [];
    try {
      for (const [what, make] of cases) {
        const { k, d } = make();
        const out = fresh('out');
        const r = build(k, d, out);
        expect({ what, status: r.status, escapes: bad.test(r.stderr), nothing: r.stderr.includes('nothing written'), out: readdirSync(out) }).toEqual({ what, status: 2, escapes: false, nothing: true, out: [] });
      }
    } finally {
      // the folder's mode is restored, so afterAll can remove it
      for (const f of locked) chmodSync(f, 0o755);
    }
    const file = join(fresh('outat'), 'file');
    writeFileSync(file, 'x\n');
    const r = build(bunKit(), distTree(), join(file, `x${evil}`));
    expect({ status: r.status, error: r.stderr.includes('build-binary: Error: ENOTDIR'), stack: /\n\s+at /.test(r.stderr), escapes: bad.test(r.stderr) }).toEqual({ status: 1, error: true, stack: true, escapes: false });
  });

  it('14: WHEN --pins is a FIFO, a symlink to a good pins file, or a folder THEN it exits 2 with `is not a plain file` within 5 s (no wait on the FIFO) and writes nothing', () => {
    const k = bunKit();
    const dir = fresh('pinsat');
    const at: Record<string, string> = { fifo: join(dir, 'fifo'), symlink: join(dir, 'link'), folder: join(dir, 'folder') };
    expect(spawnSync('mkfifo', [at.fifo as string]).status).toBe(0);
    symlinkSync(k.pins, at.symlink as string);
    mkdirSync(at.folder as string);
    for (const [what, pins] of Object.entries(at)) {
      const out = fresh('out');
      const r = spawnSync(process.execPath, [script, '--target', 'linux-x64', '--bun-dir', k.bunDir, '--dist', distTree(), '--out', out, '--pins', pins, '--xz-pin', k.xzPin], { encoding: 'utf8', timeout: 5000 });
      expect({ what, status: r.status, says: r.stderr.includes(`pins file ${pins} is not a plain file`), out: readdirSync(out) }).toEqual({ what, status: 2, says: true, out: [] });
    }
  });

  it('15: WHEN --compare holds two lines for the tarball, or one with text between the hash and the name THEN exit 2; WHEN SHA256SUMS lists a path twice, the plugin-dist holds a top-level `snote`, or a file name over 100 bytes THEN exit 2 naming it and nothing written; WHEN the tarball cannot be put in --out THEN exit 2 and no .stage- folder is left; WHEN the tarball is put but its .build.json cannot be THEN exit 2 and the tarball is taken out again', () => {
    const k = bunKit();
    const d = distTree();
    const first = fresh('out');
    expect(build(k, d, first).status).toBe(0);
    const h = sha(readFileSync(join(first, 'snote-0.3.0-linux-x64.tar.xz')));
    const list = (text: string): string => { const f = join(fresh('list'), 'PROGRAMS.SHA256SUMS'); writeFileSync(f, text); return f; };
    for (const [what, text] of [['twice', `${h}  snote-0.3.0-linux-x64.tar.xz\n${h}  snote-0.3.0-linux-x64.tar.xz\n`], ['between', `${h}  x  snote-0.3.0-linux-x64.tar.xz\n`]] as const) {
      const r = build(k, d, fresh('out'), '--compare', list(text));
      expect({ what, status: r.status, reproduced: r.stdout.includes('REPRODUCED') }).toEqual({ what, status: 2, reproduced: false });
    }
    const long = 'N'.repeat(101);
    const add = (name: string) => (x: string) => { writeFileSync(join(x, name), 'x\n'); writeFileSync(join(x, 'SHA256SUMS'), readFileSync(join(x, 'SHA256SUMS'), 'utf8') + `${sha(Buffer.from('x\n'))}  ${name}\n`); };
    const cases: Array<[string, (x: string) => void, string]> = [
      ['twice', (x) => writeFileSync(join(x, 'SHA256SUMS'), readFileSync(join(x, 'SHA256SUMS'), 'utf8') + readFileSync(join(x, 'SHA256SUMS'), 'utf8').split('\n')[0] + '\n'), 'SHA256SUMS lists LICENSE twice'],
      ['snote', add('snote'), "holds a file named snote, the program's own entry"],
      ['long', add(long), `${long} has a name longer than 100 bytes`],
    ];
    for (const [what, edit, says] of cases) {
      const out = fresh('out');
      const r = build(k, distTree(edit), out);
      expect({ what, status: r.status, says: r.stderr.includes(says), out: readdirSync(out) }).toEqual({ what, status: 2, says: true, out: [] });
    }
    const out = fresh('out');
    mkdirSync(join(out, 'snote-0.3.0-linux-x64.tar.xz', 'held'), { recursive: true });
    const r = build(k, d, out);
    expect({ status: r.status, says: r.stderr.includes('could not put snote-0.3.0-linux-x64.tar.xz'), out: readdirSync(out) }).toEqual({ status: 2, says: true, out: ['snote-0.3.0-linux-x64.tar.xz'] });
    const second = fresh('out');
    mkdirSync(join(second, 'snote-0.3.0-linux-x64.build.json', 'held'), { recursive: true });
    const r2 = build(k, d, second);
    expect({ status: r2.status, says: r2.stderr.includes('could not put snote-0.3.0-linux-x64.tar.xz'), out: readdirSync(second) }).toEqual({ status: 2, says: true, out: ['snote-0.3.0-linux-x64.build.json'] });
  });

  it('16: WHEN it stops after making its work folder (bun says another version, bun build fails, the tarball cannot be put in --out) THEN it exits 2 with `nothing written` and leaves nothing in its TMPDIR; WHEN it builds THEN it leaves nothing there either (#1100: a refusal left the build-binary- folder, two bun copies on a real build)', () => {
    const d = distTree();
    const held = fresh('out');
    mkdirSync(join(held, 'snote-0.3.0-linux-x64.tar.xz', 'held'), { recursive: true });
    const cases: Array<[string, Kit, string]> = [
      ['version', bunKit('9.9.8', '9.9.9'), fresh('out')],
      ['bun fails', bunKit('9.9.9', '9.9.9', 'error: no\n'), fresh('out')],
      ['put', bunKit(), held],
    ];
    for (const [what, k, out] of cases) {
      const r = buildIn(k, 'linux-x64', d, out);
      expect({ what, status: r.status, nothing: r.stderr.includes('nothing written'), left: r.left }).toEqual({ what, status: 2, nothing: true, left: [] });
    }
    const ok = buildIn(bunKit(), 'linux-x64', d, fresh('out'));
    expect({ status: ok.status, left: ok.left }).toEqual({ status: 0, left: [] });
  });

  it('17: WHEN --compare names a missing file, a symlink to a good list, or a list with no line for the tarball THEN it exits 2 with `nothing written` before bun builds anything: no BUILT line, no --out folder and no build call to bun (#1100: the list was read after both outputs were in place)', () => {
    const k = bunKit();
    const d = distTree();
    const first = fresh('out');
    expect(build(k, d, first).status).toBe(0);
    const builds = calls(k).length;
    const dir = fresh('list');
    const good = join(dir, 'good');
    writeFileSync(good, `${sha(readFileSync(join(first, 'snote-0.3.0-linux-x64.tar.xz')))}  snote-0.3.0-linux-x64.tar.xz\n`);
    symlinkSync(good, join(dir, 'link'));
    writeFileSync(join(dir, 'other'), `${'0'.repeat(64)}  snote-0.3.0-darwin-arm64.tar.xz\n`);
    for (const what of ['missing', 'link', 'other']) {
      const out = join(fresh('o'), 'out');
      const r = build(k, d, out, '--compare', join(dir, what));
      expect({ what, status: r.status, nothing: r.stderr.includes('nothing written'), built: r.stdout.includes('BUILT'), out: existsSync(out), builds: calls(k).length }).toEqual({ what, status: 2, nothing: true, built: false, out: false, builds });
    }
  });

  it('18: WHEN a pinned bun archive is not a zip the script reads (its central directory starts past the end, or its deflate stream is broken) THEN it exits 2 naming the archive with `nothing written`, prints no stack trace, and leaves nothing in --out or its TMPDIR', () => {
    const cases: Array<[string, (z: Buffer) => Buffer]> = [
      ['past the end', (z) => { const b = Buffer.from(z); b.writeUInt32LE(0xfffffff0, b.length - 6); return b; }],
      ['broken deflate', (z) => { const b = Buffer.from(z); b[30 + b.readUInt16LE(26)] = 0xff; return b; }],
    ];
    for (const [what, edit] of cases) {
      const k = bunKit();
      const z = edit(k.zips['bun-linux-x64-baseline.zip'] as Buffer);
      writeFileSync(join(k.bunDir, 'bun-linux-x64-baseline.zip'), z);
      writeFileSync(k.pins, readFileSync(k.pins, 'utf8').replace(/^[0-9a-f]{64}(?=  bun-linux-x64-baseline\.zip$)/m, sha(z)));
      const out = fresh('out');
      const r = buildIn(k, 'linux-x64', distTree(), out);
      expect({ what, status: r.status, says: r.stderr.includes('bun-linux-x64-baseline.zip is not a zip archive this script reads'), nothing: r.stderr.includes('nothing written'), stack: /\n\s+at /.test(r.stderr), out: readdirSync(out), left: r.left }).toEqual({ what, status: 2, says: true, nothing: true, stack: false, out: [], left: [] });
    }
  });

  it('19: WHEN it packs a large tarball THEN the xz stream is compressed with `xz -9 -T1` (smaller than the tar inside and byte-identical to `xz -9 -T1 -c` of the unpacked tar), so --compare agrees across hosts on the pinned xz (#1150)', () => {
    const k = bunKit();
    const big = 'third party notice line\n'.repeat(6000);
    const d = distTree((x) => { writeFileSync(join(x, 'THIRD-PARTY-NOTICES'), big); writeFileSync(join(x, 'SHA256SUMS'), readFileSync(join(x, 'SHA256SUMS'), 'utf8').replace(/^[0-9a-f]{64}(?=  THIRD-PARTY-NOTICES$)/m, sha(Buffer.from(big)))); });
    const out = fresh('out');
    expect(build(k, d, out).status).toBe(0);
    const txz = readFileSync(join(out, 'snote-0.3.0-linux-x64.tar.xz'));
    const t = xzRun(['-dc'], txz);
    expect({ blocks: Math.ceil(t.length / 65535) > 1, smaller: txz.length < t.length, same: sha(txz) === sha(xzRun(['-9', '-T1', '-c'], t)) }).toEqual({ blocks: true, smaller: true, same: true });
  });

  it('20: WHEN --out is a symlink to a folder, or a file THEN it exits 2 with `is a symlink or not a folder` and `nothing written` before bun builds anything, and nothing is written through the link', () => {
    const k = bunKit();
    const dir = fresh('outat');
    mkdirSync(join(dir, 'real'));
    symlinkSync(join(dir, 'real'), join(dir, 'link'));
    writeFileSync(join(dir, 'file'), 'x\n');
    for (const what of ['link', 'file']) {
      const r = build(k, distTree(), join(dir, what));
      expect({ what, status: r.status, says: r.stderr.includes(`--out ${join(dir, what)} is a symlink or not a folder`), nothing: r.stderr.includes('nothing written'), real: readdirSync(join(dir, 'real')), builds: calls(k).length }).toEqual({ what, status: 2, says: true, nothing: true, real: [], builds: 0 });
    }
  });

  it('21: WHEN the script and this test file are read THEN neither uses a Node API newer than the 22.0 that package.json engines allows: no crc32 import from the zlib module (22.2) and no builtin-module getter on process (22.3, once in the stand-in bun)', () => {
    expect((JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')) as { engines: { node: string } }).engines.node).toBe('>=22');
    const newer = [new RegExp(`import \\{[^}]*\\bcrc32\\b[^}]*\\} from 'node:${'zl'}ib'`), new RegExp(`getBuiltin${'Module'}`)];
    for (const f of [script, __filename]) {
      const text = readFileSync(f, 'utf8');
      expect({ f, newer: newer.filter((re) => re.test(text)).map(String) }).toEqual({ f, newer: [] });
    }
  });

  it('22: WHEN this file runs THEN every one of its 27 tests has a timeout of at least 60 s, since each one spawns several builds and vitest.config.ts sets 3 s (#1100: flake risk under load)', ({ task }) => {
    interface T { type: string; timeout?: number; tasks?: T[] }
    const timeouts: number[] = [];
    const walk = (ts: T[]): void => { for (const t of ts) if (t.type === 'test') timeouts.push(t.timeout ?? 0); else walk(t.tasks ?? []); };
    walk((task.file as unknown as T).tasks ?? []);
    expect({ tests: timeouts.length, short: timeouts.filter((t) => t < 60_000) }).toEqual({ tests: 27, short: [] });
  });

  it('23: WHEN the run gets SIGTERM while bun builds, sent to its process group as a terminal\'s Ctrl-C is, or to the script alone THEN it exits 2 with `interrupted by SIGTERM` and `nothing written`, leaves nothing in its TMPDIR and makes no --out folder', async () => {
    for (const group of [true, false]) {
      const dir = fresh('sig');
      const hold = { ready: join(dir, 'ready'), go: join(dir, 'go') };
      const k = bunKit('9.9.9', '9.9.9', undefined, hold);
      const tmp = fresh('tmp');
      const out = join(fresh('o'), 'out');
      const child = spawn(process.execPath, [script, '--target', 'linux-x64', '--bun-dir', k.bunDir, '--dist', distTree(), '--out', out, '--pins', k.pins, '--xz-pin', k.xzPin], { detached: true, stdio: ['ignore', 'pipe', 'pipe'], env: { ...process.env, TMPDIR: tmp } });
      let stderr = '';
      child.stderr.on('data', (b: Buffer) => { stderr += b.toString(); });
      const done = new Promise<number | null>((res) => child.on('close', (code) => res(code)));
      try {
        await vi.waitFor(() => expect(existsSync(hold.ready)).toBe(true), { timeout: 20_000, interval: 50 });
        process.kill(group ? -(child.pid as number) : (child.pid as number), 'SIGTERM');
        // the script alone was signalled: bun goes on, and the run must stop once bun returns
        if (!group) writeFileSync(hold.go, '');
        const code = await done;
        expect({ group, code, says: stderr.includes('interrupted by SIGTERM'), nothing: stderr.includes('nothing written'), left: readdirSync(tmp), out: existsSync(out) }).toEqual({ group, code: 2, says: true, nothing: true, left: [], out: false });
      } finally {
        try {
          process.kill(-(child.pid as number), 'SIGKILL');
        } catch {
          // the run and its bun have ended
        }
      }
    }
  });
});

describe('#1150 (#434 B14): the program tarball is xz, made by the pinned xz only', { timeout: 60_000 }, () => {
  // a stand-in xz first on PATH: says `xz (XZ Utils) <prog>` and `liblzma <lib>` and compresses nothing
  const fakeXz = (prog: string, lib: string): string => {
    const dir = fresh('fakexz');
    writeFileSync(join(dir, 'xz'), `#!/bin/sh\nprintf 'xz (XZ Utils) ${prog}\\nliblzma ${lib}\\n'\n`, { mode: 0o755 });
    return dir;
  };
  const withPath = (k: Kit, xzPin: string, path: string, out: string) =>
    spawnSync(process.execPath, [script, '--target', 'linux-x64', '--bun-dir', k.bunDir, '--dist', distTree(), '--out', out, '--pins', k.pins, '--xz-pin', xzPin], { encoding: 'utf8', timeout: 20000, env: { ...process.env, PATH: path } });

  it('24: WHEN the xz on PATH says another version than the pin, says the pinned xz with another liblzma, or there is no xz on PATH THEN it exits 2 with `not the pinned xz <v>` or `no xz on PATH` and `nothing written`, and the out folder holds nothing', () => {
    const k = bunKit();
    const nodeOnly = fresh('nodeonly');
    symlinkSync(process.execPath, join(nodeOnly, 'node'));
    const cases: Array<[string, string, string, string]> = [
      ['other xz', xzPinFile('xz 0.0.1\n'), process.env.PATH ?? '', 'not the pinned xz 0.0.1'],
      ['other liblzma', xzPinFile(`xz ${HOST_XZ}\n`), `${fakeXz(HOST_XZ, '5.2.5')}:${process.env.PATH ?? ''}`, `not the pinned xz ${HOST_XZ} with liblzma ${HOST_XZ}`],
      ['no xz', k.xzPin, nodeOnly, 'no xz on PATH'],
    ];
    for (const [what, pin, path, says] of cases) {
      const out = fresh('out');
      const r = withPath(k, pin, path, out);
      expect({ what, status: r.status, says: r.stderr.includes(says), nothing: r.stderr.includes('nothing written'), out: readdirSync(out) }).toEqual({ what, status: 2, says: true, nothing: true, out: [] });
    }
  });

  it('25: WHEN the xz pin file pins 5.6.0 or 5.6.1 (the backdoored releases), even with an xz on PATH that says that version, or is not exactly one `xz <version>` line THEN it exits 2 naming CVE-2024-3094 or `is not one line` and writes nothing', () => {
    const k = bunKit();
    const cases: Array<[string, string, string, string]> = [
      ['5.6.0', xzPinFile('xz 5.6.0\n'), fakeXz('5.6.0', '5.6.0'), 'pins xz 5.6.0, a backdoored release (CVE-2024-3094)'],
      ['5.6.1', xzPinFile('# note\nxz 5.6.1\n'), fakeXz('5.6.1', '5.6.1'), 'pins xz 5.6.1, a backdoored release (CVE-2024-3094)'],
      ['two lines', xzPinFile(`xz ${HOST_XZ}\nxz ${HOST_XZ}\n`), '', 'is not one line `xz <version>`'],
      ['no version', xzPinFile('xz\n'), '', 'is not one line `xz <version>`'],
    ];
    for (const [what, pin, dir, says] of cases) {
      const out = fresh('out');
      const r = withPath(k, pin, dir === '' ? process.env.PATH ?? '' : `${dir}:${process.env.PATH ?? ''}`, out);
      expect({ what, status: r.status, says: r.stderr.includes(says), out: readdirSync(out) }).toEqual({ what, status: 2, says: true, out: [] });
    }
  });

  it('26: WHEN the caller sets XZ_DEFAULTS and XZ_OPT (`--check=sha256`) THEN the tarball is byte-identical to one built without them and its xz check is still CRC64', () => {
    const k = bunKit();
    const d = distTree();
    const plain = fresh('out');
    expect(build(k, d, plain).status).toBe(0);
    const out = fresh('out');
    const r = spawnSync(process.execPath, [script, '--target', 'linux-x64', '--bun-dir', k.bunDir, '--dist', d, '--out', out, '--pins', k.pins, '--xz-pin', k.xzPin], {
      encoding: 'utf8', timeout: 20000, env: { ...process.env, XZ_DEFAULTS: '--check=sha256', XZ_OPT: '--check=sha256' },
    });
    expect(r.status).toBe(0);
    const txz = readFileSync(join(out, 'snote-0.3.0-linux-x64.tar.xz'));
    expect({ check: txz[7], same: sha(txz) === sha(readFileSync(join(plain, 'snote-0.3.0-linux-x64.tar.xz'))) }).toEqual({ check: 4, same: true });
  });

  it('27: WHEN packaging/xz-version.txt is read THEN it is notes and exactly one line `xz 5.8.4`, and the build record names that pin as `xz`', () => {
    const lines = readFileSync(join(root, 'packaging', 'xz-version.txt'), 'utf8').split('\n').filter((l) => l !== '' && !l.startsWith('#'));
    expect(lines).toEqual(['xz 5.8.4']);
    const k = bunKit();
    const out = fresh('out');
    expect(build(k, distTree(), out).status).toBe(0);
    expect((JSON.parse(readFileSync(join(out, 'snote-0.3.0-linux-x64.build.json'), 'utf8')) as { xz: string }).xz).toBe(HOST_XZ);
  });
});
