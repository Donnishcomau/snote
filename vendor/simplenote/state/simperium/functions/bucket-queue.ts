// OMARCHY: modified for snote from Automattic's simplenote-electron (GPLv2); see NOTICE (2026-12-13).
import debugFactory from 'debug';
import type { Bucket, EntityId } from 'simperium';

export class BucketQueue<BucketName, EntityType> {
  log: ReturnType<typeof debugFactory>;
  bucket: Bucket<BucketName, EntityType>;
  queue: Map<EntityId, number>;
  runTimer: ReturnType<typeof setTimeout> | null = null;
  private min: number | null = null; // OMARCHY: #1146 a lower bound on the earliest due time, so add() does not walk the queue; null: walk once
  private cursor: Iterator<[EntityId, number]> | null = null; // OMARCHY: #1432 keep the Map iterator across runs; restart after add

  constructor(bucket: Bucket<BucketName, EntityType>) {
    this.bucket = bucket;
    this.log = debugFactory(`bucket-queue:${bucket.name}`);
    this.queue = new Map();

    // we should be able to send changes as soon as indexing is done
    // so reschedule to cull the 1s delay normally set when indexing
    bucket.on('index', () => this.schedule());
    window.addEventListener('online', () => this.schedule());
  }

  add(entityId: EntityId, deadline: number): void {
    const existingDeadline = this.queue.get(entityId) ?? Infinity;
    const nextDeadline = Math.min(deadline, existingDeadline);

    this.log(`added "${entityId}" with deadline ${new Date(nextDeadline)}`);

    this.queue.set(entityId, nextDeadline);
    this.min = this.min === null ? null : Math.min(this.min, nextDeadline); // OMARCHY: #1146
    this.cursor = null; // OMARCHY: #1432
    this.schedule();
  }

  has(entityId: EntityId): boolean {
    return this.queue.has(entityId);
  }

  private run(): void {
    this.runTimer = null;
    this.process();
    this.schedule();
  }

  private nextDeadline(): number | null {
    if (this.min !== null) return this.min === Infinity ? null : this.min; // OMARCHY: #1146
    let next = Infinity;
    for (const deadline of this.queue.values()) {
      next = Math.min(next, deadline);
    }
    this.min = next; // OMARCHY: #1146
    return next === Infinity ? null : next;
  }

  private schedule(): void {
    if (this.runTimer) {
      clearTimeout(this.runTimer);
      this.runTimer = null;
    }

    // an empty queue needs no timer; `add()` will reschedule
    const deadline = this.nextDeadline();
    if (deadline === null) {
      return;
    }

    this.runTimer = setTimeout(
      () => this.run(),
      this.bucket.isIndexing || !navigator.onLine
        ? 10000
        : Math.max(0, deadline - Date.now())
    );
  }

  private process(): void {
    if (this.bucket.isIndexing) {
      this.log('skipping processing run because bucket is indexing');
      return;
    }

    if (!navigator.onLine) {
      this.log('skipping processing run because browser is offline');
      return;
    }

    const entityId = this.getNextNote();
    if (null === entityId) {
      this.min = null; // OMARCHY: #1146 nothing was due, so the bound was stale: walk once at the next schedule
      return;
    }

    this.log(`telling bucket to sync ${entityId}`);
    this.queue.delete(entityId);
    this.bucket.touch(entityId).then(() => this.log(`sync'd ${entityId}`));
  }

  private getNextNote(): EntityId | null {
    const now = Date.now();
    if (this.cursor === null) this.cursor = this.queue[Symbol.iterator](); // OMARCHY: #1432
    for (;;) {
      // OMARCHY: #1432
      const step = this.cursor.next(); // OMARCHY: #1432
      if (step.done) {
        this.cursor = null; // OMARCHY: #1432
        return null; // OMARCHY: #1432
      }
      const [entityId, deadline] = step.value; // OMARCHY: #1432
      if (deadline <= now) return entityId; // OMARCHY: #1432
    }
  }
}
