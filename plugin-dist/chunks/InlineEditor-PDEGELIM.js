#!/usr/bin/env node
import { createRequire as __cr } from 'node:module';
const require = __cr(import.meta.url);
import {
  caretMove
} from "./chunk-RQU6LRXR.js";
import {
  Divider
} from "./chunk-5AOUEJZC.js";
import "./chunk-JWNN23RD.js";
import {
  headingTheme,
  ink,
  require_jsx_runtime
} from "./chunk-JEIENNCC.js";
import {
  isShownInvisible,
  keptFlagAt
} from "./chunk-C2S7DXWY.js";
import {
  Box_default,
  Text,
  __asciiSegments,
  __isAscii,
  measure_element_default,
  stringWidth,
  use_box_metrics_default,
  use_input_default,
  use_paste_default,
  use_stdout_default
} from "./chunk-F34XEIIX.js";
import "./chunk-HXF2MP2Z.js";
import {
  require_react
} from "./chunk-EKR3KJML.js";
import "./chunk-GGREWLKO.js";
import {
  __toESM
} from "./chunk-JU3QH7IU.js";

// src/tui/InlineEditor.tsx
var import_react7 = __toESM(require_react(), 1);

// node_modules/react-ink-textarea/dist/TextArea.js
var import_jsx_runtime = __toESM(require_jsx_runtime(), 1);
var import_react5 = __toESM(require_react(), 1);

// node_modules/react-ink-textarea/dist/constants.js
var DEFAULT_CURSOR_INTERVAL = 500;
var DEFAULT_TYPING_PAUSE = 450;
var DEFAULT_MAX_UNDO = 128;
var DEFAULT_UNDO_GROUP_DELAY = 750;
var DEFAULT_AUTO_NEW_LINE_LIMIT = 3;
var DEFAULT_INITIAL_LINE_COUNT = 2;
var DEFAULT_TAB_WIDTH = 4;
var DEFAULT_KEYBINDINGS = {
  Enter: true,
  "Ctrl+J": true,
  "Ctrl+Enter": true,
  "Shift+Enter": true,
  "Alt+Enter": true,
  Up: true,
  Down: true,
  Left: true,
  Right: true,
  "Alt+B": true,
  "Alt+F": true,
  "Ctrl+A": true,
  "Ctrl+E": true,
  "Ctrl+W": true,
  "Ctrl+U": true,
  "Ctrl+K": true,
  Backspace: true,
  Delete: true,
  "Alt+Backspace": true,
  "Ctrl+Z": true,
  "Ctrl+Y": true
};
var NAV_KEYBINDINGS = [
  "Up",
  "Down",
  "Left",
  "Right",
  "Alt+B",
  "Alt+F",
  "Ctrl+A",
  "Ctrl+E"
];

