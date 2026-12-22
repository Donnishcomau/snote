#!/usr/bin/env node
import { createRequire as __cr } from 'node:module';
const require = __cr(import.meta.url);
import "./chunk-JU3QH7IU.js";

// src/core/update-advice.ts
var PLUGIN_UPDATE = "omarchy plugin update io.github.donnishcomau.snote-simplenote";
var updateHow = (homepage) => ({
  plugin: `installed as the Omarchy bar plugin.
To update, run: ${PLUGIN_UPDATE}`,
  homebrew: "installed with Homebrew.\nTo update, run: brew upgrade snote",
  binary: "installed with the snote installer.\nTo update, start snote and press U when it shows an update.",
  direct: "installed with the snote installer.\nTo update, start snote and press U when it shows an update.",
  package: "installed as a system package.\nTo update, update your system with omarchy-update or pacman.",
  dev: "running from a git checkout.\nTo update, update the checkout and build it again.",
  unknown: `installed in a way snote cannot tell.
To update, use the way you installed it; see ${homepage}`
});
function updateAdvice(kind, pluginPresent, version, homepage) {
  const lines = [`snote ${version}, ${updateHow(homepage)[kind]}`];
  if (pluginPresent && kind !== "plugin") lines.push(`The Omarchy bar plugin is installed too. To update it, run: ${PLUGIN_UPDATE}`);
  return lines.join("\n");
}
async function updateCommand(version, log) {
  const k = await import("./install-kind-S4Y25WJ3.js");
  log(updateAdvice(k.runningInstallKind(), k.pluginAppPresent(), version, k.HOMEPAGE));
  return 0;
}
export {
  updateAdvice,
  updateCommand
};
