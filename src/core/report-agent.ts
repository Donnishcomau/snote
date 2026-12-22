// #168: lazy-loaded crash/bug report hand-off to the user's coding agent.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import { storedCrashBundle } from './crash-bundle';
import { crashBundlePathFromRaw, formatBytes, isCrashHandedOff, isSymlinkStateDir, latestCrashFile, markCrashHandedOff, readCrashText, reportStateDir } from './crash-notice';
import { sessionSnapshot, type KeyEvent } from './crash-ring';
import { sanitizeForTerminal } from './sanitize';
import { isSymlinkFolder, readRegularText, secureMkdir, secureWriteFileSync } from './secure-fs';
import type { State } from './store';

export interface ResolvedAgent { source: 'omarchy' | 'snote_agent'; command: string; args: string[]; display: string }
export type TrustExec = (candidate: string) => string | null;
export interface ReportWriteOk { ok: true; path: string; bytes: number; sizeLabel: string; reused: boolean; source: 'crash' | 'live' }
export interface ReportWriteErr { ok: false; error: string }
export type ReportWriteResult = ReportWriteOk | ReportWriteErr;
export type PreparedTuiReport = (ReportWriteOk & { agent: ResolvedAgent | null }) | ReportWriteErr;
export type AgentSpawner = (cmd: string, args: readonly string[], env: NodeJS.ProcessEnv) => Promise<boolean>;

const CTRL = /[\u0000-\u001f\u007f-\u009f]/;
const FAIL: ReportWriteErr = { ok: false, error: 'could not be saved' };
let customTrust: TrustExec | null = null;
let customLauncher: AgentSpawner | null = null;

export function setReportAgentTrust(fn: TrustExec | null): void { customTrust = fn; }
export function setReportAgentLauncher(fn: AgentSpawner | null): void { customLauncher = fn; }
export function isUntrustedPath(p: string): boolean { return /^\/(?:(?:private\/)?(?:tmp|var\/tmp)|(?:dev|run)\/shm)(?:\/|$)/.test(p.replaceAll('\\', '/')); }
function badSyntax(s: string): boolean { return !s || s.length > 512 || CTRL.test(s) || /[;&|$`<>(){}[\]!\\'"*?~#]/.test(s) || /(?:^|\/)\.\.(?:\/|$)/.test(s); }
function oneLine(s: string): string { return sanitizeForTerminal(s).replace(/[\r\n\t]/g, ' '); }
function okOwner(st: fs.Stats, u: number | null): boolean { return u === null || st.uid === 0 || st.uid === u; }
function okPerms(st: fs.Stats, u: number | null, g: number | null): boolean {
  if ((st.mode & 0o002) !== 0) return false;
  if ((st.mode & 0o020) !== 0 && !(u !== null && g !== null && st.uid === u && st.gid === g)) return false;
  return okOwner(st, u);
}
function okExec(st: fs.Stats, u: number | null, g: number | null): boolean { return st.isFile() && (st.mode & 0o111) !== 0 && okPerms(st, u, g); }

function trustedDirs(d: string, u: number | null, g: number | null, n = 0): boolean {
  if (n > 4) return false;
  for (; ;) {
    if (isUntrustedPath(d)) return false;
    const st = fs.lstatSync(d);
    if (!okOwner(st, u)) return false;
    if (st.isSymbolicLink() ? !trustedDirs(fs.realpathSync(d), u, g, n + 1) : !st.isDirectory() || !okPerms(st, u, g)) return false;
    const p = path.dirname(d);
    if (p === d) return true;
    d = p;
  }
}

export function trustedExecutable(candidate: string): string | null {
  try {
    if (badSyntax(candidate) || !path.isAbsolute(candidate)) return null;
    const normalized = path.resolve(candidate);
    const u = typeof process.getuid === 'function' ? process.getuid() : null;
    const g = typeof process.getgid === 'function' ? process.getgid() : null;
    for (let c = normalized, h = 0; h <= 16; h++) {
      if (badSyntax(c) || !path.isAbsolute(c) || isUntrustedPath(c) || !trustedDirs(path.dirname(c), u, g)) return null;
      const st = fs.lstatSync(c);
      if (!okOwner(st, u)) return null;
      if (st.isSymbolicLink()) {
        if (h === 16) return null;
        c = path.resolve(path.dirname(c), fs.readlinkSync(c));
        continue;
      }
      if (!okExec(st, u, g)) return null;
      const r = fs.realpathSync(c);
      if (r === c) return normalized;
      c = r;
    }
    return null;
  } catch { return null; }
}

function hasOmarchyDefaultAgent(home: string): boolean {
  const omDir = path.join(home, '.config', 'omarchy');
  const defDir = path.join(omDir, 'defaults');
  if (isSymlinkFolder(omDir) || isSymlinkFolder(defDir)) return false;
  const txt = readRegularText(path.join(defDir, 'agent'), 256);
  if (!txt) return false;
  const first = txt.split(/\r?\n/, 1)[0]?.trim() ?? '';
  return /^[A-Za-z0-9._-]{1,64}$/.test(first);
}

function findOnPath(name: string, pv: string | undefined, trust: TrustExec): string | null {
  if (!/^[A-Za-z0-9._+-]{1,64}$/.test(name) || !pv) return null;
  for (const d of pv.split(path.delimiter)) {
    if (!d || !path.isAbsolute(d) || badSyntax(d) || isUntrustedPath(d)) continue;
    const hit = trust(path.join(d, name));
    if (hit) return hit;
  }
  return null;
}

export function resolveCodingAgent(env: NodeJS.ProcessEnv = process.env, home: string = os.homedir(), trust: TrustExec = customTrust ?? trustedExecutable): ResolvedAgent | null {
  for (const name of ['omarchy-agent-prompt', 'omarchy-launch-agent'] as const) {
    if (name === 'omarchy-agent-prompt' && !hasOmarchyDefaultAgent(home)) continue;
    const om = trust(path.join(home, '.local', 'share', 'omarchy', 'bin', name)) ?? findOnPath(name, env.PATH, trust);
    if (om) return { source: 'omarchy', command: om, args: [], display: name };
  }
  const raw = env.SNOTE_AGENT?.trim() ?? '';
  if (!raw || badSyntax(raw)) return null;
  const [head, ...rest] = raw.split(/\s+/);
  if (!head || rest.length >= 16) return null;
  const cmd = head.includes('/') ? (path.isAbsolute(head) ? trust(head) : null) : findOnPath(head, env.PATH, trust);
  if (!cmd || rest.some((a) => !/^[A-Za-z0-9._:=+/@-]{1,128}$/.test(a) || /(?:^|\/)\.\.(?:\/|$)/.test(a))) return null;
  return { source: 'snote_agent', command: cmd, args: rest, display: oneLine(path.basename(cmd)) };
}

export function agentEnv(env: NodeJS.ProcessEnv = process.env): NodeJS.ProcessEnv {
  const out: NodeJS.ProcessEnv = {};
  const re = /^(?:(?:SNOTE|LD|DYLD|BUN)_.*|NODE_(?:OPTIONS|PATH|EXTRA_CA_CERTS)|ELECTRON_RUN_AS_NODE|BASH_ENV|ENV|IFS|CDPATH|SHELLOPTS|PS4)$/i;
  for (const [k, v] of Object.entries(env)) if (v !== undefined && !re.test(k)) out[k] = v;
  return out;
}

export function agentPrompt(p: string): string { return `Use the snote-fix skill on ${oneLine(p)}`; }
export function fallbackCommand(p: string): string { return `claude '${agentPrompt(p).replace(/'/g, `'\\''`)}'`; }
export function noAgentNotice(p: string, sz: string): string { return `Report saved (${oneLine(sz)}): ${oneLine(p)}\nNo agent configured. Run: ${fallbackCommand(p)}`; }

