/**
 * #170: a verified user's suggestion lands in Donnishcomau/snote with label `suggestion`.
 */
import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';
import { PassThrough } from 'node:stream';
import { afterAll, afterEach, beforeEach, describe, expect, it } from 'vitest';

import { main } from '../../src/cli/main';
import { PUBLIC_REPO, checkPublicClean, readOneLine, type GhResult, type GhRunner } from '../../src/core/public-log';
import { loadLocalNoteTexts, sanitizeInlineField } from '../../src/core/public-log-clean';
import {
  DAILY_SUGGEST_LIMIT,
  GH_LOGIN_RE,
  SUGGEST_LABEL,
  buildSuggestionIssue,
  checkSuggestLimit,
  fetchGhLogin,
  findSimilarOpenSuggestion,
  hasLocalSyncState,
  recordSuggestionSent,
  runPublicSuggest,
  similarityScore,
  utcDay,
} from '../../src/core/public-suggest';
import { saveState } from '../../src/core/persistence';
import { makeStore } from '../../src/core/store';
import { buildSplitDist, chunkGraph } from '../helpers/bundle-size';
import type { EntityId } from '@vendor/types';

const eid = (id: string): EntityId => id as unknown as EntityId;

const CLEAN_OPTS = {
  version: '0.2.16',
  hostname: 'test-workstation',
  homeDir: '/Users/alice',
  username: 'testuser',
};

function seedSyncState(dataDir: string, notes: Array<{ id: string; content: string; tags?: string[] }> = []): string {
  const acctDir = path.join(dataDir, 'acct-a1b2c3');
  fs.mkdirSync(acctDir, { recursive: true });
  const map = new Map<EntityId, unknown>();
  for (const n of notes) {
    map.set(eid(n.id), {
      content: n.content,
      tags: n.tags ?? [],
      creationDate: 1700000000,
      modificationDate: 1700000000,
      deleted: false,
      systemTags: [],
    });
  }
  const store = makeStore({ preloadedState: { data: { notes: map as never } } as never, stubClient: {} });
  saveState(store.getState(), acctDir);
  return acctDir;
}

function makeFakeGh(
  tmpRoot: string,
  behavior: {
    authExit?: number;
    userExit?: number;
    userStdout?: string;
    listJson?: string;
    listExit?: number;
    createExit?: number;
    createStdout?: string;
    commentExit?: number;
    commentStdout?: string;
  } = {},
): { binDir: string; callsFile: string; envFile: string } {
  const binDir = path.join(tmpRoot, 'bin');
  const callsFile = path.join(tmpRoot, 'gh-calls.log');
  const envFile = path.join(tmpRoot, 'gh-env.log');
  fs.mkdirSync(binDir, { recursive: true });
  const script = [
    '#!/bin/sh',
    `printf '%s\\n' "$*" >> '${callsFile}'`,
    `env > '${envFile}'`,
    'if [ "$1" = "auth" ] && [ "$2" = "status" ]; then',
    `  exit ${behavior.authExit ?? 0}`,
    'fi',
    'if [ "$1" = "api" ] && [ "$2" = "user" ]; then',
    `  printf '%s\\n' '${(behavior.userStdout ?? 'octocat').replaceAll("'", "'\\''")}'`,
    `  exit ${behavior.userExit ?? 0}`,
    'fi',
    'if [ "$1" = "issue" ] && [ "$2" = "list" ]; then',
    `  printf '%s' '${(behavior.listJson ?? '[]').replaceAll("'", "'\\''")}'`,
    `  exit ${behavior.listExit ?? 0}`,
    'fi',
    'if [ "$1" = "issue" ] && [ "$2" = "create" ]; then',
    `  printf '%s\\n' '${behavior.createStdout ?? 'https://github.com/Donnishcomau/snote/issues/301'}'`,
    `  exit ${behavior.createExit ?? 0}`,
    'fi',
    'if [ "$1" = "issue" ] && [ "$2" = "comment" ]; then',
    `  printf '%s\\n' '${behavior.commentStdout ?? 'https://github.com/Donnishcomau/snote/issues/88#issuecomment-7'}'`,
    `  exit ${behavior.commentExit ?? 0}`,
    'fi',
    'exit 1',
  ].join('\n');
  const ghPath = path.join(binDir, 'gh');
  fs.writeFileSync(ghPath, script, { mode: 0o755 });
  return { binDir, callsFile, envFile };
}

function makeAskQueue(answers: Array<string | null>): { ask: (p: string) => Promise<string | null>; prompts: string[] } {
  let idx = 0;
  const prompts: string[] = [];
  return {
    prompts,
    ask: async (p: string) => {
      prompts.push(p);
      return idx < answers.length ? answers[idx++] : null;
    },
  };
}

