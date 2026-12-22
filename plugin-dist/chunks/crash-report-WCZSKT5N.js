#!/usr/bin/env node
import { createRequire as __cr } from 'node:module';
const require = __cr(import.meta.url);
import {
  redactMessage,
  redactStack,
  safeCode,
  safeName
} from "./chunk-ZZBBVY7J.js";
import "./chunk-JU3QH7IU.js";

// src/core/crash-report.ts
function crashReport(err, ctx) {
  let name = "Unknown";
  let message = "Unknown";
  let code;
  let stackLines = [];
  try {
    if (err instanceof Error) {
      name = safeName(err.name);
      const rawMessage = err.message;
      message = typeof rawMessage === "string" ? redactMessage(rawMessage) : "Unknown";
      code = safeCode(err.code);
      const stack = err.stack;
      if (typeof stack === "string" && stack && typeof rawMessage === "string") {
        stackLines = redactStack(stack, ctx.home, String(err.name), rawMessage);
      }
    } else {
      message = redactMessage(String(err));
    }
  } catch {
  }
  const record = {
    version: ctx.version,
    when: ctx.when.toISOString(),
    terminal: `${ctx.columns}x${ctx.rows}`,
    error: {
      name,
      message,
      ...code === void 0 ? {} : { code },
      stack: stackLines
    }
  };
  const messageText = [
    "snote hit a bug and stopped.",
    `A report was saved to: {path}`,
    "Hand that file to your coding agent, or read it before you attach it to an issue."
  ].join("\n");
  return { record, message: messageText };
}
export {
  crashReport
};
