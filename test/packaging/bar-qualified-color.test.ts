// #1020: BarWidget.qml reads the theme colours through `import qs.Commons as Commons` (`Commons.Color.*`), the form
// the Omarchy plugin marketplace QML check asks for (rule qt612-unqualified-color) and Omarchy's own shell uses.

import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const text = (): string => readFileSync(join(process.cwd(), 'BarWidget.qml'), 'utf8');

// The marketplace rule's pattern: a `Color.<palette key>` with no `.`, word character or `$` right before `Color`.
const BARE_COLOR = /(?<![.\w$])Color\.(?:background|foreground|accent|selection|muted|urgent|bar|popups|menu|osd|lock|border|surface|text|bg|fg|dark|light|bright|red|green|yellow|blue|magenta|cyan|white|black|alpha)\b/;

describe('#1020 BarWidget.qml reads the Color singleton qualified', () => {
  it('1: WHEN the rule pattern is tried THEN it matches `? Color.accent :` and `(theme accent, Color.accent)` and does not match `? Commons.Color.accent :`', () => {
    expect(BARE_COLOR.test('? Color.accent :')).toBe(true);
    expect(BARE_COLOR.test('(theme accent, Color.accent)')).toBe(true);
    expect(BARE_COLOR.test('? Commons.Color.accent :')).toBe(false);
  });

  it('2: WHEN BarWidget.qml is read THEN the only qs.Commons import is `import qs.Commons as Commons`, no line matches the rule pattern and no line holds `target: Color`', () => {
    const lines = text().split('\n');
    expect(lines.filter((line) => line.startsWith('import qs.Commons'))).toEqual([
      'import qs.Commons as Commons',
    ]);
    expect(lines.filter((line) => BARE_COLOR.test(line))).toEqual([]);
    expect(lines.filter((line) => /\btarget\s*:\s*Color\b/.test(line))).toEqual([]);
  });

  it('3: WHEN the `foreground:` line of BarWidget.qml is read THEN it is exactly the accent-or-bar-foreground binding through Commons.Color', () => {
    const binding = text().split('\n').filter((line) => line.trimStart().startsWith('foreground:'));
    expect(binding).toEqual([
      '    foreground: root.needsAttention ? Commons.Color.accent : (root.bar ? root.bar.barForeground : Commons.Color.foreground)',
    ]);
  });
});