// node_modules/react-ink-textarea/dist/textUtils.js
var __real_segmenter;
var segmenter = { segment: (s) => __isAscii(s) ? __asciiSegments(s) : (__real_segmenter ??= new Intl.Segmenter("en", { granularity: "grapheme" })).segment(s) };
var graphemeWidth = (g, tabWidth = 1) => {
  if (g.length === 0)
    return 0;
  if (g === "	")
    return Math.max(1, tabWidth);
  const c = g.charCodeAt(0);
  if (g.length === 1) {
    if (c >= 32 && c < 127)
      return 1;
    if (c < 32)
      return 0;
  }
  return stringWidth(g);
};
var COMBINING_RANGES = [
  [768, 879],
  [6832, 6911],
  [7616, 7679],
  [8400, 8447],
  [65056, 65071]
];
var isLikelyCombining = (code) => {
  for (const [lo, hi] of COMBINING_RANGES) {
    if (code >= lo && code <= hi)
      return true;
  }
  return false;
};
var isHighSurrogate = (code) => code >= 55296 && code <= 56319;
var isLowSurrogate = (code) => code >= 56320 && code <= 57343;
var prevGraphemeOffset = (value, cursor) => {
  if (cursor <= 0)
    return 0;
  if (cursor > value.length)
    cursor = value.length;
  const prev = value.charCodeAt(cursor - 1);
  if (prev < 128 && !isLowSurrogate(prev)) {
    return cursor - 1;
  }
  let lastStart = 0;
  for (const seg of segmenter.segment(value)) {
    if (seg.index >= cursor)
      break;
    lastStart = seg.index;
  }
  return lastStart;
};
var nextGraphemeOffset = (value, cursor) => {
  if (cursor >= value.length)
    return value.length;
  if (cursor < 0)
    cursor = 0;
  const here = value.charCodeAt(cursor);
  const next = cursor + 1 < value.length ? value.charCodeAt(cursor + 1) : -1;
  if (here < 128 && !isHighSurrogate(here) && (next === -1 || !isLikelyCombining(next))) {
    return cursor + 1;
  }
  for (const seg of segmenter.segment(value)) {
    const segEnd = seg.index + seg.segment.length;
    if (segEnd > cursor)
      return segEnd;
  }
  return value.length;
};
var countTrailingEmptyLines = (text) => {
  let count = 0;
  for (let i = text.length - 1; i >= 0; i--) {
    if (text[i] === "\n") {
      count++;
    } else {
      break;
    }
  }
  return count;
};
var findLineStart = (value, cursor) => {
  if (cursor <= 0)
    return 0;
  const idx = value.lastIndexOf("\n", cursor - 1);
  return idx === -1 ? 0 : idx + 1;
};
var findLineEnd = (value, cursor) => {
  const idx = value.indexOf("\n", cursor);
  return idx === -1 ? value.length : idx;
};
var findPrevWordBoundary = (value, cursor) => {
  let pos = cursor - 1;
  while (pos >= 0 && /\s/.test(value[pos])) {
    pos -= 1;
  }
  while (pos >= 0 && !/\s/.test(value[pos])) {
    pos -= 1;
  }
  return pos + 1;
};
var findNextWordBoundary = (value, cursor) => {
  let pos = cursor;
  while (pos < value.length && !/\s/.test(value[pos])) {
    pos += 1;
  }
  while (pos < value.length && /\s/.test(value[pos])) {
    pos += 1;
  }
  return pos;
};
var getCursorLineAndColumn = (value, cursor) => {
  let line = 0;
  let lastLineStart = 0;
  for (let i = 0; i < cursor; i++) {
    if (value[i] === "\n") {
      line += 1;
      lastLineStart = i + 1;
    }
  }
  return { line, column: cursor - lastLineStart };
};
var computeVisualUpCursor = (value, cursor, lineWidth, rows) => {
  if (rows && rows.length > 0 && lineWidth > 0) {
    const { line, column } = getCursorLineAndColumn(value, cursor);
    const idx = visualRowForCursor(rows, line, column, lineWidth);
    if (idx <= 0)
      return findLineStart(value, cursor);
    const cur = rows[idx];
    const prev = rows[idx - 1];
    if (prev.isVirtualLine)
      return findLineStart(value, cursor);
    const offsetInCur = cursor - cur.absStart;
    return prev.absStart + Math.min(offsetInCur, prev.text.length);
  }
  const { line: currentLine, column: col } = getCursorLineAndColumn(value, cursor);
  const vRow = Math.floor(col / lineWidth);
  const vCol = col % lineWidth;
  if (vRow > 0) {
    const lineStart = findLineStart(value, cursor);
    const lineEnd = findLineEnd(value, cursor);
    return Math.min(lineStart + (vRow - 1) * lineWidth + vCol, lineEnd);
  }
  if (currentLine === 0)
    return findLineStart(value, cursor);
  const prevLineEnd = findLineStart(value, cursor) - 1;
  const prevLineStart = findLineStart(value, prevLineEnd);
  const prevLineLength = prevLineEnd - prevLineStart;
  const prevLastVRow = Math.floor(prevLineLength / lineWidth);
  return Math.min(prevLineStart + prevLastVRow * lineWidth + vCol, prevLineStart + prevLineLength);
};
var computeVisualDownCursor = (value, cursor, lineWidth, rows) => {
  if (rows && rows.length > 0 && lineWidth > 0) {
    const { line, column: column2 } = getCursorLineAndColumn(value, cursor);
    const idx = visualRowForCursor(rows, line, column2, lineWidth);
    if (idx < 0)
      return null;
    let nextIdx = idx + 1;
    while (nextIdx < rows.length && rows[nextIdx].isVirtualLine)
      nextIdx += 1;
    if (nextIdx >= rows.length)
      return null;
    const cur = rows[idx];
    const next = rows[nextIdx];
    const offsetInCur = cursor - cur.absStart;
    return next.absStart + Math.min(offsetInCur, next.text.length);
  }
  const { column } = getCursorLineAndColumn(value, cursor);
  const currentLineStart = findLineStart(value, cursor);
  const currentLineEnd = findLineEnd(value, cursor);
  const currentLineLength = currentLineEnd - currentLineStart;
  const vRow = Math.floor(column / lineWidth);
  const vCol = column % lineWidth;
  const lastVRow = Math.floor(currentLineLength / lineWidth);
  if (vRow < lastVRow) {
    return Math.min(currentLineStart + (vRow + 1) * lineWidth + vCol, currentLineEnd);
  }
  if (currentLineEnd >= value.length)
    return null;
  const nextLineStart = currentLineEnd + 1;
  const nextLineEnd = findLineEnd(value, nextLineStart);
  return Math.min(nextLineStart + vCol, nextLineEnd);
};
var computeLabels = (value, labels) => {
  if (labels.length === 0 || value.length === 0)
    return [];
  const out = new Array(value.length).fill("text");
  for (const rule of labels) {
    const flags = rule.pattern.flags.includes("g") ? rule.pattern.flags : rule.pattern.flags + "g";
    const re = new RegExp(rule.pattern.source, flags);
    for (const m of value.matchAll(re)) {
      const start = m.index ?? 0;
      const end = start + m[0].length;
      if (end === start)
        continue;
      const resolved = typeof rule.label === "string" ? rule.label : rule.label(m);
      if (!resolved)
        continue;
      for (let i = start; i < end; i++) {
        if (out[i] === "text")
          out[i] = resolved;
      }
    }
  }
  return out;
};
var computeSegments = (labelByChar) => {
  const segs = [];
  if (labelByChar.length === 0)
    return segs;
  let start = 0;
  for (let i = 1; i <= labelByChar.length; i++) {
    if (i === labelByChar.length || labelByChar[i] !== labelByChar[start]) {
      segs.push({ start, end: i, label: labelByChar[start] });
      start = i;
    }
  }
  return segs;
};
var getLabelAt = (labelByChar, cursor) => {
  if (cursor < 0 || cursor >= labelByChar.length)
    return "text";
  return labelByChar[cursor];
};
var findSegmentIndex = (segments, cursor) => {
  if (segments.length === 0)
    return 0;
  for (let i = 0; i < segments.length; i++) {
    const s = segments[i];
    if (cursor >= s.start && cursor < s.end)
      return i;
  }
  return segments.length;
};
var buildVisualRows = (lines, lineWidthAt, cursorLine, cursorColumn, initialLineCount, tabWidth = 1) => {
  const rows = [];
  let absStart = 0;
  const resolveWidth = typeof lineWidthAt === "function" ? lineWidthAt : () => lineWidthAt;
  for (let lineIdx = 0; lineIdx < lines.length; lineIdx++) {
    const lineText = lines[lineIdx];
    const lineAbsStart = absStart;
    const firstWidth = resolveWidth(lineIdx, 0);
    if (firstWidth <= 0 || lineText.length === 0) {
      rows.push({
        lineIdx,
        chunkIdx: 0,
        absStart: lineAbsStart,
        text: lineText,
        isLastChunkOfLine: true,
        isVirtualLine: false
      });
    } else {
      let chunkBuf = "";
      let chunkVisualWidth = 0;
      let chunkSliceStart = 0;
      let chunkIdx = 0;
      let lastChunkVisualWidth = 0;
      const widthForCurrentChunk = () => Math.max(1, resolveWidth(lineIdx, chunkIdx));
      const flushChunk = (isLast) => {
        rows.push({
          lineIdx,
          chunkIdx,
          absStart: lineAbsStart + chunkSliceStart,
          text: chunkBuf,
          isLastChunkOfLine: isLast,
          isVirtualLine: false
        });
        lastChunkVisualWidth = chunkVisualWidth;
        chunkIdx += 1;
        chunkSliceStart += chunkBuf.length;
        chunkBuf = "";
        chunkVisualWidth = 0;
      };
      const isAsciiSimple = (() => {
        for (let i = 0; i < lineText.length; i++) {
          const c = lineText.charCodeAt(i);
          if (c >= 128 || c < 32)
            return false;
        }
        return true;
      })();
      if (isAsciiSimple) {
        let i = 0;
        while (i < lineText.length) {
          const w = widthForCurrentChunk();
          chunkBuf = lineText.slice(i, i + w);
          chunkVisualWidth = chunkBuf.length;
          i += chunkBuf.length;
          flushChunk(i >= lineText.length);
        }
      } else {
        for (const seg of segmenter.segment(lineText)) {
          const g = seg.segment;
          const gw = graphemeWidth(g, tabWidth);
          if (chunkVisualWidth + gw > widthForCurrentChunk() && chunkBuf.length > 0) {
            flushChunk(false);
          }
          chunkBuf += g;
          chunkVisualWidth += gw;
        }
        flushChunk(true);
      }
      const isCursorLine = lineIdx === cursorLine;
      const lastChunkWidth = resolveWidth(lineIdx, Math.max(0, chunkIdx - 1));
      const cursorWantsExtraRow = isCursorLine && cursorColumn === lineText.length && cursorColumn > 0 && lastChunkVisualWidth === lastChunkWidth;
      if (cursorWantsExtraRow) {
        const prev = rows[rows.length - 1];
        rows[rows.length - 1] = { ...prev, isLastChunkOfLine: false };
        rows.push({
          lineIdx,
          chunkIdx,
          absStart: lineAbsStart + lineText.length,
          text: "",
          isLastChunkOfLine: true,
          isVirtualLine: false
        });
      }
    }
    absStart = lineAbsStart + lineText.length + 1;
  }
  const padCount = Math.max(0, initialLineCount - lines.length);
  for (let p = 0; p < padCount; p++) {
    rows.push({
      lineIdx: lines.length + p,
      chunkIdx: 0,
      absStart,
      text: "",
      isLastChunkOfLine: true,
      isVirtualLine: true
    });
  }
  return rows;
};
var visualRowForCursor = (rows, cursorLine, cursorColumn, lineWidth) => {
  if (lineWidth <= 0) {
    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      if (row.lineIdx === cursorLine && !row.isVirtualLine)
        return i;
    }
    return -1;
  }
  let lineAbsStart = -1;
  let pick = -1;
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    if (row.lineIdx !== cursorLine || row.isVirtualLine) {
      if (lineAbsStart >= 0)
        break;
      continue;
    }
    if (lineAbsStart < 0)
      lineAbsStart = row.absStart;
    const chunkStartCol = row.absStart - lineAbsStart;
    if (chunkStartCol <= cursorColumn) {
      pick = i;
    } else {
      break;
    }
  }
  return pick;
};
var getCursorFromLineColumn = (value, line, column) => {
  const lines = value.split("\n");
  const numLines = lines.length;
  const clampedLine = Math.max(0, Math.min(line, numLines - 1));
  const targetLine = lines[clampedLine] ?? "";
  let clampedCol;
  if (line > numLines - 1) {
    clampedCol = targetLine.length;
  } else {
    clampedCol = Math.max(0, Math.min(column, targetLine.length));
  }
  let cursor = 0;
  for (let i = 0; i < clampedLine; i++) {
    cursor += lines[i].length + 1;
  }
  cursor += clampedCol;
  return { cursor, clampedLine, clampedCol };
};

