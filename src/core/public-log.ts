// #169: log a scrubbed, clean, user-confirmed report to Donnishcomau/snote via the user's own gh CLI.
// proof: test/core/public-log.test.ts
import { spawn } from 'node:child_process';
import * as fs from 'node:fs';
import * as path from 'node:path';
import {
  buildPublicReport, checkPublicClean, crashSignature, descHashOf, escRe, loadLocalNoteTexts, MAX_PUBLIC_DESC_LEN,
  normalizeForCleanCheck, safeToken, sanitizeInlineField,
  type BuiltPublicReport, type CleanCheckOptions, type CleanCheckResult,
} from './public-log-clean';
import { sanitizeForTerminal } from './sanitize';
import { isSymlinkFolder, readRegularText, secureMkdir, secureWriteFileSync } from './secure-fs';

export {
  buildPublicReport, checkPublicClean, crashSignature, descHashOf, loadLocalNoteTexts,
  normalizeForCleanCheck, safeToken, sanitizeInlineField,
  type BuiltPublicReport, type CleanCheckOptions, type CleanCheckResult,
};

export const PUBLIC_REPO = 'Donnishcomau/snote';
export const PUBLIC_LABEL = 'from-user';
export const RECENT_CRASH_MS = 24 * 60 * 60 * 1000;
const FILED_FILE = 'public-log-filed.json';
const GH_TIMEOUT_MS = 15000;
const GH_MAX_BYTES = 262144;
const MAX_FILED = 200;
const MAX_FILED_BYTES = 32768;
const MAX_URL_LEN = 256;
const SIG_HEX_RE = /^[0-9a-f]{12}$/;
const SIG_TAG_RE = /^crash-sig:[0-9a-f]{12}$/;
const FILED_URL_RE = /^https:\/\/github\.com\/Donnishcomau\/snote\/issues\/\d+(?:#issuecomment-\d+)?$/;
const LABEL_ERR_RE = /\b(?:labels?|not found|403|404|422|permissions?)\b/i;
export const isLabelCreateError = (r: GhResult): boolean => !r.ok && r.code !== null && r.code !== 0 && LABEL_ERR_RE.test(`${r.stderr}\n${r.stdout}`);
const DROP_ENV = /^(?:NODE_OPTIONS|BASH_ENV|ENV|IFS|GH_HOST|GH_REPO|GH_DEBUG|DEBUG|GH_ENTERPRISE_TOKEN|GITHUB_ENTERPRISE_TOKEN|GH_PAGER|PAGER|GH_EDITOR|EDITOR|VISUAL|GH_BROWSER|BROWSER|GH_FORCE_TTY|(?:BUN|LD|DYLD|SNOTE|GIT)_)/i;

export interface GhResult { ok: boolean; code: number | null; stdout: string; stderr: string; error?: string }
export interface GhRunOptions { timeoutMs?: number; env?: NodeJS.ProcessEnv }
export type GhRunner = (args: readonly string[], opts?: GhRunOptions) => Promise<GhResult>;
export interface LogPublicOptions extends CleanCheckOptions {
  version?: string; platform?: string; nodeVersion?: string; description?: string;
  stateDir: string; dataDir?: string;
  log: (text: string) => void;
  ask?: (prompt: string) => Promise<string | null>;
  input?: NodeJS.ReadableStream;
  runner?: GhRunner;
}
export interface LogPublicResult {
  ok: boolean;
  status: 'created' | 'commented' | 'cancelled' | 'not-clean' | 'already-filed' | 'unavailable';
  signature: string; issueNumber?: number; url?: string; reason?: string;
}

export function scrubGhEnv(env: NodeJS.ProcessEnv = process.env): NodeJS.ProcessEnv {
  const out: NodeJS.ProcessEnv = {};
  for (const [k, v] of Object.entries(env)) if (v !== undefined && !DROP_ENV.test(k)) out[k] = v;
  return { ...out, GH_HOST: 'github.com', GH_PAGER: '', GH_PROMPT_DISABLED: '1', GH_NO_UPDATE_NOTIFIER: '1', NO_COLOR: '1' };
}

export function runGh(args: readonly string[], opts?: GhRunOptions): Promise<GhResult> {
  const timeout = Math.max(100, Math.min(opts?.timeoutMs ?? GH_TIMEOUT_MS, 60000));
  return new Promise((resolve) => {
    let settled = false, stdout = '', stderr = '', bytes = 0, capped = false;
    const done = (r: GhResult): void => { if (!settled) { settled = true; resolve(r); } };
    const child = spawn('gh', [...args], {
      shell: false, stdio: ['ignore', 'pipe', 'pipe'], timeout, env: scrubGhEnv(opts?.env ?? process.env), killSignal: 'SIGKILL',
    });
    const take = (err: boolean, c: Buffer): void => {
      if ((bytes += c.length) > GH_MAX_BYTES) { capped = true; child.kill('SIGKILL'); return; }
      if (err) stderr += c.toString('utf8'); else stdout += c.toString('utf8');
    };
    child.stdout?.on('data', (c: Buffer) => take(false, c));
    child.stderr?.on('data', (c: Buffer) => take(true, c));
    child.once('error', (e: NodeJS.ErrnoException) => done({ ok: false, code: null, stdout, stderr, error: e.code ?? e.message }));
    child.once('close', (code, sig) => {
      const error = capped ? 'output limit' : sig ? `killed (${sig})` : undefined;
      done({ ok: !capped && code === 0 && sig === null, code, stdout, stderr, ...(error ? { error } : {}) });
    });
  });
}

export const isExactYes = (answer: string | null | undefined): boolean =>
  typeof answer === 'string' && /^[yY]$/.test(answer);

export function readOneLine(stream: NodeJS.ReadableStream, maxBytes = 64): Promise<string | null> {
  return new Promise((resolve) => {
    let buf = '', done = false;
    const finish = (v: string | null): void => {
      if (done) return;
      done = true;
      stream.off('data', onData); stream.off('end', onEnd); stream.off('error', onError); stream.pause?.();
      resolve(v);
    };
    const onError = (): void => finish(null);
    const onEnd = (): void => { const clean = buf.length > 0 ? buf.replace(/\r?\n$/, '') : null; finish(clean !== null && /[\r\n]/.test(clean) ? null : clean); };
    const onData = (chunk: Buffer | string): void => {
      buf += typeof chunk === 'string' ? chunk : chunk.toString('utf8');
      if (Buffer.byteLength(buf, 'utf8') > maxBytes) return finish(null);
      const nl = buf.indexOf('\n');
      if (nl >= 0) { const line = nl < buf.length - 1 ? null : buf.slice(0, nl).replace(/\r$/, ''); finish(line && line.includes('\r') ? null : line); }
    };
    stream.on('data', onData); stream.once('end', onEnd); stream.once('error', onError); stream.resume?.();
  });
}

export async function confirmPublicFiling(
  preview: { title: string; body: string; note?: string },
  opts: { log: (text: string) => void; ask?: (prompt: string) => Promise<string | null>; input?: NodeJS.ReadableStream },
): Promise<boolean> {
  if (!opts.ask && !opts.input && process.stdin.isTTY !== true) return false;
  const title = sanitizeForTerminal(preview.title);
  const body = sanitizeForTerminal(preview.body);
  const note = preview.note ? sanitizeForTerminal(preview.note) : undefined;
  opts.log(`--- Public issue preview (${PUBLIC_REPO}) ---`);
  if (note) opts.log(note);
  opts.log(`Title: ${title}\nBody:\n${body}\n--- End preview ---`);
  const prompt = `File this to ${PUBLIC_REPO} with your gh account? [y/N]`;
  const answer = opts.ask ? await opts.ask(prompt) : (opts.log(prompt), await readOneLine(opts.input ?? process.stdin));
  return isExactYes(answer);
}

type FiledEntry = { sig: string; at: string; issueNumber?: number; url?: string; descHash?: string };

export function isRecentCrash(crashFile: string, rawBundle: Record<string, unknown>, nowMs = Date.now()): boolean {
  if (!crashFile) return false;
  const cleanFile = path.resolve(crashFile);
  if (isSymlinkFolder(path.dirname(cleanFile))) return false;
  let st: fs.Stats;
  try { st = fs.lstatSync(cleanFile); } catch { return false; }
  if (!st.isFile()) return false;
  const parsed = typeof rawBundle.when === 'string' ? Date.parse(rawBundle.when) : Number.NaN;
  const ts = Number.isFinite(parsed) ? parsed : st.mtimeMs;
  return Number.isFinite(ts) && nowMs - ts <= RECENT_CRASH_MS && ts <= nowMs + 60_000;
}

function readFiled(stateDir: string): FiledEntry[] | null {
  if (!stateDir) return null;
  const clean = path.resolve(stateDir);
  if (isSymlinkFolder(clean)) return null;
  const file = path.join(clean, FILED_FILE);
  const raw = readRegularText(file, MAX_FILED_BYTES + 1);
  if (raw === null) return null;
  if (!raw || Buffer.byteLength(raw, 'utf8') > MAX_FILED_BYTES) return [];
  try {
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed)
      ? parsed.filter((e): e is FiledEntry => typeof e === 'object' && e !== null && typeof (e as FiledEntry).sig === 'string' && SIG_HEX_RE.test((e as FiledEntry).sig)).slice(-MAX_FILED)
      : [];
  } catch { return []; }
}

