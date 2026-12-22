// #170: verified users submit one-line suggestions to Donnishcomau/snote via their own gh CLI.
// proof: test/core/public-suggest.test.ts
import * as fs from 'node:fs';
import * as path from 'node:path';
import {
  PUBLIC_REPO, checkGhReady, checkPublicClean, confirmPublicFiling, isExactYes, isLabelCreateError,
  loadLocalNoteTexts, readOneLine, runGh, type CleanCheckOptions, type GhRunner,
} from './public-log';
import { safeToken, sanitizeInlineField } from './public-log-clean';
import { sanitizeForTerminal } from './sanitize';
import { isSymlinkFolder, readRegularText, secureMkdir, secureWriteFileSync } from './secure-fs';

export const SUGGEST_LABEL = 'suggestion';
export const DAILY_SUGGEST_LIMIT = 5;
export const GH_LOGIN_RE = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,37}[A-Za-z0-9])?$/;

const LIMIT_FILE = 'public-suggest-limit.json';
const MAX_STATE_BYTES = 4 * 1024 * 1024;
const MAX_LIMIT_BYTES = 32768;
const MAX_LIMIT_ENTRIES = 200;
const MAX_SUGGEST_LEN = 200;
const MAX_TITLE_SUGGEST_LEN = 120;
const MAX_TOKENIZE_LEN = 500;
const MAX_LINE_BYTES = 2048;
const MAX_URL_LEN = 256;
const UTC_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const VERSION_RE = /^[A-Za-z0-9][A-Za-z0-9._+-]{0,39}$/;
const ISSUE_URL_RE = /^https:\/\/github\.com\/Donnishcomau\/snote\/issues\/\d+(?:#issuecomment-\d+)?$/;
const BUG_ISSUE_RE = /^(?:bug\s+report\b)|crash-sig:/i;
const BUG_LABEL_RE = /^(?:bug|from-user)$/i;
const STOP_WORD_RE = /^(?:a|an|the|to|for|of|in|on|at|by|with|from|is|be|it|or|and|as|add|support|please|allow|snote|feature|request|suggestion)$/;

export interface SimilarSuggestion { number: number; title: string; url: string; score: number }
export interface SuggestOptions extends CleanCheckOptions {
  version?: string; stateDir: string; dataDir?: string;
  log: (text: string) => void;
  ask?: (prompt: string) => Promise<string | null>;
  input?: NodeJS.ReadableStream;
  runner?: GhRunner;
  now?: () => Date;
}
export interface SuggestResult {
  ok: boolean;
  status: 'created' | 'commented' | 'cancelled' | 'unverified' | 'not-clean' | 'limit-reached' | 'unavailable';
  issueNumber?: number; url?: string; login?: string; reason?: string;
}

export const utcDay = (now: Date = new Date()): string => now.toISOString().slice(0, 10);

export function hasLocalSyncState(dataDir?: string): boolean {
  if (!dataDir) return false;
  const dir = path.resolve(dataDir);
  if (isSymlinkFolder(dir)) return false;
  try { if (!fs.lstatSync(dir).isDirectory()) return false; } catch { return false; }
  let names: string[];
  try { names = fs.readdirSync(dir); } catch { return false; }
  for (const name of names) {
    const sub = path.join(dir, name);
    if (isSymlinkFolder(sub)) continue;
    try { if (!fs.lstatSync(sub).isDirectory()) continue; } catch { continue; }
    const raw = readRegularText(path.join(sub, 'state.json'), MAX_STATE_BYTES + 1);
    if (!raw || raw.length > MAX_STATE_BYTES || Buffer.byteLength(raw, 'utf8') > MAX_STATE_BYTES) continue;
    try {
      const parsed = JSON.parse(raw) as unknown;
      if (typeof parsed === 'object' && parsed !== null && !Array.isArray(parsed)) return true;
    } catch { continue; }
  }
  return false;
}

function readSuggestLog(stateDir: string): { ok: boolean; dates: string[]; error?: string } {
  if (!stateDir) return { ok: false, dates: [], error: 'state dir missing' };
  const dir = path.resolve(stateDir);
  if (isSymlinkFolder(dir)) return { ok: false, dates: [], error: 'state dir symlink' };
  const file = path.join(dir, LIMIT_FILE);
  let st: fs.Stats;
  try { st = fs.lstatSync(file); } catch (e) {
    return (e as NodeJS.ErrnoException).code === 'ENOENT' ? { ok: true, dates: [] } : { ok: false, dates: [], error: 'limit store unreadable' };
  }
  if (!st.isFile()) return { ok: false, dates: [], error: 'limit store non-regular' };
  const raw = readRegularText(file, MAX_LIMIT_BYTES + 1);
  if (raw === null || raw === '') return { ok: false, dates: [], error: 'limit store unreadable' };
  if (Buffer.byteLength(raw, 'utf8') > MAX_LIMIT_BYTES) return { ok: false, dates: [], error: 'limit store oversized' };
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return { ok: false, dates: [], error: 'limit store corrupt' };
    const dates: string[] = [];
    for (const item of parsed) {
      if (typeof item !== 'string' || !UTC_DATE_RE.test(item)) return { ok: false, dates: [], error: 'limit store corrupt' };
      dates.push(item);
    }
    return { ok: true, dates: dates.slice(-MAX_LIMIT_ENTRIES) };
  } catch { return { ok: false, dates: [], error: 'limit store corrupt' }; }
}

