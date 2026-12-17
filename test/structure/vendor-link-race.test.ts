/**
 * #1126: scripts/vendor.sh checks its destinations for links before the clone (#412), and the clone is a long
 * network step. A link planted after that check must be refused at the write, never written through: put() enters the
 * destination's folder with cd -P and refuses unless PWD is that folder (a link above it), makes the file by one
 * exclusive open in that folder, renames it into place (perl's rename, the rename call, which replaces a link at the name
 * and does not follow it) right after the name is checked again, and checks the name is a plain file after the rename; mkdirs() makes
 * each folder one part at a time inside a folder it has entered and checked the same way, so a link at any folder part is
 * refused before anything is made through it. A stub git (no network) plants the link during `git clone`; tests 4, 6, 7,
 * 8, 9 and 10 plant it later still, from a stand-in `cat`, `mv`, `perl`, `chmod`, `mktemp` or `mkdir` on PATH. Tests 10
 * and 12 plant links to real folders whose names end in a newline (a `$(pwd -P)` capture would drop it), test 11 sets
 * CDPATH, and test 12 swaps the checkout folder itself.
 *
 * Each test makes one vendor.sh run, on a copy of the real script with one line added right before `ROOT=` that sets the
 * FILES and STUBS lists to SHORT (a subset of the real lists as bash reads them, checked in shortScript), so a run takes a
 * few dozen forks and stays well inside the 3 s test timeout under load. The full 33-file copy run is
 * vendor-upstream-hash test 5's.
 */
