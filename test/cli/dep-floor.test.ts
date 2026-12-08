import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

function versions(name: string): number[][] {
  const lock = JSON.parse(readFileSync('package-lock.json', 'utf8'));
  return Object.entries(lock.packages as Record<string, { version: string }>)
    .filter(([k]) => k === `node_modules/${name}` || k.endsWith(`/node_modules/${name}`))
    .map(([, p]) => p.version.split('.').map(Number));
}

describe('dependency floors', () => {
  it('1: every node_modules/ws entry in package-lock.json is 8.23.0 or later', () => {
    const v = versions('ws');
    expect(v.length).toBeGreaterThan(0);
    for (const [a, b] of v) expect(a > 8 || (a === 8 && b >= 23)).toBe(true);
  });
  it('2: every node_modules/cross-spawn entry in package-lock.json is 7.1.0 or later', () => {
    const v = versions('cross-spawn');
    expect(v.length).toBeGreaterThan(0);
    for (const [a, b] of v) expect(a > 7 || (a === 7 && b >= 1)).toBe(true);
  });
});
