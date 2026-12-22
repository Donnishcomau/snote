import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';
import { fileURLToPath } from 'node:url';

import { buildPluginDist } from '../../scripts/build-plugin-dist.mjs';

/**
 * chunk-keys slice 2 and #767: the bundle size caps live in one data file
 * (scripts/bundle-caps.json; raise provenance in scripts/bundle-caps.md), shared
 * by every test that checks the bundle's size.
 */
export const BUNDLE_CAPS_PATH = path.join(path.dirname(fileURLToPath(import.meta.url)), '../../scripts/bundle-caps.json');

export interface BundleCaps {
  BUNDLE_CAP: number;
  STARTUP_CAP: number;
  LAZY_CAP: number;
  MIN_MARGIN: number;
}

export function loadBundleCaps(filePath = BUNDLE_CAPS_PATH): BundleCaps {
  const raw = JSON.parse(fs.readFileSync(filePath, 'utf8')) as Partial<BundleCaps>;
  for (const key of ['BUNDLE_CAP', 'STARTUP_CAP', 'LAZY_CAP', 'MIN_MARGIN'] as const) {
    const value = raw[key];
    if (typeof value !== 'number' || !Number.isInteger(value) || value <= 0) {
      throw new Error(`bundle-caps.json: ${key} must be a positive integer`);
    }
  }
  return {
    BUNDLE_CAP: raw.BUNDLE_CAP!,
    STARTUP_CAP: raw.STARTUP_CAP!,
    LAZY_CAP: raw.LAZY_CAP!,
    MIN_MARGIN: raw.MIN_MARGIN!,
  };
}

const CAPS = loadBundleCaps();

/** (c) single-file bundle total cap in bytes (source of truth: scripts/bundle-caps.json). */
export const BUNDLE_CAP = CAPS.BUNDLE_CAP;

/** (a) bytes of the plugin-dist start set: cli.js, snote-main.js and everything they import statically. */
export const STARTUP_CAP = CAPS.STARTUP_CAP;

/** (b) bytes of the updater's own dynamic-import chunks (and what only they pull in). */
export const LAZY_CAP = CAPS.LAZY_CAP;

/** Minimum headroom in bytes before a cap margin warning is raised (#767). */
export const MIN_MARGIN = CAPS.MIN_MARGIN;

export interface CapMarginResult {
  margin: number;
  belowMin: boolean;
  warning: string | null;
}

/** Check remaining headroom against MIN_MARGIN (#767). */
export function checkCapMargin(name: string, cap: number, measured: number, minMargin = MIN_MARGIN): CapMarginResult {
  const margin = cap - measured;
  const belowMin = margin < minMargin;
  const warning = belowMin ? `WARN: ${name} margin ${margin} B is below MIN_MARGIN (${minMargin} B)` : null;
  return { margin, belowMin, warning };
}

/**
 * The bundle's size in bytes as a normal checkout builds it. esbuild names each
 * module by its path relative to the working directory, in a `// <path>` line and
 * in a `  "<path>"(exports` wrapper key; with a symlinked `node_modules` (a lane
 * worktree) that path climbs out (`../../`) to the link's target and is longer.
 * Each such path is cut back to start at `node_modules/` before counting, which
 * gives the normal checkout's bundle byte for byte (checked at 8755a49).
 */
export function bundleSize(text: string): number {
  return Buffer.byteLength(text.replace(/^(\/\/ |  ")(?:\.\.\/)+[^\n"]*?node_modules\//gm, '$1node_modules/'), 'utf8');
}

/**
 * The split plugin-dist (scripts/build-plugin-dist.mjs, esbuild `splitting: true`) as
 * one graph: `start` is cli.js, snote-main.js and every file reachable from them
 * through STATIC `import ... from` / `export ... from` (a dynamic `import()` is not an
 * edge); `lazy` is the updater's own dynamic chunks (UPDATER_ENTRIES) plus whatever
 * only they pull in. Sizes go through bundleSize, so a symlinked node_modules counts
 * as a normal checkout.
 */
// 0.2.11 lazy set (2026-11-03): update-helper-start and update-fetch-verify left src/core, so the lazy set measured 0 and
// bundle-split test 2 checked nothing. The update check is the modules src/cli/main.tsx loads with `await import()` (four in 0.2.11; #68 adds release-check-cli).
// #30 L5a1: main.tsx's other `await import()`, update-handoff, is not the update check and not in this set: it loads once, at quit after a
// confirmed y and the save, so its chunk counts toward BUNDLE_CAP (the single-file total) only; test/core/update-handoff.test.ts test 6 keeps it lazy.
export const UPDATER_MODULES = ['update-check', 'update-run', 'update-watch', 'install-kind', 'release-verify', 'allowed-signers', 'release-check-cli'];

/** The update check's modules loaded by a dynamic `import()` from the app (the roots of the lazy set, so LAZY_CAP bounds each); the rest are pulled in by them. */
export const UPDATER_ENTRIES = ['update-check', 'update-run', 'update-watch', 'install-kind', 'release-check-cli'];

export interface ChunkGraph {
  start: Map<string, number>;
  lazy: Map<string, number>;
  startBytes: number;
  lazyBytes: number;
}

export function chunkGraph(dir: string): ChunkGraph {
  const staticEdges = (rel: string): string[] => {
    const text = fs.readFileSync(path.join(dir, rel), 'utf8');
    const re = /(?:^|[;\n}])\s*(?:import|export)\s*(?:[^'";(]*?\sfrom\s*)?["'](\.[^"']+)["']/g;
    const out: string[] = [];
    for (let m = re.exec(text); m; m = re.exec(text)) out.push(path.relative(dir, path.resolve(path.dirname(path.join(dir, rel)), m[1])));
    return out;
  };
  const walk = (roots: string[], skip: Map<string, number>): Map<string, number> => {
    const seen = new Map<string, number>();
    const todo = [...roots];
    for (let rel = todo.pop(); rel !== undefined; rel = todo.pop()) {
      if (seen.has(rel) || skip.has(rel)) continue;
      seen.set(rel, bundleSize(fs.readFileSync(path.join(dir, rel), 'utf8')));
      todo.push(...staticEdges(rel));
    }
    return seen;
  };
  const start = walk(['cli.js', 'snote-main.js'], new Map());
  const roots = fs.readdirSync(path.join(dir, 'chunks')).filter((f) => UPDATER_ENTRIES.some((m) => f.startsWith(`${m}-`))).map((f) => path.join('chunks', f));
  const lazy = walk(roots, start);
  const sum = (m: Map<string, number>): number => [...m.values()].reduce((a, b) => a + b, 0);
  return { start, lazy, startBytes: sum(start), lazyBytes: sum(lazy) };
}

/** Build the split plugin-dist into a fresh temp dir exactly as the release does; the caller removes it. */
export async function buildSplitDist(): Promise<string> {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'snote-split-'));
  await buildPluginDist(dir);
  return dir;
}