export function hasFiledSignature(stateDir: string, signature: string): boolean {
  if (!stateDir || !SIG_HEX_RE.test(signature)) return false;
  const list = readFiled(path.resolve(stateDir));
  return list !== null && list.some((e) => e.sig === signature);
}

export function isCrashFiledWithSameDesc(stateDir: string, signature: string, description?: string): boolean {
  if (!stateDir || !SIG_HEX_RE.test(signature)) return false;
  const list = readFiled(path.resolve(stateDir));
  const want = descHashOf(description);
  return list !== null && list.some((e) => e.sig === signature && (typeof e.descHash === 'string' && SIG_HEX_RE.test(e.descHash) ? e.descHash : '') === want);
}

export function shouldUseCrashBundle(
  crashFile: string, rawBundle: Record<string, unknown>, scrubbedBundle: Record<string, unknown>,
  stateDir: string, description?: string, nowMs = Date.now(),
): boolean {
  if (!stateDir || !crashFile || isSymlinkFolder(path.resolve(stateDir))) return false;
  try { if (!fs.lstatSync(path.resolve(crashFile)).isFile()) return false; } catch { return false; }
  const desc = description ? sanitizeInlineField(description, MAX_PUBLIC_DESC_LEN) : '';
  const recent = isRecentCrash(crashFile, rawBundle, nowMs);
  const crashSig = crashSignature(scrubbedBundle);
  const alreadyFiled = hasFiledSignature(stateDir, crashSig);
  const sameCommandRepeat = alreadyFiled && (!desc || isCrashFiledWithSameDesc(stateDir, crashSig, desc));
  return sameCommandRepeat || (!alreadyFiled && (recent || !desc));
}

