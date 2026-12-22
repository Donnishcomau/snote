import * as fs from 'node:fs';
import * as path from 'node:path';

import { problemText, publishProblem } from './problem-signal';
import { secureMkdir, secureWriteFileSync } from './secure-fs';
import type { State } from './store';

/**
 * Encoded representation of the data slice (Maps and Sets serialised as JSON).
 */
interface EncodedData {
  [key: string]: unknown;
}

/**
 * On-disk file format.
 */
interface StateFile {
  version: number;
  data: EncodedData;
}

function isStringArray(arr: unknown[]): boolean {
  for (let i = 0; i < arr.length; i++) {
    if (typeof arr[i] !== 'string') {
      return false;
    }
  }
  return true;
}

/**
 * Reviver that converts encoded `{ __map }` and `{ __set }` values back.
 * Avoids recursive calls on plain note objects while preserving exact revival
 * of nested `{ __map }` / `{ __set }` entries.
 */
function reviver(_key: string, value: unknown): unknown {
  if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
    if ('__map' in value) {
      const entries: unknown = (value as { __map: unknown }).__map;
      const map = new Map<string, unknown>();
      if (Array.isArray(entries)) {
        for (let i = 0; i < entries.length; i++) {
          const entry: unknown = entries[i];
          let k: string;
          let v: unknown;
          if (Array.isArray(entry)) {
            k = entry[0] as string;
            v = entry[1];
          } else {
            [k, v] = entry as [string, unknown];
          }
          if (v !== null && typeof v === 'object') {
            const vo = v as { __map?: unknown; __set?: unknown };
            map.set(k, vo.__map !== undefined || vo.__set !== undefined ? reviver('', v) : v);
          } else {
            map.set(k, v);
          }
        }
      } else {
        for (const [k, v] of entries as Iterable<[string, unknown]>) {
          map.set(k, reviver('', v));
        }
      }
      return map;
    }
    if ('__set' in value) {
      return new Set((value as { __set: unknown[] }).__set);
    }
  }
  return value;
}

/**
 * Pre-encode Maps and Sets into `{ __map }` / `{ __set }` objects so
 * `JSON.stringify` runs without a replacer callback (enabling V8's
 * FastJsonStringifier) with byte-for-byte identical output.
 */
function encodeForJson(value: unknown): unknown {
  if (value instanceof Map) {
    const entries: [string, unknown][] = new Array(value.size);
    let i = 0;
    for (const [k, v] of value) {
      entries[i++] = [
        typeof k === 'string' ? k : String(k),
        v instanceof Map || v instanceof Set ? encodeForJson(v) : v,
      ];
    }
    return { __map: entries };
  }
  if (value instanceof Set) {
    const items: unknown[] = new Array(value.size);
    let i = 0;
    for (const v of value) {
      items[i++] = v instanceof Map || v instanceof Set ? encodeForJson(v) : v;
    }
    return { __set: items };
  }
  return value;
}

/**
 * Save the data slice to disk as JSON.
 * Only saves `state.data` minus `noteRevisions` (which is rebuilt from sync).
 *
 * @param state - The current Redux state
 * @param dir   - Directory to write to
 */
export function saveState(state: State, dir: string): void {
  const data = state.data;
  const toSave: EncodedData = {};

  for (const [key, value] of Object.entries(data)) {
    // Skip noteRevisions - it's rebuilt from sync
    if (key === 'noteRevisions') {
      continue;
    }
    toSave[key] = encodeForJson(value);
  }

  const file: StateFile = { version: 1, data: toSave };
  const filePath = path.join(dir, 'state.json');
  // Maps/Sets are pre-encoded above; undefined keeps V8 FastJsonStringifier active.
  const replacer = undefined;

  secureMkdir(dir);
  secureWriteFileSync(filePath, JSON.stringify(file, replacer));
}

/** #563: the start-up notice when an unloadable state.json was kept as state.json.corrupt (main.tsx). */
export const SET_ASIDE_NOTICE = 'Could not read saved data: kept it as state.json.corrupt. Offline notes kept.';

/**
 * Load the data slice from disk.
 *
 * @param dir - Directory to read from
 * @returns Decoded partial state, or undefined if file is missing/invalid
 */