// node_modules/react-ink-textarea/dist/hooks/useCursorState.js
var import_react = __toESM(require_react(), 1);
var normalizeNewlines = (s) => s.indexOf("\r") === -1 ? s : s.replace(/\r\n/g, "\n").replace(/\r/g, "\n");
var useCursorState = ({ controlledValue, controlledPosition, onChange, onCursorAttempt }) => {
  const isControlled = controlledValue !== void 0;
  const [internalValue, setInternalValue] = (0, import_react.useState)("");
  const [internalCursor, setInternalCursor] = (0, import_react.useState)(0);
  const rawValue = isControlled ? controlledValue : internalValue;
  const value = normalizeNewlines(rawValue);
  const valueRef = (0, import_react.useRef)(value);
  (0, import_react.useEffect)(() => {
    valueRef.current = value;
  }, [value]);
  const processExternalPosition = () => {
    if (controlledPosition === void 0) {
      const clamped = Math.max(0, Math.min(internalCursor, value.length));
      return { cursor: clamped, wasClamped: clamped !== internalCursor };
    }
    const [line, col] = controlledPosition;
    const { cursor: cursor2, clampedLine, clampedCol } = getCursorFromLineColumn(value, line, col);
    return {
      cursor: cursor2,
      wasClamped: line !== clampedLine || col !== clampedCol
    };
  };
  const { cursor, wasClamped } = processExternalPosition();
  const lastClampDispatchRef = (0, import_react.useRef)(null);
  (0, import_react.useEffect)(() => {
    if (!wasClamped)
      return;
    if (lastClampDispatchRef.current === cursor)
      return;
    lastClampDispatchRef.current = cursor;
    onCursorAttempt?.(cursor);
  }, [wasClamped, cursor]);
  const setValue = (updater) => {
    const newValue = typeof updater === "function" ? updater(value) : updater;
    if (!isControlled) {
      setInternalValue(newValue);
    }
    onChange?.(newValue);
  };
  const isCursorControlled = controlledPosition !== void 0;
  const setCursor = (updater, valueForCalculation) => {
    const newCursor = typeof updater === "function" ? updater(cursor) : updater;
    if (!isCursorControlled) {
      setInternalCursor(newCursor);
    }
    if (onCursorAttempt) {
      onCursorAttempt(newCursor, valueForCalculation);
    }
  };
  return { value, cursor, setValue, setCursor };
};

// node_modules/react-ink-textarea/dist/hooks/useUndo.js
var import_react2 = __toESM(require_react(), 1);
var useUndo = ({ maxUndo, undoGroupDelay }) => {
  const undoStack = (0, import_react2.useRef)([]);
  const redoStack = (0, import_react2.useRef)([]);
  const lastMutationTime = (0, import_react2.useRef)(0);
  const lastMutationType = (0, import_react2.useRef)(null);
  const pushCapped = (stack, entry) => {
    if (stack.length >= maxUndo) {
      stack.shift();
    }
    stack.push(entry);
  };
  const pushUndo = (type, value, cursor) => {
    redoStack.current.length = 0;
    const now = Date.now();
    const elapsed = now - lastMutationTime.current;
    const sameType = type === lastMutationType.current;
    lastMutationTime.current = now;
    lastMutationType.current = type;
    if (elapsed < undoGroupDelay && sameType) {
      return;
    }
    pushCapped(undoStack.current, { value, cursor });
  };
  const undo = (value, cursor) => {
    const entry = undoStack.current.pop();
    if (entry) {
      pushCapped(redoStack.current, { value, cursor });
    }
    return entry;
  };
  const redo = (value, cursor) => {
    const entry = redoStack.current.pop();
    if (entry) {
      pushCapped(undoStack.current, { value, cursor });
    }
    return entry;
  };
  const resetMutationTracking = () => {
    lastMutationTime.current = 0;
    lastMutationType.current = null;
  };
  return { pushUndo, undo, redo, resetMutationTracking };
};

// node_modules/react-ink-textarea/dist/hooks/useCursorBlink.js
var import_react3 = __toESM(require_react(), 1);
var useCursorBlink = ({ isActive, cursorInterval, typingPause, disableCursorBlink }) => {
  const [cursorVisible, setCursorVisible] = (0, import_react3.useState)(true);
  const blinkIntervalRef = (0, import_react3.useRef)(null);
  const typingTimeoutRef = (0, import_react3.useRef)(null);
  const isActiveRef = (0, import_react3.useRef)(isActive);
  (0, import_react3.useEffect)(() => {
    isActiveRef.current = isActive;
  }, [isActive]);
  const clearAll = () => {
    if (blinkIntervalRef.current) {
      clearInterval(blinkIntervalRef.current);
      blinkIntervalRef.current = null;
    }
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = null;
    }
  };
  (0, import_react3.useEffect)(() => {
    if (!isActive || disableCursorBlink) {
      clearAll();
      setCursorVisible(true);
      return;
    }
    blinkIntervalRef.current = setInterval(() => {
      setCursorVisible((prev) => !prev);
    }, cursorInterval);
    return clearAll;
  }, [isActive, cursorInterval, disableCursorBlink]);
  const resetBlink = () => {
    setCursorVisible(true);
    clearAll();
    if (disableCursorBlink)
      return;
    typingTimeoutRef.current = setTimeout(() => {
      typingTimeoutRef.current = null;
      if (!isActiveRef.current)
        return;
      blinkIntervalRef.current = setInterval(() => {
        setCursorVisible((prev) => !prev);
      }, cursorInterval);
    }, typingPause);
  };
  return { cursorVisible, resetBlink };
};

