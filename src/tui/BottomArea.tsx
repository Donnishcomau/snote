import { Box, Text, useStdin } from 'ink';
import React, { useEffect, useRef, useState } from 'react';
import { Store } from 'redux';
import { join } from 'node:path';

import type { State } from '../core/store';
import type { EntityId, Note } from '@vendor/types';
import { useListPaste } from './list-paste';
import { StatusBar } from './StatusBar';
import { setExtraInk } from './ink-extra';
import { useReadGate } from './read-gate';
import { lazySlot, useLazyChunk } from './lazy-chunk';
import { publishLink, emptyTrashActions, sharedLine } from '../core/note-keys';
import { unsentCount } from '../core/held-unsynced';
import { exportSelectedNote } from './app-actions';
import { addBoundTag, boundNoteTags, clearPromptNote, entryIfBound, removeBoundTag, STALE_NOTICES, submitBoundItem } from './bound-note';
import { logoutHandlers, logoutWarning, emptyTrashHandlers, renameHandlers, deleteTagHandlers } from './dialog-actions';
import { documentsDir, exportFileName } from '../core/export-name';
import { dataRoot, keptElsewhere } from '../core/data-root';
import { ao, bsr, bst, useBlogSendAskState } from './blog-send-ask';
import { sanitizeForTerminal } from '../core/sanitize';
import { CRASH_NOTICE } from '../core/crash-notice';
import type { useAppState } from './useAppState';
import { KeyHints } from './KeyHints';
import { ReportAskBar, ReportFallbackNotice, useReportAskState } from './report-ask';
import { theme } from './theme';

setExtraInk({ useStdin, useReadGate });
const tagEditorSlot = lazySlot(() => import('./TagEditor').then((m) => m.TagEditor));
const promptSlot = lazySlot(() => import('./Prompt'));
const blogDialogSlot = lazySlot(() => import('./blog-send-dialog').then((m) => m.BlogSendDialog));

// checklist-item prompt state. BottomArea owns the useState and
// publishes it to a module cell; App reads it with useItemAsk() (it renders
// ABOVE BottomArea, so a plain context cannot carry it upward). The cell is
// reassigned on every render of the owning instance.
interface ItemAskState { itemAsk: boolean; setItemAsk: (v: boolean) => void; itemIndex: number }
const itemAskRef: { current: ItemAskState } = { current: { itemAsk: false, setItemAsk: () => {}, itemIndex: 0 } };
export function useItemAsk(): ItemAskState {
  const c = itemAskRef.current;
  return { ...c, itemAsk: !!ao.a && c.itemAsk, setItemAsk: (v) => ao.a && itemAskRef.current.setItemAsk(v) };
}
// export prompt state (`w`), owned here and published to a module cell for App.tsx.
interface ExportAskState { exportAsk: boolean; setExportAsk: (v: boolean) => void }
const exportAskRef: { current: ExportAskState } = { current: { exportAsk: false, setExportAsk: () => {} } };
export function useExportAsk(): ExportAskState {
  return { exportAsk: !!ao.a && exportAskRef.current.exportAsk, setExportAsk: (v) => ao.a && exportAskRef.current.setExportAsk(v) };
}

interface BottomAreaProps {
  store: Store<State>;
  view: ReturnType<typeof useAppState>;
  selectedEntry: { id: EntityId; note: Note } | null;
  width: number;
  onLogout?: () => void;
  tagEditorOpen: boolean;
  setTagEditorOpen: (v: boolean) => void;
  tagDialog: null | { kind: 'rename' | 'delete'; tagName: string };
  setTagDialog: (v: null | { kind: 'rename' | 'delete'; tagName: string }) => void;
  logoutAsk: boolean;
  setLogoutAsk: (v: boolean) => void;
  emptyAsk: number;
  setEmptyAsk: (v: number) => void;
  copyResult: null | { noteId: EntityId; ok: boolean };
  tagsFocused: boolean;
  searchOpen: boolean;
  itemIndex?: number;
  inlineEditOpen?: boolean;
  setNotice?: (v: string) => void;
  setNoticeError?: (v: string) => void;
}

