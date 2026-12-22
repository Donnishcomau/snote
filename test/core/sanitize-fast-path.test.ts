import { describe, expect, it } from 'vitest';
import { INVISIBLE_FORMAT, KEPT_FLAG } from '../../src/core/invisible';
import { sanitizeForTerminal } from '../../src/core/sanitize';

const ESC = '\u001b';
const REF_CSI_OR_OSC = new RegExp(
  ESC + '\\[[\\d?;]*[@-~]' +
    '|' + ESC + '\\](?:[^' + ESC + '\u0007]|' + ESC + '\\\\)*' +
    '(?:\u0007|' + ESC + '\\\\)',
  'g',
);
const REF_ANY_ESC_PAIR = new RegExp(ESC + '.', 'g');
const REF_CONTROL_BYTES = /[\u0080-\u009f\x00-\x08\x0b-\x1f\x7f]/g;
const REF_VARIATION_SELECTORS = /[\uFE0F\uFE0E]/g;
const REF_BIDI_INVISIBLES = new RegExp(`(${KEPT_FLAG.source})|(?!\\u200D)${INVISIBLE_FORMAT.source}`, 'gu');

function referenceSanitize(s: string): string {
  return s
    .replace(REF_CSI_OR_OSC, '')
    .replace(REF_ANY_ESC_PAIR, '')
    .replace(REF_CONTROL_BYTES, '')
    .replace(REF_BIDI_INVISIBLES, (_m, flag?: string) => flag ?? '')
    .replace(REF_VARIATION_SELECTORS, '');
}

describe('sanitizeForTerminal ASCII fast-path equivalence', () => {
  it('1: matches reference output for every single byte 0x00..0xFF both alone and embedded in printable ASCII', () => {
    for (let code = 0; code <= 0xff; code++) {
      const ch = String.fromCharCode(code);
      expect(sanitizeForTerminal(ch), `U+${code.toString(16).padStart(4, '0')}`).toBe(referenceSanitize(ch));
      const wrapped = `prefix ${ch} suffix`;
      expect(sanitizeForTerminal(wrapped), `wrapped U+${code.toString(16).padStart(4, '0')}`).toBe(
        referenceSanitize(wrapped),
      );
    }
  });

  it('2: pure printable ASCII with TAB and LF returns untouched, while CR, DEL, NUL, BEL, VT, FF, ESC, and C1 are stripped', () => {
    const safe = 'Hello, World! 0123456789\t\n~`!@#$%^&*()_+-=[]{}|;:\'",.<>?/\\';
    expect(sanitizeForTerminal(safe)).toBe(safe);
    expect(sanitizeForTerminal('')).toBe('');

    const dangerous = [
      'a\x00b',
      'a\x07b',
      'a\x08b',
      'a\x0bb',
      'a\x0cb',
      'a\rb',
      'a\x1fb',
      'a\x7fb',
      'a\u0080b',
      'a\u009bb',
      'a\u009fb',
      '\x1b[31mred\x1b[0m',
      '\x1b]8;;https://evil\x07click\x1b]8;;\x07',
      '\x1b]0;st-term\x1b\\ok',
      '\x1b[31unterminated',
    ];
    for (const s of dangerous) {
      expect(sanitizeForTerminal(s), JSON.stringify(s)).toBe(referenceSanitize(s));
    }
  });

  it('3: bidi controls, variation selectors, ZWJ emoji, kept subdivision flags, and Unicode prose match reference exactly', () => {
    const samples = [
      'report\u202Edm.exe',
      'a\u061Cb\u200Bc\u200Cd\u200Ee\u200Ff',
      'x\u202A\u202B\u202C\u202D\u2066\u2067\u2068\u2069y',
      'line1\u2028line2\u2029line3',
      'heart ❤️ and text ❤\uFE0E',
      'family 👨‍👩‍👧‍👦 keeps ZWJ',
      'flags 🏴󠁧󠁢󠁥󠁮󠁧󠁿 🏴󠁧󠁢󠁳󠁣󠁴󠁿 🏴󠁧󠁢󠁷󠁬󠁳󠁿 kept',
      'hidden tag \u{1F3F4}\u{E0061}\u{E0062}\u{E007F} stripped',
      'soft\u00ADhyphen and BOM\uFEFF',
      '中文 日本語 한국어 café naïve',
    ];
    for (const s of samples) {
      expect(sanitizeForTerminal(s), JSON.stringify(s)).toBe(referenceSanitize(s));
    }
  });
});