export function recordFiledSignature(stateDir: string, signature: string, meta?: { issueNumber?: number; url?: string; descHash?: string }): boolean {
  if (!stateDir || !SIG_HEX_RE.test(signature)) return false;
  const clean = path.resolve(stateDir);
  if (isSymlinkFolder(clean)) return false;
  const existing = readFiled(clean);
  if (existing === null) return false;
  const entry: FiledEntry = { sig: signature, at: new Date().toISOString() };
  if (meta?.issueNumber !== undefined && (typeof meta.issueNumber !== 'number' || !Number.isSafeInteger(meta.issueNumber) || meta.issueNumber <= 0)) return false;
  if (meta?.issueNumber !== undefined) entry.issueNumber = meta.issueNumber;
  if (meta?.url !== undefined && (typeof meta.url !== 'string' || meta.url.length > MAX_URL_LEN || !FILED_URL_RE.test(meta.url))) return false;
  if (meta?.url !== undefined) entry.url = meta.url;
  if (meta?.descHash !== undefined && meta.descHash !== '') {
    if (typeof meta.descHash !== 'string' || !SIG_HEX_RE.test(meta.descHash)) return false;
    entry.descHash = meta.descHash;
  }
  const cur = existing.filter((e) => e.sig !== signature);
  cur.push(entry);
  let trimmed = cur.slice(-MAX_FILED);
  let json = JSON.stringify(trimmed, null, 2);
  while (trimmed.length > 1 && Buffer.byteLength(json, 'utf8') > MAX_FILED_BYTES) {
    trimmed = trimmed.slice(1);
    json = JSON.stringify(trimmed, null, 2);
  }
  if (Buffer.byteLength(json, 'utf8') > MAX_FILED_BYTES) return false;
  const file = path.join(clean, FILED_FILE);
  try { secureMkdir(clean); secureWriteFileSync(file, json); return true; } catch { return false; }
}

