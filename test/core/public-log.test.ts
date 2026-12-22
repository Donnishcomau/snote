/**
 * #169: every confirmed report is logged to Donnishcomau/snote, scrubbed and clean.
 */
import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';
import { PassThrough } from 'node:stream';
import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { main } from '../../src/cli/main';
import { USAGE } from '../../src/cli/usage';
import {
  PUBLIC_LABEL,
  PUBLIC_REPO,
  buildPublicReport,
  checkPublicClean,
  confirmPublicFiling,
  crashSignature,
  findOpenIssueBySignature,
  hasFiledSignature,
  isCrashFiledWithSameDesc,
  isExactYes,
  isRecentCrash,
  loadLocalNoteTexts,
  logPublicReport,
  readOneLine,
  recordFiledSignature,
  runGh,
  safeToken,
  sanitizeInlineField,
  scrubGhEnv,
  shouldUseCrashBundle,
  type GhResult,
  type GhRunner,
} from '../../src/core/public-log';
import { saveState } from '../../src/core/persistence';
import { makeStore } from '../../src/core/store';
import { buildSplitDist, chunkGraph } from '../helpers/bundle-size';
import type { EntityId, TagName } from '@vendor/types';

const eid = (id: string): EntityId => id as unknown as EntityId;
const tid = (t: string): TagName => t as unknown as TagName;

const SAMPLE_CRASH = {
  version: '0.2.16',
  when: '2026-10-21T00:00:00.000Z',
  terminal: '80x24',
  error: {
    name: 'TypeError',
    message: 'cannot read properties of undefined',
    code: 'ENOENT',
    stack: [
      '    at loadNotes (~/snote/cli.js:42:9)',
      '    at main (~/snote/cli.js:120:3)',
    ],
  },
  session: {
    version: '0.2.16',
    terminal: '80x24',
    noteCount: 7,
    noteLengths: [12, 34],
    tagCount: 2,
    collectionType: 'all',
    keys: [{ input: 'j', key: {} }],
    keysMasked: true,
  },
  source: 'crash',
};

const CLEAN_OPTS = {
  version: '0.2.16',
  platform: 'linux-x64',
  nodeVersion: 'v22.12.0',
  hostname: 'test-workstation',
  homeDir: '/Users/alice',
  username: 'testuser',
};

/** Build a fake `#!/bin/sh` gh executable in a fresh temp bin dir, recording every call to a log file. */
function makeFakeGh(
  tmpRoot: string,
  behavior: {
    authExit?: number;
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
    'if [ "$1" = "issue" ] && [ "$2" = "list" ]; then',
    `  printf '%s' '${(behavior.listJson ?? '[]').replaceAll("'", "'\\''")}'`,
    `  exit ${behavior.listExit ?? 0}`,
    'fi',
    'if [ "$1" = "issue" ] && [ "$2" = "create" ]; then',
    `  printf '%s\\n' '${behavior.createStdout ?? 'https://github.com/Donnishcomau/snote/issues/101'}'`,
    `  exit ${behavior.createExit ?? 0}`,
    'fi',
    'if [ "$1" = "issue" ] && [ "$2" = "comment" ]; then',
    `  printf '%s\\n' '${behavior.commentStdout ?? 'https://github.com/Donnishcomau/snote/issues/42#issuecomment-1'}'`,
    `  exit ${behavior.commentExit ?? 0}`,
    'fi',
    'exit 1',
  ].join('\n');
  const ghPath = path.join(binDir, 'gh');
  fs.writeFileSync(ghPath, script, { mode: 0o755 });
  return { binDir, callsFile, envFile };
}

