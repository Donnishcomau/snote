#!/usr/bin/env node
import { createRequire as __cr } from 'node:module';
const require = __cr(import.meta.url);
import {
  isCompiledEntry,
  ownEntry
} from "./chunk-4VMUHKND.js";
import {
  defaultGitRunner
} from "./chunk-FDZQZJJX.js";
import "./chunk-C347G3S2.js";
import "./chunk-TW2E4AGF.js";
import "./chunk-JU3QH7IU.js";

// src/core/install-kind.ts
import { existsSync, realpathSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, isAbsolute, join } from "node:path";
var HOMEPAGE = "https://github.com/donnishcomau/snote";
var CONTROL_BYTE = /[\u0000-\u001f\u007f-\u009f]/;
function under(file, dir) {
  return file.startsWith(dir.endsWith("/") ? dir : `${dir}/`);
}
var HOMEBREW_KEG = /\/Cellar\/snote\/[^/]+\//;
var PATH_KINDS = [
  ["binary", (r, _a, d, compiled) => compiled && under(r, d)],
  ["direct", (r, _a, d) => under(r, d)],
  ["plugin", (r, a) => under(r, a)],
  ["homebrew", (r) => HOMEBREW_KEG.test(r)],
  ["package", (r) => under(r, "/usr")]
];
var NO_UPDATE_CHECK = ["package", "homebrew"];
function installKind(o) {
  try {
    if (!o.entry) return "unknown";
    const rp = o.realpath ?? realpathSync;
    const real = rp(o.entry);
    if (!isAbsolute(real) || CONTROL_BYTE.test(real) || real.split("/").includes("..")) {
      return "unknown";
    }
    const appDir = join(rp(o.dataHome), "omarchy-snote-plugin", "app");
    const directDir = o.home === void 0 ? "\0" : directAppDir(o.home, rp);
    for (const [k, holds] of PATH_KINDS) if (holds(real, appDir, directDir, o.compiled === true)) return k;
    const hasGit = o.hasGit ?? ((d) => existsSync(join(d, ".git")));
    let dir = dirname(real);
    for (let i = 0; i < 8 && dir !== dirname(dir); i++, dir = dirname(dir)) {
      if (hasGit(dir)) return "dev";
    }
    return "unknown";
  } catch {
    return "unknown";
  }
}
function directAppDir(home, realpath) {
  try {
    return join(realpath(join(home, ".local", "share")), "snote-app", "app");
  } catch {
    return "\0";
  }
}
var defaultDataHome = () => process.env.XDG_DATA_HOME || join(homedir(), ".local", "share");
function runningInstallKind() {
  return installKind({
    entry: ownEntry(),
    compiled: isCompiledEntry(process.argv[1]),
    dataHome: defaultDataHome(),
    home: homedir()
  });
}
function updateStateDir(kind, pluginDir, dataDir) {
  return kind === "plugin" ? pluginDir : dataDir;
}
var SHIM_KINDS = ["plugin", "direct", "binary"];
function launchTarget(kind, home) {
  return SHIM_KINDS.includes(kind) ? join(home, ".local", "bin", "snote") : "snote";
}
function canOfferUpdate(kind) {
  return kind === "plugin" || kind === "direct" || kind === "binary";
}
function updateChecksFor(kind) {
  return !NO_UPDATE_CHECK.includes(kind);
}
function installReport(kind, pluginAppPresent2) {
  const lines = [kind === "homebrew" ? "install: homebrew (updates come from brew upgrade snote)" : `install: ${kind}`];
  if (pluginAppPresent2 && kind !== "plugin") lines.push("install: plugin too (update the Omarchy bar plugin with omarchy plugin update)");
  return lines.join("\n");
}
function pluginAppPresent() {
  return existsSync(join(defaultDataHome(), "omarchy-snote-plugin", "app"));
}
function runningInstallReport() {
  return installReport(runningInstallKind(), pluginAppPresent());
}
function normaliseUrl(url) {
  return url.trim().toLowerCase().replace(/\/+$/, "").replace(/\.git$/, "").replace(/\/+$/, "");
}
var ALLOWED_C_VALUES = /* @__PURE__ */ new Set([
  "credential.helper=",
  "core.hooksPath=/dev/null",
  "core.fsmonitor=false",
  "protocol.allow=never",
  "protocol.https.allow=always"
]);
var URL_SHAPE = /^[A-Za-z0-9:/._-]+$/;
function homepageGuard(inner = defaultGitRunner) {
  return async (args, opts) => {
    if (args.includes("ls-remote") && !isAllowedLsRemote(args)) {
      return { code: null, stdout: "" };
    }
    return inner(args, opts);
  };
}
function isAllowedLsRemote(args) {
  let i = 0;
  while (args[i] === "-c") {
    if (!ALLOWED_C_VALUES.has(args[i + 1] ?? "")) return false;
    i += 2;
  }
  if (args[i] !== "ls-remote" || args.length - i !== 3) return false;
  const a = args[i + 1], b = args[i + 2];
  const u = a === "--tags" ? b : b === "HEAD" ? a : void 0;
  return u !== void 0 && URL_SHAPE.test(u) && normaliseUrl(u) === normaliseUrl(HOMEPAGE);
}
export {
  HOMEPAGE,
  canOfferUpdate,
  homepageGuard,
  installKind,
  installReport,
  launchTarget,
  pluginAppPresent,
  runningInstallKind,
  runningInstallReport,
  updateChecksFor,
  updateStateDir
};
