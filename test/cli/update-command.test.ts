/**
 * #616: `snote --update` prints the install kind and the one command that updates it, and runs nothing: no update
 * check, no fetch, no spawn, no file written. The text is fixed per kind (src/core/update-advice.ts UPDATE_HOW); no path
 * and no remote text reaches it. The `--help` text loads on demand (src/cli/usage.ts), which pays the start bytes.
 */
import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';

import { main } from '../../src/cli/main';
import { USAGE } from '../../src/cli/usage';
import { VERSION } from '../../src/cli/version';
import { HOMEPAGE, type InstallKind } from '../../src/core/install-kind';
import { updateAdvice } from '../../src/core/update-advice';
import { buildSplitDist, chunkGraph, type ChunkGraph } from '../helpers/bundle-size';

const PLUGIN_CMD = 'omarchy plugin update io.github.donnishcomau.snote-simplenote';
const EXPECTED: Record<InstallKind, string> = {
  plugin: `installed as the Omarchy bar plugin.\nTo update, run: ${PLUGIN_CMD}`,
  homebrew: 'installed with Homebrew.\nTo update, run: brew upgrade snote',
  binary: 'installed with the snote installer.\nTo update, start snote and press U when it shows an update.',
  direct: 'installed with the snote installer.\nTo update, start snote and press U when it shows an update.',
  package: 'installed as a system package.\nTo update, update your system with omarchy-update or pacman.',
  dev: 'running from a git checkout.\nTo update, update the checkout and build it again.',
  unknown: 'installed in a way snote cannot tell.\nTo update, use the way you installed it; see https://github.com/donnishcomau/snote',
};
const PLUGIN_TOO = `The Omarchy bar plugin is installed too. To update it, run: ${PLUGIN_CMD}`;
const HELP_LINE = '  --update         Show how to update this snote and exit';

const tmps: string[] = [];
const mk = (): string => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'snote-616-'));
  tmps.push(d);
  return fs.realpathSync(d);
};
const saved = { argv1: process.argv[1], xdg: process.env.XDG_DATA_HOME, check: process.env.SNOTE_UPDATE_CHECK };
afterEach(() => {
  process.argv[1] = saved.argv1;
  if (saved.xdg === undefined) delete process.env.XDG_DATA_HOME;
  else process.env.XDG_DATA_HOME = saved.xdg;
  if (saved.check === undefined) delete process.env.SNOTE_UPDATE_CHECK;
  else process.env.SNOTE_UPDATE_CHECK = saved.check;
  for (const d of tmps.splice(0)) fs.rmSync(d, { recursive: true, force: true });
});
const walk = (d: string): string[] => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? [path.join(d, e.name), ...walk(path.join(d, e.name))] : [path.join(d, e.name)]));
const run = async (argv: string[]): Promise<{ code: number; logged: string[] }> => {
  const logged: string[] = [];
  const code = await main(argv, { log: (t) => logged.push(t) });
  return { code, logged };
};
/** A plugin install in a fresh data home: `<data>/omarchy-snote-plugin/app/cli.js` is the running entry. */
const pluginInstall = (): { data: string; tree: string[] } => {
  const data = mk();
  const app = path.join(data, 'omarchy-snote-plugin', 'app');
  fs.mkdirSync(app, { recursive: true });
  fs.writeFileSync(path.join(app, 'cli.js'), '');
  process.argv[1] = path.join(app, 'cli.js');
  process.env.XDG_DATA_HOME = data;
  return { data, tree: walk(data) };
};

