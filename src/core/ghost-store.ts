import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

import { problemText, publishProblem } from './problem-signal';
import { secureMkdir, secureWriteFileSync } from './secure-fs';

// GhostStore interface matching vendor/simplenote/state/simperium/functions/in-memory-ghost.ts
interface Ghost<U> {
  key: string;
  version: number;
  data: U;
}

interface GhostStore<U> {
  getChangeVersion(): Promise<string>;
  setChangeVersion(version: string): Promise<void>;
  get(entityId: string): Promise<Ghost<U>>;
  put(entityId: string, version: number, data: U): Promise<Ghost<U>>;
  remove(entityId: string): Promise<Ghost<U>>;
  eachGhost(iterator: (ghost: Ghost<U>) => void): void;
}

interface GhostFileEntry {
  key: string;
  version: number;
  data: unknown;
}

interface GhostFile {
  version: number;
  cv: string;
  ghosts: GhostFileEntry[];
}

// burst of puts (first sync of a large account) coalesces
// into one file write; 100 ms window after the last write on disk.
const COALESCE_WINDOW_MS = 100;

// #895: each sign-out (token.ts logoutNow and forcedSignOut) ends the writes of every ghost store made before it
let logoutSweeps = 0;
export function endGhostWrites(): void {
  logoutSweeps += 1;
}

export class FileGhostStore<U> implements GhostStore<U> {
  private readonly dir: string;
  private readonly filePath: string;
  private cv: string;
  private ghosts: Map<string, Ghost<U>>;
  // coalescing state.
  private lastWrite = 0;
  private timer: NodeJS.Timeout | null = null;
  private _dirExists = false; // OMARCHY: boundary cast
  private readonly sweepsAtStart = logoutSweeps;
  // #1127: set while the start-up hand-off holds notes (src/core/requeue.ts); see gate()
  private before: (() => void) | null = null;

  constructor(dir: string, bucketName: string) {
    this.dir = dir;
    this.filePath = join(dir, `ghosts-${bucketName}.json`);
    this.cv = '';
    this.ghosts = new Map();
    // #895: a folder that exists now stays removed once a sign-out removes it, also for a bucket with no ghost file yet
    this._dirExists = existsSync(this.dir); // OMARCHY: boundary cast

    if (existsSync(this.filePath)) {
      try {
        const raw = readFileSync(this.filePath, 'utf8');
        const file: GhostFile = JSON.parse(raw);
        if (file.version !== 1) {
          return;
        }
        this.cv = file.cv ?? '';
        for (const entry of file.ghosts) {
          this.ghosts.set(entry.key, {
            key: entry.key,
            version: entry.version,
            data: entry.data as U,
          });
        }
      } catch {
        // Invalid JSON or other error — treat as empty
      }
    }
  }

  private persist(): void {
    if (this.sweepsAtStart !== logoutSweeps) return; // #895: signed out by a logout sweep
    // OMARCHY: boundary cast
    if (!existsSync(this.dir)) {
      if (this._dirExists) {
        // dir existed before but was wiped (e.g. logout); stay silent.
        return;
      }
      secureMkdir(this.dir);
      this._dirExists = true;
    }
    const file: GhostFile = {
      version: 1,
      cv: this.cv,
      // Every entry stored in this.ghosts is constructed here (constructor / put)
      // with the exact `{ key, version, data }` shape, so serialize directly
      // without cloning each entry.
      ghosts: Array.from(this.ghosts.values()),
    };
    this.before?.(); // #1127: state.json first (#657b); a throw here leaves this file as it was
    secureWriteFileSync(this.filePath, JSON.stringify(file));
    this._dirExists = true;
  }

  /**
   * #1127: while `before` is set, it runs ahead of every write of this file. #1155: a change version
   * set within 100 ms of the last write shares one delayed write with the puts whether or not the gate is
   * set. A chain of catch-up changes then costs one ghost write per 100 ms, not one each per change. The
   * pair on disk only moves forward together (ghosts with their cv in one file), so a stop inside the window
   * restarts from the last pair and the catch-up brings the rest again.
   * proof: test/integration/change-frame-cost-saves.test.ts, test/core/ghost-store-batch.test.ts tests 2, 7 and 8
   */
  gate(before: (() => void) | null): void {
    this.before = before;
  }

  // a lone write goes at once; writes within 100 ms of the last write on disk share ONE delayed write.
  private soon(): void {
    if (this.timer !== null) return;
    if (Date.now() - this.lastWrite >= COALESCE_WINDOW_MS) {
      this.writeNow();
      return;
    }
    this.timer = setTimeout(() => {
      this.timer = null;
      try {
        // a wiped data dir (logout) must never be
        // resurrected by a delayed write, and must never throw.
        if (existsSync(this.filePath)) {
          this.persist();
          this.lastWrite = Date.now();
        }
      } catch {
        // ignore: the dir is gone
      }
    }, COALESCE_WINDOW_MS);
    this.timer.unref();
  }

  // write everything now, cancelling any delayed write.
  private writeNow(): void {
    if (this.timer !== null) {
      clearTimeout(this.timer);
      this.timer = null;
    }
    try {
      this.persist();
      this.lastWrite = Date.now();
    } catch (err) {
      // A failed write (EACCES, ENOSPC, EISDIR) is shown on the notice
      // line instead of crashing sync; the in-memory ghosts stay, so the
      // next write retries the same content.
      publishProblem(problemText('could not save sync state', err));
    }
  }

  getChangeVersion(): Promise<string> {
    return Promise.resolve(this.cv);
  }

  setChangeVersion(version: string): Promise<void> {
    this.cv = version;
    // ghosts and cv live in one file. A delayed write therefore leaves an older
    // pair on disk (harmless: catch-up brings the rest). A newer cv with older
    // ghosts would skip catch-up; persist() writes no such pair. #1155: the
    // same 100 ms window as put, not only while gate() is set ( / #1127).
    // proof: test/core/ghost-store-batch.test.ts tests 2, 7 and 8; test/integration/change-frame-cost-saves.test.ts d
    this.soon();
    return Promise.resolve();
  }

  get(entityId: string): Promise<Ghost<U>> {
    const ghost = this.ghosts.get(entityId);
    if (ghost) {
      return Promise.resolve(ghost);
    }
    return Promise.resolve({ key: entityId, version: 0, data: {} as U });
  }

  put(entityId: string, version: number, data: U): Promise<Ghost<U>> {
    const ghost: Ghost<U> = { key: entityId, version, data };
    this.ghosts.set(entityId, ghost);
    // a lone put writes at once; puts within 100 ms of the
    // last write on disk share ONE delayed write (the sync library calls
    // put once per note while indexing).
    this.soon();
    return Promise.resolve(ghost);
  }

  remove(entityId: string): Promise<Ghost<U>> {
    const ghost = this.ghosts.get(entityId);
    this.ghosts.delete(entityId);
    // removals are never delayed.
    this.writeNow();
    return Promise.resolve(ghost ?? { key: entityId, version: 0, data: {} as U });
  }

  eachGhost(iterator: (ghost: Ghost<U>) => void): void {
    this.ghosts.forEach((ghost) => iterator(ghost));
  }

  flush(): Promise<void> {
    // flush writes everything at once.
    this.writeNow();
    return Promise.resolve();
  }

  flushPending(): void {
    if (this.timer !== null) this.writeNow();
  }
}
