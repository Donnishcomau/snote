/**
 * #1057: keptChangesNotice names a folder of the data root that is a link to a folder holding kept changes. It looks
 * through that one link only (stat, then hasKept's lstat of the kept files), opens and writes nothing through it, and
 * passes over a link that is dangling, loops, points at a file or at the signed-in account's own folder.
 * Logout and the logout warning still leave every link alone.
 */
import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { keptChangesNotice, keptElsewhereCount, logout, saveToken, signOutByServer } from '../../src/core/token';

const NOTICE = 'Unsent changes kept on disk: ';
const SEVERAL = (n: number): string => `Unsent changes kept in ${n} account folders (README: Sync and data)`;
const OWN = 'a@b.co~0123456789ab';

/** Every entry under `dir` (links not entered) with its kind, bytes and mtime, so "unchanged" compares all three. */
const snapshot = (dir: string): string[] => {
  const out: string[] = [];
  const walk = (d: string, rel: string): void => {
    for (const name of fs.readdirSync(d).sort()) {
      const p = path.join(d, name);
      const st = fs.lstatSync(p);
      const r = `${rel}${name}`;
      if (st.isSymbolicLink()) out.push(`${r} -> ${fs.readlinkSync(p)}`);
      else if (st.isDirectory()) {
        out.push(`${r}/ ${st.mtimeMs}`);
        walk(p, `${r}/`);
      } else out.push(`${r} ${fs.readFileSync(p, 'hex')} ${st.mtimeMs}`);
    }
  };
  walk(dir, '');
  return out;
};

