/**
 * #1145 — simperium's list-diff apply is quadratic, misorders long lists and loses entries.
 *
 * In the pinned `simperium@1.1.4` client, `jsondiff.prototype.apply_list_diff`
 * (node_modules/simperium/lib/simperium/jsondiff/jsondiff.js, around line 301) has
 * four faults: it re-sorts every op key inside its key loop and splices the whole
 * list per op, so one 'L' op with k entries costs about O(k² log k) (40,000 entries
 * take seconds, from one change the server sends:); the sort is a string sort
 * ("10" before "2"); a '+' is `splice(i, 1, v)`, which overwrites the entry at i
 * instead of inserting; and a '-' records its shifted index, so later shifts go
 * negative. A list diff that crosses index 9/10 or inserts before kept entries comes
 * out short or misordered, and the next tag edit sends that list back as a full
 * replace: tags lost on the server (, #1147).
 *
 * The library's methods are bound to each instance when it is made, and every
 * incoming change goes through the module's one default instance (util/change.js
 * keeps that instance's bound `apply_object_diff`, which calls
 * `this.apply_list_diff`). So this module replaces that instance's own
 * `apply_list_diff` once with the inverse of the library's own `list_diff`: keys
 * sorted ONCE in numeric order; each op at `index - <deletes so far>`; '+' inserts its
 * value there, '-' removes the entry there, and 'r', 'I', 'L', 'O' and 'd' change it in
 * place exactly as the library does. The list is held as a prefix and a reversed
 * rest, so each op moves only the entries between the last op and this one: linear in
 * the list and the ops. A key that is not a list index, or lies past the list's length
 * plus the op count, is skipped: no list diff makes one. A value that is not a list
 * goes to the library's own apply. node_modules/simperium stays byte-identical
 * (scripts/simperium-lib.sha256); this is how snote carries a dependency fix, as the
 * other simperium-*-fix.ts modules do, so it is in every artifact built from src.
 *
 * Fail safe: if a simperium update moves or retypes the default instance, the patch
 * does nothing and lists apply as before.
 *
 * #1429: the same instance is constructed with `list_diff: false` (jsondiff/index.js),
 * so a local tag edit is an `'r'` (whole-list replace). transform_object_diff has no `'r'`/`'L'`
 * branch and keeps the local `'r'`, dropping the other device's tag. Turning `list_diff` on
 * makes a tag add an `'L'` so two concurrent adds transform as list ops. Remote deletes still
 * apply (an `'L'` remove, not a union). proof: test/integration/concurrent-tag.test.ts
 * proof: test/integration/list-diff-cost.test.ts, test/integration/list-diff-order.test.ts
 */
import * as jd from 'simperium/lib/simperium/jsondiff';
import { JSONDiff } from 'simperium/lib/simperium/jsondiff/jsondiff';

type Op = { o?: string; v?: unknown };
type Apply = ((s: unknown, diffs: Record<string, Op>) => unknown) & { __listDiffFix?: boolean };
type FastPatches = unknown[] & { __snoteDelta?: { base: string; diffs: unknown } };
// OMARCHY: boundary cast — simperium's jsondiff dmp helper is untyped
type Dmp = {
  diff_fromDelta(a: unknown, b: unknown): unknown;
  diff_text2(diffs: unknown): string;
  patch_make(a: unknown, b?: unknown, c?: unknown): unknown;
  patch_apply(a: unknown, b: unknown): unknown[];
  __snoteDeltaFix?: boolean;
};
// OMARCHY: boundary cast — the jsondiff instance is untyped
type Instance = {
  apply_list_diff?: Apply;
  apply_object_diff: (s: unknown, d: unknown) => unknown;
  object_diff?: (a: unknown, b: unknown) => unknown;
  transform_object_diff?: (a: unknown, b: unknown, s: unknown) => unknown;
  deepCopy: (s: unknown) => unknown;
  options?: { list_diff?: boolean };
};

/** The client's jsondiff instance (the module's default export), or undefined if it is not where 1.1.4 has it. */
function instance(): Instance | undefined {
  const ns = jd as unknown as { default?: Instance & { default?: Instance } };
  for (const c of [ns.default, ns.default?.default]) {
    if (c && typeof c.apply_list_diff === 'function' && Object.hasOwn(c, 'apply_list_diff')) return c;
  }
  return undefined;
}

