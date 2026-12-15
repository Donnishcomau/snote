/**
 * (#1127): what one change frame from the sync server may cost. A hostile or compromised server sends `<ch>:c:[...]`
 * frames in the real wire shape (test/fake-simperium/server.ts serverChange: id, o, v, sv, ev, cv, ccids, clientid) and
 * snote's whole synchronous 'c' path (every prepended listener plus the library's own) must stay linear in the frame, and
 * what the stale-change fix keeps for later (src/core/simperium-stale-change-fix.ts) stays under its count and byte bounds.
 * The hostile changes carry a source version the client does not hold, so the library asks for that version and the
 * client's copy never moves. No fixed sleeps: every wait is on a condition or on the frame's own dispatch.
 */
import { describe, it, expect, afterEach, vi } from 'vitest';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';

import { FakeSimperiumServer } from '../fake-simperium/server';
import { buildStore } from '../../src/cli/main';
import { pendingCount } from '../../src/core/simperium-reducer';
import { waitHeld } from '../helpers/wait-held';

// Counts the tombstone reads (src/core/tombstones.ts), passing every call through unchanged.
const tombReads = vi.hoisted(() => ({ n: 0 }));
vi.mock('../../src/core/tombstones', async (orig) => {
  const m = await orig<typeof import('../../src/core/tombstones')>();
  return { ...m, loadTombstones: (dir: string) => (tombReads.n++, m.loadTombstones(dir)) };
});

const APP_ID = 'test-app';
const TOKEN = 'store1-token';
const EMAIL = 'store1@example.com';
const BASE = 'FRAME-COST-x\nbody\n';
type Built = ReturnType<typeof buildStore>;
type Held = { n: number; b: number };
type Ghost = { key: string };
type NoteChannel = {
  message: {
    prependListener(e: string, f: (d: string) => void): void;
    on(e: string, f: (d: string) => void): void;
    once(e: string, f: (d: string) => void): void;
    removeListener(e: string, f: (d: string) => void): void;
  };
  once(e: string, f: (id: string) => void): void;
  networkQueue: { queues: Record<string, unknown> };
  localQueue: { sent: Record<string, { ccid?: string } | undefined> };
  store: { eachGhost(fn: (g: Ghost) => void): void };
  staleFix?: unknown;
};
const servers: FakeSimperiumServer[] = [];
const dirs: string[] = [];
const open: Built[] = [];
const rejections: string[] = [];
const onRej = (r: unknown) => { rejections.push(String((r as Error)?.message ?? r)); };
// What frame() patched (JSON.parse, eachGhost, its two listeners), put back here too: a throw inside the 'c' path never
// reaches frame()'s trailing listener, and nothing patched may leak into the next test.
const restores: Array<() => void> = [];

afterEach(async () => {
  for (const f of restores.splice(0)) f();
  vi.restoreAllMocks();
  process.off('unhandledRejection', onRej);
  for (const b of open.splice(0)) {
    b.stopSaving();
    b.store.stopSync?.();
  }
  for (const s of servers.splice(0)) s.stop();
  for (const d of dirs.splice(0)) rmSync(d, { recursive: true, force: true });
});

const noteData = (content: string, md: number) => ({ content, creationDate: 1000, deleted: false, modificationDate: md, systemTags: [], tags: [] });
const noteChannel = (b: Built) =>
  (b.store as unknown as { client: { buckets: Array<{ name: string; channel: NoteChannel }> } }).client.buckets.find((x) => x.name === 'note')!.channel;
const held = (b: Built) => noteChannel(b).staleFix as Held;
const localContent = (b: Built) => String(b.store.getState().data.notes.get('n1' as never)?.content ?? '');
// Test-only access to the fake server's open sockets: the frame goes out exactly as serverChange sends one.
type Priv = { connections: Set<{ ws: { readyState: number; OPEN: number; send(m: string): void } | null }> };
// A modify change in the server's broadcast shape, on a source version the client does not hold.
const change = (sv: number, v: Record<string, unknown> = {}) =>
  JSON.stringify({ id: 'n1', o: 'M', v, sv, ev: sv + 1, cv: 'hostile', ccids: ['c-' + sv], clientid: 'server' });

