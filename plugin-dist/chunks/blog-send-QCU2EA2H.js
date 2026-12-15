#!/usr/bin/env node
import { createRequire as __cr } from 'node:module';
const require = __cr(import.meta.url);
import {
  BoundedError,
  boundedRequest
} from "./chunk-YOOON77L.js";
import {
  hostNotFound,
  hostRefused,
  hostSilent
} from "./chunk-4NU3HVYD.js";
import {
  BLOG_SENT_FILE,
  loadBlogSend
} from "./chunk-Q3FU2BHO.js";
import {
  loadBlogConfig
} from "./chunk-WFEQ56ZK.js";
import {
  idRecord,
  isAllowed
} from "./chunk-2ZBJ7SS7.js";
import "./chunk-FOPN4G4L.js";
import "./chunk-C2S7DXWY.js";
import "./chunk-35YNABTO.js";
import {
  secureMkdir,
  secureWriteFileSync
} from "./chunk-MUBGD3J2.js";
import "./chunk-SRSFEH3H.js";

// src/core/blog-client.ts
var DEFAULT_TIMEOUT_MS = 15e3;
var BlogUserError = class extends Error {
};
function normalizeBlogUrl(url, origin) {
  const base = origin.replace(/\/+$/, "");
  if (url.startsWith("//")) {
    const scheme = /^(https?:)\/\//i.exec(base)?.[1] ?? "https:";
    return scheme + url;
  }
  if (url.startsWith("/")) {
    return base + url;
  }
  return url;
}
async function postBlogDraft({
  origin,
  token,
  title,
  markdown,
  timeoutMs
}) {
  const trimmedOrigin = origin.replace(/\/+$/, "");
  const url = `${trimmedOrigin}/api/agent/posts`;
  const response = await boundedRequest(
    url,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({ title, markdown, draft: true }),
      redirect: "error"
    },
    { timeoutMs: timeoutMs ?? DEFAULT_TIMEOUT_MS }
  );
  if (response.status === 201) {
    const body = response.json();
    return { id: body.id, url: normalizeBlogUrl(body.url, origin) };
  }
  if (response.status === 401) {
    throw new BlogUserError("unauthorized");
  }
  if (response.status === 422) {
    const body = response.json();
    throw new Error(body.error);
  }
  if (response.status === 429) {
    throw new BlogUserError("rate limited");
  }
  throw new BlogUserError(`HTTP ${response.status}`);
}

// src/core/blog-markdown.ts
var CHECKBOX_UNCHECKED = /^- \[ \] (.+)$/;
var CHECKBOX_CHECKED = /^- \[[xX]\] (.+)$/;
function checklistGlyphs(content) {
  const lines = content.split("\n");
  const result = lines.map((line) => {
    const uncheckedMatch = line.match(CHECKBOX_UNCHECKED);
    if (uncheckedMatch) {
      return "- \u2610 " + uncheckedMatch[1];
    }
    const checkedMatch = line.match(CHECKBOX_CHECKED);
    if (checkedMatch) {
      return "- \u2611 " + checkedMatch[1];
    }
    return line;
  });
  return result.join("\n");
}

// src/core/blog-draft.ts
function noteToBlogDraft(content) {
  const lines = content.split("\n");
  let titleLineIndex = -1;
  let titleLine = "";
  for (let i = 0; i < lines.length; i++) {
    const trimmed = lines[i].trim();
    if (trimmed.length > 0) {
      titleLineIndex = i;
      titleLine = trimmed;
      break;
    }
  }
  if (titleLineIndex === -1) {
    throw new BlogUserError("title is required");
  }
  let title = titleLine;
  if (title.startsWith("# ")) {
    title = title.slice(2);
  }
  if (title.length > 200) {
    throw new BlogUserError("title is too long");
  }
  const remainingLines = lines.slice(titleLineIndex + 1);
  const markdownBody = remainingLines.join("\n");
  const markdown = checklistGlyphs(markdownBody);
  return { title, markdown };
}

// src/core/blog-sent.ts
import * as fs from "node:fs";
import * as path from "node:path";
function recordBlogSend(dir, noteId, { postId, url, sentAt }) {
  const filePath = path.join(dir, BLOG_SENT_FILE);
  let data = idRecord();
  if (fs.existsSync(filePath)) {
    try {
      const raw = fs.readFileSync(filePath, "utf8");
      data = Object.assign(idRecord(), JSON.parse(raw));
    } catch {
      data = idRecord();
    }
  }
  data[noteId] = { postId, url, sentAt };
  secureMkdir(dir);
  secureWriteFileSync(filePath, JSON.stringify(data));
}

// src/core/blog-send.ts
var inFlight = null;
function sendNoteToBlog(options) {
  if (inFlight) {
    return inFlight.noteId === options.noteId ? inFlight.done : Promise.reject(new BlogUserError("still sending to your blog"));
  }
  const slot = {
    noteId: options.noteId,
    done: sendOnce(options).finally(() => {
      if (inFlight === slot) inFlight = null;
    })
  };
  inFlight = slot;
  return slot.done;
}
async function sendOnce({
  dir,
  noteId,
  content,
  force,
  now
}) {
  const config = await loadBlogConfig(dir);
  if (!config) {
    throw new BlogUserError("blog is not configured");
  }
  if (!isAllowed(config.origin)) {
    throw new BlogUserError(
      "blog origin is not allowed: use https (http only for localhost)"
    );
  }
  const existing = loadBlogSend(dir, noteId);
  if (existing && !force) {
    return { already: true };
  }
  const { title, markdown } = noteToBlogDraft(content);
  let result;
  try {
    result = await postBlogDraft({
      origin: config.origin,
      token: config.token,
      title,
      markdown
    });
  } catch (error) {
    if (error instanceof Error) error.blogOrigin = config.origin;
    throw error;
  }
  recordBlogSend(dir, noteId, {
    postId: result.id,
    url: result.url,
    sentAt: now
  });
  return {
    url: result.url,
    sentAt: now,
    postId: result.id,
    already: false
  };
}
var FAIL_NOTICE = "send to blog failed";
function hostNamed(text) {
  const found = [
    /^no answer from (\S+) within \d+ s$/,
    /^could not reach (\S+)$/,
    /^reply from (\S+) is larger than \d+ bytes$/,
    /^unexpected reply from (\S+)$/
  ].map((re) => re.exec(text)?.[1]).find((host) => host !== void 0);
  return found ?? "";
}
function configuredHost(origin) {
  if (!origin) return "";
  try {
    return new URL(origin).host;
  } catch {
    return "";
  }
}
function blogSendFailureNotice(error, origin) {
  if (!(error instanceof Error)) return FAIL_NOTICE;
  const text = error.message.trim().toLowerCase();
  if (error instanceof BlogUserError) return text || FAIL_NOTICE;
  if (error instanceof BoundedError) {
    const named = hostNamed(text);
    const allowed = configuredHost(origin ?? error.blogOrigin);
    if (named !== "" && named === allowed) return text;
    if (allowed !== "" && [hostSilent, hostNotFound, hostRefused].some((say) => say(allowed) === error.message)) return error.message;
  }
  return FAIL_NOTICE;
}
export {
  blogSendFailureNotice,
  sendNoteToBlog
};