export function checkSuggestLimit(stateDir: string, today = utcDay()): { ok: boolean; count: number; reason?: string } {
  if (!UTC_DATE_RE.test(today)) return { ok: false, count: DAILY_SUGGEST_LIMIT, reason: 'limit reached' };
  const loaded = readSuggestLog(stateDir);
  if (!loaded.ok) return { ok: false, count: DAILY_SUGGEST_LIMIT, reason: `limit reached (${loaded.error})` };
  const count = loaded.dates.filter((d) => d === today).length;
  return count >= DAILY_SUGGEST_LIMIT ? { ok: false, count, reason: 'limit reached' } : { ok: true, count };
}

export function recordSuggestionSent(stateDir: string, today = utcDay()): boolean {
  if (!stateDir || !UTC_DATE_RE.test(today)) return false;
  const dir = path.resolve(stateDir);
  if (isSymlinkFolder(dir)) return false;
  const loaded = readSuggestLog(dir);
  if (!loaded.ok) return false;
  const json = JSON.stringify([...loaded.dates, today].slice(-MAX_LIMIT_ENTRIES), null, 2);
  if (Buffer.byteLength(json, 'utf8') > MAX_LIMIT_BYTES) return false;
  try { secureMkdir(dir); secureWriteFileSync(path.join(dir, LIMIT_FILE), json); return true; } catch { return false; }
}

export function buildSuggestionIssue(
  rawText: string,
  opts?: { version?: string; login?: string },
): { title: string; body: string; text: string; version: string } {
  const text = sanitizeInlineField(rawText, MAX_SUGGEST_LEN);
  const version = safeToken(opts?.version, 'unknown', VERSION_RE);
  const who = opts?.login && GH_LOGIN_RE.test(opts.login) ? opts.login : '<your gh login>';
  const title = sanitizeForTerminal(`Suggestion: ${text.slice(0, MAX_TITLE_SUGGEST_LEN)}`);
  const body = sanitizeForTerminal([
    '## Suggestion', '', text, '', '## Triage', '',
    '- source: snote --suggest', `- version: ${version}`, `- submitted-by: ${who}`,
  ].join('\n'));
  return { title, body, text, version };
}

const normTitle = (s: string): string =>
  sanitizeForTerminal(s.slice(0, MAX_TOKENIZE_LEN)).toLowerCase().replace(/^suggestion\s*:\s*/i, '').replace(/[^a-z0-9]+/g, ' ').trim();

