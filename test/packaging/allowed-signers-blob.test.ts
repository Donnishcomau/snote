/**
 * #1056: scripts/check-allowed-signers.mjs compares the label in front of each key with the key type inside the
 * key blob (its first length-prefixed string), as src/core/allowed-signers.ts does. Key blobs are built here; no ssh-keygen.
 */
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';

const root = process.cwd();
const work = mkdtempSync(join(tmpdir(), 'signers-blob-'));
afterAll(() => rmSync(work, { recursive: true, force: true }));

const SK = 'sk-ssh-ed25519' + '@openssh.com';
const SK_ECDSA = 'sk-ecdsa-sha2-nistp256' + '@openssh.com';
const u32 = (n: number): Buffer => {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
};
const str = (s: string): Buffer => Buffer.concat([u32(Buffer.byteLength(s, 'latin1')), Buffer.from(s, 'latin1')]);
/** A key blob: the type string, a 32-byte key filled with `fill`, and for a hardware key its application string. */
const blob = (type: string, fill: number): string =>
  Buffer.concat([str(type), u32(32), Buffer.alloc(32, fill), ...(type.startsWith('sk-') ? [str('ssh:snote-release')] : [])]).toString('base64');
const line = (type: string, key: string, comment: string) => `snote-release namespaces="snote-release" ${type} ${key} ${comment}`;
let count = 0;
const check = (lines: string[], ...args: string[]) => {
  const file = join(work, `signers-${(count += 1)}`);
  writeFileSync(file, lines.join('\n') + '\n');
  return spawnSync(process.execPath, [join(root, 'scripts', 'check-allowed-signers.mjs'), file, ...args], { encoding: 'utf8', timeout: 10000 });
};

const PLAIN = blob('ssh-ed25519', 0x11);
const SK_A = blob(SK, 0x22);
const SK_B = blob(SK, 0x33);

describe('#1056 the allowed_signers check reads the key type inside the blob', () => {
  it('1: WHEN a file holds a `sk-ssh-ed25519@openssh.com` line over a plain `ssh-ed25519` key blob and a good hardware-key line THEN it exits `1` with `line 1:` and `does not match`; labelled `ssh-ed25519` with `--types ssh-ed25519` the same blob exits `0`', () => {
    const bad = check([line(SK, PLAIN, 'mislabelled'), line(SK, SK_B, 'good')]);
    expect(bad.status).toBe(1);
    expect(bad.stderr).toContain('line 1:');
    expect(bad.stderr).toContain('does not match');
    expect(bad.stderr).not.toContain('line 2:');
    const ok = check([line('ssh-ed25519', PLAIN, 'plain')], '--types', 'ssh-ed25519');
    expect({ status: ok.status, out: ok.stdout }).toEqual({ status: 0, out: 'allowed_signers: 1 key(s) ok\n' });
  });

  it('2: WHEN both labels are allowed hardware-key types but a line labels a `sk-ssh-ed25519@openssh.com` blob with the hardware-key ECDSA type THEN it exits `1` with `line 2:` and `does not match`, and with `--min 2` 2 correctly labelled hardware-key blobs exit `0` with `2 key(s) ok`', () => {
    const bad = check([line(SK, SK_A, 'main'), line(SK_ECDSA, SK_B, 'swapped')]);
    expect(bad.status).toBe(1);
    expect(bad.stderr).toContain('line 2:');
    expect(bad.stderr).toContain('does not match');
    const good = check(['# keys', line(SK, SK_A, 'main'), '', line(SK, SK_B, 'backup')], '--min', '2');
    expect(good.status).toBe(0);
    expect(good.stdout).toContain('2 key(s) ok');
  });

  it('3: WHEN the blob behind a `sk-ssh-ed25519@openssh.com` label is under 4 bytes, is cut inside the type, or has a length prefix of `27` over the 26 bytes of the label THEN each exits `1` with `line 1:` and `does not match`, and none prints a stack trace', () => {
    const label = Buffer.from(SK, 'latin1');
    const cases: Record<string, string> = {
      short: Buffer.from([0, 0, 0]).toString('base64'),
      cutInType: Buffer.concat([u32(label.length), label.subarray(0, 10)]).toString('base64'),
      pastEnd: Buffer.concat([u32(label.length + 1), label]).toString('base64'),
    };
    for (const [name, key] of Object.entries(cases)) {
      const ran = check([line(SK, key, name)]);
      expect({ name, status: ran.status, stderr: ran.stderr }).toEqual({
        name,
        status: 1,
        stderr: `line 1: key type ${SK} does not match the type inside the key\n`,
      });
    }
  });

  it('5: WHEN a line\'s label is an OSC 52 sequence `\\x1b]52;c;aGk=\\x07` then DEL, C1 `\\x9d`, `\\u202e` and `\\u2066` THEN it exits `1` with `line 1: key type ?]52;c;aGk=????? is not allowed`; and a file with one `a<c>b` label per control code point a label can hold gives `key type a?b is not allowed` for each', () => {
    const ran = check([line('\u001b]52;c;aGk=\u0007\u007f\u009d\u202e\u2066', SK_A, 'hostile')]);
    expect(ran.status).toBe(1);
    expect(ran.stderr).toBe('line 1: key type ?]52;c;aGk=????? is not allowed\n');
    expect(ran.stderr.replace(/\n/g, '')).not.toMatch(/[\p{Cc}\p{Cf}]/u);
    const codes: number[] = [];
    for (let c = 0; c <= 0x9f; c += 1) if ((c < 0x20 || c >= 0x7f) && /\S/.test(String.fromCharCode(c))) codes.push(c);
    expect(codes.length).toBe(60);
    const all = check(codes.map((c) => line(`a${String.fromCharCode(c)}b`, 'AAAA', 'c')));
    expect(all.status).toBe(1);
    expect(all.stderr).toBe(codes.map((_, i) => `line ${i + 1}: key type a?b is not allowed\n`).join(''));
  });

  it('4: (pass-on-old) WHEN the committed `packaging/release/allowed_signers` is checked with `--min 2` THEN it exits `0` with `2 key(s) ok`', () => {
    const ran = spawnSync(process.execPath, [join(root, 'scripts', 'check-allowed-signers.mjs'), join(root, 'packaging', 'release', 'allowed_signers'), '--min', '2'], {
      encoding: 'utf8',
      timeout: 10000,
    });
    expect(ran.status).toBe(0);
    expect(ran.stdout).toContain('2 key(s) ok');
  });
});
