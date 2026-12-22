import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';

// Collapse line wrapping so a sentence can be matched across the CHANGELOG's wrapped lines.
const flat = (text: string): string => text.replace(/\s+/g, ' ');
const notes = readFileSync('docs/release-notes-0.2.13.md', 'utf8');
const changelog = readFileSync('CHANGELOG.md', 'utf8');
const entry = changelog.slice(changelog.indexOf('## 0.2.13\n'), changelog.indexOf('\n## 0.2.12\n'));
const refusal = 'not sent: that note is gone or no longer selected';

describe('0.2.13 release notes and CHANGELOG entry', () => {
  it('1: WHEN docs/release-notes-0.2.13.md is read THEN it starts with `# snote 0.2.13` and holds the blog-send refusal notice', () => {
    expect(notes.startsWith('# snote 0.2.13\n')).toBe(true);
    expect(notes).toContain(refusal);
  });

  it('2: WHEN CHANGELOG.md is read THEN the first two `## ` headings other than `## 0.2.17`, `## 0.2.16`, `## 0.2.15` and `## 0.2.14` are `## 0.2.13` then `## 0.2.12`, and the 0.2.13 entry holds the blog-send refusal notice', () => {
    expect(changelog.match(/^## .*$/gm)?.filter((h) => h !== '## 0.2.17' && h !== '## 0.2.16' && h !== '## 0.2.15' && h !== '## 0.2.14').slice(0, 2)).toEqual(['## 0.2.13', '## 0.2.12']);
    expect(entry.startsWith('## 0.2.13\n')).toBe(true);
    expect(flat(entry)).toContain(refusal);
  });

  it('3: WHEN the 0.2.13 notes and CHANGELOG entry are read THEN neither holds a hash sign followed by a digit, an em dash or a tap placeholder', () => {
    for (const text of [notes, entry]) {
      expect(text).not.toMatch(/#\d/);
      expect(text).not.toContain('—');
      expect(text).not.toContain('[IF TAP BUMPED]');
    }
  });
});
