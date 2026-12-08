import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
describe('minimatch floor', () => {
  it('1: every node_modules/minimatch entry in package-lock.json is 11.0.10 or later', () => {
    const lock = JSON.parse(readFileSync('package-lock.json', 'utf8'));
    const v = Object.entries(lock.packages as Record<string, { version: string }>)
      .filter(([k]) => k === 'node_modules/minimatch' || k.endsWith('/node_modules/minimatch'))
      .map(([, p]) => p.version.split('.').map(Number));
    expect(v.length).toBeGreaterThan(0);
    for (const [a, b, c] of v) expect(a > 11 || (a === 11 && (b > 0 || c >= 10))).toBe(true);
  });
});