function tokenize(norm: string) {
  const out = new Set<string>();
  for (const raw of norm.split(' ')) {
    if (raw.length < 2 || STOP_WORD_RE.test(raw)) continue;
    const stem = raw.length >= 4 && raw.endsWith('s') && !raw.endsWith('ss') ? raw.slice(0, -1) : raw;
    if (!STOP_WORD_RE.test(stem)) out.add(stem);
  }
  return out;
}

export function similarityScore(candidate: string, existingTitle: string): number {
  const aNorm = normTitle(candidate), bNorm = normTitle(existingTitle);
  if (!aNorm || !bNorm) return 0;
  if (aNorm === bNorm) return 1;
  const a = tokenize(aNorm), b = tokenize(bNorm);
  if (a.size === 0 || b.size === 0) return 0;
  let inter = 0;
  for (const w of a) if (b.has(w)) inter += 1;
  if (inter < 2) return 0;
  const jaccard = inter / (a.size + b.size - inter);
  const overlap = inter / Math.min(a.size, b.size);
  return jaccard >= 0.5 || overlap >= 0.75 ? Math.max(jaccard, overlap * 0.9) : 0;
}

export async function fetchGhLogin(runner: GhRunner = runGh): Promise<{ ok: boolean; login?: string; error?: string }> {
  const r = await runner(['api', 'user', '--jq=.login']);
  if (!r.ok) return { ok: false, error: r.error ?? (r.stderr.trim() || 'gh auth required') };
  let raw = r.stdout.trim();
  if (raw.startsWith('{')) {
    try {
      const parsed = JSON.parse(raw) as { login?: unknown };
      raw = typeof parsed?.login === 'string' ? parsed.login.trim() : '';
    } catch { raw = ''; }
  }
  return GH_LOGIN_RE.test(raw) ? { ok: true, login: raw } : { ok: false, error: 'invalid github login' };
}

export async function findSimilarOpenSuggestion(
  text: string,
  runner: GhRunner = runGh,
): Promise<{ ok: boolean; match: SimilarSuggestion | null; error?: string }> {
  const r = await runner([
    'issue', 'list', `--repo=${PUBLIC_REPO}`,
    '--state=open', '--json=number,state,labels,title,url', '--limit=100',
  ]);
  if (!r.ok) return { ok: false, match: null, error: r.error ?? (r.stderr.trim() || 'could not query GitHub') };
  try {
    const list = JSON.parse(r.stdout) as unknown;
    if (!Array.isArray(list)) return { ok: true, match: null };
    let best: SimilarSuggestion | null = null;
    for (const item of list) {
      const o = typeof item === 'object' && item !== null
        ? (item as { number?: unknown; state?: unknown; labels?: unknown; title?: unknown; url?: unknown })
        : null;
      if (!o || o.state !== 'OPEN') continue;
      let isSuggest = false, isBug = false;
      if (Array.isArray(o.labels)) {
        for (const l of o.labels) {
          const name = typeof l === 'object' && l !== null && typeof (l as { name?: unknown }).name === 'string' ? (l as { name: string }).name : '';
          if (name === SUGGEST_LABEL) isSuggest = true;
          else if (BUG_LABEL_RE.test(name)) isBug = true;
        }
      }
      if (!isSuggest && isBug) continue;
      if (typeof o.number !== 'number' || !Number.isSafeInteger(o.number) || o.number <= 0) continue;
      const url = `https://github.com/${PUBLIC_REPO}/issues/${o.number}`;
      if (o.url !== undefined && o.url !== url) continue;
      if (typeof o.title !== 'string') continue;
      const title = sanitizeForTerminal(o.title).replace(/[\r\n\t]+/g, ' ').trim().slice(0, MAX_SUGGEST_LEN).trim();
      if (BUG_ISSUE_RE.test(title) || /crash-sig:/i.test(o.title)) continue;
      const score = similarityScore(text, title);
      if (score > 0 && (!best || score > best.score || (score === best.score && o.number < best.number))) {
        best = { number: o.number, title, url, score };
      }
    }
    return { ok: true, match: best };
  } catch { return { ok: false, match: null, error: 'unexpected gh output' }; }
}

