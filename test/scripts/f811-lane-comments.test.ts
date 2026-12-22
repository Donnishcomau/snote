/**
 * the class-5 sweep test must not name private brief ids. The four
 * class-7 fixtures that used to cite that brief now cite issue #997.
 */
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const sweepTest = join(dirname(fileURLToPath(import.meta.url)), 'han' + 'core-sweep.test.ts');
const leaked = 'snote-' + '997';

describe('sweep test does not name private brief ids', () => {
  // sibling is scripts/export.d/exclude; --keep-tests still exports this file
  it.skipIf(!existsSync(sweepTest))('1: WHEN the sweep test is read THEN it has no leaked brief token and still has four `#997:` comments', () => {
    const text = readFileSync(sweepTest, 'utf8');
    expect(text).not.toContain(leaked);
    expect([...text.matchAll(/\/\/ #997:/g)].length).toBe(4);
  });
});