// node_modules/react-ink-textarea/dist/hooks/useKeyboardInput.js
var useKeyboardInput = ({ isActive, value, cursor, keybindings, autoNewLineLimit, onSubmit, onFirstLineUp, onLastLineDown, onFirstCharacterLeft, onLastCharacterRight, onTab, setValue, setCursor, pushUndo, undo, redo, resetMutationTracking, resetBlink, lineWidth, visualRows }) => {
  use_paste_default((text) => {
    const normalized = text.replace(/\r\n/g, "\n").replace(/\r/g, "\n");
    if (!normalized)
      return;
    resetBlink();
    pushUndo("insert", value, cursor);
    const newValue = value.slice(0, cursor) + normalized + value.slice(cursor);
    setValue(newValue);
    setCursor(cursor + normalized.length, newValue);
    resetMutationTracking();
  }, { isActive });
  use_input_default((input, key) => {
    const isCtrlJ = key.ctrl && input === "j";
    const isCtrlEnter = key.return && key.ctrl || input === "\x1B[27;5;13~" || input.endsWith("[27;5;13~");
    const isShiftEnter = key.return && key.shift || input === "\x1B[27;2;13~" || input.endsWith("[27;2;13~");
    const isAltEnter = key.return && key.meta || input === "\x1B[27;3;13~" || input.endsWith("[27;3;13~");
    const newlineChord = isCtrlJ ? "Ctrl+J" : isCtrlEnter ? "Ctrl+Enter" : isShiftEnter ? "Shift+Enter" : isAltEnter ? "Alt+Enter" : null;
    if (newlineChord) {
      if (!keybindings[newlineChord])
        return;
      resetBlink();
      pushUndo("insert", value, cursor);
      const newValue = value.slice(0, cursor) + "\n" + value.slice(cursor);
      setValue(newValue);
      setCursor(cursor + 1, newValue);
      return;
    }
    if (key.return) {
      if (!keybindings.Enter)
        return;
      onSubmit(value);
      return;
    }
    if (key.upArrow) {
      if (!keybindings.Up)
        return;
      const { line, column } = getCursorLineAndColumn(value, cursor);
      if (lineWidth > 0) {
        const idx = visualRowForCursor(visualRows, line, column, lineWidth);
        if (idx <= 0) {
          if (onFirstLineUp)
            onFirstLineUp();
          return;
        }
        resetBlink();
        setCursor((c) => computeVisualUpCursor(value, c, lineWidth, visualRows));
      } else {
        if (line === 0) {
          if (onFirstLineUp)
            onFirstLineUp();
          return;
        }
        resetBlink();
        setCursor((c) => {
          const { line: currentLine, column: col } = getCursorLineAndColumn(value, c);
          if (currentLine === 0)
            return findLineStart(value, c);
          const prevLineEnd = findLineStart(value, c) - 1;
          const prevLineStart = findLineStart(value, prevLineEnd);
          const prevLineLength = prevLineEnd - prevLineStart;
          return prevLineStart + Math.min(col, prevLineLength);
        });
      }
      return;
    }
    if (key.downArrow) {
      if (!keybindings.Down)
        return;
      resetBlink();
      if (lineWidth > 0) {
        const newPos = computeVisualDownCursor(value, cursor, lineWidth, visualRows);
        if (newPos !== null) {
          setCursor(newPos);
        } else {
          const trailingEmpty = countTrailingEmptyLines(value);
          if (trailingEmpty >= autoNewLineLimit) {
            if (onLastLineDown) {
              onLastLineDown();
              return;
            }
            setCursor(value.length);
            return;
          }
          pushUndo("insert", value, cursor);
          const newValue = value + "\n";
          setValue(newValue);
          setCursor(newValue.length, newValue);
        }
      } else {
        const currentLineEnd = findLineEnd(value, cursor);
        const isOnLastLine = currentLineEnd >= value.length;
        if (isOnLastLine) {
          const trailingEmpty = countTrailingEmptyLines(value);
          if (trailingEmpty >= autoNewLineLimit) {
            if (onLastLineDown) {
              onLastLineDown();
              return;
            }
            setCursor(value.length);
            return;
          }
          pushUndo("insert", value, cursor);
          const newValue = value + "\n";
          setValue(newValue);
          setCursor(newValue.length, newValue);
        } else {
          setCursor((c) => {
            const { column } = getCursorLineAndColumn(value, c);
            const nextLineStart = currentLineEnd + 1;
            const nextLineEnd = findLineEnd(value, nextLineStart);
            const nextLineLength = nextLineEnd - nextLineStart;
            return nextLineStart + Math.min(column, nextLineLength);
          });
        }
      }
      return;
    }
    if (key.leftArrow) {
      if (!keybindings.Left)
        return;
      if (cursor === 0) {
        if (onFirstCharacterLeft)
          onFirstCharacterLeft();
        return;
      }
      resetBlink();
      setCursor((c) => prevGraphemeOffset(value, c));
      return;
    }
    if (key.rightArrow) {
      if (!keybindings.Right)
        return;
      if (cursor === value.length) {
        if (onLastCharacterRight)
          onLastCharacterRight();
        return;
      }
      resetBlink();
      setCursor((c) => nextGraphemeOffset(value, c));
      return;
    }
    if (key.meta && input === "b") {
      if (!keybindings["Alt+B"])
        return;
      resetBlink();
      setCursor((c) => findPrevWordBoundary(value, c));
      return;
    }
    if (key.meta && input === "f") {
      if (!keybindings["Alt+F"])
        return;
      resetBlink();
      setCursor((c) => findNextWordBoundary(value, c));
      return;
    }
    if (key.ctrl && input === "a") {
      if (!keybindings["Ctrl+A"])
        return;
      resetBlink();
      setCursor((c) => findLineStart(value, c));
      return;
    }
    if (key.ctrl && input === "e") {
      if (!keybindings["Ctrl+E"])
        return;
      resetBlink();
      setCursor((c) => findLineEnd(value, c));
      return;
    }
    if (key.ctrl && input === "w") {
      if (!keybindings["Ctrl+W"])
        return;
      resetBlink();
      pushUndo("delete", value, cursor);
      const boundary = findPrevWordBoundary(value, cursor);
      const newValue = value.slice(0, boundary) + value.slice(cursor);
      setValue(newValue);
      setCursor(boundary, newValue);
      resetMutationTracking();
      return;
    }
    const killToLineStart = () => {
      resetBlink();
      const lineStart = findLineStart(value, cursor);
      if (lineStart === cursor) {
        if (cursor === 0)
          return;
        pushUndo("delete", value, cursor);
        const target = cursor - 1;
        const newValue2 = value.slice(0, target) + value.slice(cursor);
        setValue(newValue2);
        setCursor(target, newValue2);
        resetMutationTracking();
        return;
      }
      pushUndo("delete", value, cursor);
      const newValue = value.slice(0, lineStart) + value.slice(cursor);
      setValue(newValue);
      setCursor(lineStart, newValue);
      resetMutationTracking();
    };
    if (key.ctrl && input === "u") {
      if (!keybindings["Ctrl+U"])
        return;
      killToLineStart();
      return;
    }
    if (key.ctrl && input === "k") {
      if (!keybindings["Ctrl+K"])
        return;
      resetBlink();
      pushUndo("delete", value, cursor);
      const lineEnd = findLineEnd(value, cursor);
      const killEnd = value[lineEnd] === "\n" ? lineEnd + 1 : lineEnd;
      const newValue = value.slice(0, cursor) + value.slice(killEnd);
      setValue(newValue);
      setCursor(cursor, newValue);
      resetMutationTracking();
      return;
    }
    if (key.backspace || key.delete) {
      if (key.super && key.backspace) {
        if (!keybindings["Ctrl+U"])
          return;
        killToLineStart();
        return;
      }
      if (key.meta) {
        if (!keybindings["Alt+Backspace"])
          return;
        resetBlink();
        pushUndo("delete", value, cursor);
        const boundary = findPrevWordBoundary(value, cursor);
        const newValue = value.slice(0, boundary) + value.slice(cursor);
        setValue(newValue);
        setCursor(boundary, newValue);
        resetMutationTracking();
        return;
      }
      const chord = key.backspace ? "Backspace" : "Delete";
      if (!keybindings[chord])
        return;
      if (cursor > 0) {
        resetBlink();
        pushUndo("delete", value, cursor);
        const target = prevGraphemeOffset(value, cursor);
        const newValue = value.slice(0, target) + value.slice(cursor);
        setValue(newValue);
        setCursor(target, newValue);
      }
      return;
    }
    if (key.ctrl && input === "z") {
      if (!keybindings["Ctrl+Z"])
        return;
      resetBlink();
      const entry = undo(value, cursor);
      if (entry) {
        setValue(entry.value);
        setCursor(entry.cursor);
      }
      resetMutationTracking();
      return;
    }
    if (key.ctrl && input === "y") {
      if (!keybindings["Ctrl+Y"])
        return;
      resetBlink();
      const entry = redo(value, cursor);
      if (entry) {
        setValue(entry.value);
        setCursor(entry.cursor);
      }
      resetMutationTracking();
      return;
    }
    if (key.tab) {
      if (onTab)
        onTab(!!key.shift);
      return;
    }
    if (key.ctrl || key.escape) {
      return;
    }
    if (input && input.length > 0) {
      resetBlink();
      pushUndo("insert", value, cursor);
      const newValue = value.slice(0, cursor) + input + value.slice(cursor);
      setValue(newValue);
      setCursor(cursor + input.length, newValue);
    }
  }, { isActive });
};

// node_modules/react-ink-textarea/dist/hooks/useViewport.js
var import_react4 = __toESM(require_react(), 1);
var useViewport = ({ rowCount, viewportLines, cursorRowIndex }) => {
  const [scrollOffset, setScrollOffset] = (0, import_react4.useState)(0);
  const cap = Number.isFinite(viewportLines) ? Math.max(1, viewportLines) : Number.POSITIVE_INFINITY;
  (0, import_react4.useEffect)(() => {
    if (!Number.isFinite(cap)) {
      if (scrollOffset !== 0)
        setScrollOffset(0);
      return;
    }
    const maxOffset = Math.max(0, rowCount - cap);
    let next = scrollOffset;
    if (cursorRowIndex >= 0 && cursorRowIndex < scrollOffset) {
      next = cursorRowIndex;
    } else if (cursorRowIndex >= scrollOffset + cap) {
      next = cursorRowIndex - cap + 1;
    }
    next = Math.min(maxOffset, Math.max(0, next));
    if (next !== scrollOffset)
      setScrollOffset(next);
  }, [cursorRowIndex, rowCount, cap, scrollOffset]);
  if (!Number.isFinite(cap)) {
    return { visibleRowStart: 0, visibleRowEnd: rowCount };
  }
  const start = Math.min(scrollOffset, Math.max(0, rowCount - cap));
  const end = Math.min(rowCount, start + cap);
  return { visibleRowStart: start, visibleRowEnd: end };
};

