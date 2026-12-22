#!/usr/bin/env node
import { createRequire as __cr } from 'node:module';
const require = __cr(import.meta.url);

// src/core/active-account.ts
var account = null;
function setActiveAccountRef(root, ownFolder = "") {
  account = root === null ? null : { root, ownFolder };
}
function activeAccount() {
  return account;
}

export {
  setActiveAccountRef,
  activeAccount
};
