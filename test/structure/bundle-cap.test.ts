/**
 * chunk-keys slice 2 and #767: bundle size caps live in one data file
 * (scripts/bundle-caps.json; raise provenance in scripts/bundle-caps.md), read by
 * test/helpers/bundle-size.ts and shared by every test that checks bundle size.
 * No consumer test or helper may hardcode cap numbers outside scripts/bundle-caps.json,
 * this file pins the active literal cap values as a review tripwire, and a margin
 * below MIN_MARGIN warns.
 */
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';

import {
  BUNDLE_CAP,
  LAZY_CAP,
  MIN_MARGIN,
  STARTUP_CAP,
  checkCapMargin,
  loadBundleCaps,
  type BundleCaps,
} from '../helpers/bundle-size';

const read = (file: string): string => readFileSync(resolve(process.cwd(), file), 'utf8');

const CAP_CONSUMERS = [
  'test/helpers/bundle-size.ts',
  'test/cli/bundle-size.test.ts',
  'test/cli/bundle-split.test.ts',
  'test/cli/bundle-lazy.test.ts',
  'test/vendor/preview-cache-bound.test.ts',
] as const;

const dirs: string[] = [];
afterAll(() => {
  for (const d of dirs) rmSync(d, { recursive: true, force: true });
});

/** Strip single-line and block comments so comment history does not trigger code checks. */
function stripComments(src: string): string {
  return src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '');
}

const LOWER_BOUND_LITERALS = new Set([3000, 500000, 1000000]);

/**
 * Detect hardcoded bundle cap numbers, cap constant assignments, raised 5-7 digit
 * matcher cap literals, or slack arithmetic (+ / *) on cap constants outside scripts/bundle-caps.json.
 * Returns human-readable violation strings (empty when clean).
 */
export function findHardcodedCaps(file: string, content: string, caps: BundleCaps): string[] {
  const code = stripComments(content);
  const violations: string[] = [];
  const capAssign = /\b(?:BUNDLE_CAP|STARTUP_CAP|LAZY_CAP|MIN_MARGIN)\s*=\s*\d[\d_]*/g;
  for (const m of code.matchAll(capAssign)) {
    violations.push(`${file}: hardcoded cap assignment \`${m[0]}\``);
  }
  const capSlackRight = /\b(?:BUNDLE_CAP|STARTUP_CAP|LAZY_CAP)\b\s*[+*]\s*[\w.]+/g;
  for (const m of code.matchAll(capSlackRight)) {
    violations.push(`${file}: cap slack expression \`${m[0]}\``);
  }
  const capSlackLeft = /(?<![\w.])[\w.]+\s*[+*]\s*(?:BUNDLE_CAP|STARTUP_CAP|LAZY_CAP)\b/g;
  for (const m of code.matchAll(capSlackLeft)) {
    violations.push(`${file}: cap slack expression \`${m[0]}\``);
  }
  const literalCaps: Array<[keyof BundleCaps, number]> = [
    ['BUNDLE_CAP', caps.BUNDLE_CAP],
    ['STARTUP_CAP', caps.STARTUP_CAP],
    ['LAZY_CAP', caps.LAZY_CAP],
  ];
  for (const [name, value] of literalCaps) {
    const digitsWithOptionalSep = String(value).split('').join('_?');
    const rx = new RegExp(`(?<![\\w.])${digitsWithOptionalSep}(?![\\w.])`, 'g');
    const match = code.match(rx);
    if (match) {
      violations.push(`${file}: hardcoded ${name} literal ${match[0]}`);
    }
  }
  // Reject any 5-7 digit byte cap literal in toBeLessThan / toBeLessThanOrEqual / toBe
  // (preview-cache-bound.test.ts has a non-bundle-size `expect(same).toBe(10000)` loop-count assertion,
  // so check toBeLessThan/toBeLessThanOrEqual there and all three matchers on the core cap files).
  const matcherRx =
    file === 'test/vendor/preview-cache-bound.test.ts'
      ? /\.(toBeLessThan|toBeLessThanOrEqual)\(\s*(\d[\d_]*)\s*\)/g
      : /\.(toBeLessThan|toBeLessThanOrEqual|toBe)\(\s*(\d[\d_]*)\s*\)/g;
  for (const m of code.matchAll(matcherRx)) {
    const digits = m[2].replaceAll('_', '');
    if (digits.length >= 5 && digits.length <= 7 && !LOWER_BOUND_LITERALS.has(Number(digits))) {
      violations.push(`${file}: hardcoded cap matcher literal \`${m[0]}\``);
    }
  }
  return violations;
}

