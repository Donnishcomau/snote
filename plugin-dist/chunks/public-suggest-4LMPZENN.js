#!/usr/bin/env node
import { createRequire as __cr } from 'node:module';
const require = __cr(import.meta.url);
import {
  PUBLIC_REPO,
  checkGhReady,
  checkPublicClean,
  confirmPublicFiling,
  isExactYes,
  isLabelCreateError,
  loadLocalNoteTexts,
  readOneLine,
  runGh,
  safeToken,
  sanitizeInlineField
} from "./chunk-SBZCJKDB.js";
import "./chunk-4CZQMDAG.js";
import "./chunk-ZZBBVY7J.js";
import {
  sanitizeForTerminal
} from "./chunk-MRU7ONUA.js";
import "./chunk-C2S7DXWY.js";
import {
  isSymlinkFolder,
  readRegularText,
  secureMkdir,
  secureWriteFileSync
} from "./chunk-TW2E4AGF.js";
import "./chunk-JU3QH7IU.js";

// src/core/public-suggest.ts
import * as fs from "node:fs";
import * as path from "node:path";
var SUGGEST_LABEL = "suggestion";
var DAILY_SUGGEST_LIMIT = 5;
var GH_LOGIN_RE = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,37}[A-Za-z0-9])?$/;
var LIMIT_FILE = "public-suggest-limit.json";
var MAX_STATE_BYTES = 4 * 1024 * 1024;
var MAX_LIMIT_BYTES = 32768;
var MAX_LIMIT_ENTRIES = 200;
var MAX_SUGGEST_LEN = 200;
var MAX_TITLE_SUGGEST_LEN = 120;
var MAX_TOKENIZE_LEN = 500;
var MAX_LINE_BYTES = 2048;
var MAX_URL_LEN = 256;
var UTC_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
var VERSION_RE = /^[A-Za-z0-9][A-Za-z0-9._+-]{0,39}$/;
var ISSUE_URL_RE = /^https:\/\/github\.com\/Donnishcomau\/snote\/issues\/\d+(?:#issuecomment-\d+)?$/;
var BUG_ISSUE_RE = /^(?:bug\s+report\b)|crash-sig:/i;
var BUG_LABEL_RE = /^(?:bug|from-user)$/i;
var STOP_WORD_RE = /^(?:a|an|the|to|for|of|in|on|at|by|with|from|is|be|it|or|and|as|add|support|please|allow|snote|feature|request|suggestion)$/;
var utcDay = (now = /* @__PURE__ */ new Date()) => now.toISOString().slice(0, 10);
function hasLocalSyncState(dataDir) {
  if (!dataDir) return false;
  const dir = path.resolve(dataDir);
  if (isSymlinkFolder(dir)) return false;
  try {
    if (!fs.lstatSync(dir).isDirectory()) return false;
  } catch {
    return false;
  }
  let names;
  try {
    names = fs.readdirSync(dir);
  } catch {
    return false;
  }
  for (const name of names) {
    const sub = path.join(dir, name);
    if (isSymlinkFolder(sub)) continue;
    try {
      if (!fs.lstatSync(sub).isDirectory()) continue;
    } catch {
      continue;
    }
    const raw = readRegularText(path.join(sub, "state.json"), MAX_STATE_BYTES + 1);
    if (!raw || raw.length > MAX_STATE_BYTES || Buffer.byteLength(raw, "utf8") > MAX_STATE_BYTES) continue;
    try {
      const parsed = JSON.parse(raw);
      if (typeof parsed === "object" && parsed !== null && !Array.isArray(parsed)) return true;
    } catch {
      continue;
    }
  }
  return false;
}
function readSuggestLog(stateDir) {
  if (!stateDir) return { ok: false, dates: [], error: "state dir missing" };
  const dir = path.resolve(stateDir);
  if (isSymlinkFolder(dir)) return { ok: false, dates: [], error: "state dir symlink" };
  const file = path.join(dir, LIMIT_FILE);
  let st;
  try {
    st = fs.lstatSync(file);
  } catch (e) {
    return e.code === "ENOENT" ? { ok: true, dates: [] } : { ok: false, dates: [], error: "limit store unreadable" };
  }
  if (!st.isFile()) return { ok: false, dates: [], error: "limit store non-regular" };
  const raw = readRegularText(file, MAX_LIMIT_BYTES + 1);
  if (raw === null || raw === "") return { ok: false, dates: [], error: "limit store unreadable" };
  if (Buffer.byteLength(raw, "utf8") > MAX_LIMIT_BYTES) return { ok: false, dates: [], error: "limit store oversized" };
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return { ok: false, dates: [], error: "limit store corrupt" };
    const dates = [];
    for (const item of parsed) {
      if (typeof item !== "string" || !UTC_DATE_RE.test(item)) return { ok: false, dates: [], error: "limit store corrupt" };
      dates.push(item);
    }
    return { ok: true, dates: dates.slice(-MAX_LIMIT_ENTRIES) };
  } catch {
    return { ok: false, dates: [], error: "limit store corrupt" };
  }
}
function checkSuggestLimit(stateDir, today = utcDay()) {
  if (!UTC_DATE_RE.test(today)) return { ok: false, count: DAILY_SUGGEST_LIMIT, reason: "limit reached" };
  const loaded = readSuggestLog(stateDir);
  if (!loaded.ok) return { ok: false, count: DAILY_SUGGEST_LIMIT, reason: `limit reached (${loaded.error})` };
  const count = loaded.dates.filter((d) => d === today).length;
  return count >= DAILY_SUGGEST_LIMIT ? { ok: false, count, reason: "limit reached" } : { ok: true, count };
}
function recordSuggestionSent(stateDir, today = utcDay()) {
  if (!stateDir || !UTC_DATE_RE.test(today)) return false;
  const dir = path.resolve(stateDir);
  if (isSymlinkFolder(dir)) return false;
  const loaded = readSuggestLog(dir);
  if (!loaded.ok) return false;
  const json = JSON.stringify([...loaded.dates, today].slice(-MAX_LIMIT_ENTRIES), null, 2);
  if (Buffer.byteLength(json, "utf8") > MAX_LIMIT_BYTES) return false;
  try {
    secureMkdir(dir);
    secureWriteFileSync(path.join(dir, LIMIT_FILE), json);
    return true;
  } catch {
    return false;
  }
}
function buildSuggestionIssue(rawText, opts) {
  const text = sanitizeInlineField(rawText, MAX_SUGGEST_LEN);
  const version = safeToken(opts?.version, "unknown", VERSION_RE);
  const who = opts?.login && GH_LOGIN_RE.test(opts.login) ? opts.login : "<your gh login>";
  const title = sanitizeForTerminal(`Suggestion: ${text.slice(0, MAX_TITLE_SUGGEST_LEN)}`);
  const body = sanitizeForTerminal([
    "## Suggestion",
    "",
    text,
    "",
    "## Triage",
    "",
    "- source: snote --suggest",
    `- version: ${version}`,
    `- submitted-by: ${who}`
  ].join("\n"));
  return { title, body, text, version };
}
var normTitle = (s) => sanitizeForTerminal(s.slice(0, MAX_TOKENIZE_LEN)).toLowerCase().replace(/^suggestion\s*:\s*/i, "").replace(/[^a-z0-9]+/g, " ").trim();
function tokenize(norm) {
  const out = /* @__PURE__ */ new Set();
  for (const raw of norm.split(" ")) {
    if (raw.length < 2 || STOP_WORD_RE.test(raw)) continue;
    const stem = raw.length >= 4 && raw.endsWith("s") && !raw.endsWith("ss") ? raw.slice(0, -1) : raw;
    if (!STOP_WORD_RE.test(stem)) out.add(stem);
  }
  return out;
}
function similarityScore(candidate, existingTitle) {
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
async function fetchGhLogin(runner = runGh) {
  const r = await runner(["api", "user", "--jq=.login"]);
  if (!r.ok) return { ok: false, error: r.error ?? (r.stderr.trim() || "gh auth required") };
  let raw = r.stdout.trim();
  if (raw.startsWith("{")) {
    try {
      const parsed = JSON.parse(raw);
      raw = typeof parsed?.login === "string" ? parsed.login.trim() : "";
    } catch {
      raw = "";
    }
  }
  return GH_LOGIN_RE.test(raw) ? { ok: true, login: raw } : { ok: false, error: "invalid github login" };
}
async function findSimilarOpenSuggestion(text, runner = runGh) {
  const r = await runner([
    "issue",
    "list",
    `--repo=${PUBLIC_REPO}`,
    "--state=open",
    "--json=number,state,labels,title,url",
    "--limit=100"
  ]);
  if (!r.ok) return { ok: false, match: null, error: r.error ?? (r.stderr.trim() || "could not query GitHub") };
  try {
    const list = JSON.parse(r.stdout);
    if (!Array.isArray(list)) return { ok: true, match: null };
    let best = null;
    for (const item of list) {
      const o = typeof item === "object" && item !== null ? item : null;
      if (!o || o.state !== "OPEN") continue;
      let isSuggest = false, isBug = false;
      if (Array.isArray(o.labels)) {
        for (const l of o.labels) {
          const name = typeof l === "object" && l !== null && typeof l.name === "string" ? l.name : "";
          if (name === SUGGEST_LABEL) isSuggest = true;
          else if (BUG_LABEL_RE.test(name)) isBug = true;
        }
      }
      if (!isSuggest && isBug) continue;
      if (typeof o.number !== "number" || !Number.isSafeInteger(o.number) || o.number <= 0) continue;
      const url = `https://github.com/${PUBLIC_REPO}/issues/${o.number}`;
      if (o.url !== void 0 && o.url !== url) continue;
      if (typeof o.title !== "string") continue;
      const title = sanitizeForTerminal(o.title).replace(/[\r\n\t]+/g, " ").trim().slice(0, MAX_SUGGEST_LEN).trim();
      if (BUG_ISSUE_RE.test(title) || /crash-sig:/i.test(o.title)) continue;
      const score = similarityScore(text, title);
      if (score > 0 && (!best || score > best.score || score === best.score && o.number < best.number)) {
        best = { number: o.number, title, url, score };
      }
    }
    return { ok: true, match: best };
  } catch {
    return { ok: false, match: null, error: "unexpected gh output" };
  }
}
async function promptLine(prompt, opts, maxBytes) {
  if (!opts.ask && !opts.input && process.stdin.isTTY !== true) return null;
  const raw = opts.ask ? await opts.ask(prompt) : (opts.log(prompt), await readOneLine(opts.input ?? process.stdin, maxBytes));
  return typeof raw === "string" && Buffer.byteLength(raw, "utf8") <= maxBytes && !/[\r\n]/.test(raw) ? raw : null;
}
async function runPublicSuggest(opts) {
  const runner = opts.runner ?? runGh;
  if (!hasLocalSyncState(opts.dataDir)) {
    const reason = "verify first: run snote and sign in to sync at least once";
    opts.log(reason);
    return { ok: false, status: "unverified", reason };
  }
  const today = utcDay(opts.now?.());
  const lim = checkSuggestLimit(opts.stateDir, today);
  if (!lim.ok) {
    opts.log(lim.reason);
    return { ok: false, status: "limit-reached", reason: lim.reason };
  }
  if (!opts.ask && !opts.input && process.stdin.isTTY !== true) {
    opts.log("Cancelled; interactive terminal required.");
    return { ok: true, status: "cancelled" };
  }
  const rawLine = await promptLine("Suggestion (one line):", opts, MAX_LINE_BYTES);
  if (rawLine === null || rawLine.trim().length === 0) {
    opts.log("Cancelled; provide one line of text.");
    return { ok: true, status: "cancelled" };
  }
  const preview = buildSuggestionIssue(rawLine, { version: opts.version });
  if (!preview.text) {
    opts.log("Cancelled; provide one line of text.");
    return { ok: true, status: "cancelled" };
  }
  const local = loadLocalNoteTexts(opts.dataDir);
  if (!local.ok) {
    opts.log(local.reason);
    return { ok: false, status: "not-clean", reason: local.reason };
  }
  const cleanOpts = {
    noteTexts: [...opts.noteTexts ?? [], ...local.noteTexts],
    noteTags: [...opts.noteTags ?? [], ...local.noteTags],
    hostname: opts.hostname,
    homeDir: opts.homeDir,
    username: opts.username
  };
  const rawClean = checkPublicClean(rawLine, { ...cleanOpts, description: rawLine });
  if (!rawClean.ok) {
    opts.log(rawClean.reason);
    return { ok: false, status: "not-clean", reason: rawClean.reason };
  }
  const prevClean = checkPublicClean(preview, { ...cleanOpts, description: preview.text });
  if (!prevClean.ok) {
    opts.log(prevClean.reason);
    return { ok: false, status: "not-clean", reason: prevClean.reason };
  }
  const confirmed = await confirmPublicFiling(
    { title: preview.title, body: preview.body, note: `Label: ${SUGGEST_LABEL}. Verified GitHub login is filled from gh after confirmation.` },
    { log: opts.log, ask: opts.ask, input: opts.input }
  );
  if (!confirmed) {
    opts.log("Cancelled; nothing filed.");
    return { ok: true, status: "cancelled" };
  }
  const lim2 = checkSuggestLimit(opts.stateDir, today);
  if (!lim2.ok) {
    opts.log(lim2.reason);
    return { ok: false, status: "limit-reached", reason: lim2.reason };
  }
  const ghVerifyMsg = "verify first: run 'gh auth login'";
  const ready = await checkGhReady(runner);
  if (!ready.ok) {
    opts.log(ghVerifyMsg);
    return { ok: false, status: "unverified", reason: ghVerifyMsg };
  }
  const who = await fetchGhLogin(runner);
  if (!who.ok || !who.login) {
    opts.log(ghVerifyMsg);
    return { ok: false, status: "unverified", reason: ghVerifyMsg };
  }
  const sim = await findSimilarOpenSuggestion(preview.text, runner);
  if (!sim.ok) {
    opts.log(`Suggestion skipped (${sim.error}); nothing filed.`);
    return { ok: false, status: "unavailable", reason: sim.error };
  }
  if (sim.match) {
    opts.log(`Similar open suggestion found: ${sim.match.url}`);
    opts.log(`Title: ${sim.match.title}`);
    const plusAns = await promptLine(`Post +1 on ${sim.match.url} instead? [y/N]`, opts, 64);
    if (!isExactYes(plusAns)) {
      opts.log("Cancelled; nothing posted.");
      return { ok: true, status: "cancelled", issueNumber: sim.match.number, url: sim.match.url };
    }
    const lim3 = checkSuggestLimit(opts.stateDir, today);
    if (!lim3.ok) {
      opts.log(lim3.reason);
      return { ok: false, status: "limit-reached", reason: lim3.reason };
    }
    if (!recordSuggestionSent(opts.stateDir, today)) {
      opts.log("Suggestion refused: cannot save daily limit.");
      return { ok: false, status: "unavailable", reason: "cannot save daily limit" };
    }
    const comment = `+1

- source: snote --suggest
- version: ${preview.version}
- submitted-by: ${who.login}`;
    const res2 = await runner(["issue", "comment", `--repo=${PUBLIC_REPO}`, `--body=${comment}`, "--", String(sim.match.number)]);
    if (!res2.ok) {
      const reason = res2.error ?? (res2.stderr.trim() || "gh failed");
      opts.log(`Suggestion failed (${reason}); nothing posted.`);
      return { ok: false, status: "unavailable", reason };
    }
    const rawUrl2 = res2.stdout.trim();
    const url2 = rawUrl2 && rawUrl2.length <= MAX_URL_LEN && ISSUE_URL_RE.test(rawUrl2) ? rawUrl2 : sim.match.url;
    opts.log(`Posted +1 on #${sim.match.number}: ${url2}`);
    return { ok: true, status: "commented", issueNumber: sim.match.number, url: url2, login: who.login };
  }
  const issue = buildSuggestionIssue(preview.text, { version: opts.version, login: who.login });
  if (!recordSuggestionSent(opts.stateDir, today)) {
    opts.log("Suggestion refused: cannot save daily limit.");
    return { ok: false, status: "unavailable", reason: "cannot save daily limit" };
  }
  const createArgs = ["issue", "create", `--repo=${PUBLIC_REPO}`, `--title=${issue.title}`, `--body=${issue.body}`];
  let res = await runner(["issue", "create", `--repo=${PUBLIC_REPO}`, `--label=${SUGGEST_LABEL}`, `--title=${issue.title}`, `--body=${issue.body}`]);
  if (isLabelCreateError(res)) res = await runner(createArgs);
  if (!res.ok) {
    const reason = res.error ?? (res.stderr.trim() || "gh failed");
    opts.log(`Suggestion failed (${reason}); nothing filed.`);
    return { ok: false, status: "unavailable", reason };
  }
  const rawUrl = res.stdout.trim();
  const url = rawUrl && rawUrl.length <= MAX_URL_LEN && ISSUE_URL_RE.test(rawUrl) ? rawUrl : void 0;
  const parsedNum = url ? Number(/\/issues\/(\d+)\b/.exec(url)?.[1] ?? 0) : 0;
  const issueNumber = Number.isSafeInteger(parsedNum) && parsedNum > 0 ? parsedNum : void 0;
  opts.log(`Created suggestion${url ? `: ${url}` : ""}`);
  return { ok: true, status: "created", issueNumber, url, login: who.login };
}
export {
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
  utcDay
};
