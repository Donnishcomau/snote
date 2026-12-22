import { useCallback, useEffect, useRef, useState } from 'react';
import { Store } from 'redux';

import type { State } from '../core/store';
import type { Note, EntityId } from '@vendor/types';
import { sortEntries } from './app-model';
import { parseQuery, matchParsed } from '../core/search';
import { inCollection, tagRowsStored } from '../core/collection';
import { unsentCount } from '../core/held-unsynced';
import { sortLabel, noteKeyAction } from '../core/note-keys';
import { connectionWord, offlineReason, type ConnectionWord } from '../core/connection-word';
import { connectFailure, hasOpenSocket } from '../core/websocket-provider';
import { syncClock } from '../core/last-sync';
import { whenFirstCatchUpApplied } from '../core/simperium-reconnect-fix';

type Entry = { id: EntityId; note: Note };
type SortCache = { key: [unknown, State['settings']['sortType'], boolean, boolean]; sorted: Entry[] };
type FilterCache = { sorted: Entry[]; q: string; col: State['ui']['collection']; filtered: Entry[] };
type Derived = {
  noteEntries: Entry[];
  connected: boolean;
  word: ConnectionWord;
  reason: string | undefined;
  pending: number;
  allTagNames: string[];
  tagNames: string[];
  collection: State['ui']['collection'];
  inTrash: boolean;
  sortLabelStr: string;
  revisions: State['data']['noteRevisions'];
};
type CacheRefs = {
  sort: SortCache | null;
  filter: FilterCache | null;
  tags: State['data']['tags'] | null;
  derived: Derived | null;
};

const keepStr = (a: string[], b: string[]): string[] =>
  a === b || (a.length === b.length && a.every((v, i) => v === b[i])) ? a : b;
const keepEnt = (a: Entry[], b: Entry[]): Entry[] =>
  a === b || (a.length === b.length && a.every((v, i) => v.id === b[i].id && v.note === b[i].note)) ? a : b;

function readSnapshot(store: Store<State>, refs: CacheRefs) {
  const state = store.getState();
  const inTrash = state.ui.collection.type === 'trash';
  const { notes } = state.data;
  const { sortType, sortReversed } = state.settings;
  let sc = refs.sort;
  if (!sc || sc.key[0] !== notes || sc.key[1] !== sortType || sc.key[2] !== sortReversed || sc.key[3] !== inTrash) {
    const all: Entry[] = [];
    for (const [id, note] of notes) all.push({ id, note });
    sc = { key: [notes, sortType, sortReversed, inTrash], sorted: sortEntries(all, sortType, sortReversed, inTrash) };
    refs.sort = sc;
  }
  const q = state.ui.searchQuery;
  const col = state.ui.collection;
  let fc = refs.filter;
  if (!fc || fc.sorted !== sc.sorted || fc.q !== q || fc.col !== col) {
    let filtered = sc.sorted;
    if (q) {
      const parsed = parseQuery(q);
      filtered = sc.sorted.filter((e) => matchParsed(e.note, parsed));
    }
    if (col.type !== 'all' && col.type !== 'trash' && !(col.type === 'tag' && q !== '')) {
      filtered = filtered.filter((e) => inCollection(e.note, col, q !== ''));
    }
    fc = { sorted: sc.sorted, q, col, filtered };
    refs.filter = fc;
  }
  const prev = refs.derived;
  const noteEntries = prev ? keepEnt(prev.noteEntries, fc.filtered) : fc.filtered;
  let allTagNames = prev?.allTagNames;
  let tagNames = prev?.tagNames;
  if (!prev || state.data.tags !== refs.tags) {
    refs.tags = state.data.tags;
    const nextAll = [...state.data.tags.values()].map((t) => t.name);
    const nextRows = tagRowsStored(state.data.tags);
    allTagNames = prev ? keepStr(prev.allTagNames, nextAll) : nextAll;
    tagNames = prev ? keepStr(prev.tagNames, nextRows) : nextRows;
  }
  const failure = connectFailure();
  const socketOpen = hasOpenSocket();
  const word = connectionWord(state.simperium, socketOpen, failure !== null);
  const reason = offlineReason(word, failure);
  const pending = unsentCount(store);
  const sortLabelStr = sortLabel(state);
  const cand: Derived = {
    noteEntries,
    connected: state.simperium.connected,
    word,
    reason,
    pending,
    allTagNames: allTagNames!,
    tagNames: tagNames!,
    collection: col,
    inTrash,
    sortLabelStr,
    revisions: state.data.noteRevisions,
  };
  const next = prev && (Object.keys(cand) as (keyof Derived)[]).every((k) => cand[k] === prev[k]) ? prev : cand;
  refs.derived = next;
  return { state, derived: next, failure, socketOpen };
}

