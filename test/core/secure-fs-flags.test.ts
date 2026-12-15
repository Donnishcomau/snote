/**
 * #1083 (#434 B4): secure-fs fails closed when the runtime lacks an open flag its guards rely on.
 * openFlag is the one check; secure-fs.ts runs it for O_NOFOLLOW, O_EXCL, O_DIRECTORY, O_CREAT and O_NONBLOCK when it
 * loads (O_CREAT and O_NONBLOCK: security L1,).
 * Test 3 loads the real module with a node:fs whose constants lack one flag: the import itself rejects.
 * Test 4 pins that every guard uses the checked flags, never a fallback.
 */
import { constants, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

import { openFlag } from '../../src/core/secure-fs';

const LINE = 'snote cannot start: this runtime lacks O_NOFOLLOW, O_EXCL, O_DIRECTORY, O_CREAT or O_NONBLOCK.';

afterEach(() => {
  vi.doUnmock('node:fs');
  vi.resetModules();
});

describe('secure-fs open flags (#1083)', () => {
  it('1: WHEN the runtime has O_NOFOLLOW, O_EXCL and O_DIRECTORY THEN openFlag returns each number unchanged', () => {
    for (const n of [constants.O_NOFOLLOW, constants.O_EXCL, constants.O_DIRECTORY]) {
      expect(n).toBeGreaterThan(0);
      expect(openFlag(n)).toBe(n);
    }
  });

  it('2: WHEN a flag is missing, 0, negative or NaN THEN openFlag throws the plain sentence', () => {
    for (const n of [undefined, 0, -1, Number.NaN]) {
      expect(() => openFlag(n)).toThrow(LINE);
    }
  });

  it('3: WHEN secure-fs loads on a runtime whose fs constants lack O_NOFOLLOW, O_EXCL, O_DIRECTORY, O_CREAT or O_NONBLOCK THEN loading it throws the plain sentence, so nothing that imports it (main.tsx, every store) can start', async () => {
    for (const k of ['O_NOFOLLOW', 'O_EXCL', 'O_DIRECTORY', 'O_CREAT', 'O_NONBLOCK'] as const) {
      vi.doMock('node:fs', async (importOriginal) => {
        const actual = await importOriginal<typeof import('node:fs')>();
        return { ...actual, constants: { ...actual.constants, [k]: undefined } };
      });
      vi.resetModules();
      await expect(import('../../src/core/secure-fs'), k).rejects.toThrow(LINE);
      vi.doUnmock('node:fs');
    }
    vi.resetModules();
    await expect(import('../../src/core/secure-fs')).resolves.toHaveProperty('openFlag');
  });

  it('4: WHEN src/core/secure-fs.ts is read THEN O_NOFOLLOW, O_EXCL, O_DIRECTORY, O_CREAT and O_NONBLOCK are read from constants only through openFlag, no flag has a `?? 0` fallback, and every guard uses the checked flags', () => {
    const text = readFileSync(join(resolve(__dirname, '../..'), 'src/core/secure-fs.ts'), 'utf8');
    expect(text.match(/constants\.O_(NOFOLLOW|EXCL|DIRECTORY|CREAT|NONBLOCK)\b/g)).toEqual(['constants.O_NOFOLLOW', 'constants.O_EXCL', 'constants.O_DIRECTORY', 'constants.O_CREAT', 'constants.O_NONBLOCK']);
    expect(text).toContain('const [NOFOLLOW, EXCL, DIRECTORY, CREAT, NONBLOCK] = [constants.O_NOFOLLOW, constants.O_EXCL, constants.O_DIRECTORY, constants.O_CREAT, constants.O_NONBLOCK].map(openFlag);');
    expect(text).not.toMatch(/\?\?\s*0\b/);
    expect(text.match(/\| NOFOLLOW\b/g)?.length).toBe(4);
    expect(text.match(/\bEXCL \|/g)?.length).toBe(2);
    expect(text.match(/\bDIRECTORY \|/g)?.length).toBe(1);
    expect(text.match(/\| CREAT \|/g)?.length).toBe(2);
    expect(text.match(/\? NONBLOCK :/g)?.length).toBe(1);
  });
});
