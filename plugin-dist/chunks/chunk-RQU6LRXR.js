#!/usr/bin/env node
import { createRequire as __cr } from 'node:module';
const require = __cr(import.meta.url);
import {
  cellWidth
} from "./chunk-JWNN23RD.js";

// src/tui/caretMoves.ts
var AUTO_NEW_LINE_LIMIT = 3;
var INITIAL_LINE_COUNT = 2;
var segmenter;
var getSegmenter = () => segmenter ??= new Intl.Segmenter("en", { granularity: "grapheme" });
var isHigh = (c) => c >= 55296 && c <= 56319;
var isLow = (c) => c >= 56320 && c <= 57343;
var isCombining = (c) => c >= 768 && c <= 879 || c >= 6832 && c <= 6911 || c >= 7616 && c <= 7679 || c >= 8400 && c <= 8447 || c >= 65056 && c <= 65071;
function prevGrapheme(value, caret) {
  if (caret <= 0) return 0;
  const at = Math.min(caret, value.length);
  const prev = value.charCodeAt(at - 1);
  if (prev < 128 && !isLow(prev)) return at - 1;
  let last = 0;
  for (const seg of getSegmenter().segment(value)) {
    if (seg.index >= at) break;
    last = seg.index;
  }
  return last;
}
function nextGrapheme(value, caret) {
  if (caret >= value.length) return value.length;
  const at = Math.max(0, caret);
  const here = value.charCodeAt(at);
  const next = at + 1 < value.length ? value.charCodeAt(at + 1) : -1;
  if (here < 128 && !isHigh(here) && (next === -1 || !isCombining(next))) return at + 1;
  for (const seg of getSegmenter().segment(value)) {
    const end = seg.index + seg.segment.length;
    if (end > at) return end;
  }
  return value.length;
}
function lineStart(value, caret) {
  if (caret <= 0) return 0;
  const i = value.lastIndexOf("\n", caret - 1);
  return i === -1 ? 0 : i + 1;
}
function lineEnd(value, caret) {
  const i = value.indexOf("\n", caret);
  return i === -1 ? value.length : i;
}
function prevWord(value, caret) {
  let p = caret - 1;
  while (p >= 0 && /\s/.test(value[p])) p--;
  while (p >= 0 && !/\s/.test(value[p])) p--;
  return p + 1;
}
function nextWord(value, caret) {
  let p = caret;
  while (p < value.length && !/\s/.test(value[p])) p++;
  while (p < value.length && /\s/.test(value[p])) p++;
  return p;
}
function lineAndColumn(value, caret) {
  const before = value.slice(0, caret);
  const line = before.split("\n").length - 1;
  return { line, column: caret - (before.lastIndexOf("\n") + 1) };
}
function visualRows(lines, width, caretLine, caretColumn) {
  const rows = [];
  let absStart = 0;
  lines.forEach((text, lineIdx) => {
    if (width <= 0 || text.length === 0) {
      rows.push({ lineIdx, absStart, text, isVirtualLine: false });
    } else {
      let buf = "";
      let bufWidth = 0;
      let start = 0;
      let lastWidth = 0;
      const flush = () => {
        rows.push({ lineIdx, absStart: absStart + start, text: buf, isVirtualLine: false });
        lastWidth = bufWidth;
        start += buf.length;
        buf = "";
        bufWidth = 0;
      };
      if (/^[\x20-\x7e]*$/.test(text)) {
        for (let i = 0; i < text.length; i += width) {
          buf = text.slice(i, i + width);
          bufWidth = buf.length;
          flush();
        }
      } else {
        for (const seg of getSegmenter().segment(text)) {
          const w = cellWidth(seg.segment);
          if (bufWidth + w > Math.max(1, width) && buf.length > 0) flush();
          buf += seg.segment;
          bufWidth += w;
        }
        flush();
      }
      if (lineIdx === caretLine && caretColumn === text.length && caretColumn > 0 && lastWidth === width) {
        rows.push({ lineIdx, absStart: absStart + text.length, text: "", isVirtualLine: false });
      }
    }
    absStart += text.length + 1;
  });
  for (let p = lines.length; p < INITIAL_LINE_COUNT; p++) {
    rows.push({ lineIdx: p, absStart, text: "", isVirtualLine: true });
  }
  return rows;
}
function rowForCaret(rows, line, column) {
  let lineAbsStart = -1;
  let pick = -1;
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    if (row.lineIdx !== line || row.isVirtualLine) {
      if (lineAbsStart >= 0) break;
      continue;
    }
    if (lineAbsStart < 0) lineAbsStart = row.absStart;
    if (row.absStart - lineAbsStart <= column) pick = i;
    else break;
  }
  return pick;
}
function caretMove(value, caret, input, key, width) {
  const at = (c) => ({ caret: c, value });
  const stay = at(caret);
  if (key.return || key.ctrl && input === "j" || input.endsWith("~")) return null;
  const { line, column } = lineAndColumn(value, caret);
  const lastLine = () => {
    let trailing = 0;
    for (let i = value.length - 1; i >= 0 && value[i] === "\n"; i--) trailing++;
    if (trailing >= AUTO_NEW_LINE_LIMIT) return at(value.length);
    return { caret: value.length + 1, value: `${value}
` };
  };
  if (key.upArrow) {
    if (width > 0) {
      const rows = visualRows(value.split("\n"), width, line, column);
      const idx = rowForCaret(rows, line, column);
      if (idx <= 0) return stay;
      const prev = rows[idx - 1];
      if (prev.isVirtualLine) return at(lineStart(value, caret));
      return at(prev.absStart + Math.min(caret - rows[idx].absStart, prev.text.length));
    }
    if (line === 0) return stay;
    const prevEnd = lineStart(value, caret) - 1;
    const prevStart = lineStart(value, prevEnd);
    return at(prevStart + Math.min(column, prevEnd - prevStart));
  }
  if (key.downArrow) {
    if (width > 0) {
      const rows = visualRows(value.split("\n"), width, line, column);
      const idx = rowForCaret(rows, line, column);
      let next = idx + 1;
      while (next < rows.length && rows[next].isVirtualLine) next++;
      if (idx < 0 || next >= rows.length) return lastLine();
      return at(rows[next].absStart + Math.min(caret - rows[idx].absStart, rows[next].text.length));
    }
    const end = lineEnd(value, caret);
    if (end >= value.length) return lastLine();
    const nextEnd = lineEnd(value, end + 1);
    return at(end + 1 + Math.min(column, nextEnd - end - 1));
  }
  if (key.leftArrow) return at(prevGrapheme(value, caret));
  if (key.rightArrow) return at(nextGrapheme(value, caret));
  if (key.meta && input === "b") return at(prevWord(value, caret));
  if (key.meta && input === "f") return at(nextWord(value, caret));
  if (key.ctrl && input === "a") return at(lineStart(value, caret));
  if (key.ctrl && input === "e") return at(lineEnd(value, caret));
  if (key.delete && !key.ctrl && !key.meta && !key.super) return { caret, value: value.slice(0, caret) + value.slice(nextGrapheme(value, caret)) };
  return null;
}

export {
  caretMove
};
