#!/usr/bin/env node
import { createRequire as __cr } from 'node:module';
const require = __cr(import.meta.url);
import {
  guardOutputStream
} from "./chunk-YVM5L75F.js";
import "./chunk-C2S7DXWY.js";
import {
  launchTarget,
  runningInstallKind
} from "./chunk-UUTCEUSQ.js";
import "./chunk-Z3XEBQSM.js";
import "./chunk-C347G3S2.js";
import "./chunk-MUBGD3J2.js";
import "./chunk-SRSFEH3H.js";

// src/core/focus-or-launch.ts
import { execFileSync, spawn } from "node:child_process";
import * as os from "node:os";
var APP_CLASS = "org.omarchy.snote";
var FOCUS_OR_LAUNCH_FLAG = "--focus-or-launch";
var ADDRESS = /^0x[0-9a-fA-F]{1,16}$/;
function focusOrLaunchRequest(argv) {
  if (argv[0] !== FOCUS_OR_LAUNCH_FLAG) return void 0;
  const extra = argv.slice(1);
  if (extra.length === 0) return { extra: [] };
  if (extra.length === 1 && extra[0] === "--new") return { extra: ["--new"] };
  return "usage";
}
function exactWindow(clientsJson) {
  let clients;
  try {
    clients = JSON.parse(clientsJson);
  } catch {
    return void 0;
  }
  if (!Array.isArray(clients)) return void 0;
  for (const c of clients) {
    if (c === null || typeof c !== "object") continue;
    const { class: cls, address } = c;
    if (cls === APP_CLASS && typeof address === "string" && ADDRESS.test(address)) return address;
  }
  return void 0;
}
function hyprctl(args) {
  try {
    return execFileSync("hyprctl", args, { encoding: "utf8", timeout: 2e3, maxBuffer: 1048576, stdio: ["ignore", "pipe", "ignore"] });
  } catch {
    return void 0;
  }
}
function spawnDetached(cmd, args) {
  return new Promise((resolve) => {
    try {
      const child = spawn(cmd, args, { detached: true, stdio: "ignore", timeout: 1e4 });
      child.once("error", () => resolve(false));
      child.once("spawn", () => {
        child.unref();
        resolve(true);
      });
    } catch {
      resolve(false);
    }
  });
}
var USAGE_LINE = "usage: snote --focus-or-launch [--new]\n";
var NO_TERMINAL_LINE = "snote: found neither omarchy-launch-tui nor xdg-terminal-exec to open a terminal\n";
async function focusOrLaunch(request, err = (line) => {
  guardOutputStream(process.stderr).write(line);
}) {
  if (request === "usage") {
    err(USAGE_LINE);
    return 2;
  }
  const clients = hyprctl(["clients", "-j"]);
  const address = clients === void 0 ? void 0 : exactWindow(clients);
  const focused = (args) => hyprctl(args)?.trim() === "ok";
  if (address !== void 0 && (focused(["dispatch", `hl.dsp.focus({ window = "address:${address}" })`]) || focused(["dispatch", "focuswindow", `address:${address}`]))) return 0;
  const target = launchTarget(runningInstallKind(), os.homedir());
  if (await spawnDetached("omarchy-launch-tui", [target, ...request.extra])) return 0;
  if (await spawnDetached("xdg-terminal-exec", [`--app-id=${APP_CLASS}`, "-e", target, ...request.extra])) return 0;
  err(NO_TERMINAL_LINE);
  return 1;
}
export {
  APP_CLASS,
  FOCUS_OR_LAUNCH_FLAG,
  NO_TERMINAL_LINE,
  USAGE_LINE,
  exactWindow,
  focusOrLaunch,
  focusOrLaunchRequest
};
