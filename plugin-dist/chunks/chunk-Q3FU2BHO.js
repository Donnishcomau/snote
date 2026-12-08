#!/usr/bin/env node
import { createRequire as __cr } from 'node:module';
const require = __cr(import.meta.url);
import {
  sanitizeForTerminal
} from "./chunk-FOPN4G4L.js";

// src/core/blog-status.ts
import * as fs from "node:fs";
import * as path from "node:path";
var BLOG_SENT_FILE = "blog-sent.json";
function blogStatusLine(record) {
  if (!record) {
    return null;
  }
  const rawUrl = record.url.startsWith("//") ? "https:" + record.url : record.url;
  const url = sanitizeForTerminal(rawUrl).replace(/[\n\t]/g, " ");
  return "Sent as draft \xB7 " + sanitizeForTerminal(record.sentAt).slice(0, 10) + " \xB7 " + url;
}
function loadBlogSend(dir, noteId) {
  const filePath = path.join(dir, BLOG_SENT_FILE);
  if (!fs.existsSync(filePath)) {
    return null;
  }
  try {
    const raw = fs.readFileSync(filePath, "utf8");
    const data = JSON.parse(raw);
    if (data === null || typeof data !== "object" || Array.isArray(data)) {
      return null;
    }
    const record = data;
    if (!(noteId in record)) {
      return null;
    }
    const value = record[noteId];
    if (value === null || typeof value !== "object" || !("postId" in value) || !("url" in value) || !("sentAt" in value) || typeof value.postId !== "string" || typeof value.url !== "string" || typeof value.sentAt !== "string") {
      return null;
    }
    return {
      postId: value.postId,
      url: value.url,
      sentAt: value.sentAt
    };
  } catch {
    return null;
  }
}

export {
  BLOG_SENT_FILE,
  blogStatusLine,
  loadBlogSend
};
