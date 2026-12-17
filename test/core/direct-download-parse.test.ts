/**
 * CodeQL alerts #7 and #8: parseAssets matches the tarball line by exact text, no RegExp built from the version.
 */
import { describe, expect, it } from 'vitest';

import { parseAssets } from '../../src/core/direct-download';

const C = 'a'.repeat(40);
const H = 'b'.repeat(64);
const I = 'c'.repeat(64);
const list = (l1: string, l2: string, l3: string): Buffer => Buffer.from(`${l1}\n${l2}\n${l3}\n`);
const good = (v = '0.2.13'): Buffer => list(`snote-assets ${v} ${C}`, `${H}  snote-${v}.tar.gz`, `${I}  snote-install`);

describe('parseAssets', () => {
  it('1: WHEN the list is well formed THEN it returns the version, commit and tarball sum', () => {
    expect(parseAssets(good())).toEqual({ version: '0.2.13', commit: C, tarSum: H });
    expect(parseAssets(good('1.2.3.4'))).toEqual({ version: '1.2.3.4', commit: C, tarSum: H });
  });
  const bad: Array<[string, Buffer]> = [
    ['no final newline', Buffer.from(good().toString().slice(0, -1))],
    ['CRLF', Buffer.from(good().toString().replace(/\n/g, '\r\n'))],
    ['not utf8', Buffer.concat([good(), Buffer.from([0xff])])],
    ['2 lines', Buffer.from(`snote-assets 0.2.13 ${C}\n${H}  snote-0.2.13.tar.gz\n`)],
    ['4 lines', Buffer.concat([good(), Buffer.from(`${I}  snote-install\n`)])],
    ['version 2 numbers', list(`snote-assets 0.2 ${C}`, `${H}  snote-0.2.tar.gz`, `${I}  snote-install`)],
    ['commit upper', list(`snote-assets 0.2.13 ${C.toUpperCase()}`, `${H}  snote-0.2.13.tar.gz`, `${I}  snote-install`)],
    ['sum 63 hex', list(`snote-assets 0.2.13 ${C}`, `${H.slice(1)}  snote-0.2.13.tar.gz`, `${I}  snote-install`)],
    ['sum upper', list(`snote-assets 0.2.13 ${C}`, `${H.toUpperCase()}  snote-0.2.13.tar.gz`, `${I}  snote-install`)],
    ['one space', list(`snote-assets 0.2.13 ${C}`, `${H} snote-0.2.13.tar.gz`, `${I}  snote-install`)],
    ['other version', list(`snote-assets 0.2.13 ${C}`, `${H}  snote-0.2.12.tar.gz`, `${I}  snote-install`)],
    ['path name', list(`snote-assets 0.2.13 ${C}`, `${H}  ../snote-0.2.13.tar.gz`, `${I}  snote-install`)],
    ['trailing', list(`snote-assets 0.2.13 ${C}`, `${H}  snote-0.2.13.tar.gz.x`, `${I}  snote-install`)],
    ['line 3', list(`snote-assets 0.2.13 ${C}`, `${H}  snote-0.2.13.tar.gz`, `${I}  ./snote-install`)],
    ['65-hex sum', list(`snote-assets 0.2.13 ${C}`, `${'b'.repeat(65)}  snote-0.2.13.tar.gz`, `${I}  snote-install`)],
    ['line 3 63-hex sum', list(`snote-assets 0.2.13 ${C}`, `${H}  snote-0.2.13.tar.gz`, `${I.slice(1)}  snote-install`)],
    ['line 3 uppercase sum', list(`snote-assets 0.2.13 ${C}`, `${H}  snote-0.2.13.tar.gz`, `${I.toUpperCase()}  snote-install`)],
  ];
  it.each(bad)('2: WHEN the list has %s THEN null', (_n, b) => expect(parseAssets(b)).toBeNull());
  it('3: WHEN line 2 is version-like with a metacharacter in place of a dot THEN null (literal match)', () => {
    for (const n of ['snote-0x2.13.tar.gz', 'snote-0.2x13.tar.gz', 'snote-0.2.13xtar.gz', 'snote-0.2.13.tarxgz'])
      expect(parseAssets(list(`snote-assets 0.2.13 ${C}`, `${H}  ${n}`, `${I}  snote-install`))).toBeNull();
  });
});
