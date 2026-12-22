#!/usr/bin/env node
import { createRequire as __cr } from 'node:module';
const require = __cr(import.meta.url);
import {
  storedCrashBundle
} from "./chunk-4CZQMDAG.js";
import {
  sanitizeForTerminal
} from "./chunk-MRU7ONUA.js";
import {
  isSymlinkFolder,
  readRegularText,
  secureMkdir,
  secureWriteFileSync
} from "./chunk-TW2E4AGF.js";

// src/core/public-log.ts
import { spawn } from "node:child_process";
import * as fs2 from "node:fs";
import * as path2 from "node:path";

// src/core/public-log-clean.ts
import { createHash } from "node:crypto";
import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
var MAX_PUBLIC_DESC_LEN = 200;
var MAX_STATE_BYTES = 4 * 1024 * 1024;
var MAX_TRACE_LINES = 12;
var MAX_TRACE_LINE_LEN = 300;
var MAX_RAW_DESC = 4096;
var VERSION_RE = /^[A-Za-z0-9][A-Za-z0-9._+-]{0,39}$/;
var PLATFORM_RE = /^[A-Za-z0-9][A-Za-z0-9._-]{0,39}$/;
var NODE_VER_RE = /^v?[0-9]+(?:\.[0-9]+){0,3}(?:-[A-Za-z0-9._-]{1,24})?$/;
var INVISIBLE_RE = /[\p{Cf}\u200b-\u200f\u202a-\u202e\u2060-\u206f\ufeff]/gu;
var TOKEN_RE = [
  /(?<![A-Za-z0-9])(?:gh[pousr]_[A-Za-z0-9_]{10,}|github_pat_[A-Za-z0-9_]{10,})/,
  /\bbearer\s+[A-Za-z0-9._~+/=-]{4,}/i,
  /\bAuthorization:\s*Basic\s+[A-Za-z0-9+/=]{8,}/i,
  /(?<![A-Za-z0-9])Basic\s+(?=[A-Za-z0-9+/=]*[A-Z0-9+/=])[A-Za-z0-9+/]{8,}={0,2}(?![A-Za-z0-9+/=])/,
  /\bAuthorization:\s*Token\s+\S+/i,
  /-----BEGIN\b[^-\n]*PRIVATE KEY-----/i,
  /\beyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}/,
  /(?<![A-Za-z0-9])(?:sk-[A-Za-z0-9_-]{16,}|xox[baprs]-[A-Za-z0-9-]{10,}|AKIA[0-9A-Z]{16})(?![A-Za-z0-9])/,
  /\b(?:simperium[_-]?token|access[_-]?token|api[_-]?key|auth[_-]?token|secret|password|token)\s*[:=]\s*['"]?[A-Za-z0-9._~+/=-]{6,}/i,
  /\b[a-f0-9]{32,}\b/i
];
var EMAIL_RE = /(?<![A-Za-z0-9._%+-])[A-Za-z0-9._%+-]+@(?:(?:[A-Za-z0-9-]+\.)+[A-Za-z]{2,}|localhost\b)/i;
var HOME_RE = /(?:\/(?:Users|home|root)\/[^\s"'`<>)]+|[A-Za-z]:[\\/]Users[\\/][^\s"'`<>)]+)/i;
var TILDE_USER_RE = /(?:^|[\s"'`(,=:])~[A-Za-z0-9._-]+\//;
var LAN_HOST_RE = /\b[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.(?:local|lan|home|internal|localdomain|corp|arpa)\b/i;
var BOILER_RE = /^(?:version|platform|node|error|code|trace|none|crash|report|bug|description|darwin|linux|win32|arm64|x64|snote)$/i;
var HEADER_PREFIX_RE = /^(?:- (?:version|platform|node version|error code|description): |bug report:|trace:)/i;
var WORD_EDGE_RE = /^[.,:;!?()[\]{}"'`<>*~_#]+|[.,:;!?()[\]{}"'`<>*~_#]+$/g;
var LINE_PREFIX_RE = /^(?:\s*(?:>+|#{1,6}|[-*+]\s+\[[ xX]\]|[-*+]|\d+[.)])\s+)+/;
var STOPWORD_RE = /^(?:a|an|the|and|or|but|is|are|was|were|be|been|being|not|no|to|of|in|on|at|by|for|with|from|into|about|as|it|its|this|that|these|those|my|your|our|their|he|she|we|they|i|do|does|did|has|have|had|can|could|will|would|should|may|might|when|where|while|after|before|if|then|than|so|up|out|all|any|some|just|only|still|very|too|also|working|work|works|broken|error|errors|fail|fails|failed|crash|crashed|bug|issue|problem|stuck|hangs|hang|slow|open|close|save|saved|start|stop|sync|search|note|notes|tag|tags|list|view|screen|menu|help|file|line|text|mode|edit|editor|key|keys|switch|switching|switched|opening|closing|saving|syncing|searching|editing|loading|typing|using)$/;
var TAG_STOPWORD_RE = /^(?:the|and|for|not|but|with|from|this|that|are|was|were|have|has|had|can|will|all|any|our|your|their|its|out|into|about|when|where|while|after|before|then|than|just|only|also|very|too|some|been|being|does|did|could|would|should|may|might)$/;
var PLAIN_WORD_RE = /^[A-Z]?[a-z]+$/;
var REPORT_NOISE_RE = /^(?:crash-sig:[0-9a-f]{12}|(?:darwin|linux|win32)-(?:arm64|x64|ia32)|v?\d+(?:\.\d+){1,3}|node:internal\/\S+)$/i;
var escRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
var dirty = (field) => ({ ok: false, field, reason: `not clean: ${field}` });
function bestEffortUrlDecode(s) {
  return s.replace(/(?:%[0-9A-Fa-f]{2})+/g, (m) => {
    try {
      return decodeURIComponent(m);
    } catch {
      return m.replace(/%[0-9A-Fa-f]{2}/g, (b) => {
        const n = parseInt(b.slice(1), 16);
        return n < 128 ? String.fromCharCode(n) : b;
      });
    }
  });
}
function normalizeForCleanCheck(text) {
  const decoded = bestEffortUrlDecode(sanitizeForTerminal(text).replace(INVISIBLE_RE, "").normalize("NFKC"));
  return sanitizeForTerminal(decoded).replace(INVISIBLE_RE, "").normalize("NFKC").replace(/\s+/g, " ");
}
function stripHtmlCommentsOnce(s) {
  let out = "", pos = 0;
  for (; ; ) {
    const start = s.indexOf("<!--", pos);
    if (start === -1) return pos === 0 ? s : out + s.slice(pos);
    const end = s.indexOf("-->", start + 4);
    if (end === -1) return pos === 0 ? s : out + s.slice(pos);
    out += s.slice(pos, start);
    pos = end + 3;
  }
}
function sanitizeInlineField(raw, maxLen) {
  let s = sanitizeForTerminal(raw.slice(0, MAX_RAW_DESC));
  let prev;
  do {
    prev = s;
    s = stripHtmlCommentsOnce(s);
  } while (s !== prev);
  return s.replace(/`{3,}/g, (m) => "'".repeat(m.length)).replace(/[<>]/g, " ").replace(/(?<![A-Za-z0-9_])@([A-Za-z0-9])/g, "[at]$1").replace(/#(\d+)/g, "# $1").replace(/[\r\n\t]+/g, " ").replace(/\s+/g, " ").trim().slice(0, maxLen).trim();
}
function safeToken(raw, fallback, re) {
  if (typeof raw !== "string") return fallback;
  const s = sanitizeForTerminal(raw).replace(/[\r\n\t]+/g, " ").trim();
  return s.length <= 40 && re.test(s) ? s : fallback;
}
var cleanTraceLine = (line) => sanitizeForTerminal(line).replace(/[\r\n]+/g, " ").replace(/\t/g, "  ").replace(/`{3,}/g, (m) => "'".repeat(m.length)).slice(0, MAX_TRACE_LINE_LEN);
function scanStateFile(file, out, tagsOut) {
  const raw = readRegularText(file, MAX_STATE_BYTES + 1);
  if (raw === null) return dirty("state unreadable");
  if (raw === "") return { ok: true };
  if (Buffer.byteLength(raw, "utf8") > MAX_STATE_BYTES) return dirty("state too large to verify");
  try {
    const parsed = JSON.parse(raw);
    for (const pair of Array.isArray(parsed?.data?.notes?.__map) ? parsed.data.notes.__map : []) {
      const note = Array.isArray(pair) ? pair[1] : void 0;
      if (typeof note?.content === "string" && note.content.trim()) out.push(note.content);
      if (Array.isArray(note?.tags)) {
        for (const t of note.tags) if (typeof t === "string" && t.trim()) tagsOut.push(t.trim());
      }
    }
    for (const pair of Array.isArray(parsed?.data?.tags?.__map) ? parsed.data.tags.__map : []) {
      const tag = Array.isArray(pair) ? pair[1] : void 0;
      if (typeof tag?.name === "string" && tag.name.trim()) tagsOut.push(tag.name.trim());
    }
    return { ok: true };
  } catch {
    return dirty("state unreadable");
  }
}
function loadLocalNoteTexts(dataDir) {
  if (!dataDir) return { ok: true, noteTexts: [], noteTags: [] };
  const clean = path.resolve(dataDir);
  if (isSymlinkFolder(clean)) return { ok: false, noteTexts: [], noteTags: [], ...dirty("state dir") };
  const out = [], tagsOut = [];
  const rootCheck = scanStateFile(path.join(clean, "state.json"), out, tagsOut);
  if (!rootCheck.ok) return { ok: false, noteTexts: [], noteTags: [], field: rootCheck.field, reason: rootCheck.reason };
  let names;
  try {
    names = fs.readdirSync(clean);
  } catch {
    return { ok: true, noteTexts: out, noteTags: tagsOut };
  }
  for (const name of names) {
    const subDir = path.join(clean, name);
    if (isSymlinkFolder(subDir)) continue;
    try {
      if (!fs.lstatSync(subDir).isDirectory()) continue;
    } catch {
      continue;
    }
    const subCheck = scanStateFile(path.join(subDir, "state.json"), out, tagsOut);
    if (!subCheck.ok) return { ok: false, noteTexts: [], noteTags: [], field: subCheck.field, reason: subCheck.reason };
  }
  return { ok: true, noteTexts: out, noteTags: tagsOut };
}
function splitCleaned(text, sep) {
  const out = [];
  for (const part of text.split(sep)) {
    const w = part.replace(WORD_EDGE_RE, "");
    if (w) out.push(w);
  }
  return out;
}
var cleanWords = (line) => splitCleaned(line, /\s+/);
var cleanTokens = (text) => splitCleaned(text, /[\s=:/\\|?&]+/);
var contentWordCount = (words) => words.filter((w) => w.length >= 3 && !STOPWORD_RE.test(w)).length;
var isDistinctiveToken = (tok) => tok.length >= 10 && !PLAIN_WORD_RE.test(tok) && !REPORT_NOISE_RE.test(tok) && /[A-Za-z0-9]/.test(tok);
function extractReportPhrases(variants) {
  const out = [];
  for (const variant of variants) {
    let added = 0;
    for (const rawLine of variant.split("\n")) {
      const line = rawLine.trim().replace(HEADER_PREFIX_RE, "").trim();
      if (!line) continue;
      const words = cleanTokens(line.toLowerCase());
      for (let i = 0; i + 2 < words.length && added < 800; i++) {
        const win = [words[i], words[i + 1], words[i + 2]];
        const phrase = `${win[0]} ${win[1]} ${win[2]}`;
        if (phrase.length >= 14 && contentWordCount(win) >= 2 && !out.includes(phrase)) {
          out.push(phrase);
          added++;
        }
      }
      if (added >= 800) break;
    }
  }
  return out;
}
function matchesNoteTexts(variants, variantsLower, descVariants, noteTexts, noteTags) {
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
  const descJoined = descVariants.map((v) => ` ${cleanWords(v.toLowerCase()).join(" ")} `);
  const variantsJoined = variants.map((v) => ` ${cleanWords(v.toLowerCase()).join(" ")} `);
  const reportPhrases = extractReportPhrases(variants);
  for (const raw of noteTexts) {
    if (typeof raw !== "string" || !raw.trim()) continue;
    const noteNorm = normalizeForCleanCheck(raw);
    if (reportPhrases.length > 0) {
      const fullJoined = ` ${cleanWords(noteNorm.toLowerCase()).join(" ")} `;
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
    for (const part of raw.split("\n")) {
      const s = part.trim();
      if (!s) continue;
      const isTitle = firstLine;
      firstLine = false;
      const sn = normalizeForCleanCheck(s);
      for (const cand of sn && sn !== s ? [s, sn] : [s]) {
        const words = cleanWords(cand.replace(LINE_PREFIX_RE, "").trim()).map((w) => w.toLowerCase());
        const cleanLine = words.join(" "), cw = contentWordCount(words);
        if (isTitle && words.length === 1 && cleanLine.length >= 5 && cw === 1) {
          if (descJoined.some((d) => d.includes(` ${cleanLine} `))) return true;
        } else if (cleanLine.length >= 6 && (words.length === 2 && cw >= 1 || words.length >= 3 && (isTitle ? cw >= 1 : cw >= 2))) {
          const needle = ` ${cleanLine} `;
          if (variantsJoined.some((v) => v.includes(needle))) return true;
        }
      }
    }
  }
  return false;
}
function extractDescription(input, text, opts) {
  if (opts?.description !== void 0) return opts.description;
  const m = /(?:^|\n)- description:\s*([^\n]+)/.exec(text);
  if (m) return m[1];
  return typeof input === "string" && !/^(?:Bug report|\+1\n)/.test(text) ? text : "";
}
function checkPublicClean(input, opts) {
  const text = typeof input === "string" ? input : `${input.title}
${input.body}`;
  const norm = normalizeForCleanCheck(text);
  const variants = norm === text ? [norm] : [norm, text];
  const variantsLower = variants.map((v) => v.toLowerCase());
  if (TOKEN_RE.some((re) => variants.some((v) => re.test(v)))) return dirty("token");
  if (variants.some((v) => EMAIL_RE.test(v))) return dirty("email");
  const home = (opts?.homeDir ?? os.homedir()).trim(), homeLower = home.toLowerCase(), homeNorm = normalizeForCleanCheck(home).toLowerCase();
  if (homeLower.length > 1 && variantsLower.some((v) => v.includes(homeLower) || homeNorm.length > 1 && v.includes(homeNorm)) || variants.some((v) => HOME_RE.test(v) || TILDE_USER_RE.test(v))) return dirty("home path");
  let user = opts?.username;
  if (user === void 0) {
    try {
      user = os.userInfo().username;
    } catch {
      user = "";
    }
  }
  user = user.trim();
  if (user.length >= 3 && !BOILER_RE.test(user)) {
    const userRe = new RegExp(`(?<![A-Za-z0-9])${escRe(user)}(?![A-Za-z0-9])`, "i");
    if (variants.some((v) => userRe.test(v))) return dirty("username");
  }
  const host = (opts?.hostname ?? os.hostname()).trim();
  const hosts = host ? [host, host.split(".")[0]].filter((h) => h.length >= 3 && !BOILER_RE.test(h)) : [];
  if (variants.some((v) => LAN_HOST_RE.test(v)) || hosts.some((h) => {
    const re = new RegExp(`(?<![A-Za-z0-9_-])${escRe(h)}(?![A-Za-z0-9_-])`, "i");
    return variants.some((v) => re.test(v));
  })) return dirty("hostname");
  let allNotes = opts?.noteTexts ? [...opts.noteTexts] : [], allTags = opts?.noteTags ? [...opts.noteTags] : [];
  if (opts?.dataDir) {
    const loaded = loadLocalNoteTexts(opts.dataDir);
    if (!loaded.ok) return { ok: false, field: loaded.field, reason: loaded.reason };
    allNotes = [...allNotes, ...loaded.noteTexts];
    allTags = [...allTags, ...loaded.noteTags];
  }
  const rawDesc = extractDescription(input, text, opts).trim(), normDesc = rawDesc ? normalizeForCleanCheck(rawDesc) : "";
  const descVariants = !rawDesc ? [] : normDesc === rawDesc ? [rawDesc] : [normDesc, rawDesc];
  const tplRe = /^(?:- (?:version|platform|Node version|error code|signature|description):[ \t]*|trace:[ \t]*$|#+[ \t]*(?:Trace|Public report)[ \t]*$|Bug report(?::[ \t]*|[ \t]+)|Report:[ \t]*)/gmi;
  const tplStripped = text.replace(tplRe, ""), tplNorm = normalizeForCleanCheck(tplStripped);
  const noteVariants = tplNorm === tplStripped ? [tplNorm] : [tplNorm, tplStripped];
  const noteVariantsLower = noteVariants.map((v) => v.toLowerCase());
  if (matchesNoteTexts(noteVariants, noteVariantsLower, descVariants, allNotes, allTags)) return dirty("note text");
  return { ok: true };
}
function descHashOf(description) {
  const d = description ? sanitizeInlineField(description, MAX_PUBLIC_DESC_LEN) : "";
  return d ? createHash("sha256").update(d).digest("hex").slice(0, 12) : "";
}
function crashSignature(bundle, description) {
  const err = typeof bundle.error === "object" && bundle.error !== null ? bundle.error : null;
  const seed = err ? [String(err.name ?? ""), String(err.code ?? ""), String(err.message ?? ""), ...Array.isArray(err.stack) ? err.stack.slice(0, 5).map(String) : []].join("\n") : `live
${sanitizeInlineField(description ?? "", MAX_PUBLIC_DESC_LEN)}`;
  return createHash("sha256").update(seed).digest("hex").slice(0, 12);
}
function buildPublicReport(bundle, opts) {
  const scrubbed = bundle.error !== void 0 ? storedCrashBundle(bundle, opts?.homeDir ?? os.homedir()) : bundle;
  const err = typeof scrubbed.error === "object" && scrubbed.error !== null ? scrubbed.error : null;
  const errName = typeof err?.name === "string" ? sanitizeInlineField(err.name, 80) : "";
  const errorCode = typeof err?.code === "string" ? sanitizeInlineField(err.code, 40) || "none" : "none";
  const trace = (Array.isArray(err?.stack) ? err.stack.filter((l) => typeof l === "string") : []).slice(0, MAX_TRACE_LINES).map(cleanTraceLine);
  const desc = opts?.description ? sanitizeInlineField(opts.description, MAX_PUBLIC_DESC_LEN) : "";
  const signature = crashSignature(scrubbed, desc), sigTag = `crash-sig:${signature}`;
  const rawVer = opts?.version ?? (typeof scrubbed.version === "string" && scrubbed.version !== "0.0.1" ? scrubbed.version : "unknown");
  const version = safeToken(rawVer, "unknown", VERSION_RE);
  const platform = safeToken(opts?.platform ?? `${process.platform}-${process.arch}`, "unknown", PLATFORM_RE);
  const nodeVersion = safeToken(opts?.nodeVersion ?? process.version, "unknown", NODE_VER_RE);
  const title = sanitizeForTerminal(errName ? `Bug report: ${errName}${errorCode !== "none" ? ` (${errorCode})` : ""} [${sigTag}]` : `Bug report [${sigTag}]`);
  const lines = [`- version: ${version}`, `- platform: ${platform}`, `- Node version: ${nodeVersion}`, `- error code: ${errorCode}`, `- ${sigTag}`];
  if (desc) lines.push(`- description: ${desc}`);
  lines.push("", "trace:", "```", ...trace.length > 0 ? trace : ["(none)"], "```");
  return { title, body: sanitizeForTerminal(lines.join("\n")), signature, sigTag, version, platform, nodeVersion, errorCode, hasError: err !== null, description: desc };
}

// src/core/public-log.ts
var PUBLIC_REPO = "Donnishcomau/snote";
var PUBLIC_LABEL = "from-user";
var RECENT_CRASH_MS = 24 * 60 * 60 * 1e3;
var FILED_FILE = "public-log-filed.json";
var GH_TIMEOUT_MS = 15e3;
var GH_MAX_BYTES = 262144;
var MAX_FILED = 200;
var MAX_FILED_BYTES = 32768;
var MAX_URL_LEN = 256;
var SIG_HEX_RE = /^[0-9a-f]{12}$/;
var SIG_TAG_RE = /^crash-sig:[0-9a-f]{12}$/;
var FILED_URL_RE = /^https:\/\/github\.com\/Donnishcomau\/snote\/issues\/\d+(?:#issuecomment-\d+)?$/;
var LABEL_ERR_RE = /\b(?:labels?|not found|403|404|422|permissions?)\b/i;
var isLabelCreateError = (r) => !r.ok && r.code !== null && r.code !== 0 && LABEL_ERR_RE.test(`${r.stderr}
${r.stdout}`);
var DROP_ENV = /^(?:NODE_OPTIONS|BASH_ENV|ENV|IFS|GH_HOST|GH_REPO|GH_DEBUG|DEBUG|GH_ENTERPRISE_TOKEN|GITHUB_ENTERPRISE_TOKEN|GH_PAGER|PAGER|GH_EDITOR|EDITOR|VISUAL|GH_BROWSER|BROWSER|GH_FORCE_TTY|(?:BUN|LD|DYLD|SNOTE|GIT)_)/i;
function scrubGhEnv(env = process.env) {
  const out = {};
  for (const [k, v] of Object.entries(env)) if (v !== void 0 && !DROP_ENV.test(k)) out[k] = v;
  return { ...out, GH_HOST: "github.com", GH_PAGER: "", GH_PROMPT_DISABLED: "1", GH_NO_UPDATE_NOTIFIER: "1", NO_COLOR: "1" };
}
function runGh(args, opts) {
  const timeout = Math.max(100, Math.min(opts?.timeoutMs ?? GH_TIMEOUT_MS, 6e4));
  return new Promise((resolve3) => {
    let settled = false, stdout = "", stderr = "", bytes = 0, capped = false;
    const done = (r) => {
      if (!settled) {
        settled = true;
        resolve3(r);
      }
    };
    const child = spawn("gh", [...args], {
      shell: false,
      stdio: ["ignore", "pipe", "pipe"],
      timeout,
      env: scrubGhEnv(opts?.env ?? process.env),
      killSignal: "SIGKILL"
    });
    const take = (err, c) => {
      if ((bytes += c.length) > GH_MAX_BYTES) {
        capped = true;
        child.kill("SIGKILL");
        return;
      }
      if (err) stderr += c.toString("utf8");
      else stdout += c.toString("utf8");
    };
    child.stdout?.on("data", (c) => take(false, c));
    child.stderr?.on("data", (c) => take(true, c));
    child.once("error", (e) => done({ ok: false, code: null, stdout, stderr, error: e.code ?? e.message }));
    child.once("close", (code, sig) => {
      const error = capped ? "output limit" : sig ? `killed (${sig})` : void 0;
      done({ ok: !capped && code === 0 && sig === null, code, stdout, stderr, ...error ? { error } : {} });
    });
  });
}
var isExactYes = (answer) => typeof answer === "string" && /^[yY]$/.test(answer);
function readOneLine(stream, maxBytes = 64) {
  return new Promise((resolve3) => {
    let buf = "", done = false;
    const finish = (v) => {
      if (done) return;
      done = true;
      stream.off("data", onData);
      stream.off("end", onEnd);
      stream.off("error", onError);
      stream.pause?.();
      resolve3(v);
    };
    const onError = () => finish(null);
    const onEnd = () => {
      const clean = buf.length > 0 ? buf.replace(/\r?\n$/, "") : null;
      finish(clean !== null && /[\r\n]/.test(clean) ? null : clean);
    };
    const onData = (chunk) => {
      buf += typeof chunk === "string" ? chunk : chunk.toString("utf8");
      if (Buffer.byteLength(buf, "utf8") > maxBytes) return finish(null);
      const nl = buf.indexOf("\n");
      if (nl >= 0) {
        const line = nl < buf.length - 1 ? null : buf.slice(0, nl).replace(/\r$/, "");
        finish(line && line.includes("\r") ? null : line);
      }
    };
    stream.on("data", onData);
    stream.once("end", onEnd);
    stream.once("error", onError);
    stream.resume?.();
  });
}
async function confirmPublicFiling(preview, opts) {
  if (!opts.ask && !opts.input && process.stdin.isTTY !== true) return false;
  const title = sanitizeForTerminal(preview.title);
  const body = sanitizeForTerminal(preview.body);
  const note = preview.note ? sanitizeForTerminal(preview.note) : void 0;
  opts.log(`--- Public issue preview (${PUBLIC_REPO}) ---`);
  if (note) opts.log(note);
  opts.log(`Title: ${title}
Body:
${body}
--- End preview ---`);
  const prompt = `File this to ${PUBLIC_REPO} with your gh account? [y/N]`;
  const answer = opts.ask ? await opts.ask(prompt) : (opts.log(prompt), await readOneLine(opts.input ?? process.stdin));
  return isExactYes(answer);
}
function isRecentCrash(crashFile, rawBundle, nowMs = Date.now()) {
  if (!crashFile) return false;
  const cleanFile = path2.resolve(crashFile);
  if (isSymlinkFolder(path2.dirname(cleanFile))) return false;
  let st;
  try {
    st = fs2.lstatSync(cleanFile);
  } catch {
    return false;
  }
  if (!st.isFile()) return false;
  const parsed = typeof rawBundle.when === "string" ? Date.parse(rawBundle.when) : Number.NaN;
  const ts = Number.isFinite(parsed) ? parsed : st.mtimeMs;
  return Number.isFinite(ts) && nowMs - ts <= RECENT_CRASH_MS && ts <= nowMs + 6e4;
}
function readFiled(stateDir) {
  if (!stateDir) return null;
  const clean = path2.resolve(stateDir);
  if (isSymlinkFolder(clean)) return null;
  const file = path2.join(clean, FILED_FILE);
  const raw = readRegularText(file, MAX_FILED_BYTES + 1);
  if (raw === null) return null;
  if (!raw || Buffer.byteLength(raw, "utf8") > MAX_FILED_BYTES) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((e) => typeof e === "object" && e !== null && typeof e.sig === "string" && SIG_HEX_RE.test(e.sig)).slice(-MAX_FILED) : [];
  } catch {
    return [];
  }
}
function hasFiledSignature(stateDir, signature) {
  if (!stateDir || !SIG_HEX_RE.test(signature)) return false;
  const list = readFiled(path2.resolve(stateDir));
  return list !== null && list.some((e) => e.sig === signature);
}
function isCrashFiledWithSameDesc(stateDir, signature, description) {
  if (!stateDir || !SIG_HEX_RE.test(signature)) return false;
  const list = readFiled(path2.resolve(stateDir));
  const want = descHashOf(description);
  return list !== null && list.some((e) => e.sig === signature && (typeof e.descHash === "string" && SIG_HEX_RE.test(e.descHash) ? e.descHash : "") === want);
}
function shouldUseCrashBundle(crashFile, rawBundle, scrubbedBundle, stateDir, description, nowMs = Date.now()) {
  if (!stateDir || !crashFile || isSymlinkFolder(path2.resolve(stateDir))) return false;
  try {
    if (!fs2.lstatSync(path2.resolve(crashFile)).isFile()) return false;
  } catch {
    return false;
  }
  const desc = description ? sanitizeInlineField(description, MAX_PUBLIC_DESC_LEN) : "";
  const recent = isRecentCrash(crashFile, rawBundle, nowMs);
  const crashSig = crashSignature(scrubbedBundle);
  const alreadyFiled = hasFiledSignature(stateDir, crashSig);
  const sameCommandRepeat = alreadyFiled && (!desc || isCrashFiledWithSameDesc(stateDir, crashSig, desc));
  return sameCommandRepeat || !alreadyFiled && (recent || !desc);
}
function recordFiledSignature(stateDir, signature, meta) {
  if (!stateDir || !SIG_HEX_RE.test(signature)) return false;
  const clean = path2.resolve(stateDir);
  if (isSymlinkFolder(clean)) return false;
  const existing = readFiled(clean);
  if (existing === null) return false;
  const entry = { sig: signature, at: (/* @__PURE__ */ new Date()).toISOString() };
  if (meta?.issueNumber !== void 0 && (typeof meta.issueNumber !== "number" || !Number.isSafeInteger(meta.issueNumber) || meta.issueNumber <= 0)) return false;
  if (meta?.issueNumber !== void 0) entry.issueNumber = meta.issueNumber;
  if (meta?.url !== void 0 && (typeof meta.url !== "string" || meta.url.length > MAX_URL_LEN || !FILED_URL_RE.test(meta.url))) return false;
  if (meta?.url !== void 0) entry.url = meta.url;
  if (meta?.descHash !== void 0 && meta.descHash !== "") {
    if (typeof meta.descHash !== "string" || !SIG_HEX_RE.test(meta.descHash)) return false;
    entry.descHash = meta.descHash;
  }
  const cur = existing.filter((e) => e.sig !== signature);
  cur.push(entry);
  let trimmed = cur.slice(-MAX_FILED);
  let json = JSON.stringify(trimmed, null, 2);
  while (trimmed.length > 1 && Buffer.byteLength(json, "utf8") > MAX_FILED_BYTES) {
    trimmed = trimmed.slice(1);
    json = JSON.stringify(trimmed, null, 2);
  }
  if (Buffer.byteLength(json, "utf8") > MAX_FILED_BYTES) return false;
  const file = path2.join(clean, FILED_FILE);
  try {
    secureMkdir(clean);
    secureWriteFileSync(file, json);
    return true;
  } catch {
    return false;
  }
}
async function checkGhReady(runner = runGh) {
  const r = await runner(["auth", "status", "--hostname=github.com"]);
  return r.ok ? { ok: true } : { ok: false, error: r.error === "ENOENT" ? "gh is not installed" : "gh is not signed in or GitHub is unreachable" };
}
async function findOpenIssueBySignature(sigTag, runner = runGh) {
  if (!SIG_TAG_RE.test(sigTag)) return { ok: false, issueNumber: null, error: "invalid signature" };
  const r = await runner([
    "issue",
    "list",
    `--repo=${PUBLIC_REPO}`,
    "--state=open",
    `--search="${sigTag}"`,
    "--json=number,state,title,body",
    "--limit=20"
  ]);
  if (!r.ok) return { ok: false, issueNumber: null, error: r.error ?? (r.stderr.trim() || "could not query GitHub") };
  try {
    const list = JSON.parse(r.stdout);
    if (!Array.isArray(list)) return { ok: true, issueNumber: null };
    const boundaryRe = new RegExp(`(?<![A-Za-z0-9_-])${escRe(sigTag)}(?![A-Za-z0-9_-])`);
    for (const item of list) {
      const o = typeof item === "object" && item !== null ? item : null;
      if (!o || o.state !== "OPEN") continue;
      const num = typeof o.number === "number" && Number.isSafeInteger(o.number) && o.number > 0 ? o.number : null;
      if (num !== null && (typeof o.body === "string" && boundaryRe.test(o.body) || typeof o.title === "string" && boundaryRe.test(o.title))) {
        return { ok: true, issueNumber: num };
      }
    }
    return { ok: true, issueNumber: null };
  } catch {
    return { ok: false, issueNumber: null, error: "unexpected gh output" };
  }
}
async function logPublicReport(bundle, opts) {
  const runner = opts.runner ?? runGh;
  const report = buildPublicReport(bundle, opts);
  if (!report.hasError && !report.description) {
    const reason = 'Need --description "<one-line summary>" to log a non-crash report publicly.';
    opts.log(reason);
    return { ok: false, status: "not-clean", signature: "", reason };
  }
  const comment = `+1

- version: ${report.version}
- platform: ${report.platform}
- ${report.sigTag}`;
  const local = loadLocalNoteTexts(opts.dataDir);
  if (!local.ok) {
    opts.log(local.reason);
    return { ok: false, status: "not-clean", signature: report.signature, reason: local.reason };
  }
  const cleanOpts = {
    noteTexts: [...opts.noteTexts ?? [], ...local.noteTexts],
    noteTags: [...opts.noteTags ?? [], ...local.noteTags],
    description: report.description,
    hostname: opts.hostname,
    homeDir: opts.homeDir,
    username: opts.username
  };
  const clean = checkPublicClean(report, cleanOpts);
  if (!clean.ok) {
    opts.log(clean.reason);
    return { ok: false, status: "not-clean", signature: report.signature, reason: clean.reason };
  }
  const cc = checkPublicClean(comment, { ...cleanOpts, description: "" });
  if (!cc.ok) {
    opts.log(cc.reason);
    return { ok: false, status: "not-clean", signature: report.signature, reason: cc.reason };
  }
  if (hasFiledSignature(opts.stateDir, report.signature)) {
    opts.log(`Already logged (${report.sigTag}); nothing filed.`);
    return { ok: true, status: "already-filed", signature: report.signature };
  }
  const confirmed = await confirmPublicFiling(
    { title: report.title, body: report.body, note: `If an open issue with ${report.sigTag} exists, will post comment:
${comment}` },
    { log: opts.log, ask: opts.ask, input: opts.input }
  );
  if (!confirmed) {
    opts.log("Cancelled; nothing filed.");
    return { ok: true, status: "cancelled", signature: report.signature };
  }
  if (hasFiledSignature(opts.stateDir, report.signature)) {
    opts.log(`Already logged (${report.sigTag}); nothing filed.`);
    return { ok: true, status: "already-filed", signature: report.signature };
  }
  const ready = await checkGhReady(runner);
  if (!ready.ok) {
    opts.log(`Public log skipped (${ready.error}); local report kept.`);
    return { ok: false, status: "unavailable", signature: report.signature, reason: ready.error };
  }
  const existing = await findOpenIssueBySignature(report.sigTag, runner);
  if (!existing.ok) {
    opts.log(`Public log skipped (${existing.error}); local report kept.`);
    return { ok: false, status: "unavailable", signature: report.signature, reason: existing.error };
  }
  const dup = existing.issueNumber;
  let res;
  if (dup !== null) {
    res = await runner(["issue", "comment", `--repo=${PUBLIC_REPO}`, `--body=${comment}`, "--", String(dup)]);
  } else {
    const createArgs = ["issue", "create", `--repo=${PUBLIC_REPO}`, `--title=${report.title}`, `--body=${report.body}`];
    res = await runner(["issue", "create", `--repo=${PUBLIC_REPO}`, `--label=${PUBLIC_LABEL}`, `--title=${report.title}`, `--body=${report.body}`]);
    if (isLabelCreateError(res)) res = await runner(createArgs);
  }
  if (!res.ok) {
    const reason = res.error ?? (res.stderr.trim() || "gh failed");
    opts.log(`Public log failed (${reason}); local report kept.`);
    return { ok: false, status: "unavailable", signature: report.signature, reason };
  }
  const rawUrl = res.stdout.trim();
  const url = rawUrl && rawUrl.length <= MAX_URL_LEN && FILED_URL_RE.test(rawUrl) ? rawUrl : void 0;
  const parsedNum = url ? Number(/\/issues\/(\d+)\b/.exec(url)?.[1] ?? 0) : 0;
  const issueNumber = dup ?? (Number.isSafeInteger(parsedNum) && parsedNum > 0 ? parsedNum : void 0);
  const descHash = descHashOf(report.description);
  recordFiledSignature(opts.stateDir, report.signature, { ...issueNumber !== void 0 ? { issueNumber } : {}, ...url !== void 0 ? { url } : {}, ...descHash ? { descHash } : {} });
  opts.log(dup !== null ? `Commented +1 on #${dup}${url ? `: ${url}` : ""}` : `Logged public issue${url ? `: ${url}` : ""}`);
  return { ok: true, status: dup !== null ? "commented" : "created", signature: report.signature, issueNumber, url };
}

export {
  normalizeForCleanCheck,
  sanitizeInlineField,
  safeToken,
  loadLocalNoteTexts,
  checkPublicClean,
  descHashOf,
  crashSignature,
  buildPublicReport,
  PUBLIC_REPO,
  PUBLIC_LABEL,
  RECENT_CRASH_MS,
  isLabelCreateError,
  scrubGhEnv,
  runGh,
  isExactYes,
  readOneLine,
  confirmPublicFiling,
  isRecentCrash,
  hasFiledSignature,
  isCrashFiledWithSameDesc,
  shouldUseCrashBundle,
  recordFiledSignature,
  checkGhReady,
  findOpenIssueBySignature,
  logPublicReport
};
