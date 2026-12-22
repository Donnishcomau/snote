/**
 * #5: the omarchy-pkgs recipe (packaging/omarchy-pkgs/PKGBUILD) installs the signed release files and nothing else.
 * #1088 (#434 B9): it installs the linux-x64 program from PROGRAMS.SHA256SUMS (#1084's five-line form), needs no Node, keeps
 * the program unstripped, and starts it through a launcher that removes every BUN_* variable.
 * prepare() checks PROGRAMS.SHA256SUMS.sig with the release keys written in the recipe, then line 1, the line count and line 3
 * of that list, then the tarball entries, and only then unpacks; package() installs only what prepare() unpacked.
 * The real prepare() and package() run in bash with makepkg's `error` stubbed and errexit off (stricter than makepkg, which
 * runs them with errexit), on a fixture release made here and signed with throwaway keys that replace the recipe's key lines.
 * No network: the sources are local files. Every red case exits non-zero and installs nothing.
 */
import { spawnSync } from 'node:child_process';
import { lstatSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

import { installKind, updateChecksFor } from '../../src/core/install-kind';

const ROOT = resolve(__dirname, '../..');
const RECIPE_PATH = join(ROOT, 'packaging/omarchy-pkgs/PKGBUILD');
const RECIPE = readFileSync(RECIPE_PATH, 'utf8');
const V = /^pkgver=(\S+)$/m.exec(RECIPE)?.[1] ?? '';
const TGZ = `snote-${V}-linux-x64.tar.xz`;
const LIST = `snote-${V}-PROGRAMS.SHA256SUMS`;
// The recipe's pkgver (test 1): FIRST_PACKAGED until package.json reaches it, then package.json's version. FIRST_PACKAGED is the first
// release whose tarball holds snote.desktop and the icons package() installs (v0.2.13's signed set verifies but has none).
const FIRST_PACKAGED = '0.3.0';
const PKG_VERSION = (JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8')) as { version: string }).version;
const atLeast = (a: string, b: string): boolean => {
  const x = a.split('.').map(Number), y = b.split('.').map(Number);
  for (let i = 0; i < Math.max(x.length, y.length); i++) if ((x[i] ?? 0) !== (y[i] ?? 0)) return (x[i] ?? 0) > (y[i] ?? 0);
  return true;
};
const KEY_LINE = /^snote-release namespaces="snote-release" /;
const COMMIT = 'c'.repeat(40);
// The program tarball's entries (#1080 D3): `snote` plus the plugin-dist files that are not JavaScript. The stand-in program
// prints its arguments and the BUN_* and KEEP_ME variables it was given, so test 16 can see what the launcher passed on.
const PAYLOAD: Record<string, string> = {
  snote: '#!/bin/bash\nprintf "arg=%s\\n" "$@"\nenv | grep -E "^(BUN_|KEEP_ME=)" | sort\n',
  VERSION: `${V}\n`,
  allowed_signers: 'snote-release keys\n',
  LICENSE: 'GPL-2.0\n',
  NOTICE: 'notice\n',
  'THIRD-PARTY-NOTICES': 'third party\n',
  'update-helper': '#!/bin/sh\n',
  'snote.desktop': '[Desktop Entry]\n',
  'snote.svg': '<svg/>\n',
  'snote-256.png': 'png\n',
};
const LAUNCHER = '#!/bin/bash\nfor v in $(compgen -e); do [[ $v == BUN_* ]] && unset "$v"; done\nexec /usr/lib/snote/snote "$@"\n';
const INSTALLED = [
  'usr/bin/snote',
  'usr/lib/snote/LICENSE',
  'usr/lib/snote/NOTICE',
  'usr/lib/snote/THIRD-PARTY-NOTICES',
  'usr/lib/snote/VERSION',
  'usr/lib/snote/allowed_signers',
  'usr/lib/snote/snote',
  'usr/lib/snote/snote-256.png',
  'usr/lib/snote/snote.desktop',
  'usr/lib/snote/snote.svg',
  'usr/share/applications/snote.desktop',
  'usr/share/icons/hicolor/256x256/apps/snote.png',
  'usr/share/icons/hicolor/scalable/apps/snote.svg',
  'usr/share/licenses/snote/LICENSE',
];

let base = '';
let n = 0;
const keys: Record<'a' | 'b' | 'c', { file: string; pub: string }> = { a: { file: '', pub: '' }, b: { file: '', pub: '' }, c: { file: '', pub: '' } };
const ENV = () => ({ PATH: process.env.PATH ?? '/usr/bin:/bin', HOME: base, LC_ALL: 'C' });

type ShCmd = 'bash' | 'ssh-keygen' | 'tar' | 'sha256sum' | 'ln';

function sh(cmd: ShCmd, args: string[], cwd: string) {
  const opts = { cwd, encoding: 'utf8' as const, env: ENV() };
  if (cmd === 'bash') return spawnSync('bash', args, opts);
  if (cmd === 'ssh-keygen') return spawnSync('ssh-keygen', args, opts);
  if (cmd === 'tar') return spawnSync('tar', args, opts);
  if (cmd === 'sha256sum') return spawnSync('sha256sum', args, opts);
  return spawnSync('ln', args, opts);
}

function ok(cmd: ShCmd, args: string[], cwd: string): string {
  const r = sh(cmd, args, cwd);
  if (r.status !== 0) throw new Error(`${cmd} ${args.join(' ')} failed: ${r.stderr}`);
  return r.stdout;
}

beforeAll(() => {
  base = mkdtempSync(join(tmpdir(), 'snote-pkgs-'));
  for (const k of ['a', 'b', 'c'] as const) {
    const file = join(base, `key-${k}`);
    ok('ssh-keygen', ['-q', '-t', 'ed25519', '-N', '', '-C', `throwaway-${k}`, '-f', file], base);
    keys[k] = { file, pub: readFileSync(`${file}.pub`, 'utf8').trim() };
  }
});

afterAll(() => {
  if (base) rmSync(base, { recursive: true, force: true });
});

const line = (k: 'a' | 'b' | 'c', principal = 'snote-release') => `${principal} namespaces="snote-release" ${keys[k].pub}`;

/** The recipe text with its key lines replaced by `block` (in place of the first one), and any extra text swaps. */
function recipeWith(block: string[], swaps: Array<[string, string]> = []): string {
  const lines = RECIPE.split('\n');
  const at = lines.findIndex((l) => KEY_LINE.test(l));
  if (at < 0) throw new Error('the recipe has no key line');
  const kept = lines.filter((l) => !KEY_LINE.test(l));
  kept.splice(at, 0, ...block);
  let text = kept.join('\n');
  for (const [from, to] of swaps) {
    if (!text.includes(from)) throw new Error(`swap text not in the recipe: ${from}`);
    text = text.split(from).join(to);
  }
  return text;
}

type Set = { dir: string; src: string; pkg: string };

/** #1084 D2: the five-line PROGRAMS.SHA256SUMS, the linux-x64 tarball on line 3. */
const programs = (hash: string, v = V) =>
  `snote-programs ${v} ${COMMIT}\n${'d'.repeat(64)}  snote-${v}-darwin-arm64.tar.xz\n${hash}  snote-${v}-linux-x64.tar.xz\n${'e'.repeat(64)}  snote-install\n${'f'.repeat(64)}  PROGRAMS.PROVENANCE\n`;

/** A fresh case folder with a release set in src/ named as makepkg names the downloads. */
function release(o: {
  payload?: Record<string, string>;
  tar?: (payloadDir: string, out: string, dir: string) => void;
  list?: (hash: string) => string;
  signer?: 'a' | 'b' | 'c';
  namespace?: string;
} = {}): Set {
  const dir = join(base, `case-${++n}`);
  const src = join(dir, 'src');
  const pkg = join(dir, 'pkg');
  const payload = join(dir, 'payload');
  mkdirSync(src, { recursive: true });
  mkdirSync(pkg);
  for (const [name, text] of Object.entries(o.payload ?? PAYLOAD)) {
    mkdirSync(join(payload, name, '..'), { recursive: true });
    writeFileSync(join(payload, name), text);
  }
  const tgz = join(src, TGZ);
  if (o.tar) o.tar(payload, tgz, dir);
  else ok('tar', ['--owner=0', '--group=0', '-cJf', tgz, '-C', payload, ...Object.keys(o.payload ?? PAYLOAD).sort()], dir);
  const hash = ok('sha256sum', [tgz], dir).split(' ')[0] as string;
  const text = o.list ? o.list(hash) : programs(hash);
  writeFileSync(join(dir, 'PROGRAMS.SHA256SUMS'), text);
  ok('ssh-keygen', ['-Y', 'sign', '-f', keys[o.signer ?? 'a'].file, '-n', o.namespace ?? 'snote-release', 'PROGRAMS.SHA256SUMS'], dir);
  writeFileSync(join(src, LIST), text);
  writeFileSync(join(src, `${LIST}.sig`), readFileSync(join(dir, 'PROGRAMS.SHA256SUMS.sig')));
  return { dir, src, pkg };
}

/** Runs the named recipe functions in order, as makepkg would, with the recipe text given. */
function runRecipe(s: Set, text: string, fns: string[] = ['prepare', 'package']) {
  const file = join(s.dir, 'PKGBUILD');
  writeFileSync(file, text);
  const script = 'error() { printf "ERROR: %s\\n" "$*" >&2; }; source "$1" || exit 99; srcdir=$2; pkgdir=$3; shift 3; for f in "$@"; do "$f" || exit $?; done';
  return spawnSync('bash', ['-c', script, 'recipe', file, s.src, s.pkg, ...fns], { cwd: s.dir, encoding: 'utf8', env: ENV() });
}

const GOOD_KEYS = () => [line('a'), line('b')];

function tree(dir: string): string[] {
  const out: string[] = [];
  const walk = (rel: string) => {
    for (const e of readdirSync(join(dir, rel)).sort()) {
      const r = rel ? `${rel}/${e}` : e;
      const st = lstatSync(join(dir, r));
      if (st.isDirectory() && !st.isSymbolicLink()) walk(r);
      else out.push(r);
    }
  };
  walk('');
  return out.sort();
}

/** A red case: non-zero exit, the given text on stderr, nothing installed and nothing unpacked. */
function expectRefused(s: Set, r: ReturnType<typeof runRecipe>, says: string) {
  expect(r.status).not.toBe(0);
  expect(r.stderr).toContain(says);
  expect(tree(s.pkg)).toEqual([]);
  expect(readdirSync(s.src).includes('snote')).toBe(false);
}

function sourced(expr: string): string {
  // relative recipe path; cwd ROOT so this still runs if vitest's cwd is not the repo (#1055)
  return ok('bash', ['-c', `source "$1" && ${expr}`, 'recipe', 'packaging/omarchy-pkgs/PKGBUILD'], ROOT).trim();
}

describe('packaging/omarchy-pkgs/PKGBUILD (#5)', () => {
  it('1: WHEN the recipe is sourced THEN it is x86_64 only, downloads exactly the linux-x64 program tarball, PROGRAMS.SHA256SUMS and its .sig from the v$pkgver release, leaves the tarball unextracted, depends on no Node, never strips, needs openssh to build, defines only prepare and package, and has no install script, no PGP keys and no network or service command; its pkgver is package.json\'s version, or 0.3.0 while package.json is older', () => {
    expect(V).toMatch(/^[0-9]+(\.[0-9]+)+$/);
    expect(V).toBe(atLeast(PKG_VERSION, FIRST_PACKAGED) ? PKG_VERSION : FIRST_PACKAGED);
    const rel = `https://github.com/Donnishcomau/snote/releases/download/v${V}`;
    expect(sourced('printf "%s\\n" "${source[@]}"').split('\n')).toEqual([
      `${TGZ}::${rel}/${TGZ}`,
      `${LIST}::${rel}/PROGRAMS.SHA256SUMS`,
      `${LIST}.sig::${rel}/PROGRAMS.SHA256SUMS.sig`,
    ]);
    expect(sourced('printf "%s\\n" "${noextract[@]}"')).toBe(TGZ);
    expect(sourced('printf "%s\\n" "${arch[@]}"')).toBe('x86_64');
    expect(sourced('printf "%s\\n" "${options[@]}"').split('\n')).toEqual(['!strip', '!debug']);
    expect(sourced('printf "%s\\n" "${makedepends[@]}"')).toBe('openssh');
    expect(sourced('printf "%s\\n" "${depends[@]}"')).toBe('hicolor-icon-theme');
    expect(sourced('printf "%s\\n" "${#sha256sums[@]}"')).toBe('3');
    expect(sourced('declare -F | cut -d" " -f3').split('\n')).toEqual(['package', 'prepare']);
    expect(sourced('echo "${install-unset} ${validpgpkeys-unset} ${backup-unset}"')).toBe('unset unset unset');
    expect(RECIPE).not.toMatch(/\b(npm|node|nodejs|curl|wget|git|systemctl|sudo|setcap)\b|\.install\b|\.service\b|\.timer\b|check-novalidate|find-principals|ASSETS\.SHA256SUMS/);
  });

  it('2: WHEN the recipe key lines are read THEN there are 2, each an sk-ssh-ed25519 line for snote-release, and they equal the key lines of packaging/release/allowed_signers in order', () => {
    const ours = RECIPE.split('\n').filter((l) => KEY_LINE.test(l));
    const signers = readFileSync(join(ROOT, 'packaging/release/allowed_signers'), 'utf8').split('\n').filter((l) => l.trim() && !l.startsWith('#'));
    expect(ours.length).toBe(2);
    for (const l of ours) expect(l).toMatch(/^snote-release namespaces="snote-release" sk-ssh-ed25519@openssh\.com [A-Za-z0-9+/]+=* \S+$/);
    expect(ours).toEqual(signers);
  });

  it('3: WHEN packaging/omarchy-pkgs/.omarchy/package.json is read THEN it is a local recipe watching the Donnishcomau/snote release tags, with no auto_merge', () => {
    expect(JSON.parse(readFileSync(join(ROOT, 'packaging/omarchy-pkgs/.omarchy/package.json'), 'utf8'))).toEqual({
      source: 'local',
      upstream: { watch: { github: 'Donnishcomau/snote', pattern: 'v(?P<version>[0-9]+(?:\\.[0-9]+)*)' } },
    });
  });

  it('4 (GREEN): WHEN a set signed by a recipe key is built THEN it exits 0 and installs exactly the tarball files but update-helper under /usr/lib/snote, the /usr/bin/snote launcher, the entry, both icons and the licence, snote and the launcher 0755, every other file 0644, folders 0755, the launcher is exactly the text, and the program path is a package install that runs no update check', () => {
    const s = release();
    const r = runRecipe(s, recipeWith(GOOD_KEYS()));
    expect(r.stderr).toBe('');
    expect(r.status).toBe(0);
    expect(tree(s.pkg)).toEqual(INSTALLED);
    for (const f of INSTALLED) {
      const st = lstatSync(join(s.pkg, f));
      expect([f, st.isFile(), st.mode & 0o7777]).toEqual([f, true, f === 'usr/lib/snote/snote' || f === 'usr/bin/snote' ? 0o755 : 0o644]);
    }
    for (const d of ['usr', 'usr/bin', 'usr/lib', 'usr/lib/snote', 'usr/share/applications']) {
      expect([d, lstatSync(join(s.pkg, d)).mode & 0o7777]).toEqual([d, 0o755]);
    }
    expect(readFileSync(join(s.pkg, 'usr/lib/snote/VERSION'), 'utf8')).toBe(`${V}\n`);
    expect(readFileSync(join(s.pkg, 'usr/bin/snote'), 'utf8')).toBe(LAUNCHER);
    const kind = installKind({ entry: '/usr/lib/snote/snote', dataHome: '/home/u/.local/share', home: '/home/u', realpath: (p) => p, hasGit: () => false });
    expect(kind).toBe('package');
    expect(updateChecksFor(kind)).toBe(false);
  });

  it('5 (a): WHEN the tarball is swapped and the signed list kept THEN it is refused before unpacking', () => {
    const s = release();
    ok('tar', ['-cJf', join(s.src, TGZ), '-C', s.dir, 'PROGRAMS.SHA256SUMS'], s.dir);
    expectRefused(s, runRecipe(s, recipeWith(GOOD_KEYS())), `${TGZ} is not the file the signed list names`);
  });

  it('6 (b): WHEN one hex character of line 1 of the signed list is changed and the old signature kept THEN it is refused before unpacking', () => {
    const s = release();
    const f = join(s.src, LIST);
    writeFileSync(f, readFileSync(f, 'utf8').replace(`${V} ${COMMIT}`, `${V} d${COMMIT.slice(1)}`));
    expectRefused(s, runRecipe(s, recipeWith(GOOD_KEYS())), 'does not verify with a snote release key');
  });

  it('7 (c, d, e): WHEN the list is signed by a key not in the recipe, or by a recipe key in namespace git, or by a key listed for another principal THEN each is refused before unpacking', () => {
    const c = release({ signer: 'c' });
    expectRefused(c, runRecipe(c, recipeWith(GOOD_KEYS())), 'does not verify with a snote release key');
    const d = release({ namespace: 'git' });
    expectRefused(d, runRecipe(d, recipeWith(GOOD_KEYS())), 'does not verify with a snote release key');
    const e = release({ signer: 'c' });
    expectRefused(e, runRecipe(e, recipeWith([...GOOD_KEYS(), line('c', 'other-release')])), 'does not verify with a snote release key');
  });

  it('8 (f, g): WHEN the recipe holds no key line, or only 1, or /usr/bin/ssh-keygen is not there THEN each is refused before unpacking', () => {
    const none = release();
    expectRefused(none, runRecipe(none, recipeWith([])), 'fewer than 2 release keys');
    const one = release();
    expectRefused(one, runRecipe(one, recipeWith([line('a')])), 'fewer than 2 release keys');
    const tool = release();
    expectRefused(tool, runRecipe(tool, recipeWith(GOOD_KEYS(), [['/usr/bin/ssh-keygen', join(base, 'absent/ssh-keygen')]])), 'ssh-keygen is missing');
  });

  it('9 (h): WHEN line 1 of a validly signed list names another version, or a whole older signed set stands under this version THEN each is refused before unpacking', () => {
    const other = release({ list: (h) => programs(h).replace(`snote-programs ${V} `, 'snote-programs 0.2.13 ') });
    expectRefused(other, runRecipe(other, recipeWith(GOOD_KEYS())), `is not the list of snote ${V}`);
    const older = release({ list: (h) => programs(h, '0.2.13') });
    expectRefused(older, runRecipe(older, recipeWith(GOOD_KEYS())), `is not the list of snote ${V}`);
    const assets = release({ list: (h) => `snote-assets ${V} ${COMMIT}\n${h}  ${TGZ}\n${'e'.repeat(64)}  snote-install\n` });
    expectRefused(assets, runRecipe(assets, recipeWith(GOOD_KEYS())), `is not the list of snote ${V}`);
  });

  it('10 (i): WHEN the validly signed list has a sixth line (a trailing one, or an Intel Mac tarball line after darwin-arm64: ruling 10, no darwin-x64) or only four, or its tarball lines swapped, or line 3 names the darwin-arm64 tarball, or line 3 holds the right name with an upper-case or short hash THEN each is refused before unpacking', () => {
    const six = release({ list: (h) => `${programs(h)}${'0'.repeat(64)}  ${TGZ}\n` });
    expectRefused(six, runRecipe(six, recipeWith(GOOD_KEYS())), 'PROGRAMS.SHA256SUMS is not 5 lines');
    const intel = release({ list: (h) => programs(h).replace(/(darwin-arm64\.tar\.xz\n)/, `$1${'c'.repeat(64)}  snote-${V}-darwin-x64.tar.xz\n`) });
    expectRefused(intel, runRecipe(intel, recipeWith(GOOD_KEYS())), 'PROGRAMS.SHA256SUMS is not 5 lines');
    const four = release({ list: (h) => programs(h).split('\n').slice(0, 4).join('\n') + '\n' });
    expectRefused(four, runRecipe(four, recipeWith(GOOD_KEYS())), 'PROGRAMS.SHA256SUMS is not 5 lines');
    const swapped = release({ list: (h) => { const l = programs(h).split('\n'); return [l[0], l[2], l[1], l[3], l[4], ''].join('\n'); } });
    expectRefused(swapped, runRecipe(swapped, recipeWith(GOOD_KEYS())), `line 3 of PROGRAMS.SHA256SUMS does not name ${TGZ}`);
    const darwin = release({ list: (h) => programs(h).replace(`${h}  ${TGZ}`, `${h}  snote-${V}-darwin-arm64.tar.xz`) });
    expectRefused(darwin, runRecipe(darwin, recipeWith(GOOD_KEYS())), `line 3 of PROGRAMS.SHA256SUMS does not name ${TGZ}`);
    const upper = release({ list: (h) => programs(h).replace(`${h}  ${TGZ}`, `${h.toUpperCase()}  ${TGZ}`) });
    expectRefused(upper, runRecipe(upper, recipeWith(GOOD_KEYS())), `line 3 of PROGRAMS.SHA256SUMS does not name ${TGZ}`);
    const short = release({ list: (h) => programs(h).replace(`${h}  ${TGZ}`, `${h.slice(1)}  ${TGZ}`) });
    expectRefused(short, runRecipe(short, recipeWith(GOOD_KEYS())), `line 3 of PROGRAMS.SHA256SUMS does not name ${TGZ}`);
  });

  it('11 (j): WHEN the signature file is empty or missing THEN each is refused before unpacking', () => {
    const empty = release();
    writeFileSync(join(empty.src, `${LIST}.sig`), '');
    expectRefused(empty, runRecipe(empty, recipeWith(GOOD_KEYS())), 'PROGRAMS.SHA256SUMS.sig is missing or empty');
    const gone = release();
    rmSync(join(gone.src, `${LIST}.sig`));
    expectRefused(gone, runRecipe(gone, recipeWith(GOOD_KEYS())), 'PROGRAMS.SHA256SUMS.sig is missing or empty');
  });

  it('12 (k): WHEN package() runs without prepare() on the downloaded sources THEN it exits non-zero and installs nothing', () => {
    const s = release();
    expectRefused(s, runRecipe(s, recipeWith(GOOD_KEYS()), ['package']), 'prepare() did not run');
  });

  it('13 (l): WHEN a validly signed tarball holds a symlink, a folder, a ../ path, a path in a folder or a dot name THEN each is refused, nothing is unpacked and nothing is written outside the build folders', () => {
    const link = release({
      tar: (p, out, dir) => {
        ok('ln', ['-s', '/etc/hostname', join(p, 'link')], dir);
        ok('tar', ['-cJf', out, '-C', p, 'snote', 'VERSION', 'link'], dir);
      },
    });
    expectRefused(link, runRecipe(link, recipeWith(GOOD_KEYS())), 'holds an entry that is not a file');
    const folder = release({
      tar: (p, out, dir) => {
        mkdirSync(join(p, 'sub'));
        writeFileSync(join(p, 'sub', 'x'), 'x\n');
        ok('tar', ['-cJf', out, '-C', p, 'snote', 'VERSION', 'sub'], dir);
      },
    });
    expectRefused(folder, runRecipe(folder, recipeWith(GOOD_KEYS())), 'holds an entry that is not a file');
    const nested = release({
      tar: (p, out, dir) => ok('tar', ['-cJf', out, '-C', p, '--transform', 's,^NOTICE$,sub/NOTICE,', 'snote', 'VERSION', 'NOTICE'], dir),
    });
    expectRefused(nested, runRecipe(nested, recipeWith(GOOD_KEYS())), 'holds an unsafe path');
    const dot = release({
      tar: (p, out, dir) => ok('tar', ['-cJf', out, '-C', p, '--transform', 's,^NOTICE$,.hidden,', 'snote', 'VERSION', 'NOTICE'], dir),
    });
    expectRefused(dot, runRecipe(dot, recipeWith(GOOD_KEYS())), 'holds an unsafe path');
    const dots = release({
      tar: (p, out, dir) => ok('tar', ['-cJf', out, '-P', '-C', p, '--transform', 's,^NOTICE$,../escaped,', 'snote', 'VERSION', 'NOTICE'], dir),
    });
    expectRefused(dots, runRecipe(dots, recipeWith(GOOD_KEYS())), 'holds an unsafe path');
    expect(readdirSync(dots.dir).includes('escaped')).toBe(false);
  });

  it('14: WHEN packaging/omarchy-pkgs/check-upstream.sh compares a copy that differs only in pkgver, pkgrel and the sha256sums values THEN it exits 0; WHEN a key line, a prepare() line, a line hidden in the sums block or a further pkgver= or pkgrel= line differs THEN it exits 1 and prints the line with its control bytes made visible; WHEN the file is missing THEN it exits 2', () => {
    const dir = join(base, 'upstream');
    mkdirSync(dir, { recursive: true });
    const check = (text: string | null) => {
      const f = join(dir, `PKGBUILD-${++n}`);
      if (text !== null) writeFileSync(f, text);
      return sh('bash', ['packaging/omarchy-pkgs/check-upstream.sh', f], ROOT);
    };
    const sums = `sha256sums=('${'1'.repeat(64)}'\n            '${'2'.repeat(64)}'\n            '${'3'.repeat(64)}')`;
    const bumped = RECIPE.replace(/^pkgver=.*$/m, 'pkgver=9.9.9').replace(/^pkgrel=.*$/m, 'pkgrel=4').replace(/^sha256sums=\([^)]*\)/m, sums);
    expect(bumped).not.toBe(RECIPE);
    expect(check(RECIPE).status).toBe(0);
    const same = check(bumped);
    expect([same.status, same.stderr]).toEqual([0, '']);
    const key = check(bumped.replace('snote-release-backup', 'snote-release-other'));
    expect(key.status).toBe(1);
    expect(key.stderr).toContain('snote-release-other');
    const prep = check(bumped.replace('-n snote-release -s', '-n git -s'));
    expect(prep.status).toBe(1);
    expect(prep.stderr).toContain('-n git -s');
    const hidden = check(bumped.replace(`'${'2'.repeat(64)}'`, `'${'2'.repeat(64)}'; touch /x`));
    expect(hidden.status).toBe(1);
    expect(hidden.stderr).toContain('touch /x');
    // L2: only the one top-level pkgver= and pkgrel= line is left out; another one, even at column 0 inside a function, stays in.
    const ver = check(bumped.replace(/^  local line1 /m, 'pkgver=0.2.13\n  local line1 '));
    expect(ver.status).toBe(1);
    expect(ver.stderr).toContain('pkgver=0.2.13');
    const rel = check(bumped.replace(/^package\(\) \{$/m, 'package() {\npkgrel=9'));
    expect(rel.status).toBe(1);
    expect(rel.stderr).toContain('pkgrel=9');
    // L3: a differing line from the third-party file reaches stderr with no raw control byte, in a visible form.
    const esc = check(bumped.replace('snote-release-backup', 'snote-release-backup\x1b]52;c;aGk=\x07'));
    expect(esc.status).toBe(1);
    expect(esc.stderr).not.toMatch(/[\x00-\x08\x0b-\x1f\x7f]/);
    expect(esc.stderr).toContain('snote-release-backup^[]52;c;aGk=^G');
    expect(check(null).status).toBe(2);
  });

  it('15: WHEN src/snote-allowed_signers is already there, as a link to a file outside the case folders or as a file left by an earlier build THEN the build is refused before the key lines are written: the outside file is byte-identical afterwards, nothing is installed and no src/snote is left', () => {
    const outside = join(base, 'outside-target');
    writeFileSync(outside, 'not a key file\n');
    const link = release();
    symlinkSync(outside, join(link.src, 'snote-allowed_signers'));
    const r = runRecipe(link, recipeWith(GOOD_KEYS()));
    expect(readFileSync(outside, 'utf8')).toBe('not a key file\n');
    expectRefused(link, r, 'src/snote-allowed_signers is left from an earlier build');
    const left = release();
    writeFileSync(join(left.src, 'snote-allowed_signers'), 'old\n');
    expectRefused(left, runRecipe(left, recipeWith(GOOD_KEYS())), 'src/snote-allowed_signers is left from an earlier build');
    expect(readFileSync(join(left.src, 'snote-allowed_signers'), 'utf8')).toBe('old\n');
  });
  it('16: WHEN the installed launcher runs with BUN_OPTIONS, BUN_BE_BUN=1 and another BUN_* variable set THEN the program gets none of them and gets every other variable and its arguments unchanged', () => {
    const s = release();
    const r = runRecipe(s, recipeWith(GOOD_KEYS()));
    expect(r.status).toBe(0);
    // The launcher runs the program by its absolute path; here that path is the case's own pkg folder.
    const launcher = join(s.dir, 'launcher');
    writeFileSync(launcher, readFileSync(join(s.pkg, 'usr/bin/snote'), 'utf8').replace('/usr/lib/snote/snote', join(s.pkg, 'usr/lib/snote/snote')), { mode: 0o755 });
    const out = spawnSync(launcher, ['--version', 'a b'], {
      cwd: s.dir,
      encoding: 'utf8',
      env: { ...ENV(), BUN_OPTIONS: '--preload ./x.cjs', BUN_BE_BUN: '1', BUN_INSTALL_CACHE_DIR: s.dir, KEEP_ME: 'yes' },
    });
    expect(out.stderr).toBe('');
    expect(out.status).toBe(0);
    expect(out.stdout).toBe('arg=--version\narg=a b\nKEEP_ME=yes\n');
  });
});
