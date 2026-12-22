#!/usr/bin/env node
// #434 B1: build one snote program for one target from a built plugin-dist, with the bun release pinned in
// packaging/bun-version.txt, and pack it as a reproducible tarball (proof: test/packaging/binary-build.test.ts).
//
//   node scripts/build-binary.mjs --target <linux-x64|darwin-arm64> --bun-dir <dir> --dist <plugin-dist> --out <dir>
//                                 [--pins <file>] [--xz-pin <file>] [--builder <text>] [--compare <sums file>]
//
// --bun-dir holds the bun release archives (bun-<os>-<arch>.zip, as published by oven-sh/bun). The archive for this host (the
// runner) and the one for the target must each have the SHA-256 the pins file lists, and the runner must report the pinned
// version, else the build stops with exit 2 and writes nothing. --dist is a plugin-dist folder; every file in it must match its
// own SHA256SUMS. The program is compiled from <dist>/cli.js in an empty folder, with an environment of PATH, HOME, TMPDIR and
// NO_COLOR only, and with the .env and bunfig.toml autoload of the compiled program turned off.
// Output in --out (a folder, or made with its missing parents; never a link): snote-<version>-<target>.tar.xz (the program as
// `snote` mode 0755 plus every plugin-dist file that is not JavaScript and not SHA256SUMS, mode 0644, owner 0, mtime 0, sorted,
// compressed by `xz -9 -T1`) and snote-<version>-<target>.build.json (the facts a provenance record needs).
// Last line: BUILT <name> <sha256> <bytes>.
// The xz on PATH must report the version packaging/xz-version.txt pins (--xz-pin: another pin file), for both the program and
// liblzma, else the build stops with exit 2 and writes nothing: another xz could give other bytes (#1150, #434 B14).
// --compare <file>: the published PROGRAMS.SHA256SUMS, read and checked before anything is built: it must name the tarball on
// exactly one line `<sha256>  <name>`, else exit 2. After the build: REPRODUCED and exit 0 when the SHA-256 is equal, DIFFERS and
// exit 1 when not.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { chmodSync, closeSync, constants, copyFileSync, fstatSync, lstatSync, mkdirSync, mkdtempSync, openSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { inflateRawSync } from 'node:zlib';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
// target -> [bun archive name, bun --target value]: only linux-x64 and darwin-arm64 (#434 decision, rulings 8 and 10, 13 Dec
// 2026). There is no darwin-x64 (macOS on Intel) and no linux-arm64 target; an Intel Mac running Omarchy is a linux-x64 host.
// linux-x64 uses bun's baseline build, which needs no AVX2
const TARGETS = {
  'linux-x64': ['bun-linux-x64-baseline.zip', 'bun-linux-x64-baseline'],
  'darwin-arm64': ['bun-darwin-aarch64.zip', 'bun-darwin-arm64'],
};
// build host -> the bun archive that runs the build (the runner); any host cross-compiles every target, because the target's own
// archive is what --compile-executable-path embeds. bun-linux-aarch64.zip is a build tool only, for the linux-arm64 CI host:
// snote ships no linux-arm64 program (#1080 fix round 1)
const RUNNERS = { 'linux-x64': 'bun-linux-x64-baseline.zip', 'linux-arm64': 'bun-linux-aarch64.zip', 'darwin-arm64': 'bun-darwin-aarch64.zip' };
const MAX_BUN = 512 * 1024 * 1024;
// the most bytes xz may write for one program tarball (the uncompressed program is about 110 MB)
const MAX_XZ = 512 * 1024 * 1024;

