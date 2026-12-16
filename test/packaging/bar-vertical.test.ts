// #1037: BarWidget.qml sizes its slot for a vertical Omarchy bar using
// root.vertical and root.barSize, so the Omarchy plugin marketplace QML check
// finds vertical-bar handling.

import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { verifyPin } from '../helpers/omarchy-pin';

const text = (): string => readFileSync(join(process.cwd(), 'BarWidget.qml'), 'utf8');

// The marketplace rule's pattern for vertical-bar handling in a bar widget.
const VERTICAL_SUPPORT = /\bvertical\b|\bbarSize\b|\bfixedEdge\b/;

// Remove line comments, block comments and string literals before matching,
// matching what the marketplace QML check inspects.
const stripCommentsAndStrings = (source: string): string =>
  source.replace(
    /\/\*[\s\S]*?\*\/|\/\/[^\n]*|'(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"|`(?:\\.|[^`\\])*`/g,
    ' ',
  );

describe('#1037 BarWidget.qml handles vertical Omarchy bars', () => {
  it('1: WHEN the rule pattern is tried on code only THEN implicitWidth: root.vertical ? root.barSize : w matches and comments or strings do not', () => {
    expect(VERTICAL_SUPPORT.test(stripCommentsAndStrings('implicitWidth: root.vertical ? root.barSize : w'))).toBe(true);
    expect(VERTICAL_SUPPORT.test(stripCommentsAndStrings('// root.vertical'))).toBe(false);
    expect(VERTICAL_SUPPORT.test(stripCommentsAndStrings('/* root.barSize */'))).toBe(false);
    expect(VERTICAL_SUPPORT.test(stripCommentsAndStrings('text: "vertical"'))).toBe(false);
    expect(VERTICAL_SUPPORT.test(stripCommentsAndStrings("text: 'barSize'"))).toBe(false);
    expect(VERTICAL_SUPPORT.test(stripCommentsAndStrings('text: `fixedEdge`'))).toBe(false);
  });

  it('2: WHEN the widget root implicitWidth and implicitHeight lines of BarWidget.qml are read THEN they match the vertical-bar binding and unchanged height, one each', () => {
    const lines = text().split('\n');
    expect(lines.filter((line) => line.trimStart().startsWith('implicitWidth:'))).toEqual([
      '  implicitWidth: root.vertical ? root.barSize : button.implicitWidth',
    ]);
    expect(lines.filter((line) => line.trimStart().startsWith('implicitHeight:'))).toEqual([
      '  implicitHeight: button.implicitHeight',
    ]);
  });

  it('3: WHEN BarWidget.qml is read with comments and strings removed THEN the rule pattern matches', () => {
    expect(VERTICAL_SUPPORT.test(stripCommentsAndStrings(text()))).toBe(true);
  });

  // The base type our widget extends comes from the pinned Omarchy clone (test/fixtures/omarchy-pin.json): a missing pin
  // throws from verifyPin, as in the other pinned-Omarchy tests; nothing here skips on absence (Linux only, as they are).
  it.skipIf(process.platform !== 'linux')('4: WHEN the pinned Omarchy shell/Ui/BarWidget.qml is read THEN it declares `vertical` as bool and `barSize` as int, and every root.<name> the snote implicitWidth line reads is a property that base declares', () => {
    const base = readFileSync(join(verifyPin(), 'shell', 'Ui', 'BarWidget.qml'), 'utf8');
    const declared = new Map(
      [...base.matchAll(/^\s*(?:readonly\s+)?property\s+(\w+)\s+(\w+)\s*:/gm)].map((m) => [m[2], m[1]] as [string, string]),
    );
    expect(declared.get('vertical')).toBe('bool');
    expect(declared.get('barSize')).toBe('int');
    const widthLine = text().split('\n').find((line) => line.trimStart().startsWith('implicitWidth:')) ?? '';
    const read = [...widthLine.matchAll(/\broot\.(\w+)/g)].map((m) => m[1]);
    expect(read).toEqual(['vertical', 'barSize']);
    for (const name of read) expect(declared.has(name), `root.${name} is not declared by the pinned base`).toBe(true);
  });
});