describe('chunk-keys slice 2 + #767: one bundle size cap data file, shared', () => {
  it('1: WHEN scripts/bundle-caps.json and test/helpers/bundle-size.ts are read THEN scripts/bundle-caps.json is the single source of truth for BUNDLE_CAP, STARTUP_CAP, LAZY_CAP and MIN_MARGIN and the helper exports match it', () => {
    const caps = loadBundleCaps(resolve(process.cwd(), 'scripts/bundle-caps.json'));
    expect(caps.BUNDLE_CAP).toBeGreaterThan(1_000_000);
    expect(caps.STARTUP_CAP).toBeGreaterThan(1_000_000);
    expect(caps.LAZY_CAP).toBeGreaterThan(3_000);
    expect(caps.MIN_MARGIN).toBeGreaterThan(0);
    expect({ BUNDLE_CAP, STARTUP_CAP, LAZY_CAP, MIN_MARGIN }).toEqual(caps);
    expect(read('test/helpers/bundle-size.ts')).toContain('scripts/bundle-caps.json');
  });

  it('2: WHEN bundle size tests are read THEN each uses bundleSize( or chunkGraph( and shared cap exports, contains neither `1545000` nor `statSync(outfile).size`, and bundle-size.test.ts still contains `ws/lib` and `usage: snote`', () => {
    for (const file of ['test/cli/bundle-size.test.ts', 'test/cli/bundle-lazy.test.ts', 'test/vendor/preview-cache-bound.test.ts']) {
      const content = read(file);
      expect({ file, has: content.includes('bundleSize(') && content.includes('BUNDLE_CAP') }).toEqual({ file, has: true });
      expect({ file, old: content.includes('1545000') || content.includes('statSync(outfile).size') }).toEqual({
        file,
        old: false,
      });
    }
    const splitTest = read('test/cli/bundle-split.test.ts');
    expect(splitTest).toContain('STARTUP_CAP');
    expect(splitTest).toContain('LAZY_CAP');
    expect(splitTest).toContain('chunkGraph(');
    expect(splitTest).toContain('checkCapMargin(');
    expect(splitTest).toContain('console.warn(');
    const sizeTest = read('test/cli/bundle-size.test.ts');
    expect(sizeTest).toContain('ws/lib');
    expect(sizeTest).toContain('usage: snote');
    expect(sizeTest).toContain('checkCapMargin(');
    expect(sizeTest).toContain('console.warn(');
  });

  it('3: WHEN all bundle cap helper and test files are scanned THEN zero hardcoded cap values appear outside scripts/bundle-caps.json, and a fixture duplicating or changing a cap outside scripts/bundle-caps.json fails the check', () => {
    const caps = loadBundleCaps();
    const realViolations = CAP_CONSUMERS.flatMap((file) => findHardcodedCaps(file, read(file), caps));
    expect(realViolations).toEqual([]);

    const badAssign = findHardcodedCaps('test/helpers/bundle-size.ts', `export const STARTUP_CAP = ${caps.STARTUP_CAP};\n`, caps);
    expect(badAssign.length).toBeGreaterThan(0);
    const badChanged = findHardcodedCaps('test/helpers/bundle-size.ts', `export const BUNDLE_CAP = ${caps.BUNDLE_CAP + 1000};\n`, caps);
    expect(badChanged.length).toBeGreaterThan(0);
    const badLiteral = findHardcodedCaps('test/cli/bundle-lazy.test.ts', `expect(size).toBeLessThan(${caps.BUNDLE_CAP});\n`, caps);
    expect(badLiteral.length).toBeGreaterThan(0);

    const fmtSep = (n: number): string => n.toLocaleString('en-US').replaceAll(',', '_');
    const badBundleSep = findHardcodedCaps('test/cli/bundle-lazy.test.ts', `expect(size).toBeLessThan(${fmtSep(caps.BUNDLE_CAP)});\n`, caps);
    expect(badBundleSep.length).toBeGreaterThan(0);
    const badStartupSep = findHardcodedCaps('test/cli/bundle-split.test.ts', `expect(size).toBeLessThan(${fmtSep(caps.STARTUP_CAP)});\n`, caps);
    expect(badStartupSep.length).toBeGreaterThan(0);
    const badLazySep = findHardcodedCaps('test/cli/bundle-split.test.ts', `expect(size).toBeLessThan(${fmtSep(caps.LAZY_CAP)});\n`, caps);
    expect(badLazySep.length).toBeGreaterThan(0);

    // Proof c4: raised arbitrary 5-7 digit byte cap literals in matchers and cap + slack arithmetic fail
    expect(findHardcodedCaps('test/cli/bundle-size.test.ts', 'expect(size).toBeLessThan(1700000);\n', caps).length).toBeGreaterThan(0);
    expect(findHardcodedCaps('test/cli/bundle-split.test.ts', 'expect(graph.startBytes).toBeLessThanOrEqual(1_700_000);\n', caps).length).toBeGreaterThan(0);
    expect(findHardcodedCaps('test/cli/bundle-split.test.ts', 'expect(graph.lazyBytes).toBeLessThan(35000);\n', caps).length).toBeGreaterThan(0);
    expect(findHardcodedCaps('test/cli/bundle-lazy.test.ts', 'expect(size).toBe(1650000);\n', caps).length).toBeGreaterThan(0);
    expect(findHardcodedCaps('test/cli/bundle-size.test.ts', 'expect(size).toBeLessThan(BUNDLE_CAP + 5000);\n', caps).length).toBeGreaterThan(0);
    expect(findHardcodedCaps('test/cli/bundle-split.test.ts', 'expect(graph.startBytes).toBeLessThan(STARTUP_CAP + 10_000);\n', caps).length).toBeGreaterThan(0);
    expect(findHardcodedCaps('test/cli/bundle-split.test.ts', 'expect(graph.lazyBytes).toBeLessThan(LAZY_CAP + 500);\n', caps).length).toBeGreaterThan(0);
    expect(findHardcodedCaps('test/cli/bundle-lazy.test.ts', 'expect(size).toBeLessThan(5000 + BUNDLE_CAP);\n', caps).length).toBeGreaterThan(0);
    // Lower bounds remain allowed
    expect(
      findHardcodedCaps(
        'test/cli/bundle-split.test.ts',
        'expect(graph.startBytes).toBeGreaterThan(1000000);\nexpect(graph.lazyBytes).toBeGreaterThan(3000);\nexpect(graph.startBytes).toBeGreaterThan(500000);\n',
        caps,
      ),
    ).toEqual([]);

    // Invalid data file fixture fails loadBundleCaps closed
    const dir = mkdtempSync(join(tmpdir(), 'snote-767-'));
    dirs.push(dir);
    const badJson = join(dir, 'bundle-caps.json');
    writeFileSync(badJson, JSON.stringify({ BUNDLE_CAP: 0, STARTUP_CAP: 1, LAZY_CAP: 1, MIN_MARGIN: 1 }));
    expect(() => loadBundleCaps(badJson)).toThrow(/positive integer/);
  });

  it('4: WHEN checkCapMargin checks a measured size against a cap THEN a margin below MIN_MARGIN warns and a margin at or above MIN_MARGIN does not warn', () => {
    const thin = checkCapMargin('BUNDLE_CAP', BUNDLE_CAP, BUNDLE_CAP - (MIN_MARGIN - 1));
    expect(thin.belowMin).toBe(true);
    expect(thin.margin).toBe(MIN_MARGIN - 1);
    expect(thin.warning).toContain('WARN: BUNDLE_CAP margin');
    expect(thin.warning).toContain(`MIN_MARGIN (${MIN_MARGIN} B)`);

    const exact = checkCapMargin('STARTUP_CAP', STARTUP_CAP, STARTUP_CAP - MIN_MARGIN);
    expect(exact.belowMin).toBe(false);
    expect(exact.margin).toBe(MIN_MARGIN);
    expect(exact.warning).toBeNull();
  });

  it('5: WHEN scripts/bundle-caps.json is loaded THEN its values match the pinned review-tripwire literals and scripts/bundle-caps.md preserves the cap raise history', () => {
    expect(loadBundleCaps()).toEqual({
      BUNDLE_CAP: 1720000,
      STARTUP_CAP: 1450000,
      LAZY_CAP: 30000,
      MIN_MARGIN: 2000,
    });
    const history = read('scripts/bundle-caps.md');
    expect(history).toContain('BUNDLE_CAP');
    expect(history).toContain('STARTUP_CAP');
    expect(history).toContain('LAZY_CAP');
    expect(history).toContain('1,545,000');
    expect(history).toContain('#1487');
    expect(history).toContain('#713');
  });
});