describe('#616 snote --update', () => {
  it('1: WHEN updateAdvice is asked for each of the six kinds without the plugin build THEN it is `snote <version>, ` and that kind\'s two fixed lines: plugin and homebrew name their one command, direct the U key, package omarchy-update or pacman, dev the checkout, unknown the homepage', () => {
    for (const kind of Object.keys(EXPECTED) as InstallKind[]) {
      expect(updateAdvice(kind, false, '9.8.7', HOMEPAGE)).toBe(`snote 9.8.7, ${EXPECTED[kind]}`);
    }
  });

  it('2: WHEN the Omarchy plugin build is present too THEN every kind but plugin adds the one line naming the plugin update command, and plugin itself adds nothing', () => {
    for (const kind of Object.keys(EXPECTED) as InstallKind[]) {
      const want = kind === 'plugin' ? `snote 1.0.0, ${EXPECTED[kind]}` : `snote 1.0.0, ${EXPECTED[kind]}\n${PLUGIN_TOO}`;
      expect(updateAdvice(kind, true, '1.0.0', HOMEPAGE)).toBe(want);
    }
  });

  it('3: WHEN main([\'--update\']) runs as a plugin install THEN it resolves 0, logs exactly the plugin advice for VERSION, and the data home holds the same entries after as before (nothing written); with SNOTE_UPDATE_CHECK=off the result is the same', async () => {
    for (const check of [undefined, 'off']) {
      if (check === undefined) delete process.env.SNOTE_UPDATE_CHECK;
      else process.env.SNOTE_UPDATE_CHECK = check;
      const { data, tree } = pluginInstall();
      const r = await run(['--update']);
      expect(r).toEqual({ code: 0, logged: [`snote ${VERSION}, ${EXPECTED.plugin}`] });
      expect(walk(data)).toEqual(tree);
    }
  });

  it('4: WHEN the running entry\'s folder name holds ESC ] 52 and BEL (hostile path) THEN main([\'--update\']) resolves 0 with the unknown advice only: no ESC or BEL byte and no part of the path in the output', async () => {
    const root = mk();
    const bad = path.join(root, 'x\u001b]52;c;aGk=\u0007y');
    fs.mkdirSync(bad);
    fs.writeFileSync(path.join(bad, 'cli.js'), '');
    process.argv[1] = path.join(bad, 'cli.js');
    process.env.XDG_DATA_HOME = mk();
    const r = await run(['--update']);
    expect(r).toEqual({ code: 0, logged: [`snote ${VERSION}, ${EXPECTED.unknown}`] });
    const out = r.logged.join('\n');
    expect(out).not.toMatch(/[\u0000-\u0009\u000b-\u001f\u007f-\u009f]/);
    expect(out).not.toContain('aGk=');
    for (const kind of Object.keys(EXPECTED) as InstallKind[]) expect(updateAdvice(kind, true, VERSION, HOMEPAGE)).toMatch(/^[ -~\n]+$/);
  });

  it('5: WHEN main([\'--help\']) and main([\'--nope\']) run THEN --help resolves 0 and logs USAGE, whose `--update` line appears exactly once; the bad option resolves 2 and logs the error then USAGE', async () => {
    expect(USAGE.split('\n').filter((l) => l.includes('--update'))).toEqual([HELP_LINE]);
    expect(await run(['--help'])).toEqual({ code: 0, logged: [USAGE] });
    const bad = await run(['--nope']);
    expect(bad.code).toBe(2);
    expect(bad.logged).toHaveLength(2);
    expect(bad.logged[0]).toMatch(/^error: /);
    expect(bad.logged[1]).toBe(USAGE);
  });

  it('6: WHEN src/core/update-advice.ts and src/cli/usage.ts are read THEN neither names a privilege or fetch command (sudo, pkexec, curl, wget, git clone/fetch/pull, systemctl), so the marketplace scanner sees no new capability; and the plugin command is the one the in-app notice names', () => {
    const forbidden = /\b(?:sudo|pkexec|curl|wget|systemctl)\b|\bgit\s+(?:clone|fetch|pull)\b/i;
    for (const f of ['src/core/update-advice.ts', 'src/cli/usage.ts']) {
      expect(fs.readFileSync(path.join(process.cwd(), f), 'utf8')).not.toMatch(forbidden);
    }
    expect(fs.readFileSync(path.join(process.cwd(), 'src/tui/notice.ts'), 'utf8')).toContain(`'update available: ${PLUGIN_CMD}\\n'`);
  });
});

describe('#616 the advice and the help text load on demand', () => {
  let dist = '';
  let graph: ChunkGraph;
  beforeAll(async () => {
    dist = await buildSplitDist();
    graph = chunkGraph(dist);
  }, 60000);
  afterAll(() => {
    fs.rmSync(dist, { recursive: true, force: true });
  });

  it('7: WHEN the split plugin-dist is built THEN no start-set file defines `updateAdvice`, no snote-main start-set file holds the `--update` help line (cli.js embeds USAGE for #1465 fast --help exit), and exactly one lazy chunk does each', () => {
    const startEntries = [...graph.start.keys()].map((rel) => ({ rel, text: fs.readFileSync(path.join(dist, rel), 'utf8') }));
    const lazyText = fs.readdirSync(path.join(dist, 'chunks')).filter((f) => !graph.start.has(path.join('chunks', f))).map((f) => fs.readFileSync(path.join(dist, 'chunks', f), 'utf8'));
    const defines = (t: string): boolean => /function updateAdvice\d*\(/.test(t);
    const help = (t: string): boolean => t.includes('Show how to update this snote and exit');
    expect(startEntries.filter((e) => defines(e.text))).toHaveLength(0);
    expect(startEntries.filter((e) => e.rel !== 'cli.js' && help(e.text))).toHaveLength(0);
    expect(lazyText.filter(defines)).toHaveLength(1);
    expect(lazyText.filter(help)).toHaveLength(1);
  });
});