describe('#170 verified user suggestions', () => {
  let tmpRoot: string;
  let stateDir: string;
  let dataDir: string;
  const origPath = process.env.PATH;
  const origStateHome = process.env.XDG_STATE_HOME;

  beforeEach(() => {
    tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'snote-170-'));
    stateDir = path.join(tmpRoot, 'state');
    dataDir = path.join(tmpRoot, 'data');
    fs.mkdirSync(stateDir, { recursive: true });
    fs.mkdirSync(dataDir, { recursive: true });
  });

  afterEach(() => {
    process.env.PATH = origPath;
    if (origStateHome === undefined) delete process.env.XDG_STATE_HOME;
    else process.env.XDG_STATE_HOME = origStateHome;
    fs.rmSync(tmpRoot, { recursive: true, force: true });
  });

  it('AC1: asks one line, prints exact WYSIWYG sanitized preview, rejects n/empty/EOF/yes/multi-line/non-TTY with ZERO gh calls', async () => {
    seedSyncState(dataDir);
    const calls: string[][] = [];
    const runner: GhRunner = async (args) => {
      calls.push([...args]);
      return { ok: true, code: 0, stdout: '', stderr: '' };
    };

    // Rejects every non-exact confirmation answer with 0 gh calls, after showing exact preview
    for (const badConfirm of ['n', 'N', '', null, 'yes', 'YES', 'yy', 'y ', ' y', 'y\ny']) {
      const logs: string[] = [];
      const q = makeAskQueue(['Export notes to markdown files', badConfirm]);
      const res = await runPublicSuggest({
        ...CLEAN_OPTS, stateDir, dataDir, log: (t) => logs.push(t), ask: q.ask, runner,
      });
      expect(res.ok).toBe(true);
      expect(res.status).toBe('cancelled');
      expect(calls).toEqual([]);
      expect(q.prompts[0]).toContain('Suggestion (one line)');
      const out = logs.join('\n');
      expect(out).toContain('Title: Suggestion: Export notes to markdown files');
      expect(out).toContain('## Suggestion');
      expect(out).toContain('## Triage');
      expect(out).toContain('- source: snote --suggest');
      expect(out).toContain('- version: 0.2.16');
    }

    // Rejects empty, whitespace, comment-only, EOF, and multi-line suggestion inputs (0 gh calls)
    for (const badText of [null, '', '   ', '<!-- hidden -->', 'first line\nsecond line', 'first line\r\nsecond line', 'first\rsecond']) {
      const q = makeAskQueue([badText, 'y']);
      const res = await runPublicSuggest({
        ...CLEAN_OPTS, stateDir, dataDir, log: () => undefined, ask: q.ask, runner,
      });
      expect(res.status).toBe('cancelled');
      expect(calls).toEqual([]);
    }

    // Rejects multi-line paste on stream input and accepts clean single-line stream input + 'y'
    const pasteStream = new PassThrough();
    const pastePending = runPublicSuggest({
      ...CLEAN_OPTS, stateDir, dataDir, log: () => undefined, input: pasteStream, runner,
    });
    pasteStream.write('add dark theme\nsecond pasted line\n');
    pasteStream.end();
    expect((await pastePending).status).toBe('cancelled');
    expect(calls).toEqual([]);

    // Rejects non-TTY stdin when neither ask nor input is injected
    const origIsTTY = Object.getOwnPropertyDescriptor(process.stdin, 'isTTY');
    Object.defineProperty(process.stdin, 'isTTY', { value: false, configurable: true });
    try {
      const res = await runPublicSuggest({ ...CLEAN_OPTS, stateDir, dataDir, log: () => undefined, runner });
      expect(res.status).toBe('cancelled');
      expect(calls).toEqual([]);
    } finally {
      if (origIsTTY) Object.defineProperty(process.stdin, 'isTTY', origIsTTY);
      else delete (process.stdin as { isTTY?: unknown }).isTTY;
    }

    // WYSIWYG sanitization: strips control/bidi/HTML comments/angle brackets/triple backticks, neutralizes @mentions (**@user**, ~~@user~~, /@bob, -@bob, !@bob, |@bob|) and #123
    const built = buildSuggestionIssue(
      'Fix \u001b[31mcolor\u001b[0m \u202e<!-- c --> <b>tag</b> ```fence``` ping @someone **@bold** ~~@strike~~ /@bob -@bob !@bob |@bob| and #42',
      { version: '0.2.16', login: 'octocat' },
    );
    expect(built.text).not.toContain('\u001b');
    expect(built.text).not.toContain('\u202e');
    expect(built.text).not.toContain('<!--');
    expect(built.text).not.toContain('<b>');
    expect(built.text).not.toContain('```');
    expect(built.text).toContain('[at]someone');
    expect(built.text).toContain('**[at]bold**');
    expect(built.text).toContain('~~[at]strike~~');
    expect(built.text).toContain('/[at]bob');
    expect(built.text).toContain('-[at]bob');
    expect(built.text).toContain('![at]bob');
    expect(built.text).toContain('|[at]bob|');
    expect(built.text).toContain('# 42');
    expect(built.body).toContain('- submitted-by: octocat');
    expect(sanitizeInlineField('x'.repeat(500), 200).length).toBe(200);

    // M1: 200-char boundary WYSIWYG idempotence (trailing space after slice is trimmed)
    const boundaryInput = `${'a'.repeat(199)} b`;
    const once = sanitizeInlineField(boundaryInput, 200);
    expect(once).toBe('a'.repeat(199));
    expect(sanitizeInlineField(once, 200)).toBe(once);
    const previewBoundary = buildSuggestionIssue(boundaryInput, { version: '0.2.16' });
    const rebuiltBoundary = buildSuggestionIssue(previewBoundary.text, { version: '0.2.16', login: 'octocat' });
    expect(rebuiltBoundary.text).toBe(previewBoundary.text);
    expect(rebuiltBoundary.title).toBe(previewBoundary.title);

    // F1: readOneLine rejects single-chunk line exceeding maxBytes BEFORE checking '\n', and promptLine enforces maxBytes
    const overStream = new PassThrough();
    const overLine = readOneLine(overStream, 64);
    overStream.write(`${'a'.repeat(500)}\n`);
    overStream.end();
    expect(await overLine).toBeNull();

    const overAskRes = await runPublicSuggest({
      ...CLEAN_OPTS, stateDir, dataDir, log: () => undefined,
      ask: makeAskQueue(['x'.repeat(2049), 'y']).ask, runner,
    });
    expect(overAskRes.status).toBe('cancelled');
    expect(calls).toEqual([]);
  });

  it('AC2: refuses unverified users (missing/symlinked local sync state -> 0 gh calls; missing/unauthed/invalid gh -> creates nothing)', async () => {
    const calls: string[][] = [];
    const runner: GhRunner = async (args) => {
      calls.push([...args]);
      return { ok: true, code: 0, stdout: '', stderr: '' };
    };

    // Empty dataDir -> 0 gh calls, verify first
    const logsEmpty: string[] = [];
    const rEmpty = await runPublicSuggest({
      ...CLEAN_OPTS, stateDir, dataDir, log: (t) => logsEmpty.push(t), ask: makeAskQueue(['Add vim marks', 'y']).ask, runner,
    });
    expect(rEmpty.ok).toBe(false);
    expect(rEmpty.status).toBe('unverified');
    expect(logsEmpty.join('\n')).toContain('verify first: run snote and sign in to sync at least once');
    expect(calls).toEqual([]);

    // Root-only state.json (no account folder) does not count
    fs.writeFileSync(path.join(dataDir, 'state.json'), '{}');
    expect(hasLocalSyncState(dataDir)).toBe(false);

    // Symlinked dataDir (including trailing slash / dot) fails closed
    const realData = path.join(tmpRoot, 'real-data');
    fs.mkdirSync(realData, { recursive: true });
    seedSyncState(realData);
    const symData = path.join(tmpRoot, 'sym-data');
    fs.symlinkSync(realData, symData);
    expect(hasLocalSyncState(symData)).toBe(false);
    expect(hasLocalSyncState(`${symData}/`)).toBe(false);
    expect(hasLocalSyncState(`${symData}/.`)).toBe(false);
    expect(loadLocalNoteTexts(`${symData}/`).ok).toBe(false);
    expect(loadLocalNoteTexts(`${symData}/.`).ok).toBe(false);

    // Symlinked account subfolder fails closed
    const dataWithSymSub = path.join(tmpRoot, 'data-sym-sub');
    fs.mkdirSync(dataWithSymSub, { recursive: true });
    const realAcct = path.join(realData, 'acct-a1b2c3');
    fs.symlinkSync(realAcct, path.join(dataWithSymSub, 'acct-link'));
    expect(hasLocalSyncState(dataWithSymSub)).toBe(false);

    // Symlinked state.json inside real account folder fails closed
    const dataWithSymState = path.join(tmpRoot, 'data-sym-state');
    const subDir = path.join(dataWithSymState, 'acct-sym');
    fs.mkdirSync(subDir, { recursive: true });
    fs.symlinkSync(path.join(realAcct, 'state.json'), path.join(subDir, 'state.json'));
    expect(hasLocalSyncState(dataWithSymState)).toBe(false);

    // Empty, corrupt, non-object, and oversized state.json fail closed (F3)
    const dataBadState = path.join(tmpRoot, 'data-bad-state');
    const badSub = path.join(dataBadState, 'acct-bad');
    fs.mkdirSync(badSub, { recursive: true });
    for (const badState of ['', '{not-valid-json', '[]', 'null', '123', '"hello"']) {
      fs.writeFileSync(path.join(badSub, 'state.json'), badState);
      expect(hasLocalSyncState(dataBadState), badState).toBe(false);
    }
    fs.writeFileSync(path.join(badSub, 'state.json'), '{not-valid-json');
    const logsCorrupt: string[] = [];
    const rCorrupt = await runPublicSuggest({
      ...CLEAN_OPTS, stateDir, dataDir: dataBadState, log: (t) => logsCorrupt.push(t),
      ask: makeAskQueue(['Add vim marks', 'y']).ask, runner,
    });
    expect(rCorrupt.ok).toBe(false);
    expect(rCorrupt.status).toBe('unverified');
    expect(logsCorrupt.join('\n')).toContain('verify first: run snote and sign in to sync at least once');
    expect(calls).toEqual([]);

    // Real sync state present, but gh missing (ENOENT) -> verify first: run 'gh auth login'
    seedSyncState(dataDir);
    const emptyBin = path.join(tmpRoot, 'empty-bin');
    fs.mkdirSync(emptyBin, { recursive: true });
    process.env.PATH = emptyBin;
    const logsNoGh: string[] = [];
    const rNoGh = await runPublicSuggest({
      ...CLEAN_OPTS, stateDir, dataDir, log: (t) => logsNoGh.push(t), ask: makeAskQueue(['Add vim marks', 'y']).ask,
    });
    expect(rNoGh.ok).toBe(false);
    expect(rNoGh.status).toBe('unverified');
    expect(logsNoGh.join('\n')).toContain("verify first: run 'gh auth login'");

    // gh present but unauthenticated -> verify first: run 'gh auth login', no issue create
    const unauthed = makeFakeGh(tmpRoot, { authExit: 1 });
    process.env.PATH = `${unauthed.binDir}${path.delimiter}${origPath ?? ''}`;
    const logsUnauth: string[] = [];
    const rUnauth = await runPublicSuggest({
      ...CLEAN_OPTS, stateDir, dataDir, log: (t) => logsUnauth.push(t), ask: makeAskQueue(['Add vim marks', 'y']).ask,
    });
    expect(rUnauth.ok).toBe(false);
    expect(rUnauth.status).toBe('unverified');
    expect(logsUnauth.join('\n')).toContain("verify first: run 'gh auth login'");
    expect(fs.readFileSync(unauthed.callsFile, 'utf8')).not.toContain('issue create');

    // Invalid GitHub login from `gh api user` fails closed
    for (const badLogin of ['', '-bad', 'bad-', 'bad login', '@evil', 'a'.repeat(40), 'ok\ninjected']) {
      expect(GH_LOGIN_RE.test(badLogin)).toBe(false);
      const rBad = await fetchGhLogin(async () => ({ ok: true, code: 0, stdout: badLogin, stderr: '' }));
      expect(rBad.ok).toBe(false);
    }
    expect((await fetchGhLogin(async () => ({ ok: true, code: 0, stdout: 'a\n', stderr: '' }))).login).toBe('a');
    expect((await fetchGhLogin(async () => ({ ok: true, code: 0, stdout: '{"login":"valid-user-1"}\n', stderr: '' }))).login).toBe('valid-user-1');
  });

  it('AC3: verified confirmed user creates Donnishcomau/snote issue with label suggestion and validated login (fake gh on PATH + CLI main)', async () => {
    seedSyncState(dataDir);
    const { binDir, callsFile, envFile } = makeFakeGh(tmpRoot, {
      userStdout: 'octo-user',
      listJson: '[]',
      createStdout: 'https://github.com/Donnishcomau/snote/issues/412',
    });
    process.env.PATH = `${binDir}${path.delimiter}${origPath ?? ''}`;
    process.env.XDG_STATE_HOME = stateDir;

    const logs: string[] = [];
    const q = makeAskQueue(['Add keyboard shortcut to jump to pinned notes', 'Y']);
    const exitCode = await main(['--suggest', '--data-dir', dataDir], { log: (t) => logs.push(t), ask: q.ask });
    expect(exitCode).toBe(0);

    const ghCalls = fs.readFileSync(callsFile, 'utf8');
    expect(ghCalls).toContain('auth status --hostname=github.com');
    expect(ghCalls).toContain('api user --jq=.login');
    expect(ghCalls).toContain(`issue list --repo=${PUBLIC_REPO} --state=open`);
    expect(ghCalls).toContain(`issue create --repo=${PUBLIC_REPO} --label=${SUGGEST_LABEL}`);
    expect(ghCalls).toContain('--title=Suggestion: Add keyboard shortcut to jump to pinned notes');
    expect(ghCalls).toContain('- submitted-by: octo-user');

    // Verify runGh scrubbed env invariants
    const ghEnv = fs.readFileSync(envFile, 'utf8');
    expect(ghEnv).toContain('GH_HOST=github.com');
    expect(ghEnv).toContain('GH_PROMPT_DISABLED=1');

    expect(logs.join('\n')).toContain('https://github.com/Donnishcomau/snote/issues/412');
  });

  it('AC3b: retries issue create ONCE without --label when repo lacks suggestion label, and never retries non-label errors', async () => {
    seedSyncState(dataDir);
    const labelCalls: string[][] = [];
    const labelFallbackRunner: GhRunner = async (args): Promise<GhResult> => {
      labelCalls.push([...args]);
      if (args[0] === 'auth') return { ok: true, code: 0, stdout: '', stderr: '' };
      if (args[0] === 'api') return { ok: true, code: 0, stdout: 'octocat\n', stderr: '' };
      if (args[1] === 'list') return { ok: true, code: 0, stdout: '[]', stderr: '' };
      if (args[1] === 'create' && args.includes(`--label=${SUGGEST_LABEL}`)) {
        return { ok: false, code: 1, stdout: '', stderr: "could not add label: 'suggestion' not found" };
      }
      if (args[1] === 'create') {
        return { ok: true, code: 0, stdout: 'https://github.com/Donnishcomau/snote/issues/413\n', stderr: '' };
      }
      return { ok: false, code: 1, stdout: '', stderr: 'unexpected' };
    };
    const logs: string[] = [];
    const res = await runPublicSuggest({
      ...CLEAN_OPTS, stateDir, dataDir, log: (t) => logs.push(t),
      ask: makeAskQueue(['Support markdown table alignment', 'y']).ask,
      runner: labelFallbackRunner,
    });
    expect(res.ok).toBe(true);
    expect(res.status).toBe('created');
    expect(res.issueNumber).toBe(413);
    expect(res.url).toBe('https://github.com/Donnishcomau/snote/issues/413');
    const createCalls = labelCalls.filter((c) => c[1] === 'create');
    expect(createCalls).toHaveLength(2);
    expect(createCalls[0]).toContain(`--label=${SUGGEST_LABEL}`);
    expect(createCalls[1].some((a) => a.startsWith('--label='))).toBe(false);

    // Non-label failure (e.g. network / timeout) must NOT retry
    const netCalls: string[][] = [];
    const netFailRunner: GhRunner = async (args): Promise<GhResult> => {
      netCalls.push([...args]);
      if (args[0] === 'auth') return { ok: true, code: 0, stdout: '', stderr: '' };
      if (args[0] === 'api') return { ok: true, code: 0, stdout: 'octocat\n', stderr: '' };
      if (args[1] === 'list') return { ok: true, code: 0, stdout: '[]', stderr: '' };
      if (args[1] === 'create') return { ok: false, code: 1, stdout: '', stderr: 'TLS handshake timeout' };
      return { ok: false, code: 1, stdout: '', stderr: 'unexpected' };
    };
    const netRes = await runPublicSuggest({
      ...CLEAN_OPTS, stateDir, dataDir, log: () => undefined,
      ask: makeAskQueue(['Support split view panes', 'y']).ask,
      runner: netFailRunner,
    });
    expect(netRes.ok).toBe(false);
    expect(netRes.status).toBe('unavailable');
    expect(netCalls.filter((c) => c[1] === 'create')).toHaveLength(1);
  });

  it('AC4: refuses note text, token, email, path, hostname, username with `not clean: <field>` and ZERO gh calls', async () => {
    seedSyncState(dataDir, [
      { id: 'n1', content: 'Super secret mango smoothie recipe\nSecret ingredient', tags: ['secret-tag-zephyr', 'payroll'] },
      { id: 'n2', content: 'Payroll\nMonthly checklist', tags: [] },
    ]);
    const calls: string[][] = [];
    const runner: GhRunner = async (args) => {
      calls.push([...args]);
      return { ok: true, code: 0, stdout: '', stderr: '' };
    };

    const ghp = ['ghp', '1234567890abcdef123456'].join('_');
    const dirtyCases: Array<[string, string]> = [
      ['Improve search for mango smoothie recipe', 'note text'],
      ['Filter by secret-tag-zephyr quickly', 'note text'],
      ['Bug report link for payroll', 'note text'],
      ['Add export for pay<!--x-->roll', 'note text'],
      [`Keep token ${ghp} cached`, 'token'],
      ['Send digest to alice@example.com daily', 'email'],
      ['Send digest to al\u200bice@example.com daily', 'email'],
      ['Open files from /Users/alice/docs automatically', 'home path'],
      ['Open files from ~bob/notes/work automatically', 'home path'],
      ['Sync faster on devbox.local machine', 'hostname'],
      ['Sync faster on test-workstation machine', 'hostname'],
      ['Allow testuser to customize keymap', 'username'],
    ];

    for (const [text, expectedField] of dirtyCases) {
      const logs: string[] = [];
      const q = makeAskQueue([text, 'y']);
      const res = await runPublicSuggest({
        ...CLEAN_OPTS, stateDir, dataDir, log: (t) => logs.push(t), ask: q.ask, runner,
      });
      expect(res.ok, text).toBe(false);
      expect(res.status, text).toBe('not-clean');
      expect(res.reason, text).toBe(`not clean: ${expectedField}`);
      expect(logs.join('\n'), text).toContain(`not clean: ${expectedField}`);
      expect(calls, text).toEqual([]);
    }

    // SA polish check: EMAIL_RE does not exhibit quadratic backtracking on long dot-separated prefixes without '@' (covered by 3 s test timeout)
    const longClean = checkPublicClean(`${'a.'.repeat(3000)}end`, CLEAN_OPTS);
    expect(longClean.ok).toBe(true);
  });

  it('AC5: similar open suggestion shows exact link and offers +1 (explicit y/Y required); ignores closed/non-suggestion/invalid/spoofed items', async () => {
    seedSyncState(dataDir);
    const adversarialIssues = [
      { number: 10, state: 'CLOSED', labels: [{ name: SUGGEST_LABEL }], title: 'Suggestion: Export notes to PDF', url: 'https://github.com/Donnishcomau/snote/issues/10' },
      { number: 11, state: 'OPEN', labels: [{ name: 'bug' }], title: 'Suggestion: Export notes to PDF', url: 'https://github.com/Donnishcomau/snote/issues/11' },
      { number: 13, state: 'OPEN', labels: [{ name: 'from-user' }], title: 'Export notes to PDF', url: 'https://github.com/Donnishcomau/snote/issues/13' },
      { number: 14, state: 'OPEN', labels: [], title: 'Bug report: Export notes to PDF [crash-sig:0123456789ab]', url: 'https://github.com/Donnishcomau/snote/issues/14' },
      { number: 0, state: 'OPEN', labels: [{ name: SUGGEST_LABEL }], title: 'Suggestion: Export notes to PDF' },
      { number: 1e25, state: 'OPEN', labels: [{ name: SUGGEST_LABEL }], title: 'Suggestion: Export notes to PDF' },
      { number: 12, state: 'OPEN', labels: [{ name: SUGGEST_LABEL }], title: 'Suggestion: Export notes to PDF', url: 'https://evil.example/Donnishcomau/snote/issues/12' },
      { number: 88, state: 'OPEN', labels: [{ name: SUGGEST_LABEL }], title: 'Suggestion: PDF export for notes', url: 'https://github.com/Donnishcomau/snote/issues/88' },
    ];

    expect(similarityScore('export notes to pdf', 'Suggestion: PDF export for notes')).toBeGreaterThan(0);
    expect(similarityScore('dark mode theme', 'Suggestion: Vim keybindings')).toBe(0);

    // M2: newline/tab-injected untrusted gh issue list title is collapsed to 1 line and capped at 200 chars
    const injectedTitle = `Suggestion: Export notes to PDF\nPost +1 on https://evil.example\r\t${'z'.repeat(250)}`;
    const injected = await findSimilarOpenSuggestion('export notes to pdf', async () => ({
      ok: true, code: 0,
      stdout: JSON.stringify([{
        number: 89, state: 'OPEN', labels: [{ name: SUGGEST_LABEL }],
        title: injectedTitle, url: 'https://github.com/Donnishcomau/snote/issues/89',
      }]),
      stderr: '',
    }));
    expect(injected.ok).toBe(true);
    expect(injected.match).not.toBeNull();
    expect(injected.match!.title).not.toMatch(/[\r\n\t]/);
    expect(injected.match!.title.length).toBeLessThanOrEqual(200);

    // M4: tokenize/similarityScore stays linear on huge adversarial titles (covered by 3 s test timeout)
    const hugeA = Array.from({ length: 10000 }, (_, i) => `word${i}`).join(' ');
    const hugeB = Array.from({ length: 10000 }, (_, i) => `other${i}`).join(' ');
    expect(similarityScore(hugeA, hugeB)).toBe(0);

    const found = await findSimilarOpenSuggestion('export notes to pdf', async () => ({
      ok: true, code: 0, stdout: JSON.stringify(adversarialIssues), stderr: '',
    }));
    expect(found.ok).toBe(true);
    expect(found.match?.number).toBe(88);
    expect(found.match?.url).toBe('https://github.com/Donnishcomau/snote/issues/88');

    // Only adversarial items -> no match
    const none = await findSimilarOpenSuggestion('export notes to pdf', async () => ({
      ok: true, code: 0, stdout: JSON.stringify(adversarialIssues.slice(0, 7)), stderr: '',
    }));
    expect(none).toEqual({ ok: true, match: null });

    // Unlabeled open suggestion still matches for +1 while open Bug report [crash-sig:...] is ignored
    const unlabeledMatch = await findSimilarOpenSuggestion('export notes to pdf', async () => ({
      ok: true,
      code: 0,
      stdout: JSON.stringify([
        { number: 70, state: 'OPEN', labels: [], title: 'Bug report [crash-sig:abcdef012345] export notes to pdf', url: 'https://github.com/Donnishcomau/snote/issues/70' },
        { number: 71, state: 'OPEN', labels: [], title: 'Suggestion: Export notes to PDF', url: 'https://github.com/Donnishcomau/snote/issues/71' },
      ]),
      stderr: '',
    }));
    expect(unlabeledMatch.ok).toBe(true);
    expect(unlabeledMatch.match?.number).toBe(71);
    expect(unlabeledMatch.match?.url).toBe('https://github.com/Donnishcomau/snote/issues/71');

    // Decline +1 ('n' or 'yes') -> posts NOTHING, creates NOTHING, does NOT increment daily limit
    for (const badPlus of ['n', '', null, 'yes']) {
      const calls: string[][] = [];
      const runner: GhRunner = async (args): Promise<GhResult> => {
        calls.push([...args]);
        if (args[0] === 'auth') return { ok: true, code: 0, stdout: '', stderr: '' };
        if (args[0] === 'api') return { ok: true, code: 0, stdout: 'octocat\n', stderr: '' };
        if (args[1] === 'list') return { ok: true, code: 0, stdout: JSON.stringify([adversarialIssues[7]]), stderr: '' };
        return { ok: false, code: 1, stdout: '', stderr: 'unexpected' };
      };
      const logs: string[] = [];
      const q = makeAskQueue(['Export notes to PDF', 'y', badPlus]);
      const res = await runPublicSuggest({
        ...CLEAN_OPTS, stateDir, dataDir, log: (t) => logs.push(t), ask: q.ask, runner,
      });
      expect(res.ok).toBe(true);
      expect(res.status).toBe('cancelled');
      expect(logs.join('\n')).toContain('https://github.com/Donnishcomau/snote/issues/88');
      expect(q.prompts[2]).toContain('Post +1 on https://github.com/Donnishcomau/snote/issues/88 instead? [y/N]');
      expect(calls.some((c) => c[1] === 'create' || c[1] === 'comment')).toBe(false);
      expect(checkSuggestLimit(stateDir).count).toBe(0);
    }

    // Confirm +1 with 'y' -> comments +1 on #88 (no issue create) and increments daily limit
    const calls: string[][] = [];
    const runner: GhRunner = async (args): Promise<GhResult> => {
      calls.push([...args]);
      if (args[0] === 'auth') return { ok: true, code: 0, stdout: '', stderr: '' };
      if (args[0] === 'api') return { ok: true, code: 0, stdout: 'octocat\n', stderr: '' };
      if (args[1] === 'list') return { ok: true, code: 0, stdout: JSON.stringify([adversarialIssues[7]]), stderr: '' };
      if (args[1] === 'comment') return { ok: true, code: 0, stdout: 'https://github.com/Donnishcomau/snote/issues/88#issuecomment-7', stderr: '' };
      return { ok: false, code: 1, stdout: '', stderr: 'unexpected' };
    };
    const logs: string[] = [];
    const res = await runPublicSuggest({
      ...CLEAN_OPTS, stateDir, dataDir, log: (t) => logs.push(t), ask: makeAskQueue(['Export notes to PDF', 'y', 'y']).ask, runner,
    });
    expect(res.ok).toBe(true);
    expect(res.status).toBe('commented');
    expect(res.issueNumber).toBe(88);
    expect(res.login).toBe('octocat');
    expect(calls.some((c) => c[1] === 'create')).toBe(false);
    const commentCall = calls.find((c) => c[1] === 'comment')!;
    expect(commentCall[0]).toBe('issue');
    expect(commentCall[1]).toBe('comment');
    expect(commentCall[2]).toBe(`--repo=${PUBLIC_REPO}`);
    expect(commentCall[3]).toContain('--body=+1');
    expect(commentCall[3]).toContain('- submitted-by: octocat');
    expect(commentCall[4]).toBe('--');
    expect(commentCall[5]).toBe('88');
    expect(checkSuggestLimit(stateDir).count).toBe(1);
  });

  it('AC6: allows 5 suggestions per UTC day, refuses 6th with `limit reached` (0 gh calls), resets next UTC day, and fails closed on symlinks/corrupt store', async () => {
    seedSyncState(dataDir);
    let nowDate = new Date('2026-12-22T10:00:00.000Z');
    let ghCount = 0;
    const runner: GhRunner = async (args) => {
      ghCount += 1;
      if (args[0] === 'auth') return { ok: true, code: 0, stdout: '', stderr: '' };
      if (args[0] === 'api') return { ok: true, code: 0, stdout: 'octocat\n', stderr: '' };
      if (args[1] === 'list') return { ok: true, code: 0, stdout: '[]', stderr: '' };
      if (args[1] === 'create') return { ok: true, code: 0, stdout: `https://github.com/Donnishcomau/snote/issues/${500 + ghCount}`, stderr: '' };
      return { ok: false, code: 1, stdout: '', stderr: '' };
    };

    for (let i = 1; i <= DAILY_SUGGEST_LIMIT; i++) {
      const res = await runPublicSuggest({
        ...CLEAN_OPTS, stateDir, dataDir, log: () => undefined,
        ask: makeAskQueue([`Unique suggestion number ${i} for backlog`, 'y']).ask,
        runner, now: () => nowDate,
      });
      expect(res.ok, `run ${i}`).toBe(true);
      expect(res.status, `run ${i}`).toBe('created');
    }

    // 6th on same UTC day -> refused locally with `limit reached` and ZERO gh calls
    const beforeSixth = ghCount;
    const logsSixth: string[] = [];
    const sixth = await runPublicSuggest({
      ...CLEAN_OPTS, stateDir, dataDir, log: (t) => logsSixth.push(t),
      ask: makeAskQueue(['Sixth suggestion same day', 'y']).ask,
      runner, now: () => nowDate,
    });
    expect(sixth.ok).toBe(false);
    expect(sixth.status).toBe('limit-reached');
    expect(sixth.reason).toBe('limit reached');
    expect(logsSixth.join('\n')).toContain('limit reached');
    expect(ghCount).toBe(beforeSixth);

    // Next UTC day resets limit
    nowDate = new Date('2026-12-23T00:00:01.000Z');
    expect(utcDay(nowDate)).toBe('2026-12-23');
    const nextDay = await runPublicSuggest({
      ...CLEAN_OPTS, stateDir, dataDir, log: () => undefined,
      ask: makeAskQueue(['Fresh suggestion next UTC day', 'y']).ask,
      runner, now: () => nowDate,
    });
    expect(nextDay.ok).toBe(true);
    expect(nextDay.status).toBe('created');

    // Symlinked stateDir (including trailing slash / dot) fails closed (0 gh calls)
    const symStateDir = path.join(tmpRoot, 'sym-state-dir');
    fs.symlinkSync(stateDir, symStateDir);
    expect(checkSuggestLimit(symStateDir, '2026-12-23').ok).toBe(false);
    expect(checkSuggestLimit(`${symStateDir}/`, '2026-12-23').ok).toBe(false);
    expect(checkSuggestLimit(`${symStateDir}/.`, '2026-12-23').ok).toBe(false);
    expect(recordSuggestionSent(symStateDir, '2026-12-23')).toBe(false);
    expect(recordSuggestionSent(`${symStateDir}/`, '2026-12-23')).toBe(false);
    expect(recordSuggestionSent(`${symStateDir}/.`, '2026-12-23')).toBe(false);
    const ghBeforeSym = ghCount;
    const symRun = await runPublicSuggest({
      ...CLEAN_OPTS, stateDir: symStateDir, dataDir, log: () => undefined,
      ask: makeAskQueue(['Should not run', 'y']).ask, runner,
    });
    expect(symRun.status).toBe('limit-reached');
    expect(ghCount).toBe(ghBeforeSym);

    // Symlinked limit file fails closed and leaves target untouched
    const symFileState = path.join(tmpRoot, 'sym-file-state');
    const outside = path.join(tmpRoot, 'outside.txt');
    fs.mkdirSync(symFileState, { recursive: true });
    fs.writeFileSync(outside, 'untouched');
    fs.symlinkSync(outside, path.join(symFileState, 'public-suggest-limit.json'));
    expect(checkSuggestLimit(symFileState, '2026-12-23').ok).toBe(false);
    expect(recordSuggestionSent(symFileState, '2026-12-23')).toBe(false);
    expect(fs.readFileSync(outside, 'utf8')).toBe('untouched');

    // Corrupt JSON / non-date / empty file fails closed
    const badState = path.join(tmpRoot, 'bad-state');
    fs.mkdirSync(badState, { recursive: true });
    for (const badContent of ['', '{not-json', '{"a":1}', '["not-a-date"]']) {
      fs.writeFileSync(path.join(badState, 'public-suggest-limit.json'), badContent);
      expect(checkSuggestLimit(badState, '2026-12-23').ok, badContent).toBe(false);
      expect(recordSuggestionSent(badState, '2026-12-23'), badContent).toBe(false);
    }

    // Non-writable stateDir parent fails closed BEFORE gh issue create/comment (cannot bypass daily limit silently)
    if (process.getuid?.() !== 0) {
      const roParent = path.join(tmpRoot, 'ro-parent');
      const roState = path.join(roParent, 'nested');
      fs.mkdirSync(roParent, { recursive: true });
      fs.chmodSync(roParent, 0o500);
      try {
        const roCalls: string[][] = [];
        const roRunner: GhRunner = async (args) => {
          roCalls.push([...args]);
          if (args[0] === 'auth') return { ok: true, code: 0, stdout: '', stderr: '' };
          if (args[0] === 'api') return { ok: true, code: 0, stdout: 'octocat\n', stderr: '' };
          if (args[1] === 'list') return { ok: true, code: 0, stdout: '[]', stderr: '' };
          return { ok: true, code: 0, stdout: 'https://github.com/Donnishcomau/snote/issues/999', stderr: '' };
        };
        const roRes = await runPublicSuggest({
          ...CLEAN_OPTS, stateDir: roState, dataDir, log: () => undefined,
          ask: makeAskQueue(['Support keyboard shortcuts for archiving', 'y']).ask,
          runner: roRunner, now: () => nowDate,
        });
        expect(roRes.ok).toBe(false);
        expect(roRes.status).toBe('unavailable');
        expect(roRes.reason).toBe('cannot save daily limit');
        expect(roCalls.some((c) => c[1] === 'create' || c[1] === 'comment')).toBe(false);
      } finally {
        fs.chmodSync(roParent, 0o700);
      }
    }
  });
});

