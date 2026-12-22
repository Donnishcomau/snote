import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';

// Collapse line wrapping so a sentence can be matched across the CHANGELOG's wrapped lines.
const flat = (text: string): string => text.replace(/\s+/g, ' ');
const notes = readFileSync('docs/release-notes-0.2.17.md', 'utf8');
const changelog = readFileSync('CHANGELOG.md', 'utf8');
const entry = changelog.slice(changelog.indexOf('## 0.2.17\n'), changelog.indexOf('\n## 0.2.16\n'));

describe('0.2.17 release notes and CHANGELOG entry', () => {
  it('1: WHEN docs/release-notes-0.2.17.md is read THEN it starts with `# snote 0.2.17` and names `src/core/public-log-clean.ts` and `on_arm`', () => {
    expect(notes.startsWith('# snote 0.2.17\n')).toBe(true);
    expect(flat(notes)).toContain('`src/core/public-log-clean.ts`');
    expect(flat(notes)).toContain('`on_arm`');
  });

  it('2: WHEN CHANGELOG.md is read THEN the first two `## ` headings are `## 0.2.17` then `## 0.2.16`, and the 0.2.17 entry names `src/core/public-log-clean.ts` and `on_arm`', () => {
    expect(changelog.match(/^## .*$/gm)?.slice(0, 2)).toEqual(['## 0.2.17', '## 0.2.16']);
    expect(entry.startsWith('## 0.2.17\n')).toBe(true);
    expect(flat(entry)).toContain('`src/core/public-log-clean.ts`');
    expect(flat(entry)).toContain('`on_arm`');
  });

  it('3: WHEN the 0.2.17 notes and CHANGELOG entry are read THEN neither holds a hash sign followed by a digit, an em dash, a key placeholder, an Unreleased heading or a tap placeholder', () => {
    for (const text of [notes, entry]) {
      expect(text).not.toMatch(/#\d/);
      expect(text).not.toContain('—');
      expect(text).not.toContain('<KEY>');
      expect(text).not.toContain('## Unreleased');
      expect(text).not.toContain('[IF TAP BUMPED]');
    }
  });
});
