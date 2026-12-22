import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';

// Collapse line wrapping so a sentence can be matched across the CHANGELOG's wrapped lines.
const flat = (text: string): string => text.replace(/\s+/g, ' ');
const notes = readFileSync('docs/release-notes-0.2.16.md', 'utf8');
const changelog = readFileSync('CHANGELOG.md', 'utf8');
const entry = changelog.slice(changelog.indexOf('## 0.2.16\n'), changelog.indexOf('\n## 0.2.15\n'));

describe('0.2.16 release notes and CHANGELOG entry', () => {
  it('1: WHEN docs/release-notes-0.2.16.md is read THEN it starts with `# snote 0.2.16` and names `snote --update` and `BUILD`', () => {
    expect(notes.startsWith('# snote 0.2.16\n')).toBe(true);
    expect(flat(notes)).toContain('`snote --update`');
    expect(flat(notes)).toContain('`BUILD`');
  });

  it('2: WHEN CHANGELOG.md is read THEN the first two `## ` headings other than `## 0.2.17` are `## 0.2.16` then `## 0.2.15`, and the 0.2.16 entry names `snote --update` and `BUILD`', () => {
    expect(changelog.match(/^## .*$/gm)?.filter((h) => h !== '## 0.2.17').slice(0, 2)).toEqual(['## 0.2.16', '## 0.2.15']);
    expect(entry.startsWith('## 0.2.16\n')).toBe(true);
    expect(flat(entry)).toContain('`snote --update`');
    expect(flat(entry)).toContain('`BUILD`');
  });

  it('3: WHEN the 0.2.16 notes and CHANGELOG entry are read THEN neither holds a hash sign followed by a digit, an em dash, a key placeholder, an Unreleased heading or a tap placeholder', () => {
    for (const text of [notes, entry]) {
      expect(text).not.toMatch(/#\d/);
      expect(text).not.toContain('—');
      expect(text).not.toContain('<KEY>');
      expect(text).not.toContain('## Unreleased');
      expect(text).not.toContain('[IF TAP BUMPED]');
    }
  });
});