// node_modules/react-ink-textarea/dist/TextArea.js
var MAX_MEASURE_PASSES = 24;
var DEFAULT_TEXT_STYLE = {};
var DEFAULT_INVISIBLE_STYLE = { color: "gray", dim: true };
var mergeStyleProps = (base, override) => ({ ...base, ...override ?? {} });
var resolveStyles = (input) => {
  const byLabel = {};
  if (input) {
    for (const [k, v] of Object.entries(input)) {
      if (k === "text" || k === "invisibleCharacter" || !v)
        continue;
      byLabel[k] = { ...v };
    }
  }
  return {
    text: mergeStyleProps(DEFAULT_TEXT_STYLE, input?.text),
    invisibleCharacter: mergeStyleProps(DEFAULT_INVISIBLE_STYLE, input?.invisibleCharacter),
    byLabel
  };
};
var styleToTextProps = (s) => ({
  color: s.color,
  bold: s.bold,
  italic: s.italic,
  underline: s.underline,
  strikethrough: s.strikethrough,
  dimColor: s.dim,
  inverse: s.inverse,
  backgroundColor: s.bgColor
});
var __real_graphemeSegmenter;
var graphemeSegmenter = { segment: (s) => __isAscii(s) ? __asciiSegments(s) : (__real_graphemeSegmenter ??= new Intl.Segmenter("en", { granularity: "grapheme" })).segment(s) };
var isAsciiOnly = (s) => {
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    if (c >= 128 || c < 32)
      return false;
  }
  return true;
};
var renderRowBody = ({ chunk, chunkAbsStart, cursorPos, cursorVisible, isCursorAtLineEnd, inv, showAnyInvisible, invisibleProps, labelByChar, labelTextProps, tabWidth }) => {
  const nodes = [];
  let buf = "";
  let bufKey = null;
  let segIdx = 0;
  const propsForKey = (key) => {
    const sep = key.indexOf("|");
    const label = key.slice(0, sep);
    const mode = key.slice(sep + 1);
    if (mode === "I")
      return invisibleProps;
    return label && label !== "text" ? labelTextProps[label] : void 0;
  };
  const flush = () => {
    if (buf.length === 0)
      return;
    const props = propsForKey(bufKey);
    nodes.push((0, import_jsx_runtime.jsx)(Text, { ...props, children: buf }, `s${segIdx++}`));
    buf = "";
    bufKey = null;
  };
  const steps = [];
  if (isAsciiOnly(chunk)) {
    for (let i = 0; i < chunk.length; i++) {
      steps.push({ unit: chunk[i], codeUnitOffset: i });
    }
  } else {
    for (const seg of graphemeSegmenter.segment(chunk)) {
      steps.push({ unit: seg.segment, codeUnitOffset: seg.index });
    }
  }
  for (const step of steps) {
    const g = step.unit;
    const i = step.codeUnitOffset;
    let isInv;
    let display;
    if (g === "	") {
      if (showAnyInvisible && inv.tab) {
        display = "\u2192" + " ".repeat(Math.max(0, tabWidth - 1));
        isInv = true;
      } else {
        display = " ".repeat(Math.max(1, tabWidth));
        isInv = false;
      }
    } else {
      isInv = showAnyInvisible && g === " " && inv.space;
      display = isInv ? "\xB7" : g;
    }
    const charLabel = isInv ? "" : labelByChar[chunkAbsStart + i] ?? "text";
    const isCur = i === cursorPos;
    const cellStr = isCur ? cursorVisible ? g === "	" ? `\x1B[7m${display.charAt(0)}\x1B[27m${display.slice(1)}` : `\x1B[7m${display}\x1B[27m` : display === " " && isCursorAtLineEnd ? " " : display : display;
    const key = `${charLabel}|${isInv ? "I" : "T"}`;
    if (key !== bufKey)
      flush();
    bufKey = key;
    buf += cellStr;
  }
  if (cursorPos === chunk.length) {
    const cursorStr = cursorVisible ? "\x1B[7m \x1B[27m" : " ";
    const key = "text|T";
    if (key !== bufKey)
      flush();
    bufKey = key;
    buf += cursorStr;
  }
  flush();
  return nodes;
};
var TextArea = ({ ref, focus: isActive, onSubmit, placeholder, linePrefix, lineSuffix, cursorInterval = DEFAULT_CURSOR_INTERVAL, typingPause = DEFAULT_TYPING_PAUSE, maxUndo = DEFAULT_MAX_UNDO, undoGroupDelay = DEFAULT_UNDO_GROUP_DELAY, autoNewLineLimit = DEFAULT_AUTO_NEW_LINE_LIMIT, highlightActiveLine = false, activeLineColor = void 0, disableArrowNavigation = false, disableCursorBlink = false, value: controlledValue, cursorPosition: controlledPosition, onChange, onCursorChange, onFirstLineUp, onLastLineDown, onFirstCharacterLeft, onLastCharacterRight, onTab, initialLineCount = DEFAULT_INITIAL_LINE_COUNT, viewportLines, tabWidth = DEFAULT_TAB_WIDTH, onDimensions, showInvisibles = false, styles, labels, keybindings }) => {
  const resolvedKeybindings = (0, import_react5.useMemo)(() => {
    const merged = {
      ...DEFAULT_KEYBINDINGS,
      ...keybindings ?? {}
    };
    if (disableArrowNavigation === true) {
      for (const k of NAV_KEYBINDINGS)
        merged[k] = false;
    }
    return merged;
  }, [keybindings, disableArrowNavigation]);
  const resolvedStyles = (0, import_react5.useMemo)(() => resolveStyles(styles), [styles]);
  const textProps = (0, import_react5.useMemo)(() => styleToTextProps(resolvedStyles.text), [resolvedStyles.text]);
  const invisibleProps = (0, import_react5.useMemo)(() => styleToTextProps(resolvedStyles.invisibleCharacter), [resolvedStyles.invisibleCharacter]);
  const labelTextProps = (0, import_react5.useMemo)(() => {
    const out = {};
    for (const [k, v] of Object.entries(resolvedStyles.byLabel)) {
      out[k] = styleToTextProps(v);
    }
    return out;
  }, [resolvedStyles.byLabel]);
  const inv = typeof showInvisibles === "boolean" ? {
    space: showInvisibles,
    tab: showInvisibles,
    newline: showInvisibles
  } : {
    space: !!showInvisibles.space,
    tab: !!showInvisibles.tab,
    newline: !!showInvisibles.newline
  };
  const showAnyInvisible = inv.space || inv.tab || inv.newline;
  const dispatchCursorRef = (0, import_react5.useRef)(null);
  const { value, cursor, setValue, setCursor } = useCursorState({
    controlledValue,
    controlledPosition,
    onChange,
    onCursorAttempt: (newCursor, valueForCalc) => {
      dispatchCursorRef.current?.(newCursor, valueForCalc);
    }
  });
  (0, import_react5.useImperativeHandle)(ref, () => ({
    insert: (text) => {
      if (!text)
        return;
      const newValue = value.slice(0, cursor) + text + value.slice(cursor);
      setValue(newValue);
      setCursor(cursor + text.length, newValue);
    }
  }), [value, cursor, setValue, setCursor]);
  const lines = (0, import_react5.useMemo)(() => value.split("\n"), [value]);
  const placeholderLines = (0, import_react5.useMemo)(() => placeholder ? placeholder.split("\n") : [], [placeholder]);
  const placeholderLineStartOffsets = (0, import_react5.useMemo)(() => {
    const offsets = new Array(placeholderLines.length);
    let offset = 0;
    for (let i = 0; i < placeholderLines.length; i++) {
      offsets[i] = offset;
      offset += placeholderLines[i].length + 1;
    }
    return offsets;
  }, [placeholderLines]);
  const contentRef = (0, import_react5.useRef)(null);
  const { width: measuredWidth } = use_box_metrics_default(contentRef);
  const [lineWidth, setLineWidth] = (0, import_react5.useState)(0);
  (0, import_react5.useEffect)(() => {
    if (measuredWidth > 0) {
      setLineWidth((prev) => prev === measuredWidth ? prev : measuredWidth);
    }
  }, [measuredWidth]);
  (0, import_react5.useEffect)(() => {
    if (measuredWidth > 0) {
      onDimensions?.(measuredWidth);
    }
  }, [measuredWidth, onDimensions]);
  const measurePerLine = linePrefix != null || lineSuffix != null;
  const chunkKey = (lineIdx, chunkIdx) => `${lineIdx}:${chunkIdx}`;
  const chunkRefs = (0, import_react5.useRef)(/* @__PURE__ */ new Map());
  const getChunkRef = (lineIdx, chunkIdx) => {
    const key = chunkKey(lineIdx, chunkIdx);
    let r = chunkRefs.current.get(key);
    if (!r) {
      r = { current: null };
      chunkRefs.current.set(key, r);
    }
    return r;
  };
  const [chunkWidths, setChunkWidths] = (0, import_react5.useState)({});
  const [baseLineWidth, setBaseLineWidth] = (0, import_react5.useState)(0);
  const recentLayoutsRef = (0, import_react5.useRef)([]);
  const measureHardCapRef = (0, import_react5.useRef)(0);
  const getChunkWidth = (lineIdx, chunkIdx) => {
    if (!measurePerLine)
      return lineWidth;
    const w = chunkWidths[chunkKey(lineIdx, chunkIdx)];
    if (w != null && w > 0)
      return w;
    return baseLineWidth > 0 ? baseLineWidth : lineWidth;
  };
  (0, import_react5.useEffect)(() => {
    if (!measurePerLine) {
      if (baseLineWidth !== 0)
        setBaseLineWidth(0);
      setChunkWidths((prev) => Object.keys(prev).length ? {} : prev);
      return;
    }
    const next = {};
    let base = 0;
    for (const [key, ref2] of chunkRefs.current) {
      const node = ref2.current;
      if (!node)
        continue;
      const { width } = measure_element_default(node);
      if (width > 0) {
        next[key] = width;
        if (width > base)
          base = width;
      }
    }
    const baseChanged = base !== baseLineWidth;
    const nextKeys = Object.keys(next);
    const prevKeys = Object.keys(chunkWidths);
    const widthsChanged = prevKeys.length !== nextKeys.length || !nextKeys.every((k) => chunkWidths[k] === next[k]);
    if (!baseChanged && !widthsChanged) {
      recentLayoutsRef.current = [];
      measureHardCapRef.current = 0;
      return;
    }
    const sig = base + "|" + nextKeys.sort().map((k) => k + ":" + next[k]).join(",");
    if (recentLayoutsRef.current.includes(sig) || measureHardCapRef.current >= MAX_MEASURE_PASSES) {
      return;
    }
    recentLayoutsRef.current.push(sig);
    if (recentLayoutsRef.current.length > 8)
      recentLayoutsRef.current.shift();
    measureHardCapRef.current += 1;
    if (baseChanged)
      setBaseLineWidth(base);
    if (widthsChanged)
      setChunkWidths(next);
  });
  const { pushUndo, undo, redo, resetMutationTracking } = useUndo({
    maxUndo,
    undoGroupDelay
  });
  const { cursorVisible, resetBlink } = useCursorBlink({
    isActive,
    cursorInterval,
    typingPause,
    disableCursorBlink
  });
  const { line: cursorLine, column: cursorColumn } = getCursorLineAndColumn(value, cursor);
  const visualRows = (0, import_react5.useMemo)(
    () => buildVisualRows(lines, getChunkWidth, isActive ? cursorLine : -1, isActive ? cursorColumn : 0, initialLineCount, tabWidth),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      lines,
      lineWidth,
      chunkWidths,
      baseLineWidth,
      measurePerLine,
      isActive,
      cursorLine,
      cursorColumn,
      initialLineCount,
      tabWidth
    ]
  );
  useKeyboardInput({
    isActive,
    value,
    cursor,
    keybindings: resolvedKeybindings,
    autoNewLineLimit,
    onSubmit,
    onFirstLineUp,
    onLastLineDown,
    onFirstCharacterLeft,
    onLastCharacterRight,
    onTab,
    setValue,
    setCursor,
    pushUndo,
    undo,
    redo,
    resetMutationTracking,
    resetBlink,
    lineWidth: getChunkWidth(cursorLine, 0),
    visualRows
  });
  const totalLines = Math.max(lines.length, initialLineCount);
  const hasContent = value.length > 0;
  const labelByChar = (0, import_react5.useMemo)(() => computeLabels(value, labels ?? []), [value, labels]);
  const segments = (0, import_react5.useMemo)(() => computeSegments(labelByChar), [labelByChar]);
  const placeholderLabelByChar = (0, import_react5.useMemo)(() => computeLabels(placeholder ?? "", labels ?? []), [placeholder, labels]);
  const renderPlaceholderLine = (lineText, absStart, keyPrefix) => {
    if (lineText.length === 0) {
      return [
        (0, import_jsx_runtime.jsx)(Text, { ...textProps, dimColor: true, children: " " }, `${keyPrefix}-empty`)
      ];
    }
    const nodes = [];
    let buf = "";
    let bufLabel = null;
    let segCounter = 0;
    const flush = () => {
      if (buf.length > 0) {
        const lp = bufLabel !== null && bufLabel !== "text" ? labelTextProps[bufLabel] : void 0;
        nodes.push((0, import_jsx_runtime.jsx)(Text, { ...textProps, ...lp, dimColor: true, children: buf }, `${keyPrefix}-${segCounter++}`));
        buf = "";
        bufLabel = null;
      }
    };
    for (let i = 0; i < lineText.length; i++) {
      const charLabel = placeholderLabelByChar[absStart + i] ?? "text";
      if (bufLabel !== null && bufLabel !== charLabel)
        flush();
      buf += lineText[i];
      bufLabel = charLabel;
    }
    flush();
    return nodes;
  };
  const lastDispatchRef = (0, import_react5.useRef)(null);
  const prevCursorRef = (0, import_react5.useRef)(cursor);
  const dispatchCursor = (targetCursor, valueForCalc) => {
    if (!onCursorChange)
      return;
    const v = valueForCalc ?? value;
    const { line, column } = getCursorLineAndColumn(v, targetCursor);
    const type = targetCursor === 0 ? "text" : getLabelAt(labelByChar, targetCursor - 1);
    const idx = targetCursor === 0 ? 0 : findSegmentIndex(segments, targetCursor - 1);
    const last = lastDispatchRef.current;
    if (last !== null && last.line === line && last.col === column && last.type === type && last.idx === idx) {
      return;
    }
    lastDispatchRef.current = { line, col: column, type, idx };
    onCursorChange([line, column], type, idx);
  };
  dispatchCursorRef.current = dispatchCursor;
  (0, import_react5.useEffect)(() => {
    if (prevCursorRef.current !== cursor) {
      dispatchCursorRef.current?.(cursor);
    }
    prevCursorRef.current = cursor;
  }, [cursor]);
  const renderLine = (content, key, lineNumber, totalLinesArg, isVirtualLine, ref2, isContinuationLine, continuationIndex, isActiveLine, isLastChunkOfLine) => {
    const decorationProps = {
      lineNumber,
      totalLines: totalLinesArg,
      isActiveLine,
      isVirtualLine,
      isContinuationLine,
      continuationIndex,
      isLastChunkOfLine
    };
    const prefix = typeof linePrefix === "function" ? linePrefix(decorationProps) : linePrefix;
    const suffix = typeof lineSuffix === "function" ? lineSuffix(decorationProps) : lineSuffix;
    const hasPrefix = !!prefix;
    const hasSuffix = !!suffix;
    const isHighlighted = highlightActiveLine && isActiveLine;
    const contentBoxRef = measurePerLine && !isVirtualLine ? getChunkRef(lineNumber, continuationIndex) : ref2;
    if (!hasPrefix && !hasSuffix) {
      return (0, import_jsx_runtime.jsx)(Box_default, { width: "100%", backgroundColor: isHighlighted ? activeLineColor : void 0, children: (0, import_jsx_runtime.jsx)(Box_default, { ref: contentBoxRef, flexGrow: 1, children: content }) }, key);
    }
    return (0, import_jsx_runtime.jsxs)(Box_default, { width: "100%", flexDirection: "row", backgroundColor: isHighlighted ? activeLineColor : void 0, children: [hasPrefix ? (0, import_jsx_runtime.jsx)(Box_default, { flexShrink: 0, children: prefix }) : null, (0, import_jsx_runtime.jsx)(Box_default, { ref: contentBoxRef, flexGrow: 1, children: content }), hasSuffix ? (0, import_jsx_runtime.jsx)(Box_default, { flexShrink: 0, children: suffix }) : null] }, key);
  };
  const cursorRowIndex = isActive ? visualRowForCursor(visualRows, cursorLine, cursorColumn, getChunkWidth(cursorLine, 0)) : -1;
  const { stdout } = use_stdout_default();
  const [terminalRows, setTerminalRows] = (0, import_react5.useState)(stdout?.rows ?? 0);
  (0, import_react5.useEffect)(() => {
    if (!stdout)
      return;
    const onResize = () => setTerminalRows(stdout.rows);
    stdout.on("resize", onResize);
    return () => {
      stdout.off("resize", onResize);
    };
  }, [stdout]);
  const resolvedViewportLines = viewportLines ?? (terminalRows > 0 ? Math.max(1, Math.floor(terminalRows * 0.5)) : Number.POSITIVE_INFINITY);
  const { visibleRowStart, visibleRowEnd } = useViewport({
    rowCount: Math.max(visualRows.length, initialLineCount),
    viewportLines: resolvedViewportLines,
    cursorRowIndex
  });
  if (value.length === 0 && !isActive && placeholderLines.length > 0) {
    const visibleCount = Math.max(0, visibleRowEnd - visibleRowStart);
    return (0, import_jsx_runtime.jsx)(Box_default, { flexDirection: "column", width: "100%", children: Array.from({ length: visibleCount }, (_, k) => {
      const i = visibleRowStart + k;
      return renderLine((0, import_jsx_runtime.jsx)(Text, { children: renderPlaceholderLine(placeholderLines[i] ?? " ", placeholderLineStartOffsets[i] ?? 0, `ph-${i}`) }), i, i, initialLineCount, i > 0, k === 0 ? contentRef : void 0, false, 0, false, true);
    }) });
  }
  if (value.length === 0 && isActive) {
    const visibleCount = Math.max(0, visibleRowEnd - visibleRowStart);
    return (0, import_jsx_runtime.jsx)(Box_default, { flexDirection: "column", width: "100%", children: Array.from({ length: visibleCount }, (_, k) => {
      const i = visibleRowStart + k;
      const phLine = placeholderLines[i];
      const isCursorRow = i === cursorLine && cursorVisible;
      let content;
      if (phLine && phLine.length > 0) {
        const firstChar = phLine[0];
        const restOffset = (placeholderLineStartOffsets[i] ?? 0) + 1;
        const rest = phLine.slice(1);
        content = (0, import_jsx_runtime.jsxs)(Text, { ...textProps, children: [isCursorRow ? (0, import_jsx_runtime.jsx)(Text, { children: `\x1B[7m${firstChar}\x1B[27m` }, "cur") : renderPlaceholderLine(firstChar, placeholderLineStartOffsets[i] ?? 0, `ph-${i}-h`), rest.length > 0 ? renderPlaceholderLine(rest, restOffset, `ph-${i}-r`) : null] });
      } else {
        content = (0, import_jsx_runtime.jsx)(Text, { ...textProps, children: isCursorRow ? "\x1B[7m \x1B[27m" : " " });
      }
      return renderLine(content, i, i, initialLineCount, i > 0, k === 0 ? contentRef : void 0, false, 0, isActive && i === cursorLine, true);
    }) });
  }
  const renderedLines = [];
  const cursorLineStartAbs = cursor - cursorColumn;
  let cursorChunkIdx = 0;
  let cursorPosInChunk = cursorColumn;
  if (isActive) {
    for (const r of visualRows) {
      if (r.isVirtualLine || r.lineIdx !== cursorLine)
        continue;
      const chunkStartCol = r.absStart - cursorLineStartAbs;
      if (chunkStartCol <= cursorColumn) {
        cursorChunkIdx = r.chunkIdx;
        cursorPosInChunk = cursorColumn - chunkStartCol;
      } else {
        break;
      }
    }
  }
  for (let i = visibleRowStart; i < visibleRowEnd; i++) {
    const row = visualRows[i];
    const lineIdx = row.lineIdx;
    const c = row.chunkIdx;
    const isVirtualLine = row.isVirtualLine;
    const lineText = isVirtualLine ? "" : lines[lineIdx] ?? "";
    const isCursorLine = isActive && !isVirtualLine && lineIdx === cursorLine;
    const isContinuation = c > 0;
    const isActiveRow = isCursorLine && c === cursorChunkIdx;
    const hasTrailingNewline = !isVirtualLine && lineIdx < lines.length - 1;
    const showNewlineGlyph = inv.newline && row.isLastChunkOfLine && hasTrailingNewline;
    const cursorPos = isActiveRow ? cursorPosInChunk : -1;
    const isCursorAtLineEnd = cursorColumn >= lineText.length;
    const chunkAbsStart = row.absStart;
    const showPlaceholder = !isContinuation && !!placeholderLines[lineIdx] && !hasContent;
    if (isVirtualLine) {
      renderedLines.push(renderLine((0, import_jsx_runtime.jsx)(Text, { children: showPlaceholder ? renderPlaceholderLine(placeholderLines[lineIdx], placeholderLineStartOffsets[lineIdx] ?? 0, `ph-pad-${lineIdx}`) : " " }), `pad-${lineIdx}`, lineIdx, totalLines, true, void 0, false, 0, false, false));
      continue;
    }
    const chunk = row.text;
    const bodyNodes = renderRowBody({
      chunk,
      chunkAbsStart,
      cursorPos,
      cursorVisible,
      isCursorAtLineEnd,
      inv,
      showAnyInvisible,
      invisibleProps,
      labelByChar,
      labelTextProps,
      tabWidth
    });
    if (bodyNodes.length === 0 && !showNewlineGlyph && !showPlaceholder) {
      bodyNodes.push((0, import_jsx_runtime.jsx)(Text, { children: " " }, "b"));
    }
    renderedLines.push(renderLine((0, import_jsx_runtime.jsxs)(Text, { ...textProps, wrap: measurePerLine ? "truncate" : "wrap", children: [bodyNodes, showNewlineGlyph ? (0, import_jsx_runtime.jsx)(Text, { ...invisibleProps, children: "\u21B5" }, "nl") : null, showPlaceholder ? renderPlaceholderLine(placeholderLines[lineIdx], placeholderLineStartOffsets[lineIdx] ?? 0, `ph-${lineIdx}`) : null] }), `${lineIdx}-${c}`, lineIdx, totalLines, false, i === visibleRowStart ? contentRef : void 0, isContinuation, c, isActiveRow, row.isLastChunkOfLine));
  }
  return (0, import_jsx_runtime.jsx)(Box_default, { flexDirection: "column", width: "100%", children: renderedLines });
};

