import { Box, Text } from 'ink';
import React, { useMemo } from 'react';

import type { Note } from '@vendor/types';
import noteTitleAndPreview from '@vendor/utils/note-utils';
import { wrapLines } from '../core/wrap';
import { markdownBodyLine, bodyRowSpans, headingLevel } from '../core/md-inline';
import type { BodyLine, InlineSpan } from '../core/md-inline';
import { sanitizeForTerminal } from '../core/sanitize';
import { Divider } from './Divider';
import { PaneHeading } from './PaneHeading';
import { MdRowText } from './md-row';
import isEmailTag from '@vendor/utils/is-email-tag';
import { theme, headingStyle } from './theme';

export function previewColWidth(width: number): number {
  return Math.min(Math.floor(width * 0.6) - 1, 100);
}

interface PreviewProps {
  note: Note | null;
  width: number;
  height: number;
  rendered?: boolean;
  cursorLine?: number | null;
  focused?: boolean;
  inTrash?: boolean;
}

/**
 * Check if a note has the markdown tag.
 */
export function isMarkdownNote(note: Note): boolean {
  return note.systemTags.includes('markdown');
}

/**
 * Preview pane - shows note content (raw text or rendered markdown).
 */
export const Preview = React.memo(function Preview({
  note,
  width,
  height,
  rendered = false,
  cursorLine,
  focused,
  inTrash = false,
}: PreviewProps): React.JSX.Element {
  // Reserve 1 line for header, 1 for status bar
  const previewHeight = height - 2;
  const colWidth = previewColWidth(width);
  const cursorMode = typeof cursorLine === 'number';

  const prepared = useMemo(() => {
    if (!note) return null;
    const title = sanitizeForTerminal(noteTitleAndPreview(note).title);
    const content = sanitizeForTerminal(note.content || '');

    // When cursorLine is provided, use raw content with gutter; otherwise use rendered or raw as before
    let displayContent: string;
    let processedLines: BodyLine[] = [];
    // #721: the heading level of each raw line, alongside processedLines
    let levels: number[] = [];
    if (cursorMode) {
      displayContent = content;
    } else if (rendered && isMarkdownNote(note)) {
      const raw = content.split('\n');
      processedLines = raw.map(markdownBodyLine);
      levels = raw.map(headingLevel);
      displayContent = processedLines.map((p) => p.text).join('\n');
    } else {
      displayContent = content;
    }

    // Drop the leading body line when it equals the title and we're not in
    // checklist-cursor mode.
    let bodyContent: string;
    let bodyLines: BodyLine[] = [];
    if (!cursorMode) {
      const nl = displayContent.indexOf('\n');
      const firstLine = nl === -1 ? displayContent : displayContent.slice(0, nl);
      if (firstLine === title) {
        bodyContent = nl === -1 ? '' : displayContent.slice(nl + 1);
        bodyLines = processedLines.length > 1 ? processedLines.slice(1) : [];
        levels = levels.slice(1);
      } else {
        bodyContent = displayContent;
        bodyLines = processedLines;
      }
    } else {
      bodyContent = displayContent;
      bodyLines = processedLines;
    }
    const bodyHeadingFlags = bodyLines.map((p) => p.isHeading);
    const rows = wrapLines(bodyContent, colWidth);
    // One span array per wrapped row, offsets re-based to that row; heading
    // rows are rendered plain (accent wins), so drop their spans here. Only
    // the markdown-rendered branch has parsed body lines; raw/cursor modes
    // render no inline colour and pass no spans (MdRowText draws plain text).
    const isRenderedMarkdown = processedLines.length > 0;
    const rowSpansByRow: InlineSpan[][] = isRenderedMarkdown
      ? bodyRowSpans(bodyLines, rows).map((spans, i) =>
          bodyHeadingFlags[rows[i].line] ? [] : spans,
        )
      : [];

    // Display only: strip terminal control sequences, like title/content above.
    // OMARCHY: boundary cast
    const shownTags = note.tags.filter((t) => !isEmailTag(t)).map((t) => sanitizeForTerminal(t) as unknown as Note['tags'][number]);

    return { title, levels, bodyHeadingFlags, rows, rowSpansByRow, shownTags };
  }, [note, colWidth, rendered, cursorMode]);

  if (!prepared) {
    return (
      <Box flexDirection="row">
        <Divider height={previewHeight} />
        <Box
          flexDirection="column"
          height={previewHeight}
          width={colWidth}
        >
          <PaneHeading label="Preview" focused={focused} width={colWidth} />
          <Box flexDirection="column">
            <Text>Select a note to preview</Text>
          </Box>
        </Box>
      </Box>
    );
  }

  const { title, levels, bodyHeadingFlags, rows, rowSpansByRow, shownTags } = prepared;

  // Determine which row index in `rows` has line === cursorLine
  let cursorRowIndex: number | null = null;
  if (cursorMode) {
    for (let i = 0; i < rows.length; i++) {
      if (rows[i].line === cursorLine) {
        cursorRowIndex = i;
        break;
      }
    }
  }

  const avail = shownTags.length > 0 ? previewHeight - 3 : previewHeight - 2;
  const start =
    cursorRowIndex !== null && cursorRowIndex >= avail
      ? cursorRowIndex - avail + 1
      : 0;
  const visibleRows = rows.slice(start, start + avail);

  const titleText = <PaneHeading label={'Preview: ' + title} focused={focused} width={colWidth} />;

  return (
    <Box flexDirection="row">
      <Divider height={previewHeight} />
      <Box
        flexDirection="column"
        height={previewHeight}
        width={colWidth}
      >
        {titleText}
        {shownTags.length > 0 ? (
          <Text>{shownTags.map((t) => '#' + t).join(' ')}</Text>
        ) : null}
        {inTrash ? (
          <Text> </Text>
        ) : (
          <Text><Text {...theme.accent}>g</Text><Text {...theme.muted}> add tag</Text></Text>
        )}
        <Box flexDirection="column">
          {visibleRows.map((row, idx) => {
            const gutter = cursorRowIndex !== null ? (row.line === cursorLine ? '>' : ' ') : '';
            const rowText = row.text || ' ';
            const isHeading = bodyHeadingFlags[row.line] ?? false;
            const level = levels[row.line] ?? 0;
            // Render every body row through MdRowText, which
            // colours the checklist glyph and any link/code spans. Heading
            // rows take their level's colour (#721) and get an empty span set.
            const spans = rowSpansByRow[start + idx] ?? [];
            return (
              <Text
                key={idx}
                bold={isHeading}
                {...(isHeading ? headingStyle(level) : {})}
                wrap="truncate"
              >
                {gutter}
                <MdRowText text={rowText} spans={spans} />
              </Text>
            );
          })}
        </Box>
      </Box>
    </Box>
  );
});

export default Preview;