// a refusal is thrown, not an exit, so every finally runs (the work folder goes); the top level prints it and exits 2 (#1100)
class Refusal extends Error {}
const stop = (why) => {
  throw new Refusal(why);
};
const sha256 = (buf) => createHash('sha256').update(buf).digest('hex');
// A signal while the work folder exists (Ctrl-C during the bun build, up to 600 s) must not end the run before its finally blocks
// run. So the run holds SIGINT, SIGTERM and SIGHUP and records the first one; a terminal's Ctrl-C also reaches bun, which stops.
// A listener runs only when the event loop turns, never inside spawnSync, so the run yields once after each bun call and then
// stops with a refusal if a signal came in: the work and .stage- folders go (; proof: test/packaging/binary-build.test.ts test 23)
let signalled = null;
const hold = (s) => {
  signalled ??= s;
};
const afterBun = async () => {
  await new Promise((res) => setImmediate(res));
  if (signalled !== null) stop(`interrupted by ${signalled}`);
};
// text from a file or from bun, made safe for a message: every C0 control, DEL and C1 character becomes \\u<hex>, so no escape
// sequence from the clone or a dependency reaches the operator's terminal (, terminal escapes; test 13)
const quote = (text) => text.replace(/[\u0000-\u001f\u007f-\u009f]/g, (c) => `\\u${c.charCodeAt(0).toString(16).padStart(4, '0')}`);
// one open, never through a link and never waiting on a FIFO; the type is checked on that descriptor and the bytes are read
// from it, so the file checked is the file read (; test 14)
const plainFile = (p, what) => {
  let fd;
  try {
    fd = openSync(p, constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK);
  } catch (e) {
    stop(e.code === 'ENOENT' ? `${what} ${p} is missing` : `${what} ${p} is not a plain file (a link or a folder)`);
  }
  try {
    if (!fstatSync(fd).isFile()) stop(`${what} ${p} is not a plain file (a link or a folder)`);
    return readFileSync(fd);
  } finally {
    closeSync(fd);
  }
};

function parseArgs(argv) {
  const o = {};
  const known = ['--target', '--bun-dir', '--dist', '--out', '--pins', '--xz-pin', '--builder', '--compare'];
  for (let i = 0; i < argv.length; i += 2) {
    const k = argv[i];
    const v = argv[i + 1];
    if (!known.includes(k) || v === undefined || k in o) stop(`usage: --target <t> --bun-dir <dir> --dist <dir> --out <dir> [--pins <file>] [--xz-pin <file>] [--builder <text>] [--compare <file>] (at ${k})`);
    o[k] = v;
  }
  for (const k of ['--target', '--bun-dir', '--dist', '--out']) if (!(k in o)) stop(`${k} is required`);
  // the builder text goes into the build record, which is published and may be printed: printable ASCII only (; test 7)
  if (o['--builder'] !== undefined && !/^[\x20-\x7e]{1,100}$/.test(o['--builder'])) stop('--builder must be printable ASCII, 1 to 100 characters');
  if (!Object.hasOwn(TARGETS, o['--target'])) stop(`unknown target ${o['--target']} (one of ${Object.keys(TARGETS).join(', ')})`);
  return o;
}

// packaging/bun-version.txt: `bun <version>`, then one `<sha256>  <archive name>` line per archive, in any order; # lines are notes
function readPins(file) {
  const lines = plainFile(file, 'pins file').toString('utf8').split('\n').filter((l) => l !== '' && !l.startsWith('#'));
  const head = /^bun ([0-9]+\.[0-9]+\.[0-9]+)$/.exec(lines[0] ?? '');
  if (head === null) stop(`${file} does not start with a line \`bun <version>\``);
  const archives = new Map();
  for (const l of lines.slice(1)) {
    const m = /^([0-9a-f]{64}) {2}(bun-[a-z0-9-]+\.zip)$/.exec(l);
    if (m === null || archives.has(m[2])) stop(`${file} has a line that is not \`<sha256>  bun-<name>.zip\` once: ${quote(l.slice(0, 80))}`);
    archives.set(m[2], m[1]);
  }
  return { version: head[1], archives };
}

