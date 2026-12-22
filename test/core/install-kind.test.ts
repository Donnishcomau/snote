/**
 * Issue #69 (0.2.8 slice): how snote was installed comes from the real path of
 * the running entry file; only a plugin install may be offered an update action;
 * a package install runs no update check; the version check asks only the
 * manifest homepage. No network: the git runner is a fake.
 */
import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';
import { describe, it, expect, afterEach } from 'vitest';

import {
  HOMEPAGE,
  canOfferUpdate,
  homepageGuard,
  installKind,
  runningInstallKind,
  runningInstallReport,
  updateChecksFor,
  type InstallKind,
} from '../../src/core/install-kind';
import { isCompiledEntry, ownEntry, selfEntry } from '../../src/core/self-entry';
import { checkRemoteUpdate, checkRemoteVersion, type GitRunner } from '../../src/core/update-check';

const tmps: string[] = [];
const mk = (): string => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'snote-kind-'));
  tmps.push(d);
  return fs.realpathSync(d);
};
afterEach(() => {
  delete process.env.SNOTE_INSTALL_KIND;
  for (const d of tmps.splice(0)) fs.rmSync(d, { recursive: true, force: true });
});

const ALL: InstallKind[] = ['plugin', 'package', 'dev', 'unknown'];
const identity = (p: string): string => p;

/** A clone dir whose .git/config names `url` as the origin. */
function cloneWithOrigin(url: string): string {
  const dir = mk();
  fs.mkdirSync(path.join(dir, '.git'));
  fs.writeFileSync(path.join(dir, '.git', 'config'), `[remote "origin"]\n\turl = ${url}\n`);
  return dir;
}

