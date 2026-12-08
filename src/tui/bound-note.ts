import type { Store } from 'redux';

import type { State } from '../core/store';
import type { EntityId, Note, TagName } from '@vendor/types';
import isEmailTag from '@vendor/utils/is-email-tag';
import { insertCheckItem } from './app-actions';

// the four notices live once, here. No title, id, path or typed text joins them.
export const STALE_NOTICES = {
  add: 'not added: that note is gone or no longer selected',
  export: 'not exported: that note is gone or no longer selected',
  tag: 'not changed: that note is gone or no longer selected',
  send: 'not sent: that note is gone or no longer selected',
} as const;

type Entry = { id: EntityId; note: Note };

// Set only by the opener, in the key handler. Cleared on every close. Ids only.
let boundId: string | null = null;

export function bindPromptNote(id: string): void {
  boundId = id;
}

export function clearPromptNote(): void {
  boundId = null;
}

/** A null bound id or a null selection does not act. The compare uses ids. */
export function promptMayAct(bound: string | null, selected: string | null): boolean {
  return bound !== null && selected !== null && bound === selected;
}

/**
 * One synchronous read of the entry the handler already holds. Does not rebind
 * and does not read the store again. The sink gets this value or null.
 */
export function entryIfBound(selected: Entry | null): Entry | null {
  return promptMayAct(boundId, selected ? String(selected.id) : null) ? selected : null;
}

/** The bound note's tags, or none once that note is gone. Never another note's tags. */
export function boundNoteTags(store: Store<State>): string[] {
  // The seam stores the id as a string; the notes map is keyed by EntityId.
  const note = boundId === null ? undefined : store.getState().data.notes.get(boundId as EntityId);
  return note ? [...note.tags] : [];
}

interface ItemCtx {
  store: Store<State>;
  selectedEntry: Entry | null;
  itemIndex: number;
  value: string;
  setNotice?: (message: string) => void;
  close: () => void;
}

export function submitBoundItem(ctx: ItemCtx): void {
  const entry = entryIfBound(ctx.selectedEntry);
  if (entry === null) ctx.setNotice?.(STALE_NOTICES.add);
  insertCheckItem({ store: ctx.store, selectedEntry: entry, itemIndex: ctx.itemIndex, value: ctx.value });
  ctx.close();
  clearPromptNote();
}

interface TagCtx {
  store: Store<State>;
  selectedEntry: Entry | null;
  name: string;
  setNotice?: (message: string) => void;
  close: () => void;
}

function refuseTag(ctx: TagCtx): void {
  ctx.setNotice?.(STALE_NOTICES.tag);
  ctx.close();
  clearPromptNote();
}

export function addBoundTag(ctx: TagCtx): void {
  const noteId = entryIfBound(ctx.selectedEntry)?.id;
  if (noteId === undefined) return refuseTag(ctx);
  if (isEmailTag(ctx.name as TagName)) return;
  ctx.store.dispatch({ type: 'ADD_NOTE_TAG', noteId, tagName: ctx.name as TagName });
}

export function removeBoundTag(ctx: TagCtx): void {
  const noteId = entryIfBound(ctx.selectedEntry)?.id;
  if (noteId === undefined) return refuseTag(ctx);
  ctx.store.dispatch({ type: 'REMOVE_NOTE_TAG', noteId, tagName: ctx.name as TagName });
}