export async function checkGhReady(runner: GhRunner = runGh): Promise<{ ok: boolean; error?: string }> {
  const r = await runner(['auth', 'status', '--hostname=github.com']);
  return r.ok ? { ok: true } : { ok: false, error: r.error === 'ENOENT' ? 'gh is not installed' : 'gh is not signed in or GitHub is unreachable' };
}

export async function findOpenIssueBySignature(sigTag: string, runner: GhRunner = runGh): Promise<{ ok: boolean; issueNumber: number | null; error?: string }> {
  if (!SIG_TAG_RE.test(sigTag)) return { ok: false, issueNumber: null, error: 'invalid signature' };
  const r = await runner([
    'issue', 'list',
    `--repo=${PUBLIC_REPO}`,
    '--state=open',
    `--search="${sigTag}"`,
    '--json=number,state,title,body',
    '--limit=20',
  ]);
  if (!r.ok) return { ok: false, issueNumber: null, error: r.error ?? (r.stderr.trim() || 'could not query GitHub') };
  try {
    const list = JSON.parse(r.stdout) as unknown;
    if (!Array.isArray(list)) return { ok: true, issueNumber: null };
    const boundaryRe = new RegExp(`(?<![A-Za-z0-9_-])${escRe(sigTag)}(?![A-Za-z0-9_-])`);
    for (const item of list) {
      const o = typeof item === 'object' && item !== null ? (item as { number?: unknown; state?: unknown; title?: unknown; body?: unknown }) : null;
      if (!o || o.state !== 'OPEN') continue;
      const num = typeof o.number === 'number' && Number.isSafeInteger(o.number) && o.number > 0 ? o.number : null;
      if (num !== null && ((typeof o.body === 'string' && boundaryRe.test(o.body)) || (typeof o.title === 'string' && boundaryRe.test(o.title)))) {
        return { ok: true, issueNumber: num };
      }
    }
    return { ok: true, issueNumber: null };
  } catch { return { ok: false, issueNumber: null, error: 'unexpected gh output' }; }
}