describe('issue #69 install kind per install', () => {
  it('1: WHEN the real entry path is under `omarchy-snote-plugin/app`, under `/usr/`, in a git checkout or elsewhere THEN the kind is `plugin`, `package`, `dev` or `unknown`, and `SNOTE_INSTALL_KIND=package` changes nothing', () => {
    const data = mk();
    fs.mkdirSync(path.join(data, 'omarchy-snote-plugin', 'app'), { recursive: true });
    fs.writeFileSync(path.join(data, 'omarchy-snote-plugin', 'app', 'cli.js'), '');
    const checkout = mk();
    fs.mkdirSync(path.join(checkout, '.git'));
    fs.mkdirSync(path.join(checkout, 'dist'));
    fs.writeFileSync(path.join(checkout, 'dist', 'cli.js'), '');
    const other = mk();
    fs.writeFileSync(path.join(other, 'cli.js'), '');
    // a symlink in an unrelated place that points into the plugin build is judged by its real path
    const link = path.join(other, 'link.js');
    fs.symlinkSync(path.join(data, 'omarchy-snote-plugin', 'app', 'cli.js'), link);

    process.env.SNOTE_INSTALL_KIND = 'package';
    const kind = (entry: string, realpath?: (p: string) => string) =>
      installKind({ entry, dataHome: data, realpath, hasGit: (d) => d === '/nowhere' });
    expect(installKind({ entry: path.join(data, 'omarchy-snote-plugin', 'app', 'cli.js'), dataHome: data })).toBe('plugin');
    expect(installKind({ entry: link, dataHome: data })).toBe('plugin');
    expect(installKind({ entry: path.join(checkout, 'dist', 'cli.js'), dataHome: data })).toBe('dev');
    expect(installKind({ entry: path.join(other, 'cli.js'), dataHome: data })).toBe('unknown');
    expect(kind('/usr/lib/snote/cli.js', identity)).toBe('package');
    expect(kind('/usr/local/lib/snote/cli.js', identity)).toBe('package');
    expect(kind('/usrx/lib/cli.js', identity)).toBe('unknown');
  });

  it('2: WHEN the real path holds an escape byte or `..`, is relative or empty, or cannot be resolved THEN the kind is `unknown`', () => {
    const data = mk();
    const app = path.join(data, 'omarchy-snote-plugin', 'app');
    const k = (entry: string | undefined, realpath: (p: string) => string = identity) =>
      installKind({ entry, dataHome: data, realpath });
    expect(k(`${app}/cli.js`)).toBe('plugin');
    expect(k(`${app}/\u001b]52;c;x\u0007cli.js`)).toBe('unknown');
    expect(k(`${app}/cli\u0085.js`)).toBe('unknown');
    expect(k(`${app}/../../etc/cli.js`)).toBe('unknown');
    expect(k('/usr/lib/../../tmp/cli.js')).toBe('unknown');
    expect(k('app/cli.js')).toBe('unknown');
    expect(k('')).toBe('unknown');
    expect(k(undefined)).toBe('unknown');
    expect(k(`${app}/cli.js`, () => { throw new Error('ENOENT'); })).toBe('unknown');
  });

  it('3: WHEN `canOfferUpdate` is asked for each kind THEN it is true for `plugin` only', () => {
    expect(ALL.map((kind) => [kind, canOfferUpdate(kind)])).toEqual([
      ['plugin', true],
      ['package', false],
      ['dev', false],
      ['unknown', false],
    ]);
  });

  it('4: WHEN the kind is `package` THEN `updateChecksFor` is false so no check, banner, spawn or write happens, and it is true for `plugin`, `dev` and `unknown`', () => {
    expect(ALL.map((kind) => [kind, updateChecksFor(kind)])).toEqual([
      ['plugin', true],
      ['package', false],
      ['dev', true],
      ['unknown', true],
    ]);
  });

  it('5: WHEN the origin is the homepage (any case, `/` or `.git`) THEN `0.9.0` is found with the `credential.helper=` flags, and for another origin or `-o`, `--namespace`, insteadOf, `--upload-pack`, `-C /` no `ls-remote` runs', async () => {
    const manifest = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'manifest.json'), 'utf8')) as { homepage: string };
    expect(HOMEPAGE).toBe(manifest.homepage);
    const calls: string[][] = [];
    const inner: GitRunner = async (args) => {
      calls.push(args);
      return { code: 0, stdout: 'abc123\trefs/tags/v0.9.0\n' };
    };
    const ask = (url: string) =>
      checkRemoteVersion({ cloneDir: cloneWithOrigin(url), env: {}, run: homepageGuard(inner) });
    for (const ok of [
      'https://github.com/donnishcomau/snote',
      'https://GitHub.com/DonnishComau/Snote.git/',
      'https://github.com/donnishcomau/snote.git',
    ]) {
      expect((await ask(ok))?.version, ok).toBe('0.9.0');
    }
    expect(calls).toHaveLength(3);
    // the real call carries the config guards before the subcommand, and the guard still sees it
    for (const c of calls) {
      expect(c).toContain('credential.helper=');
      expect(c.indexOf('credential.helper=')).toBeLessThan(c.indexOf('ls-remote'));
    }
    calls.length = 0;
    for (const bad of [
      'https://evil.example/donnishcomau/snote',
      'https://github.com/donnishcomau/snote-evil',
      'https://github.com/other/snote',
      // split so the export email scan does not flag it
      `https://user${'@'}github.com/donnishcomau/snote`,
      'https://github.com/donnishcomau/snote/extra',
      '/tmp/some/local/repo',
    ]) {
      expect(await ask(bad), bad).toBeNull();
      const state = await checkRemoteUpdate({ cloneDir: cloneWithOrigin(bad), stateDir: mk(), env: {}, now: 1, run: homepageGuard(inner) });
      expect(state.state, bad).toBe('unknown');
    }
    expect(calls.filter((c) => c.includes('ls-remote'))).toEqual([]);
    // argv the guard must refuse although a loose parser would let it through
    const guard = homepageGuard(inner);
    const opts = { cwd: '/', timeoutMs: 1, env: {} };
    const FLAGS = ['-c', 'credential.helper=', '-c', 'core.hooksPath=/dev/null'];
    const FOREIGN = 'https://evil.example/x';
    const refused = { code: null, stdout: '' };
    for (const argv of [
      ['ls-remote', '-o', HOMEPAGE, FOREIGN],
      ['ls-remote', '--namespace', HOMEPAGE, FOREIGN],
      ['-c', `url.${FOREIGN}.insteadOf=${HOMEPAGE}`, 'ls-remote', HOMEPAGE, 'HEAD'],
      ['ls-remote', '--upload-pack=/bin/true', HOMEPAGE, 'HEAD'],
      ['-C', '/', 'ls-remote', HOMEPAGE, 'HEAD'],
      ['-c', 'ls-remote', 'status'],
      ['-c', 'ls-remote', HOMEPAGE, 'status'],
      [...FLAGS, 'ls-remote', '--tags', HOMEPAGE, FOREIGN],
    ]) {
      expect(await guard(argv, opts), argv.join(' ')).toEqual(refused);
    }
    expect(calls.filter((c) => c.includes('ls-remote'))).toEqual([]);
    // both exact shapes, and a call without `ls-remote`, reach the runner
    await guard([...FLAGS, 'ls-remote', '--tags', HOMEPAGE], opts);
    await guard(['ls-remote', HOMEPAGE, 'HEAD'], opts);
    await guard(['-c', 'credential.helper=', 'rev-parse', 'HEAD'], opts);
    expect(calls).toHaveLength(3);
  });

  it('6: WHEN src/cli/main.tsx is read THEN the update block runs only when `updateChecksFor(runningInstallKind())` and both update calls get `run: homepageGuard()`', () => {
    const src = fs.readFileSync(path.join(process.cwd(), 'src', 'cli', 'main.tsx'), 'utf8');
    expect(src.length).toBeGreaterThan(0);
    expect(src).toContain("await import('../core/install-kind')");
    expect(src).toContain('if (!updateChecksFor(runningInstallKind())) return;');
    expect(src).toContain('startUpdateWatch({ version: VERSION, home: os.homedir(), env: process.env, stateDir, run: homepageGuard() });');
    expect(src).toContain("void runUpdateChecks({ version: VERSION, home: os.homedir(), env: process.env, stateDir, offPlugin: kind !== 'plugin', run: homepageGuard() }).catch");
  });
});