// src/tui/standin.ts
function standInUnit(code) {
  if (code === 9 || code === 10) return String.fromCharCode(code);
  if (code < 32) return String.fromCharCode(9216 + code);
  if (code === 127) return "\u2421";
  if (code >= 128 && code <= 159) return "\uFFFD";
  if (isShownInvisible(code)) return "\uFFFD";
  return String.fromCharCode(code);
}
function standInText(text) {
  let out = "";
  for (let i = 0; i < text.length; i++) {
    const cp = text.codePointAt(i);
    const flag = keptFlagAt(text, i);
    if (flag > 0) {
      out += text.slice(i, i + flag);
      i += flag - 1;
      continue;
    }
    if (cp > 65535 && isShownInvisible(cp)) {
      out += "\uFFFD\uFFFD";
      i += 1;
      continue;
    }
    out += standInUnit(text.charCodeAt(i));
  }
  return out;
}
function remapEdit(real, before, after, shownCursor) {
  let p = 0;
  const n = Math.min(before.length, after.length);
  while (p < n && before[p] === after[p]) p++;
  let s = 0;
  while (s < n - p && before[before.length - 1 - s] === after[after.length - 1 - s]) s++;
  const typed = after.slice(p, after.length - s);
  const realCursor = Math.max(0, Math.min(p, real.length));
  return real.slice(0, realCursor) + typed + real.slice(real.length - s);
}

