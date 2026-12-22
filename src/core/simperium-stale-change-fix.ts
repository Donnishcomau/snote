// #543/#544: a change whose sv is not the ghost's version is applied only
// if not already in the ghost, and local edits are measured against our ghost (simperium
// 1.1.4 used a fetched copy of sv, channel.js:100-142, 210-217). proof: test/core/simperium-stale-change-fix.test.ts
import { apply, diff, transform } from 'simperium/lib/simperium/util/change';
import type { Note } from '@vendor/types';
import { JSONDiff } from 'simperium/lib/simperium/jsondiff/jsondiff';
import { rebaseOfflineEdit } from './requeue';

type Obj = Record<string, unknown>;
type Change = { id: string; o?: string; sv?: number; ev?: number; v?: Obj; ccids?: string[]; error?: unknown };
type Fn = (...a: unknown[]) => void;
type Sent = { id: string; o?: string; sv?: number; v?: Obj; d?: Obj };
// t: the note as sent, g: the acknowledged copy, n: ghost saves, b: the ghost it was sent from, a: the diff the server acknowledged
type Out = { t?: Obj; g?: Obj; n: number; b?: Obj; a?: Obj };
// OMARCHY: boundary cast
type Channel = {
  send(d: string): unknown;
  emit(e: string, ...a: unknown[]): unknown;
  once(e: string, f: Fn): unknown;
  rawListeners(e: string): Fn[];
  on(e: string, f: (id: string, s: Sent) => void): unknown;
  isIndexing?: boolean;
  removeListener(e: string, f: Fn): unknown;
  message: { prependListener(e: string, f: (d: string) => void): unknown };
  store: { get(id: string): Promise<{ version?: number; data?: Obj }>; put(id: string, v: number, d: Obj): unknown };
  localQueue: {
    sent: Record<string, (Sent & { ccid?: string }) | undefined>;
    queues: Record<string, { type?: string; object?: Obj }[] | undefined>;
    acknowledge(c: unknown): void;
    queue(c: { type: 'modify'; id: string; object: Obj }): void;
    on(e: string, f: (c: Sent) => void): unknown;
  };
  onBeforeNetworkChange(id: string, data: Obj, base: Obj, patch: Obj): Promise<unknown>;
  staleFix?: { n: number; b: number };
};
// OMARCHY: boundary cast (the bucket's object store; the note bucket's get answers at once)
type Live = { get?(id: string, cb: (e: unknown, o?: { data?: Obj }) => void): unknown };
const SURROGATE_RE = /[\ud800-\udfff]/;
function jsonStrLen(s: string): number {
  const n = s.length;
  let extra = 2;
  for (let i = 0; i < n; i++) {
    const c = s.charCodeAt(i);
    if (c > 0x5c) {
      if (c < 0xd800 || c > 0xdfff) continue;
      if (c <= 0xdbff && i + 1 < n && s.charCodeAt(i + 1) >= 0xdc00 && s.charCodeAt(i + 1) <= 0xdfff) { i++; continue; }
      extra += 5;
    } else if (c >= 0x20) { if (c === 0x22 || c === 0x5c) extra++; }
    else extra += c === 10 || c === 9 || c === 13 || c === 8 || c === 12 ? 1 : 5;
  }
  return n + extra;
}
function intLen(n: number): number {
  let l = 1;
  if (n < 0) { l = 2; n = -n; }
  if (n >= 1e8) { l += 8; n = Math.floor(n / 1e8); }
  if (n >= 1e4) { l += 4; n = Math.floor(n / 1e4); }
  if (n >= 1e2) { l += 2; n = Math.floor(n / 1e2); }
  return n >= 10 ? l + 1 : l;
}
// Allocation-free conservative estimator for JSON.stringify(v).length (proof: test/core/simperium-stale-change-fix-bounds.test.ts).
export function estimateJsonLength(v: unknown, depth = 0, noEsc = false): number {
  if (depth > 32) return Infinity;
  if (v === null) return 4;
  const t = typeof v;
  if (t === 'string') return noEsc ? (v as string).length + 2 : jsonStrLen(v as string);
  if (t === 'number') return Number.isFinite(v) ? (Number.isSafeInteger(v) ? intLen(v as number) : 25) : 4;
  if (t === 'boolean') return v ? 4 : 5;
  if (t !== 'object' || typeof (v as Obj).toJSON === 'function' || boxed(v)) return Infinity;
  if (Array.isArray(v)) {
    let total = v.length ? v.length + 1 : 2;
    for (let i = 0; i < v.length; i++) {
      const e = v[i], et = typeof e;
      total += e === undefined || et === 'function' || et === 'symbol' ? 4 : estimateJsonLength(e, depth + 1, noEsc);
      if (total === Infinity) return Infinity;
    }
    return total;
  }
  const o = v as Obj;
  let total = 2, n = 0;
  for (const k in o) {
    if (!Object.prototype.hasOwnProperty.call(o, k)) continue;
    const val = o[k], vt = typeof val;
    if (val === undefined || vt === 'function' || vt === 'symbol') continue;
    if (n++) total++;
    total += (noEsc ? k.length + 2 : jsonStrLen(k)) + 1 + estimateJsonLength(val, depth + 1, noEsc);
    if (total === Infinity) return Infinity;
  }
  return total;
}
const prim = (v: unknown) => v === null || typeof v === 'string' || typeof v === 'boolean' || (typeof v === 'number' && Number.isFinite(v));
const boxed = (v: unknown) => v instanceof Number || v instanceof Boolean || v instanceof String;
const same = (a: unknown, b: unknown): boolean => {
  if (a === b) return true;
  if (prim(a) && prim(b)) return false;
  if (a && b && typeof a === 'object' && typeof b === 'object' && typeof (a as Obj).toJSON !== 'function' && typeof (b as Obj).toJSON !== 'function' && !boxed(a) && !boxed(b)) {
    if (Array.isArray(a) || Array.isArray(b)) {
      if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) return false;
      for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return prim(a[i]) && prim(b[i]) ? false : JSON.stringify(a) === JSON.stringify(b);
      return true;
    }
    const ao = a as Obj, bo = b as Obj, ka = Object.keys(ao), kb = Object.keys(bo);
    if (ka.length === kb.length) {
      for (let i = 0; i < ka.length; i++) {
        const k = ka[i];
        if (k !== kb[i]) return JSON.stringify(a) === JSON.stringify(b);
        if (ao[k] !== bo[k]) return prim(ao[k]) && prim(bo[k]) ? false : JSON.stringify(a) === JSON.stringify(b);
      }
      return true;
    }
  }
  return JSON.stringify(a) === JSON.stringify(b);
};
const empty = (d: unknown) => !d || Object.keys(d).length === 0;

