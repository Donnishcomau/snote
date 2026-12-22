import { Box, Text } from 'ink';
import React, { useEffect, useMemo } from 'react';
import { Store } from 'redux';

import type { State } from '../core/store';
import type { Note } from '@vendor/types';
import type { useAppState } from './useAppState';
import { paneLayout } from '../core/layout';
import { revisionsOf, revisionLabel } from '../core/history';
import { TagPane } from './TagPane';
import { NoteList } from './NoteList';
import { Preview } from './Preview';
import { lazySlot, useLazyChunk } from './lazy-chunk';
import { closeHistory } from './app-keys';
import { publishProblem } from '../core/problem-signal';
import { sanitizeForTerminal } from '../core/sanitize';
import { clearNoteFocusForStore, clearSyncedNoteFocus, syncNoteFocus } from './pane-arrows';
import { useReportFooterExtra } from './report-ask';

const historySlot = lazySlot(() => import('./History').then((m) => m.History));
const inlineEditorSlot = lazySlot(() => import('./InlineEditor').then((m) => m.InlineEditor));

interface MainPanesProps {
  store: Store<State>;
  view: ReturnType<typeof useAppState>;
  width: number;
  height: number;
  tagsOpen: boolean;
  tagsFocused: boolean;
  tagIndex: number;
  rendered: boolean;
  searchOpen: boolean;
  selectedNote: Note | null;
  historyOpen: boolean;
  historyIndex: number;
  reading?: boolean;
  noteFocused?: boolean;
  cursorLine?: number | null;
  inlineEditOpen?: boolean;
  onCloseEdit?: () => void;
  inlineEditBase?: string;
  onSaveEdit?: (value: string) => void;
}

const PANE_KEYS = ['store', 'width', 'height', 'tagsOpen', 'tagsFocused', 'tagIndex', 'rendered', 'searchOpen', 'selectedNote', 'reading', 'noteFocused', 'cursorLine'] as const;
const VIEW_KEYS = ['noteEntries', 'selectedIndex', 'tagNames', 'query', 'collection'] as const;
const sameMainPanesProps = (a: MainPanesProps, b: MainPanesProps): boolean =>
  !a.historyOpen && !b.historyOpen && !a.inlineEditOpen && !b.inlineEditOpen &&
  PANE_KEYS.every((k) => a[k] === b[k]) && VIEW_KEYS.every((k) => a.view[k] === b.view[k]);

/**
 * Main panes: tag pane + note list (or history list) + preview, plus the filter line.
 * Picks the list and the previewed note by historyOpen; the frames match the
 * two copies this replaces in App.
 */
export const MainPanes = React.memo(function MainPanes({
  store,
  view,
  width,
  height: rawHeight,
  tagsOpen,
  tagsFocused,
  tagIndex,
  rendered,
  searchOpen,
  selectedNote,
  historyOpen,
  historyIndex,
  reading = false,
  noteFocused = false,
  cursorLine = null,
  inlineEditOpen = false,
  onCloseEdit = () => {},
  inlineEditBase = '',
  onSaveEdit = () => {},
}: MainPanesProps): React.JSX.Element {
  const effectiveNoteFocused = noteFocused && !searchOpen;
  syncNoteFocus(store, effectiveNoteFocused);
  useEffect(() => () => clearSyncedNoteFocus(store), [store]);
  useEffect(() => {
    syncNoteFocus(store, effectiveNoteFocused);
    if (searchOpen && noteFocused) clearNoteFocusForStore(store);
  }, [store, searchOpen, noteFocused, effectiveNoteFocused]);

  const { noteEntries, selectedIndex, tagNames, query, collection } = view;
  const notes = useMemo(() => noteEntries.map((e) => e.note), [noteEntries]);
  const selectedId = noteEntries[selectedIndex]?.id ?? null;
  const revisions = historyOpen && selectedId ? revisionsOf(store.getState(), selectedId) : [];
  const previewNote = historyOpen ? (revisions[historyIndex]?.note ?? selectedNote) : selectedNote;
  const layout = paneLayout(width, tagsOpen, tagsFocused, reading || (effectiveNoteFocused && !historyOpen));
  const { mod: HistoryView } = useLazyChunk(historySlot, historyOpen, {
    onCancel: closeHistory,
    onError: () => { closeHistory(); publishProblem('Could not load history; try again'); },
  });
  const { mod: InlineEditor } = useLazyChunk(inlineEditorSlot, inlineEditOpen, {
    onCancel: onCloseEdit,
    onError: () => { onCloseEdit(); publishProblem('Could not load inline editor; try again'); },
  });
  const reportExtra = useReportFooterExtra();
  const height = reportExtra > 0 ? Math.max(8, rawHeight - reportExtra) : rawHeight;
  const paneH = layout.tagsWidth > 0 ? height - 2 : height - 1;

  return (
    <>
      {/* Main content area */}
      <Box flexDirection="row">
        {layout.tagsWidth > 0 ? (
          <TagPane
            tags={tagNames}
            selectedIndex={tagIndex}
            focused={tagsFocused}
            width={layout.tagsWidth}
            height={height - 4}
            trashRow
            divider
          />
        ) : null}
        {layout.listWidthProp > 0 ? (
          historyOpen ? (
            HistoryView ? (
              <HistoryView
                rows={revisions.map(revisionLabel)}
                selectedIndex={historyIndex}
                loading={revisions.length === 0}
                width={layout.listWidthProp}
                height={paneH}
              />
            ) : null
          ) : (
            <NoteList
              notes={notes}
              selectedIndex={selectedIndex}
              width={layout.listWidthProp}
              height={paneH}
              query={query}
              focused={!tagsFocused && !effectiveNoteFocused}
            />
          )
        ) : null}
        {layout.previewWidthProp > 0 ? (
          inlineEditOpen ? (
            InlineEditor ? (
              <InlineEditor note={previewNote} width={layout.previewWidthProp} height={paneH} base={inlineEditBase} onClose={onCloseEdit} onSave={onSaveEdit} />
            ) : null
          ) : (
            <Preview note={previewNote} width={layout.previewWidthProp} height={paneH} rendered={rendered} cursorLine={tagsFocused ? null : cursorLine} focused={effectiveNoteFocused && !tagsFocused} inTrash={collection.type === 'trash'} />
          )
        ) : null}
      </Box>

      {tagsFocused ? (
        <Text>focus: tags</Text>
      ) : effectiveNoteFocused ? (
        <Text>focus: preview</Text>
      ) : searchOpen || query !== '' ? (
        (() => {
          const full = 'search: ' + sanitizeForTerminal(query);
          const shown = full.length > width - 2 ? full.slice(0, width - 4) + '..' : full;
          return <Text bold inverse={searchOpen}>{shown}</Text>;
        })()
      ) : collection.type === 'tag' ? (
        <Text>
          {'tag: ' + sanitizeForTerminal(collection.tagName ?? '')}
        </Text>
      ) : collection.type === 'untagged' ? (
        <Text>filter: untagged</Text>
      ) : null}
    </>
  );
}, sameMainPanesProps);

export default MainPanes;
