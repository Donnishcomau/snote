import { ink } from './ink-host'; // #819: Ink's parts from App (src/tui/ink-host.ts), so this chunk imports no Ink
import React, { useState } from 'react';
import { keymap, KeymapEntry } from '../core/keymap';
import { SECTIONS } from '../core/help-sections';
import { editorFinishHint } from '../core/editor-select';
import { layoutHelp } from '../core/help-layout';
import { cutLine, helpListLines, helpListWindow } from '../core/help-list';
import { maxFitColumns } from '../core/help-fit';
import { activeKeptFolders, keptFolderLines } from '../core/kept-folders';
import { sanitizeForTerminal } from '../core/sanitize';
import { theme } from './theme'; import { withVersion as shownTitle } from '../core/shown-version';
const { Box, Text, useInput, useIsScreenReaderEnabled } = ink;

interface HelpProps {
  width: number;
  height: number;
  entries?: KeymapEntry[];
  editor?: string;
  keptFolders?: string[];
}

/**
 * Split entries into consecutive chunks of `rows` each,
 * returning an array of arrays (new arrays, never mutates `entries`).
 */
export function helpColumns(entries: KeymapEntry[], rows: number): KeymapEntry[][] {
  const n = Math.max(1, rows);
  if (entries.length === 0) return [];
  const result: KeymapEntry[][] = [];
  for (let i = 0; i < entries.length; i += n) {
    result.push(entries.slice(i, i + n));
  }
  return result;
}

/**
 * Render a single section: header + keymap rows chunked into columns.
 * `rowWidth` is the max character width available per line (used for truncation).
 * `maxRows` limits how many entry rows to render.
 */
function Section({
  name,
  entries,
  rowWidth,
  colCount,
}: {
  name: string;
  entries: KeymapEntry[];
  rowWidth: number;
  colCount: number;
}): React.JSX.Element {
  // Every section uses the same number of sub-columns
  const subCols = helpColumns(entries, Math.ceil(entries.length / colCount));
  const subColWidth = Math.floor(rowWidth / colCount);

  return (
    <Box flexDirection="column">
      <Box paddingX={1}>
        <Text bold>{name}</Text>
      </Box>
      <Box flexDirection="row">
        {subCols.map((colEntries, ci) => (
          <Box key={ci} flexDirection="column" width={subColWidth}>
            {colEntries.map((entry) => (
              <Box key={entry.action} flexDirection="row">
                {(() => {
                  const full = entry.key.padEnd(8) + '  ' + entry.description;
                  const sliced = cutLine(full, full.length === subColWidth - 1 ? subColWidth - 2 : subColWidth - 1);
                  const keyLen = Math.min(8, sliced.length);
                  const keyPart = sliced.slice(0, keyLen);
                  const restPart = sliced.slice(keyLen);
                  return (
                    <>
                      <Text {...theme.accent}>{keyPart}</Text>
                      <Text>{restPart}</Text>
                    </>
                  );
                })()}
              </Box>
            ))}
          </Box>
        ))}
      </Box>
    </Box>
  );
}

/**
 * Help overlay - displays all keymap entries in one or more columns
 * so that every key fits on the screen.
 */