export function installStaleChangeFix(client: unknown): void {
  // OMARCHY: boundary cast
  for (const b of (client as { buckets?: { name?: string; channel?: Channel; store?: Live }[] })?.buckets ?? []) {
    const ch = b?.channel;
    if (ch?.message && ch.store && !ch.staleFix) install(ch, b.store, b.name === 'note');
  }
}

function install(ch: Channel, live: Live | undefined, isNote: boolean): void {
  // modify changes by `<id>.<sv>`, kept 60 s at most. (#1127): at most 64 per key, 10000 and 4 MiB of change text in
  // all, the oldest dropped first; a version request with no record goes out as the library sends it (before #543).
  // proof: test/integration/change-frame-cost.test.ts
  const records = new Map<string, { c: Change; at: number; b: number }[]>();
  const h = (ch.staleFix = { n: 0, b: 0 });
  let swept = 0;
  const take = (k: string) => {
    const l = records.get(k)!;
    const r = l.shift()!;
    h.n--;
    h.b -= r.b;
    if (!l.length) records.delete(k);
    return r;
  };
  ch.message.prependListener('c', (frame) => {
    const now = Date.now();
    if (now - swept > 1000) {
      swept = now;
      for (const [k, l] of records) if (now - l[0].at > 60000) while (records.has(k)) take(k);
    }
    try {
      const noEscapes = frame.indexOf('\\') === -1 && !SURROGATE_RE.test(frame);
      for (const c of JSON.parse(frame) as Change[]) {
        // F670b: the diff the server acknowledged for our send (read at 'acknowledge' below); none at all means the
        // server's transform kept no field of it (jsondiff returns undefined when no key of the send is in its patch)
        const s = c?.o === 'M' && !c.error ? ch.localQueue.sent[c.id] : undefined;
        const r = s?.ccid && Array.isArray(c.ccids) && c.ccids.includes(s.ccid) ? out.get(s) : undefined;
        if (r) r.a = c.v && typeof c.v === 'object' ? c.v : {};
        if (c?.o !== 'M' || c.error || typeof c.sv !== 'number' || typeof c.ev !== 'number') continue;
        const k = c.id + '.' + c.sv;
        const l = records.get(k) ?? [];
        if (l.length > 63) continue;
        const est = estimateJsonLength(c, 0, noEscapes);
        const b = est > 4194304 || h.b + est > 4194304 ? JSON.stringify(c).length : est;
        if (!l.length) records.set(k, l);
        l.push({ c, at: now, b });
        h.n++;
        h.b += b;
        while (h.n > 10000 || h.b > 4194304) take(records.keys().next().value!);
      }
    } catch {
      // not a change list
    }
  });
  // #706 (TL proof): a held edit sent against an old ghost comes back merged with another
  // device's change; channel.js:107-110 saves that copy as the ghost and leaves the
  // note as sent, so the next edit removed the other device's lines. Give the note and a queued edit
  // the server's additions. Not when a network change moved the ghost first: channel.js:116-139
  // already rebased the note then. proof: test/integration/catchup-fallback-held-edit.test.ts
  const out = new WeakMap<Sent, Out>();
  ch.localQueue.on('send', (c) => {
    if (c.o !== 'M' || out.has(c)) return;
    const r: Out = { t: c.d, n: 0 };
    out.set(c, r);
    void ch.store
      .get(c.id)
      .then((g) => {
        const at = g?.data && (g.version ?? 0) === (c.sv ?? 0) ? g.data : undefined;
        r.b = at;
        if (!c.d) r.t = at && (apply(c.v, at) as Obj);
      })
      .catch(() => undefined);
  });
  const put = ch.store.put.bind(ch.store);
  ch.store.put = (id, v, d) => {
    const r = out.get(ch.localQueue.sent[id]!);
    if (r) (r.g = d), r.n++;
    return put(id, v, d);
  };
  // a merged copy the diff throws on (content not a string) is ignored; the note keeps what was sent
  ch.on('acknowledge', (id, s) => {
    try {
      const { t, g, n, b, a } = out.get(s) ?? {};
      if (!t || !g || n !== 1 || same(t, g)) return;
      // F670b (#1157): the server rebased a send made at an old version and dropped a field of it (its transform drops a
      // text hunk it cannot place, or the whole edit), then acknowledged a version without it. The note and a new send
      // get the same keep as a network change onto an unsent edit (rebaseOfflineEdit, below in onBeforeNetworkChange),
      // made from the ghost the edit was sent from and the latest local copy. proof: test/integration/f670-keep-local-text.test.ts
      // The note channel only: rebaseOfflineEdit writes note fields, so a tag, account or preferences
      // ack that looks like a drop must keep the library's rebase (F670a L1, same bound on this path).
      if (isNote && b && a && s.v && serverDropped(b, t, g, s.v, a)) {
        let latest = t;
        for (const q of ch.localQueue.queues[id] ?? []) if (q.object && q.type === 'modify') latest = q.object;
        live?.get?.(id, (_e, o) => o?.data && (latest = o.data));
        const kept = rebaseOfflineEdit(b, latest as unknown as Note, g) as unknown as Obj; // OMARCHY: boundary cast
        let queued = false;
        for (const q of ch.localQueue.queues[id] ?? []) if (q.object && q.type === 'modify') (q.object = kept), (queued = true);
        if (!queued) ch.localQueue.queue({ type: 'modify', id, object: kept });
        ch.emit('update', id, kept, t, diff(t, kept), !!ch.isIndexing);
        return;
      }
      const p = diff(t, g) as Obj;
      const rb = (o: Obj) => (empty(diff(t, o)) ? g : (apply(transform(diff(t, o), p, t), g) as Obj));
      let note = g;
      for (const q of ch.localQueue.queues[id] ?? []) if (q.object && q.type === 'modify') note = q.object = rb(q.object);
      // text typed since the send that the editor delay (noteEditDelayMs) has not queued yet is only in the live note
      live?.get?.(id, (_e, o) => o?.data && (note = rb(o.data)));
      ch.emit('update', id, note, t, p, !!ch.isIndexing);
    } catch (f381) {
      return void f381;
    }
  });
  // channel.js:178-182: once('version.<id>.<sv>') is registered just before this send
  const send = ch.send.bind(ch);
  ch.send = (d: string) => {
    const m = /^e:(.+)\.(\d+)$/.exec(String(d));
    const k = m ? m[1] + '.' + m[2] : '';
    const l = records.get(k);
    const fns = m ? ch.rawListeners('version.' + k) : [];
    if (!l || !fns.length) return send(d);
    const { c } = take(k);
    const fn = fns[fns.length - 1];
    ch.removeListener('version.' + k, fn);
    const ask = () => (ch.once('version.' + k, fn), send(d));
    void ch.store.get(c.id).then((g) => {
      if (typeof g?.version !== 'number' || (c.ev as number) > g.version) return ask();
      // already in the ghost: ack it if it is ours, apply nothing (the cv is not moved back)
      const s = ch.localQueue.sent[c.id];
      if (s?.ccid && (c.ccids ?? []).includes(s.ccid)) {
        ch.localQueue.acknowledge(s);
        ch.emit('acknowledge', c.id, s);
      }
    }, ask);
    return undefined;
  };
  // runs before the ghost is saved (channel.js:116-125)
  const before = ch.onBeforeNetworkChange.bind(ch);
  const rebased = async (id: string, data: Obj, base: Obj, patch: Obj): Promise<unknown> => {
    const local = await before(id, data, base, patch);
    const g = (await ch.store.get(id).catch(() => undefined))?.data;
    if (!local || !base || !g || same(g, base) || same(local, base)) return local;
    try {
      return fix(g, local as Obj, base);
    } catch {
      try {
        const w = wf(base);
        Object.assign(base, w);
        return fix(wf(g), wf(local as Obj), w);
      } catch {
        return local;
      }
    }
  };
  // (#1157): the library rebases a note's unsent edit onto a network change with jsondiff's
  // transform_object_diff, which drops a text hunk that fails to apply (patch_apply's misses are ignored: a whole-note
  // replace on both sides kept only the server's text) and, when no field of the edit is in the server's patch,
  // the whole edit (its `return` is inside its loop). The note and its send are now the start-up hand-off's merge
  // (rebaseOfflineEdit: the text by mergeKeepingText, #115, else both versions in one note; tags as sets; a field
  // only this client changed keeps its change), put in at the 'update' below, whenever the library's own result
  // would lose some of the edit; otherwise the library's result stands. proof: test/integration/f670-keep-local-text.test.ts
  // keyed by the network change's base object, which channel.js passes again as the 'update' event's `original`.
  // The note channel only: rebaseOfflineEdit writes note fields, so a tag, account or preferences change must keep the library's rebase (L1).
  if (isNote) {
    const keptNotes = new WeakMap<object, Obj>();
    ch.onBeforeNetworkChange = async (id, data, base, patch) => {
      const local = (await rebased(id, data, base, patch)) as Obj | undefined;
      keptNotes.delete(base);
      if (local && base && data && !same(local, base) && libraryLoses(base, local, data, patch)) keptNotes.set(base, rebaseOfflineEdit(base, local as unknown as Note, data) as unknown as Obj); // OMARCHY: boundary cast
      return local;
    };
    const emit = ch.emit.bind(ch);
    ch.emit = (e: string, ...a: unknown[]) => {
      const id = a[0] as string;
      const note = e === 'update' && a[2] && typeof a[2] === 'object' ? keptNotes.get(a[2]) : undefined;
      if (note === undefined) return emit(e, ...a);
      keptNotes.delete(a[2] as object);
      ch.localQueue.queue({ type: 'modify', id, object: note });
      return emit(e, id, note, ...a.slice(2));
    };
  } else {
    ch.onBeforeNetworkChange = rebased;
  }
}

