#!/usr/bin/env node
import { createRequire as __cr } from 'node:module';
const require = __cr(import.meta.url);

// src/tui/split-input.ts
function splitPastedInput(input) {
  if (input.length > 1 && !input.includes("\x1B")) {
    return [...input];
  }
  return null;
}

export {
  splitPastedInput
};
