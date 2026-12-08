/**
 * the bound-note seam. A null bound id refuses. The four notices live
 * in this file only.
 */
import { execFileSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';

import { promptMayAct, STALE_NOTICES } from '../../src/tui/bound-note';

const NOTICES = [
  'not added: that note is gone or no longer selected',
  'not exported: that note is gone or no longer selected',
  'not changed: that note is gone or no longer selected',
  'not sent: that note is gone or no longer selected',
] as const;

describe('bound-note seam', () => {
  it('6: WHEN the seam is asked with bound id n1 THEN n1 is allowed, n2 and nulls are refused, and the notices live only in bound-note.ts', () => {
    expect(promptMayAct('n1', 'n1')).toBe(true);
    expect(promptMayAct('n1', 'n2')).toBe(false);
    expect(promptMayAct('n1', null)).toBe(false);
    expect(promptMayAct(null, 'n1')).toBe(false);
    expect(Object.values(STALE_NOTICES)).toEqual([...NOTICES]);
    const out = execFileSync('grep', ['-rn', 'that note is gone or no longer selected', 'src'], { encoding: 'utf8' });
    const lines = out.trim().split('\n');
    expect(lines.length).toBeGreaterThan(0);
    for (const line of lines) expect(line.startsWith('src/tui/bound-note.ts:')).toBe(true);
    for (const text of NOTICES) expect(out).toContain(text);
  });
});
