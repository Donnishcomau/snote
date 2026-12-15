/**
 * #1113 (0.2.14): a bash `[[ $x =~ re ]]` check compiles `re` with the C library's regex, and in a UTF-8 locale on glibc
 * a range such as `[0-9]` there also takes non-ASCII digits (fullwidth, Arabic-Indic, superscript), so a version, tag,
 * sha or number check meant for ASCII passes text it should refuse. Every such check in the shell files under
 * packaging/ names its characters instead (`[0123456789]`, `[0123456789abcdef]`, the 52 letters).
 *
 * The scan walks every tracked file under packaging/ that is shell (a `.sh` name, a PKGBUILD, or a bash or sh first
 * line). Backslash-continued lines are joined first. It reads the operand after each `=~` and the value, quoted or not,
 * of each `<name>re=` or `<name>RE=` assignment, and flags a range whose two ends are both digits or letters (a
 * cross-kind range such as `[0-f]` too). A `=~` operand that is a variable must be a `<name>re` or `<name>RE` assigned in
 * the same file. In the quoted patterns of a sed or grep line it flags a letter range and any bracket that holds a range
 * next to other characters; a bracket that is only `[0-9]` or `[1-9]` passes. It reads the pattern of each `expr STRING :
 * PATTERN` and `expr match STRING PATTERN` (a basic regex the C library compiles, so locale dependent like `=~`) and flags
 * every range in it. The `:` may be written `':'`, `":"` or `\:`, and a leading `--` after `expr` is skipped (GNU expr
 * runs all of these the same way). An `expr` pattern that is a variable follows the `=~` rule. A `=~` operand or `expr`
 * pattern that is not exactly one such variable but expands one outside single quotes (`${p}x`, `"$p".*`, `$*`, `$@`,
 * `$(...)`, a backtick, or a variable beside literal single quotes inside double quotes, escaped quotes, quoted spaces or
 * concatenated quoted segments) is flagged too, because bash and expr compile the expanded text. Comment lines are skipped.
 *
 * Measured, not scanned (13 Dec 2026, bash 5.3 on glibc 2.44, en_US.UTF-8 and en_AU.UTF-8): bash `case`, `[[ == ]]`
 * and glob ranges (globasciiranges), gawk, grep -P, tr, and a lone `[0-9]` or `[1-9]` in GNU sed and grep take only
 * ASCII. GNU sed and grep letter ranges and combined sets (`[0-9a-f]`, `[A-Za-z0-9]`) take non-ASCII digits and letters.
 */
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const files = spawnSync('git', ['ls-files', '-z', '--', 'packaging'], { encoding: 'utf8' }).stdout.split('\0').filter(Boolean)
  .filter((f) => {
    if (/\.sh$/.test(f) || /(^|\/)PKGBUILD$/.test(f)) return true;
    let first = '';
    try { first = readFileSync(f, 'utf8').split('\n', 1)[0] ?? ''; } catch { return false; }
    return /^#!.*\b(bash|sh)\b/.test(first);
  });

