import { useCallback, useEffect, useRef, useState } from 'react';
import { Store } from 'redux';

import type { State } from '../core/store';
import type { Note, EntityId } from '@vendor/types';
import { sortEntries } from './app-model';
import { parseQuery, matchParsed } from '../core/search';
import { inCollection } from '../core/collection';
import { tagRowsStored } from '../core/collection';
import { unsentCount } from '../core/held-unsynced';
import { sortLabel, noteKeyAction } from '../core/note-keys';
import { connectionWord, offlineReason, type ConnectionWord } from '../core/connection-word';
import { connectFailure, hasOpenSocket } from '../core/websocket-provider';
import { syncClock } from '../core/last-sync';
import { whenFirstCatchUpApplied } from '../core/simperium-reconnect-fix';

export function useAppState(store: Store<State>) {
  const [noteEntries, setNoteEntries] = useState<{ id: EntityId; note: Note }[]>([]);
  const selectedIdRef = useRef<EntityId | null>(null);
  const openedRef = useRef<EntityId | null>(null);
  const [selectedIndex, setSelectedIndexRaw] = useState(0);
  // #1139: T89's follow-by-id starts once the note channel's first catch-up is applied or the user moves;
  // until then the selection stays on its row, so caught-up notes cannot push it out of view. proof: test/integration/catchup-list-top.test.tsx
  const followRef = useRef(false);
  const listRef = useRef<{ id: EntityId }[]>([]); // the list render() last built, committed or not
  const indexRef = useRef(0);
  indexRef.current = selectedIndex;
  const setSelectedIndex: typeof setSelectedIndexRaw = useCallback((i) => {
    followRef.current = true;
    setSelectedIndexRaw(i);
  }, []);
  const [connected, setConnected] = useState(false);
  const [word, setWord] = useState<ConnectionWord>('connecting');
  const [pending, setPending] = useState(0);
  // #79 the offline reason, #619 the last-sync text (#649: syncClock keeps it current)
  const [reason, setReason] = useState<string>();
  const [synced, setSynced] = useState<string>();
  const [allTagNames, setAllTagNames] = useState<string[]>([]);
  const [query, setQuery] = useState('');
  const [tagNames, setTagNames] = useState<string[]>([]);
  const [collection, setCollection] = useState<{ type: string; tagName?: string }>({ type: 'all' });
  const [inTrash, setInTrash] = useState(false);
  const [sortLabelStr, setSortLabelStr] = useState('');
  // cache sorted entries keyed on (notes, sortType, sortReversed, inTrash)
  const sortCacheRef = useRef<{
    key: [unknown, State['settings']['sortType'], boolean, boolean];
    sorted: { id: EntityId; note: Note }[];
  } | null>(null);
  // while a reselect (by id) is in flight, syncFromStore must not
  // re-pin selectedIdRef to whatever selectedIndex happens to be.
  // id of a note whose reselect (after clearing a search) is in flight;
  // while set, syncFromStore must not re-pin selection to another note.
  const externalSelectRef = useRef<EntityId | null>(null);

  useEffect(() => {
    if (externalSelectRef.current !== null) return; // a reselect is in flight; do not fight it
    if (!followRef.current) return; // #1139
    selectedIdRef.current = noteEntries[selectedIndex]?.id ?? null;
  }, [noteEntries, selectedIndex]);

  useEffect(() => {
    let live = true;
    void whenFirstCatchUpApplied((store as { client?: unknown }).client, 'note').then(() => {
      if (!live || followRef.current) return;
      followRef.current = true; // pinned at once, not in an effect: the next store update must already follow it
      if (externalSelectRef.current === null) selectedIdRef.current = listRef.current[Math.min(indexRef.current, listRef.current.length - 1)]?.id ?? null;
    });
    return () => { live = false; };
  }, [store]);

  useEffect(() => {
    // #649: connected with nothing pending means the sync is current; the minute tick moves the time on
    const clock = syncClock(() => {
      return store.getState().simperium.connected && unsentCount(store) === 0;
    }, setSynced);
    const render = () => {
      const state = store.getState();
      const inTrashNow = state.ui.collection.type === 'trash';
      const cache = sortCacheRef.current;
      let sorted: { id: EntityId; note: Note }[];
      if (
        cache &&
        cache.key[0] === state.data.notes &&
        cache.key[1] === state.settings.sortType &&
        cache.key[2] === state.settings.sortReversed &&
        cache.key[3] === inTrashNow
      ) {
        sorted = cache.sorted;
      } else {
        const allEntries: { id: EntityId; note: Note }[] = [];
        for (const [id, note] of state.data.notes) {
          allEntries.push({ id, note });
        }
        sorted = sortEntries(
          allEntries,
          state.settings.sortType,
          state.settings.sortReversed,
          inTrashNow
        );
        sortCacheRef.current = {
          key: [state.data.notes, state.settings.sortType, state.settings.sortReversed, inTrashNow],
          sorted,
        };
      }
      const q = state.ui.searchQuery;
      setQuery(q);
      let filtered = sorted;
      if (q) {
        const parsed = parseQuery(q);
        filtered = sorted.filter((e) => matchParsed(e.note, parsed));
      }
      filtered = filtered.filter((e) =>
        inCollection(e.note, state.ui.collection, q !== '')
      );
      setNoteEntries(filtered);
      listRef.current = filtered;
      setInTrash(inTrashNow);
      setSortLabelStr(sortLabel(state));
      // a locally created note opens itself (meta.nextNoteToOpen);
      // follow ui.openedNote onto the marker exactly once per change.
      const opened = state.ui.openedNote;
      if (opened !== openedRef.current) {
        openedRef.current = opened;
        if (opened && filtered.some((e) => e.id === opened)) {
          selectedIdRef.current = opened;
        }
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
        const at = filtered.findIndex((e) => e.id === selectedIdRef.current);
        if (at >= 0) {
          setSelectedIndexRaw(at);
        } else {
          setSelectedIndexRaw((i) => Math.max(0, Math.min(i, filtered.length - 1)));
        }
      }
      setConnected(state.simperium.connected);
      const failure = connectFailure();
      const w = connectionWord(state.simperium, hasOpenSocket(), failure !== null);
      const p = unsentCount(store);
      setWord(w);
      setReason(offlineReason(w, failure));
      clock.update();
      setPending(p);
      const tags: string[] = [];
      for (const [, tag] of state.data.tags) {
        tags.push(tag.name);
      }
      setAllTagNames(tags);
      setTagNames(tagRowsStored(state.data.tags));
      setCollection(state.ui.collection);
    };

    render();
    const unsubscribe = store.subscribe(render);
    return () => {
      unsubscribe();
      clock.stop();
    };
  }, [store]);

  // start (or clear) a reselect by id; setExternalSelect(null) aborts it
  const setExternalSelect = (id: EntityId | null) => {
    externalSelectRef.current = id;
    if (id !== null) followRef.current = true; // #1139: a reselect is the user's choice
  };

  return { noteEntries, selectedIndex, setSelectedIndex, setExternalSelect, connected, word, reason, synced, pending, allTagNames, query, setQuery, tagNames, collection, inTrash, sortLabelStr };
}

/** #11: `d` with nothing selected tells the user instead of failing silently. */
export function noteKeyOrNotice(input: string, id: EntityId | null, state: State, setNotice: (message: string) => void) {
  if (input === 'd' && !id) setNotice('Nothing selected');
  return noteKeyAction(input, id, state);
}
