/**
 * #1086 (#434 B7): the in-app update of a direct install reads PROGRAMS.SHA256SUMS strictly (B5 D2 and ruling 10: five LF lines, the
 * darwin-arm64 and linux-x64 program tarballs, snote-install and PROGRAMS.PROVENANCE in that order) and takes only the line
 * of this machine's target (linux-x64; anything else has no program and is offered nothing). Its program cap is the direct
 * installer's own cap: one number, pinned here against packaging/direct/install.
 */
import * as fs from 'node:fs';
import * as path from 'node:path';
import { describe, expect, it } from 'vitest';

import { MAX_PROGRAM_TARBALL, hostTarget, parsePrograms } from '../../src/core/direct-download';

const C = 'c'.repeat(40);
const [M, X, I, P] = ['a', 'b', 'd', 'e'].map((h) => h.repeat(64)) as [string, string, string, string];
const list = (...lines: string[]): Buffer => Buffer.from(lines.join('\n') + '\n');
const good = (v = '0.3.0'): string[] => [
  `snote-programs ${v} ${C}`,
  `${M}  snote-${v}-darwin-arm64.tar.xz`,
  `${X}  snote-${v}-linux-x64.tar.xz`,
  `${I}  snote-install`,
  `${P}  PROGRAMS.PROVENANCE`,
];

describe('#1086 PROGRAMS.SHA256SUMS in the in-app update', () => {
  it('1: WHEN the five-line list is read for linux-x64 or darwin-arm64 THEN that target line is the result, with the version and commit', () => {
    expect(parsePrograms(list(...good()), 'linux-x64')).toEqual({ version: '0.3.0', commit: C, tarSum: X, tarName: 'snote-0.3.0-linux-x64.tar.xz' });
    expect(parsePrograms(list(...good('1.2.3.4')), 'darwin-arm64')).toEqual({ version: '1.2.3.4', commit: C, tarSum: M, tarName: 'snote-1.2.3.4-darwin-arm64.tar.xz' });
  });

  it('2: WHEN the list has a sixth or a missing line, swapped lines, the six-line ruling 9 form or a darwin-x64 line (ruling 10), CRLF, no final newline, a .tar.gz name, another version in a name, a linux-arm64 line, a short hash, the 0.2.x header, or the target is unknown (darwin-x64 included) THEN null', () => {
    const g = good();
    const bad: [string, Buffer, string][] = [
      ['six lines', list(...g, `${P}  extra`), 'linux-x64'],
      ['four lines', list(...g.slice(0, 4)), 'linux-x64'],
      ['swapped tarballs', list(g[0]!, g[2]!, g[1]!, g[3]!, g[4]!), 'linux-x64'],
      ['six lines, the ruling 9 form with darwin-x64', list(g[0]!, g[1]!, `${'f'.repeat(64)}  snote-0.3.0-darwin-x64.tar.xz`, g[2]!, g[3]!, g[4]!), 'linux-x64'],
      ['darwin-x64 in the darwin line', list(g[0]!, `${M}  snote-0.3.0-darwin-x64.tar.xz`, g[2]!, g[3]!, g[4]!), 'linux-x64'],
      ['CRLF', Buffer.from(g.join('\r\n') + '\r\n'), 'linux-x64'],
      ['no final newline', Buffer.from(g.join('\n')), 'linux-x64'],
      ['gzip name', list(g[0]!, g[1]!, `${X}  snote-0.3.0-linux-x64.tar.gz`, g[3]!, g[4]!), 'linux-x64'],
      ['other version', list(g[0]!, g[1]!, `${X}  snote-0.3.1-linux-x64.tar.xz`, g[3]!, g[4]!), 'linux-x64'],
      ['linux-arm64 line', list(g[0]!, `${M}  snote-0.3.0-linux-arm64.tar.xz`, g[2]!, g[3]!, g[4]!), 'linux-x64'],
      ['short hash', list(g[0]!, g[1]!, `${X.slice(1)}  snote-0.3.0-linux-x64.tar.xz`, g[3]!, g[4]!), 'linux-x64'],
      ['0.2.x header', list(`snote-assets 0.3.0 ${C}`, ...g.slice(1)), 'linux-x64'],
      ['unknown target', list(...g), 'linux-arm64'],
      ['darwin-x64 target', list(...g), 'darwin-x64'],
    ];
    expect(bad.filter(([, b, t]) => parsePrograms(b, t) !== null).map(([n]) => n)).toEqual([]);
  });

  it('3: WHEN hostTarget is asked THEN linux on x64 is linux-x64 and every other machine (linux-arm64, darwin-arm64, darwin-x64, freebsd) has none', () => {
    expect([hostTarget('linux', 'x64'), hostTarget('linux', 'arm64'), hostTarget('darwin', 'arm64'), hostTarget('darwin', 'x64'), hostTarget('freebsd', 'x64')]).toEqual(['linux-x64', null, null, null, null]);
  });

  it('4: WHEN packaging/direct/install is read THEN its MAX_PROGRAM_TARBALL equals the in-app cap MAX_PROGRAM_TARBALL, 67108864 (64 MiB)', () => {
    const text = fs.readFileSync(path.join(process.cwd(), 'packaging', 'direct', 'install'), 'utf8');
    const m = /^MAX_PROGRAM_TARBALL=([0123456789]+)$/m.exec(text);
    expect({ installer: m === null ? null : Number(m[1]), app: MAX_PROGRAM_TARBALL }).toEqual({ installer: 67108864, app: 67108864 });
  });
});