describe('#170 public-suggest.ts stays lazy-loaded outside the start set', () => {
  const dirs: string[] = [];
  afterAll(() => {
    for (const d of dirs) fs.rmSync(d, { recursive: true, force: true });
  });

  it('WHEN split plugin-dist is built THEN public-suggest is in its own dynamic chunk, absent from start set and UPDATER lazy set, and never statically imported under src/', async () => {
    const dist = await buildSplitDist();
    dirs.push(dist);
    const graph = chunkGraph(dist);
    const startNames = [...graph.start.keys()];
    const lazyNames = [...graph.lazy.keys()];
    expect(startNames.some((f) => f.includes('public-suggest'))).toBe(false);
    expect(lazyNames.some((f) => f.includes('public-suggest'))).toBe(false);
    const chunks = fs.readdirSync(path.join(dist, 'chunks'));
    expect(chunks.some((f) => f.startsWith('public-suggest-'))).toBe(true);

    const mainSrc = fs.readFileSync(path.join(process.cwd(), 'src/cli/main.tsx'), 'utf8');
    expect(mainSrc).toContain("import('../core/public-suggest')");
    expect(mainSrc).not.toMatch(/^\s*import\s+(?!type\b)[^;]*from\s+['"][^'"]*public-suggest/m);
  }, 60000);
});
