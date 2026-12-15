/**
 * #1019 (; code scanning rule js/disabling-certificate-validation): no tracked file turns
 * TLS certificate checks off. Each form is one row in RULES: any line of a file whose kind is in the
 * row's `kinds` and that matches `hit` is flagged. Adding a new form is adding a row.
 *
 * The scan walks tracked files (`git ls-files -z`), the set the repo ships; REACH names files the
 * walk must read. ALLOW holds the one permitted file and rule (`test/cli/endpoint-check.test.ts` on
 * `env stub`, which drives the startup warning in `src/core/endpoint-check.ts` and opens no TLS
 * connection). Tests needing an https stand-in use `test/helpers/pinned-tls.ts`.
 *
 * Named residuals (outside this line-based guard): computed property names (`env[k]` or Reflect.set),
 * a variable spread into a child env, a call split across multiple lines, and non-Node tools
 * (`curl -k`, Python ssl contexts, npm strict-ssl).
 */
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { basename, extname } from 'node:path';
import { describe, expect, it } from 'vitest';

type Kind = 'code' | 'script';
type Rule = { name: string; kinds: Kind[]; hit: RegExp };

const ENV = 'NODE_TLS_REJECT_UNAUTHORIZED';

const RULES: Rule[] = [
  {
    name: 'env write',
    kinds: ['code', 'script'],
    hit: new RegExp(`\\benv(?:iron)?(?:\\.|\\[\\s*['"\`])${ENV}['"\`]?\\s*\\]?\\s*(?:\\|\\||\\?\\?|&&)?=(?!=)`),
  },
  {
    name: 'env stub',
    kinds: ['code'],
    hit: new RegExp(`\\bstubEnv\\(\\s*['"\`]${ENV}['"\`]`),
  },
  {
    name: 'env object',
    kinds: ['code', 'script'],
    hit: new RegExp(`['"\`]?\\b${ENV}['"\`]?\\s*:\\s*['"\`]?0\\b`),
  },
  {
    name: 'shell env',
    kinds: ['script'],
    hit: new RegExp(`(?:^|[\\s;&|@('"\`])${ENV}=['"]?0\\b`),
  },
  {
    name: 'reject false',
    kinds: ['code', 'script'],
    hit: /\brejectUnauthorized['"`]?\s*[:=]\s*(?:false|0)\b/,
  },
];

const ALLOW = [{ path: 'test/cli/endpoint-check.test.ts', rule: 'env stub' }];

const REACH = [
  'src/core/endpoint-check.ts',
  'test/cli/endpoint-check.test.ts',
  'test/helpers/pinned-tls.ts',
  'test/tui/blog-send-bound-note.test.tsx',
  'test/tui/blog-send-late-load.test.tsx',
  'Makefile',
  '.github/workflows/check.yml',
  'packaging/omarchy/setup',
  'scripts/vendor.sh',
];

const CODE_EXTS = new Set(['.ts', '.tsx', '.mts', '.cts', '.js', '.mjs', '.cjs', '.qml']);
const SCRIPT_EXTS = new Set(['.sh', '.bash', '.yml', '.yaml', '.json', '.desktop', '.py', '.mk']);

/** Classify a tracked file by extension, filename, or shebang; undefined means not scanned. */
export function kindOf(path: string, text: string): Kind | undefined {
  const ext = extname(path);
  if (CODE_EXTS.has(ext)) return 'code';
  if (SCRIPT_EXTS.has(ext) || basename(path) === 'Makefile') return 'script';
  if (ext === '' && text.startsWith('#!')) return 'script';
  return undefined;
}

/** Return `<rule> <line>: <trimmed line>` for every line in `text` matched by RULES for `kind`. */
export function flag(kind: Kind, text: string): string[] {
  const out: string[] = [];
  text.split('\n').forEach((rawLine, idx) => {
    for (const rule of RULES) {
      if (rule.kinds.includes(kind) && rule.hit.test(rawLine)) {
        out.push(`${rule.name} ${idx + 1}: ${rawLine.trim()}`);
      }
    }
  });
  return out;
}

function trackedFiles(): string[] {
  const result = spawnSync('git', ['ls-files', '-z'], {
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
  });
  if (result.status !== 0) {
    throw new Error(`git ls-files failed: ${result.stderr}`);
  }
  return result.stdout.split('\0').filter((p) => p !== '');
}

function scanRepo(): { read: Set<string>; hits: Map<string, string[]> } {
  const read = new Set<string>();
  const hits = new Map<string, string[]>();
  for (const path of trackedFiles()) {
    let text: string;
    try {
      text = readFileSync(path, 'utf8');
    } catch (err) {
      const code = (err as NodeJS.ErrnoException).code;
      if (code === 'ENOENT' || code === 'EISDIR') continue;
      throw err;
    }
    const kind = kindOf(path, text);
    if (kind === undefined) continue;
    read.add(path);
    const found = flag(kind, text);
    if (found.length > 0) hits.set(path, found);
  }
  return { read, hits };
}

// Placeholders `@E` and `@R` keep this guard file from flagging its own fixture lines.
const expand = (t: string): string =>
  t.replaceAll('@E', ENV).replaceAll('@R', 'reject' + 'Unauthorized');

const HITS: [Kind, string][] = ([
  ['code', "  if (opts.https) process.env.@E = '0';"],
  ['code', "  process.env.@E = '0';"],
  ['code', "process.env['@E'] = '0';"],
  ['code', "process.env.@E ||= '0';"],
  ['code', "process.env.@E ??= '0';"],
  ['code', "process.env.@E &&= '0';"],
  ['code', "    vi.stubEnv('@E', '0');"],
  ['code', "spawn('node', [cli], { env: { ...process.env, @E: '0' } });"],
  ['code', 'const agent = new Agent({ @R: false });'],
  ['code', "https.request(url, { ca, '@R': false });"],
  ['script', 'export @E=0'],
  ['script', '  run: @E=0 npx vitest run'],
  ['script', "\t@@E='0' node dist/snote-main.js"],
  ['script', "os.environ['@E'] = '0'"],
] as [Kind, string][]).map(([k, t]) => [k, expand(t)]);

const CLEAN: [Kind, string][] = ([
  ['code', "  if (env.@E === '0') {"],
  ['code', "      'warning: @E=0 turns off certificate checks for login and sync'"],
  ['code', ' * `@E=0` silently disables certificate checks'],
  ['code', "    const banned = ['@R', '@E', 'checkServerIdentity', 'token', 'username'];"],
  ['code', '      @R: true,'],
  ['script', "echo 'unset @E'"],
] as [Kind, string][]).map(([k, t]) => [k, expand(t)]);

describe('#1019 no tracked file turns TLS certificate checks off', () => {
  it("1: WHEN every tracked code and script file is read THEN no line matches a RULES row except ALLOW's file on ALLOW's row", () => {
    const { hits } = scanRepo();
    const isAllowed = (path: string, hit: string): boolean =>
      ALLOW.some((entry) => entry.path === path && hit.startsWith(`${entry.rule} `));
    const violations = [...hits].flatMap(([path, list]) =>
      list.filter((h) => !isAllowed(path, h)).map((h) => `${path}: ${h}`),
    );
    expect(violations).toEqual([]);
  });

  it('2: WHEN the scan runs THEN ALLOW is exactly test/cli/endpoint-check.test.ts on `env stub` and that file still matches it', () => {
    const { hits } = scanRepo();
    expect(ALLOW).toEqual([{ path: 'test/cli/endpoint-check.test.ts', rule: 'env stub' }]);
    const stale = ALLOW.filter(
      (entry) => !(hits.get(entry.path) ?? []).some((h) => h.startsWith(`${entry.rule} `)),
    );
    expect(stale).toEqual([]);
  });

  it('3: WHEN all 14 HITS lines and 6 CLEAN lines are checked THEN every HITS line is flagged and no CLEAN line is', () => {
    expect(HITS.length).toBe(14);
    expect(CLEAN.length).toBe(6);
    expect(HITS.filter(([k, l]) => flag(k, l).length === 0).map(([, l]) => l)).toEqual([]);
    expect(CLEAN.filter(([k, l]) => flag(k, l).length > 0).map(([, l]) => l)).toEqual([]);
  });

  it('4: WHEN the scan runs THEN every REACH file was read', () => {
    const { read } = scanRepo();
    expect(REACH.filter((path) => !read.has(path))).toEqual([]);
  });
});
