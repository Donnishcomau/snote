#!/usr/bin/env node
import { createRequire as __cr } from 'node:module';
const require = __cr(import.meta.url);
import {
  guardOutputStream
} from "./chunk-NPMV7K3T.js";
import "./chunk-F5Y5NT2X.js";
import "./chunk-C2S7DXWY.js";
import "./chunk-JU3QH7IU.js";

// src/core/focus-or-launch.ts
import { execFileSync, spawn } from "node:child_process";
import { accessSync, constants, lstatSync, realpathSync } from "node:fs";
import * as os from "node:os";
var APP_CLASS = "org.omarchy.snote";
var USAGE_LINE = "usage: snote --focus-or-launch [--new]\n";
var NO_TERMINAL_LINE = "snote: found neither omarchy-launch-tui nor xdg-terminal-exec to open a terminal\n";
var NO_NEW_NOTE_LINE = "snote: window is already open; no new note was started\n";
var LINUX_ONLY_LINE = "snote: --focus-or-launch is Linux-only; run snote directly\n";
function focusOrLaunchRequest(a) {
  return a[0] !== "--focus-or-launch" ? void 0 : a.length === 1 ? { extra: [] } : a.length === 2 && a[1] === "--new" ? { extra: ["--new"] } : "usage";
}
function exactWindow(s) {
  try {
    const a = JSON.parse(s);
    if (Array.isArray(a)) {
      for (const c of a) if (c && typeof c === "object" && c.class === APP_CLASS && typeof c.address === "string" && /^0x[0-9a-fA-F]{1,16}$/.test(c.address)) return c.address;
    }
  } catch {
  }
  return void 0;
}
function cleanEnv() {
  const e = { ...process.env };
  for (const k in e) {
    const u = k.toUpperCase();
    if (u === "NODE_OPTIONS" || u.startsWith("BUN_")) delete e[k];
  }
  return e;
}
function resolveTool(n, e = process.env, h = os.homedir(), sys = ["/usr/bin", "/usr/local/bin"], stat = lstatSync) {
  const p = (e.PATH ?? "").split(":").filter((x) => x.startsWith("/"));
  const o = `${h}/.local/share/omarchy/bin`;
  const u = process.getuid?.();
  const trusted = [...n[0] === "o" ? [o] : [], ...sys.filter((x) => p.includes(x)), ...n[0] === "x" ? [o] : []].filter((d, i, a) => d.startsWith("/") && a.indexOf(d) === i);
  const rest = p.filter((d, i, a) => !trusted.includes(d) && a.indexOf(d) === i);
  const check = (d) => {
    let r;
    try {
      r = realpathSync(`${d}/${n}`);
    } catch {
      return void 0;
    }
    try {
      const s = stat(r);
      if (s.isFile() && !(s.mode & 18) && (!s.uid || s.uid === u) && (s.uid === u ? s.mode & 64 : s.mode & 1)) {
        if (stat === lstatSync) accessSync(r, constants.X_OK);
        return r;
      }
    } catch {
    }
    return "bad";
  };
  let badTrusted = false;
  for (const d of trusted) {
    const hit = check(d);
    if (hit === "bad") badTrusted = true;
    else if (hit) return hit;
  }
  if (badTrusted) return void 0;
  for (const d of rest) {
    const hit = check(d);
    if (hit && hit !== "bad") return hit;
  }
  return void 0;
}
function hyprctl(args, opts) {
  try {
    const env = cleanEnv(), bin = resolveTool("hyprctl", env, opts?.home, opts?.sysDirs), timeout = Math.max(1, opts?.hyprctlTimeoutMs ?? 2e3);
    return bin ? execFileSync(bin, args, { encoding: "utf8", timeout, killSignal: "SIGKILL", maxBuffer: 1048576, stdio: ["ignore", "pipe", "ignore"], env }) : void 0;
  } catch {
    return void 0;
  }
}
var errOut;
function writeErr(s) {
  (errOut ??= guardOutputStream(process.stderr, { plain: true })).write(s);
}
async function focusOrLaunch(request, err = writeErr, notifyNew, platform = process.platform, opts) {
  if (request === "usage") return err(USAGE_LINE), 2;
  if (platform !== "linux") return err(LINUX_ONLY_LINE), 1;
  const c = hyprctl(["clients", "-j"], opts), a = c ? exactWindow(c) : void 0;
  const ok = (args) => hyprctl(args, opts)?.trim() === "ok";
  if (a && (ok(["dispatch", `hl.dsp.focus({ window = "address:${a}" })`]) || ok(["dispatch", "focuswindow", `address:${a}`]))) {
    if (request.extra.includes("--new") && !await notifyNew?.()) err(NO_NEW_NOTE_LINE);
    return 0;
  }
  const { launchTarget, runningInstallKind } = await import("./install-kind-S4Y25WJ3.js");
  const target = launchTarget(runningInstallKind(), os.homedir());
  const spawnDetached = (cmd, args) => new Promise((r) => {
    let t;
    const end = (ok2) => (clearTimeout(t), r(ok2));
    try {
      const env = cleanEnv(), bin = resolveTool(cmd, env, opts?.home, opts?.sysDirs), probe = Math.max(0, opts?.probeMs ?? 500);
      if (!bin) return end(false);
      const c2 = spawn(bin, args, { detached: true, stdio: "ignore", env, timeout: 1e4 });
      c2.once("error", () => end(false)).once("exit", (k, g) => end(k === 0 && !g)).once("spawn", () => {
        c2.unref();
        t = setTimeout(() => end(true), probe);
      });
    } catch {
      end(false);
    }
  });
  if (await spawnDetached("omarchy-launch-tui", [target, ...request.extra])) return 0;
  if (await spawnDetached("xdg-terminal-exec", [`--app-id=${APP_CLASS}`, "-e", target, ...request.extra])) return 0;
  return err(NO_TERMINAL_LINE), 1;
}
export {
  APP_CLASS,
  LINUX_ONLY_LINE,
  NO_NEW_NOTE_LINE,
  NO_TERMINAL_LINE,
  USAGE_LINE,
  exactWindow,
  focusOrLaunch,
  focusOrLaunchRequest,
  resolveTool
};
