#!/usr/bin/env node
import { createRequire as __cr } from 'node:module';
const require = __cr(import.meta.url);

// src/core/cells.ts
var TAB_WIDTH = 4;
function cellWidth(g) {
  if (g.length === 0) return 0;
  if (g === "	") return TAB_WIDTH;
  const c = g.codePointAt(0) ?? 0;
  if (g.length === 1 && c >= 32 && c < 127) return 1;
  if (g.length === 1 && c < 32) return 0;
  if (new RegExp("\\p{Emoji_Presentation}", "u").test(g) || g.includes("\uFE0F") && new RegExp("\\p{Emoji}", "u").test(g)) return 2;
  if (new RegExp("^\\p{M}+$", "u").test(g)) return 0;
  const wide = c >= 4352 && c <= 4447 || c >= 11904 && c <= 42191 && c !== 12351 || c >= 44032 && c <= 55203 || c >= 63744 && c <= 64255 || c >= 65072 && c <= 65103 || c >= 65280 && c <= 65376 || c >= 65504 && c <= 65510 || c >= 131072 && c <= 262141;
  return wide ? 2 : 1;
}

export {
  cellWidth
};