export function Help({ width, height, entries, editor, keptFolders }: HelpProps): React.JSX.Element {
  const [scroll, setScroll] = useState(0);
  const kept = React.useMemo(() => (entries === undefined ? (keptFolders ?? activeKeptFolders()) : []), [entries, keptFolders]);
  const screenReader = useIsScreenReaderEnabled();
  const withVersion = (t: string): string => shownTitle(t) + (screenReader ? '  screen-reader mode' : '');
  // Pick the first layout that fits: wide (100+ wide, 30+ high), sectioned
  // (50-99 wide, 30+ high, columns wide enough only,), two-column narrow
  // (80+ wide, 24+ high), else a one-column list that scrolls with j/k.
  const contentRows = Math.max(1, height - 4);
  const displayEntries = entries ?? keymap;
  const columns = helpColumns(displayEntries, contentRows);
  const colWidth = Math.floor((width - 6) / Math.max(1, columns.length));

  // Default path: group by SECTIONS, lay out in columns
  const sectionEntries: KeymapEntry[][] = SECTIONS.map((section) =>
    keymap.filter((e) => section.actions.includes(e.action)),
  );

  const twoCols = width >= 100;
  const leftSections = twoCols ? sectionEntries.slice(0, 3) : sectionEntries;
  const rightSections = twoCols ? sectionEntries.slice(3) : [];
  const sectionCount = twoCols ? 3 : SECTIONS.length;

  // Inner width is width - 6 (border 2, paddingX 2 each side). The footer
  // lines may wrap, so count their rows; then use the fewest sub-columns
  // (same for every section) whose rows fit below the title and names.
  const innerWidth = Math.max(1, width - 6);
  const editorHint = editorFinishHint(editor ?? 'nvim');
  const footerRows = [
    'Found a bug? Run snote --report to save a report bundle.',
    'Editing: ' + editorHint,
  ].reduce((n, l) => n + Math.ceil(l.length / innerWidth), 0);
  const availableContent = Math.max(1, height - 3 - footerRows - sectionCount);
  const rowsAt = (n: number): number =>
    (twoCols ? [sectionEntries.slice(0, 3), sectionEntries.slice(3)] : [sectionEntries]).reduce(
      (m, group) => Math.max(m, group.reduce((sum, s) => sum + Math.ceil(s.length / n), 0)),
      0,
    );
  let sectionCols = 1;
  while (sectionCols < 4 && rowsAt(sectionCols) > availableContent) sectionCols++;
  const sectionRowWidth = twoCols ? width - 4 : innerWidth;

  // The list decision: at 50-99 wide, sectioned only while its
  // column count fits the width rule; otherwise the scrolling list.
  const sectioned =
    (width >= 100 && height >= 30) ||
    (width >= 80 && height >= 24) ||
    (width >= 50 && width < 100 && height >= 30 && sectionCols <= maxFitColumns(width));
  const list = entries === undefined && (!sectioned || kept.length > 0);
  const innerW = Math.max(1, width - 2);
  const baseLines = list ? helpListLines(editor ?? 'nvim') : [];
  const listLines = list
    ? [{ ...baseLines[0], text: withVersion(baseLines[0].text) }, ...keptFolderLines(kept, innerW), ...baseLines.slice(1)]
    : [];
  const win = helpListWindow(listLines, scroll, innerW, Math.max(1, height - 2));
  useInput(
    (input, key) => {
      const top = Math.max(0, listLines.length - Math.max(1, height - 3));
      if (input === 'j' || key.downArrow) setScroll((s) => Math.min(top, s + 1));
      else if (input === 'k' || key.upArrow) setScroll((s) => Math.max(0, s - 1));
    },
    { isActive: list },
  );

  // Wide path (cols>=100): pure two-column text output. The box hugs its
  // content so the title is never scrolled off a short terminal.
  const wide = entries === undefined && !list && width >= 100 && height >= 30;
  const wideLines = wide ? layoutHelp(width, height, editor ?? 'nvim') : [];

  // Legacy flat-path content (preserved from original Help implementation)
  const flatContent = (
    <Box flexDirection="column" width={width} height={height}>
      <Box paddingX={2}>
        <Text bold>{withVersion('Help - Keyboard Shortcuts')}</Text>
      </Box>
      <Box flexDirection="row" paddingX={2}>
        {columns.map((colEntries, ci) => (
          <Box key={ci} flexDirection="column" width={colWidth}>
            {colEntries.map((entry) => (
              <Box key={entry.action} flexDirection="row">
                {(() => {
                  const full = entry.key.padEnd(8) + '  ' + entry.description;
                  const sliced = full.slice(0, colWidth - 1);
                  const keyLen = Math.min(8, sliced.length);
                  const keyPart = sliced.slice(0, keyLen);
                  const restPart = sliced.slice(keyLen);
                  return (
                    <>
                      <Text {...theme.accent}>{keyPart}</Text>
                      <Text>{restPart}</Text>
                    </>
                  );
                })()}
              </Box>
            ))}
          </Box>
        ))}
      </Box>
      <Box paddingX={2}>
        <Text>Found a bug? Run snote --report to save a report bundle.</Text>
      </Box>
    </Box>
  );

  // Narrow path: when the screen is too short for the sectioned
  // layout (80x24), switch to a two-column flat list that fits every
  // entry without truncating descriptions below what fits in a column.
  const narrow = entries === undefined && !list && height < 30;
  const narrowCols = narrow ? helpColumns(displayEntries, Math.ceil(displayEntries.length / 2)) : [];
  const narrowColWidth = narrow ? Math.floor((width - 6) / 2) : 0;
  const tightNarrow = narrow && height < (narrowCols[0]?.length ?? 0) + 5 && (narrowCols[0]?.length ?? 0) > (narrowCols[1]?.length ?? 0);
  const tightLast = tightNarrow ? narrowCols[0][narrowCols[0].length - 1] : null;
  const tightEdit = tightNarrow ? cutLine('Editing: ' + editorHint, Math.max(8, width - 24)) : '';

  return (
    <Box
      flexDirection="column"
      width={width}
      height={wide ? Math.min(height, wideLines.length + 2) : height}
      borderStyle="single"
      borderTop={!wide || height >= wideLines.length + 1}
      borderBottom={!wide || height >= wideLines.length + 2}
    >
      {list
        ? (
          <>
            {win.shown.map((l, i) => (
              <Text key={i} bold={l.bold}>
                <Text {...theme.accent}>{l.text.slice(0, l.keyLen)}</Text>
                {sanitizeForTerminal(l.text.slice(l.keyLen))}
              </Text>
            ))}
            <Text>{win.counter}</Text>
          </>
        )
        : wide
        ? wideLines.map((line, i) => <Text key={i}>{i === 0 ? withVersion(line) : line}</Text>)
        : narrow
        ? (
          <>
            <Box paddingX={2}>
              <Text bold>{withVersion('Help - Keyboard Shortcuts')}</Text>
            </Box>
            <Box flexDirection="row" paddingX={2}>
              {(tightNarrow ? [narrowCols[0].slice(0, -1), narrowCols[1]] : narrowCols).map((colEntries, ci) => (
                <Box key={ci} flexDirection="column" width={narrowColWidth}>
                  {colEntries.map((entry) => (
                    <Box key={entry.action} flexDirection="row">
                      <Text {...theme.accent}>{entry.key.padEnd(8)}</Text>
                      <Text>{cutLine(entry.description, narrowColWidth - 9)}</Text>
                    </Box>
                  ))}
                </Box>
              ))}
            </Box>
            {tightLast && (
              <Box flexDirection="row" paddingLeft={2}>
                <Box width={Math.min(narrowColWidth, Math.max(12, width - 4 - tightEdit.length))}>
                  <Text {...theme.accent}>{sanitizeForTerminal(tightLast.key.padEnd(8))}</Text>
                  <Text>{sanitizeForTerminal(cutLine(tightLast.description, Math.max(4, Math.min(narrowColWidth - 9, width - 13 - tightEdit.length))))}</Text>
                </Box>
                <Text>{sanitizeForTerminal(tightEdit)}</Text>
              </Box>
            )}
            <Box paddingX={2}><Text>Found a bug? Run snote --report to save a report bundle.</Text></Box>
            {!tightNarrow && <Box paddingX={2}><Text>Editing: {editorHint}</Text></Box>}
          </>
        )
        : entries !== undefined
        ? flatContent
        : (
          <>
            <Box paddingX={2}>
              <Text bold>{withVersion('Help - Keyboard Shortcuts')}</Text>
            </Box>
            <Box flexDirection={twoCols ? 'row' : 'column'} paddingX={2}>
              <Box flexDirection="column">
                {leftSections.map((sec, i) => (
                  <Section key={SECTIONS[i].name} name={SECTIONS[i].name} entries={sec} rowWidth={sectionRowWidth} colCount={sectionCols} />
                ))}
              </Box>
              {rightSections.length > 0 && (
                <Box flexDirection="column">
                  {rightSections.map((sec, i) => (
                    <Section key={SECTIONS[i + 3].name} name={SECTIONS[i + 3].name} entries={sec} rowWidth={sectionRowWidth} colCount={sectionCols} />
                  ))}
                </Box>
              )}
            </Box>
            <Box paddingX={2}><Text>Found a bug? Run snote --report to save a report bundle.</Text></Box>
            <Box paddingX={2}><Text>Editing: {editorHint}</Text></Box>
          </>
        )}
    </Box>
  );
}

export default Help;
