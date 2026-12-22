#!/usr/bin/env node
import { createRequire as __cr } from 'node:module';
const require = __cr(import.meta.url);

// src/core/self-entry.ts
var BUNFS = "/$bunfs/";
function isCompiledEntry(argv1) {
  return argv1 !== void 0 && argv1.startsWith(BUNFS);
}
function selfEntry(argv1, execPath) {
  return isCompiledEntry(argv1) ? execPath : argv1;
}
function ownEntry() {
  return selfEntry(process.argv[1], process.execPath);
}

export {
  isCompiledEntry,
  selfEntry,
  ownEntry
};