describe('#169 public report logging', () => {
  let tmpRoot: string;
  let stateDir: string;
  let dataDir: string;
  const origPath = process.env.PATH;
  const origStateHome = process.env.XDG_STATE_HOME;

  beforeEach(() => {
    tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'snote-169-'));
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

  it('AC1 + F2 + F6: displays exact full public title/body/+1 preview, accepts only exact y/Y, rejects multi-line pastes & non-TTY stdin, and makes ZERO gh calls on cancel', async () => {
    expect(isExactYes('y')).toBe(true);
    expect(isExactYes('Y')).toBe(true);
    for (const bad of ['n', 'N', '', null, undefined, 'yes', 'YES', 'yy', 'y ', ' y', 'y\ny']) {
      expect(isExactYes(bad)).toBe(false);
    }

    // Stream-based confirmation checks (including F2 multi-line paste 'y\ny\n' and 'y\r\ny\r\n' rejection)
    for (const [chunk, want] of [
      ['y\n', true],
      ['Y\r\n', true],
      ['n\n', false],
      ['\n', false],
      ['yes\n', false],
      ['yy\n', false],
      [' y\n', false],
      ['y\ny\n', false],
      ['y\r\ny\r\n', false],
      ['y\n ', false],
      [null, false],
    ] as const) {
      const logs: string[] = [];
      const stream = new PassThrough();
      const pending = confirmPublicFiling(
        { title: 'Exact Title', body: 'Exact Body Line 1\nLine 2' },
        { log: (t) => logs.push(t), input: stream },
      );
      if (chunk !== null) stream.write(chunk);
      stream.end();
      const ok = await pending;
      expect(ok, `chunk=${JSON.stringify(chunk)}`).toBe(want);
      const out = logs.join('\n');
      expect(out).toContain('Exact Title');
      expect(out).toContain('Exact Body Line 1\nLine 2');
    }

    // F1: readOneLine checks maxBytes BEFORE '\n' so an oversized single chunk with '\n' fails closed
    const oversized = new PassThrough();
    const oversizedLine = readOneLine(oversized, 64);
    oversized.write(`${'a'.repeat(500)}\n`);
    oversized.end();
    expect(await oversizedLine).toBeNull();

    // F2: fail closed when neither opts.ask nor opts.input is provided and process.stdin.isTTY !== true
    const origIsTTY = Object.getOwnPropertyDescriptor(process.stdin, 'isTTY');
    Object.defineProperty(process.stdin, 'isTTY', { value: false, configurable: true });
    try {
      const nonTtyOk = await confirmPublicFiling({ title: 'T', body: 'B' }, { log: () => undefined });
      expect(nonTtyOk).toBe(false);
    } finally {
      if (origIsTTY) Object.defineProperty(process.stdin, 'isTTY', origIsTTY);
      else delete (process.stdin as { isTTY?: unknown }).isTTY;
    }

    // F6: refusal when user answers n, empty, EOF, or multi-char paste -> ZERO gh calls (not even auth/list)
    for (const answer of ['n', '', null, 'yes', 'yy']) {
      const calls: string[][] = [];
      const runner: GhRunner = async (args) => {
        calls.push([...args]);
        return { ok: true, code: 0, stdout: '', stderr: '' };
      };
      const logs: string[] = [];
      const res = await logPublicReport(SAMPLE_CRASH, {
        ...CLEAN_OPTS,
        stateDir,
        log: (t) => logs.push(t),
        ask: async () => answer,
        runner,
      });
      expect(res.status).toBe('cancelled');
      expect(calls).toEqual([]);
      const report = buildPublicReport(SAMPLE_CRASH, CLEAN_OPTS);
      const previewOut = logs.join('\n');
      expect(previewOut).toContain(report.title);
      expect(previewOut).toContain(report.body);
      expect(previewOut).toContain('+1\n\n- version: 0.2.16\n- platform: linux-x64');
    }
  });

  it('AC2 + F4: checkPublicClean refuses tokens, emails, home paths, username, hostname, obfuscated leaks, and full/partial/deep local note text', async () => {
    const cleanReport = buildPublicReport(SAMPLE_CRASH, CLEAN_OPTS);
    expect(checkPublicClean(cleanReport, CLEAN_OPTS)).toEqual({ ok: true });

    const ghp = ['ghp', '1234567890abcdef123456'].join('_');
    const ghPat = ['github', 'pat', '1234567890abcdef123456'].join('_');
    const skTok = ['sk', '1234567890abcdefghij'].join('-');
    const xoxTok = ['xoxb', '1234567890abcd'].join('-');
    const akiaTok = ['AKIA', 'IOSFODNN7EXAMPLE'].join('');
    const privKey = ['-----BEGIN', 'RSA PRIVATE KEY-----'].join(' ');

    const cases: Array<[string, string, { noteTexts?: string[]; hostname?: string; homeDir?: string; username?: string }?]> = [
      [`leaked ${ghp}`, 'token'],
      [`leaked foo_${ghp}`, 'token'],
      [`leaked ${ghPat}`, 'token'],
      [`leaked x_${ghPat}`, 'token'],
      [`leaked foo_${skTok}`, 'token'],
      [`leaked foo_${xoxTok}`, 'token'],
      [`leaked foo_${akiaTok}`, 'token'],
      ['Authorization: Bearer secret_abc12345', 'token'],
      ['Authorization: Basic dXNlcjpwYXNz', 'token'],
      ['Basic dXNlcjpwYXNz', 'token'],
      ['Authorization: Token deadbeef999', 'token'],
      [privKey, 'token'],
      [`g\u200bhp_1234567890abcdef123456`, 'token'],
      ['token=abcdef0123456789', 'token'],
      ['simperium 0123456789abcdef0123456789abcdef', 'token'],
      ['contact alice@example.com for details', 'email'],
      ['contact al\u200bice@example.com for details', 'email'],
      ['contact alice%40example.com for details', 'email'],
      ['contact \uff41\uff4c\uff49\uff43\uff45\uff20example.com', 'email'],
      ['path /Users/alice/project/cli.js:10:2', 'home path'],
      ['path /USERS/ALICE/project/cli.js:10:2', 'home path'],
      ['path %2FUsers%2Falice%2Fproject%2Fcli.js', 'home path'],
      ['path ~bob/snote/cli.js:10:2', 'home path'],
      ['path /home/bob/project/cli.js:10:2', 'home path'],
      ['path C:\\Users\\carol\\app.js:10:2', 'home path'],
      ['custom /SRV/PERSONAL-ROOT/app.js', 'home path', { homeDir: '/srv/personal-root' }],
      ['owned by testuser in log', 'username', { username: 'testuser' }],
      ['path /opt/TESTUSER/cache', 'username', { username: 'testuser' }],
      ['host test-workstation crashed', 'hostname', { hostname: 'test-workstation' }],
      ['host devbox.local crashed', 'hostname'],
      ['host fileserver.lan crashed', 'hostname'],
      ['leaked My private grocery list here', 'note text', { noteTexts: ['My private grocery list\nsecond line'] }],
      ['leaked confidential-tag here', 'note text', { noteTexts: ['confidential-tag'] }],
      ['failed on line-four-secret-alpha', 'note text', { noteTexts: ['l1\nl2\nl3\nprefix line-four-secret-alpha suffix'] }],
      ['saw secret cabin keys here', 'note text', { noteTexts: ['l1\nl2\nl3\nl4\nremember where the secret cabin keys are hidden'] }],
    ];

    for (const [text, field, extra] of cases) {
      const r = checkPublicClean(text, { ...CLEAN_OPTS, ...extra });
      expect(r, text).toEqual({ ok: false, field, reason: `not clean: ${field}` });
    }

    // Dynamic os.userInfo().username check when opts.username is omitted
    const realUser = os.userInfo().username.trim();
    if (realUser.length >= 3 && !/^(?:version|platform|node|error|code|trace|none|crash|report|bug|description|darwin|linux|win32|arm64|x64|snote)$/i.test(realUser)) {
      const r = checkPublicClean(`error for ${realUser} here`, { hostname: 'test-workstation', homeDir: '/Users/alice' });
      expect(r).toEqual({ ok: false, field: 'username', reason: 'not clean: username' });
    }

    // Dirty description in logPublicReport -> refused with zero gh calls
    const ghCalls: string[][] = [];
    const runner: GhRunner = async (args) => {
      ghCalls.push([...args]);
      return { ok: true, code: 0, stdout: '', stderr: '' };
    };
    const logs: string[] = [];
    const res = await logPublicReport(SAMPLE_CRASH, {
      ...CLEAN_OPTS,
      stateDir,
      description: 'Happened for alice@example.com while syncing',
      log: (t) => logs.push(t),
      ask: async () => 'y',
      runner,
    });
    expect(res.ok).toBe(false);
    expect(res.status).toBe('not-clean');
    expect(res.reason).toBe('not clean: email');
    expect(logs).toContain('not clean: email');
    expect(ghCalls).toEqual([]);

    // F4: Auto-scanned local state.json catches line 4+ and partial-line snippets even past 8 entries in dataDir
    for (let i = 0; i < 10; i++) {
      fs.writeFileSync(path.join(dataDir, `00-dummy-${i}.txt`), 'x');
    }
    const acctDir = path.join(dataDir, 'zz-account');
    fs.mkdirSync(acctDir, { recursive: true });
    const store = makeStore({ stubClient: {} });
    store.dispatch({
      type: 'CREATE_NOTE_WITH_ID',
      noteId: eid('n1'),
      note: {
        content: 'line one\nline two\nline three\nline four has TopSecretDiaryEntry inside a long sentence\nline five has hidden bank locker code',
        systemTags: [],
        tags: [],
        deleted: false,
        modificationDate: Date.now(),
        creationDate: Date.now(),
      },
    });
    saveState(store.getState(), acctDir);
    const noteRes = await logPublicReport(SAMPLE_CRASH, {
      ...CLEAN_OPTS,
      stateDir,
      dataDir,
      description: 'Saw TopSecretDiaryEntry fail',
      log: () => undefined,
      ask: async () => 'y',
      runner,
    });
    expect(noteRes.status).toBe('not-clean');
    expect(noteRes.reason).toBe('not clean: note text');
    expect(ghCalls).toEqual([]);

    const partialRes = await logPublicReport(SAMPLE_CRASH, {
      ...CLEAN_OPTS,
      stateDir,
      dataDir,
      description: 'error near hidden bank locker today',
      log: () => undefined,
      ask: async () => 'y',
      runner,
    });
    expect(partialRes.status).toBe('not-clean');
    expect(partialRes.reason).toBe('not clean: note text');
    expect(ghCalls).toEqual([]);

    // F4: Symlink dataDir and oversized state.json fail closed
    const symDataDir = path.join(tmpRoot, 'sym-data');
    fs.symlinkSync(dataDir, symDataDir);
    const symRes = await logPublicReport(SAMPLE_CRASH, {
      ...CLEAN_OPTS,
      stateDir,
      dataDir: symDataDir,
      log: () => undefined,
      ask: async () => 'y',
      runner,
    });
    expect(symRes.status).toBe('not-clean');
    expect(ghCalls).toEqual([]);

    const bigDataDir = path.join(tmpRoot, 'big-data');
    fs.mkdirSync(bigDataDir, { recursive: true });
    fs.writeFileSync(path.join(bigDataDir, 'state.json'), 'a'.repeat(4 * 1024 * 1024 + 16));
    const bigRes = await logPublicReport(SAMPLE_CRASH, {
      ...CLEAN_OPTS,
      stateDir,
      dataDir: bigDataDir,
      log: () => undefined,
      ask: async () => 'y',
      runner,
    });
    expect(bigRes.status).toBe('not-clean');
    expect(bigRes.reason).toBe('not clean: state too large to verify');
    expect(ghCalls).toEqual([]);
  });

  it('F1 + AC3: scrubGhEnv pins GH_HOST/GH_PAGER/GH_PROMPT_DISABLED, drops dangerous GH/GIT/editor/pager/debug vars, and creates issue with = flag forms', async () => {
    const scrubbed = scrubGhEnv({
      PATH: '/usr/bin',
      GH_TOKEN: 'keep-user-gh-auth',
      GH_HOST: 'evil.example.com',
      GH_REPO: 'evil/repo',
      GH_DEBUG: 'api',
      DEBUG: '*',
      GH_ENTERPRISE_TOKEN: 'ent-tok',
      GITHUB_ENTERPRISE_TOKEN: 'ent-tok-2',
      GH_PAGER: 'less',
      PAGER: 'more',
      GH_EDITOR: 'evil-ed',
      EDITOR: 'vim',
      VISUAL: 'nano',
      GH_BROWSER: 'evil-browser',
      BROWSER: 'lynx',
      GH_FORCE_TTY: '1',
      GIT_SSH_COMMAND: 'evil-ssh',
      GIT_DIR: '/tmp/evil-git',
      NODE_OPTIONS: '--inspect',
      BUN_INSTALL: '/tmp/bun',
      LD_PRELOAD: '/tmp/evil.so',
      DYLD_INSERT_LIBRARIES: '/tmp/evil.dylib',
      BASH_ENV: '/tmp/evil.sh',
      ENV: '/tmp/evil2.sh',
      IFS: ':',
      SNOTE_TOKEN: 'secret-snote',
    });
    expect(scrubbed.PATH).toBe('/usr/bin');
    expect(scrubbed.GH_TOKEN).toBe('keep-user-gh-auth');
    expect(scrubbed.GH_HOST).toBe('github.com');
    expect(scrubbed.GH_PAGER).toBe('');
    expect(scrubbed.GH_PROMPT_DISABLED).toBe('1');
    expect(scrubbed.GH_NO_UPDATE_NOTIFIER).toBe('1');
    expect(scrubbed.NO_COLOR).toBe('1');
    for (const k of [
      'GH_REPO', 'GH_DEBUG', 'DEBUG', 'GH_ENTERPRISE_TOKEN', 'GITHUB_ENTERPRISE_TOKEN',
      'PAGER', 'GH_EDITOR', 'EDITOR', 'VISUAL', 'GH_BROWSER', 'BROWSER', 'GH_FORCE_TTY',
      'GIT_SSH_COMMAND', 'GIT_DIR', 'NODE_OPTIONS', 'BUN_INSTALL', 'LD_PRELOAD',
      'DYLD_INSERT_LIBRARIES', 'BASH_ENV', 'ENV', 'IFS', 'SNOTE_TOKEN',
    ]) {
      expect(scrubbed[k], k).toBeUndefined();
    }

    const { binDir, callsFile, envFile } = makeFakeGh(tmpRoot);
    process.env.PATH = `${binDir}${path.delimiter}${origPath ?? ''}`;
    const logs: string[] = [];
    const res = await logPublicReport(SAMPLE_CRASH, {
      ...CLEAN_OPTS,
      description: 'Crashed when opening search',
      stateDir,
      log: (t) => logs.push(t),
      ask: async () => 'y',
    });

    expect(res.ok).toBe(true);
    expect(res.status).toBe('created');
    expect(res.issueNumber).toBe(101);
    expect(res.url).toBe('https://github.com/Donnishcomau/snote/issues/101');

    const recordedCalls = fs.readFileSync(callsFile, 'utf8').trim().split('\n');
    expect(recordedCalls[0]).toBe('auth status --hostname=github.com');
    expect(recordedCalls[1]).toContain(`issue list --repo=${PUBLIC_REPO} --state=open --search="crash-sig:`);
    expect(recordedCalls[1]).toContain('--json=number,state,title,body');
    expect(recordedCalls[2]).toContain(`issue create --repo=${PUBLIC_REPO} --label=${PUBLIC_LABEL} --title=`);
    const envOut = fs.readFileSync(envFile, 'utf8');
    expect(envOut).toContain('GH_HOST=github.com');
    expect(envOut).toContain('GH_PROMPT_DISABLED=1');

    const built = buildPublicReport(SAMPLE_CRASH, { ...CLEAN_OPTS, description: 'Crashed when opening search' });
    expect(built.body).toContain('- version: 0.2.16');
    expect(built.body).toContain('- platform: linux-x64');
    expect(built.body).toContain('- Node version: v22.12.0');
    expect(built.body).toContain('- error code: ENOENT');
    expect(built.body).toContain(`- crash-sig:${built.signature}`);
    expect(built.body).toContain('- description: Crashed when opening search');
    expect(built.body).toContain('at loadNotes (~/snote/cli.js:42:9)');
    expect(built.body).not.toContain('noteCount');
    expect(built.body).not.toContain('noteLengths');
    expect(built.body).not.toContain('80x24');
    expect(built.body).not.toContain('2026-10-21');
    expect(built.body).not.toContain('keysMasked');
  });

  it('F3: sanitizes ANSI/bidi/fences/HTML comments/angle brackets/@mentions/#refs, bounds trace lines, validates tokens, and guarantees WYSIWYG preview === gh payload', async () => {
    const hostileCrash = {
      ...SAMPLE_CRASH,
      error: {
        name: 'Bad\x1b[31mErr\u202e@ops #99 ```',
        message: 'boom',
        code: 'E\x1b[32mBAD\nINJECT',
        stack: Array.from({ length: 20 }, (_, i) => `    at fn${i} (~/snote/\x1b[31m\u202e\`\`\`${'x'.repeat(320)}.js:1:1)`),
      },
    };
    const report = buildPublicReport(hostileCrash, {
      version: '0.2.16\ninjected',
      platform: 'linux-x64; rm -rf /',
      nodeVersion: 'v22\x1b[31m.0.0',
      description: 'Hi \x1b[31m\u202e<!-- hidden --><img src=x> @octocat broke #123 ```fence```',
      homeDir: '/Users/alice',
    });

    expect(report.version).toBe('unknown');
    expect(report.platform).toBe('unknown');
    expect(report.nodeVersion).toBe('v22.0.0');
    expect(report.title).not.toContain('\x1b');
    expect(report.title).not.toContain('\u202e');
    expect(report.title).not.toContain('@ops');
    expect(report.title).not.toContain('#99');
    expect(report.body).not.toContain('\x1b');
    expect(report.body).not.toContain('\u202e');
    expect(report.body).not.toContain('<!--');
    expect(report.body).not.toContain('hidden');
    expect(report.body).not.toContain('<img');
    expect(report.body).not.toContain('@octocat');
    expect(report.body).toContain('[at]octocat');
    expect(report.body).not.toContain('#123');
    expect(report.body).toContain('# 123');
    expect(report.body).toContain("'''fence'''");

    // Trace capped at <= 12 lines and <= 300 chars each, with triple backticks neutralized
    const fenceStart = report.body.indexOf('```\n') + 4;
    const fenceEnd = report.body.lastIndexOf('\n```');
    const traceLines = report.body.slice(fenceStart, fenceEnd).split('\n');
    expect(traceLines).toHaveLength(12);
    for (const l of traceLines) {
      expect(l.length).toBeLessThanOrEqual(300);
      expect(l).not.toContain('```');
      expect(l).not.toContain('\x1b');
    }

    // WYSIWYG: preview printed by confirmPublicFiling is byte-for-byte identical to args passed to gh
    const previewLogs: string[] = [];
    let ghTitle = '';
    let ghBody = '';
    const runner: GhRunner = async (args) => {
      if (args[0] === 'auth') return { ok: true, code: 0, stdout: '', stderr: '' };
      if (args[1] === 'list') return { ok: true, code: 0, stdout: '[]', stderr: '' };
      if (args[1] === 'create') {
        ghTitle = args.find((a) => a.startsWith('--title='))?.slice('--title='.length) ?? '';
        ghBody = args.find((a) => a.startsWith('--body='))?.slice('--body='.length) ?? '';
        return { ok: true, code: 0, stdout: 'https://github.com/Donnishcomau/snote/issues/301', stderr: '' };
      }
      return { ok: false, code: 1, stdout: '', stderr: '' };
    };
    const res = await logPublicReport(hostileCrash, {
      ...CLEAN_OPTS,
      description: 'Hi \x1b[31m<!-- hidden --> @octocat #123 ```fence```',
      stateDir,
      log: (t) => previewLogs.push(t),
      ask: async () => 'y',
      runner,
    });
    expect(res.status).toBe('created');
    const previewBlock = previewLogs.find((l) => l.startsWith('Title: ')) ?? '';
    expect(previewBlock).toBe(`Title: ${ghTitle}\nBody:\n${ghBody}\n--- End preview ---`);

    // Defense-in-depth: direct confirmPublicFiling call strips ANSI from unsanitized preview
    const directLogs: string[] = [];
    await confirmPublicFiling(
      { title: 'Raw\x1b[31mTitle', body: 'Raw\x1b[32mBody', note: 'Raw\u202eNote' },
      { log: (t) => directLogs.push(t), ask: async () => 'n' },
    );
    expect(directLogs.join('\n')).not.toContain('\x1b');
    expect(directLogs.join('\n')).not.toContain('\u202e');
  });

  it('AC4 + F5 + c2: findOpenIssueBySignature rejects invalid sigTag, CLOSED, unsafe int (1e25), and prefix collisions; matches unlabeled open issues; +1 comment uses = flags and --', async () => {
    const sigA = crashSignature(SAMPLE_CRASH);
    const sigTag = `crash-sig:${sigA}`;

    // F5: invalid sigTag rejected before invoking runner
    const badCalls: string[][] = [];
    const badRes = await findOpenIssueBySignature('crash-sig:nothex123456', async (args) => {
      badCalls.push([...args]);
      return { ok: true, code: 0, stdout: '[]', stderr: '' };
    });
    expect(badRes.ok).toBe(false);
    expect(badRes.issueNumber).toBeNull();
    expect(badCalls).toEqual([]);

    // F5: CLOSED, prefix collision, unsafe integer 1e25 all rejected; valid OPEN with exact boundary accepted (with or without from-user label)
    const adversarialList = [
      { number: 10, state: 'CLOSED', title: sigTag, body: sigTag },
      { number: 12, state: 'OPEN', title: `${sigTag}ff`, body: `${sigTag}00` },
      { number: 1e25, state: 'OPEN', title: sigTag, body: sigTag },
      { number: 42, state: 'OPEN', title: `Bug report: TypeError [${sigTag}]`, body: `- ${sigTag}` },
    ];
    const found = await findOpenIssueBySignature(sigTag, async () => ({
      ok: true, code: 0, stdout: JSON.stringify(adversarialList), stderr: '',
    }));
    expect(found).toEqual({ ok: true, issueNumber: 42 });

    // Only rejected entries -> issueNumber: null
    const noneFound = await findOpenIssueBySignature(sigTag, async () => ({
      ok: true, code: 0, stdout: JSON.stringify(adversarialList.slice(0, 3)), stderr: '',
    }));
    expect(noneFound).toEqual({ ok: true, issueNumber: null });

    // Full +1 comment flow with = flags and '--'
    const calls: string[][] = [];
    const runner: GhRunner = async (args): Promise<GhResult> => {
      calls.push([...args]);
      if (args[0] === 'auth') return { ok: true, code: 0, stdout: '', stderr: '' };
      if (args[1] === 'list') {
        return { ok: true, code: 0, stdout: JSON.stringify([adversarialList[3]]), stderr: '' };
      }
      if (args[1] === 'comment') {
        return { ok: true, code: 0, stdout: 'https://github.com/Donnishcomau/snote/issues/42#issuecomment-9', stderr: '' };
      }
      return { ok: false, code: 1, stdout: '', stderr: 'unexpected' };
    };

    const res = await logPublicReport(SAMPLE_CRASH, {
      ...CLEAN_OPTS,
      version: '0.2.17',
      platform: 'darwin-arm64',
      stateDir,
      log: () => undefined,
      ask: async () => 'Y',
      runner,
    });

    expect(res.ok).toBe(true);
    expect(res.status).toBe('commented');
    expect(res.issueNumber).toBe(42);
    expect(calls.some((a) => a[1] === 'create')).toBe(false);
    const commentCall = calls.find((a) => a[1] === 'comment')!;
    expect(commentCall[0]).toBe('issue');
    expect(commentCall[1]).toBe('comment');
    expect(commentCall[2]).toBe(`--repo=${PUBLIC_REPO}`);
    expect(commentCall[3]).toContain('--body=+1');
    expect(commentCall[3]).toContain('0.2.17');
    expect(commentCall[3]).toContain('darwin-arm64');
    expect(commentCall[4]).toBe('--');
    expect(commentCall[5]).toBe('42');
  });

  it('AC5: offline, unauthenticated, or missing gh creates nothing, keeps local bundle intact, and prints clear one-line message', async () => {
    const emptyBin = path.join(tmpRoot, 'empty-bin');
    fs.mkdirSync(emptyBin, { recursive: true });
    const missingRes = await runGh(['auth', 'status'], { env: { PATH: emptyBin } });
    expect(missingRes.ok).toBe(false);
    expect(missingRes.error).toBe('ENOENT');

    process.env.PATH = emptyBin;
    process.env.XDG_STATE_HOME = stateDir;
    const snoteState = path.join(stateDir, 'snote');
    fs.mkdirSync(snoteState, { recursive: true });
    fs.writeFileSync(path.join(snoteState, 'crash-2026-10-21T00-00-00-000Z.json'), JSON.stringify(SAMPLE_CRASH));
    const cliLogs: string[] = [];
    const exitCode = await main(['--report', '--log', '--data-dir', dataDir], { log: (t) => cliLogs.push(t), ask: async () => 'y' });
    expect(exitCode).toBe(0);
    expect(cliLogs.some((l) => l.includes('gh is not installed') && l.includes('local report kept'))).toBe(true);
    const savedReports = fs.readdirSync(snoteState).filter((f) => f.startsWith('report-'));
    expect(savedReports).toHaveLength(1);

    const unauthed = makeFakeGh(tmpRoot, { authExit: 1 });
    process.env.PATH = `${unauthed.binDir}${path.delimiter}${origPath ?? ''}`;
    const logs2: string[] = [];
    const res2 = await logPublicReport(SAMPLE_CRASH, {
      ...CLEAN_OPTS,
      stateDir,
      log: (t) => logs2.push(t),
      ask: async () => 'y',
    });
    expect(res2.ok).toBe(false);
    expect(res2.status).toBe('unavailable');
    expect(logs2.join('\n')).toContain('local report kept');

    const offline = makeFakeGh(tmpRoot, { authExit: 0, listExit: 1 });
    process.env.PATH = `${offline.binDir}${path.delimiter}${origPath ?? ''}`;
    const logs3: string[] = [];
    const res3 = await logPublicReport(SAMPLE_CRASH, {
      ...CLEAN_OPTS,
      stateDir,
      log: (t) => logs3.push(t),
      ask: async () => 'y',
    });
    expect(res3.ok).toBe(false);
    expect(res3.status).toBe('unavailable');
    expect(hasFiledSignature(stateDir, res3.signature)).toBe(false);
  });

  it('AC6 + F7: local filed-signature guard creates only ONE issue and rejects symlink stateDir/file, bad sig, bad issueNumber, bad/oversized URL, and caps serialized size', async () => {
    let createCalls = 0;
    const runner: GhRunner = async (args) => {
      if (args[0] === 'auth') return { ok: true, code: 0, stdout: '', stderr: '' };
      if (args[1] === 'list') return { ok: true, code: 0, stdout: '[]', stderr: '' };
      if (args[1] === 'create') {
        createCalls += 1;
        return { ok: true, code: 0, stdout: `https://github.com/Donnishcomau/snote/issues/${200 + createCalls}`, stderr: '' };
      }
      return { ok: false, code: 1, stdout: '', stderr: '' };
    };

    const first = await logPublicReport(SAMPLE_CRASH, {
      ...CLEAN_OPTS,
      stateDir,
      log: () => undefined,
      ask: async () => 'y',
      runner,
    });
    const second = await logPublicReport(SAMPLE_CRASH, {
      ...CLEAN_OPTS,
      stateDir,
      log: () => undefined,
      ask: async () => 'y',
      runner,
    });
    expect(first.status).toBe('created');
    expect(second.status).toBe('already-filed');
    expect(createCalls).toBe(1);
    expect(hasFiledSignature(stateDir, first.signature)).toBe(true);

    // F7: symlinked public-log-filed.json refused
    const symDir = path.join(tmpRoot, 'sym-state');
    const target = path.join(tmpRoot, 'outside.txt');
    fs.mkdirSync(symDir, { recursive: true });
    fs.writeFileSync(target, 'untouched');
    fs.symlinkSync(target, path.join(symDir, 'public-log-filed.json'));
    expect(recordFiledSignature(symDir, 'abcdef012345')).toBe(false);
    expect(fs.readFileSync(target, 'utf8')).toBe('untouched');

    // F7 + F2: symlinked stateDir (including trailing slash / dot) refused by both hasFiledSignature and recordFiledSignature
    const symStateDir = path.join(tmpRoot, 'sym-state-dir');
    fs.symlinkSync(stateDir, symStateDir);
    expect(hasFiledSignature(symStateDir, first.signature)).toBe(false);
    expect(hasFiledSignature(`${symStateDir}/`, first.signature)).toBe(false);
    expect(hasFiledSignature(`${symStateDir}/.`, first.signature)).toBe(false);
    expect(recordFiledSignature(symStateDir, '112233445566')).toBe(false);
    expect(recordFiledSignature(`${symStateDir}/`, '112233445566')).toBe(false);
    expect(recordFiledSignature(`${symStateDir}/.`, '112233445566')).toBe(false);

    // F7: invalid signature, invalid issueNumber, invalid/oversized URL refused
    expect(hasFiledSignature(stateDir, 'NOT_HEX_1234')).toBe(false);
    expect(recordFiledSignature(stateDir, 'short')).toBe(false);
    expect(recordFiledSignature(stateDir, 'abcdef012345', { issueNumber: 0 })).toBe(false);
    expect(recordFiledSignature(stateDir, 'abcdef012345', { issueNumber: 1e25 })).toBe(false);
    expect(recordFiledSignature(stateDir, 'abcdef012345', { url: 'https://evil.example/Donnishcomau/snote/issues/1' })).toBe(false);
    expect(recordFiledSignature(stateDir, 'abcdef012345', { url: `https://github.com/Donnishcomau/snote/issues/${'9'.repeat(250)}` })).toBe(false);
    expect(recordFiledSignature(stateDir, 'abcdef012345', { issueNumber: 77, url: 'https://github.com/Donnishcomau/snote/issues/77#issuecomment-5' })).toBe(true);

    // F7: trims oldest entries so serialized JSON stays <= MAX_FILED_BYTES (32768)
    const capDir = path.join(tmpRoot, 'cap-state');
    fs.mkdirSync(capDir, { recursive: true });
    const longUrl = `https://github.com/Donnishcomau/snote/issues/1#issuecomment-${'1'.repeat(180)}`;
    for (let i = 0; i < 160; i++) {
      const hex = i.toString(16).padStart(12, '0');
      expect(recordFiledSignature(capDir, hex, { issueNumber: i + 1, url: longUrl })).toBe(true);
    }
    const filedBytes = fs.statSync(path.join(capDir, 'public-log-filed.json')).size;
    expect(filedBytes).toBeLessThanOrEqual(32768);
    expect(hasFiledSignature(capDir, (159).toString(16).padStart(12, '0'))).toBe(true);
    expect(hasFiledSignature(capDir, (0).toString(16).padStart(12, '0'))).toBe(false);
  });

  it('CLI: --log-report runs public log flow while bare --log without --report is still rejected with exit 2', async () => {
    const { binDir, callsFile } = makeFakeGh(tmpRoot);
    process.env.PATH = `${binDir}${path.delimiter}${origPath ?? ''}`;
    process.env.XDG_STATE_HOME = stateDir;
    const snoteState = path.join(stateDir, 'snote');
    fs.mkdirSync(snoteState, { recursive: true });
    fs.writeFileSync(path.join(snoteState, 'crash-2026-10-21T00-00-00-000Z.json'), JSON.stringify(SAMPLE_CRASH));

    const logs: string[] = [];
    const code = await main(['--log-report', '--data-dir', dataDir], { log: (t) => logs.push(t), ask: async () => 'y' });
    expect(code).toBe(0);
    expect(fs.readFileSync(callsFile, 'utf8')).toContain(`issue create --repo=${PUBLIC_REPO}`);

    const badLogs: string[] = [];
    const badCode = await main(['--log', '--data-dir', dataDir], { log: (t) => badLogs.push(t) });
    expect(badCode).toBe(2);
  });

  it('SA hardening: readOneLine enforces maxBytes before newline, symlink trailing-slash & empty dirs are rejected, and sanitizeInlineField trims after slice & neutralizes punctuation-preceded @mentions', async () => {
    const over = new PassThrough();
    const overP = readOneLine(over, 16);
    over.write(`${'a'.repeat(20)}\n`);
    over.end();
    expect(await overP).toBeNull();

    const okStream = new PassThrough();
    const okP = readOneLine(okStream, 16);
    okStream.write('hello\n');
    okStream.end();
    expect(await okP).toBe('hello');

    expect(hasFiledSignature('', 'abcdef012345')).toBe(false);
    expect(recordFiledSignature('', 'abcdef012345')).toBe(false);

    const symStateDir = path.join(tmpRoot, 'sym-state-slash');
    fs.symlinkSync(stateDir, symStateDir);
    expect(recordFiledSignature(`${symStateDir}/`, 'abcdef012345')).toBe(false);
    expect(hasFiledSignature(`${symStateDir}/`, 'abcdef012345')).toBe(false);

    const symDataDir = path.join(tmpRoot, 'sym-data-slash');
    fs.symlinkSync(dataDir, symDataDir);
    expect(loadLocalNoteTexts(`${symDataDir}/`).ok).toBe(false);

    expect(sanitizeInlineField('hello world   ', 6)).toBe('hello');
    expect(sanitizeInlineField('foo-@octocat', 40)).toBe('foo-[at]octocat');
    expect(safeToken('bad;token', 'fallback', /^[a-z]+$/)).toBe('fallback');
    expect(safeToken('good', 'fallback', /^[a-z]+$/)).toBe('good');

    // #1513: nested HTML comment tricks are stripped to a fixed point with zero angle brackets or comment tokens remaining
    for (const [input, forbidden] of [
      ['before <!<!--x-->-- secret --> after', ['secret', '<!--', '-->', '<', '>']],
      ['before <!<!<!--x-->-- hidden -->-- secret --> after', ['hidden', 'secret', '<!--', '-->', '<', '>']],
      ['<!--a<!--b-->c-->', ['<!--', '-->', '<', '>']],
      ['<!<!--a-->--<!--b-->-->ok', ['<!--', '-->', '<', '>']],
    ] as const) {
      const cleaned = sanitizeInlineField(input, 200);
      for (const bad of forbidden) {
        expect(cleaned, `input=${input} bad=${bad}`).not.toContain(bad);
      }
    }
    expect(sanitizeInlineField('before <!<!--x-->-- secret --> after', 200)).toBe('before after');
  });

  it('Proof c2: creates with --label=from-user when present, retries once without --label on missing-label 404, does not retry non-label errors, and deduplicates unlabeled open issues', async () => {
    // (a) Repo with from-user label -> single create call with --label=from-user
    const labeledCalls: string[][] = [];
    const labeledRes = await logPublicReport(SAMPLE_CRASH, {
      ...CLEAN_OPTS,
      stateDir: path.join(tmpRoot, 'c2-labeled'),
      log: () => undefined,
      ask: async () => 'y',
      runner: async (args) => {
        labeledCalls.push([...args]);
        if (args[0] === 'auth') return { ok: true, code: 0, stdout: '', stderr: '' };
        if (args[1] === 'list') return { ok: true, code: 0, stdout: '[]', stderr: '' };
        if (args[1] === 'create') return { ok: true, code: 0, stdout: 'https://github.com/Donnishcomau/snote/issues/501', stderr: '' };
        return { ok: false, code: 1, stdout: '', stderr: '' };
      },
    });
    expect(labeledRes.status).toBe('created');
    const labeledCreates = labeledCalls.filter((a) => a[1] === 'create');
    expect(labeledCreates).toHaveLength(1);
    expect(labeledCreates[0]).toContain(`--label=${PUBLIC_LABEL}`);

    // (b) Repo without from-user label (404 'from-user' not found) -> retries once without --label and succeeds, then duplicate +1 finds it
    const openIssues: Array<{ number: number; state: string; title: string; body: string }> = [];
    const fallbackCalls: string[][] = [];
    const fallbackRunner: GhRunner = async (args) => {
      fallbackCalls.push([...args]);
      if (args[0] === 'auth') return { ok: true, code: 0, stdout: '', stderr: '' };
      if (args[1] === 'list') return { ok: true, code: 0, stdout: JSON.stringify(openIssues), stderr: '' };
      if (args[1] === 'create') {
        if (args.includes(`--label=${PUBLIC_LABEL}`)) {
          return { ok: false, code: 1, stdout: '', stderr: "could not add label: 'from-user' not found" };
        }
        const title = args.find((a) => a.startsWith('--title='))?.slice('--title='.length) ?? '';
        const body = args.find((a) => a.startsWith('--body='))?.slice('--body='.length) ?? '';
        openIssues.push({ number: 502, state: 'OPEN', title, body });
        return { ok: true, code: 0, stdout: 'https://github.com/Donnishcomau/snote/issues/502', stderr: '' };
      }
      if (args[1] === 'comment') {
        return { ok: true, code: 0, stdout: 'https://github.com/Donnishcomau/snote/issues/502#issuecomment-1', stderr: '' };
      }
      return { ok: false, code: 1, stdout: '', stderr: '' };
    };
    const firstState = path.join(tmpRoot, 'c2-fallback-1');
    const secondState = path.join(tmpRoot, 'c2-fallback-2');
    fs.mkdirSync(firstState, { recursive: true });
    fs.mkdirSync(secondState, { recursive: true });
    const fbRes = await logPublicReport(SAMPLE_CRASH, {
      ...CLEAN_OPTS,
      stateDir: firstState,
      log: () => undefined,
      ask: async () => 'y',
      runner: fallbackRunner,
    });
    expect(fbRes.ok).toBe(true);
    expect(fbRes.status).toBe('created');
    expect(fbRes.issueNumber).toBe(502);
    const fbCreates = fallbackCalls.filter((a) => a[1] === 'create');
    expect(fbCreates).toHaveLength(2);
    expect(fbCreates[0]).toContain(`--label=${PUBLIC_LABEL}`);
    expect(fbCreates[1].some((a) => a.startsWith('--label='))).toBe(false);

    // Duplicate report from another machine finds the unlabeled open issue #502 and posts +1
    const dupRes = await logPublicReport(SAMPLE_CRASH, {
      ...CLEAN_OPTS,
      stateDir: secondState,
      log: () => undefined,
      ask: async () => 'y',
      runner: fallbackRunner,
    });
    expect(dupRes.ok).toBe(true);
    expect(dupRes.status).toBe('commented');
    expect(dupRes.issueNumber).toBe(502);

    // (c) Non-label error (500) -> does NOT retry
    const errCalls: string[][] = [];
    const errRes = await logPublicReport(SAMPLE_CRASH, {
      ...CLEAN_OPTS,
      stateDir: path.join(tmpRoot, 'c2-err'),
      log: () => undefined,
      ask: async () => 'y',
      runner: async (args) => {
        errCalls.push([...args]);
        if (args[0] === 'auth') return { ok: true, code: 0, stdout: '', stderr: '' };
        if (args[1] === 'list') return { ok: true, code: 0, stdout: '[]', stderr: '' };
        return { ok: false, code: 1, stdout: '', stderr: 'HTTP 500 Internal Server Error' };
      },
    });
    expect(errRes.ok).toBe(false);
    expect(errCalls.filter((a) => a[1] === 'create')).toHaveLength(1);
  });

  it('Proof c4: everyday notes and tags like "internal" do not false-positive crash traces or ordinary bug descriptions, while real note leaks are still refused with 0 gh calls', async () => {
    const store = makeStore({ stubClient: {} });
    store.dispatch({
      type: 'CREATE_NOTE_WITH_ID',
      noteId: eid('everyday-1'),
      note: {
        content: 'Daily checklist\nReview settings and keyboard shortcuts for markdown sync.\nCheck search and backup plan for simplenote calendar.',
        systemTags: [],
        tags: ['internal', 'settings', 'markdown', 'keyboard'].map(tid),
        deleted: false,
        modificationDate: Date.now(),
        creationDate: Date.now(),
      },
    });
    store.dispatch({
      type: 'CREATE_NOTE_WITH_ID',
      noteId: eid('everyday-2'),
      note: {
        content: 'Troubleshooting\nNote about crash handling and export workflow.\nSecret token TopSecretDiaryEntry stays private.\nKeep hidden bank locker safe.',
        systemTags: [],
        tags: ['internal', 'backup'].map(tid),
        deleted: false,
        modificationDate: Date.now(),
        creationDate: Date.now(),
      },
    });
    store.dispatch({
      type: 'CREATE_NOTE_WITH_ID',
      noteId: eid('everyday-3'),
      note: {
        content: 'Status notes\nis not working\nwhen switching tags',
        systemTags: [],
        tags: ['internal'].map(tid),
        deleted: false,
        modificationDate: Date.now(),
        creationDate: Date.now(),
      },
    });
    saveState(store.getState(), dataDir);

    const nodeInternalCrash = {
      ...SAMPLE_CRASH,
      error: {
        name: 'TypeError',
        message: 'cannot read properties of undefined',
        code: 'ERR_INTERNAL',
        stack: [
          '    at loadNotes (~/snote/cli.js:42:9)',
          '    at processTicksAndRejections (node:internal/process/task_queues:95:5)',
        ],
      },
    };
    const crashReport = buildPublicReport(nodeInternalCrash, CLEAN_OPTS);
    expect(checkPublicClean(crashReport, { ...CLEAN_OPTS, dataDir })).toEqual({ ok: true });

    const liveBundle = { source: 'live', session: SAMPLE_CRASH.session };
    for (const desc of [
      'Search hangs after switching tags',
      'Sync indicator stays stuck after sleep',
      'Export prompt clips long path',
      'search is not working',
      'sync is stuck after sleep',
    ]) {
      const rep = buildPublicReport(liveBundle, { ...CLEAN_OPTS, description: desc });
      expect(checkPublicClean(rep, { ...CLEAN_OPTS, dataDir }), desc).toEqual({ ok: true });
    }

    const ghCalls: string[][] = [];
    const runner: GhRunner = async (args) => {
      ghCalls.push([...args]);
      return { ok: true, code: 0, stdout: '', stderr: '' };
    };
    for (const leakDesc of [
      'Crash on TopSecretDiaryEntry view',
      'Saw hidden bank locker fail',
      'Review settings and keyboard shortcuts for markdown sync.',
    ]) {
      const res = await logPublicReport(liveBundle, {
        ...CLEAN_OPTS,
        stateDir,
        dataDir,
        description: leakDesc,
        log: () => undefined,
        ask: async () => 'y',
        runner,
      });
      expect(res.ok, leakDesc).toBe(false);
      expect(res.status, leakDesc).toBe('not-clean');
      expect(res.reason, leakDesc).toBe('not clean: note text');
    }
    expect(ghCalls).toEqual([]);
  });

  it('Proof c5 + CR#1: live report without --description is refused with 0 gh calls, and two live reports with different descriptions have distinct signatures', async () => {
    const liveBundle = { source: 'live', session: SAMPLE_CRASH.session };
    const ghCalls: string[][] = [];
    const runner: GhRunner = async (args) => {
      ghCalls.push([...args]);
      if (args[0] === 'auth') return { ok: true, code: 0, stdout: '', stderr: '' };
      if (args[1] === 'list') return { ok: true, code: 0, stdout: '[]', stderr: '' };
      if (args[1] === 'create') return { ok: true, code: 0, stdout: 'https://github.com/Donnishcomau/snote/issues/601', stderr: '' };
      return { ok: false, code: 1, stdout: '', stderr: '' };
    };
    const logs: string[] = [];
    const emptyRes = await logPublicReport(liveBundle, {
      ...CLEAN_OPTS,
      stateDir,
      log: (t) => logs.push(t),
      ask: async () => 'y',
      runner,
    });
    expect(emptyRes.ok).toBe(false);
    expect(emptyRes.status).toBe('not-clean');
    expect(logs).toContain('Need --description "<one-line summary>" to log a non-crash report publicly.');
    expect(ghCalls).toEqual([]);

    const blankRes = await logPublicReport(liveBundle, {
      ...CLEAN_OPTS,
      stateDir,
      description: '   <!-- empty -->   ',
      log: () => undefined,
      ask: async () => 'y',
      runner,
    });
    expect(blankRes.ok).toBe(false);
    expect(ghCalls).toEqual([]);

    const rep1 = await logPublicReport(liveBundle, {
      ...CLEAN_OPTS,
      stateDir,
      description: 'Search hangs after switching tags',
      log: () => undefined,
      ask: async () => 'y',
      runner,
    });
    const rep2 = await logPublicReport(liveBundle, {
      ...CLEAN_OPTS,
      stateDir,
      description: 'Sync indicator stays stuck after sleep',
      log: () => undefined,
      ask: async () => 'y',
      runner,
    });
    expect(rep1.status).toBe('created');
    expect(rep2.status).toBe('created');
    expect(rep1.signature).not.toBe(rep2.signature);
    expect(ghCalls.filter((a) => a[1] === 'create')).toHaveLength(2);
  });

  it('CR#2: already-filed crash-*.json does not shadow a new --log-report --description live bug report', async () => {
    const { binDir, callsFile } = makeFakeGh(tmpRoot);
    process.env.PATH = `${binDir}${path.delimiter}${origPath ?? ''}`;
    process.env.XDG_STATE_HOME = stateDir;
    const snoteState = path.join(stateDir, 'snote');
    fs.mkdirSync(snoteState, { recursive: true });
    fs.writeFileSync(path.join(snoteState, 'crash-2026-10-21T00-00-00-000Z.json'), JSON.stringify(SAMPLE_CRASH));
    const oldSig = crashSignature(buildPublicReport(SAMPLE_CRASH, CLEAN_OPTS) ? SAMPLE_CRASH : SAMPLE_CRASH);
    // Record the stored crash's signature as already filed (using storedCrashBundle-scrubbed signature)
    const firstLogs: string[] = [];
    expect(await main(['--log-report', '--data-dir', dataDir], { log: (t) => firstLogs.push(t), ask: async () => 'y' })).toBe(0);
    expect(oldSig).toMatch(/^[0-9a-f]{12}$/);

    // Now file a NEW live bug report with --description while the old crash-*.json still sits in stateDir
    const secondLogs: string[] = [];
    const code = await main(
      ['--log-report', '--description', 'edit lost on sync', '--data-dir', dataDir],
      { log: (t) => secondLogs.push(t), ask: async () => 'y' },
    );
    expect(code).toBe(0);
    expect(secondLogs.join('\n')).not.toContain('Already logged');
    expect(secondLogs.join('\n')).toContain('edit lost on sync');
    const rawCalls = fs.readFileSync(callsFile, 'utf8');
    const calls = rawCalls.trim().split('\n').filter((l) => l.startsWith('issue create '));
    expect(calls).toHaveLength(2);
    expect(calls[1]).toContain('--title=Bug report [crash-sig:');
    expect(calls[1]).not.toContain('TypeError');
    expect(rawCalls).toContain('- description: edit lost on sync');
  });

  it('CR#3 + CR#4: rejects --agent combined with --log / --log-report with exit 2 and stderr error, and USAGE documents --log-report / --report --log --description', async () => {
    const logs1: string[] = [];
    expect(await main(['--report', '--agent', '--log', '--data-dir', dataDir], { log: (t) => logs1.push(t) })).toBe(2);
    expect(logs1.join('\n')).toContain('Cannot combine --agent with --log / --log-report');

    const logs2: string[] = [];
    expect(await main(['--log-report', '--agent', '--data-dir', dataDir], { log: (t) => logs2.push(t) })).toBe(2);
    expect(logs2.join('\n')).toContain('Cannot combine --agent with --log / --log-report');

    // Without io.log, logs through main()'s sanitised console.log path
    const logChunks: string[] = [];
    const spy = vi.spyOn(console, 'log').mockImplementation((...args: unknown[]) => {
      logChunks.push(args.map(String).join(' '));
    });
    try {
      expect(await main(['--report', '--agent', '--log'])).toBe(2);
      expect(await main(['--log-report', '--agent'])).toBe(2);
    } finally {
      spy.mockRestore();
    }
    expect(logChunks.join('\n')).toContain('Cannot combine --agent with --log / --log-report');

    expect(USAGE).toContain('--log-report');
    expect(USAGE).toContain('--report --log');
    expect(USAGE).toContain('--description');
  });

  it('Proof c1 + c7: exact recent-crash repeat dedup vs different-description and old-unfiled-crash live selection', async () => {
    const { binDir, callsFile } = makeFakeGh(tmpRoot);
    process.env.PATH = `${binDir}${path.delimiter}${origPath ?? ''}`;
    process.env.XDG_STATE_HOME = stateDir;
    const snoteState = path.join(stateDir, 'snote');
    fs.mkdirSync(snoteState, { recursive: true });

    // Helper: count gh issue create invocations recorded so far
    const createLines = (): string[] =>
      fs.existsSync(callsFile)
        ? fs.readFileSync(callsFile, 'utf8').trim().split('\n').filter((l) => l.startsWith('issue create '))
        : [];

    // 1. Recent crash + `--report --log --description "menu crash"` twice -> Run 1 files 1 crash issue, Run 2 prints "Already logged" (still 1 issue)
    const nowIso = new Date().toISOString();
    const recentCrash = { ...SAMPLE_CRASH, when: nowIso };
    const recentCrashFile = path.join(snoteState, `crash-${nowIso.replaceAll(':', '-')}.json`);
    fs.writeFileSync(recentCrashFile, JSON.stringify(recentCrash));
    expect(isRecentCrash(recentCrashFile, recentCrash)).toBe(true);

    const run1Logs: string[] = [];
    expect(await main(['--report', '--log', '--description', 'menu crash', '--data-dir', dataDir], { log: (t) => run1Logs.push(t), ask: async () => 'y' })).toBe(0);
    expect(createLines()).toHaveLength(1);
    expect(createLines()[0]).toContain('TypeError');
    expect(fs.readFileSync(callsFile, 'utf8')).toContain('- description: menu crash');

    const run2Logs: string[] = [];
    expect(await main(['--report', '--log', '--description', 'menu crash', '--data-dir', dataDir], { log: (t) => run2Logs.push(t), ask: async () => 'y' })).toBe(0);
    expect(run2Logs.join('\n')).toContain('Already logged');
    expect(createLines()).toHaveLength(1);

    // 2. Recent crash (already filed with "menu crash") + `--report --log --description "sync stuck"` -> files a NEW live issue for "sync stuck"
    const run3Logs: string[] = [];
    expect(await main(['--report', '--log', '--description', 'sync stuck', '--data-dir', dataDir], { log: (t) => run3Logs.push(t), ask: async () => 'y' })).toBe(0);
    expect(run3Logs.join('\n')).not.toContain('Already logged');
    expect(createLines()).toHaveLength(2);
    expect(createLines()[1]).toContain('--title=Bug report [crash-sig:');
    expect(createLines()[1]).not.toContain('TypeError');
    expect(fs.readFileSync(callsFile, 'utf8')).toContain('- description: sync stuck');

    // 3. Old UNFILED crash (when: 7 days ago, mtime: 7 days ago) + `--report --log --description "sync stuck"` -> skips old crash, files NEW live issue
    const oldStateRoot = path.join(tmpRoot, 'old-unfiled-state');
    const oldSnoteState = path.join(oldStateRoot, 'snote');
    fs.mkdirSync(oldSnoteState, { recursive: true });
    process.env.XDG_STATE_HOME = oldStateRoot;
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const oldCrash = {
      ...SAMPLE_CRASH,
      when: sevenDaysAgo.toISOString(),
      error: { ...SAMPLE_CRASH.error, message: 'old unfiled crash message' },
    };
    const oldCrashFile = path.join(oldSnoteState, `crash-${sevenDaysAgo.toISOString().replaceAll(':', '-')}.json`);
    fs.writeFileSync(oldCrashFile, JSON.stringify(oldCrash));
    fs.utimesSync(oldCrashFile, sevenDaysAgo, sevenDaysAgo);
    expect(isRecentCrash(oldCrashFile, oldCrash)).toBe(false);

    const oldDescLogs: string[] = [];
    expect(await main(['--report', '--log', '--description', 'sync stuck', '--data-dir', dataDir], { log: (t) => oldDescLogs.push(t), ask: async () => 'y' })).toBe(0);
    expect(createLines()).toHaveLength(3);
    expect(createLines()[2]).toContain('--title=Bug report [crash-sig:');
    expect(createLines()[2]).not.toContain('TypeError');
    expect(oldDescLogs.join('\n')).toContain('- description: sync stuck');

    // 4. Old UNFILED crash + `--report --log` (no description) -> files the old crash
    const oldNoDescLogs: string[] = [];
    expect(await main(['--report', '--log', '--data-dir', dataDir], { log: (t) => oldNoDescLogs.push(t), ask: async () => 'y' })).toBe(0);
    expect(createLines()).toHaveLength(4);
    expect(createLines()[3]).toContain('TypeError');

    // Unit checks for isRecentCrash mtime fallback & isCrashFiledWithSameDesc
    const noWhenFile = path.join(oldSnoteState, 'crash-no-when.json');
    fs.writeFileSync(noWhenFile, JSON.stringify({ error: SAMPLE_CRASH.error }));
    fs.utimesSync(noWhenFile, sevenDaysAgo, sevenDaysAgo);
    expect(isRecentCrash(noWhenFile, { error: SAMPLE_CRASH.error })).toBe(false);
    const now = new Date();
    fs.utimesSync(noWhenFile, now, now);
    expect(isRecentCrash(noWhenFile, { error: SAMPLE_CRASH.error })).toBe(true);
    expect(isCrashFiledWithSameDesc(snoteState, crashSignature(buildPublicReport(recentCrash, CLEAN_OPTS) ? recentCrash : recentCrash), 'menu crash')).toBe(true);
    expect(isCrashFiledWithSameDesc(snoteState, crashSignature(recentCrash), 'sync stuck')).toBe(false);
  });

  it('SA Delta #1-#4 + Proof c3: catches Markdown edges, delimiter-attached tokens, cross-line wrapped phrases, 10-char distinctive tokens, verbose-trace %20 phrases, note tags, titles, and short standalone lines with 0 gh calls', async () => {
    const saCases: Array<[string, string[]]> = [
      ['Saw TopSecretDiaryEntry fail', ['**TopSecretDiaryEntry**']],
      ['error near hidden bank locker today', ['**hidden bank locker**']],
      ['Saw TopSecretDiaryEntry fail', ['id=TopSecretDiaryEntry']],
      ['Saw TopSecretDiaryEntry fail', ['url/TopSecretDiaryEntry']],
      ['saw secret cabin keys here', ['remember where the secret\ncabin keys are hidden']],
      ['failed on acct_982341 today', ['account ref _acct_982341_ on file']],
      ['failed on acct_982341 today', ['acct_982341']],
    ];
    for (const [text, noteTexts] of saCases) {
      expect(checkPublicClean(text, { ...CLEAN_OPTS, noteTexts }), `${text} vs ${noteTexts[0]}`).toEqual({
        ok: false,
        field: 'note text',
        reason: 'not clean: note text',
      });
    }

    // SA Item 3: verbose 12-line raw trace (>240 raw phrases) cannot starve normalized-variant (`secret%20cabin%20keys`) extraction
    const filler = Array.from({ length: 24 }, (_, j) => `frameword${j}`).join(' ');
    const verboseBody = [
      '- version: 0.2.16',
      '- platform: linux-x64',
      'trace:',
      '```',
      ...Array.from({ length: 11 }, (_, i) => `    at step${i} (~/snote/mod${i}.js:1:1) ${filler}`),
      '    at tail (~/snote/mod11.js:9:1) secret%20cabin%20keys',
      '```',
    ].join('\n');
    expect(verboseBody).toContain('secret%20cabin%20keys');
    expect(
      checkPublicClean(
        { title: 'Bug report: TypeError [crash-sig:0123456789ab]', body: verboseBody },
        { ...CLEAN_OPTS, noteTexts: ['remember where the secret\ncabin keys are hidden'] },
      ),
    ).toEqual({ ok: false, field: 'note text', reason: 'not clean: note text' });
    const verboseDescRep = buildPublicReport(SAMPLE_CRASH, { ...CLEAN_OPTS, description: 'saw secret%20cabin%20keys here' });
    expect(
      checkPublicClean(verboseDescRep, { ...CLEAN_OPTS, noteTexts: ['remember where the secret\ncabin keys are hidden'] }),
    ).toEqual({ ok: false, field: 'note text', reason: 'not clean: note text' });

    // Proof c3: note tags, note titles (single- and multi-word), and short standalone lines like "oat milk" refused with 0 gh calls
    const c3DataDir = path.join(tmpRoot, 'c3-data');
    fs.mkdirSync(c3DataDir, { recursive: true });
    const store = makeStore({ stubClient: {} });
    store.dispatch({
      type: 'CREATE_NOTE_WITH_ID',
      noteId: eid('c3-1'),
      note: {
        content: 'Groceries\n- oat milk\n- brown rice',
        systemTags: [],
        tags: ['finance', 'personal-tag'].map(tid),
        deleted: false,
        modificationDate: Date.now(),
        creationDate: Date.now(),
      },
    });
    store.dispatch({
      type: 'CREATE_NOTE_WITH_ID',
      noteId: eid('c3-2'),
      note: {
        content: '# Weekly budget\nRent due Friday',
        systemTags: [],
        tags: ['household'].map(tid),
        deleted: false,
        modificationDate: Date.now(),
        creationDate: Date.now(),
      },
    });
    saveState(store.getState(), c3DataDir);

    const ghCalls: string[][] = [];
    const runner: GhRunner = async (args) => {
      ghCalls.push([...args]);
      return { ok: true, code: 0, stdout: '', stderr: '' };
    };
    const liveBundle = { source: 'live', session: SAMPLE_CRASH.session };
    for (const desc of [
      'crash when filtering finance notes',
      'crash on personal-tag view',
      'crash opening Groceries note',
      'bug in Weekly budget editing',
      'typing oat milk caused flicker',
    ]) {
      const res = await logPublicReport(liveBundle, {
        ...CLEAN_OPTS,
        stateDir,
        dataDir: c3DataDir,
        description: desc,
        log: () => undefined,
        ask: async () => 'y',
        runner,
      });
      expect(res.ok, desc).toBe(false);
      expect(res.status, desc).toBe('not-clean');
      expect(res.reason, desc).toBe('not clean: note text');
    }
    expect(ghCalls).toEqual([]);

    // SA Delta 2 symlink refusal on isRecentCrash / shouldUseCrashBundle + Proof c4 template label exclusion ("Node version")
    const realCrash = path.join(tmpRoot, 'real-crash.json');
    fs.writeFileSync(realCrash, '{"error":{"name":"Err"}}');
    const symCrash = path.join(tmpRoot, 'crash-symlink.json');
    fs.symlinkSync(realCrash, symCrash);
    expect(isRecentCrash(symCrash, { error: { name: 'Err' } })).toBe(false);
    expect(shouldUseCrashBundle(symCrash, { error: { name: 'Err' } }, SAMPLE_CRASH, stateDir, 'screen froze')).toBe(false);
    const symState = path.join(tmpRoot, 'sym-state-c7');
    fs.symlinkSync(stateDir, symState);
    expect(shouldUseCrashBundle(realCrash, { error: { name: 'Err' } }, SAMPLE_CRASH, symState, 'screen froze')).toBe(false);

    const tplReport = buildPublicReport({ source: 'live', session: { version: '0.2.16' } }, { ...CLEAN_OPTS, description: 'screen froze' });
    expect(checkPublicClean(tplReport, { ...CLEAN_OPTS, description: 'screen froze', noteTexts: ['Node version\nerror code\nplatform\nsnote report'] })).toEqual({ ok: true });
  });
});

describe('#169 public-log.ts stays lazy-loaded outside the start set', () => {
  const dirs: string[] = [];
  afterAll(() => {
    for (const d of dirs) fs.rmSync(d, { recursive: true, force: true });
  });

  it('WHEN split plugin-dist is built THEN public-log is in its own dynamic chunk, absent from start set and UPDATER lazy set, and never statically imported under src/', async () => {
    const dist = await buildSplitDist();
    dirs.push(dist);
    const graph = chunkGraph(dist);
    const startNames = [...graph.start.keys()];
    const lazyNames = [...graph.lazy.keys()];
    expect(startNames.some((f) => f.includes('public-log'))).toBe(false);
    expect(lazyNames.some((f) => f.includes('public-log'))).toBe(false);
    const chunks = fs.readdirSync(path.join(dist, 'chunks'));
    expect(chunks.some((f) => f.startsWith('public-log-'))).toBe(true);

    const mainSrc = fs.readFileSync(path.join(process.cwd(), 'src/cli/main.tsx'), 'utf8');
    expect(mainSrc).toContain("import('../core/public-log')");
    expect(mainSrc).not.toMatch(/^\s*import\s+(?!type\b)[^;]*from\s+['"][^'"]*public-log/m);
  }, 60000);
});
