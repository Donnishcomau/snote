import type { Store } from 'redux';
import type { State } from '../core/store';

interface PaneArrowCtx {
  tagsOpen: boolean;
  noteFocused: boolean;
  setTagsOpen: (v: boolean) => void;
  setTagsFocused: (v: boolean) => void;
  setNoteFocused: (v: boolean) => void;
}

let lastTagsSetter: ((v: boolean) => void) | null = null;
let lastNoteSetter: ((v: boolean) => void) | null = null;
let focusedStore: Store<State> | null = null;
let boundStore: Store<State> | null = null;
let boundNoteSetter: ((v: boolean) => void) | null = null;

/**
 * #1436: mirror MainPanes' live noteFocused state for the active store (and bind the
 * latest setNoteFocused setter when focused) so search open and Escape
 * handling coordinate with note-only mode without touching App.tsx.
 */
export function syncNoteFocus(store: Store<State>, focused: boolean): void {
  if (focused) {
    focusedStore = store;
    if (lastNoteSetter) {
      boundStore = store;
      boundNoteSetter = lastNoteSetter;
    }
  } else if (focusedStore === store) {
    focusedStore = null;
  }
}

/** #1436: drop synced note-only focus state when MainPanes unmounts. */
export function clearSyncedNoteFocus(store: Store<State>): void {
  if (focusedStore === store) focusedStore = null;
}

/** #1436: true while the given store's MainPanes is in note-only focus. */
export function isNoteFocused(store: Store<State>): boolean {
  return focusedStore === store;
}

/** #1436: exit note-only focus for a store (e.g. when `/` opens search). */
export function clearNoteFocusForStore(store: Store<State>): void {
  if (boundStore === store && boundNoteSetter) boundNoteSetter(false);
  if (focusedStore === store) focusedStore = null;
}

/**
 * #1436: clear note-only focus when the tags pane handles keys (e.g. Right -> t -> Left),
 * matched by the stable React setter identity shared between handlePaneArrow and handleTagsKey.
 */
export function clearNoteFocusForTags(setTagsFocused: (v: boolean) => void): void {
  if (lastTagsSetter === setTagsFocused && lastNoteSetter) {
    lastNoteSetter(false);
    lastTagsSetter = null;
    lastNoteSetter = null;
  }
}

/**
 * / #1436: left/right arrows move between the panes (tags, list, preview),
 * and Tab leaves note-only focus before the tagsOpen Tab branch can steal it.
 * Returns true when the key was handled.
 */
export function handlePaneArrow(keyName: string | null, ctx: PaneArrowCtx): boolean {
  lastTagsSetter = ctx.setTagsFocused;
  lastNoteSetter = ctx.setNoteFocused;
  if (keyName === 'Tab' && ctx.noteFocused) {
    ctx.setNoteFocused(false);
    return true;
  }
  if (keyName === 'leftArrow') {
    if (ctx.noteFocused) ctx.setNoteFocused(false);
    else {
      ctx.setTagsOpen(true);
      ctx.setTagsFocused(true);
    }
    return true;
  }
  if (keyName === 'rightArrow') {
    if (!ctx.noteFocused) ctx.setNoteFocused(true);
    return true;
  }
  return false;
}
