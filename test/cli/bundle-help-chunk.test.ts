/**
 * #819 (first slice): Help (src/tui/Help.tsx and the help-layout, help-list, help-fit and help-sections modules only it
 * uses) is its own chunk. App loads it with `import()` after its first frame, so the start set does not carry it.
 * Help takes Ink from App (src/tui/ink-host.ts), so the one-file bundle does not wrap Ink for lazy start-up.
 * The screen side (Help shows at once on `?`, and a `?` before the chunk has loaded) is test/tui/help-chunk-load.test.tsx.
 */
import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { bundle } from '../../scripts/build.mjs';
import { buildSplitDist, chunkGraph, type ChunkGraph } from '../helpers/bundle-size';

const HELP_FUNCTIONS = ['Help', 'helpColumns', 'layoutHelp', 'helpListLines', 'maxFitColumns'];
const HELP_MODULES = ['help-layout', 'help-list', 'help-fit', 'help-sections'];
const defines = (text: string, name: string): boolean => new RegExp(`function ${name}\\d*\\(`).test(text);
let dist = '';
let one = '';
let graph: ChunkGraph;

function srcFiles(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) => (d.isDirectory() ? srcFiles(path.join(dir, d.name)) : /\.tsx?$/.test(d.name) ? [path.join(dir, d.name)] : []));
}

beforeAll(async () => {
  dist = await buildSplitDist();
  graph = chunkGraph(dist);
  one = fs.mkdtempSync(path.join(os.tmpdir(), 'help-one-'));
  await bundle({ entry: 'src/cli/index.ts', outfile: path.join(one, 'cli.js') });
}, 60000);

afterAll(() => {
  fs.rmSync(dist, { recursive: true, force: true });
  fs.rmSync(one, { recursive: true, force: true });
});

describe('#819: Help is not in the start set', () => {
  it('1: WHEN the split plugin-dist is built THEN no start-set file defines `Help`, `helpColumns`, `layoutHelp`, `helpListLines` or `maxFitColumns`, and each is defined in `1` chunk outside the start set', () => {
    expect(graph.start.has('snote-main.js')).toBe(true);
    const startText = [...graph.start.keys()].map((rel) => fs.readFileSync(path.join(dist, rel), 'utf8'));
    const lazyText = fs.readdirSync(path.join(dist, 'chunks')).filter((f) => !graph.start.has(path.join('chunks', f))).map((f) => fs.readFileSync(path.join(dist, 'chunks', f), 'utf8'));
    for (const name of HELP_FUNCTIONS) {
      expect(startText.filter((t) => defines(t, name)).length, `${name} in the start set`).toBe(0);
      expect(lazyText.filter((t) => defines(t, name)).length, `${name} in a lazy chunk`).toBe(1);
    }
  });

  it('2: WHEN src is scanned THEN no file imports `Help` statically (also an import after another on the same line), `src/tui/App.tsx` loads it with `import(\'./Help\')`, and outside those four modules only `src/tui/Help.tsx` imports help-layout, help-list, help-fit or help-sections', () => {
    const root = path.join(process.cwd(), 'src');
    const files = srcFiles(root);
    const staticHelp = files.filter((f) => /(?:^|;)\s*import\s+(?!type\b)[^;]*?from\s+['"](?:\.\/|\.\.\/tui\/)Help['"]/m.test(fs.readFileSync(f, 'utf8')));
    expect(staticHelp.map((f) => path.relative(root, f))).toEqual([]);
    expect(fs.readFileSync(path.join(root, 'tui', 'App.tsx'), 'utf8')).toMatch(/import\(\s*'\.\/Help'\s*\)/);
    const re = new RegExp(`(?:^|;)\\s*import\\s+(?!type\\b)[^;]*?from\\s+['"][./]+(?:core/)?(?:${HELP_MODULES.join('|')})['"]`, 'm');
    const own = new RegExp(`core/(?:${HELP_MODULES.join('|')})\\.ts$`);
    expect(files.filter((f) => !own.test(f) && re.test(fs.readFileSync(f, 'utf8'))).map((f) => path.relative(root, f))).toEqual(['tui/Help.tsx']);
  });

  it('3: WHEN the one-file bundle (scripts/build.mjs) is built THEN Ink is not wrapped for lazy start-up (no `var init_ink = __esm`, `init_Box` or `init_Text`), src/tui/Help.tsx imports nothing from `ink` but types, and src/tui/App.tsx calls `setInk({ Box, Text, useInput, useIsScreenReaderEnabled })`', () => {
    const text = fs.readFileSync(path.join(one, 'cli.js'), 'utf8');
    expect(text).toMatch(/var init_Help\d* = __esm/);
    for (const name of ['ink', 'Box', 'Text']) expect(new RegExp(`var init_${name}\\d* = __esm`).test(text), `init_${name}`).toBe(false);
    const help = fs.readFileSync(path.join(process.cwd(), 'src', 'tui', 'Help.tsx'), 'utf8');
    expect(/(?:^|;)\s*import\s+(?!type\b)[^;]*?from\s+['"]ink['"]/m.test(help)).toBe(false);
    expect(fs.readFileSync(path.join(process.cwd(), 'src', 'tui', 'App.tsx'), 'utf8')).toContain('setInk({ Box, Text, useInput, useIsScreenReaderEnabled });');
  });

});