async function promptLine(prompt: string, opts: Pick<SuggestOptions, 'log' | 'ask' | 'input'>, maxBytes: number): Promise<string | null> {
  if (!opts.ask && !opts.input && process.stdin.isTTY !== true) return null;
  const raw = opts.ask ? await opts.ask(prompt) : (opts.log(prompt), await readOneLine(opts.input ?? process.stdin, maxBytes));
  return typeof raw === 'string' && Buffer.byteLength(raw, 'utf8') <= maxBytes && !/[\r\n]/.test(raw) ? raw : null;
}

export async function runPublicSuggest(opts: SuggestOptions): Promise<SuggestResult> {
  const runner = opts.runner ?? runGh;
  if (!hasLocalSyncState(opts.dataDir)) {
    const reason = 'verify first: run snote and sign in to sync at least once';
    opts.log(reason);
    return { ok: false, status: 'unverified', reason };
  }
  const today = utcDay(opts.now?.());
  const lim = checkSuggestLimit(opts.stateDir, today);
  if (!lim.ok) { opts.log(lim.reason!); return { ok: false, status: 'limit-reached', reason: lim.reason }; }
  if (!opts.ask && !opts.input && process.stdin.isTTY !== true) {
    opts.log('Cancelled; interactive terminal required.');
    return { ok: true, status: 'cancelled' };
  }
  const rawLine = await promptLine('Suggestion (one line):', opts, MAX_LINE_BYTES);
  if (rawLine === null || rawLine.trim().length === 0) {
    opts.log('Cancelled; provide one line of text.');
    return { ok: true, status: 'cancelled' };
  }
  const preview = buildSuggestionIssue(rawLine, { version: opts.version });
  if (!preview.text) { opts.log('Cancelled; provide one line of text.'); return { ok: true, status: 'cancelled' }; }
  const local = loadLocalNoteTexts(opts.dataDir);
  if (!local.ok) { opts.log(local.reason!); return { ok: false, status: 'not-clean', reason: local.reason }; }
  const cleanOpts: CleanCheckOptions = {
    noteTexts: [...(opts.noteTexts ?? []), ...local.noteTexts],
    noteTags: [...(opts.noteTags ?? []), ...local.noteTags],
    hostname: opts.hostname, homeDir: opts.homeDir, username: opts.username,
  };
  const rawClean = checkPublicClean(rawLine, { ...cleanOpts, description: rawLine });
  if (!rawClean.ok) { opts.log(rawClean.reason!); return { ok: false, status: 'not-clean', reason: rawClean.reason }; }
  const prevClean = checkPublicClean(preview, { ...cleanOpts, description: preview.text });
  if (!prevClean.ok) { opts.log(prevClean.reason!); return { ok: false, status: 'not-clean', reason: prevClean.reason }; }
  const confirmed = await confirmPublicFiling(
    { title: preview.title, body: preview.body, note: `Label: ${SUGGEST_LABEL}. Verified GitHub login is filled from gh after confirmation.` },
    { log: opts.log, ask: opts.ask, input: opts.input },
  );
  if (!confirmed) { opts.log('Cancelled; nothing filed.'); return { ok: true, status: 'cancelled' }; }
  const lim2 = checkSuggestLimit(opts.stateDir, today);
  if (!lim2.ok) { opts.log(lim2.reason!); return { ok: false, status: 'limit-reached', reason: lim2.reason }; }
  const ghVerifyMsg = "verify first: run 'gh auth login'";
  const ready = await checkGhReady(runner);
  if (!ready.ok) { opts.log(ghVerifyMsg); return { ok: false, status: 'unverified', reason: ghVerifyMsg }; }
  const who = await fetchGhLogin(runner);
  if (!who.ok || !who.login) { opts.log(ghVerifyMsg); return { ok: false, status: 'unverified', reason: ghVerifyMsg }; }
  const sim = await findSimilarOpenSuggestion(preview.text, runner);
  if (!sim.ok) { opts.log(`Suggestion skipped (${sim.error}); nothing filed.`); return { ok: false, status: 'unavailable', reason: sim.error }; }
  if (sim.match) {
    opts.log(`Similar open suggestion found: ${sim.match.url}`);
    opts.log(`Title: ${sim.match.title}`);
    const plusAns = await promptLine(`Post +1 on ${sim.match.url} instead? [y/N]`, opts, 64);
    if (!isExactYes(plusAns)) { opts.log('Cancelled; nothing posted.'); return { ok: true, status: 'cancelled', issueNumber: sim.match.number, url: sim.match.url }; }
    const lim3 = checkSuggestLimit(opts.stateDir, today);
    if (!lim3.ok) { opts.log(lim3.reason!); return { ok: false, status: 'limit-reached', reason: lim3.reason }; }
    if (!recordSuggestionSent(opts.stateDir, today)) { opts.log('Suggestion refused: cannot save daily limit.'); return { ok: false, status: 'unavailable', reason: 'cannot save daily limit' }; }
    const comment = `+1\n\n- source: snote --suggest\n- version: ${preview.version}\n- submitted-by: ${who.login}`;
    const res = await runner(['issue', 'comment', `--repo=${PUBLIC_REPO}`, `--body=${comment}`, '--', String(sim.match.number)]);
    if (!res.ok) {
      const reason = res.error ?? (res.stderr.trim() || 'gh failed');
      opts.log(`Suggestion failed (${reason}); nothing posted.`);
      return { ok: false, status: 'unavailable', reason };
    }
    const rawUrl = res.stdout.trim();
    const url = rawUrl && rawUrl.length <= MAX_URL_LEN && ISSUE_URL_RE.test(rawUrl) ? rawUrl : sim.match.url;
    opts.log(`Posted +1 on #${sim.match.number}: ${url}`);
    return { ok: true, status: 'commented', issueNumber: sim.match.number, url, login: who.login };
  }
  const issue = buildSuggestionIssue(preview.text, { version: opts.version, login: who.login });
  if (!recordSuggestionSent(opts.stateDir, today)) { opts.log('Suggestion refused: cannot save daily limit.'); return { ok: false, status: 'unavailable', reason: 'cannot save daily limit' }; }
  const createArgs = ['issue', 'create', `--repo=${PUBLIC_REPO}`, `--title=${issue.title}`, `--body=${issue.body}`];
  let res = await runner(['issue', 'create', `--repo=${PUBLIC_REPO}`, `--label=${SUGGEST_LABEL}`, `--title=${issue.title}`, `--body=${issue.body}`]);
  if (isLabelCreateError(res)) res = await runner(createArgs);
  if (!res.ok) {
    const reason = res.error ?? (res.stderr.trim() || 'gh failed');
    opts.log(`Suggestion failed (${reason}); nothing filed.`);
    return { ok: false, status: 'unavailable', reason };
  }
  const rawUrl = res.stdout.trim();
  const url = rawUrl && rawUrl.length <= MAX_URL_LEN && ISSUE_URL_RE.test(rawUrl) ? rawUrl : undefined;
  const parsedNum = url ? Number(/\/issues\/(\d+)\b/.exec(url)?.[1] ?? 0) : 0;
  const issueNumber = Number.isSafeInteger(parsedNum) && parsedNum > 0 ? parsedNum : undefined;
  opts.log(`Created suggestion${url ? `: ${url}` : ''}`);
  return { ok: true, status: 'created', issueNumber, url, login: who.login };
}