function defaultSpawnDetached(cmd: string, args: readonly string[], env: NodeJS.ProcessEnv): Promise<boolean> {
  return new Promise((res) => {
    let end = false;
    let t: ReturnType<typeof setTimeout> | undefined;
    const done = (ok: boolean): void => { if (!end) { end = true; if (t) clearTimeout(t); res(ok); } };
    try {
      const child = spawn(cmd, [...args], { detached: true, stdio: 'ignore', shell: false, env });
      t = setTimeout(() => { child.unref(); done(false); }, 10_000);
      t.unref();
      child.once('error', () => done(false));
      child.once('spawn', () => { child.unref(); done(true); });
    } catch { done(false); }
  });
}

export async function launchCodingAgent(agent: ResolvedAgent, bundlePath: string, opts?: { env?: NodeJS.ProcessEnv; launcher?: AgentSpawner; trust?: TrustExec }): Promise<boolean> {
  if (!bundlePath || CTRL.test(bundlePath)) return false;
  const rawEnv = opts?.env ?? process.env;
  const env = agentEnv(rawEnv);
  const run = opts?.launcher ?? customLauncher ?? defaultSpawnDetached;
  const trust = opts?.trust ?? customTrust ?? trustedExecutable;
  const prompt = agentPrompt(bundlePath);
  if (agent.source === 'omarchy') return run(agent.command, [prompt], env);
  const tui = findOnPath('omarchy-launch-tui', rawEnv.PATH, trust);
  if (tui && await run(tui, [agent.command, ...agent.args, prompt], env)) return true;
  const xdg = findOnPath('xdg-terminal-exec', rawEnv.PATH, trust);
  return Boolean(xdg && await run(xdg, ['-e', agent.command, ...agent.args, prompt], env));
}

