/**
 * The plugin bundle embeds yoga-layout's base64 WASM. These cases pin that
 * string to the hash recorded in docs/reference/yoga-wasm-provenance.md, to
 * the lockfile entry, and to a single copy inside a fresh plugin-dist.
 */
import { createHash } from 'node:crypto';
import { mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { buildPluginDist } from '../../scripts/build-plugin-dist.mjs';

const wasmJs = 'node_modules/yoga-layout/dist/binaries/yoga-wasm-base64-esm.js';
const docPath = 'docs/reference/yoga-wasm-provenance.md';
const lockPath = 'package-lock.json';
const integrity = 'sha512-0LPOt3AxKqMdFBZA3HBAt/t/8vIKq7VaQYbuA8WxCgung+p9TVyKRYdpvCb80HcdTN2NkbIKbhNwKUfm3tQywQ==';

function base64Run(text: string): string {
  const matches = text.match(/AGFzbQ[A-Za-z0-9+/=]*/g) ?? [];
  expect(matches).toHaveLength(1);
  return matches[0];
}

function wasmShaFromDoc(doc: string): string {
  const match = /^WASM sha256: ([0-9a-f]{64})$/m.exec(doc);
  expect(match).not.toBeNull();
  return match?.[1] ?? '';
}

function filesUnder(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const abs = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...filesUnder(abs));
    else if (entry.isFile()) out.push(abs);
  }
  return out;
}

function countOf(hay: Buffer, needle: Buffer): number {
  let n = 0;
  let from = 0;
  while (from <= hay.length - needle.length) {
    const at = hay.indexOf(needle, from);
    if (at < 0) break;
    n += 1;
    from = at + needle.length;
  }
  return n;
}

describe('yoga-layout WASM provenance', () => {
  it('1: WHEN node_modules/yoga-layout/dist/binaries/yoga-wasm-base64-esm.js is read and its base64 WASM decoded THEN its sha256 equals the `WASM sha256:` line of docs/reference/yoga-wasm-provenance.md, and the decoded bytes start with `\\0asm`', () => {
    const text = readFileSync(wasmJs, 'utf8');
    const decoded = Buffer.from(base64Run(text), 'base64');
    expect(decoded.subarray(0, 4).toString('latin1')).toBe('\0asm');
    expect(createHash('sha256').update(decoded).digest('hex')).toBe(wasmShaFromDoc(readFileSync(docPath, 'utf8')));
  });

  it('2: WHEN docs/reference/yoga-wasm-provenance.md is read THEN it contains `042f5013152eb81c1552dec945b88f7b95ca350f`, `emsdk 3.1.28`, `yoga-layout@3.2.1`, the npm integrity of yoga-layout@3.2.1 and an image reference containing `@sha256:`', () => {
    const doc = readFileSync(docPath, 'utf8');
    expect(doc).toContain('042f5013152eb81c1552dec945b88f7b95ca350f');
    expect(doc).toContain('emsdk 3.1.28');
    expect(doc).toContain('yoga-layout@3.2.1');
    expect(doc).toContain(integrity);
    expect(doc).toContain('@sha256:');
  });

  it('3: WHEN package-lock.json is read THEN the node_modules/yoga-layout entry has version `3.2.1`, a resolved URL ending `yoga-layout-3.2.1.tgz` and the integrity of yoga-layout@3.2.1', () => {
    const lock = JSON.parse(readFileSync(lockPath, 'utf8')) as { packages: Record<string, { version?: string; resolved?: string; integrity?: string }> };
    const entry = lock.packages['node_modules/yoga-layout'];
    expect(entry?.version).toBe('3.2.1');
    expect(entry?.resolved?.endsWith('yoga-layout-3.2.1.tgz')).toBe(true);
    expect(entry?.integrity).toBe(integrity);
  });

  it('4: WHEN plugin-dist is built fresh into a temp outdir with buildPluginDist THEN across every file of that outdir the node_modules base64 string occurs exactly once, no other base64 run starting AGFzbQ occurs and no raw \\0asm bytes occur', async () => {
    const shipped = base64Run(readFileSync(wasmJs, 'utf8'));
    const out = mkdtempSync(join(tmpdir(), 'yoga-wasm-provenance-'));
    try {
      await buildPluginDist(out);
      const needle = Buffer.from(shipped, 'utf8');
      const magic = Buffer.from('\0asm', 'latin1');
      let exact = 0;
      const other: string[] = [];
      const raw: string[] = [];
      for (const file of filesUnder(out)) {
        const buf = readFileSync(file);
        exact += countOf(buf, needle);
        const runs = buf.toString('latin1').match(/AGFzbQ[A-Za-z0-9+/=]*/g) ?? [];
        for (const run of runs) {
          if (run !== shipped) other.push(run);
        }
        if (buf.includes(magic)) raw.push(file);
      }
      expect(exact).toBe(1);
      expect(other).toEqual([]);
      expect(raw).toEqual([]);
    } finally {
      rmSync(out, { recursive: true, force: true });
    }
  }, 120000);
});
