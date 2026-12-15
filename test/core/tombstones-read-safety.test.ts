import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';
import { describe, it, expect, afterEach } from 'vitest';

import { loadTombstones, saveTombstones, MAX_TOMBSTONES_BYTES } from '../../src/core/tombstones.js';

const made: string[] = [];

function makeTempDir(): string {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'snote-tomb-safe-'));
  made.push(d);
  return d;
}

describe('tombstones read safety', () => {
  afterEach(() => {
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

  it('5: oversized file (> MAX_TOMBSTONES_BYTES) returns []', () => {
    const dir = makeTempDir();
    const payload = JSON.stringify(Array.from({ length: 120_000 }, (_, i) => 'n' + i));
    expect(Buffer.byteLength(payload)).toBeGreaterThan(MAX_TOMBSTONES_BYTES);
    fs.writeFileSync(path.join(dir, 'tombstones.json'), payload);
    expect(loadTombstones(dir)).toEqual([]);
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
});