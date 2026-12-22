#!/usr/bin/env node
import { createRequire as __cr } from 'node:module';
const require = __cr(import.meta.url);

// src/cli/env-check.ts
import { delimiter, join } from "node:path";
import fs from "node:fs";

// src/core/clipboard.ts
import { spawnSync } from "node:child_process";
var COPY_TIMEOUT_MS = 1e3;
var COPY_COMMAND = { darwin: ["/usr/bin/pbcopy"] };
var copyCommand = (platform = process.platform) => [...COPY_COMMAND[platform] ?? ["wl-copy"]];
function copyToClipboard(text, command = copyCommand()) {
  if (!text || command.length === 0) {
    return false;
  }
  const result = spawnSync(command[0], command.slice(1), {
    input: text,
    stdio: ["pipe", "ignore", "ignore"],
    timeout: COPY_TIMEOUT_MS,
    killSignal: "SIGKILL",
    // #219, see the docstring
    maxBuffer: 1048576
  });
  return result.error === void 0 && result.status === 0;
}

// src/cli/env-check.ts
function findOnPath(command, pathVar, exists = fs.existsSync) {
  if (command.includes("/")) {
    return exists(command) ? command : null;
  }
  if (!pathVar) return null;
  const dirs = pathVar.split(delimiter);
  for (const dir of dirs) {
    if (dir === "") continue;
    const candidate = join(dir, command);
    if (exists(candidate)) return candidate;
  }
  return null;
}
var PLATFORM_COMMANDS = [
  { cmd: "wl-copy", purpose: "copies a note to the clipboard on Wayland" },
  { cmd: "omarchy-launch-tui", purpose: "opens snote from the Omarchy launcher" }
];
var PLATFORM_ROWS = {
  darwin: [{ cmd: "pbcopy", at: copyCommand("darwin")[0], purpose: "copies a note to the clipboard" }]
};
function envReport(env, exists = fs.existsSync, platform = process.platform) {
  const editorRaw = env.EDITOR?.trim() ?? "";
  const editorCommand = editorRaw ? editorRaw.split(/\s+/)[0] : "nvim";
  const onOmarchy = (env.PATH ?? "").split(delimiter).some((dir) => dir.replace(/\/+$/, "").endsWith("/omarchy/bin"));
  const commands = [{ cmd: editorCommand, purpose: "" }, ...PLATFORM_ROWS[platform] ?? PLATFORM_COMMANDS];
  const lines = [];
  for (const { cmd, at, purpose } of commands) {
    const found = findOnPath(at ?? cmd, env.PATH, exists);
    if (found) {
      lines.push(`ok       ${cmd}: ${found}`);
    } else if (purpose === "" || onOmarchy) {
      lines.push(`missing  ${cmd}`);
    } else {
      lines.push(`optional ${cmd}: not found (${purpose})`);
    }
  }
  return lines.join("\n");
}
async function installLines() {
  return (await import("./install-kind-S4Y25WJ3.js")).runningInstallReport();
}

export {
  copyToClipboard,
  findOnPath,
  envReport,
  installLines
};