export function BottomArea({
  store,
  view,
  selectedEntry,
  width,
  onLogout,
  tagEditorOpen,
  setTagEditorOpen,
  tagDialog,
  setTagDialog,
  logoutAsk,
  setLogoutAsk,
  emptyAsk,
  setEmptyAsk,
  copyResult,
  tagsFocused,
  searchOpen,
  itemIndex = 0,
  inlineEditOpen = false,
  setNotice,
  setNoticeError,
}: BottomAreaProps): React.JSX.Element {
  const { allTagNames, connected, word, reason, synced, noteEntries, inTrash, sortLabelStr, pending } = view;
  const [id] = useState(() => (ao.a = ++ao.s));
  const owns = id === ao.a;
  const [, setBlogTick] = useState(0);
  useEffect(() => {
    let live = true;
    ao.a ||= id;
    void bsr.then(() => live && setBlogTick((n) => n + 1), () => undefined);
    return () => { live = false; if (ao.a === id) ao.a = 0; };
  }, [id]);
  const blogLine = selectedEntry ? bst(dataRoot(), String(selectedEntry.id)) : null;
  // prompt states owned here, published to module cells for App.tsx.
  const [itemAsk, setItemAsk] = useState(false);
  if (owns)
    itemAskRef.current = { itemAsk, setItemAsk, itemIndex };
  const [exportAsk, setExportAsk] = useState(false);
  if (owns)
    exportAskRef.current = { exportAsk, setExportAsk };
  const exportPathRef = useRef<string | null>(null);
  // open when the actions object is present; `n`/Escape close it.
  const { phase, request } = useBlogSendAskState(
    selectedEntry ? String(selectedEntry.id) : null,
    selectedEntry?.note.content ?? '',
    (message) => setNotice?.(message),
    (message) => setNoticeError?.(message),
    owns,
  );
  const closeExport = () => {
    exportPathRef.current = null;
    setExportAsk(false); clearPromptNote();
  };
  const closePrompt = () => {
    if (tagDialog) setTagDialog(null);
    if (itemAsk) { clearPromptNote(); setItemAsk(false); }
    if (exportAsk) closeExport();
    if (logoutAsk) setLogoutAsk(false);
    if (emptyAsk) setEmptyAsk(0);
  };
  const closeTagEditor = () => { clearPromptNote(); setTagEditorOpen(false); };
  const promptOpen = Boolean(tagDialog || itemAsk || exportAsk || logoutAsk || emptyAsk);
  const confirmOpen = tagDialog?.kind === 'delete' || (logoutAsk && unsentCount(store) === 0 && keptElsewhere() === 0);
  const { mod: TagEditorView } = useLazyChunk(tagEditorSlot, tagEditorOpen, { onCancel: closeTagEditor, onError: () => { closeTagEditor(); setNoticeError?.('Could not load tag editor; try again'); } });
  const { mod: promptMod } = useLazyChunk(promptSlot, promptOpen, { confirm: confirmOpen, onCancel: closePrompt, onError: () => { closePrompt(); setNoticeError?.('Could not load dialog; try again'); } });
  const { mod: BlogDialogView } = useLazyChunk(blogDialogSlot, Boolean(phase), { confirm: phase?.kind === 'send' || phase?.kind === 'resend', onCancel: () => request('close'), onError: () => { request('close'); setNoticeError?.('Could not load blog dialog; try again'); } });
  const PromptView = promptMod?.Prompt; const ConfirmView = promptMod?.Confirm;
  const otherModalOpen = Boolean(searchOpen || tagEditorOpen || tagDialog || emptyAsk || logoutAsk || itemAsk || exportAsk || phase || inlineEditOpen);
  const { ask: reportAsk, fallback: reportFallback, crashNotice } = useReportAskState(owns, otherModalOpen, width, (m) => setNotice?.(m), (m) => setNoticeError?.(m));

  // Dialog prompt handlers extracted to dialog-actions.ts to keep
  // this file under the 300-line structural cap.
  const logout = logoutHandlers(setLogoutAsk, onLogout);
  const emptyTrash = emptyTrashHandlers(store, setEmptyAsk);
  const rename = tagDialog?.kind === 'rename' ? renameHandlers(store, tagDialog, setTagDialog) : null;
  const deleteTag = tagDialog?.kind === 'delete' ? deleteTagHandlers(store, tagDialog, setTagDialog) : null;

  // while the list has the keys (no prompt, no dialog, no inline
  // editor) a bracketed paste is refused here, never replayed as keys.
  useListPaste(!(otherModalOpen || reportAsk), (m) => setNotice?.(m));

  // `w` — the path the prompt opens with, upstream's naming in the
  // documents dir. Recomputed when the prompt closes, captured when it opens.
  const initialFor = (kind: 'rename' | 'export'): string => {
    if (kind === 'rename') return sanitizeForTerminal(tagDialog!.tagName);
    if (exportPathRef.current === null) {
      const base = exportFileName(selectedEntry?.note.content ?? '');
      exportPathRef.current = join(documentsDir(), `${base}.md`);
    }
    return exportPathRef.current;
  };

  const finishExport = (entry: typeof selectedEntry, value: string) => {
    if (entry === null) setNotice?.(STALE_NOTICES.export);
    exportSelectedNote({ selectedEntry: entry, value, setNotice: (v) => setNotice?.(v), setNoticeError: (v) => setNoticeError?.(v) });
    closeExport();
  };

  return (
    <>
      {tagEditorOpen ? (
        <>
          {TagEditorView ? (
            <TagEditorView
              tags={boundNoteTags(store)}
              allTags={allTagNames}
              onAdd={(name) => addBoundTag({ store, selectedEntry, name, setNotice, close: () => setTagEditorOpen(false) })}
              onRemove={(name) => removeBoundTag({ store, selectedEntry, name, setNotice, close: () => setTagEditorOpen(false) })}
              onClose={() => { clearPromptNote(); setTagEditorOpen(false); }}
            />
          ) : null}
          <KeyHints context="editing" width={width} />
        </>
      ) : tagDialog?.kind === 'rename' ? (
        <>
          {PromptView ? (
            <PromptView
              label="rename tag"
              initial={initialFor("rename")}
              onSubmit={rename!.submit}
              onCancel={rename!.cancel}
            />
          ) : null}
          <KeyHints context="editing" width={width} />
        </>
      ) : tagDialog?.kind === 'delete' ? (
        ConfirmView ? (
          <ConfirmView
            question={'delete tag ' + sanitizeForTerminal(tagDialog.tagName) + '?'}
            onYes={deleteTag!.yes}
            onNo={deleteTag!.no}
            destructive
          />
        ) : null
      ) : itemAsk ? (
        <>
          {PromptView ? (
            <PromptView
              label="new check item"
              initial=""
              onSubmit={(value) => submitBoundItem({ store, selectedEntry, itemIndex, value, setNotice, close: () => setItemAsk(false) })}
              onCancel={() => { clearPromptNote(); setItemAsk(false); }}
            />
          ) : null}
          <KeyHints context="editing" width={width} />
        </>
      ) : exportAsk ? (
        <>
          {PromptView ? (
            <PromptView
              label="export"
              initial={initialFor('export')}
              onSubmit={(value) => finishExport(entryIfBound(selectedEntry), value)}
              onCancel={closeExport}
              onKeep={() => finishExport(entryIfBound(selectedEntry), initialFor('export'))}
            />
          ) : null}
          <KeyHints context="editing" width={width} />
        </>
      ) : phase ? (
        BlogDialogView ? <BlogDialogView phase={phase} setNoticeError={(message) => setNoticeError?.(message)} request={request} /> : null
      ) : reportAsk ? (
        <ReportAskBar ask={reportAsk} />
      ) : reportFallback ? (
        <ReportFallbackNotice info={reportFallback} />
      ) : logoutAsk ? (
        unsentCount(store) > 0 || keptElsewhere() > 0
          ? (() => {
              const unsynced = unsentCount(store);
              return PromptView ? (
                <PromptView
                  label={'log out: ' + logoutWarning(unsynced, keptElsewhere()) + ' Please type \'logout\' to confirm'}
                  initial=""
                  onSubmit={logout.submit}
                  onCancel={logout.no}
                />
              ) : null;
            })()
          : ConfirmView ? (
              <ConfirmView
                question="log out and delete local data?"
                onYes={logout.yes}
                onNo={logout.no}
                destructive
              />
            ) : null
      ) : emptyAsk ? (
        PromptView ? (
          <PromptView
            label={'empty trash (' + emptyAsk + " notes) - type 'empty' to confirm"}
            initial=""
            onSubmit={emptyTrash.submit}
            onCancel={emptyTrash.no}
          />
        ) : null
      ) : (
        <>
          {blogLine ? <Text>{blogLine}</Text> : null}
          {selectedEntry && (() => {
            const sl = sharedLine(selectedEntry.note);
            return sl ? <Text>{sl}</Text> : null;
          })()}
          {selectedEntry && selectedEntry.note.systemTags?.includes('published') ? (
            <Text>
              {'published: ' + (publishLink(selectedEntry.note) ?? 'waiting for link')}
              {copyResult?.noteId === selectedEntry.id ? (copyResult.ok ? ' (copied)' : ' (copy failed)') : ''}
            </Text>
          ) : null}
          {crashNotice ? <Text color={theme.warning.color} wrap="truncate-end">{sanitizeForTerminal(CRASH_NOTICE)}</Text> : null}
          <KeyHints context={tagsFocused ? 'tags' : inTrash ? 'trash' : 'list'} width={width} pin={selectedEntry ? (selectedEntry.note.systemTags.includes('pinned') ? 'Unpin' : 'Pin') : undefined} />
          <StatusBar connected={connected} word={word} reason={reason} synced={synced} count={noteEntries.length} width={width} label={inTrash ? (sortLabelStr && sortLabelStr !== 'sort: modified' ? 'trash  ' + sortLabelStr : 'trash') : (sortLabelStr && sortLabelStr !== 'sort: modified' ? sortLabelStr : undefined)} pending={pending} />
        </>
      )}
    </>
  );
}

export default BottomArea;