const start = (s: FakeSimperiumServer, d: string): Built => {
  const c = buildStore({ dataDir: d, appId: APP_ID, server: s.url, noteEditDelayMs: 10 }, { email: EMAIL, token: TOKEN }, () => {});
  open.push(c);
  return c;
};
async function synced(): Promise<{ s: FakeSimperiumServer; c: Built; d: string }> {
  const s = new FakeSimperiumServer();
  await s.start();
  servers.push(s);
  s.seedBucket(APP_ID, 'note', [{ id: 'n1', data: noteData(BASE, 2000), version: 1 }]);
  const d = mkdtempSync(join(tmpdir(), 'snote-f552-'));
  dirs.push(d);
  const c = start(s, d);
  await waitHeld(() => localContent(c) === BASE && pendingCount(c.store.getState().simperium) === 0, 'indexed');
  return { s, c, d };
}
// The client restarts with `record` as its sent-changes.json (changes sent before the quit, never confirmed) and the
// server holds its catch-up reply back, so the record is not settled while the hostile frames arrive (the auditor's
// precondition for to).
async function restarted(record: Record<string, string>, tombstones: string[] = []): Promise<{ s: FakeSimperiumServer; c: Built }> {
  const { s, c, d } = await synced();
  c.stopSaving();
  c.store.stopSync?.();
  open.splice(open.indexOf(c), 1);
  writeFileSync(join(d, 'sent-changes.json'), JSON.stringify(record));
  writeFileSync(join(d, 'tombstones.json'), JSON.stringify(tombstones));
  s.catchUpDelayMs = 60_000;
  const n = s.received.length;
  const c2 = start(s, d);
  await waitHeld(() => s.received.slice(n).some((m) => /^\d+:cv:/.test(m)), 'catch-up asked');
  return { s, c: c2 };
}
// The server's echo of a change this client sent as `ccid` before the quit, in the broadcast shape.
const echo = (id: string, ccid: string) => JSON.stringify({ id, o: 'M', v: {}, sv: 1, ev: 2, cv: 'hostile', ccids: [ccid], clientid: 'server' });

// Sends one frame of `items` and resolves, after snote's whole synchronous 'c' path ran on it, with that path's time in ms.
// `during` counts what happened inside that path: frame parses, ghost scans and tombstone reads.
const during = { parses: 0, scans: 0, tombs: 0 };
function frame(s: FakeSimperiumServer, c: Built, items: string[]): Promise<number> {
  const ch = noteChannel(c);
  let t0 = 0;
  let body = '';
  const parse = JSON.parse;
  const scan = ch.store.eachGhost;
  const first = (d: string) => {
    if (t0) return;
    t0 = performance.now();
    body = d;
    Object.assign(during, { parses: 0, scans: 0, tombs: tombReads.n });
    JSON.parse = (t: string, f?: never) => ((t === body && during.parses++), parse(t, f));
    ch.store.eachGhost = (fn) => (during.scans++, scan.call(ch.store, fn));
  };
  let last = (): void => {};
  let restored = false;
  const restore = () => {
    if (restored) return;
    restored = true;
    JSON.parse = parse;
    ch.store.eachGhost = scan;
    ch.message.removeListener('c', first);
    ch.message.removeListener('c', last);
  };
  restores.push(restore);
  const p = new Promise<number>((r) => {
    last = () => {
      const ms = performance.now() - t0;
      during.tombs = tombReads.n - during.tombs;
      restore();
      r(ms);
    };
    ch.message.on('c', last);
  });
  ch.message.prependListener('c', first);
  const text = '0:c:[' + items.join(',') + ']';
  for (const x of (s as unknown as Priv).connections) if (x.ws && x.ws.readyState === x.ws.OPEN) x.ws.send(text);
  return p;
}