import { spawnSync } from 'node:child_process';
import { chmodSync, existsSync, lstatSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';

// physical path (macOS tmpdir is behind a link): the mkdir stand-in compares it with pwd -P
const work = realpathSync(mkdtempSync(join(tmpdir(), 'snote-vendor-link-')));
afterAll(() => rmSync(work, { recursive: true, force: true }));

// a path in single quotes for sh (a ' inside it is closed, escaped and reopened)
const q = (s: string): string => `'${s.replace(/'/g, `'\\''`)}'`;

const SCRIPT = readFileSync('scripts/vendor.sh', 'utf8');
// the cut lists: types.ts and search/ for tests 1 and 2, and two files under state/ (state/data and
// state/simperium/functions) for the folder links of tests 8 and 10
const SHORT = {
  FILES: ['lib/types.ts', 'lib/search/index.ts', 'lib/state/data/reducer.ts', 'lib/state/simperium/functions/bucket-queue.ts'],
  STUBS: ['lib/state/index.ts'],
};
const PIN = /^UPSTREAM_COMMIT=([0-9a-f]{40})/m.exec(SCRIPT)?.[1] ?? '';
// the real FILES and STUBS lists as bash reads them: the script's head up to the `ROOT=` line holds only assignments, so
// bash runs it and prints both lists (a commented-out entry or a `)` in a comment is bash's to read, not a regex's)
function realLists(): { FILES: string[]; STUBS: string[] } {
  const at = SCRIPT.search(/^ROOT=/m);
  if (at < 0 || SCRIPT.match(/^ROOT=/gm)?.length !== 1) throw new Error('vendor.sh: no single ROOT= line');
  const r = spawnSync('bash', ['-c', `${SCRIPT.slice(0, at)}\nprintf '%s\\n' "\${FILES[@]}" -- "\${STUBS[@]}"`], { encoding: 'utf8', timeout: 2000 });
  const [files = '', stubs = ''] = r.stdout.split('--\n');
  return { FILES: files.split('\n').filter(Boolean), STUBS: stubs.split('\n').filter(Boolean) };
}
// the real vendor.sh with one line added before `ROOT=` that sets FILES and STUBS to SHORT; every other byte is the script
// under test. Throws if SHORT names a path the real list (as bash reads it) lacks, so the copy never drifts from it.
function shortScript(): string {
  const real = realLists();
  for (const name of ['FILES', 'STUBS'] as const) {
    const missing = SHORT[name].filter((f) => !real[name].includes(f));
    if (real[name].length === 0 || missing.length > 0) throw new Error(`vendor.sh ${name} list is empty, or SHORT names ${missing.join(' ')} not in it`);
  }
  return SCRIPT.replace(/^ROOT=/m, `FILES=(${SHORT.FILES.join(' ')}); STUBS=(${SHORT.STUBS.join(' ')})\nROOT=`);
}
const put = (file: string, text: string): void => {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, text);
};
const real = (tool: string): string => spawnSync('sh', ['-c', `command -v ${tool}`], { encoding: 'utf8' }).stdout.trim();
const REAL = { cat: real('cat'), mv: real('mv'), chmod: real('chmod'), mktemp: real('mktemp'), mkdir: real('mkdir'), perl: real('perl') };
const TOOLS = ['cat', 'mv', 'chmod', 'mktemp', 'mkdir', 'perl'] as const;

// when the link is planted: clone = by the stub git's clone; cat = by a stand-in cat given the pin's source file (put has
// made its temp file and not yet checked the name); mv, perl or chmod = a stand-in that replaces the temp file of plant.at
// (an argument named <name>.*) with the link, then runs the real tool; rename = a stand-in mv AND perl that, given that
// temp file, replace plant.at itself (the destination, after put's check of it) with the link, then run the real tool;
// mktemp = a stand-in that, given the --diff run's <work>/diff.* template, replaces the empty folder plant.at with a link
// to an outside folder; mkdir = a stand-in that, asked by mkdirs to make the last part of plant.at, puts the link there
// instead (a link swapped in right after the part is made, before mkdirs enters it); root = the stub git's clone moves the
// whole checkout to the outside path and leaves a link to it at the checkout's own path. outside: where the outside file or
// folder is (default <t>/outside.txt or <t>/outside-dir)
type Plant = {
  at: string;
  to: 'file' | 'dir';
  when: 'clone' | 'cat' | 'mv' | 'perl' | 'chmod' | 'rename' | 'mktemp' | 'mkdir' | 'root';
  outside?: (t: string) => string;
};
// a fresh short copy of vendor.sh in <work>/<name>, an upstream fixture holding every SHORT path, a stub git whose
// `clone` copies the fixture, and stand-in cat, mv, chmod, mktemp, mkdir and perl that plant only when plant.when names them
function rig(name: string, plant: Plant): { t: string; outside: string; env: NodeJS.ProcessEnv } {
  const t = join(work, name);
  put(join(t, 'scripts', 'vendor.sh'), shortScript());
  for (const f of [...SHORT.FILES, ...SHORT.STUBS]) {
    put(join(t, 'up', f), `upstream ${f}\n`);
    put(join(t, 'objects', PIN, f), `upstream ${f}\n`);
  }
  const outside = plant.outside?.(t) ?? join(t, plant.to === 'dir' ? 'outside-dir' : 'outside.txt');
  if (plant.when === 'root') {
    // made by the clone's move
  } else if (plant.to === 'dir') mkdirSync(outside, { recursive: true });
  else writeFileSync(outside, 'maintainer file\n', { mode: 0o600 });
  const at = join(t, plant.at);
  const link = `ln -s ${q(outside)} ${q(at)}`;
  const clone = { clone: `'${REAL.mkdir}' -p ${q(dirname(at))}; ${link}`, root: `'${REAL.mv}' ${q(t)} ${q(outside)} && ln -s ${q(outside)} ${q(t)}` };
  const bin = join(t, 'bin');
  put(join(bin, 'git'), [
    '#!/bin/sh',
    `if [ "$1" = clone ]; then for a; do last=$a; done; cp -R ${q(join(t, 'up'))} "$last"; ${plant.when === 'clone' || plant.when === 'root' ? clone[plant.when] : ':'}; exit 0; fi`,
    'if [ "$3" = cat-file ]; then rev=${5%%:*}; p=${5#*:}',
    `  f=${q(join(t, 'objects'))}/$rev/$p; [ -f "$f" ] || exit 128; cat "$f"; exit 0; fi`,
    'exit 0',
    '',
  ].join('\n'));
  const base = plant.at.split('/').pop() ?? '';
  const temp = `for a; do case "$a" in ${q(base)}.*|*/${q(base)}.*) rm -f -- "$a"; ln -s ${q(outside)} "$a";; esac; done`;
  const rename = `for a; do case "$a" in ${q(base)}.*) [ -L ${q(base)} ] || { rm -f -- ${q(base)}; ln -s ${q(outside)} ${q(base)}; };; esac; done`;
  const hook = {
    cat: `case "$2" in */pin.*) [ -L ${q(at)} ] || ${link};; esac`,
    mv: temp,
    perl: temp,
    chmod: temp,
    mktemp: `case "$1" in */diff.*) rmdir ${q(at)} && ${link};; esac`,
    mkdir: `if [ "$1" = -- ] && [ "$2" = ${q(base)} ] && [ "$(pwd -P)" = ${q(dirname(at))} ]; then ln -s ${q(outside)} ${q(base)}; exit 0; fi`,
  };
  for (const tool of TOOLS) {
    const h = plant.when === tool ? hook[tool] : plant.when === 'rename' && (tool === 'mv' || tool === 'perl') ? rename : ':';
    put(join(bin, tool), `#!/bin/sh\n${h}\nexec ${q(REAL[tool])} "$@"\n`);
    chmodSync(join(bin, tool), 0o755);
  }
  chmodSync(join(bin, 'git'), 0o755);
  return { t, outside, env: { ...process.env, PATH: `${bin}:${process.env.PATH}` } };
}
// one run per test; the spawn cap sits under the 3 s test timeout, so a hung run fails on its status (null), not on time
const run = (t: string, env: NodeJS.ProcessEnv, ...args: string[]) =>
  spawnSync('bash', [join(t, 'scripts', 'vendor.sh'), ...args], { encoding: 'utf8', timeout: 2000, env });
