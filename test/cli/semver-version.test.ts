/**
 * #1055: the lock pins semver 7.8.6 (Dependabot alert 14; GHSA range < 7.8.6).
 */

import { readFileSync } from 'node:fs';

describe('semver version (#1055)', () => {
  it('1: WHEN `package.json` is read THEN `overrides` has no `semver` key', () => {
    const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
    expect(pkg.overrides?.semver).toBeUndefined();
  });

  it('2: WHEN `package-lock.json` is read THEN `node_modules/semver` is `7.8.6` and no nested copy exists', () => {
    const lock = JSON.parse(readFileSync('package-lock.json', 'utf8'));
    const packages = lock.packages as Record<string, { version: string }>;
    expect(packages['node_modules/semver'].version).toBe('7.8.6');
    expect(Object.keys(packages).filter((k) => k.endsWith('/node_modules/semver'))).toEqual([]);
  });

  it('3: WHEN the installed semver `package.json` is read THEN its version is `7.8.6`', () => {
    const pkg = JSON.parse(readFileSync('node_modules/semver/package.json', 'utf8'));
    expect(pkg.version).toBe('7.8.6');
  });
});