export function useAppState(store: Store<State>) {
  // cache sorted entries keyed on (notes, sortType, sortReversed, inTrash)
  const cachesRef = useRef<CacheRefs>({ sort: null, filter: null, tags: null, derived: null });
  const selectedIdRef = useRef<EntityId | null>(null);
  const openedRef = useRef<EntityId | null>(null);
  const listRef = useRef<{ id: EntityId }[]>([]); // the list render() last built, committed or not

  const [derived, setDerived] = useState<Derived>({
    noteEntries: [],
    connected: false,
    word: 'connecting',
    reason: undefined,
    pending: 0,
    allTagNames: [],
    tagNames: [],
    collection: { type: 'all' },
    inTrash: false,
    sortLabelStr: '',
    revisions: store.getState().data.noteRevisions,
  });

  const [selectedIndex, setSelectedIndexRaw] = useState(0);
  // #1139: T89's follow-by-id starts once the note channel's first catch-up is applied or the user moves;
  // until then the selection stays on its row, so caught-up notes cannot push it out of view. proof: test/integration/catchup-list-top.test.tsx
  // #1433 ( a): note-acting keys use that row's note only after follow has started. proof: test/integration/catchup-list-top.test.tsx
  const followRef = useRef(false);
  const indexRef = useRef(selectedIndex);
  indexRef.current = selectedIndex;
  const setSelectedIndex: typeof setSelectedIndexRaw = useCallback((i) => {
    followRef.current = true;
    setSelectedIndexRaw(i);
  }, []);
  const [query, setQuery] = useState('');
  // #79 the offline reason, #619 the last-sync text (#649: syncClock keeps it current)
  const [synced, setSynced] = useState<string | undefined>(undefined);
  // id of a note whose reselect (after clearing a search) is in flight;
  // while set, syncFromStore must not re-pin selection to another note.
  const externalSelectRef = useRef<EntityId | null>(null);

  useEffect(() => {
    if (externalSelectRef.current !== null) return; // a reselect is in flight; do not fight it
    if (!followRef.current) return; // #1139
    selectedIdRef.current = derived.noteEntries[selectedIndex]?.id ?? null;
  }, [derived.noteEntries, selectedIndex]);

  useEffect(() => {
    let live = true;
    // #649: connected with nothing pending means the sync is current; the minute tick moves the time on
    const clock = syncClock(() => {
      return store.getState().simperium.connected && unsentCount(store) === 0;
    }, setSynced);
    // #1140/#1155: coalesce rapid notes-only bursts (indexing and catch-up) into a 32 ms window
    // so sortEntries runs per frame burst instead of once per remote update; UI/settings/sync changes flush at once.
    const NOTES_COALESCE_MS = 32;
    let lastState: State | null = null;
    let lastSeenNotes: State['data']['notes'] | null = null;
    let lastPending = -1;
    let lastNotesRenderAt = 0;
    let burstTimer: ReturnType<typeof setTimeout> | null = null;

    const render = () => {
      if (burstTimer !== null) {
        clearTimeout(burstTimer);
        burstTimer = null;
      }
      const prevNotes = lastState?.data.notes;
      const { state, derived: next } = readSnapshot(store, cachesRef.current);
      if (state.data.notes !== prevNotes) lastNotesRenderAt = Date.now();
      lastState = state;
      lastSeenNotes = state.data.notes;
      lastPending = next.pending;
      const filtered = next.noteEntries;
      setQuery(state.ui.searchQuery);
      listRef.current = filtered;
      // a locally created note opens itself (meta.nextNoteToOpen);
      // follow ui.openedNote onto the marker exactly once per change.
      const opened = state.ui.openedNote;
      if (opened !== openedRef.current) {
        openedRef.current = opened;
        if (opened && filtered.some((e) => e.id === opened)) selectedIdRef.current = opened;
      }
      // a reselect is in flight — keep the id we reselect toward,
      // and let the reselect own selectedIndex (no clamping to 0).
      const ext = externalSelectRef.current;
      if (ext) {
        const at = filtered.findIndex((e) => e.id === ext);
        if (at >= 0) {
          selectedIdRef.current = ext;
          setSelectedIndexRaw(at);
          externalSelectRef.current = null;
        }
      } else {
        const at = selectedIdRef.current !== null ? filtered.findIndex((e) => e.id === selectedIdRef.current) : -1;
        if (at >= 0) setSelectedIndexRaw(at);
        else setSelectedIndexRaw((i) => Math.max(0, Math.min(i, filtered.length - 1)));
      }
      clock.update();
      setDerived(next);
    };

    const onStoreChange = () => {
      const state = store.getState();
      const prev = lastState;
      const notesChanged = state.data.notes !== lastSeenNotes;
      lastSeenNotes = state.data.notes;
      if (
        prev !== null &&
        notesChanged &&
        state.ui === prev.ui &&
        state.settings === prev.settings &&
        state.simperium === prev.simperium &&
        state.data.tags === prev.data.tags &&
        state.data.noteRevisions === prev.data.noteRevisions &&
        unsentCount(store) === lastPending
      ) {
        if (burstTimer !== null) return;
        if (Date.now() - lastNotesRenderAt < NOTES_COALESCE_MS) {
          burstTimer = setTimeout(render, NOTES_COALESCE_MS);
          return;
        }
      }
      render();
    };

    render();
    const unsubscribe = store.subscribe(onStoreChange);
    void whenFirstCatchUpApplied((store as { client?: unknown }).client, 'note').then(() => {
      if (!live) return;
      if (burstTimer !== null) render();
      if (followRef.current) return;
      followRef.current = true; // pinned at once, not in an effect: the next store update must already follow it
      if (externalSelectRef.current === null) selectedIdRef.current = listRef.current[Math.min(indexRef.current, listRef.current.length - 1)]?.id ?? null;
    });
    return () => {
      live = false;
      if (burstTimer !== null) clearTimeout(burstTimer);
      unsubscribe();
      clock.stop();
    };
  }, [store]);

  // start (or clear) a reselect by id; setExternalSelect(null) aborts it
  const setExternalSelect = (id: EntityId | null) => {
    externalSelectRef.current = id;
    if (id !== null) followRef.current = true; // #1139: a reselect is the user's choice
  };

  const followStarted = (): boolean => {
    if (followRef.current) return true;
    const buckets = ((store as { client?: { buckets?: Array<{ name?: string; channel?: unknown }> } }).client ?? {}).buckets ?? [];
    return !buckets.find((b) => b?.name === 'note')?.channel; // at once without a note channel (stubClient)
  };
  return { ...derived, selectedIndex, setSelectedIndex, setExternalSelect, followStarted, synced, query, setQuery };
}

/** #11: `d` with nothing selected tells the user instead of failing silently. */
export function noteKeyOrNotice(input: string, id: EntityId | null, state: State, setNotice: (message: string) => void) {
  if (input === 'd' && !id) setNotice('Nothing selected');
  return noteKeyAction(input, id, state);
}
