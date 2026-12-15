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

interface GhostVersions {
  get(id: string): Promise<{ version?: number }>;
}

export function loadTombstones(dir: string): string[] {
  const filePath = path.join(dir, TOMBSTONE_FILE);
  let fd: number | undefined;

  // #1404: read regular tombstone files up to MAX_TOMBSTONES_BYTES via a single descriptor
  try {
    fd = secureOpenForRead(filePath, { nonBlock: true });
    const st = fs.fstatSync(fd);
    if (!st.isFile() || st.size > MAX_TOMBSTONES_BYTES) {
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
      if (total > MAX_TOMBSTONES_BYTES) {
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

export function saveTombstones(dir: string, ids: string[]): void {
  const filePath = path.join(dir, TOMBSTONE_FILE);

  secureMkdir(dir);
  secureWriteFileSync(filePath, JSON.stringify(ids));
}

export function addTombstone(dir: string, id: string): void {
  const list = loadTombstones(dir);
  if (!list.includes(id)) {
    list.push(id);
  }
  saveTombstones(dir, list);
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

  for (const id of keep) {
    store.dispatch({ type: 'DELETE_NOTE_FOREVER', noteId: id } as A.ActionType);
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
      addTombstone(dir, (action as { noteId: string }).noteId);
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