describe('#1057 the kept-changes notice and linked account folders', () => {
  let root: string;
  let outside: string;
  let own: string;

  beforeEach(() => {
    root = fs.mkdtempSync(path.join(os.tmpdir(), 'kept-links-root-'));
    outside = fs.mkdtempSync(path.join(os.tmpdir(), 'kept-links-out-'));
    own = path.join(root, OWN);
    fs.mkdirSync(own);
  });
  afterEach(() => {
    fs.rmSync(root, { recursive: true, force: true });
    fs.rmSync(outside, { recursive: true, force: true });
  });

  it('1: WHEN the root holds a link `a@b.co` to a folder outside it whose `unsynced.json` is `{"n1":1}` and the own folder `a@b.co~0123456789ab` keeps nothing THEN the notice is `Unsent changes kept on disk: a@b.co`, and the root and the outside folder are unchanged', () => {
    const target = path.join(outside, 'kept');
    fs.mkdirSync(target);
    fs.writeFileSync(path.join(target, 'unsynced.json'), '{"n1":1}');
    fs.symlinkSync(target, path.join(root, 'a@b.co'));
    const before = [snapshot(root), snapshot(outside)];
    expect(keptChangesNotice(root, own)).toBe(`${NOTICE}a@b.co`);
    expect([snapshot(root), snapshot(outside)]).toEqual(before);
  });

  it('2: (pass-on-old) WHEN the root holds only a dangling link, a link loop `l1` and `l2`, a link to a file `f.json`, a link to a folder whose `unsynced.json` is a link to a 100-byte file, and a link to a folder whose `drafts` is a link to a folder holding `snote-abc123` THEN the notice is `null` (also with the loop `l1` as the own folder), nothing throws, and the outside folder is unchanged', () => {
    fs.symlinkSync(path.join(outside, 'missing'), path.join(root, 'dangling@y.test'));
    fs.symlinkSync(path.join(root, 'l2'), path.join(root, 'l1'));
    fs.symlinkSync(path.join(root, 'l1'), path.join(root, 'l2'));
    fs.writeFileSync(path.join(outside, 'f.json'), '{"n2":1}');
    fs.symlinkSync(path.join(outside, 'f.json'), path.join(root, 'file@y.test'));
    fs.writeFileSync(path.join(outside, 'big.json'), `{"n3":"${'x'.repeat(91)}"}`);
    fs.mkdirSync(path.join(outside, 'inner'));
    fs.symlinkSync(path.join(outside, 'big.json'), path.join(outside, 'inner', 'unsynced.json'));
    fs.symlinkSync(path.join(outside, 'inner'), path.join(root, 'inner@y.test'));
    fs.mkdirSync(path.join(outside, 'real-drafts', 'snote-abc123'), { recursive: true });
    fs.mkdirSync(path.join(outside, 'withdrafts'));
    fs.symlinkSync(path.join(outside, 'real-drafts'), path.join(outside, 'withdrafts', 'drafts'));
    fs.symlinkSync(path.join(outside, 'withdrafts'), path.join(root, 'drafts@y.test'));
    expect(fs.statSync(path.join(outside, 'big.json')).size).toBe(100);
    const before = snapshot(outside);
    expect(keptChangesNotice(root, own)).toBeNull();
    expect(keptChangesNotice(root, path.join(root, 'l1'))).toBeNull();
    expect(snapshot(outside)).toEqual(before);
  });

  it('3: WHEN the own folder holds `unsynced.json` `{"n4":1}` and a link `alias@y.test` in the root points at the own folder THEN the notice is `null`; with a real folder `x@y.test` keeping `{"n5":1}` added it is `Unsent changes kept on disk: x@y.test`', () => {
    fs.writeFileSync(path.join(own, 'unsynced.json'), '{"n4":1}');
    fs.symlinkSync(own, path.join(root, 'alias@y.test'));
    expect(keptChangesNotice(root, own)).toBeNull();
    fs.mkdirSync(path.join(root, 'x@y.test'));
    fs.writeFileSync(path.join(root, 'x@y.test', 'unsynced.json'), '{"n5":1}');
    expect(keptChangesNotice(root, own)).toBe(`${NOTICE}x@y.test`);
  });

  it('4: WHEN a real folder `x@y.test` and a link named `evil\\u001b[31mred@y.test` both keep changes THEN the notice is `Unsent changes kept in 2 account folders (README: Sync and data)` (a count, no partial list), and with `x@y.test` removed it is `Unsent changes kept on disk: evilred@y.test`; neither holds an escape byte', () => {
    fs.mkdirSync(path.join(root, 'x@y.test'));
    fs.writeFileSync(path.join(root, 'x@y.test', 'unsynced.json'), '{"n6":1}');
    const target = path.join(outside, 'kept');
    fs.mkdirSync(target);
    fs.writeFileSync(path.join(target, 'sent-changes.json'), '{"n7":1}');
    fs.symlinkSync(target, path.join(root, 'evil\u001b[31mred@y.test'));
    const notice = keptChangesNotice(root, own);
    expect(notice).toBe(SEVERAL(2));
    expect(notice).not.toContain('\u001b');
    fs.rmSync(path.join(root, 'x@y.test'), { recursive: true });
    const one = keptChangesNotice(root, own);
    expect(one).toBe(`${NOTICE}evilred@y.test`);
    expect(one).not.toContain('\u001b');
  });

  it('5: WHEN the server signs out an account whose own folder holds only `state.json` while a linked folder `a@b.co` keeps `{"n8":1}` THEN signOutByServer returns `null`, `auth.json` is gone, the full sweep removes the own folder\'s `state.json` (a link the sweep leaves alone does not stop it), and the link and the outside folder are unchanged (#1057 fix 2)', async () => {
    await saveToken(root, { email: 'a@b.co', token: 'tok' });
    fs.writeFileSync(path.join(own, 'state.json'), '{"s":1}');
    const target = path.join(outside, 'kept');
    fs.mkdirSync(target);
    fs.writeFileSync(path.join(target, 'unsynced.json'), '{"n8":1}');
    fs.symlinkSync(target, path.join(root, 'a@b.co'));
    const before = snapshot(outside);
    expect(signOutByServer(root, own)).toBeNull();
    expect(fs.existsSync(path.join(root, 'auth.json'))).toBe(false);
    expect(fs.existsSync(path.join(own, 'state.json'))).toBe(false);
    expect(fs.readlinkSync(path.join(root, 'a@b.co'))).toBe(target);
    expect(snapshot(outside)).toEqual(before);
  });

  it('6: (pass-on-old) WHEN only a linked folder `a@b.co` keeps `{"n9":1}` THEN keptElsewhereCount is `0`, and the user\'s logout leaves the link and the outside folder unchanged', async () => {
    const target = path.join(outside, 'kept');
    fs.mkdirSync(target);
    fs.writeFileSync(path.join(target, 'unsynced.json'), '{"n9":1}');
    fs.symlinkSync(target, path.join(root, 'a@b.co'));
    expect(keptElsewhereCount(root, own)).toBe(0);
    const before = snapshot(outside);
    await logout(root);
    expect(fs.readlinkSync(path.join(root, 'a@b.co'))).toBe(target);
    expect(snapshot(outside)).toEqual(before);
  });

  it.skipIf(process.getuid?.() === 0)('8: WHEN the data root cannot be listed (mode `0311`) and the own folder holds only `state.json` THEN signOutByServer returns a string that contains `could not log out: EACCES` (#1373)', async () => {
    await saveToken(root, { email: 'a@b.co', token: 'tok' });
    fs.writeFileSync(path.join(own, 'state.json'), '{"s":1}');
    fs.chmodSync(root, 0o311);
    try {
      const notice = signOutByServer(root, own);
      expect(notice).toContain('could not log out: EACCES');
    } finally {
      fs.chmodSync(root, 0o700);
    }
  });

  it.skipIf(process.platform !== 'linux' || process.getuid?.() === 0)('9: WHEN the data root path is 3826 characters, one 255-character folder makes `unsynced.json` ENAMETOOLONG, and three later folders keep `{"n":1}` THEN keptElsewhereCount(..., false) is 4 and signOutByServer leaves every kept `unsynced.json` in place (#1373)', () => {
    const nest = 'n'.repeat(200);
    let deep = root;
    while (deep.length < 3826) {
      const next = path.join(deep, nest);
      if (next.length > 3826) break;
      fs.mkdirSync(next);
      deep = next;
    }
    const pad = 'p'.repeat(Math.max(1, 3826 - deep.length - 1));
    if (deep.length < 3826) {
      const last = path.join(deep, pad);
      fs.mkdirSync(last);
      deep = last;
    }
    expect(deep.length).toBeGreaterThanOrEqual(3800);
    const longName = 'S'.repeat(255);
    const s = path.join(deep, longName);
    fs.mkdirSync(s);
    fs.writeFileSync(path.join(s, 'state.json'), '{"s":1}');
    const kept: string[] = [];
    for (const n of ['z0@x.test', 'z1@x.test', 'z2@x.test']) {
      const d = path.join(deep, n);
      fs.mkdirSync(d);
      const u = path.join(d, 'unsynced.json');
      fs.writeFileSync(u, '{"n":1}');
      kept.push(u);
    }
    const ownDeep = path.join(deep, OWN);
    fs.mkdirSync(ownDeep);
    expect(keptElsewhereCount(deep, ownDeep, false)).toBe(4);
    expect(String(signOutByServer(deep, ownDeep) ?? '')).not.toMatch(/could not log out/);
    for (const u of kept) expect(fs.existsSync(u), u).toBe(true);
  });

  it('7: WHEN README.md is read THEN its `## Sync and data` section (the one the several-folder notice names) contains `ls ~/.local/share/snote` and `snote does not delete the changes it has not sent yet`', () => {
    const readme = fs.readFileSync('README.md', 'utf8');
    expect(SEVERAL(2)).toContain('(README: Sync and data)');
    const start = readme.indexOf('\n## Sync and data\n');
    expect(start).toBeGreaterThan(-1);
    const end = readme.indexOf('\n## ', start + 1);
    const section = readme.slice(start, end);
    expect(section).toContain('`ls ~/.local/share/snote`');
    expect(section).toContain('snote does not delete the changes it has not sent yet');
    expect(section).toContain('(a folder that is a link to somewhere else is left alone)');
  });
});