export async function logPublicReport(bundle: Record<string, unknown>, opts: LogPublicOptions): Promise<LogPublicResult> {
  const runner = opts.runner ?? runGh;
  const report = buildPublicReport(bundle, opts);
  if (!report.hasError && !report.description) {
    const reason = 'Need --description "<one-line summary>" to log a non-crash report publicly.';
    opts.log(reason);
    return { ok: false, status: 'not-clean', signature: '', reason };
  }
  const comment = `+1\n\n- version: ${report.version}\n- platform: ${report.platform}\n- ${report.sigTag}`;
  const local = loadLocalNoteTexts(opts.dataDir);
  if (!local.ok) { opts.log(local.reason!); return { ok: false, status: 'not-clean', signature: report.signature, reason: local.reason }; }
  const cleanOpts: CleanCheckOptions = {
    noteTexts: [...(opts.noteTexts ?? []), ...local.noteTexts],
    noteTags: [...(opts.noteTags ?? []), ...local.noteTags],
    description: report.description, hostname: opts.hostname, homeDir: opts.homeDir, username: opts.username,
  };
  const clean = checkPublicClean(report, cleanOpts);
  if (!clean.ok) { opts.log(clean.reason!); return { ok: false, status: 'not-clean', signature: report.signature, reason: clean.reason }; }
  const cc = checkPublicClean(comment, { ...cleanOpts, description: '' });
  if (!cc.ok) { opts.log(cc.reason!); return { ok: false, status: 'not-clean', signature: report.signature, reason: cc.reason }; }
  if (hasFiledSignature(opts.stateDir, report.signature)) {
    opts.log(`Already logged (${report.sigTag}); nothing filed.`);
    return { ok: true, status: 'already-filed', signature: report.signature };
  }
  const confirmed = await confirmPublicFiling(
    { title: report.title, body: report.body, note: `If an open issue with ${report.sigTag} exists, will post comment:\n${comment}` },
    { log: opts.log, ask: opts.ask, input: opts.input },
  );
  if (!confirmed) { opts.log('Cancelled; nothing filed.'); return { ok: true, status: 'cancelled', signature: report.signature }; }
  if (hasFiledSignature(opts.stateDir, report.signature)) {
    opts.log(`Already logged (${report.sigTag}); nothing filed.`);
    return { ok: true, status: 'already-filed', signature: report.signature };
  }
  const ready = await checkGhReady(runner);
  if (!ready.ok) { opts.log(`Public log skipped (${ready.error}); local report kept.`); return { ok: false, status: 'unavailable', signature: report.signature, reason: ready.error }; }
  const existing = await findOpenIssueBySignature(report.sigTag, runner);
  if (!existing.ok) { opts.log(`Public log skipped (${existing.error}); local report kept.`); return { ok: false, status: 'unavailable', signature: report.signature, reason: existing.error }; }
  const dup = existing.issueNumber;
  let res: GhResult;
  if (dup !== null) {
    res = await runner(['issue', 'comment', `--repo=${PUBLIC_REPO}`, `--body=${comment}`, '--', String(dup)]);
  } else {
    const createArgs = ['issue', 'create', `--repo=${PUBLIC_REPO}`, `--title=${report.title}`, `--body=${report.body}`];
    res = await runner(['issue', 'create', `--repo=${PUBLIC_REPO}`, `--label=${PUBLIC_LABEL}`, `--title=${report.title}`, `--body=${report.body}`]);
    if (isLabelCreateError(res)) res = await runner(createArgs);
  }
  if (!res.ok) {
    const reason = res.error ?? (res.stderr.trim() || 'gh failed');
    opts.log(`Public log failed (${reason}); local report kept.`);
    return { ok: false, status: 'unavailable', signature: report.signature, reason };
  }
  const rawUrl = res.stdout.trim();
  const url = rawUrl && rawUrl.length <= MAX_URL_LEN && FILED_URL_RE.test(rawUrl) ? rawUrl : undefined;
  const parsedNum = url ? Number(/\/issues\/(\d+)\b/.exec(url)?.[1] ?? 0) : 0;
  const issueNumber = dup ?? (Number.isSafeInteger(parsedNum) && parsedNum > 0 ? parsedNum : undefined);
  const descHash = descHashOf(report.description);
  recordFiledSignature(opts.stateDir, report.signature, { ...(issueNumber !== undefined ? { issueNumber } : {}), ...(url !== undefined ? { url } : {}), ...(descHash ? { descHash } : {}) });
  opts.log(dup !== null ? `Commented +1 on #${dup}${url ? `: ${url}` : ''}` : `Logged public issue${url ? `: ${url}` : ''}`);
  return { ok: true, status: dup !== null ? 'commented' : 'created', signature: report.signature, issueNumber, url };
}