/** #1403: apply a diff_match_patch delta directly in linear time when base text matches. */
function applyDelta(dmp: Dmp, cur: unknown, delta: unknown): string {
  return dmp.diff_text2(dmp.diff_fromDelta(cur, delta));
}

/** The inverse of list_diff in one pass; `library` is the library's own bound apply, for a value that is not a list. */
function applyListDiff(this: Instance, library: Apply, s: unknown, diffs: Record<string, Op>): unknown {
  const copy = this.deepCopy(s);
  if (!Array.isArray(copy)) return library(s, diffs);
  const cap = copy.length + Object.keys(diffs).length;
  const indexes = Object.keys(diffs)
    .filter((k) => /^(0|[1-9][0-9]{0,15})$/.test(k) && Number(k) <= cap)
    .sort((a, b) => Number(a) - Number(b));
  const left: unknown[] = []; // the list before the op's position
  const right: unknown[] = copy.reverse(); // the rest, last entry first, so the next entry is right.pop()
  const dmp = (JSONDiff as unknown as { dmp: Dmp }).dmp;
  let deleted = 0;
  for (const index of indexes) {
    const op = diffs[index];
    const i = Number(index) - deleted; // every earlier deleted index is below this one (numeric order)
    while (left.length < i && right.length) left.push(right.pop());
    while (left.length > i) right.push(left.pop());
    if (op['o'] === '+') {
      left.push(op['v']);
      continue;
    }
    if (op['o'] === '-') {
      if (right.length) right.pop();
      deleted++;
      continue;
    }
    const cur = right.length ? right[right.length - 1] : left[i];
    let next: unknown;
    switch (op['o']) {
      case 'r':
        next = op['v'];
        break;
      case 'I':
        next = (cur as number) + (op['v'] as number);
        break;
      case 'L':
        next = this.apply_list_diff!(cur, op['v'] as Record<string, Op>);
        break;
      case 'O':
        next = this.apply_object_diff(cur, op['v']);
        break;
      case 'd':
        next = applyDelta(dmp, cur, op['v']);
        break;
      default:
        continue; // an unknown op changes nothing, as in the library
    }
    if (right.length) right[right.length - 1] = next;
    else left[i] = next;
  }
  while (right.length) left.push(right.pop());
  return left;
}

/** The patched default jsondiff instance, after installListDiffFix. The fake server applies with this too. */
export function clientJsonDiff(): Instance | undefined {
  installListDiffFix();
  return instance();
}

/** Replace the client's jsondiff apply_list_diff and patch_make/patch_apply helpers once (idempotent). */
export function installListDiffFix(): void {
  const inst = instance();
  if (inst?.options) inst.options.list_diff = true; // #1429: tag lists send as 'L', not 'r'
  if (inst && inst.apply_list_diff && !inst.apply_list_diff.__listDiffFix) {
    const fixed: Apply = applyListDiff.bind(inst, inst.apply_list_diff);
    fixed.__listDiffFix = true;
    inst.apply_list_diff = fixed;
  }
  const dmp = (JSONDiff as unknown as { dmp?: Dmp }).dmp;
  if (
    dmp &&
    !dmp.__snoteDeltaFix &&
    typeof dmp.patch_make === 'function' &&
    typeof dmp.patch_apply === 'function' &&
    typeof dmp.diff_text2 === 'function'
  ) {
    const origMake = dmp.patch_make;
    const origApply = dmp.patch_apply;
    dmp.patch_make = function (a: unknown, b?: unknown, c?: unknown): unknown {
      if (c === undefined && typeof a === 'string' && Array.isArray(b) && b.length > 0) {
        const fast: FastPatches = [];
        fast.__snoteDelta = { base: a, diffs: b };
        return fast;
      }
      return origMake.call(dmp, a, b, c);
    };
    dmp.patch_apply = function (patches: unknown, text: unknown): unknown[] {
      const meta = (patches as FastPatches | undefined)?.__snoteDelta;
      if (meta) {
        if (text === meta.base) {
          return [dmp.diff_text2(meta.diffs), [true]];
        }
        return origApply.call(dmp, origMake.call(dmp, meta.base, meta.diffs), text);
      }
      return origApply.call(dmp, patches, text);
    };
    dmp.__snoteDeltaFix = true;
  }
}