const ASSIGN = /(?:^|[\s;])(?:(?:local|declare|readonly|typeset)\s+(?:-\w+\s+)*)?(\w*(?:re|RE))=('[^']*'|"[^"]*"|[^\s;]+)/g;
const unquote = (v: string) => (/^(['"]).*\1$/.test(v) ? v.slice(1, -1) : v);
const WORD_ATOM = `'[^']*'|"(?:[^"\\\\]|\\\\.)*"|\`(?:[^\`\\\\]|\\\\.)*\`|\\\\.|[^\\s;|&)\`'"\\\\]+`;
const WORD = `((?:${WORD_ATOM})+)`;
/** The `:` operator of expr, bare or written `':'`, `":"` or `\:`. */
const EXPR_OP = `(?::|':'|":"|\\\\:)`;
/** `expr [--] STRING : PATTERN` and `expr [--] match STRING PATTERN`: group 1 or group 2 is the pattern. */
const EXPR = new RegExp(`(?:^|[\\s|(;\`])expr\\s+(?:--\\s+)?(?:match\\s+${WORD.replace('(', '(?:')}\\s+${WORD}|${WORD.replace('(', '(?:')}\\s+${EXPR_OP}\\s+${WORD})`, 'g');

/** The words after each `=~` on one (joined) line. */
function eqOperands(line: string): string[] {
  const out: string[] = [];
  for (let i = line.indexOf('=~'); i >= 0; i = line.indexOf('=~', i + 2)) {
    let j = i + 2;
    while (line[j] === ' ' || line[j] === '\t') j++;
    let k = j;
    let depth = 0;
    let quote = '';
    while (k < line.length) {
      const c = line[k];
      if (quote) {
        if (c === '\\' && quote !== "'") { k += 2; continue; }
        if (c === quote) quote = '';
        k++;
        continue;
      }
      if (c === '\\') { k += 2; continue; }
      if (c === "'" || c === '"' || c === '`') { quote = c; k++; continue; }
      if (c === '[') depth++;
      else if (c === ']' && depth > 0) depth--;
      else if ((c === ' ' || c === '\t') && depth === 0) break;
      k++;
    }
    out.push(line.slice(j, k));
  }
  return out;
}

const kind = (x: string) => (/[0-9]/.test(x) ? 1 : /[a-z]/.test(x) ? 2 : /[A-Z]/.test(x) ? 3 : 0);

/** The bodies of the bracket expressions of one regex, with character classes such as `[:space:]` taken out. */
function brackets(re: string): string[] {
  const out: string[] = [];
  for (let i = 0; i < re.length; i++) {
    if (re[i] === '\\') { i++; continue; }
    if (re[i] !== '[') continue;
    let j = i + 1;
    if (re[j] === '^') j++;
    if (re[j] === ']') j++;
    let body = '';
    while (j < re.length && re[j] !== ']') {
      if (re[j] === '[' && ':.='.includes(re[j + 1] ?? '')) {
        const end = re.indexOf(`${re[j + 1]}]`, j + 2);
        if (end < 0) break;
        j = end + 2;
        continue;
      }
      body += re[j];
      j++;
    }
    out.push(body);
    i = j;
  }
  return out;
}

/** The ranges in one bracket body whose two ends are both digits or letters. */
const rangesIn = (body: string) => {
  const found: string[] = [];
  for (let k = 1; k + 1 < body.length; k++) {
    const a = body[k - 1] as string;
    const b = body[k + 1] as string;
    if (body[k] === '-' && kind(a) !== 0 && kind(b) !== 0 && a <= b) found.push(`${a}-${b}`);
  }
  return found;
};
const ranges = (re: string) => brackets(re).flatMap(rangesIn);
/** An operand that expands a variable (`$name`, `${...}`, `$*`, `$@`), `$(...)` or a backtick outside single quotes: the shell builds the regex text. */
const expands = (op: string) =>
  /\$[{(\w*@]|`/.test(
    op.replace(/\\.|"(?:[^"\\]|\\.)*"|'[^']*'/g, (m) => (m[0] === '"' ? m.slice(1, -1).replace(/\\[$`\\"]/g, '') : '')),
  );

/** sed and grep: a letter range, or a range in a bracket that holds anything else, is not ASCII-only in GNU sed or grep. */
const sedGrepRanges = (pattern: string) =>
  brackets(pattern).flatMap((body) => {
    const r = rangesIn(body);
    if (r.length === 0) return [];
    if (r.length === 1 && kind(r[0]![0]!) === 1 && body === r[0]) return [];
    return r;
  });

function scan(text: string): string[] {
  const joined: [number, string][] = [];
  const raw = text.split('\n');
  for (let n = 0; n < raw.length; n++) {
    const start = n;
    let l = raw[n] as string;
    while (l.endsWith('\\') && n + 1 < raw.length) { n++; l = `${l.slice(0, -1)} ${raw[n]}`; }
    joined.push([start + 1, l]);
  }
  const code = joined.filter(([, l]) => !/^\s*#/.test(l));
  const assigned = new Set(code.flatMap(([, l]) => [...l.matchAll(ASSIGN)].map((m) => m[1] as string)));
  return code.flatMap(([n, l]) => {
    const hits: string[] = [];
    for (const op of eqOperands(l)) {
      const v = /^"?\$\{?(\w+)\}?"?$/.exec(op);
      if (v) { if (!/(re|RE)$/.test(v[1] as string) || !assigned.has(v[1] as string)) hits.push(`${n}: var $${v[1]}`); continue; }
      if (expands(op)) hits.push(`${n}: var-text`);
      hits.push(...ranges(op).map((r) => `${n}: ${r}`));
    }
    for (const m of l.matchAll(ASSIGN)) hits.push(...ranges(unquote(m[2] as string)).map((r) => `${n}: ${r}`));
    if (/(^|[\s|(;`])(sed|grep)\s/.test(l)) {
      for (const q of l.matchAll(/'([^']*)'|"((?:[^"\\]|\\.)*)"/g)) hits.push(...sedGrepRanges(q[1] ?? q[2] ?? '').map((r) => `${n}: sed/grep ${r}`));
    }
    for (const m of l.matchAll(EXPR)) {
      const pat = unquote((m[1] ?? m[2] ?? '') as string);
      const pv = /^\$\{?(\w+)\}?$/.exec(pat);
      if (pv) { if (!/(re|RE)$/.test(pv[1] as string) || !assigned.has(pv[1] as string)) hits.push(`${n}: expr var $${pv[1]}`); continue; }
      if (expands((m[1] ?? m[2] ?? '') as string)) hits.push(`${n}: expr var-text`);
      hits.push(...ranges(pat).map((r) => `${n}: expr ${r}`));
    }
    return hits;
  });
}

/** The one regex operand of the first line of `path` that holds `anchor`. */
const regexAt = (path: string, anchor: string) => {
  const line = readFileSync(path, 'utf8').split('\n').find((l) => l.includes(anchor));
  expect(line, `${path}: ${anchor}`).toBeDefined();
  const ops = [...eqOperands(line as string), ...[...(line as string).matchAll(ASSIGN)].map((m) => unquote(m[2] as string))].filter((o) => !o.startsWith('$') && !o.startsWith('"$'));
  expect(ops, `${path}: ${anchor}`).toHaveLength(1);
  return ops[0] as string;
};

describe('#1113 bash regex checks under packaging/ take ASCII characters only (0.2.14)', () => {
  it('1: WHEN the scanner reads planted lines THEN it flags ranges after `=~`, in quoted and unquoted `re=` values, on a continued `=~` line, a cross-kind range, a variable operand not assigned as a `re`, a letter or combined range in sed or grep, and a range in an `expr` pattern (`:` and `match` forms), and passes listed digits in an `expr` pattern, listed digits, `[^ -~]`, `[rwx-]`, `[[:space:]]`, a lone sed `[0-9]`, a comment and a usage text', () => {
    expect(scan('[[ $v =~ ^[0-9]+$ ]] || fail x')).toEqual(['1: 0-9']);
    expect(scan("  re='^v([0-9a-f]{40})$'")).toEqual(['1: 0-9', '1: a-f']);
    expect(scan('X_RE="^[A-Z_]+="; [[ $a =~ x ]]')).toEqual(['1: A-Z']);
    expect(scan('re=^[0-9]+$')).toEqual(['1: 0-9']);
    expect(scan("pat='^[0123456789]+$'\n[[ $v =~ $pat ]]")).toEqual(['2: var $pat']);
    expect(scan('if [[ $v =~ \\\n  ^[0-9]+$ ]]; then :; fi')).toEqual(['1: 0-9']);
    expect(scan('[[ $v =~ ^[0-f]+$ ]]')).toEqual(['1: 0-f']);
    expect(scan("sed -n 's#^\\([0-9a-f]\\{64\\}\\)  x#\\1#p' f")).toEqual(['1: sed/grep 0-9', '1: sed/grep a-f']);
    expect(scan("grep -E '^[a-z]+$' f")).toEqual(['1: sed/grep a-z']);
    expect(scan('expr "$v" : "[0-9a-f]*"')).toEqual(['1: expr 0-9', '1: expr a-f']);
    expect(scan("n=$(expr match \"$v\" '[A-Z]*')")).toEqual(['1: expr A-Z']);
    expect(scan("expr \"$v\" : '[0123456789]*'")).toEqual([]);
    expect(scan("re='^[0123456789]+$'\n[[ $v =~ $re ]]")).toEqual([]);
    expect(scan('[[ $a =~ ^[0123456789]+$ && $b =~ ^[^ -~]$ && $c =~ ^[rwx-]{9}[[:space:]]$ ]]')).toEqual([]);
    expect(scan("v=$(node --version | sed -n 's/^v\\([0-9][0-9]*\\).*/\\1/p')")).toEqual([]);
    expect(scan('  # [[ $v =~ ^[0-9]+$ ]] in a comment')).toEqual([]);
    expect(scan('echo "usage: install.sh [--dry-run|--remove]" >&2')).toEqual([]);
  });

  it('2: WHEN every tracked shell file under packaging/ is read THEN no `=~` operand, `re=` or `RE=` value, or sed or grep pattern holds a range that is not ASCII-only, and the walk read the four shipped packaging scripts', () => {
    for (const f of ['packaging/omarchy/setup', 'packaging/omarchy/bar-update', 'packaging/direct/install', 'packaging/aur/PKGBUILD']) {
      expect(files, f).toContain(f);
    }
    const hits = files.flatMap((f) => scan(readFileSync(f, 'utf8')).map((h) => `${f}:${h}`));
    expect(hits).toEqual([]);
  });

  it('3: WHEN the version, tag and header checks of setup, bar-update and the direct installer get text written with fullwidth, Arabic-Indic or superscript digits THEN each refuses it under C.UTF-8 and under the first wide UTF-8 locale the host has, and still takes the ASCII form', () => {
    const wide = ['en_US.UTF-8', 'en_US.utf8', 'en_GB.UTF-8', 'en_AU.UTF-8'].find(
      (loc) => spawnSync('bash', ['-c', `[[ $'\\uff11' =~ ^[0-9]$ ]]`], { env: { PATH: process.env.PATH, LC_ALL: loc }, timeout: 5000 }).status === 0,
    );
    const sha40 = 'a'.repeat(40);
    const cases: [string, string, string, string[]][] = [
      ['packaging/omarchy/setup', 'valid_version() {', '1.2.3', ['１.2.3', '1.٣.3', '1.2.³']],
      ['packaging/omarchy/bar-update', 'valid_version() {', '1.2', ['１.2', '1.٣']],
      ['packaging/omarchy/bar-update', "re='^refs/tags/v", 'refs/tags/v1.2.3', ['refs/tags/v１.2.3', 'refs/tags/v1.2.٣']],
      ['packaging/omarchy/bar-update', '[[ "$sha" =~', sha40, [`${'１'.repeat(40)}`]],
      ['packaging/direct/install', '$header =~', `${'b'.repeat(64)} 1.2.3`, [`${'b'.repeat(64)} １.2.3`, `${'１'.repeat(64)} 1.2.3`]],
      ['packaging/direct/install', '${L[0]} =~', `snote-assets 1.2.3 ${sha40}`, [`snote-assets 1.٣.3 ${sha40}`, `snote-assets 1.2.3 ${'１'.repeat(40)}`]],
      ['packaging/direct/install', '$base =~', 'http://127.0.0.1:8080', ['http://127.0.0.1:８080']],
    ];
    for (const loc of wide ? ['C.UTF-8', wide] : ['C.UTF-8']) {
      for (const [path, anchor, good, bad] of cases) {
        const re = regexAt(path, anchor);
        const run = (s: string) => spawnSync('bash', ['-c', '[[ $1 =~ $2 ]]', 'x', s, re], { env: { PATH: process.env.PATH, LC_ALL: loc }, timeout: 5000 }).status;
        expect(run(good), `${loc} ${path} ${good}`).toBe(0);
        for (const s of bad) expect(run(s), `${loc} ${path} ${s}`).toBe(1);
      }
    }
  }, 20000);

  it("4: WHEN the scanner reads `expr` lines with the colon written `':'`, `\":\"` or `\\:`, with a leading `--`, or with a pattern in a variable that is not an assigned `re` THEN it flags each, and passes the same forms with listed digits or an assigned `re` variable", () => {
    expect(scan(`expr "$v" ':' '[0-9]*'`)).toEqual(['1: expr 0-9']);
    expect(scan(`expr "$v" ":" "[a-f]*"`)).toEqual(['1: expr a-f']);
    expect(scan(`expr "$v" \\: '[0-9]*'`)).toEqual(['1: expr 0-9']);
    expect(scan(`expr -- "$v" : '[0-9]*'`)).toEqual(['1: expr 0-9']);
    expect(scan(`n=$(expr -- match "$v" '[A-Z]*')`)).toEqual(['1: expr A-Z']);
    expect(scan(`pat='[0-9]*'\nexpr "$v" : "$pat"`)).toEqual(['2: expr var $pat']);
    expect(scan('expr "$v" : "${pat}"')).toEqual(['1: expr var $pat']);
    expect(scan(`expr "$v" ':' '[0123456789]*'`)).toEqual([]);
    expect(scan(`expr -- "$v" \\: '[0123456789]*'`)).toEqual([]);
    expect(scan(`numre='[0123456789]*'\nexpr "$v" : "$numre"`)).toEqual([]);
  });

  it('5: WHEN a `=~` operand or an `expr` pattern joins a variable with other text, or holds `$(...)` or a backtick, THEN the scanner flags it (an assigned `re` included), and passes the same text in single quotes and an exact assigned `re`', () => {
    expect(scan(`p='[a-f]'\n[[ $v =~ \${p}x ]]`)).toEqual(['2: var-text']);
    expect(scan(`p='[a-f]'\n[[ $v =~ "$p".* ]]`)).toEqual(['2: var-text']);
    expect(scan(`p='[a-f]'\nexpr "$v" : "$p.*"`)).toEqual(['2: expr var-text']);
    expect(scan(`expr "$v" : "$(printf %s "$p")"`)).toEqual(['1: expr var-text']);
    expect(scan('[[ $v =~ `cat f`x ]]')).toEqual(['1: var-text']);
    expect(scan(`numre='[0123456789]'\n[[ $v =~ \${numre}+ ]]`)).toEqual(['2: var-text']);
    expect(scan(`[[ $v =~ '$p'x ]]`)).toEqual([]);
    expect(scan(`expr "$v" : '$p.*'`)).toEqual([]);
    expect(scan(`numre='[0123456789]+'\n[[ $v =~ \${numre} ]]`)).toEqual([]);
  });

  it('6: WHEN a `=~` operand or `expr` pattern holds single quotes inside double quotes, escaped quotes, `$*` or `$@`, concatenated quoted segments, a backtick word, or spaces inside double quotes THEN the scanner flags each, and passes single-quoted text, escaped `$`, safe double-quoted spaces, and `expr` inside outer backticks', () => {
    expect(scan(`expr "$v" : "x'$p'y"`)).toEqual(['1: expr var-text']);
    expect(scan(`[[ $v =~ \\'$p\\' ]]`)).toEqual(['1: var-text']);
    expect(scan(`expr "$v" : "$*"`)).toEqual(['1: expr var-text']);
    expect(scan(`expr "$v" : "$@"`)).toEqual(['1: expr var-text']);
    expect(scan(`expr "$v" : 'x'"$p"`)).toEqual(['1: expr var-text']);
    expect(scan(`numre='[0123456789]'\nexpr "$v" : "$numre"'[a-z]'`)).toEqual(['2: expr var-text', '2: expr a-z']);
    expect(scan('expr "$v" : `cmd`')).toEqual(['1: expr var-text']);
    expect(scan(`[[ $v =~ x"a b"$p ]]`)).toEqual(['1: var-text']);
    expect(scan(`expr "$v" : 'x"$p"y'`)).toEqual([]);
    expect(scan(`[[ $v =~ x"a b"y ]]`)).toEqual([]);
    expect(scan(`expr "$v" : "x\\$p"`)).toEqual([]);
    expect(scan(`[[ $v =~ \\$p ]]`)).toEqual([]);
    expect(scan("n=`expr \"$v\" : '[0123456789]*'`")).toEqual([]);
    expect(scan("n=`expr \"$v\" : '[0-9]*'`")).toEqual(['1: expr 0-9']);
  });
});
