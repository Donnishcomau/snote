/**
 * #1153: in-app list of account folders holding unsent edits (in Help, loaded on demand).
 * Covers several kept folders (including linked folders per #1057) at a 20x7 terminal,
 * full sanitised names with no partial list, symlink/hostile-name safety, and the README pointer.
 */
import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';
import React from 'react';
import { render } from 'ink-testing-library';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { setActiveAccount } from '../../src/core/data-root';
import { keptAccountFolders, keptFolderLines } from '../../src/core/kept-folders';
import { makeStore } from '../../src/core/store';
import { App } from '../../src/tui/App';
import { Help } from '../../src/tui/Help';
import { waitForFrame, waitForInput } from '../helpers/ink-waits';

const stripAnsi = (s: string): string => s.replace(/\x1b\[[0-9;]*m/g, '');
const OWN = 'self@example.com~0123456789ab';

function fits(frame: string, w: number, h: number): void {
  const lines = frame.split('\n');
  expect(lines.length).toBeLessThanOrEqual(h);
  for (const l of lines) expect(l.length).toBeLessThanOrEqual(w);
}

/** Extract inner text rows from every captured frame, deduplicated in order. */
function collectInnerRows(frames: string[]): string[] {
  const rows: string[] = [];
  const seen = new Set<string>();
  for (const raw of frames) {
    for (const line of stripAnsi(raw).split('\n')) {
      if (!line.startsWith('│') || !line.endsWith('│')) continue;
      const inner = line.slice(1, -1).trimEnd();
      if (!seen.has(inner)) {
        seen.add(inner);
        rows.push(inner);
      }
    }
  }
  return rows;
}

/** Reconstruct wrapped `- item` / `  cont` folder entries from ordered inner rows. */
function reconstructItems(rows: string[]): string[] {
  const items: string[] = [];
  let inSection = false;
  for (const row of rows) {
    if (row.startsWith('Unsent edits (')) {
      inSection = true;
      continue;
    }
    if (!inSection) continue;
    if (row.startsWith('- ')) items.push(row.slice(2));
    else if (row.startsWith('  ') && items.length > 0) items[items.length - 1] += row.slice(2);
    else if (row.includes('j/k scroll') || row === '') continue;
    else break;
  }
  return items;
}

describe('#1153 in-app list of kept account folders in Help', () => {
  let root: string;
  let outside: string;
  let own: string;

  beforeEach(() => {
    root = fs.mkdtempSync(path.join(os.tmpdir(), 'kept-help-root-'));
    outside = fs.mkdtempSync(path.join(os.tmpdir(), 'kept-help-out-'));
    own = path.join(root, OWN);
    fs.mkdirSync(own);
    fs.writeFileSync(path.join(own, 'unsynced.json'), '{"own":1}');
  });

  afterEach(() => {
    setActiveAccount(null);
    fs.rmSync(root, { recursive: true, force: true });
    fs.rmSync(outside, { recursive: true, force: true });
  });

  /** Seed 3 kept folders (2 real, 1 linked outside) including a long name wider than 18 cols. */
  function seedThreeFolders(): string[] {
    const f1 = 'alice@example.com';
    const f2 = 'very-long-account-name-01@example.com~abcdef012345';
    const f3 = 'linked-acct@example.com';
    fs.mkdirSync(path.join(root, f1));
    fs.writeFileSync(path.join(root, f1, 'unsynced.json'), '{"n1":1}');
    fs.mkdirSync(path.join(root, f2));
    fs.writeFileSync(path.join(root, f2, 'sent-changes.json'), '{"n2":1}');
    const target = path.join(outside, 'linked-store');
    fs.mkdirSync(target);
    fs.writeFileSync(path.join(target, 'tombstones.json'), '{"n3":1}');
    fs.symlinkSync(target, path.join(root, f3));
    return [f1, f2, f3].sort();
  }

  it('1: WHEN several kept folders (2 real + 1 linked, including a 46-char name) exist and Help renders at 20x7 THEN every frame fits 20x7, scrolling with j shows every folder name in full with no ellipsis cut or partial list, and own folder is absent', async () => {
    const expected = seedThreeFolders();
    setActiveAccount(root, own);
    const { stdin, frames, lastFrame, unmount } = render(<Help width={20} height={7} editor="nvim" />);
    try {
      await waitForInput(stdin);
      const first = stripAnsi(await waitForFrame(lastFrame, 'Unsent edits (3)'));
      fits(first, 20, 7);
      const total = 48 + keptFolderLines(expected, 18).length;
      for (let i = 1; i <= 12; i++) {
        stdin.write('j');
        await waitForFrame(lastFrame, `${i + 1}-${i + 4}/${total}`);
      }
      for (const f of frames) fits(stripAnsi(f), 20, 7);
      const items = reconstructItems(collectInnerRows(frames));
      expect(items).toEqual(expected);
      for (const item of items) expect(item).not.toContain('…');
      const allText = frames.map(stripAnsi).join('\n');
      expect(allText).not.toContain(OWN);
      expect(allText).not.toContain(root);
      expect(allText).not.toContain(outside);
    } finally {
      unmount();
    }
  }, 15000);

  it('2: WHEN App renders at 20x7 with several kept folders and ? is pressed THEN Help opens on demand showing Unsent edits (3) and every full folder name while scrolling, and Escape closes it', async () => {
    const expected = seedThreeFolders();
    setActiveAccount(root, own);
    const store = makeStore({ stubClient: {} });
    const { stdin, frames, lastFrame, unmount } = render(<App store={store} width={20} height={7} />);
    try {
      await waitForInput(stdin);
      stdin.write('?');
      const opened = stripAnsi(await waitForFrame(lastFrame, 'Unsent edits (3)'));
      fits(opened, 20, 7);
      const total = 48 + keptFolderLines(expected, 18).length;
      for (let i = 1; i <= 12; i++) {
        stdin.write('j');
        await waitForFrame(lastFrame, `${i + 1}-${i + 4}/${total}`);
      }
      const items = reconstructItems(collectInnerRows(frames));
      expect(items).toEqual(expected);
      stdin.write('\u001b');
      await waitForFrame(lastFrame, (f) => !f.includes('j/k scroll'));
    } finally {
      unmount();
    }
  }, 15000);

  it('3: WHEN Help renders at 100x30 with several kept folders THEN the first frame lists Unsent edits (3) and every full folder name; with 0 kept folders it keeps the non-scrolling wide layout', () => {
    const expected = seedThreeFolders();
    setActiveAccount(root, own);
    const withKept = render(<Help width={100} height={30} editor="nvim" />);
    const f1 = stripAnsi(withKept.lastFrame() ?? '');
    withKept.unmount();
    fits(f1, 100, 30);
    expect(f1).toContain('Unsent edits (3)');
    for (const name of expected) expect(f1).toContain(`- ${name}`);

    setActiveAccount(null);
    const withoutKept = render(<Help width={100} height={30} editor="nvim" />);
    const f2 = stripAnsi(withoutKept.lastFrame() ?? '');
    withoutKept.unmount();
    expect(f2).not.toContain('Unsent edits');
    expect(f2).not.toContain('j/k scroll');
  });

  it('4: WHEN root is a symlink, or contains dangling/looping/file/own links or inner symlinks (unsynced.json, drafts) THEN keptAccountFolders skips every unsafe link and leaves disk unchanged', () => {
    const linkedRoot = path.join(outside, 'root-link');
    fs.symlinkSync(root, linkedRoot);
    fs.mkdirSync(path.join(root, 'valid@y.test'));
    fs.writeFileSync(path.join(root, 'valid@y.test', 'unsynced.json'), '{"ok":1}');
    expect(keptAccountFolders(linkedRoot, own)).toEqual([]);

    fs.symlinkSync(path.join(outside, 'missing'), path.join(root, 'dangling@y.test'));
    fs.symlinkSync(path.join(root, 'l2'), path.join(root, 'l1'));
    fs.symlinkSync(path.join(root, 'l1'), path.join(root, 'l2'));
    fs.writeFileSync(path.join(outside, 'f.json'), '{"n":1}');
    fs.symlinkSync(path.join(outside, 'f.json'), path.join(root, 'file@y.test'));
    fs.symlinkSync(own, path.join(root, 'alias-own@y.test'));

    fs.writeFileSync(path.join(outside, 'big.json'), '{"n":"' + 'x'.repeat(20) + '"}');
    fs.mkdirSync(path.join(outside, 'inner-link'));
    fs.symlinkSync(path.join(outside, 'big.json'), path.join(outside, 'inner-link', 'unsynced.json'));
    fs.symlinkSync(path.join(outside, 'inner-link'), path.join(root, 'inner-file-link@y.test'));

    fs.mkdirSync(path.join(outside, 'real-drafts', 'snote-abc123'), { recursive: true });
    fs.mkdirSync(path.join(outside, 'inner-drafts'));
    fs.symlinkSync(path.join(outside, 'real-drafts'), path.join(outside, 'inner-drafts', 'drafts'));
    fs.symlinkSync(path.join(outside, 'inner-drafts'), path.join(root, 'inner-drafts-link@y.test'));

    expect(keptAccountFolders(root, own)).toEqual(['valid@y.test']);
    expect(keptAccountFolders(root, path.join(root, 'l1'))).toEqual(['alias-own@y.test', OWN, 'valid@y.test'].sort());
  });

  it('5: WHEN folder names hold ANSI CSI, OSC title/hyperlink, bidi RLO, or newline/tab bytes THEN Help sanitizes every byte before rendering', () => {
    const csi = 'evil\u001b[31mred@y.test';
    const oscTitle = '\u001b]0;pwn\u0007click@y.test';
    const bidi = 'a\u202eb\tc\nd@y.test';
    for (const name of [csi, oscTitle, bidi]) {
      const dir = path.join(root, name);
      fs.mkdirSync(dir);
      fs.writeFileSync(path.join(dir, 'unsynced.json'), '{"x":1}');
    }
    setActiveAccount(root, own);
    const { lastFrame, unmount } = render(<Help width={80} height={24} editor="nvim" />);
    const raw = lastFrame() ?? '';
    unmount();
    expect(raw).not.toContain('\u001b[31m');
    expect(raw).not.toContain('\u001b]0;');
    expect(raw).not.toContain('\u0007');
    expect(raw).not.toContain('\u202e');
    const plain = stripAnsi(raw);
    expect(plain).toContain('- evilred@y.test');
    expect(plain).toContain('- click@y.test');
    expect(plain).toContain('- ab c d@y.test');

    // Direct prop also sanitizes OSC 8 hyperlinks containing slashes
    const oscLink = '\u001b]8;;https://evil.test\u0007link\u001b]8;;\u0007@y.test';
    const direct = render(<Help width={80} height={24} editor="nvim" keptFolders={[oscLink]} />);
    const rawDirect = direct.lastFrame() ?? '';
    direct.unmount();
    expect(rawDirect).not.toContain('\u001b]8;');
    expect(rawDirect).not.toContain('\u0007');
    expect(stripAnsi(rawDirect)).toContain('- link@y.test');
  });

  it('6: WHEN README.md Sync and data section is read THEN it names pressing ? (Help) alongside ls ~/.local/share/snote, and only Help.tsx imports kept-folders', () => {
    const readme = fs.readFileSync('README.md', 'utf8');
    const start = readme.indexOf('\n## Sync and data\n');
    const end = readme.indexOf('\n## ', start + 1);
    const section = readme.slice(start, end);
    expect(section).toContain('press `?` (Help)');
    expect(section).toContain('`ls ~/.local/share/snote`');
    expect(readme.split('\n').length).toBeLessThanOrEqual(199);
    const srcHelp = fs.readFileSync('src/tui/Help.tsx', 'utf8');
    expect(srcHelp).toContain('../core/kept-folders');
    const srcApp = fs.readFileSync('src/tui/App.tsx', 'utf8');
    expect(srcApp).not.toContain('kept-folders');
  });
});
