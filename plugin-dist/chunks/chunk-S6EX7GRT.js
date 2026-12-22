#!/usr/bin/env node
import { createRequire as __cr } from 'node:module';
const require = __cr(import.meta.url);

// src/core/save-hooks.ts
var afterSave = [];
var saverStopped = false;
function setSaverStopped(stopped) {
  saverStopped = stopped;
}
function takeAfterSave() {
  return afterSave.splice(0);
}
function clearAfterSave() {
  afterSave.length = 0;
}
function afterNextSave(fn) {
  if (saverStopped) return;
  afterSave.push(fn);
}

// src/core/drafts-dir.ts
import { join } from "node:path";
var accountDrafts = null;
function setDraftsDir(dir) {
  accountDrafts = dir;
}
function draftsDir(env = process.env) {
  if (accountDrafts !== null) return accountDrafts;
  const state = env.XDG_STATE_HOME ? env.XDG_STATE_HOME : join(env.HOME ?? "", ".local", "state");
  return join(state, "snote", "drafts");
}

export {
  setSaverStopped,
  takeAfterSave,
  clearAfterSave,
  afterNextSave,
  setDraftsDir,
  draftsDir
};