// src/tui/inline-autosave.ts
var import_react6 = __toESM(require_react(), 1);
var AUTOSAVE_MS = 1500;
var AUTOSAVE_MAX_MS = 5e3;
function useInlineAutosave(text, store) {
  const storeRef = (0, import_react6.useRef)(store);
  storeRef.current = store;
  const ref = (0, import_react6.useRef)(null);
  if (!ref.current) ref.current = { stored: text.current, seen: text.current, live: true, last: void 0, max: void 0 };
  const s = ref.current;
  const flush = () => {
    clearTimeout(s.last);
    clearTimeout(s.max);
    s.last = s.max = void 0;
    const now = text.current;
    if (s.live && now !== s.stored) {
      s.stored = now;
      storeRef.current(now);
    }
  };
  const changed = () => {
    if (!s.live || text.current === s.seen) return;
    s.seen = text.current;
    clearTimeout(s.last);
    s.last = setTimeout(flush, AUTOSAVE_MS);
    if (!s.max) s.max = setTimeout(flush, AUTOSAVE_MAX_MS);
  };
  const close = () => {
    flush();
    s.live = false;
  };
  (0, import_react6.useLayoutEffect)(() => close, []);
  return { changed, close };
}

// src/tui/InlineEditor.tsx
var import_jsx_runtime2 = __toESM(require_jsx_runtime(), 1);
var { Box, Text: Text2, useInput } = ink;
var previewColWidth = (w) => Math.min(Math.floor(w * 0.6) - 1, 100);
var isMarkdownNote = (n) => n.systemTags.includes("markdown");
var clockTime = (at) => {
  const d = new Date(at);
  return String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
};
var headingLevel = (line) => /^(#{1,6})[ \t]/.exec(line)?.[1].length ?? 0;
function endPosition(text) {
  const lines = text.split("\n");
  const last = lines.length - 1;
  return [last, lines[last].length];
}
function positionAt(text, at) {
  return endPosition(text.slice(0, at));
}
function offsetAt(text, [line, col]) {
  const lines = text.split("\n");
  const l = Math.max(0, Math.min(line, lines.length - 1));
  let at = 0;
  for (let i = 0; i < l; i++) at += lines[i].length + 1;
  return at + Math.max(0, Math.min(col, lines[l].length));
}
function caretEdit(prev, caret, next) {
  const grow = next.length - prev.length;
  if (grow > 0 && next.startsWith(prev.slice(0, caret)) && next.endsWith(prev.slice(caret))) {
    return { before: 0, after: 0, text: next.slice(caret, caret + grow), caret: caret + grow };
  }
  const cut = -grow;
  if (cut > 0 && caret >= cut && next === prev.slice(0, caret - cut) + prev.slice(caret)) {
    return { before: cut, after: 0, text: "", caret: caret - cut };
  }
  if (cut > 0 && next === prev.slice(0, caret) + prev.slice(caret + cut)) {
    return { before: 0, after: cut, text: "", caret };
  }
  return null;
}
function KeyHook({ active, onKey }) {
  useInput(onKey, { isActive: active });
  return null;
}
var FOOTER_HINT = "Autosaves \xB7 Esc close \xB7 Ctrl+S save now";
var savedHint = (at) => "Autosaved at " + clockTime(at) + " \xB7 Esc close \xB7 Ctrl+S save";
var HEADING_LABELS = [{ pattern: /^#{1,6}[ \t].*$/gm, label: (m) => "heading" + Math.min(headingLevel(m[0]), 3) }];
var HEADING_STYLES = headingTheme;
function InlineEditor({ note, width, height, base, onClose, onSave }) {
  const colWidth = previewColWidth(width);
  const rows = Math.max(1, height - 2);
  const [savedAt, setSavedAt] = (0, import_react7.useState)(null);
  const footer = savedAt === null ? FOOTER_HINT : savedHint(savedAt);
  const footerRows = Math.max(1, Math.ceil(footer.length / Math.max(1, colWidth)));
  const [cursorPosition, setCursorPosition] = (0, import_react7.useState)(() => endPosition(base));
  const ref = (0, import_react7.useRef)(null);
  const realRef = (0, import_react7.useRef)(base);
  const autosave = useInlineAutosave(realRef, (text) => {
    onSave(text);
    setSavedAt(Date.now());
  });
  const shownRef = (0, import_react7.useRef)(standInText(base));
  const [value, setValueState] = (0, import_react7.useState)(shownRef.current);
  const caretRef = (0, import_react7.useRef)(shownRef.current.length);
  const reportedRef = (0, import_react7.useRef)(null);
  const reportModeRef = (0, import_react7.useRef)(null);
  const moveRef = (0, import_react7.useRef)(null);
  const widthRef = (0, import_react7.useRef)(0);
  const renderedCaret = offsetAt(value, cursorPosition);
  const stale = () => shownRef.current !== value || caretRef.current !== renderedCaret;
  const show = (nextReal, caret) => {
    realRef.current = nextReal;
    autosave.changed();
    shownRef.current = standInText(nextReal);
    caretRef.current = Math.max(0, Math.min(caret, shownRef.current.length));
    setValueState(shownRef.current);
    setCursorPosition(positionAt(shownRef.current, caretRef.current));
  };
  const setValue = (next) => {
    if (next === value) return;
    if (moveRef.current) return;
    const edit = caretEdit(value, renderedCaret, next);
    if (!edit) {
      const fresh2 = !stale();
      realRef.current = remapEdit(realRef.current, shownRef.current, next, next.length);
      autosave.changed();
      shownRef.current = standInText(realRef.current);
      setValueState(shownRef.current);
      reportModeRef.current = fresh2 ? "absolute" : "skip";
      return;
    }
    const fresh = !stale();
    const shown = shownRef.current;
    const at = caretRef.current;
    const from = Math.max(0, at - edit.before);
    const after = shown.slice(0, from) + edit.text + shown.slice(Math.min(shown.length, at + edit.after));
    show(remapEdit(realRef.current, shown, after, from + edit.text.length), from + edit.text.length);
    if (fresh) reportModeRef.current = "absolute";
    else reportModeRef.current = String(positionAt(next, edit.caret)) !== reportedRef.current ? "skip" : null;
  };
  const setCursor = (position) => {
    reportedRef.current = String(position);
    const mode = reportModeRef.current;
    reportModeRef.current = null;
    if (moveRef.current === "stale") return;
    if (moveRef.current === "fresh") {
      caretRef.current = offsetAt(shownRef.current, position);
      setCursorPosition(position);
      return;
    }
    if (mode === "skip") return;
    if (mode === "absolute" || !stale()) {
      caretRef.current = offsetAt(shownRef.current, position);
      setCursorPosition(position);
      return;
    }
    const moved = caretRef.current + offsetAt(value, position) - renderedCaret;
    caretRef.current = Math.max(0, Math.min(moved, shownRef.current.length));
    setCursorPosition(positionAt(shownRef.current, caretRef.current));
  };
  const beforeTextArea = (input, key) => {
    moveRef.current = null;
    const fresh = !stale();
    const move = caretMove(shownRef.current, caretRef.current, input, key, widthRef.current);
    if (!move) return;
    moveRef.current = key.delete ? "stale" : fresh ? "fresh" : "stale";
    if (move.value !== shownRef.current) {
      show(remapEdit(realRef.current, shownRef.current, move.value, move.caret), move.caret);
      return;
    }
    if (move.caret === caretRef.current) return;
    caretRef.current = move.caret;
    setCursorPosition(positionAt(shownRef.current, move.caret));
  };
  const afterTextArea = () => {
    moveRef.current = null;
  };
  useInput((input, key) => {
    if (key.ctrl && input === "s" || key.escape) {
      autosave.close();
      onClose();
    }
  });
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(Box, { flexDirection: "row", children: [
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(Divider, { height: rows }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(Box, { flexDirection: "column", width: colWidth, height: rows, children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(KeyHook, { active: true, onKey: beforeTextArea }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
        TextArea,
        {
          ref,
          focus: true,
          viewportLines: Math.max(1, rows - footerRows),
          onSubmit: () => ref.current?.insert("\n"),
          labels: note !== null && isMarkdownNote(note) ? HEADING_LABELS : void 0,
          styles: HEADING_STYLES,
          value,
          cursorPosition,
          onChange: setValue,
          onCursorChange: setCursor,
          onDimensions: (w) => {
            widthRef.current = w;
          }
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(KeyHook, { active: true, onKey: afterTextArea }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(Text2, { children: footer })
    ] })
  ] });
}
var InlineEditor_default = InlineEditor;
export {
  InlineEditor,
  InlineEditor_default as default
};
