/**
 * #1145: a list diff from the sync server is applied in time linear in its entries, in numeric index
 * order. The library's own apply (`change.apply` -> `apply_object_diff` -> `apply_list_diff`, the path channel.js
 * takes for every incoming change) is timed directly. The wire test is test/integration/list-diff-order.test.ts.
 */
import { describe, it, expect } from 'vitest';
import { performance } from 'node:perf_hooks';
import { change } from 'simperium/lib/simperium/util';
import { JSONDiff } from 'simperium/lib/simperium/jsondiff/jsondiff';
import * as jd from 'simperium/lib/simperium/jsondiff';

import { installListDiffFix } from '../../src/core/simperium-list-diff-fix';

const BUDGET_MS = 500;
const K = 40_000;
const t = (n: number, from = 0): string[] => Array.from({ length: n }, (_, i) => `t${from + i}`);
// OMARCHY: boundary cast — the library's change util and jsondiff are untyped
const apply = (change as unknown as { apply(v: unknown, data: unknown): unknown }).apply;
type JD = { list_diff(a: unknown[], b: unknown[]): Record<string, unknown>; apply_list_diff(s: unknown, d: unknown): unknown; _common_prefix(a: unknown[], b: unknown[]): number; _common_suffix(a: unknown[], b: unknown[]): number };
const library = new (JSONDiff as unknown as new () => JD)(); // a fresh instance keeps the library's own apply_list_diff

describe('#1145 the client applies a long list diff in linear time', () => {
  it(`1: WHEN one change's tags field is an 'L' op with ${K} '+' entries THEN the client's apply takes under ${BUDGET_MS} ms and the tags are the ${K} entries in order`, () => {
    installListDiffFix();
    const v = { tags: { o: 'L', v: library.list_diff([], t(K)) } };
    const t0 = performance.now();
    const out = apply(v, { content: 'x', tags: [] }) as { tags: string[] };
    const ms = performance.now() - t0;
    expect(out.tags).toEqual(t(K));
    expect(ms, `apply took ${Math.round(ms)} ms`).toBeLessThan(BUDGET_MS);
  }, 20_000);

  it(`2: WHEN one change's tags 'L' op removes the last ${K} of ${2 * K} tags THEN the client's apply takes under ${BUDGET_MS} ms and the first ${K} tags remain`, () => {
    installListDiffFix();
    const v = { tags: { o: 'L', v: library.list_diff(t(2 * K), t(K)) } };
    const t0 = performance.now();
    const out = apply(v, { content: 'x', tags: t(2 * K) }) as { tags: string[] };
    const ms = performance.now() - t0;
    expect(out.tags).toEqual(t(K));
    expect(ms, `apply took ${Math.round(ms)} ms`).toBeLessThan(BUDGET_MS);
  }, 20_000);

  it('3: WHEN 4000 random list pairs (up to 60 entries: strings, numbers and nested lists) are diffed with the library\'s own list_diff THEN applying each diff gives the second list exactly (more than 3000 pairs checked; pairs whose common prefix and suffix overlap are skipped, list_diff is wrong there)', () => {
    installListDiffFix();
    let seed = 1145;
    const rnd = (n: number): number => ((seed = (seed * 1103515245 + 12345) % 2147483648) % n);
    const entry = (): unknown => (rnd(4) === 0 ? rnd(9) : rnd(5) === 0 ? ['x', rnd(5)] : `s${rnd(12)}`);
    const list = (): unknown[] => Array.from({ length: rnd(61) }, entry);
    const mismatches: unknown[] = [];
    let checked = 0;
    for (let n = 0; n < 4000; n++) {
      const a = list();
      // half the pairs share a prefix and a suffix with a run changed in the middle, as tag edits do
      const b = n % 2 ? list() : [...a.slice(0, rnd(a.length + 1)), ...Array.from({ length: rnd(15) }, entry), ...a.slice(a.length - rnd(a.length + 1))];
      // list_diff itself is wrong when its common prefix and suffix overlap ([x, y] -> [x, y, x, y] gives {}): no apply can rebuild b
      if (library._common_prefix(a, b) + library._common_suffix(a, b) > Math.min(a.length, b.length)) continue;
      const d = library.list_diff(a, b);
      checked++;
      const got = (apply({ l: { o: 'L', v: d } }, { l: a }) as { l: unknown }).l;
      if (JSON.stringify(got) !== JSON.stringify(b)) mismatches.push({ a, b, d, got });
    }
    expect(mismatches.slice(0, 3)).toEqual([]);
    expect(checked).toBeGreaterThan(3000);
  });

  it("4: WHEN 3000 random list diffs with keys 0 to 9 and only '-', 'r', 'I' and 'L' ops (where the library's own apply is right) are applied THEN every result equals the library's own apply", () => {
    installListDiffFix();
    let seed = 1147;
    const rnd = (n: number): number => ((seed = (seed * 1103515245 + 12345) % 2147483648) % n);
    const list = (): unknown[] => Array.from({ length: rnd(11) }, () => (rnd(3) === 0 ? rnd(9) : rnd(4) === 0 ? ['x', rnd(5)] : `s${rnd(6)}`));
    const mismatches: unknown[] = [];
    for (let n = 0; n < 3000; n++) {
      const a = list();
      const d: Record<string, unknown> = {};
      for (let i = 0; i < Math.min(10, a.length); i++) {
        const o = ['-', '-', 'r', 'I', 'L', 'skip', 'skip'][rnd(7)];
        if (o !== 'skip') d[i] = o === '-' ? { o } : o === 'I' ? { o, v: rnd(5) } : o === 'L' ? { o, v: { 0: { o: 'r', v: 'n' } } } : { o, v: `v${rnd(9)}` };
      }
      const run = (f: () => unknown): string => {
        try {
          return JSON.stringify(f());
        } catch (e) {
          return `throws ${String(e)}`;
        }
      };
      const want = run(() => library.apply_list_diff(a, d));
      const got = run(() => (apply({ l: { o: 'L', v: d } }, { l: a }) as { l: unknown }).l);
      if (got !== want) mismatches.push({ a, d, want, got });
    }
    expect(mismatches.slice(0, 3)).toEqual([]);
  });

  it("5: WHEN an 'L' op's keys are not list indexes or lie past the list (`-1`, `x`, `1.5`, `01`, `4294967296`) next to a valid `+` at 1 THEN only the valid op applies", () => {
    installListDiffFix();
    const d = { '-1': { o: '-' }, x: { o: 'r', v: 'X' }, '1.5': { o: 'r', v: 'F' }, '01': { o: '-' }, '4294967296': { o: 'r', v: 'big' }, 1: { o: '+', v: 'new' } };
    const out = (apply({ l: { o: 'L', v: d } }, { l: ['a', 'z'] }) as { l: unknown[] }).l;
    expect(out.length).toBe(3); // the library makes a list of 4294967296 entries from this op (one save then throws)
    expect(out).toEqual(['a', 'new', 'z']);
  });

  it("6: WHEN the client diffs tags `[a, b]` to `[a, b, mine]` THEN the tags op is `'L'`, not `'r'`", () => {
    installListDiffFix();
    const ns = jd as unknown as { default?: { default?: { object_diff?: (a: unknown, b: unknown) => { tags?: { o?: string } } }; object_diff?: (a: unknown, b: unknown) => { tags?: { o?: string } } } };
    const inst = ns.default?.default ?? ns.default;
    const d = inst?.object_diff?.({ tags: ['a', 'b'] }, { tags: ['a', 'b', 'mine'] });
    expect(d?.tags?.o).toBe('L');
  });
});