// the same, run from inside <t> by the relative path scripts/vendor.sh (as the script's own usage lines do)
const runHere = (t: string, env: NodeJS.ProcessEnv) =>
  spawnSync('bash', ['scripts/vendor.sh'], { encoding: 'utf8', timeout: 2000, env, cwd: t });
// what is left of the outside target, and any temp file (<name>.XXXXXX) left next to the planted path
const after = (r: ReturnType<typeof run>, outside: string, t: string, at: string) => ({
  status: r.status,
  refused: /is a symlink; nothing written/.test(r.stderr),
  outside: lstatSync(outside).isDirectory() ? readdirSync(outside) : readFileSync(outside, 'utf8'),
  outsideMode: lstatSync(outside).isDirectory() ? 'folder' : statSync(outside).mode & 0o777,
  temps: readdirSync(dirname(join(t, at))).filter((n) => n.startsWith(`${at.split('/').pop()}.`)),
});
const UNUSED: Plant = { at: 'unused', to: 'file', when: 'clone' };

describe('#1126: vendor.sh refuses a link planted after its early check', () => {
  it.each(['vendor/simplenote/UPSTREAM_COMMIT', 'vendor/simplenote/UPSTREAM_SHA256.json', 'vendor/simplenote/types.ts'])(
    '1: WHEN a link to an outside file is planted during the clone at %s (UPSTREAM_COMMIT, UPSTREAM_SHA256.json or the FILES path types.ts) THEN the copy run exits 1, says the path is a symlink and nothing written, the outside file is unchanged and no temp file is left',
    (at) => {
      const { t, outside, env } = rig(`v1-${at.split('/').pop()}`, { at, to: 'file', when: 'clone' });
      expect(after(run(t, env), outside, t, at)).toEqual({ status: 1, refused: true, outside: 'maintainer file\n', outsideMode: 0o600, temps: [] });
    },
  );

  it('2: WHEN the folder vendor/simplenote/search is made a link to an outside folder during the clone THEN the copy run exits 1, says it is a symlink and nothing written, and the outside folder stays empty', () => {
    const at = 'vendor/simplenote/search';
    const { t, outside, env } = rig('v2', { at, to: 'dir', when: 'clone' });
    expect(after(run(t, env), outside, t, at)).toEqual({ status: 1, refused: true, outside: [], outsideMode: 'folder', temps: [] });
  });

  it('3: WHEN a link to an outside file is planted at dist/upstream.diff during the clone of a --diff run THEN it exits 1, says it is a symlink and nothing written, and the outside file is unchanged', () => {
    const at = 'dist/upstream.diff';
    const { t, outside, env } = rig('v3', { at, to: 'file', when: 'clone' });
    expect(after(run(t, env, '--diff'), outside, t, at)).toEqual({ status: 1, refused: true, outside: 'maintainer file\n', outsideMode: 0o600, temps: [] });
  });

  it('4: WHEN the link at vendor/simplenote/UPSTREAM_COMMIT is planted after put has entered the folder and made its temp file (from a stand-in cat), before the rename THEN the copy run exits 1, the outside file is unchanged, UPSTREAM_COMMIT is still that link and no temp file is left', () => {
    const at = 'vendor/simplenote/UPSTREAM_COMMIT';
    const { t, outside, env } = rig('v4', { at, to: 'file', when: 'cat' });
    const r = run(t, env);
    expect({ ...after(r, outside, t, at), link: lstatSync(join(t, at)).isSymbolicLink() }).toEqual({
      status: 1,
      refused: true,
      outside: 'maintainer file\n',
      outsideMode: 0o600,
      temps: [],
      link: true,
    });
  });

  it('5: WHEN nothing is planted THEN the copy run exits 0, writes UPSTREAM_COMMIT as the pinned commit, every FILES path holds its upstream text, and vendor/simplenote holds exactly the FILES paths, UPSTREAM_COMMIT and UPSTREAM_SHA256.json (no temp file is left)', () => {
    const { t, env } = rig('v5', UNUSED);
    const r = run(t, env);
    const v = join(t, 'vendor', 'simplenote');
    const all = (dir: string, pre = ''): string[] =>
      readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? all(join(dir, e.name), `${pre}${e.name}/`) : [`${pre}${e.name}`]));
    expect({
      status: r.status,
      pin: readFileSync(join(v, 'UPSTREAM_COMMIT'), 'utf8'),
      notUpstream: SHORT.FILES.filter((f) => readFileSync(join(v, f.slice(4)), 'utf8') !== `upstream ${f}\n`),
      files: all(v).sort(),
    }).toEqual({
      status: 0,
      pin: `${PIN}\n`,
      notUpstream: [],
      files: [...SHORT.FILES.map((f) => f.slice(4)), 'UPSTREAM_COMMIT', 'UPSTREAM_SHA256.json'].sort(),
    });
  });

  it.each([
    { when: 'perl' as const, status: 1, notPlain: true, plain: false, pin: '' },
    { when: 'chmod' as const, status: 0, notPlain: false, plain: true, pin: `${PIN}\n` },
    { when: 'mv' as const, status: 0, notPlain: false, plain: true, pin: `${PIN}\n` },
  ])(
    "6: WHEN a stand-in $when replaces put's temp file of vendor/simplenote/UPSTREAM_COMMIT with a link to an outside 0600 file just before the rename THEN (perl, the rename) the copy run exits 1, says UPSTREAM_COMMIT is not a plain file after the rename, the outside file keeps its bytes and mode 0600 and no temp file is left; (chmod, mv) put never calls them (one exclusive open, no chmod; the rename is perl's): exit 0, UPSTREAM_COMMIT is a plain file holding the pin and the outside file keeps its bytes and mode 0600",
    (want) => {
      const at = 'vendor/simplenote/UPSTREAM_COMMIT';
      const { t, outside, env } = rig(`v6-${want.when}`, { at, to: 'file', when: want.when });
      const r = run(t, env);
      const { status, outside: kept, outsideMode, temps } = after(r, outside, t, at);
      const plain = !lstatSync(join(t, at)).isSymbolicLink();
      expect({ when: want.when, status, notPlain: /not a plain file after the rename/.test(r.stderr), kept, outsideMode, temps, plain, pin: plain ? readFileSync(join(t, at), 'utf8') : '' }).toEqual({
        ...want,
        kept: 'maintainer file\n',
        outsideMode: 0o600,
        temps: [],
      });
    },
  );

  it('7: WHEN a stand-in mktemp makes the folder dist a link to an outside folder after the early checks, during a --diff run THEN it exits 1, says a folder is a symlink and nothing written, and the outside folder stays empty', () => {
    const at = 'dist';
    const { t, outside, env } = rig('v7', { at, to: 'dir', when: 'mktemp' });
    const r = run(t, env, '--diff');
    expect({ status: r.status, refused: /a folder in .*dist is a symlink; nothing written/.test(r.stderr), outside: readdirSync(outside) }).toEqual({
      status: 1,
      refused: true,
      outside: [],
    });
  });

  it.each([
    { at: 'vendor/simplenote/state', when: 'clone' as const },
    { at: 'vendor/simplenote/state/simperium', when: 'clone' as const },
    { at: 'vendor/simplenote/state/simperium', when: 'mkdir' as const },
  ])(
    '8: WHEN the folder part $at is a link to an outside folder, planted by the $when (clone: after the early checks; mkdir: right after mkdirs makes that part, before it enters it) THEN the copy run exits 1, says a folder in it is a symlink and nothing written, and nothing is made in the outside folder (it stays empty)',
    ({ at, when }) => {
      const { t, outside, env } = rig(`v8-${when}-${at.split('/').pop()}`, { at, to: 'dir', when });
      const r = run(t, env);
      expect({ status: r.status, refused: /a folder in .*state\/.* is a symlink; nothing written/.test(r.stderr), outside: readdirSync(outside) }).toEqual({
        status: 1,
        refused: true,
        outside: [],
      });
    },
  );

  it("9: WHEN the rename tool (a stand-in mv and perl) replaces vendor/simplenote/UPSTREAM_COMMIT itself with a link to an outside folder, after put's check of the name and just before the rename THEN the rename replaces the link and does not follow it: the outside folder stays empty, UPSTREAM_COMMIT is a plain file holding the pin, no temp file is left and the copy run exits 0", () => {
    const at = 'vendor/simplenote/UPSTREAM_COMMIT';
    const { t, outside, env } = rig('v9', { at, to: 'dir', when: 'rename' });
    const r = run(t, env);
    const plain = !lstatSync(join(t, at)).isSymbolicLink();
    expect({ status: r.status, outside: readdirSync(outside), plain, pin: plain ? readFileSync(join(t, at), 'utf8') : '', temps: after(r, outside, t, at).temps }).toEqual({
      status: 0,
      outside: [],
      plain: true,
      pin: `${PIN}\n`,
      temps: [],
    });
  });

  it.each([
    { at: 'vendor/simplenote/state', when: 'clone' as const, args: [] as string[] },
    { at: 'dist', when: 'mktemp' as const, args: ['--diff'] },
  ])(
    '10: WHEN the folder $at is made a link to a real folder whose name is the same plus a newline (planted by the $when) THEN the run exits 1, says a folder is a symlink and nothing written, and nothing is made or written in that folder (the compare reads PWD; a $(pwd -P) capture drops the newline)',
    ({ at, when, args }) => {
      const { t, outside, env } = rig(`v10-${when}`, { at, to: 'dir', when, outside: (t) => join(t, `${at}\n`) });
      const r = run(t, env, ...args);
      expect({ status: r.status, refused: /a folder in .* is a symlink; nothing written/.test(r.stderr), outside: readdirSync(outside) }).toEqual({
        status: 1,
        refused: true,
        outside: [],
      });
    },
  );

  it.each([
    { how: 'absolute', decoy: ['vendor'] },
    { how: 'relative', decoy: ['scripts', 'vendor'] },
  ])(
    '11: WHEN CDPATH names a decoy folder holding $decoy and the script is run by its $how path THEN CDPATH plays no role: the copy run exits 0, writes UPSTREAM_COMMIT in the checkout, prints no decoy path, and the decoy folders stay empty',
    ({ how, decoy }) => {
      const { t, env } = rig(`v11-${how}`, UNUSED);
      const d = join(t, 'decoy');
      for (const f of decoy) mkdirSync(join(d, f), { recursive: true });
      const e = { ...env, CDPATH: d };
      const r = how === 'relative' ? runHere(t, e) : run(t, e);
      expect({
        status: r.status,
        decoyPrinted: r.stdout.includes(d),
        pin: existsSync(join(t, 'vendor', 'simplenote', 'UPSTREAM_COMMIT')),
        decoy: decoy.map((f) => readdirSync(join(d, f))),
      }).toEqual({ status: 0, decoyPrinted: false, pin: true, decoy: decoy.map(() => []) });
    },
  );

  it.each([
    { name: 'v12-moved', sibling: '-moved' },
    { name: 'v12-newline', sibling: '\n' },
  ])(
    '12: WHEN the clone moves the whole checkout to <checkout>$sibling and leaves a link to it at the checkout path (ROOT is no longer the folder it names) THEN mkdirs refuses on entering ROOT: the run exits 1, says a folder is a symlink and nothing written, and no vendor folder is made in the moved checkout',
    ({ name, sibling }) => {
      const { outside, env } = rig(name, { at: '.', to: 'dir', when: 'root', outside: (t) => `${t}${sibling}` });
      const r = run(join(work, name), env);
      expect({ status: r.status, refused: /a folder in .* is a symlink; nothing written/.test(r.stderr), vendor: existsSync(join(outside, 'vendor')) }).toEqual({
        status: 1,
        refused: true,
        vendor: false,
      });
    },
  );

  it('12: WHEN the checkout folder name ends in a newline and a folder of the same name without it exists beside it THEN ROOT is the checkout (PWD read after cd -P, not a $( ) capture of pwd -P): the copy run exits 0, writes in the checkout and leaves the other folder empty', () => {
    const decoy = join(work, 'v12-root');
    mkdirSync(decoy);
    const { t, env } = rig('v12-root\n', UNUSED);
    const r = run(t, env);
    expect({ status: r.status, pin: existsSync(join(t, 'vendor', 'simplenote', 'UPSTREAM_COMMIT')), decoy: readdirSync(decoy) }).toEqual({
      status: 0,
      pin: true,
      decoy: [],
    });
  });

  it("12: WHEN mkdirs (the real script's function) is given a folder not of the form ROOT/<path> (a relative path) THEN it exits 1, says the folder is outside ROOT and nothing written, and makes nothing", () => {
    const fn = /^mkdirs\(\) \{\n[\s\S]*?\n\}\n/m.exec(SCRIPT)?.[0] ?? 'echo "no mkdirs() in vendor.sh" >&2; exit 3';
    const root = join(work, 'v12-fn');
    mkdirSync(root);
    writeFileSync(join(work, 'v12-mkdirs-fn.sh'), fn);
    // source a sibling file by relative path; ROOT from pwd; relative `$1` — no tmpdir path in bash argv (#1055)
    const r = spawnSync('bash', ['-c', '. ../v12-mkdirs-fn.sh; ROOT=$(pwd); mkdirs "$1"', 'bash', 'made'], { encoding: 'utf8', timeout: 2000, cwd: root });
    expect({ status: r.status, outside: /made is outside .*; nothing written/.test(r.stderr), made: readdirSync(root) }).toEqual({ status: 1, outside: true, made: [] });
  });

  it('13: WHEN TMPDIR is a relative path THEN the run refuses before making anything: exit 1, says TMPDIR must be an absolute path and nothing written, and that folder stays empty', () => {
    const { t, env } = rig('v13', UNUSED);
    mkdirSync(join(t, 'rel'));
    const r = runHere(t, { ...env, TMPDIR: 'rel' });
    expect({ status: r.status, said: /TMPDIR must be an absolute path; nothing written/.test(r.stderr), rel: readdirSync(join(t, 'rel')), vendor: existsSync(join(t, 'vendor')) }).toEqual({
      status: 1,
      said: true,
      rel: [],
      vendor: false,
    });
  });
});
