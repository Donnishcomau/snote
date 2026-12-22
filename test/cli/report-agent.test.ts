/**
 * #168: `snote --report --agent` writes a scrubbed report bundle, deduplicates
 * repeated reports for the same crash, allows live bug reports after a prior
 * crash was reported, validates coding-agent resolution and terminal-wrapped
 * launch argv/env, and preserves exact crash-report redaction parity (#55/#56/#94).
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';

import { main } from '../../src/cli/main';
import {
  agentEnv,
  agentPrompt,
  buildAndWriteReport,
  fallbackCommand,
  isUntrustedPath,
  launchCodingAgent,
  noAgentNotice,
  parseCliConfirm,
  resolveCodingAgent,
  runReportAgentCli,
  setReportAgentLauncher,
  setReportAgentTrust,
  trustedExecutable,
  type ResolvedAgent,
} from '../../src/core/report-agent';
import { crashBundlePathFromRaw, isCrashHandedOff, isSymlinkStateDir, latestCrashFile, markCrashHandedOff, MAX_CRASH_BYTES, readCrashText } from '../../src/core/crash-notice';
import { makeStore } from '../../src/core/store';
import { saveState } from '../../src/core/persistence';
import { accountDir, saveToken } from '../../src/core/token';
import type { EntityId } from '@vendor/types';

const eid = (id: string): EntityId => id as unknown as EntityId;
const EMAIL = 'alex.agent@example.com';
const TOKEN = 'TOKEN-SECRET-168';
const sq = (s: string): string => `'${s.replace(/'/g, `'\\''`)}'`;

describe('#168 snote --report --agent', () => {
  let tmpRoot: string;
  let stateDir: string;
  let dataDir: string;
  let logged: string[];
  const origStateHome = process.env.XDG_STATE_HOME;
  const origAgent = process.env.SNOTE_AGENT;
  const origPath = process.env.PATH;

  beforeEach(() => {
    tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'snote-168-cli-'));
    stateDir = path.join(tmpRoot, 'state');
    dataDir = path.join(tmpRoot, 'data');
    fs.mkdirSync(dataDir, { recursive: true });
    process.env.XDG_STATE_HOME = stateDir;
    delete process.env.SNOTE_AGENT;
    logged = [];
  });

  afterEach(() => {
    setReportAgentLauncher(null);
    setReportAgentTrust(null);
    if (origStateHome === undefined) delete process.env.XDG_STATE_HOME;
    else process.env.XDG_STATE_HOME = origStateHome;
    if (origAgent === undefined) delete process.env.SNOTE_AGENT;
    else process.env.SNOTE_AGENT = origAgent;
    if (origPath === undefined) delete process.env.PATH;
    else process.env.PATH = origPath;
    fs.rmSync(tmpRoot, { recursive: true, force: true });
  });

  const seedAccount = async () => {
    const store = makeStore({ stubClient: {} });
    store.dispatch({
      type: 'CREATE_NOTE_WITH_ID',
      noteId: eid('n1'),
      note: {
        content: 'TOP-SECRET-NOTE-BODY-168',
        systemTags: [],
        tags: [],
        deleted: false,
        modificationDate: Date.now(),
        creationDate: Date.now(),
      },
    });
    store.dispatch({
      type: 'ADD_NOTE_TAG' as never,
      noteId: eid('n1'),
      tagName: 'PRIVATE-TAG-168' as never,
    });
    const acct = accountDir(dataDir, EMAIL);
    fs.mkdirSync(acct, { recursive: true });
    saveState(store.getState(), acct);
    await saveToken(dataDir, { email: EMAIL, token: TOKEN });
  };

  const reportFiles = (): string[] => {
    const dir = path.join(stateDir, 'snote');
    return fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.startsWith('report-') && f.endsWith('.json')) : [];
  };

  it('1: (AC1 + AC4) WHEN snote --report --agent runs with no coding agent configured THEN it writes a scrubbed bundle with ZERO note text, token, or email, prints path, size, and one command naming snote-fix, launches nothing, and exits 0', async () => {
    await seedAccount();
    setReportAgentTrust(() => null);
    const spawner = vi.fn(async () => true);
    setReportAgentLauncher(spawner);

    const code = await main(['--report', '--agent', '--data-dir', dataDir], { log: (t) => logged.push(t) });
    expect(code).toBe(0);
    expect(spawner).not.toHaveBeenCalled();

    const files = reportFiles();
    expect(files).toHaveLength(1);
    const fullPath = path.join(stateDir, 'snote', files[0]);
    const text = fs.readFileSync(fullPath, 'utf8');
    expect(text).not.toContain('TOP-SECRET-NOTE-BODY-168');
    expect(text).not.toContain('PRIVATE-TAG-168');
    expect(text).not.toContain(EMAIL);
    expect(text).not.toContain(TOKEN);

    const out = logged.join('\n');
    expect(out).toContain(fullPath);
    expect(out).toMatch(/\(\d+(?:\.\d+)? (?:B|KB|MB)\)/);
    expect(out).toContain('snote-fix');
    expect(out).not.toContain('TOP-SECRET-NOTE-BODY-168');
    expect(out).not.toContain(TOKEN);
  });

  it('2: (AC2) WHEN SNOTE_AGENT is configured with a terminal wrapper and user confirms y THEN snote prompts Open in your agent? (y/n) and launches via wrapper with bundle path and snote-fix; on n it cancels; without a wrapper it prints Could not start agent. Run:', async () => {
    await seedAccount();
    process.env.SNOTE_AGENT = '/usr/local/bin/claude';
    process.env.PATH = '/usr/bin';
    setReportAgentTrust((c) => (c === '/usr/local/bin/claude' || c === '/usr/bin/omarchy-launch-tui' ? c : null));
    const spawner = vi.fn(async () => true);
    setReportAgentLauncher(spawner);

    const prompts: string[] = [];
    const codeYes = await main(['--report', '--agent', '--data-dir', dataDir], {
      log: (t) => logged.push(t),
      confirm: async (q) => { prompts.push(q); return true; },
    });
    expect(codeYes).toBe(0);
    expect(prompts).toEqual(['Open in your agent? (y/n)']);
    expect(spawner).toHaveBeenCalledTimes(1);
    const [spawnCmd, spawnArgs, spawnEnv] = spawner.mock.calls[0] as unknown as [string, string[], NodeJS.ProcessEnv];
    expect(spawnCmd).toBe('/usr/bin/omarchy-launch-tui');
    expect(spawnArgs[0]).toBe('/usr/local/bin/claude');
    const promptArg = spawnArgs[spawnArgs.length - 1];
    expect(promptArg).toContain('snote-fix');
    expect(promptArg).toContain(path.join(stateDir, 'snote'));
    expect(spawnEnv.SNOTE_AGENT).toBeUndefined();
    expect(spawnEnv.NODE_OPTIONS).toBeUndefined();
    expect(logged.join('\n')).toContain('Opened report in your coding agent.');

    // Cancel path (n)
    spawner.mockClear();
    logged = [];
    const codeNo = await main(['--report', '--agent', '--data-dir', dataDir], {
      log: (t) => logged.push(t),
      confirm: async () => false,
    });
    expect(codeNo).toBe(0);
    expect(spawner).not.toHaveBeenCalled();
    expect(logged.join('\n')).toContain('Cancelled.');

    // Missing terminal wrapper -> never fakes success
    spawner.mockClear();
    logged = [];
    setReportAgentTrust((c) => (c === '/usr/local/bin/claude' ? c : null));
    const codeNoWrap = await main(['--report', '--agent', '--data-dir', dataDir], {
      log: (t) => logged.push(t),
      confirm: async () => true,
    });
    expect(codeNoWrap).toBe(0);
    expect(spawner).not.toHaveBeenCalled();
    expect(logged.join('\n')).toContain('Could not start agent. Run:');
    expect(logged.join('\n')).toContain('snote-fix');
    expect(logged.join('\n')).not.toContain('Opened report in your coding agent.');
  });

  it('3: (AC2 resolution order + c11) WHEN Omarchy has defaults/agent set THEN omarchy-agent-prompt takes priority; WHEN defaults/agent is absent/empty/symlink THEN omarchy-agent-prompt is skipped and falls through to omarchy-launch-agent, SNOTE_AGENT, or null', async () => {
    const omHome = path.join(tmpRoot, 'om-home');
    const omNoDefault = path.join(tmpRoot, 'om-no-default');
    const omEmptyDefault = path.join(tmpRoot, 'om-empty-default');
    const omLinkDefault = path.join(tmpRoot, 'om-link-default');
    const omLegacy = path.join(tmpRoot, 'om-legacy');
    const otherHome = path.join(tmpRoot, 'other-home');
    for (const h of [omHome, omNoDefault, omEmptyDefault, omLinkDefault, omLegacy, otherHome]) fs.mkdirSync(h, { recursive: true });
    fs.mkdirSync(path.join(omHome, '.config', 'omarchy', 'defaults'), { recursive: true });
    fs.writeFileSync(path.join(omHome, '.config', 'omarchy', 'defaults', 'agent'), 'claude\n');
    fs.mkdirSync(path.join(omEmptyDefault, '.config', 'omarchy', 'defaults'), { recursive: true });
    fs.writeFileSync(path.join(omEmptyDefault, '.config', 'omarchy', 'defaults', 'agent'), '   \n');
    fs.mkdirSync(path.join(omLinkDefault, '.config', 'omarchy', 'defaults'), { recursive: true });
    fs.symlinkSync(path.join(omHome, '.config', 'omarchy', 'defaults', 'agent'), path.join(omLinkDefault, '.config', 'omarchy', 'defaults', 'agent'));

    const omarchyPrompt = path.join(omHome, '.local', 'share', 'omarchy', 'bin', 'omarchy-agent-prompt');
    const noDefPrompt = path.join(omNoDefault, '.local', 'share', 'omarchy', 'bin', 'omarchy-agent-prompt');
    const emptyDefPrompt = path.join(omEmptyDefault, '.local', 'share', 'omarchy', 'bin', 'omarchy-agent-prompt');
    const linkDefPrompt = path.join(omLinkDefault, '.local', 'share', 'omarchy', 'bin', 'omarchy-agent-prompt');
    const omarchyLegacy = path.join(omLegacy, '.local', 'share', 'omarchy', 'bin', 'omarchy-launch-agent');
    const customBin = '/usr/local/bin/my-agent';
    const trusted = new Set([omarchyPrompt, noDefPrompt, emptyDefPrompt, linkDefPrompt, omarchyLegacy, customBin]);
    const fakeTrust = (cand: string): string | null => (trusted.has(cand) ? cand : null);

    // Omarchy with defaults/agent = "claude\n" -> resolves omarchy-agent-prompt
    expect(resolveCodingAgent({ PATH: '/usr/local/bin', SNOTE_AGENT: customBin }, omHome, fakeTrust)).toEqual({
      source: 'omarchy', command: omarchyPrompt, args: [], display: 'omarchy-agent-prompt',
    });

    // Omarchy WITHOUT defaults/agent (or empty or symlink) -> skips omarchy-agent-prompt and falls through to SNOTE_AGENT or null
    expect(resolveCodingAgent({ PATH: '/usr/local/bin', SNOTE_AGENT: customBin }, omNoDefault, fakeTrust)).toEqual({
      source: 'snote_agent', command: customBin, args: [], display: 'my-agent',
    });
    expect(resolveCodingAgent({ PATH: '/usr/local/bin' }, omNoDefault, fakeTrust)).toBeNull();
    expect(resolveCodingAgent({ PATH: '/usr/local/bin' }, omEmptyDefault, fakeTrust)).toBeNull();
    expect(resolveCodingAgent({ PATH: '/usr/local/bin' }, omLinkDefault, fakeTrust)).toBeNull();

    // Legacy omarchy-launch-agent still resolves when present
    expect(resolveCodingAgent({ PATH: '/usr/local/bin', SNOTE_AGENT: customBin }, omLegacy, fakeTrust)).toEqual({
      source: 'omarchy', command: omarchyLegacy, args: [], display: 'omarchy-launch-agent',
    });

    const fallbackEnv = resolveCodingAgent({ PATH: '/usr/local/bin', SNOTE_AGENT: `${customBin} --model fast` }, otherHome, fakeTrust);
    expect(fallbackEnv).toEqual({ source: 'snote_agent', command: customBin, args: ['--model', 'fast'], display: 'my-agent' });

    const none = resolveCodingAgent({ PATH: '/usr/local/bin' }, otherHome, fakeTrust);
    expect(none).toBeNull();
  });

  it('4: (AC2 terminal wrapping) WHEN launching SNOTE_AGENT THEN omarchy-launch-tui is preferred, then xdg-terminal-exec -e, and missing wrappers return false without spawning detached; Omarchy launcher runs directly', async () => {
    const calls: Array<{ cmd: string; args: readonly string[] }> = [];
    const spawnFn = async (cmd: string, args: readonly string[]) => { calls.push({ cmd, args }); return true; };
    const snoteAgent: ResolvedAgent = { source: 'snote_agent', command: '/usr/local/bin/claude', args: ['--print'], display: 'claude' };
    const bundle = '/var/lib/snote/report-crash-1234567890ab.json';

    const trustTui = (c: string) => (c === '/usr/bin/omarchy-launch-tui' ? c : null);
    expect(await launchCodingAgent(snoteAgent, bundle, { env: { PATH: '/usr/bin' }, launcher: spawnFn, trust: trustTui })).toBe(true);
    expect(calls[0]).toEqual({ cmd: '/usr/bin/omarchy-launch-tui', args: ['/usr/local/bin/claude', '--print', agentPrompt(bundle)] });

    calls.length = 0;
    const trustXdg = (c: string) => (c === '/usr/bin/xdg-terminal-exec' ? c : null);
    expect(await launchCodingAgent(snoteAgent, bundle, { env: { PATH: '/usr/bin' }, launcher: spawnFn, trust: trustXdg })).toBe(true);
    expect(calls[0]).toEqual({ cmd: '/usr/bin/xdg-terminal-exec', args: ['-e', '/usr/local/bin/claude', '--print', agentPrompt(bundle)] });

    // Neither wrapper present -> returns false and launches nothing
    calls.length = 0;
    expect(await launchCodingAgent(snoteAgent, bundle, { env: { PATH: '/usr/bin' }, launcher: spawnFn, trust: () => null })).toBe(false);
    expect(calls).toEqual([]);

    calls.length = 0;
    const omarchyAgent: ResolvedAgent = { source: 'omarchy', command: '/usr/bin/omarchy-launch-agent', args: [], display: 'omarchy-launch-agent' };
    expect(await launchCodingAgent(omarchyAgent, bundle, { env: { PATH: '/usr/bin' }, launcher: spawnFn, trust: () => null })).toBe(true);
    expect(calls[0]).toEqual({ cmd: '/usr/bin/omarchy-launch-agent', args: [agentPrompt(bundle)] });
  });

  it('5: (AC5 + c13 + c1 + c7) WHEN a crash offer is declined with n THEN a second snote --report --agent reuses the 1 crash bundle; WHEN confirmed with y (launched) THEN a subsequent snote --report --agent writes a new live bundle', async () => {
    await seedAccount();
    const dir = path.join(stateDir, 'snote');
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(
      path.join(dir, 'crash-2026-02-01T10-00-00.000Z.json'),
      JSON.stringify({ version: '0.0.1', when: '2026-02-01T10:00:00.000Z', terminal: '80x24', error: { name: 'Error', message: 'timeout', stack: [] } }),
    );
    process.env.SNOTE_AGENT = '/usr/local/bin/claude';
    process.env.PATH = '/usr/bin';
    setReportAgentTrust((c) => (c === '/usr/local/bin/claude' || c === '/usr/bin/omarchy-launch-tui' ? c : null));
    const spawner = vi.fn(async () => true);
    setReportAgentLauncher(spawner);

    // First CLI run declined with n -> writes 1 crash bundle, not handed off
    expect(await main(['--report', '--agent', '--data-dir', dataDir], { log: (t) => logged.push(t), confirm: async () => false })).toBe(0);
    expect(spawner).not.toHaveBeenCalled();
    const afterFirst = reportFiles();
    expect(afterFirst).toHaveLength(1);
    expect(afterFirst[0]).toMatch(/^report-crash-/);
    expect(isCrashHandedOff(dir, path.join(dir, afterFirst[0]))).toBe(false);

    // Second CLI run after decline -> reuses the EXACT same crash bundle (c13: still 1 bundle!)
    const rReuse = await buildAndWriteReport({ state: makeStore({ stubClient: {} }).getState(), env: { XDG_STATE_HOME: stateDir }, home: tmpRoot });
    expect(rReuse.ok).toBe(true);
    if (rReuse.ok) {
      expect(rReuse.source).toBe('crash');
      expect(rReuse.reused).toBe(true);
      expect(path.basename(rReuse.path)).toBe(afterFirst[0]);
    }
    expect(await main(['--report', '--agent', '--data-dir', dataDir], { log: (t) => logged.push(t), confirm: async () => false })).toBe(0);
    expect(reportFiles()).toEqual(afterFirst);

    // Third CLI run confirmed with y -> launches agent and marks crash handed off
    expect(await main(['--report', '--agent', '--data-dir', dataDir], { log: (t) => logged.push(t), confirm: async () => true })).toBe(0);
    expect(spawner).toHaveBeenCalledTimes(1);
    expect(isCrashHandedOff(dir, path.join(dir, afterFirst[0]))).toBe(true);
    expect(reportFiles()).toEqual(afterFirst);

    // Subsequent CLI run -> reports current live session (c1 + c7)
    const rLive = await buildAndWriteReport({
      state: makeStore({ stubClient: {} }).getState(),
      env: { XDG_STATE_HOME: stateDir },
      home: tmpRoot,
      now: new Date('2026-02-02T11:00:00.000Z'),
    });
    expect(rLive.ok).toBe(true);
    if (rLive.ok) {
      expect(rLive.source).toBe('live');
      expect(rLive.reused).toBe(false);
      expect(path.basename(rLive.path)).not.toBe(afterFirst[0]);
      expect(JSON.parse(fs.readFileSync(rLive.path, 'utf8')).source).toBe('live');
    }
    expect(reportFiles()).toHaveLength(2);

    // Symlink safety: planted symlink at handed-off-crashes.json is never written through
    const symDir = path.join(tmpRoot, 'sym-handed', 'snote');
    fs.mkdirSync(symDir, { recursive: true });
    const victim = path.join(tmpRoot, 'handed-victim.txt');
    fs.writeFileSync(victim, 'UNTOUCHED');
    fs.symlinkSync(victim, path.join(symDir, 'handed-off-crashes.json'));
    markCrashHandedOff(symDir, path.join(symDir, 'report-crash-0123456789ab.json'));
    expect(fs.readFileSync(victim, 'utf8')).toBe('UNTOUCHED');
    expect(isCrashHandedOff(symDir, path.join(symDir, 'report-crash-0123456789ab.json'))).toBe(false);

    // Trailing-slash symlink safety (SA Delta 2): isSymlinkStateDir(link + '/') refuses and markCrashHandedOff never writes through
    const victimDir = path.join(tmpRoot, 'handed-victim-dir');
    fs.mkdirSync(victimDir, { recursive: true });
    const linkDir = path.join(tmpRoot, 'handed-link-dir');
    fs.symlinkSync(victimDir, linkDir);
    expect(isSymlinkStateDir(linkDir)).toBe(true);
    expect(isSymlinkStateDir(`${linkDir}/`)).toBe(true);
    expect(isSymlinkStateDir('')).toBe(true);
    markCrashHandedOff(`${linkDir}/`, path.join(linkDir, 'report-crash-0123456789ab.json'));
    expect(fs.readdirSync(victimDir)).toEqual([]);

    // c14: With no coding agent configured, showing the crash path/command marks it handed off so a subsequent run reports current session
    const c14State = path.join(tmpRoot, 'c14-state');
    const c14Dir = path.join(c14State, 'snote');
    fs.mkdirSync(c14Dir, { recursive: true });
    fs.writeFileSync(
      path.join(c14Dir, 'crash-2026-02-03T10-00-00.000Z.json'),
      JSON.stringify({ version: '0.0.1', when: '2026-02-03T10:00:00.000Z', terminal: '80x24', error: { name: 'Error', message: 'boom', stack: [] } }),
    );
    const prevXdg = process.env.XDG_STATE_HOME;
    process.env.XDG_STATE_HOME = c14State;
    delete process.env.SNOTE_AGENT;
    setReportAgentTrust(() => null);
    try {
      const out1: string[] = [];
      expect(await main(['--report', '--agent', '--data-dir', dataDir], { log: (t) => out1.push(t) })).toBe(0);
      expect(out1.join('\n')).toContain('No coding agent configured. Run:');
      const firstFiles = fs.readdirSync(c14Dir).filter((f) => f.startsWith('report-')).sort();
      expect(firstFiles).toHaveLength(1);
      expect(firstFiles[0]).toMatch(/^report-crash-/);
      expect(isCrashHandedOff(c14Dir, path.join(c14Dir, firstFiles[0]))).toBe(true);

      const out2: string[] = [];
      expect(await main(['--report', '--agent', '--data-dir', dataDir], { log: (t) => out2.push(t) })).toBe(0);
      const afterSecond = fs.readdirSync(c14Dir).filter((f) => f.startsWith('report-')).sort();
      expect(afterSecond).toHaveLength(2);
      const liveName = afterSecond.find((f) => f !== firstFiles[0])!;
      expect(JSON.parse(fs.readFileSync(path.join(c14Dir, liveName), 'utf8')).source).toBe('live');
    } finally {
      if (prevXdg === undefined) delete process.env.XDG_STATE_HOME;
      else process.env.XDG_STATE_HOME = prevXdg;
    }
  });

  it('6: (AC6 redaction parity #55/#56/#94) WHEN a crash file has #55 codes, #56 frames/causes/emails, forged fields, and #8 forged keysMasked THEN buildAndWriteReport produces the exact same scrubbed JSON as snote --report', async () => {
    const dirA = path.join(tmpRoot, 'parity-a');
    const dirB = path.join(tmpRoot, 'parity-b');
    const snoteA = path.join(dirA, 'snote');
    const snoteB = path.join(dirB, 'snote');
    fs.mkdirSync(snoteA, { recursive: true });
    fs.mkdirSync(snoteB, { recursive: true });

    const home = '/Users/sample-user';
    const crashPayload = {
      version: '0.2.16',
      when: '2026-03-01T12:00:00.000Z',
      terminal: '80x24',
      forgedTop: 'SECRET-FORGED-TOP',
      error: {
        name: 'TypeError',
        code: 'ERR_INVALID_ARG_TYPE',
        message: `ENOENT: open '${home}/user@example.com/secret.json' SECRET-NOTE-TEXT`,
        stack: [
          `TypeError: ENOENT: open '${home}/user@example.com/secret.json' SECRET-NOTE-TEXT`,
          `    at fn (${home}/user@example.com/app.js:12:3)`,
          '    at SECRET-NOTE-TEXT not a frame',
          '    at ok (/app/snote-main.js:42:5)',
          'Caused by: Error: SECRET-CAUSE',
          '    at inner (/app/inner.js:1:1)',
        ],
      },
      session: {
        version: '0.2.16',
        terminal: '80x24',
        noteCount: 2,
        noteLengths: [10, 20],
        tagCount: 1,
        collectionType: 'all',
        forgedSession: 'SECRET-FORGED-SESSION',
        keysMasked: true,
        keys: [
          { input: 'j', key: { downArrow: false, sequence: 'SMUGGLED-SECRET' } },
          { input: 'hunter2', key: { ctrl: false } },
        ],
      },
    };
    const crashName = 'crash-2026-03-01T12-00-00.000Z.json';
    fs.writeFileSync(path.join(snoteA, crashName), JSON.stringify(crashPayload));
    fs.writeFileSync(path.join(snoteB, crashName), JSON.stringify(crashPayload));

    // Existing `snote --report`
    process.env.XDG_STATE_HOME = dirA;
    const origHome = process.env.HOME;
    expect(await main(['--report', '--data-dir', dataDir], { log: () => {} })).toBe(0);
    const reportAFile = fs.readdirSync(snoteA).find((f) => f.startsWith('report-'))!;
    const jsonA = JSON.parse(fs.readFileSync(path.join(snoteA, reportAFile), 'utf8'));

    // New #168 `buildAndWriteReport`
    const resB = await buildAndWriteReport({ env: { XDG_STATE_HOME: dirB }, home: os.homedir() });
    expect(resB.ok).toBe(true);
    const textB = resB.ok ? fs.readFileSync(resB.path, 'utf8') : '';
    const jsonB = JSON.parse(textB);

    expect(jsonB).toEqual(jsonA);
    expect(textB).not.toContain('SECRET-FORGED-TOP');
    expect(textB).not.toContain('SECRET-FORGED-SESSION');
    expect(textB).not.toContain('SECRET-NOTE-TEXT');
    expect(textB).not.toContain('SECRET-CAUSE');
    expect(textB).not.toContain('SMUGGLED-SECRET');
    expect(textB).not.toContain('hunter2');
    expect(textB).not.toContain('user@example.com');
    expect(jsonB.error.code).toBe('ERR_INVALID_ARG_TYPE');
    expect(origHome).toBeDefined();
  });

  it('7: (Security) WHEN SNOTE_AGENT has shell metacharacters, control chars, traversal, relative path, or untrusted /tmp or world-writable path THEN resolution rejects it fail-closed; /bin/sh and UPG 0775 pass; env scrubbing removes SNOTE_* and NODE_OPTIONS', () => {
    const badAgents = [
      'claude; rm -rf /',
      'claude $(id)',
      'claude `id`',
      'claude && whoami',
      'claude | cat',
      'claude\nwhoami',
      '../../bin/sh',
      './local-agent',
      '/tmp/evil-agent',
      '/var/tmp/evil-agent',
      '/dev/shm/evil-agent',
      '/bin/sh --flag=$(id)',
      '/bin/sh ../etc/passwd',
    ];
    for (const bad of badAgents) {
      expect(resolveCodingAgent({ SNOTE_AGENT: bad, PATH: '/usr/bin:/bin' }, '/nonexistent-home'), bad).toBeNull();
    }

    expect(isUntrustedPath('/tmp/agent')).toBe(true);
    expect(isUntrustedPath('/private/tmp/agent')).toBe(true);
    expect(isUntrustedPath('/var/tmp/agent')).toBe(true);
    expect(isUntrustedPath('/private/var/tmp/agent')).toBe(true);
    expect(isUntrustedPath('/dev/shm/agent')).toBe(true);
    expect(isUntrustedPath('/run/shm/agent')).toBe(true);
    expect(isUntrustedPath('/usr/local/bin/agent')).toBe(false);

    // Real executable in /tmp and in 0700 subdir under /var/tmp is rejected by trustedExecutable
    const tmpBin = path.join('/tmp', `snote-168-untrusted-${process.pid}-${Date.now()}`);
    fs.writeFileSync(tmpBin, '#!/bin/sh\nexit 0\n', { mode: 0o755 });
    const varTmpSub = path.join('/var/tmp', `snote-168-sub-${process.pid}-${Date.now()}`);
    fs.mkdirSync(varTmpSub, { mode: 0o700 });
    const varTmpBin = path.join(varTmpSub, 'agent');
    fs.writeFileSync(varTmpBin, '#!/bin/sh\nexit 0\n', { mode: 0o755 });
    try {
      expect(trustedExecutable(tmpBin)).toBeNull();
      expect(trustedExecutable(varTmpBin)).toBeNull();
      expect(trustedExecutable(fs.realpathSync(varTmpBin))).toBeNull();
    } finally {
      fs.rmSync(tmpBin, { force: true });
      fs.rmSync(varTmpSub, { recursive: true, force: true });
    }

    // World-writable 0777 ancestor dir (with symlink or nested 0755 executable) and 0777 executable are always rejected
    const wwDir = path.join(tmpRoot, 'ww-parent');
    fs.mkdirSync(wwDir, { mode: 0o777 });
    fs.chmodSync(wwDir, 0o777);
    const wwLink = path.join(wwDir, 'omarchy-launch-agent');
    fs.symlinkSync('/bin/sh', wwLink);
    const wwChildDir = path.join(wwDir, 'nested');
    fs.mkdirSync(wwChildDir, { mode: 0o755 });
    fs.chmodSync(wwChildDir, 0o755);
    const wwChildBin = path.join(wwChildDir, 'agent');
    fs.writeFileSync(wwChildBin, '#!/bin/sh\nexit 0\n', { mode: 0o755 });
    const wwFileDir = path.join(tmpRoot, 'ok-dir');
    fs.mkdirSync(wwFileDir, { mode: 0o755 });
    fs.chmodSync(wwFileDir, 0o755);
    const wwBin = path.join(wwFileDir, 'agent-777');
    fs.writeFileSync(wwBin, '#!/bin/sh\nexit 0\n', { mode: 0o777 });
    fs.chmodSync(wwBin, 0o777);
    expect(trustedExecutable(wwLink)).toBeNull();
    expect(trustedExecutable(wwChildBin)).toBeNull();
    expect(trustedExecutable(wwBin)).toBeNull();

    // UPG 0775 dir/file owned by current uid:gid passes when outside /tmp; returns normalized candidate
    if (!isUntrustedPath(tmpRoot)) {
      const upgDir = path.join(tmpRoot, 'upg-parent');
      fs.mkdirSync(upgDir, { mode: 0o775 });
      fs.chmodSync(upgDir, 0o775);
      const upgBin = path.join(upgDir, 'agent');
      fs.writeFileSync(upgBin, '#!/bin/sh\nexit 0\n', { mode: 0o775 });
      fs.chmodSync(upgBin, 0o775);
      expect(trustedExecutable(upgBin)).toBe(path.resolve(upgBin));
    }

    // c6: mise-style symlink shim (outside /tmp) validates target and preserves shim argv[0] path; rejects /tmp and 0777 target escapes
    const shimBase = isUntrustedPath(tmpRoot)
      ? fs.mkdtempSync(path.join(process.cwd(), '.snote-168-shim-'))
      : tmpRoot;
    try {
      const binDir = path.join(shimBase, 'bin');
      const shimsDir = path.join(shimBase, 'shims');
      fs.mkdirSync(binDir, { mode: 0o755, recursive: true });
      fs.mkdirSync(shimsDir, { mode: 0o755, recursive: true });
      const miseTarget = path.join(binDir, 'mise');
      fs.writeFileSync(miseTarget, '#!/bin/sh\nexit 0\n', { mode: 0o755 });
      fs.chmodSync(miseTarget, 0o755);
      const claudeShim = path.join(shimsDir, 'claude');
      fs.symlinkSync(miseTarget, claudeShim);

      expect(trustedExecutable(claudeShim)).toBe(path.resolve(claudeShim));
      expect(path.basename(trustedExecutable(claudeShim)!)).toBe('claude');
      const resolved = resolveCodingAgent({ PATH: shimsDir, SNOTE_AGENT: 'claude' }, '/nonexistent-home', trustedExecutable);
      expect(resolved).toEqual({ source: 'snote_agent', command: path.resolve(claudeShim), args: [], display: 'claude' });

      // Symlink shim escaping into /tmp is rejected
      const tmpEscapeTarget = path.join('/tmp', `snote-168-escape-${process.pid}-${Date.now()}`);
      fs.writeFileSync(tmpEscapeTarget, '#!/bin/sh\nexit 0\n', { mode: 0o755 });
      const tmpEscapeShim = path.join(shimsDir, 'escape-tmp');
      fs.symlinkSync(tmpEscapeTarget, tmpEscapeShim);
      // Symlink shim pointing to world-writable target is rejected
      const wwTarget = path.join(binDir, 'mise-777');
      fs.writeFileSync(wwTarget, '#!/bin/sh\nexit 0\n', { mode: 0o777 });
      fs.chmodSync(wwTarget, 0o777);
      const wwShim = path.join(shimsDir, 'escape-ww');
      fs.symlinkSync(wwTarget, wwShim);
      try {
        expect(trustedExecutable(tmpEscapeShim)).toBeNull();
        expect(trustedExecutable(wwShim)).toBeNull();
      } finally {
        fs.rmSync(tmpEscapeTarget, { force: true });
      }
    } finally {
      if (shimBase !== tmpRoot) fs.rmSync(shimBase, { recursive: true, force: true });
    }

    // Real root:root 0755 system binary passes trustedExecutable on both macOS and Linux and preserves normalized path
    expect(trustedExecutable('/bin/sh')).toBe('/bin/sh');

    // F1: Env scrubbing drops SNOTE_*, LD_*, DYLD_*, BUN_*, Node/Electron preload & shell init vars
    const scrubbed = agentEnv({
      PATH: '/usr/bin',
      HOME: '/home/user',
      TERM: 'xterm-256color',
      SNOTE_AGENT: 'x',
      SNOTE_TOKEN: 'secret',
      LD_PRELOAD: '/evil.so',
      LD_LIBRARY_PATH: '/evil',
      DYLD_INSERT_LIBRARIES: '/evil.dylib',
      BUN_OPTIONS: '--preload=/evil',
      NODE_OPTIONS: '--require=/evil',
      NODE_PATH: '/evil',
      NODE_EXTRA_CA_CERTS: '/evil.pem',
      ELECTRON_RUN_AS_NODE: '1',
      BASH_ENV: '/evil.sh',
      ENV: '/evil.sh',
      IFS: '/',
      CDPATH: '/evil',
      SHELLOPTS: 'xtrace',
      PS4: '$(id)',
    });
    expect(scrubbed).toEqual({ PATH: '/usr/bin', HOME: '/home/user', TERM: 'xterm-256color' });
  });

  it('8: (Security + lazy boundary) WHEN state dir is a symlink THEN buildAndWriteReport refuses without writing through it; AND report-agent stays out of start-set-manifest and uses neither spawnSync nor shell: true', async () => {
    const victimDir = path.join(tmpRoot, 'victim');
    fs.mkdirSync(victimDir, { recursive: true });
    const linkState = path.join(tmpRoot, 'link-state');
    fs.mkdirSync(linkState, { recursive: true });
    fs.symlinkSync(victimDir, path.join(linkState, 'snote'));

    const res = await buildAndWriteReport({ state: makeStore({ stubClient: {} }).getState(), env: { XDG_STATE_HOME: linkState }, home: tmpRoot });
    expect(res).toEqual({ ok: false, error: 'could not be saved' });
    expect(fs.readdirSync(victimDir)).toEqual([]);

    const src = fs.readFileSync(path.join(process.cwd(), 'src/core/report-agent.ts'), 'utf8');
    expect(src).not.toContain('spawnSync');
    expect(src).not.toMatch(/shell\s*:\s*true/);
    expect(src).not.toMatch(/killSignal\s*:/);

    const manifest = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'scripts/start-set-manifest.json'), 'utf8')) as { modules: string[] };
    expect(manifest.modules).not.toContain('src/core/report-agent.ts');
    for (const caller of ['src/tui/report-ask.tsx', 'src/cli/main.tsx']) {
      const code = fs.readFileSync(path.join(process.cwd(), caller), 'utf8');
      expect(code, caller).not.toMatch(/^\s*import\s+(?!type\b).*report-agent/m);
      expect(code, caller).toContain("import('../core/report-agent')");
    }
  });

  it('9: (SA F3, F4, F6, F7) WHEN hostile paths, oversized crashes, planted dedup symlinks, symlinked XDG_STATE_HOME, loose confirms, or detached launches occur THEN every guard holds', async () => {
    // F3: POSIX single-quoting and newline/tab folding in fallbackCommand / agentPrompt / noAgentNotice
    const hostilePath = "/state/o'hare/$(id)`whoami`$HOME\"\nnext\t\u001b[31mred/report.json";
    const fb = fallbackCommand(hostilePath);
    expect(fb).toBe("claude 'Use the snote-fix skill on /state/o'\\''hare/$(id)`whoami`$HOME\" next red/report.json'");
    expect(fb).not.toContain('\n');
    expect(fb).not.toContain('\t');
    expect(fb).not.toContain('\u001b');
    expect(agentPrompt(hostilePath)).not.toMatch(/[\r\n\t\u001b]/);
    expect(noAgentNotice(hostilePath, '1.2 KB').split('\n')).toHaveLength(2);

    // F3: buildAndWriteReport refuses XDG_STATE_HOME with control chars
    const ctrlRes = await buildAndWriteReport({
      state: makeStore({ stubClient: {} }).getState(),
      env: { XDG_STATE_HOME: `${stateDir}\nforged` },
      home: tmpRoot,
    });
    expect(ctrlRes).toEqual({ ok: false, error: 'could not be saved' });

    // F6: symlinked XDG_STATE_HOME parent when snote/ does not exist yet is refused
    const xdgVictim = path.join(tmpRoot, 'xdg-victim');
    fs.mkdirSync(xdgVictim, { recursive: true });
    const symlinkedXdg = path.join(tmpRoot, 'xdg-link');
    fs.symlinkSync(xdgVictim, symlinkedXdg);
    const parentLinkRes = await buildAndWriteReport({
      state: makeStore({ stubClient: {} }).getState(),
      env: { XDG_STATE_HOME: symlinkedXdg },
      home: tmpRoot,
    });
    expect(parentLinkRes).toEqual({ ok: false, error: 'could not be saved' });
    expect(fs.readdirSync(xdgVictim)).toEqual([]);

    // F6: oversized crash file (> MAX_CRASH_BYTES) is rejected by readCrashText and latestCrashFile
    const snoteDir = path.join(stateDir, 'snote');
    fs.mkdirSync(snoteDir, { recursive: true });
    const bigCrash = path.join(snoteDir, 'crash-2026-05-01T00-00-00.000Z.json');
    fs.writeFileSync(bigCrash, 'x'.repeat(MAX_CRASH_BYTES + 16));
    expect(readCrashText(bigCrash)).toBeNull();
    expect(latestCrashFile(snoteDir)).toBeNull();
    fs.rmSync(bigCrash, { force: true });

    // F6: planted symlink at dedup target is explicitly refused and left intact (victim untouched)
    const smallCrash = path.join(snoteDir, 'crash-2026-05-02T00-00-00.000Z.json');
    const smallRaw = JSON.stringify({ version: '0.2.16', when: '2026-05-02T00:00:00.000Z', terminal: '80x24', error: { name: 'Error', message: 'boom', stack: [] } });
    fs.writeFileSync(smallCrash, smallRaw);
    const dedupTarget = crashBundlePathFromRaw(snoteDir, smallCrash, smallRaw)!;
    const victimFile = path.join(tmpRoot, 'victim-file.txt');
    fs.writeFileSync(victimFile, 'DO-NOT-TOUCH');
    fs.symlinkSync(victimFile, dedupTarget);
    const dedupRes = await buildAndWriteReport({ env: { XDG_STATE_HOME: stateDir }, home: tmpRoot });
    expect(dedupRes).toEqual({ ok: false, error: 'could not be saved' });
    expect(fs.lstatSync(dedupTarget).isSymbolicLink()).toBe(true);
    expect(fs.readFileSync(victimFile, 'utf8')).toBe('DO-NOT-TOUCH');
    fs.rmSync(dedupTarget, { force: true });
    fs.rmSync(smallCrash, { force: true });

    // F7: exact y/Y CLI confirmation parsing
    expect(parseCliConfirm('y', true)).toBe(true);
    expect(parseCliConfirm('Y', true)).toBe(true);
    expect(parseCliConfirm('y\n', true)).toBe(false);
    expect(parseCliConfirm('y\n', false)).toBe(true);
    expect(parseCliConfirm('Y\r\n', false)).toBe(true);
    expect(parseCliConfirm('y', false)).toBe(true);
    for (const bad of ['yes\n', 'yes; id\n', 'yfoo\n', ' y\n', 'y\n\n', 'n\n', '']) {
      expect(parseCliConfirm(bad, false), JSON.stringify(bad)).toBe(false);
      expect(parseCliConfirm(bad, true), JSON.stringify(bad)).toBe(false);
    }

    // F4: real detached launch via runReportAgentCli + defaultSpawnDetached returns immediately while detached child survives
    const marker = path.join(tmpRoot, 'detached-survived.txt');
    const childScript = path.join(tmpRoot, 'detached-child.mjs');
    fs.writeFileSync(childScript, "import fs from 'node:fs'; setTimeout(() => fs.writeFileSync(process.argv[2], 'survived'), 120);\n");
    const wrapper = path.join(tmpRoot, 'omarchy-launch-agent');
    fs.writeFileSync(wrapper, `#!/bin/sh\nexec ${sq(process.execPath)} ${sq(childScript)} ${sq(marker)}\n`, { mode: 0o755 });
    setReportAgentTrust((c) => (c.endsWith('/omarchy-launch-agent') ? wrapper : null));

    const cliOut: string[] = [];
    const startedAt = Date.now();
    const rc = await runReportAgentCli(
      (line) => cliOut.push(line),
      async () => makeStore({ stubClient: {} }).getState(),
      async () => true,
    );
    expect(rc).toBe(0);
    expect(Date.now() - startedAt).toBeLessThan(500);
    expect(fs.existsSync(marker)).toBe(false);
    expect(cliOut.join('\n')).toContain('Opened report in your coding agent.');
    await vi.waitFor(() => expect(fs.existsSync(marker)).toBe(true), { timeout: 2500 });
    expect(fs.readFileSync(marker, 'utf8')).toBe('survived');
  });
});