const LONE = /[\ud800-\udbff](?![\udc00-\udfff])|(?<![\ud800-\udbff])[\udc00-\udfff]/g;
// lone surrogate: encodeURI throws; redo on copies with U+FFFD
const wf = (o: Obj): Obj => JSON.parse(JSON.stringify(o), (_k, v) => (typeof v === 'string' ? v.replace(LONE, '\ufffd') : v));
const fix = (g: Obj, l: Obj, b: Obj) => {
  const edits = diff(g, l) as Obj;
  if (empty(edits)) return b;
  const gap = diff(g, b) as Obj;
  return apply(empty(gap) ? edits : transform(edits, gap, g), b);
};
// true when channel.js's rebase (apply(transform(diff(base, local), patch, base), data)) would lose part of the
// edit: a field only this client changed comes back otherwise, the text is gone, or a hunk of the text edit does not
// apply to the server's text (jsondiff's own patch, the miss it ignores). A rebase that throws is left to the
// library, as before (#555's lone-surrogate path).
const libraryLoses = (base: Obj, local: Obj, data: Obj, patch: Obj): boolean => {
  let out: Obj;
  try {
    const t = transform(diff(base, local), patch, base) as Obj | undefined;
    out = t ? (apply(t, data) as Obj) : data;
  } catch {
    return false;
  }
  for (const k of Object.keys(local)) {
    if (!same(local[k], base[k]) && same(data[k], base[k]) && !same(out[k], local[k])) return true;
  }
  const [b, l, r, m] = [base.content, local.content, data.content, out.content];
  if (typeof b !== 'string' || typeof l !== 'string' || typeof r !== 'string' || l === b) return false;
  if (typeof m !== 'string') return true;
  try {
    const diffs = dmp.diff_main(b, l);
    if (diffs.length > 2) dmp.diff_cleanupEfficiency(diffs); // as jsondiff.diff makes the edit's delta
    return dmp.patch_apply(dmp.patch_make(b, diffs), r)[1].some((placed) => !placed);
  } catch {
    return false;
  }
};
// OMARCHY: boundary cast (jsondiff's diff_match_patch instance, untyped)
type Dmp = { diff_main(a: string, b: string): unknown[]; diff_cleanupEfficiency(d: unknown[]): void; patch_make(a: string, d: unknown[]): unknown[]; patch_apply(p: unknown[], t: string): [string, boolean[]] };
const dmp = (JSONDiff as unknown as { dmp: Dmp }).dmp;
// F670b: true when the server's acknowledged diff `ack` has no entry for a field our sent diff `sent` changed, while the
// sent note `t` changed it from the ghost `b` and the acknowledged copy `g` does not hold the sent value: the server's
// rebase of a stale send dropped it. A field the other device set to the same value is not a drop. A partial text drop
// (a hunk lost, the field still in `ack`) is not visible here: the wire carries no per-hunk result (#1157 residual).
const serverDropped = (b: Obj, t: Obj, g: Obj, sent: Obj, ack: Obj): boolean =>
  Object.keys(sent).some((k) => !Object.prototype.hasOwnProperty.call(ack, k) && !same(t[k], b[k]) && !same(g[k], t[k]));