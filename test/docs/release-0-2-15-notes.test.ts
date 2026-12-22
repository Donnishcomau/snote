import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';

// Collapse line wrapping so a sentence can be matched across the CHANGELOG's wrapped lines.
const flat = (text: string): string => text.replace(/\s+/g, ' ');
const notes = readFileSync('docs/release-notes-0.2.15.md', 'utf8');
const changelog = readFileSync('CHANGELOG.md', 'utf8');
const entry = changelog.slice(changelog.indexOf('## 0.2.15\n'), changelog.indexOf('\n## 0.2.14\n'));
const queue = 'deletion-queue file larger than 1 MiB';

describe('0.2.15 release notes and CHANGELOG entry', () => {
  it('1: WHEN docs/release-notes-0.2.15.md is read THEN it starts with `# snote 0.2.15` and holds the oversize deletion-queue notice', () => {
    expect(notes.startsWith('# snote 0.2.15\n')).toBe(true);
    expect(flat(notes)).toContain(queue);
  });

  it('2: WHEN CHANGELOG.md is read THEN the first two `## ` headings other than `## 0.2.17` and `## 0.2.16` are `## 0.2.15` then `## 0.2.14`, and the 0.2.15 entry holds the oversize deletion-queue notice', () => {
    expect(changelog.match(/^## .*$/gm)?.filter((h) => h !== '## 0.2.17' && h !== '## 0.2.16').slice(0, 2)).toEqual(['## 0.2.15', '## 0.2.14']);
    expect(entry.startsWith('## 0.2.15\n')).toBe(true);
    expect(flat(entry)).toContain(queue);
  });

  it('3: WHEN the 0.2.15 notes and CHANGELOG entry are read THEN neither holds a hash sign followed by a digit, an em dash, a key placeholder, an Unreleased heading or a tap placeholder', () => {
    for (const text of [notes, entry]) {
      expect(text).not.toMatch(/#\d/);
      expect(text).not.toContain('—');
      expect(text).not.toContain('<KEY>');
      expect(text).not.toContain('## Unreleased');
      expect(text).not.toContain('[IF TAP BUMPED]');
    }
  });
});
