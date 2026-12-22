// #169: report building, field sanitization, leak checks, and local note scanning for public issue logging.
// proof: test/core/public-log.test.ts
import { createHash } from 'node:crypto';
import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';
import { storedCrashBundle } from './crash-bundle';
import { sanitizeForTerminal } from './sanitize';
import { isSymlinkFolder, readRegularText } from './secure-fs';

export const MAX_PUBLIC_DESC_LEN = 200;
const MAX_STATE_BYTES = 4 * 1024 * 1024, MAX_TRACE_LINES = 12, MAX_TRACE_LINE_LEN = 300, MAX_RAW_DESC = 4096;
const VERSION_RE = /^[A-Za-z0-9][A-Za-z0-9._+-]{0,39}$/;
const PLATFORM_RE = /^[A-Za-z0-9][A-Za-z0-9._-]{0,39}$/;
const NODE_VER_RE = /^v?[0-9]+(?:\.[0-9]+){0,3}(?:-[A-Za-z0-9._-]{1,24})?$/;
const INVISIBLE_RE = /[\p{Cf}\u200b-\u200f\u202a-\u202e\u2060-\u206f\ufeff]/gu;
const TOKEN_RE = [
  /(?<![A-Za-z0-9])(?:gh[pousr]_[A-Za-z0-9_]{10,}|github_pat_[A-Za-z0-9_]{10,})/,
  /\bbearer\s+[A-Za-z0-9._~+/=-]{4,}/i,
  /\bAuthorization:\s*Basic\s+[A-Za-z0-9+/=]{8,}/i,
  /(?<![A-Za-z0-9])Basic\s+(?=[A-Za-z0-9+/=]*[A-Z0-9+/=])[A-Za-z0-9+/]{8,}={0,2}(?![A-Za-z0-9+/=])/,
  /\bAuthorization:\s*Token\s+\S+/i,
  /-----BEGIN\b[^-\n]*PRIVATE KEY-----/i,
  /\beyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}/,
  /(?<![A-Za-z0-9])(?:sk-[A-Za-z0-9_-]{16,}|xox[baprs]-[A-Za-z0-9-]{10,}|AKIA[0-9A-Z]{16})(?![A-Za-z0-9])/,
  /\b(?:simperium[_-]?token|access[_-]?token|api[_-]?key|auth[_-]?token|secret|password|token)\s*[:=]\s*['"]?[A-Za-z0-9._~+/=-]{6,}/i,
  /\b[a-f0-9]{32,}\b/i,
];
const EMAIL_RE = /(?<![A-Za-z0-9._%+-])[A-Za-z0-9._%+-]+@(?:(?:[A-Za-z0-9-]+\.)+[A-Za-z]{2,}|localhost\b)/i;
const HOME_RE = /(?:\/(?:Users|home|root)\/[^\s"'`<>)]+|[A-Za-z]:[\\/]Users[\\/][^\s"'`<>)]+)/i;
const TILDE_USER_RE = /(?:^|[\s"'`(,=:])~[A-Za-z0-9._-]+\//;
const LAN_HOST_RE = /\b[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.(?:local|lan|home|internal|localdomain|corp|arpa)\b/i;
const BOILER_RE = /^(?:version|platform|node|error|code|trace|none|crash|report|bug|description|darwin|linux|win32|arm64|x64|snote)$/i;
const HEADER_PREFIX_RE = /^(?:- (?:version|platform|node version|error code|description): |bug report:|trace:)/i;
const WORD_EDGE_RE = /^[.,:;!?()[\]{}"'`<>*~_#]+|[.,:;!?()[\]{}"'`<>*~_#]+$/g;
const LINE_PREFIX_RE = /^(?:\s*(?:>+|#{1,6}|[-*+]\s+\[[ xX]\]|[-*+]|\d+[.)])\s+)+/;
const STOPWORD_RE = /^(?:a|an|the|and|or|but|is|are|was|were|be|been|being|not|no|to|of|in|on|at|by|for|with|from|into|about|as|it|its|this|that|these|those|my|your|our|their|he|she|we|they|i|do|does|did|has|have|had|can|could|will|would|should|may|might|when|where|while|after|before|if|then|than|so|up|out|all|any|some|just|only|still|very|too|also|working|work|works|broken|error|errors|fail|fails|failed|crash|crashed|bug|issue|problem|stuck|hangs|hang|slow|open|close|save|saved|start|stop|sync|search|note|notes|tag|tags|list|view|screen|menu|help|file|line|text|mode|edit|editor|key|keys|switch|switching|switched|opening|closing|saving|syncing|searching|editing|loading|typing|using)$/;
const TAG_STOPWORD_RE = /^(?:the|and|for|not|but|with|from|this|that|are|was|were|have|has|had|can|will|all|any|our|your|their|its|out|into|about|when|where|while|after|before|then|than|just|only|also|very|too|some|been|being|does|did|could|would|should|may|might)$/;
const PLAIN_WORD_RE = /^[A-Z]?[a-z]+$/;
const REPORT_NOISE_RE = /^(?:crash-sig:[0-9a-f]{12}|(?:darwin|linux|win32)-(?:arm64|x64|ia32)|v?\d+(?:\.\d+){1,3}|node:internal\/\S+)$/i;

export interface CleanCheckOptions {
  noteTexts?: readonly string[]; noteTags?: readonly string[]; description?: string;
  dataDir?: string; hostname?: string; homeDir?: string; username?: string;
}
export interface CleanCheckResult { ok: boolean; field?: string; reason?: string }
export interface LoadNotesResult { ok: boolean; noteTexts: string[]; noteTags: string[]; field?: string; reason?: string }
export interface BuiltPublicReport {
  title: string; body: string; signature: string; sigTag: string;
  version: string; platform: string; nodeVersion: string; errorCode: string; hasError: boolean; description: string;
}

export const escRe = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const dirty = (field: string): CleanCheckResult => ({ ok: false, field, reason: `not clean: ${field}` });

function bestEffortUrlDecode(s: string): string {
  return s.replace(/(?:%[0-9A-Fa-f]{2})+/g, (m) => {
    try { return decodeURIComponent(m); } catch {
      return m.replace(/%[0-9A-Fa-f]{2}/g, (b) => { const n = parseInt(b.slice(1), 16); return n < 0x80 ? String.fromCharCode(n) : b; });
    }
  });
}

export function normalizeForCleanCheck(text: string): string {
  const decoded = bestEffortUrlDecode(sanitizeForTerminal(text).replace(INVISIBLE_RE, '').normalize('NFKC'));
  return sanitizeForTerminal(decoded).replace(INVISIBLE_RE, '').normalize('NFKC').replace(/\s+/g, ' ');
}

function stripHtmlCommentsOnce(s: string): string {
  let out = '', pos = 0;
  for (;;) {
    const start = s.indexOf('<!--', pos);
    if (start === -1) return pos === 0 ? s : out + s.slice(pos);
    const end = s.indexOf('-->', start + 4);
    if (end === -1) return pos === 0 ? s : out + s.slice(pos);
    out += s.slice(pos, start);
    pos = end + 3;
  }
}

export function sanitizeInlineField(raw: string, maxLen: number): string {
  let s = sanitizeForTerminal(raw.slice(0, MAX_RAW_DESC));
  let prev: string;
  do {
    prev = s;
    s = stripHtmlCommentsOnce(s);
  } while (s !== prev);
  return s
    .replace(/`{3,}/g, (m) => "'".repeat(m.length)).replace(/[<>]/g, ' ')
    .replace(/(?<![A-Za-z0-9_])@([A-Za-z0-9])/g, '[at]$1').replace(/#(\d+)/g, '# $1')
    .replace(/[\r\n\t]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, maxLen).trim();
}

export function safeToken(raw: unknown, fallback: string, re: RegExp): string {
  if (typeof raw !== 'string') return fallback;
  const s = sanitizeForTerminal(raw).replace(/[\r\n\t]+/g, ' ').trim();
  return s.length <= 40 && re.test(s) ? s : fallback;
}

const cleanTraceLine = (line: string): string =>
  sanitizeForTerminal(line).replace(/[\r\n]+/g, ' ').replace(/\t/g, '  ').replace(/`{3,}/g, (m) => "'".repeat(m.length)).slice(0, MAX_TRACE_LINE_LEN);

function scanStateFile(file: string, out: string[], tagsOut: string[]): CleanCheckResult {
  const raw = readRegularText(file, MAX_STATE_BYTES + 1);
  if (raw === null) return dirty('state unreadable');
  if (raw === '') return { ok: true };
  if (Buffer.byteLength(raw, 'utf8') > MAX_STATE_BYTES) return dirty('state too large to verify');
  try {
    const parsed = JSON.parse(raw) as { data?: { notes?: { __map?: unknown }; tags?: { __map?: unknown } } };
    for (const pair of Array.isArray(parsed?.data?.notes?.__map) ? parsed.data.notes.__map : []) {
      const note = Array.isArray(pair) ? (pair[1] as { content?: unknown; tags?: unknown } | undefined) : undefined;
      if (typeof note?.content === 'string' && note.content.trim()) out.push(note.content);
      if (Array.isArray(note?.tags)) for (const t of note.tags) if (typeof t === 'string' && t.trim()) tagsOut.push(t.trim());
    }
    for (const pair of Array.isArray(parsed?.data?.tags?.__map) ? parsed.data.tags.__map : []) {
      const tag = Array.isArray(pair) ? (pair[1] as { name?: unknown } | undefined) : undefined;
      if (typeof tag?.name === 'string' && tag.name.trim()) tagsOut.push(tag.name.trim());
    }
    return { ok: true };
  } catch { return dirty('state unreadable'); }
}

export function loadLocalNoteTexts(dataDir?: string): LoadNotesResult {
  if (!dataDir) return { ok: true, noteTexts: [], noteTags: [] };
  const clean = path.resolve(dataDir);
  if (isSymlinkFolder(clean)) return { ok: false, noteTexts: [], noteTags: [], ...dirty('state dir') };
  const out: string[] = [], tagsOut: string[] = [];
  const rootCheck = scanStateFile(path.join(clean, 'state.json'), out, tagsOut);
  if (!rootCheck.ok) return { ok: false, noteTexts: [], noteTags: [], field: rootCheck.field, reason: rootCheck.reason };
  let names: string[];
  try { names = fs.readdirSync(clean); } catch { return { ok: true, noteTexts: out, noteTags: tagsOut }; }
  for (const name of names) {
    const subDir = path.join(clean, name);
    if (isSymlinkFolder(subDir)) continue;
    try { if (!fs.lstatSync(subDir).isDirectory()) continue; } catch { continue; }
    const subCheck = scanStateFile(path.join(subDir, 'state.json'), out, tagsOut);
    if (!subCheck.ok) return { ok: false, noteTexts: [], noteTags: [], field: subCheck.field, reason: subCheck.reason };
  }
  return { ok: true, noteTexts: out, noteTags: tagsOut };
}

function splitCleaned(text: string, sep: RegExp): string[] {
  const out: string[] = [];
  for (const part of text.split(sep)) { const w = part.replace(WORD_EDGE_RE, ''); if (w) out.push(w); }
  return out;
}
const cleanWords = (line: string): string[] => splitCleaned(line, /\s+/);
const cleanTokens = (text: string): string[] => splitCleaned(text, /[\s=:/\\|?&]+/);
const contentWordCount = (words: readonly string[]): number => words.filter((w) => w.length >= 3 && !STOPWORD_RE.test(w)).length;
const isDistinctiveToken = (tok: string): boolean =>
  tok.length >= 10 && !PLAIN_WORD_RE.test(tok) && !REPORT_NOISE_RE.test(tok) && /[A-Za-z0-9]/.test(tok);

function extractReportPhrases(variants: readonly string[]): string[] {
  const out: string[] = [];
  for (const variant of variants) {
    let added = 0;
    for (const rawLine of variant.split('\n')) {
      const line = rawLine.trim().replace(HEADER_PREFIX_RE, '').trim();
      if (!line) continue;
      const words = cleanTokens(line.toLowerCase());
      for (let i = 0; i + 2 < words.length && added < 800; i++) {
        const win = [words[i], words[i + 1], words[i + 2]];
        const phrase = `${win[0]} ${win[1]} ${win[2]}`;
        if (phrase.length >= 14 && contentWordCount(win) >= 2 && !out.includes(phrase)) { out.push(phrase); added++; }
      }
      if (added >= 800) break;
    }
  }
  return out;
}

function matchesNoteTexts(
  variants: readonly string[], variantsLower: readonly string[], descVariants: readonly string[],
  noteTexts: readonly string[], noteTags: readonly string[],
): boolean {
  if (noteTags.length > 0 && descVariants.length > 0) {
    const descLower = descVariants.map((v) => v.toLowerCase());
    for (const rawTag of noteTags) {
      const tag = normalizeForCleanCheck(rawTag).trim().toLowerCase();
      if (tag.length < 3 || TAG_STOPWORD_RE.test(tag)) continue;
      const re = new RegExp(`(?<![a-z0-9_-])${escRe(tag)}(?![a-z0-9_-])`);
      if (descLower.some((d) => re.test(d))) return true;
    }
  }
  if (noteTexts.length === 0) return false;
  const descJoined = descVariants.map((v) => ` ${cleanWords(v.toLowerCase()).join(' ')} `);
  const variantsJoined = variants.map((v) => ` ${cleanWords(v.toLowerCase()).join(' ')} `);
  const reportPhrases = extractReportPhrases(variants);
  for (const raw of noteTexts) {
    if (typeof raw !== 'string' || !raw.trim()) continue;
    const noteNorm = normalizeForCleanCheck(raw);
    if (reportPhrases.length > 0) {
      const fullJoined = ` ${cleanWords(noteNorm.toLowerCase()).join(' ')} `;
      for (const phrase of reportPhrases) if (fullJoined.includes(` ${phrase} `)) return true;
    }
    for (const src of noteNorm && noteNorm !== raw ? [raw, noteNorm] : [raw]) {
      for (const tok of cleanTokens(src)) {
        if (!isDistinctiveToken(tok)) continue;
        const tl = tok.toLowerCase();
        for (const v of variantsLower) if (v.includes(tl)) return true;
      }
    }
    let firstLine = true;
    for (const part of raw.split('\n')) {
      const s = part.trim();
      if (!s) continue;
      const isTitle = firstLine; firstLine = false;
      const sn = normalizeForCleanCheck(s);
      for (const cand of sn && sn !== s ? [s, sn] : [s]) {
        const words = cleanWords(cand.replace(LINE_PREFIX_RE, '').trim()).map((w) => w.toLowerCase());
        const cleanLine = words.join(' '), cw = contentWordCount(words);
        if (isTitle && words.length === 1 && cleanLine.length >= 5 && cw === 1) {
          if (descJoined.some((d) => d.includes(` ${cleanLine} `))) return true;
        } else if (cleanLine.length >= 6 && ((words.length === 2 && cw >= 1) || (words.length >= 3 && (isTitle ? cw >= 1 : cw >= 2)))) {
          const needle = ` ${cleanLine} `;
          if (variantsJoined.some((v) => v.includes(needle))) return true;
        }
      }
    }
  }
  return false;
}

function extractDescription(input: string | { title: string; body: string }, text: string, opts?: CleanCheckOptions): string {
  if (opts?.description !== undefined) return opts.description;
  const m = /(?:^|\n)- description:\s*([^\n]+)/.exec(text);
  if (m) return m[1];
  return typeof input === 'string' && !/^(?:Bug report|\+1\n)/.test(text) ? text : '';
}

export function checkPublicClean(input: string | { title: string; body: string }, opts?: CleanCheckOptions): CleanCheckResult {
  const text = typeof input === 'string' ? input : `${input.title}\n${input.body}`;
  const norm = normalizeForCleanCheck(text);
  const variants = norm === text ? [norm] : [norm, text];
  const variantsLower = variants.map((v) => v.toLowerCase());
  if (TOKEN_RE.some((re) => variants.some((v) => re.test(v)))) return dirty('token');
  if (variants.some((v) => EMAIL_RE.test(v))) return dirty('email');
  const home = (opts?.homeDir ?? os.homedir()).trim(), homeLower = home.toLowerCase(), homeNorm = normalizeForCleanCheck(home).toLowerCase();
  if ((homeLower.length > 1 && variantsLower.some((v) => v.includes(homeLower) || (homeNorm.length > 1 && v.includes(homeNorm)))) || variants.some((v) => HOME_RE.test(v) || TILDE_USER_RE.test(v))) return dirty('home path');
  let user = opts?.username;
  if (user === undefined) { try { user = os.userInfo().username; } catch { user = ''; } }
  user = user.trim();
  if (user.length >= 3 && !BOILER_RE.test(user)) {
    const userRe = new RegExp(`(?<![A-Za-z0-9])${escRe(user)}(?![A-Za-z0-9])`, 'i');
    if (variants.some((v) => userRe.test(v))) return dirty('username');
  }
  const host = (opts?.hostname ?? os.hostname()).trim();
  const hosts = host ? [host, host.split('.')[0]].filter((h) => h.length >= 3 && !BOILER_RE.test(h)) : [];
  if (variants.some((v) => LAN_HOST_RE.test(v)) || hosts.some((h) => { const re = new RegExp(`(?<![A-Za-z0-9_-])${escRe(h)}(?![A-Za-z0-9_-])`, 'i'); return variants.some((v) => re.test(v)); })) return dirty('hostname');
  let allNotes = opts?.noteTexts ? [...opts.noteTexts] : [], allTags = opts?.noteTags ? [...opts.noteTags] : [];
  if (opts?.dataDir) {
    const loaded = loadLocalNoteTexts(opts.dataDir);
    if (!loaded.ok) return { ok: false, field: loaded.field, reason: loaded.reason };
    allNotes = [...allNotes, ...loaded.noteTexts]; allTags = [...allTags, ...loaded.noteTags];
  }
  const rawDesc = extractDescription(input, text, opts).trim(), normDesc = rawDesc ? normalizeForCleanCheck(rawDesc) : '';
  const descVariants = !rawDesc ? [] : normDesc === rawDesc ? [rawDesc] : [normDesc, rawDesc];
  const tplRe = /^(?:- (?:version|platform|Node version|error code|signature|description):[ \t]*|trace:[ \t]*$|#+[ \t]*(?:Trace|Public report)[ \t]*$|Bug report(?::[ \t]*|[ \t]+)|Report:[ \t]*)/gmi;
  const tplStripped = text.replace(tplRe, ''), tplNorm = normalizeForCleanCheck(tplStripped);
  const noteVariants = tplNorm === tplStripped ? [tplNorm] : [tplNorm, tplStripped];
  const noteVariantsLower = noteVariants.map((v) => v.toLowerCase());
  if (matchesNoteTexts(noteVariants, noteVariantsLower, descVariants, allNotes, allTags)) return dirty('note text');
  return { ok: true };
}

export function descHashOf(description?: string): string {
  const d = description ? sanitizeInlineField(description, MAX_PUBLIC_DESC_LEN) : '';
  return d ? createHash('sha256').update(d).digest('hex').slice(0, 12) : '';
}

export function crashSignature(bundle: Record<string, unknown>, description?: string): string {
  const err = typeof bundle.error === 'object' && bundle.error !== null ? (bundle.error as Record<string, unknown>) : null;
  const seed = err
    ? [String(err.name ?? ''), String(err.code ?? ''), String(err.message ?? ''), ...(Array.isArray(err.stack) ? err.stack.slice(0, 5).map(String) : [])].join('\n')
    : `live\n${sanitizeInlineField(description ?? '', MAX_PUBLIC_DESC_LEN)}`;
  return createHash('sha256').update(seed).digest('hex').slice(0, 12);
}

export function buildPublicReport(
  bundle: Record<string, unknown>,
  opts?: { version?: string; platform?: string; nodeVersion?: string; description?: string; homeDir?: string },
): BuiltPublicReport {
  const scrubbed = bundle.error !== undefined ? storedCrashBundle(bundle, opts?.homeDir ?? os.homedir()) : bundle;
  const err = typeof scrubbed.error === 'object' && scrubbed.error !== null ? (scrubbed.error as Record<string, unknown>) : null;
  const errName = typeof err?.name === 'string' ? sanitizeInlineField(err.name, 80) : '';
  const errorCode = typeof err?.code === 'string' ? (sanitizeInlineField(err.code, 40) || 'none') : 'none';
  const trace = (Array.isArray(err?.stack) ? err.stack.filter((l): l is string => typeof l === 'string') : []).slice(0, MAX_TRACE_LINES).map(cleanTraceLine);
  const desc = opts?.description ? sanitizeInlineField(opts.description, MAX_PUBLIC_DESC_LEN) : '';
  const signature = crashSignature(scrubbed, desc), sigTag = `crash-sig:${signature}`;
  const rawVer = opts?.version ?? (typeof scrubbed.version === 'string' && scrubbed.version !== '0.0.1' ? scrubbed.version : 'unknown');
  const version = safeToken(rawVer, 'unknown', VERSION_RE);
  const platform = safeToken(opts?.platform ?? `${process.platform}-${process.arch}`, 'unknown', PLATFORM_RE);
  const nodeVersion = safeToken(opts?.nodeVersion ?? process.version, 'unknown', NODE_VER_RE);
  const title = sanitizeForTerminal(errName ? `Bug report: ${errName}${errorCode !== 'none' ? ` (${errorCode})` : ''} [${sigTag}]` : `Bug report [${sigTag}]`);
  const lines = [`- version: ${version}`, `- platform: ${platform}`, `- Node version: ${nodeVersion}`, `- error code: ${errorCode}`, `- ${sigTag}`];
  if (desc) lines.push(`- description: ${desc}`);
  lines.push('', 'trace:', '```', ...(trace.length > 0 ? trace : ['(none)']), '```');
  return { title, body: sanitizeForTerminal(lines.join('\n')), signature, sigTag, version, platform, nodeVersion, errorCode, hasError: err !== null, description: desc };
}