// packaging/xz-version.txt: one line `xz <version>`; # lines are notes. 5.6.0 and 5.6.1 are refused whatever the file says
// (the backdoored releases, CVE-2024-3094)
function readXzPin(file) {
  const lines = plainFile(file, 'xz pin file').toString('utf8').split('\n').filter((l) => l !== '' && !l.startsWith('#'));
  const m = /^xz ([0-9]+\.[0-9]+\.[0-9]+)$/.exec(lines[0] ?? '');
  if (lines.length !== 1 || m === null) stop(`${file} is not one line \`xz <version>\``);
  if (m[1] === '5.6.0' || m[1] === '5.6.1') stop(`${file} pins xz ${m[1]}, a backdoored release (CVE-2024-3094)`);
  return m[1];
}

// xz runs with PATH and LC_ALL only, so no XZ_DEFAULTS or XZ_OPT of the caller changes the bytes
const xzEnv = () => ({ PATH: process.env.PATH ?? '/usr/bin:/bin', LC_ALL: 'C' });
// the xz on PATH must say `xz (XZ Utils) <pin>` and `liblzma <pin>`: the library does the compressing
function checkXz(pin) {
  const r = spawnSync('xz', ['--version'], { env: xzEnv(), encoding: 'utf8', timeout: 30_000 });
  if (r.error !== undefined || r.status !== 0) stop('no xz on PATH to compress with');
  const said = r.stdout.split('\n');
  if (said[0] !== `xz (XZ Utils) ${pin}` || said[1] !== `liblzma ${pin}`) stop(`the xz on PATH says ${quote(JSON.stringify(said.slice(0, 2).join(' / ').slice(0, 80)))}, not the pinned xz ${pin} with liblzma ${pin}`);
}

// xz -9 in single-threaded mode (-T1): the same bytes for the same input on the pinned xz
async function xz(buf) {
  const r = spawnSync('xz', ['-9', '-T1', '-c'], { input: buf, env: xzEnv(), timeout: 900_000, maxBuffer: MAX_XZ });
  await afterBun();
  if (r.error !== undefined || r.status !== 0) stop(`xz exited ${r.status}: ${quote(String(r.stderr?.length ? r.stderr : r.error).slice(-400))}`);
  return r.stdout;
}

// the published list's SHA-256 for the tarball: exactly one line names it, and it is exactly `<sha256>  <name>` (; test 15)
function readPublished(file, name) {
  const lines = plainFile(resolve(file), 'list to compare with').toString('utf8').split('\n').filter((l) => l.endsWith(` ${name}`));
  const line = lines[0];
  if (lines.length !== 1 || !/^[0-9a-f]{64} {2}/.test(line) || line.length !== 66 + name.length) stop(`${file} names no ${name} on exactly one line \`<sha256>  ${name}\``);
  return line.slice(0, 64);
}

const CRC = new Int32Array(256).map((_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c;
});
const crc32 = (buf) => {
  let c = -1;
  for (const b of buf) c = CRC[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ -1) >>> 0;
};

// The one file `<stem>/bun` of a bun release zip (stored or deflated, no zip64), its size and CRC-32 checked. A zip this cannot
// read (an offset past the end, a broken deflate stream) is a refusal with exit 2, not a crash (#1100; test 18)
function bunFromZip(zip, name) {
  try {
    return readBun(zip, name);
  } catch (e) {
    if (e instanceof Refusal) throw e;
    return stop(`${name} is not a zip archive this script reads (${e.code ?? e.name})`);
  }
}
function readBun(zip, name) {
  const want = `${name.replace(/\.zip$/, '')}/bun`;
  let eocd = -1;
  for (let i = zip.length - 22; i >= Math.max(0, zip.length - 22 - 65535); i--) if (zip.readUInt32LE(i) === 0x06054b50) { eocd = i; break; }
  if (eocd < 0) stop(`${name} is not a zip archive`);
  const count = zip.readUInt16LE(eocd + 10);
  let p = zip.readUInt32LE(eocd + 16);
  for (let n = 0; n < count; n++) {
    if (zip.readUInt32LE(p) !== 0x02014b50) stop(`${name} has a broken central directory`);
    const method = zip.readUInt16LE(p + 10);
    const crc = zip.readUInt32LE(p + 16);
    const csize = zip.readUInt32LE(p + 20);
    const size = zip.readUInt32LE(p + 24);
    const nlen = zip.readUInt16LE(p + 28);
    const total = 46 + nlen + zip.readUInt16LE(p + 30) + zip.readUInt16LE(p + 32);
    const local = zip.readUInt32LE(p + 42);
    if (zip.toString('utf8', p + 46, p + 46 + nlen) === want) {
      if (size > MAX_BUN || csize === 0xffffffff || ![0, 8].includes(method)) stop(`${name}: ${want} is too large or packed in a way this script does not read`);
      const start = local + 30 + zip.readUInt16LE(local + 26) + zip.readUInt16LE(local + 28);
      const raw = zip.subarray(start, start + csize);
      const out = method === 0 ? Buffer.from(raw) : inflateRawSync(raw, { maxOutputLength: MAX_BUN });
      if (out.length !== size || crc32(out) !== crc) stop(`${name}: ${want} does not match its size or CRC-32`);
      return out;
    }
    p += total;
  }
  return stop(`${name} holds no ${want}`);
}

