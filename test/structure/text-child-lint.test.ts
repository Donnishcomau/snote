import { existsSync, globSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { pathToFileURL } from 'node:url';
import { ESLint } from 'eslint';
import escapeRegExp from 'lodash/escapeRegExp';
import * as ts from 'typescript';
import { describe, expect, it } from 'vitest';

type Entry = { file: string; expr: string; source: string; proof: string };

const RULE = 'snote-text/child';
const FILES = ['src/**/*.{ts,tsx}'];
const eslint = new ESLint({ cwd: process.cwd() });
const emptyAllowlist = new ESLint({ cwd: process.cwd(), overrideConfig: [{ files: FILES, rules: { [RULE]: ['error', { allowlist: [] }] } }] });
const srcFiles = () => (globSync('src/**/*.{ts,tsx}') as string[]).sort();
async function count(code: string, file = 'src/tui/zz-scratch.tsx'): Promise<number> {
  const [res] = await eslint.lintText(code, { filePath: join(process.cwd(), file) });
  return res.messages.filter((m) => m.ruleId === RULE).length;
}
async function emptyHits(code: string, file: string): Promise<string[]> {
  const [res] = await emptyAllowlist.lintText(code, { filePath: join(process.cwd(), file) });
  expect(res.messages.filter((m) => m.fatal), code).toEqual([]);
  return res.messages.filter((m) => m.ruleId === RULE).map((m) => m.message);
}
/** Call sites of `setInk` under src. The declaration `export function setInk` is not a call. */
function setInkCallers(): string[] {
  const hits: string[] = [];
  for (const f of srcFiles()) {
    const text = readFileSync(f, 'utf8');
    const kind = f.endsWith('.tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS;
    const sf = ts.createSourceFile(f, text, ts.ScriptTarget.Latest, true, kind);
    let n = 0;
    const visit = (node: ts.Node): void => {
      if (ts.isCallExpression(node)) {
        const e = node.expression;
        const name = ts.isIdentifier(e) ? e.text : ts.isPropertyAccessExpression(e) ? e.name.text : '';
        if (name === 'setInk') n += 1;
      }
      ts.forEachChild(node, visit);
    };
    visit(sf);
    if (n > 0) hits.push(f);
  }
  return hits;
}
const HEAD = "import { Text } from 'ink';\nimport { sanitizeForTerminal } from '../core/sanitize';\nimport { standInText } from './standin';\n";
const wrap = (jsx: string) => `${HEAD}export const A = (x: string, c: boolean) => ${jsx};\n`;
// the operands of an entry's expression: identifiers that are not a member name or an object key, minus a few globals
const OPERAND_IGNORE = new Set(['Array', 'Math', 'undefined', 'length', 'null', 'true', 'false', 'from', 'max']);
function operands(expr: string): string[] {
  const bare = expr.replace(/'(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*"|`(?:[^`\\]|\\.)*`/g, "''");
  return [...new Set([...bare.matchAll(/(?<![.\w$])[A-Za-z_$][\w$]*(?![\w$])(?!\s*:)/g)].map((m) => m[0]))].filter((w) => !OPERAND_IGNORE.has(w));
}

// #641 (CodeQL js/incomplete-sanitization): an operand goes into the RegExp with every metacharacter escaped, not only `$`
const namesOperand = (source: string, w: string): boolean => new RegExp(`(^|[^\\w$])${escapeRegExp(w)}([^\\w$]|$)`).test(source);

describe('#419 Text children: fails on any raw expression child of <Text> under src', () => {
  it('1: WHEN every .ts and .tsx file under `src` is linted with the repo config THEN no file has an error of `snote-text/child`, and the effective config of every one of them has noInlineConfig `true` and `snote-text/child` at `error`', async () => {
    const files = srcFiles();
    expect(files.length).toBeGreaterThan(50);
    expect(files.some((f) => f.startsWith('src/cli/'))).toBe(true);
    const results = await eslint.lintFiles(files);
    const found = results.flatMap((r) => r.messages.filter((m) => m.ruleId === RULE).map((m) => `${relative(process.cwd(), r.filePath)}:${m.line}`));
    expect(found).toEqual([]);
    for (const f of files) {
      const cfg = (await eslint.calculateConfigForFile(f)) as { rules: Record<string, unknown[]>; linterOptions?: { noInlineConfig?: boolean } };
      expect(cfg.linterOptions?.noInlineConfig, f).toBe(true);
      expect(cfg.rules[RULE]?.[0], f).toBe(2);
    }
  }, 120000);

  it('2: WHEN every .ts and .tsx file under `src` is linted with the rule and an EMPTY allowlist THEN the set of reported (file, expression source text) pairs equals the set of allowlist entries exactly, it has at least `1` and at most `45` members, and every entry has a non-empty `source` and a `proof` that names a test file that exists and holds an it() title starting with the number the entry names', async () => {
    const { TEXT_CHILD_ALLOWLIST } = (await import(pathToFileURL(join(process.cwd(), 'eslint.text-child.mjs')).href)) as { TEXT_CHILD_ALLOWLIST: Entry[] };
    const results = await emptyAllowlist.lintFiles(srcFiles());
    const reported = new Set(results.flatMap((r) => r.messages.filter((m) => m.ruleId === RULE).map((m) => `${relative(process.cwd(), r.filePath)}\u0000${JSON.parse(m.message.slice(m.message.indexOf(': "') + 2)) as string}`)));
    const listed = new Set(TEXT_CHILD_ALLOWLIST.map((e) => `${e.file}\u0000${e.expr}`));
    expect([...reported].sort()).toEqual([...listed].sort());
    expect(TEXT_CHILD_ALLOWLIST.length).toBe(listed.size);
    expect(listed.size).toBeGreaterThanOrEqual(1);
    expect(listed.size).toBeLessThanOrEqual(45);
    for (const e of TEXT_CHILD_ALLOWLIST) {
      expect(Object.keys(e).sort(), e.expr).toEqual(['expr', 'file', 'proof', 'source']);
      expect(e.source.trim().length).toBeGreaterThan(0);
      const m = /^(\S+) (\d+)$/.exec(e.proof);
      expect(m, e.proof).not.toBeNull();
      expect(existsSync(m![1]), e.proof).toBe(true);
      expect(new RegExp(`\\bit\\(\\s*['"\`]${m![2]}:`).test(readFileSync(m![1], 'utf8')), e.proof).toBe(true);
      // C4: an expression holding `+`, a call or a computed member names every operand it uses in `source`
      if (/\+|\(|\[/.test(e.expr)) for (const w of operands(e.expr)) expect(namesOperand(e.source, w), `${e.expr}: source must name ${w}`).toBe(true);
    }
  }, 120000);

  it('3: WHEN `<Text>{note.title}</Text>` is linted as text with filePath `src/tui/zz-scratch.tsx`, alone and again with `// eslint-disable-next-line snote-text/child` on the line above THEN each run reports exactly `1` `snote-text/child` error', async () => {
    const body = 'export const A = (note: { title: string }) => <Text>{note.title}</Text>;\n';
    expect(await count(HEAD + body)).toBe(1);
    expect(await count(`${HEAD}// eslint-disable-next-line snote-text/child\n${body}`)).toBe(1);
  }, 60000);

  it('4 (pass-on-old): WHEN literals, a sanitiser call, a stand-in call and a const literal are the children THEN each reports `0` errors', async () => {
    for (const c of ["<Text>{'a'}</Text>", '<Text>{7}</Text>', '<Text>{sanitizeForTerminal(x)}</Text>', '<Text>{standInText(x)}</Text>', "<Text>{c ? 'a' : sanitizeForTerminal(x)}</Text>", "<Text>{c && 'a'}</Text>", "<Text>{'a' ?? 'b'}</Text>", '<Text>{/* note */}</Text>']) expect(await count(wrap(c)), c).toBe(0);
    expect(await count(`${HEAD}const HINT = 'Esc close';\nexport const A = () => <Text>{HINT}</Text>;\n`)).toBe(0);
    expect(await count("import fs = require('node:fs');\nconst { a } = fs;\nexport const A = [fs, a];\n")).toBe(0);
  }, 60000);

  it('5: WHEN raw forms are the children THEN each reports exactly `1` error', async () => {
    const cases = [
      wrap('<Text>{sanitizeForTerminal(x) + x}</Text>'),
      wrap('<Text>{({ title: x }).title}</Text>'),
      `${HEAD}declare function fn(x: string): string;\nexport const A = (x: string) => <Text>{fn(x)}</Text>;\n`,
      wrap('<Text>{`a ${x}`}</Text>'),
      `${HEAD}let HINT = 'a';\nexport const A = () => <Text>{HINT}</Text>;\n`,
      "import { Text } from 'ink';\nconst sanitizeForTerminal = (s: string) => s;\nexport const A = (x: string) => <Text>{sanitizeForTerminal(x)}</Text>;\n",
      "import { Text as T } from 'ink';\nexport const A = (x: { title: string }) => <T>{x.title}</T>;\n",
    ];
    for (const c of cases) expect(await count(c), c).toBe(1);
  }, 60000);

  it('6: WHEN a `children=` attribute or a spread object holding `children` is set on a <Text> THEN each reports exactly `1` error', async () => {
    for (const c of ['<Text children={x} />', '<Text {...{ children: x }} />', "<Text children='a' />", '<Text {...{ [x]: 1 }} />', '<Text {...{ ...{ children: x } }} />']) expect(await count(wrap(c)), c).toBe(1);
  }, 60000);

  it('7: WHEN a raw expression child sits inside a fragment, an element or a ?: && || branch lexically inside a <Text> THEN each reports exactly `1` error', async () => {
    const cases = ['<Text><>{x}</></Text>', '<Text><Foo>{x}</Foo></Text>', '<Text>{c ? <>{x}</> : null}</Text>', '<Text>{c && <Foo>{x}</Foo>}</Text>', "<Text>{'a' || <Foo>{x}</Foo>}</Text>", '<Text>{c ? null : <Foo><Bar>{x}</Bar></Foo>}</Text>', '<Text><Foo children={x} /></Text>'];
    for (const c of cases) expect(await count(wrap(c)), c).toBe(1);
    expect(await count(wrap("<Text><Foo>{'a'}</Foo>{c && <>{sanitizeForTerminal(x)}</>}</Text>"))).toBe(0);
  }, 60000);

  it('8: WHEN ink is imported by default or as a namespace, re-exported, or `Text` is copied to another name THEN each reports exactly `1` error', async () => {
    const cases = [
      "import Ink from 'ink';\nexport const A = Ink;\n",
      "import * as I from 'ink';\nexport const A = I;\n",
      "export { Text } from 'ink';\n",
      "export * from 'ink';\n",
      "import { Text } from 'ink';\nconst T = Text;\nexport const A = T;\n",
      "import { Text } from 'ink';\nlet T: unknown;\nT = Text;\nexport const A = T;\n",
      "import { Text } from 'ink';\nexport { Text };\n",
    ];
    for (const c of cases) expect(await count(c), c).toBe(1);
  }, 60000);

  it('9: WHEN `<Text>{x.title}</Text>` is linted as text with filePath `src/cli/zz-scratch.tsx` THEN it reports exactly `1` error, and the stand-in import is not accepted from another directory', async () => {
    expect(await count("import { Text } from 'ink';\nexport const A = (x: { title: string }) => <Text>{x.title}</Text>;\n", 'src/cli/zz-scratch.tsx')).toBe(1);
    expect(await count(HEAD + 'export const A = (x: string) => <Text>{standInText(x)}</Text>;\n', 'src/cli/zz-scratch.tsx')).toBe(1);
  }, 60000);
  it('10: WHEN namesOperand is asked whether `x c y` names `[c]`, `x a1 y` names `a\\d`, `x a\\d y` names `a\\d` and `x $c y` names `$c` THEN it answers `false`, `false`, `true` and `true`', () => {
    expect([namesOperand('x c y', '[c]'), namesOperand('x a1 y', 'a\\d'), namesOperand('x a\\d y', 'a\\d'), namesOperand('x $c y', '$c')]).toEqual([false, false, true, true]);
  });

  it('11: WHEN a raw `{p.raw}` child is linted with an empty allowlist through the ink-host holder THEN forms A to F are each reported, and Help\'s object destructure with a literal child is not', async () => {
    const help = 'src/tui/Help.tsx';
    const other = 'src/other/Foo.tsx';
    const forms: Array<[string, string, string]> = [
      ['A', "import { ink } from './ink-host'; const { Text } = ink; export const X = (p: { raw: string }) => <Text>{p.raw}</Text>;\n", help],
      ['B', "import { ink } from './ink-host'; const { Text: T } = ink; export const X = (p: { raw: string }) => <T>{p.raw}</T>;\n", help],
      ['C', "import { ink } from './ink-host'; const T = ink.Text; export const X = (p: { raw: string }) => <T>{p.raw}</T>;\n", help],
      ['D', "import { ink } from './ink-host'; export const X = (p: { raw: string }) => <ink.Text>{p.raw}</ink.Text>;\n", help],
      ['E', "import { ink } from './ink-host'; const { Text } = ink; const Y = Text; export const X = (p: { raw: string }) => <Y>{p.raw}</Y>;\n", help],
      ['F', "import { ink } from '../tui/ink-host'; const { Text } = ink; export const X = (p: { raw: string }) => <Text>{p.raw}</Text>;\n", other],
    ];
    for (const [name, code, file] of forms) {
      const hits = await emptyHits(code, file);
      expect(hits.length, name).toBeGreaterThan(0);
      if (name === 'E') expect(hits.some((m) => m.includes('Y = Text')), hits.join('\n')).toBe(true);
    }
    const quiet = "import { ink } from './ink-host';\nconst { Box, Text, useInput, useIsScreenReaderEnabled } = ink;\nexport const A = () => <Text>{'ok'}</Text>;\n";
    expect(await emptyHits(quiet, help)).toEqual([]);
  }, 60000);

  it('12: WHEN the ink-host `ink` binding is imported by default or as a namespace, re-exported, copied, passed, assigned, or loaded by dynamic import or require THEN each form is reported, including a specifier that resolves to src/tui/ink-host from another directory', async () => {
    const help = 'src/tui/Help.tsx';
    const other = 'src/other/Foo.tsx';
    const forms: Array<[string, string, string]> = [
      ['default import', "import ink from './ink-host';\nexport const A = ink;\n", help],
      ['namespace import', "import * as ink from './ink-host';\nexport const A = ink;\n", help],
      ['re-export named', "export { ink } from './ink-host';\n", help],
      ['re-export all', "export * from './ink-host';\n", help],
      ['export binding', "import { ink } from './ink-host';\nexport { ink };\n", help],
      ['export default binding', "import { ink } from './ink-host';\nexport default ink;\n", help],
      ['call argument', "import { ink } from './ink-host';\nexport const A = (f: (x: unknown) => void) => f(ink);\n", help],
      ['assignment', "import { ink } from './ink-host';\nlet x: unknown;\nx = ink;\nexport const A = x;\n", help],
      ['value copy', "import { ink } from './ink-host';\nconst T = ink;\nexport const A = T;\n", help],
      ['dynamic import', "export const A = import('./ink-host');\n", help],
      ['dynamic import from another directory', "export const A = import('../tui/ink-host');\n", other],
      ['require', "export const A = require('./ink-host');\n", help],
      ['require from another directory', "export const A = require('../tui/ink-host');\n", other],
      ['require with extension', "export const A = require('./ink-host.ts');\n", help],
    ];
    for (const [name, code, file] of forms) expect((await emptyHits(code, file)).length, name).toBeGreaterThan(0);
  }, 60000);

  it('13: WHEN every .ts and .tsx file under `src` is read THEN the only file that calls `setInk` is `src/tui/App.tsx`, and `src/tui/ink-host.ts` declares `setInk` without calling it', () => {
    expect(srcFiles()).toContain('src/tui/ink-host.ts');
    expect(setInkCallers()).toEqual(['src/tui/App.tsx']);
    expect(readFileSync('src/tui/ink-host.ts', 'utf8')).toContain('export function setInk');
  });
});