export function loadState(dir: string): Partial<State> | undefined {
  const filePath = path.join(dir, 'state.json');

  if (!fs.existsSync(filePath)) {
    return undefined;
  }

  let raw: string;
  try {
    raw = fs.readFileSync(filePath, 'utf8');
  } catch {
    return undefined;
  }

  let file: StateFile | null;
  try {
    file = JSON.parse(raw) as StateFile | null;
  } catch {
    return undefined;
  }

  // #553: a file that parses but has the wrong shape is unloadable, not a crash
  if (file?.version !== 1 || !file.data || typeof file.data !== 'object' || Array.isArray(file.data)) {
    return undefined;
  }

  // Reconstruct the data slice with Maps and Sets revived
  const revivedData: Record<string, unknown> = {};
  // #553: notes must be a Map of notes the screens can draw: content a string, and a tags or systemTags that is an array holds only strings; any other tags or systemTags (absent, null, {}, a number, a string) is accepted, because fillTags in src/core/store.ts (#558) replaces it with [] before a screen reads it; a Set, a plain object, a null or number note makes the file unloadable
  let drawable = false;
  try {
    for (const [key, value] of Object.entries(file.data)) {
      if (key === '__proto__') continue;
      revivedData[key] = reviver(key, value);
    }
    type Note = { content?: unknown; tags?: unknown; systemTags?: unknown };
    let valid = true;
    for (const n of Map.prototype.values.call(revivedData.notes) as IterableIterator<Note>) {
      if (
        typeof n.content !== 'string' ||
        (Array.isArray(n.tags) && !isStringArray(n.tags)) ||
        (Array.isArray(n.systemTags) && !isStringArray(n.systemTags))
      ) {
        valid = false;
        break;
      }
    }
    drawable = valid;
  } catch {
    // data missing or null, notes not revivable, a null note: drawable stays false
  }
  // #553: the other maps may be absent (the reducers default them) but if present must be a Map
  if (
    !drawable ||
    ('noteTags' in revivedData && !(revivedData.noteTags instanceof Map)) ||
    ('preferences' in revivedData && !(revivedData.preferences instanceof Map)) ||
    ('tags' in revivedData && !(revivedData.tags instanceof Map))
  ) {
    return undefined;
  }

  // #553 v9: the readers need a tag with a string name (useAppState, the tag editor), a Set per noteTags entry (the noteTags reducer) and a noteRevisions that starts empty (saveState does not write it); a malformed entry is dropped here, the same entries the screens skip, so the rest of the file loads
  type Tags = Map<string, { name?: unknown } | null>;
  type NoteTags = Map<string, unknown>;
  const { tags, noteTags } = revivedData as { tags?: Tags; noteTags?: NoteTags };
  tags?.forEach((v, k) => {
    if (typeof v?.name !== 'string') tags.delete(k);
  });
  noteTags?.forEach((v, k) => {
    if (!(v instanceof Set)) noteTags.delete(k);
  });
  delete revivedData.noteRevisions;
  return { data: revivedData as unknown as State['data'] } as unknown as Partial<State>;
}

import { afterNextSave, afterSaveCount, clearAfterSave, setSaverStopped, takeAfterSave } from './save-hooks';
export { afterNextSave, afterSaveCount };

/** #629 rev2: the notice when a step that waited for the save fails (the save itself held). */
export const AFTER_SAVE_STEP_FAILED = 'notes saved; could not update the editor drafts';

/**
 * Subscribe to the store and persist changes with trailing debounce.
 *
 * @param store     - The Redux store
 * @param dir       - Directory to write to
 * @param delayMs   - Debounce delay in milliseconds (default 500)
 * @returns An unsubscribe function that also flushes the current state, unless
 *   called with `true` (a failed start: drop the pending write, #1370)
 */
export function persistOnChange(
  store: {
    getState: () => State;
    subscribe: (listener: () => void) => () => void;
  },
  dir: string,
  delayMs: number = 500
): (failed?: boolean) => boolean {
  let timer: ReturnType<typeof setTimeout> | null = null;
  let lastState: State | null = null;
  setSaverStopped(false);

  const flush = () => {
    if (lastState) {
      try {
        // A failed write (EACCES, ENOSPC, EISDIR) must not crash the app
        // through the timer: show it on the notice line instead and keep
        // the pending state so the next save tries again.
        saveState(lastState, dir);
        lastState = null;
        // #65: whatever waited for the text to be on disk may go now.
        const waiting = takeAfterSave();
        // #629: each on its own, so one that throws neither stops the others nor reports this save as failed
        for (const fn of waiting) {
          try {
            fn();
          } catch (err) {
            // #629 rev2: the save held, so this notice is its own; it shows the error code, not the message (a message may quote a note)
            const code = (err as { code?: unknown } | null)?.code;
            publishProblem(typeof code === 'string' ? `${AFTER_SAVE_STEP_FAILED}: ${code}` : AFTER_SAVE_STEP_FAILED);
          }
        }
      } catch (err) {
        publishProblem(problemText('could not save notes', err));
      }
    }
    timer = null;
  };

  const schedule = () => {
    const state = store.getState();
    // Only persist when state.data changed by reference
    if (lastState && lastState.data === state.data) {
      return;
    }
    lastState = state;
    if (timer !== null) {
      clearTimeout(timer);
    }
    timer = setTimeout(flush, delayMs);
  };

  const unsubscribe = store.subscribe(schedule);

  // Also flush on unsubscribe, unless this is a failed start (do not write state.json into a folder the sign-in was refused for)
  // #30 L5a1: true when the flush left nothing unsaved (the update hand-off starts only then)
  const unsubscribeAndFlush = (failed?: boolean): boolean => {
    unsubscribe();
    // #895: a stop is final: no timer, kept state or waiting step may write after it (a later save may be another account's)
    if (timer !== null) clearTimeout(timer);
    if (failed) lastState = null;
    else flush();
    const saved = lastState === null; // #30 L5a1: read before the drop below
    lastState = null;
    clearAfterSave();
    setSaverStopped(true);
    return saved;
  };

  return unsubscribeAndFlush;
}