// Each test has 20 s, not the 3 s default, on purpose (#1127 FIX ROUND 1, R1): the real budget is the 500 ms asserted
// around the 'c' path in tests 1 and 6, and the frame sizes are the smallest that put the base over it (test 1 at 2.4 s,
// test 6 at 3000 copies 2.2 s). Test 2 alone takes about 2 s at the fix and timed out at 3 s under C2 load, so under 3 s a
// base or mutation run, or a loaded host, would fail by timeout instead of by the assertion that names the bound.
describe('one change frame costs time and memory linear in its bytes', { timeout: 20_000 }, () => {
  it('1: 40,000 changes on one note and source version are handled in under 500 ms, and at most 64 are kept', async () => {
    const { s, c } = await synced();
    const ms = await frame(s, c, Array(40000).fill(change(1000)));
    expect(ms).toBeLessThan(500);
    expect(held(c).n).toBeLessThanOrEqual(64);
  });

  it('2: 12,000 changes on distinct source versions keep at most 10,000 records', async () => {
    const { s, c } = await synced();
    await frame(s, c, Array.from({ length: 12000 }, (_, i) => change(1000 + i)));
    expect(held(c).n).toBeLessThanOrEqual(10000);
    expect(held(c).n).toBeGreaterThan(0);
  });

  it('2b: over the 10,000 bound the oldest record goes first, and its version request goes out as the library sends it', async () => {
    process.on('unhandledRejection', onRej);
    const { s, c } = await synced();
    // a real change from another device (n1 1 -> 2); the client applies it, and the frame it came in is kept
    const next = BASE + 'SECOND\n';
    const got = new Promise<string>((r) => noteChannel(c).message.once('c', r));
    s.serverChange('note', 'n1', noteData(next, 3000));
    const real = (JSON.parse(await got) as unknown[])[0];
    await waitHeld(() => localContent(c) === next, 'second version applied');
    // that change sent again first (its record is the oldest), then 10,000 on versions the client does not hold that
    // end at or below its version, so a kept record is answered at once and no request goes out for it
    const stale = (sv: number) => JSON.stringify({ id: 'n1', o: 'M', v: {}, sv, ev: 1, cv: 'hostile', ccids: ['o-' + sv], clientid: 'server' });
    const n = s.received.length;
    const updated = new Promise<string>((r) => noteChannel(c).once('update', r));
    await frame(s, c, [JSON.stringify(real), ...Array.from({ length: 10000 }, (_, i) => stale(1000 + i))]);
    const asked = () => s.received.slice(n).filter((m) => /^\d+:e:n1\./.test(m)).map((m) => m.replace(/^\d+:/, ''));
    // the library's queue for n1 has handled every change of the frame (each version request is sent inside it)
    await waitHeld(() => !noteChannel(c).networkQueue.queues.n1 && asked().length > 0, 'frame handled');
    expect(asked()).toEqual(['e:n1.1']);
    expect(held(c).n).toBe(0);
    // the server answers version 1, the library applies the change on it, and the note holds it once
    expect(await updated).toBe('n1');
    expect(localContent(c)).toBe(next);
    expect(String(s.getObject(APP_ID, 'note', 'n1')?.data.content)).toBe(next);
    expect(rejections).toEqual([]);
  });

  it('3: six changes of 1 MB each keep at most 4 MiB of change text', async () => {
    const { s, c } = await synced();
    const big = (i: number) => change(1000 + i, { content: { o: 'r', v: String(i).repeat(1_000_000) } });
    await frame(s, c, Array.from({ length: 6 }, (_, i) => big(i)));
    expect(held(c).b).toBeLessThanOrEqual(4 * 1024 * 1024);
    expect(held(c).n).toBeGreaterThan(0);
  });

  it('4: a record older than 60 s is dropped at a later frame', async () => {
    const { s, c } = await synced();
    // On the client's own version (1), so the library applies it and never asks for a version: the record stays.
    await frame(s, c, [change(1)]);
    expect(held(c).n).toBe(1);
    const later = Date.now() + 61_000;
    vi.spyOn(Date, 'now').mockReturnValue(later);
    await frame(s, c, [change(5000)]);
    expect(held(c).n).toBe(1);
  });

  it('4b: the 60 s clear runs at most once a second (D3)', async () => {
    const { s, c } = await synced();
    const t = Date.now();
    const at = (ms: number) => vi.spyOn(Date, 'now').mockReturnValue(t + ms);
    // stays on version 1 (ev 1), so the library applies each and never asks for a version: every record stays
    const same = (i: number) => JSON.stringify({ id: 'n1', o: 'M', v: {}, sv: 1, ev: 1, cv: 'hostile', ccids: ['s-' + i], clientid: 'server' });
    at(0);
    await frame(s, c, [same(0)]);
    at(59_900);
    await frame(s, c, [same(1)]);
    expect(held(c).n).toBe(2);
    at(60_300);
    await frame(s, c, [same(2)]);
    expect(held(c).n).toBe(3);
  });

  it('5: after hostile frames past every bound, another device change lands once and nothing is rejected', async () => {
    process.on('unhandledRejection', onRej);
    const { s, c } = await synced();
    await frame(s, c, Array(200).fill(change(1000)));
    await frame(s, c, Array.from({ length: 10050 }, (_, i) => change(2000 + i)));
    const next = BASE + 'OTHER-DEVICE\n';
    s.serverChange('note', 'n1', noteData(next, 3000));
    await waitHeld(() => localContent(c) === next, 'other device change applied');
    expect(localContent(c).split('OTHER-DEVICE').length - 1).toBe(1);
    expect(String(s.getObject(APP_ID, 'note', 'n1')?.data.content)).toBe(next);
    expect(rejections).toEqual([]);
  });
});

describe('to the echo of a change sent before a quit costs the same whatever the frame repeats', { timeout: 20_000 }, () => {
  it('6: an echo repeated 3,000 times in one frame is handled in under 500 ms, the frame is parsed once more than a frame with no echo, and the echo is still recognised', async () => {
    const { s, c } = await restarted({ n1: 'echo-ccid' });
    await frame(s, c, [change(1000)]);
    const none = during.parses;
    const ms = await frame(s, c, Array(3000).fill(echo('n1', 'echo-ccid')));
    expect(during.parses).toBe(none + 1);
    expect(ms).toBeLessThan(500);
    expect(noteChannel(c).localQueue.sent.n1?.ccid).toBe('echo-ccid');
  });

  it('7: 300 distinct echoes in one frame scan the ghosts once and read the tombstones once', async () => {
    const ids = Array.from({ length: 300 }, (_, i) => 'gone' + i);
    const { s, c } = await restarted(Object.fromEntries(ids.map((id) => [id, 'cc-' + id])), ['t1']);
    await frame(s, c, ids.map((id) => echo(id, 'cc-' + id)));
    expect(during.scans).toBe(1);
    expect(during.tombs).toBe(1);
    expect(noteChannel(c).localQueue.sent.gone299?.ccid).toBe('cc-gone299');
  });
});
