import * as fs from 'node:fs';
import * as path from 'node:path';

import type { Store } from 'redux';
import type * as A from '@vendor/state/action-types';
import type { EntityId } from '@vendor/types';
import { problemText, publishProblem } from './problem-signal';
import { secureMkdir, secureWriteFileSync } from './secure-fs';
import { secureOpenForRead } from './secure-fs';
import { saveState } from './persistence';
import type { State } from './store';

const TOMBSTONE_FILE = 'tombstones.json';

export const MAX_TOMBSTONES_BYTES = 1024 * 1024;
/** #1418: parse a valid queue over the write cap; refuse only a hostile file. */
export const MAX_TOMBSTONES_READ_BYTES = 8 * 1024 * 1024;
/** #1434: notice when a new tombstone would exceed the write cap. proof: test/core/tombstones-read-safety.test.ts */
export const TOMBSTONE_QUEUE_FULL = 'could not record the deletion: the list is full';
/** #1434: notice when the queue is unreadable. proof: test/core/tombstones-read-safety.test.ts */
export const TOMBSTONE_QUEUE_UNREADABLE = 'could not record the deletion: the list cannot be read';
export type TombstoneSaveResult = true | typeof TOMBSTONE_QUEUE_FULL | typeof TOMBSTONE_QUEUE_UNREADABLE;

interface GhostVersions {
  get(id: string): Promise<{ version?: number }>;
}

export function loadTombstones(dir: string): string[] {
  const filePath = path.join(dir, TOMBSTONE_FILE);
  let fd: number | undefined;

  // #1418: read a valid queue up to MAX_TOMBSTONES_READ_BYTES (write cap is smaller)
  try {
    fd = secureOpenForRead(filePath, { nonBlock: true });
    const st = fs.fstatSync(fd);
    if (!st.isFile() || st.size > MAX_TOMBSTONES_READ_BYTES) {
      return [];
    }

    const chunks: Buffer[] = [];
    let total = 0;
    const chunk = Buffer.alloc(64 * 1024);
    while (true) {
      const n = fs.readSync(fd, chunk, 0, chunk.length, null);
      if (n === 0) break;
      chunks.push(Buffer.from(chunk.subarray(0, n)));
      total += n;
      if (total > MAX_TOMBSTONES_READ_BYTES) {
        return [];
      }
    }

    const raw = Buffer.concat(chunks, total).toString('utf8');
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }
    for (const item of parsed) {
      if (typeof item !== 'string') {
        return [];
      }
    }
    return parsed as string[];
  } catch {
    return [];
  } finally {
    if (fd !== undefined) fs.closeSync(fd);
  }
}

/**
 * #1418: a file over the read cap is not a queue we will parse. Do not
 * replace it with a short list.
 */
function existingTombstonesHostile(dir: string): boolean {
  const filePath = path.join(dir, TOMBSTONE_FILE);
  let fd: number | undefined;
  try {
    fd = secureOpenForRead(filePath, { nonBlock: true });
    const st = fs.fstatSync(fd);
    return st.isFile() && st.size > MAX_TOMBSTONES_READ_BYTES;
  } catch (e) {
    const code = (e as { code?: string }).code;
    // Missing or not a regular file: saveTombstones may replace. Any
    // other error (EACCES, EMFILE) must not be treated as empty.
    if (code === 'ENOENT' || code === 'ELOOP' || code === 'ENOTDIR' || code === 'ENXIO') {
      return false;
    }
    return true;
  } finally {
    if (fd !== undefined) fs.closeSync(fd);
  }
}

export function saveTombstones(dir: string, ids: string[]): TombstoneSaveResult {
  if (existingTombstonesHostile(dir)) {
    return TOMBSTONE_QUEUE_UNREADABLE;
  }

  const payload = JSON.stringify(ids);
  if (Buffer.byteLength(payload, 'utf8') > MAX_TOMBSTONES_BYTES) {
    return TOMBSTONE_QUEUE_FULL;
  }

  const filePath = path.join(dir, TOMBSTONE_FILE);
  secureMkdir(dir);
  secureWriteFileSync(filePath, JSON.stringify(ids));
  return true;
}

/** #1418: resendDeletions must not re-enter addTombstone for each id it replays. */
let replayingDeletions = 0;

export function addTombstone(dir: string, id: string): TombstoneSaveResult {
  if (replayingDeletions > 0) return true;
  const list = loadTombstones(dir);
  if (list.includes(id)) return true;
  list.push(id);
  return saveTombstones(dir, list);
}

export async function tombstonesToResend(
  ids: string[],
  ghosts: GhostVersions
): Promise<string[]> {
  const result: string[] = [];
  for (const id of ids) {
    const info = await ghosts.get(id);
    if (info.version && info.version > 0) {
      result.push(id);
    }
  }
  return result;
}

export async function resendDeletions(
  store: Store<State, A.ActionType>,
  dir: string,
  ghosts: GhostVersions,
  live: () => boolean = () => true // #1135: false once the sign-in has stopped
): Promise<string[]> {
  const ids = loadTombstones(dir);

  if (ids.length === 0) {
    return [];
  }

  const keep = await tombstonesToResend(ids, ghosts);
  if (!live()) return []; // #1135: a sign-in stopped during the wait writes and sends nothing
  saveTombstones(dir, keep);

  replayingDeletions++;
  try {
    for (const id of keep) {
      store.dispatch({ type: 'DELETE_NOTE_FOREVER', noteId: id } as A.ActionType);
    }
  } finally {
    replayingDeletions--;
  }

  return keep;
}

export function trackDeletions(
  store: Store<State, A.ActionType>,
  dir: string,
  live: () => boolean = () => true // #1135
): void {
  const originalDispatch = store.dispatch;

  store.dispatch = ((action: A.ActionType): A.ActionType => {
    if (action.type === 'DELETE_NOTE_FOREVER' && live()) {
      // #1434: skip the reducer when the new id is not on disk. proof: test/core/tombstones-read-safety.test.ts
      const recorded = addTombstone(dir, (action as { noteId: string }).noteId);
      if (recorded !== true) {
        publishProblem(recorded);
        return action;
      }
    }
    return originalDispatch(action);
  }) as typeof store.dispatch;
}

/**
 * drop notes that a tombstone says were deleted forever.
 *
 * A "delete forever" removes the note from the server and the ghost file at
 * once, but state.json is only written 500 ms later. Killed inside that
 * window, the restart would load the stale state.json and re-create the note
 * on the server. Called while LOADING, before `resendDeletions` and
 * `requeueUnsynced` run, this removes every tombstoned note from the loaded
 * state; when anything was dropped the pruned state is written at once, so a
 * second kill cannot bring the note back either.
 *
 * With no tombstones, no match, or no state, the input comes back unchanged
 * and nothing is written.
 */
export function dropTombstonedNotes(
  dir: string,
  loaded: Partial<State> | undefined
): Partial<State> | undefined {
  const ids = loadTombstones(dir);
  const notes = loaded?.data?.notes;

  if (!loaded || !notes || !ids.some((id) => notes.has(id as EntityId))) {
    return loaded;
  }

  const kept = new Map(notes);
  for (const id of ids) {
    kept.delete(id as EntityId);
  }

  const next = {
    ...loaded,
    data: { ...loaded.data, notes: kept },
  } as Partial<State>;

  try {
    saveState(next as State, dir);
  } catch (err) {
    // a state.json that cannot be written (an EISDIR on the temp
    // file) must not stop snote from starting: show it on the notice line
    // like every other save failure does and carry on with the pruned
    // state in memory.
    publishProblem(problemText('could not save notes', err));
  }
  return next;
}