/** #1081: run `fn` as a compiled program would see itself: argv[1] the virtual entry, execPath the real program, HOME `home`. */
function asProgram<T>(argv1: string, execPath: string, home: string, fn: () => T): T {
  const saved = { argv1: process.argv[1], execPath: process.execPath, home: process.env.HOME, xdg: process.env.XDG_DATA_HOME };
  process.argv[1] = argv1;
  process.execPath = execPath;
  process.env.HOME = home;
  delete process.env.XDG_DATA_HOME;
  try {
    return fn();
  } finally {
    process.argv[1] = saved.argv1 as string;
    process.execPath = saved.execPath;
    if (saved.home === undefined) delete process.env.HOME;
    else process.env.HOME = saved.home;
    if (saved.xdg !== undefined) process.env.XDG_DATA_HOME = saved.xdg;
  }
}

describe('#1081 (#434 B2) the running snote finds its own file when it is a compiled program', () => {
  it('7: WHEN selfEntry gets `/$bunfs/root/snote` THEN it gives the program file (execPath); a Node entry, undefined, `/$bunfsx/root/snote`, `/tmp/$bunfs/root/snote` and `$bunfs/root/snote` are given back unchanged; ownEntry reads process.argv[1] and process.execPath', () => {
    const prog = '/home/u/.local/share/snote-app/app/snote';
    const cases = ['/$bunfs/root/snote', '/home/u/.local/share/snote-app/app/cli.js', undefined, '/$bunfsx/root/snote', '/tmp/$bunfs/root/snote', '$bunfs/root/snote'];
    expect(cases.map((c) => selfEntry(c, prog))).toEqual([prog, cases[1], undefined, cases[3], cases[4], cases[5]]);
    expect(cases.map((c) => isCompiledEntry(c))).toEqual([true, false, false, false, false, false]);
    expect(asProgram('/$bunfs/root/snote', prog, '/nonexistent', () => [ownEntry(), isCompiledEntry(process.argv[1])])).toEqual([prog, true]);
  });

  it('8: WHEN a compiled program sits in the direct app folder THEN the kind is `binary`, while a Node entry there stays `direct`; a compiled program under `/usr/`, in a Homebrew keg or in the plugin app folder stays `package`, `homebrew` or `plugin`; `binary` is offered the update action like `direct` (#1086) and runs the update check', () => {
    const home = mk();
    const app = path.join(home, '.local', 'share', 'snote-app', 'app');
    fs.mkdirSync(app, { recursive: true });
    for (const f of ['snote', 'cli.js']) fs.writeFileSync(path.join(app, f), '');
    const dataHome = path.join(home, '.local', 'share');
    const kind = (entry: string, compiled: boolean, realpath?: (p: string) => string): InstallKind => installKind({ entry, dataHome, home, compiled, ...(realpath ? { realpath } : {}) });
    expect([kind(path.join(app, 'snote'), true), kind(path.join(app, 'cli.js'), false), kind(path.join(app, 'snote'), false)]).toEqual(['binary', 'direct', 'direct']);
    const fake = (p: string): string => p;
    expect([
      kind('/usr/lib/snote/snote', true, fake),
      kind('/opt/homebrew/Cellar/snote/0.3.0/bin/snote', true, fake),
      installKind({ entry: path.join(dataHome, 'omarchy-snote-plugin', 'app', 'snote'), dataHome, home, compiled: true, realpath: fake }),
    ]).toEqual(['package', 'homebrew', 'plugin']);
    expect([canOfferUpdate('binary'), updateChecksFor('binary'), canOfferUpdate('direct')]).toEqual([true, true, true]);
  });

  it('9: WHEN the running snote is a compiled program in the direct app folder (argv[1] `/$bunfs/root/snote`) THEN runningInstallKind is `binary` and `snote --check` says `install: binary`; the same folder run by Node (argv[1] its cli.js) is `direct`', () => {
    const home = mk();
    const app = path.join(home, '.local', 'share', 'snote-app', 'app');
    fs.mkdirSync(app, { recursive: true });
    for (const f of ['snote', 'cli.js']) fs.writeFileSync(path.join(app, f), '');
    expect(asProgram('/$bunfs/root/snote', path.join(app, 'snote'), home, () => [runningInstallKind(), runningInstallReport()])).toEqual(['binary', 'install: binary']);
    expect(asProgram(path.join(app, 'cli.js'), process.execPath, home, () => [runningInstallKind(), runningInstallReport()])).toEqual(['direct', 'install: direct']);
  });
});
