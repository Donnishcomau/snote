import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';
import { describe, it, expect, afterEach } from 'vitest';

import {
  addTombstone,
  loadTombstones,
  saveTombstones,
  resendDeletions,
  trackDeletions,
  MAX_TOMBSTONES_BYTES,
  MAX_TOMBSTONES_READ_BYTES,
  TOMBSTONE_QUEUE_FULL,
  TOMBSTONE_QUEUE_UNREADABLE,
} from '../../src/core/tombstones.js';
import { makeStore } from '../../src/core/store.js';
import { currentProblem, resetProblemSignal } from '../../src/core/problem-signal.js';
import { makeNote } from '../tui/fixtures.js';
import type { EntityId } from '@vendor/types';
import type * as A from '@vendor/state/action-types';

const made: string[] = [];

function makeTempDir(): string {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'snote-tomb-safe-'));
  made.push(d);
  return d;
}

function eid(id: string): EntityId {
  return id as unknown as EntityId;
}

describe('tombstones read safety', () => {
  afterEach(() => {
    resetProblemSignal();
    for (const d of made.splice(0)) {
      fs.rmSync(d, { recursive: true, force: true });
    }
  });

  it('1: valid JSON string array returns the array', () => {
    const dir = makeTempDir();
    fs.writeFileSync(path.join(dir, 'tombstones.json'), JSON.stringify(['n1', 'n2']));
    expect(loadTombstones(dir)).toEqual(['n1', 'n2']);
  });

  it('2: missing tombstones.json returns []', () => {
    const dir = makeTempDir();
    expect(loadTombstones(dir)).toEqual([]);
  });

  it('3: invalid JSON, non-array, and array with non-string each return []', () => {
    const dir1 = makeTempDir();
    fs.writeFileSync(path.join(dir1, 'tombstones.json'), 'not json');
    expect(loadTombstones(dir1)).toEqual([]);

    const dir2 = makeTempDir();
    fs.writeFileSync(path.join(dir2, 'tombstones.json'), '{"a":1}');
    expect(loadTombstones(dir2)).toEqual([]);

    const dir3 = makeTempDir();
    fs.writeFileSync(path.join(dir3, 'tombstones.json'), JSON.stringify(['n1', 2]));
    expect(loadTombstones(dir3)).toEqual([]);
  });

  it('4: symlink to valid JSON array outside dir returns []', () => {
    const dir = makeTempDir();
    const target = makeTempDir();
    const targetFile = path.join(target, 'real.json');
    fs.writeFileSync(targetFile, JSON.stringify(['n1', 'n2']));

    const linkPath = path.join(dir, 'tombstones.json');
    fs.symlinkSync(targetFile, linkPath);

    expect(loadTombstones(dir)).toEqual([]);
  });

  it('5: valid queue over the write cap returns the ids', () => {
    const dir = makeTempDir();
    const ids = Array.from({ length: 120_000 }, (_, i) => 'n' + i);
    const payload = JSON.stringify(ids);
    expect(Buffer.byteLength(payload)).toBeGreaterThan(MAX_TOMBSTONES_BYTES);
    expect(Buffer.byteLength(payload)).toBeLessThanOrEqual(MAX_TOMBSTONES_READ_BYTES);
    fs.writeFileSync(path.join(dir, 'tombstones.json'), payload);
    expect(loadTombstones(dir)).toEqual(ids);
  });

  it('6: valid regular file just under cap returns full array', () => {
    const dir = makeTempDir();
    const ids = Array.from({ length: 100 }, (_, i) => `note-${i}`);
    saveTombstones(dir, ids);
    expect(loadTombstones(dir)).toEqual(ids);
  });

  it('7: directory named tombstones.json returns []', () => {
    const dir = makeTempDir();
    fs.mkdirSync(path.join(dir, 'tombstones.json'));
    expect(loadTombstones(dir)).toEqual([]);
  });

  it('8: addTombstone on a valid oversize queue keeps the ids and does not replace the file', () => {
    const dir = makeTempDir();
    const filePath = path.join(dir, 'tombstones.json');
    const ids = Array.from({ length: 120_000 }, (_, i) => 'n' + i);
    const payload = JSON.stringify(ids);
    expect(Buffer.byteLength(payload)).toBeGreaterThan(MAX_TOMBSTONES_BYTES);
    fs.writeFileSync(filePath, payload);
    const before = fs.readFileSync(filePath);

    expect(addTombstone(dir, 'new-id')).toBe(TOMBSTONE_QUEUE_FULL);

    expect(fs.readFileSync(filePath).equals(before)).toBe(true);
    expect(loadTombstones(dir)).toEqual(ids);
  });

  it('9: saveTombstones does not create or replace a queue over MAX_TOMBSTONES_BYTES', () => {
    const huge = Array.from({ length: 120_000 }, (_, i) => 'n' + i);
    expect(Buffer.byteLength(JSON.stringify(huge))).toBeGreaterThan(MAX_TOMBSTONES_BYTES);

    const emptyDir = makeTempDir();
    saveTombstones(emptyDir, huge);
    expect(fs.existsSync(path.join(emptyDir, 'tombstones.json'))).toBe(false);

    const keepDir = makeTempDir();
    const keepPath = path.join(keepDir, 'tombstones.json');
    fs.writeFileSync(keepPath, JSON.stringify(['keep-me']));
    const before = fs.readFileSync(keepPath);
    saveTombstones(keepDir, huge);
    expect(fs.readFileSync(keepPath).equals(before)).toBe(true);
    expect(loadTombstones(keepDir)).toEqual(['keep-me']);
  });

  it('10: resendDeletions on a valid oversize queue returns those ids', async () => {
    const dir = makeTempDir();
    const filePath = path.join(dir, 'tombstones.json');
    const ids = Array.from({ length: 2_000 }, (_, i) => `id-${i}-` + 'x'.repeat(540));
    const payload = JSON.stringify(ids);
    expect(Buffer.byteLength(payload)).toBeGreaterThan(MAX_TOMBSTONES_BYTES);
    expect(Buffer.byteLength(payload)).toBeLessThanOrEqual(MAX_TOMBSTONES_READ_BYTES);
    fs.writeFileSync(filePath, payload);
    const before = fs.readFileSync(filePath);
    const store = makeStore({ stubClient: {} });

    const kept = await resendDeletions(store, dir, {
      get: async () => ({ version: 1 }),
    });

    expect(kept).toEqual(ids);
    expect(fs.readFileSync(filePath).equals(before)).toBe(true);
  });

  it('11: a valid JSON array over the read cap returns [] and is not replaced', () => {
    const dir = makeTempDir();
    const filePath = path.join(dir, 'tombstones.json');
    const payload = JSON.stringify(['x'.repeat(MAX_TOMBSTONES_READ_BYTES)]);
    expect(Buffer.byteLength(payload)).toBeGreaterThan(MAX_TOMBSTONES_READ_BYTES);
    fs.writeFileSync(filePath, payload);
    const before = fs.readFileSync(filePath);

    expect(loadTombstones(dir)).toEqual([]);
    expect(addTombstone(dir, 'new-id')).toBe(TOMBSTONE_QUEUE_UNREADABLE);
    expect(fs.readFileSync(filePath).equals(before)).toBe(true);
  });

  it('12: resendDeletions with trackDeletions on a valid oversize queue does not rewrite the file', async () => {
    const dir = makeTempDir();
    const filePath = path.join(dir, 'tombstones.json');
    const ids = Array.from({ length: 2_000 }, (_, i) => `id-${i}-` + 'x'.repeat(540));
    const payload = JSON.stringify(ids);
    expect(Buffer.byteLength(payload)).toBeGreaterThan(MAX_TOMBSTONES_BYTES);
    fs.writeFileSync(filePath, payload);
    const before = fs.readFileSync(filePath);
    const store = makeStore({ stubClient: {} });
    trackDeletions(store, dir);

    const kept = await resendDeletions(store, dir, {
      get: async () => ({ version: 1 }),
    });

    expect(kept).toEqual(ids);
    expect(fs.readFileSync(filePath).equals(before)).toBe(true);
  });

  it('13: WHEN trackDeletions ran and tombstones.json is a valid queue over the write cap, DELETE_NOTE_FOREVER for a new id THEN data.notes still has that note, the file bytes are unchanged, and currentProblem() is TOMBSTONE_QUEUE_FULL', () => {
    const dir = makeTempDir();
    const filePath = path.join(dir, 'tombstones.json');
    const ids = Array.from({ length: 120_000 }, (_, i) => 'n' + i);
    const payload = JSON.stringify(ids);
    expect(Buffer.byteLength(payload)).toBeGreaterThan(MAX_TOMBSTONES_BYTES);
    fs.writeFileSync(filePath, payload);
    const before = fs.readFileSync(filePath);

    const store = makeStore({ stubClient: {} });
    store.dispatch({
      type: 'IMPORT_NOTE_WITH_ID',
      noteId: eid('keep-me'),
      note: makeNote('keep-me', 'Keep me'),
    } as A.ActionType);
    trackDeletions(store, dir);
    store.dispatch({ type: 'DELETE_NOTE_FOREVER', noteId: eid('keep-me') } as A.ActionType);

    expect({
      has: store.getState().data.notes.has(eid('keep-me')),
      file: fs.readFileSync(filePath).equals(before),
      notice: currentProblem(),
    }).toEqual({ has: true, file: true, notice: TOMBSTONE_QUEUE_FULL });
  });

  it('14: WHEN trackDeletions ran and tombstones.json is over the read cap, DELETE_NOTE_FOREVER for a new id THEN data.notes still has that note, the file bytes are unchanged, and currentProblem() is TOMBSTONE_QUEUE_UNREADABLE', () => {
    const dir = makeTempDir();
    const filePath = path.join(dir, 'tombstones.json');
    const payload = JSON.stringify(['x'.repeat(MAX_TOMBSTONES_READ_BYTES)]);
    expect(Buffer.byteLength(payload)).toBeGreaterThan(MAX_TOMBSTONES_READ_BYTES);
    fs.writeFileSync(filePath, payload);
    const before = fs.readFileSync(filePath);

    const store = makeStore({ stubClient: {} });
    store.dispatch({
      type: 'IMPORT_NOTE_WITH_ID',
      noteId: eid('keep-me'),
      note: makeNote('keep-me', 'Keep me'),
    } as A.ActionType);
    trackDeletions(store, dir);
    store.dispatch({ type: 'DELETE_NOTE_FOREVER', noteId: eid('keep-me') } as A.ActionType);

    expect({
      has: store.getState().data.notes.has(eid('keep-me')),
      file: fs.readFileSync(filePath).equals(before),
      notice: currentProblem(),
    }).toEqual({ has: true, file: true, notice: TOMBSTONE_QUEUE_UNREADABLE });
  });
});