export async function buildAndWriteReport(opts: {
  state?: State; loadLiveState?: () => Promise<State>; keyLog?: KeyEvent[];
  columns?: number; rows?: number; env?: NodeJS.ProcessEnv; home?: string; now?: Date; preferCrash?: boolean;
}): Promise<ReportWriteResult> {
  const home = opts.home ?? os.homedir();
  const dir = reportStateDir(opts.env ?? process.env, home);
  if (!dir || CTRL.test(dir) || isSymlinkStateDir(dir)) return FAIL;
  const u = typeof process.getuid === 'function' ? process.getuid() : null;
  try {
    const ds = fs.lstatSync(dir);
    if (!ds.isDirectory() || (u !== null && ds.uid !== u)) return FAIL;
  } catch (e) { if ((e as NodeJS.ErrnoException).code !== 'ENOENT') return FAIL; }

  const cf = latestCrashFile(dir);
  let bundle: Record<string, unknown>;
  let targetFile: string;
  let useCrash = false;
  let existing: string | null = null;
  try {
    if (cf) {
      const raw = readCrashText(cf);
      const dedup = raw !== null ? crashBundlePathFromRaw(dir, cf, raw) : null;
      if (raw === null || !dedup) return FAIL;
      if (!isCrashHandedOff(dir, dedup)) {
        const dedupText = readRegularText(dedup);
        if (dedupText === null) return FAIL;
        useCrash = true;
        existing = dedupText;
        bundle = storedCrashBundle(JSON.parse(raw) as Record<string, unknown>, home);
        targetFile = dedup;
      }
    }
    if (!useCrash) {
      const st = opts.state ?? (opts.loadLiveState ? await opts.loadLiveState() : undefined);
      if (!st) return FAIL;
      bundle = { source: 'live', session: sessionSnapshot(st, opts.keyLog ?? [], { columns: opts.columns ?? process.stdout.columns ?? 80, rows: opts.rows ?? process.stdout.rows ?? 24, version: '0.0.1' }) };
      targetFile = path.join(dir, `report-${(opts.now ?? new Date()).toISOString().replaceAll(':', '-')}.json`);
      existing = readRegularText(targetFile);
    }
  } catch { return FAIL; }

  const payload = JSON.stringify(bundle!, null, 2);
  const bytes = Buffer.byteLength(payload, 'utf8');
  if (existing === null) return FAIL;
  const reused = useCrash && existing === payload;
  if (!reused) {
    try { secureMkdir(dir); secureWriteFileSync(targetFile!, payload); } catch { return FAIL; }
  }
  return { ok: true, path: targetFile!, bytes, sizeLabel: formatBytes(bytes), reused, source: useCrash ? 'crash' : 'live' };
}

export async function prepareTuiReport(opts: {
  state: State; keyLog: KeyEvent[]; columns?: number; rows?: number; env?: NodeJS.ProcessEnv; home?: string; preferCrash?: boolean;
}): Promise<PreparedTuiReport> {
  const r = await buildAndWriteReport(opts);
  return r.ok === false ? r : { ...r, agent: resolveCodingAgent(opts.env, opts.home) };
}

export function parseCliConfirm(chunk: Buffer | string, raw = false): boolean {
  const s = typeof chunk === 'string' ? chunk : chunk.toString('utf8');
  const v = raw ? s : s.replace(/(?:\r\n|\r|\n)$/, '');
  return /^[yY]$/.test(v);
}

function defaultCliConfirm(): Promise<boolean> {
  const s = process.stdin;
  return new Promise((res) => {
    let end = false;
    let raw = false;
    const can = Boolean(s.isTTY && typeof s.setRawMode === 'function');
    const prev = can ? Boolean((s as { isRaw?: boolean }).isRaw) : false;
    const done = (ok: boolean): void => {
      if (end) return;
      end = true; clearTimeout(t);
      s.off('data', onD); s.off('end', onE); s.off('error', onE);
      if (can) try { s.setRawMode(prev); } catch { /* ignore */ }
      s.pause(); res(ok);
    };
    const t = setTimeout(() => done(false), 60_000);
    const onE = (): void => done(false);
    const onD = (c: Buffer | string): void => done(parseCliConfirm(c, raw));
    if (can) try { s.setRawMode(true); raw = true; } catch { /* ignore */ }
    s.resume(); s.on('data', onD); s.on('end', onE); s.on('error', onE);
  });
}

export async function runReportAgentCli(writeLine: (t: string) => void, loadLiveState: () => Promise<State>, confirm?: (q: string) => Promise<boolean>, keyLog: KeyEvent[] = []): Promise<number> {
  const r = await buildAndWriteReport({ loadLiveState, keyLog });
  if (r.ok === false) { writeLine(r.error); return 0; }
  writeLine(`${oneLine(r.path)} (${oneLine(r.sizeLabel)})`);
  const agent = resolveCodingAgent();
  if (!agent) {
    if (r.source === 'crash') markCrashHandedOff(path.dirname(r.path), r.path);
    writeLine(`No coding agent configured. Run: ${fallbackCommand(r.path)}`);
    return 0;
  }
  const q = 'Open in your agent? (y/n)';
  writeLine(q);
  if (!(confirm ? await confirm(q) : await defaultCliConfirm())) { writeLine('Cancelled.'); return 0; }
  const opened = await launchCodingAgent(agent, r.path);
  if (opened && r.source === 'crash') markCrashHandedOff(path.dirname(r.path), r.path);
  writeLine(opened ? 'Opened report in your coding agent.' : `Could not start agent. Run: ${fallbackCommand(r.path)}`);
  return 0;
}
