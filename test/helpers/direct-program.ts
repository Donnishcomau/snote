/**
 * #1085 (#434 B6): fixtures for packaging/direct/install, which installs the per-arch snote program. The release a test serves
 * is the B5 (#1084) form with the size decision's .tar.xz names: a flat program tarball `snote-<v>-linux-x64.tar.xz` (owner 0/0,
 * mtime 0, regular files only) and the five-line PROGRAMS.SHA256SUMS, signed with a throwaway key. The installer under test is a
 * copy of packaging/direct/install whose release-key lines are replaced by the throwaway key's line (the recipe tests' way: the
 * shipped file is never edited and no environment variable can name a key). The program is a stand-in: `snote`, a POSIX sh file
 * that runs `cli.js` beside it with this test's Node, so a test still writes the build's behaviour as JavaScript.
 */
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { crc32 } from 'node:zlib';
import { expect } from 'vitest';

export const INSTALLER = join(process.cwd(), 'packaging', 'direct', 'install');
export const COMMIT = '0123456789abcdef0123456789abcdef01234567';
export const sha = (b: Buffer | string): string => createHash('sha256').update(b).digest('hex');
export const programName = (ver: string): string => `snote-${ver}-linux-x64.tar.xz`;

/** The stand-in program: a Node script by its shebang that loads `cli.js` beside it in the same process (so the pid, the
 * environment and the open descriptors a test checks are the program's own; no shell in between adds PWD or SHLVL). */
export const STANDIN = `#!${process.execPath}\nrequire(require('node:path').join(__dirname, 'cli.js'));\n`;

export const put = (file: string, text: string, mode?: number): void => {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, text, mode === undefined ? undefined : { mode });
};

/** The flat payload of a program tarball for `ver` (B1's layout: snote plus the plugin-dist extras), written into `dir`. */
export function programFiles(dir: string, ver: string, cli = `console.log('snote ${ver}');\n`): string[] {
  put(join(dir, 'snote'), STANDIN, 0o755);
  put(join(dir, 'cli.js'), cli, 0o644);
  put(join(dir, 'VERSION'), ver + '\n', 0o644);
  put(join(dir, 'allowed_signers'), '# no keys in the fixture\n', 0o644);
  put(join(dir, 'update-helper'), '#!/bin/sh\nexit 0\n', 0o755);
  return ['VERSION', 'allowed_signers', 'cli.js', 'snote', 'update-helper'];
}

/** `tar` over `list` (names relative to `dir`, NUL separated, so a test may add any name) with xz, as B1 writes it. */
export function xzTar(dir: string, list: string[], out: string, tar = 'tar'): Buffer {
  const listFile = `${out}.list`;
  writeFileSync(listFile, list.join('\0') + '\0');
  const r = spawnSync(tar, ['-C', dir, '--mtime=@0', '--owner=0', '--group=0', '--numeric-owner', '--no-recursion', '-P', '--null', '-T', listFile, '-cJf', out], {
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  expect(r.status, String(r.stderr)).toBe(0);
  return readFileSync(out);
}

/** A copy of the .tar.xz `buf` whose first block's LZMA2 dictionary needs 1 GiB (property byte 0x24), with that block header's
 * CRC32 recomputed so xz reads it as well formed: only a memory limit on the decoder refuses it (#1085 security line L1). */
export function bigDictionary(buf: Buffer): Buffer {
  const out = Buffer.from(buf);
  const start = 12; // after the stream header
  const size = (out[start] + 1) * 4;
  const flags = out[start + 1];
  expect(flags & 0x03, 'one filter in the first block').toBe(0);
  let at = start + 2;
  const vli = (): number => {
    let v = 0;
    for (let shift = 0; ; shift += 7) {
      const b = out[at++];
      v += (b & 0x7f) * 2 ** shift;
      if ((b & 0x80) === 0) return v;
    }
  };
  if (flags & 0x40) vli(); // compressed size
  if (flags & 0x80) vli(); // uncompressed size
  expect(vli(), 'the filter is LZMA2').toBe(0x21);
  expect(vli(), 'LZMA2 has one property byte').toBe(1);
  out[at] = 0x24;
  out.writeUInt32LE(crc32(out.subarray(start, start + size - 4)), start + size - 4);
  return out;
}

/** The five-line PROGRAMS.SHA256SUMS of B5 D2 (ruling 10: no darwin-x64; xz names) for `ver`, naming `program` as the linux-x64 tarball. */
export function programsList(ver: string, program: Buffer, installer: Buffer, commit = COMMIT): string {
  return [
    `snote-programs ${ver} ${commit}`,
    `${sha('darwin program')}  snote-${ver}-darwin-arm64.tar.xz`,
    `${sha(program)}  ${programName(ver)}`,
    `${sha(installer)}  snote-install`,
    `${sha('provenance')}  PROGRAMS.PROVENANCE`,
  ].join('\n') + '\n';
}

export interface Signer {
  key: string;
  line: string;
}
/** A throwaway ed25519 signing key in `dir` and its allowed_signers line. */
export function throwawayKey(dir: string, name: string): Signer {
  mkdirSync(dir, { recursive: true });
  const key = join(dir, name);
  const r = spawnSync('ssh-keygen', ['-q', '-t', 'ed25519', '-N', '', '-C', `throwaway-${name}`, '-f', key], { stdio: ['ignore', 'pipe', 'pipe'] });
  expect(r.status, String(r.stderr)).toBe(0);
  const pub = readFileSync(`${key}.pub`, 'utf8').trim().split(' ');
  return { key, line: `snote-release namespaces="snote-release" ${pub[0]} ${pub[1]} throwaway-${name}` };
}

/** The ssh signature of `text` by `signer` in the snote-release namespace (what the release owner's signing step writes). */
export function sign(signer: Signer, text: string | Buffer, dir: string): Buffer {
  const file = join(dir, `to-sign-${sha(text).slice(0, 12)}-${sha(signer.key).slice(0, 6)}`);
  writeFileSync(file, text);
  const r = spawnSync('ssh-keygen', ['-Y', 'sign', '-f', signer.key, '-n', 'snote-release', file], { stdio: ['ignore', 'pipe', 'pipe'] });
  expect(r.status, String(r.stderr)).toBe(0);
  return readFileSync(`${file}.sig`);
}

/** The release-key lines between `<<'KEYS'` and `KEYS` in the installer text. */
export function keyLines(text: string): string[] {
  const m = /<<'KEYS'[^\n]*\n([\s\S]*?)\nKEYS\n/.exec(text);
  expect(m, 'the installer has a KEYS block').not.toBeNull();
  return (m as RegExpExecArray)[1].split('\n');
}

/** A copy of the installer at `dest` whose release-key lines are `lines` (the shipped file is not edited). */
export function keyedInstaller(dest: string, lines: string[], src = readFileSync(INSTALLER, 'utf8')): string {
  const old = keyLines(src).join('\n');
  expect(src.split(old).length, 'the key block appears once').toBe(2);
  writeFileSync(dest, src.replace(old, lines.join('\n')), { mode: 0o700 });
  return dest;
}