// A ustar archive of flat names, owner 0/0, mtime 0, in the given order.
function tar(entries) {
  const parts = [];
  for (const { name, mode, data } of entries) {
    const h = Buffer.alloc(512);
    const field = (off, len, text) => h.write(text, off, len, 'ascii');
    const octal = (off, len, n) => field(off, len, n.toString(8).padStart(len - 1, '0') + '\0');
    field(0, 100, name);
    octal(100, 8, mode);
    octal(108, 8, 0);
    octal(116, 8, 0);
    octal(124, 12, data.length);
    octal(136, 12, 0);
    field(148, 8, '        ');
    field(156, 1, '0');
    field(257, 6, 'ustar\0');
    field(263, 2, '00');
    let sum = 0;
    for (const b of h) sum += b;
    field(148, 8, sum.toString(8).padStart(6, '0') + '\0 ');
    parts.push(h, data, Buffer.alloc((512 - (data.length % 512)) % 512));
  }
  parts.push(Buffer.alloc(1024));
  return Buffer.concat(parts);
}

async function main() {
  const o = parseArgs(process.argv.slice(2));
  const target = o['--target'];
  const [targetZip, bunTarget] = TARGETS[target];
  const runnerZip = RUNNERS[`${process.platform}-${process.arch}`];
  if (runnerZip === undefined) stop(`this host (${process.platform}-${process.arch}) has no pinned bun to build with`);
  const pinsFile = resolve(o['--pins'] ?? join(ROOT, 'packaging', 'bun-version.txt'));
  const pins = readPins(pinsFile);
  const xzPin = readXzPin(resolve(o['--xz-pin'] ?? join(ROOT, 'packaging', 'xz-version.txt')));
  checkXz(xzPin);
  // --out is never followed through a link: a folder, or missing (as build-plugin-dist.mjs, #412 #426; proof: test/packaging/binary-build.test.ts test 20)
  const out = resolve(o['--out']);
  const outAt = lstatSync(out, { throwIfNoEntry: false });
  if (outAt !== undefined && !outAt.isDirectory()) stop(`--out ${out} is a symlink or not a folder`);
  const bunDir = resolve(o['--bun-dir']);
  const archives = {};
  for (const name of new Set([runnerZip, targetZip])) {
    const pinned = pins.archives.get(name);
    if (pinned === undefined) stop(`${pinsFile} pins no ${name}`);
    const zip = plainFile(join(bunDir, name), 'bun archive');
    if (sha256(zip) !== pinned) stop(`bun archive ${name} is not the pinned one (its SHA-256 is not the one in ${pinsFile})`);
    archives[name] = zip;
  }

  // the plugin-dist: every file listed in its SHA256SUMS with that hash, and no file that is not listed
  const dist = resolve(o['--dist']);
  const listed = new Map();
  for (const l of plainFile(join(dist, 'SHA256SUMS'), 'plugin-dist manifest').toString('utf8').split('\n')) {
    if (l === '') continue;
    const m = /^([0-9a-f]{64}) {2}([A-Za-z0-9._-]+(?:\/[A-Za-z0-9._-]+)?)$/.exec(l);
    if (m === null || m[2].split('/').some((s) => s === '.' || s === '..')) stop(`${dist}/SHA256SUMS has a line that is not \`<sha256>  <path>\`: ${quote(l.slice(0, 80))}`);
    if (listed.has(m[2])) stop(`${dist}/SHA256SUMS lists ${m[2]} twice`);
    listed.set(m[2], m[1]);
  }
  const found = [];
  // a folder that cannot be read is a refusal with its name quoted, not an error whose message holds the raw name (; test 13)
  const walk = (rel) => {
    let list;
    try {
      list = readdirSync(join(dist, rel), { withFileTypes: true });
    } catch (err) {
      stop(`${dist}/${quote(rel)} cannot be read (${err.code ?? err.name})`);
    }
    for (const e of list) {
      const r = rel === '' ? e.name : `${rel}/${e.name}`;
      if (e.isDirectory()) walk(r);
      else if (r !== 'SHA256SUMS') found.push(r);
    }
  };
  walk('');
  for (const r of found) if (!listed.has(r)) stop(`${dist}/${quote(r)} is not in its SHA256SUMS`);
  // the program is packed as `snote`, and a ustar name field holds 100 bytes: a dist file may be neither (; test 15)
  if (listed.has('snote')) stop(`${dist} holds a file named snote, the program's own entry`);
  for (const r of listed.keys()) if (Buffer.byteLength(r) > 100) stop(`${dist}/${r} has a name longer than 100 bytes`);
  const files = new Map();
  for (const [r, h] of listed) {
    const buf = plainFile(join(dist, r), 'plugin-dist file');
    if (sha256(buf) !== h) stop(`${dist}/${r} does not match its SHA256SUMS line`);
    files.set(r, buf);
  }
  const version = (files.get('VERSION') ?? Buffer.alloc(0)).toString('utf8');
  if (!/^[0-9]{1,6}(\.[0-9]{1,6}){2,3}\n$/.test(version)) stop(`${dist}/VERSION is not one version line`);
  const ver = version.trim();
  for (const need of ['cli.js', 'update-helper', 'allowed_signers', 'LICENSE', 'NOTICE', 'THIRD-PARTY-NOTICES']) if (!files.has(need)) stop(`${dist} has no ${need}`);
  const name = `snote-${ver}-${target}.tar.xz`;
  // the list to compare with is read before anything is built or written (#1100: it was read after both outputs were in place)
  const published = o['--compare'] === undefined ? undefined : readPublished(o['--compare'], name);

  for (const s of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(s, hold);
  const work = mkdtempSync(join(tmpdir(), 'build-binary-'));
  try {
    for (const d of ['src', 'home', 'tmp', 'bun']) mkdirSync(join(work, d));
    for (const [r, buf] of files) {
      mkdirSync(dirname(join(work, 'src', r)), { recursive: true });
      writeFileSync(join(work, 'src', r), buf);
    }
    const runner = join(work, 'bun', 'runner');
    const forTarget = join(work, 'bun', 'target');
    writeFileSync(runner, bunFromZip(archives[runnerZip], runnerZip), { mode: 0o755 });
    if (runnerZip === targetZip) copyFileSync(runner, forTarget);
    else writeFileSync(forTarget, bunFromZip(archives[targetZip], targetZip), { mode: 0o755 });
    const env = { PATH: process.env.PATH ?? '/usr/bin:/bin', HOME: join(work, 'home'), TMPDIR: join(work, 'tmp'), NO_COLOR: '1' };
    const said = spawnSync(runner, ['--version'], { cwd: join(work, 'src'), env, encoding: 'utf8', timeout: 60_000 });
    await afterBun();
    if (said.status !== 0 || said.stdout.trim() !== pins.version) stop(`the bun from ${runnerZip} says ${quote(JSON.stringify((said.stdout ?? '').trim().slice(0, 40)))}, not the pinned ${pins.version}`);
    // the compiled program reads no .env and no bunfig.toml from the folder it starts in (P-ENV, #434 falsifier 4)
    const args = ['build', '--compile', `--target=${bunTarget}`, '--compile-executable-path=../bun/target', '--no-compile-autoload-dotenv', '--no-compile-autoload-bunfig', '--outfile=../out/snote', './cli.js'];
    mkdirSync(join(work, 'out'));
    const built = spawnSync(runner, args, { cwd: join(work, 'src'), env, encoding: 'utf8', timeout: 600_000, maxBuffer: 16 * 1024 * 1024 });
    await afterBun();
    if (built.status !== 0) stop(`bun build exited ${built.status}: ${quote((built.stderr ?? '').slice(-400))}`);
    const program = plainFile(join(work, 'out', 'snote'), 'compiled program');
    const entries = [{ name: 'snote', mode: 0o755, data: program }];
    for (const [r, buf] of files) if (!r.includes('/') && !r.endsWith('.js') && r !== 'SHA256SUMS') entries.push({ name: r, mode: 0o644, data: buf });
    entries.sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
    const tgz = await xz(tar(entries));
    const digest = sha256(tgz);
    const lock = join(ROOT, 'package-lock.json');
    const record = {
      schema: 'snote-build/1',
      file: name,
      sha256: digest,
      bytes: tgz.length,
      version: ver,
      target,
      entries: entries.map((e) => e.name),
      xz: xzPin,
      bun: { version: pins.version, runner: { name: runnerZip, sha256: pins.archives.get(runnerZip) }, target: { name: targetZip, sha256: pins.archives.get(targetZip) } },
      packageLock: sha256(plainFile(lock, 'package-lock.json')),
      dist: sha256(files.get('cli.js')),
      command: ['bun', ...args],
      builder: o['--builder'] ?? `${process.platform}-${process.arch} node ${process.version}`,
    };
    // every folder this run makes for --out is 0755, and both outputs 0644, whatever the umask (a create mode is masked by it):
    // release-programs.mjs takes no input that other users can write (; test 12)
    const made = mkdirSync(out, { recursive: true });
    if (made !== undefined) for (let d = out; d.length >= made.length; d = dirname(d)) chmodSync(d, 0o755);
    const stage = mkdtempSync(join(out, '.stage-'));
    const json = `${name.slice(0, -7)}.build.json`;
    let failed = null;
    let placed = false;
    try {
      writeFileSync(join(stage, name), tgz);
      writeFileSync(join(stage, json), JSON.stringify(record, null, 2) + '\n');
      for (const f of [name, json]) chmodSync(join(stage, f), 0o644);
      renameSync(join(stage, name), join(out, name));
      placed = true;
      renameSync(join(stage, json), join(out, json));
    } catch (e) {
      failed = e;
      if (placed) rmSync(join(out, name), { force: true });
    } finally {
      // no .stage- folder is left in --out, whatever failed (; test 15)
      rmSync(stage, { recursive: true, force: true });
    }
    if (failed !== null) stop(`could not put ${name} in ${out} (${failed.code ?? 'error'})`);
    process.stdout.write(`BUILT ${name} ${digest} ${tgz.length}\n`);
    if (published !== undefined) {
      if (published === digest) process.stdout.write(`REPRODUCED ${name} ${digest}\n`);
      else {
        process.stdout.write(`DIFFERS ${name}: built ${digest}, listed ${published}\n`);
        process.exitCode = 1;
      }
    }
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
}

try {
  await main();
} catch (e) {
  if (e instanceof Refusal) {
    process.stderr.write(`build-binary: ${e.message}; nothing written\n`);
    process.exitCode = 2;
  } else {
    // any other error keeps exit 1 and its stack, each line quoted: a path in its message never reaches the terminal raw (; proof: test/packaging/binary-build.test.ts test 13)
    process.stderr.write(`build-binary: ${String(e?.stack ?? e).split('\n').map(quote).join('\n')}\n`);
    process.exitCode = 1;
  }
}
