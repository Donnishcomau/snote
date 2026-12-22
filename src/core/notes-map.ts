/**
 * #1140/#1141/#1155: O(1) persistent reverse-delta Map for Redux `state.data.notes`.
 *
 * The head snapshot owns the live backing Map directly, so reads and iteration run at
 * native Map speed. Each `withSet`/`withDelete` updates the live Map in place, hands it
 * to the new head snapshot, and turns the previous snapshot into a one-entry reverse
 * delta pointing forward to the new head. When a head has an active iterator (`pinned`),
 * is inside `forEach` (`forEachDepth > 0`), or reaches `MAX_CHAIN_DEPTH`, the update
 * copies `core` onto a fresh head (`chainDepth = 0`) so live iterators stay isolated
 * and any retained older snapshot pins at most `MAX_CHAIN_DEPTH` delta nodes.
 */
const MAX_DELTA_WALK = 16;
export const MAX_CHAIN_DEPTH = 512;

export class NotesMap<K, V> extends Map<K, V> {
  private core: Map<K, V> | null;
  private next: NotesMap<K, V> | null = null;
  private deltaKey: K | undefined = undefined;
  private deltaHad = false;
  private deltaVal: V | undefined = undefined;
  private chainDepth: number;
  private pinned = false;
  private forEachDepth = 0;

  private constructor(core: Map<K, V>, chainDepth = 0) {
    super();
    this.core = core;
    this.chainDepth = chainDepth;
  }

  /** Adopt a plain Map once (defensive copy) or pass through an existing NotesMap. */
  static from<K, V>(source: Map<K, V>): NotesMap<K, V> {
    if (source instanceof NotesMap) return source;
    return new NotesMap(new Map(source));
  }

  private materialize(): Map<K, V> {
    if (this.core !== null) return this.core;
    const chain: NotesMap<K, V>[] = [];
    let cur: NotesMap<K, V> = this;
    while (cur.core === null) {
      chain.push(cur);
      cur = cur.next!;
    }
    const copy = new Map(cur.core);
    for (let i = chain.length - 1; i >= 0; i--) {
      const node = chain[i];
      if (node.deltaHad) copy.set(node.deltaKey!, node.deltaVal!);
      else copy.delete(node.deltaKey!);
    }
    this.core = copy;
    this.next = null;
    this.deltaKey = undefined;
    this.deltaVal = undefined;
    this.pinned = true;
    return copy;
  }

  withSet(key: K, value: V): NotesMap<K, V> {
    const core = this.core ?? this.materialize();
    if (core.has(key) && Object.is(core.get(key), value)) return this;
    if (this.pinned || this.forEachDepth > 0 || this.chainDepth >= MAX_CHAIN_DEPTH) {
      const copy = new Map(core);
      copy.set(key, value);
      return new NotesMap(copy);
    }
    const had = core.has(key);
    const prev = core.get(key);
    core.set(key, value);
    const head = new NotesMap(core, this.chainDepth + 1);
    this.core = null;
    this.next = head;
    this.deltaKey = key;
    this.deltaHad = had;
    this.deltaVal = prev;
    this.chainDepth = 0;
    return head;
  }

  withDelete(key: K): NotesMap<K, V> {
    const core = this.core ?? this.materialize();
    if (!core.has(key)) return this;
    if (this.pinned || this.forEachDepth > 0 || this.chainDepth >= MAX_CHAIN_DEPTH) {
      const copy = new Map(core);
      copy.delete(key);
      return new NotesMap(copy);
    }
    const prev = core.get(key);
    core.delete(key);
    const head = new NotesMap(core, this.chainDepth + 1);
    this.core = null;
    this.next = head;
    this.deltaKey = key;
    this.deltaHad = true;
    this.deltaVal = prev;
    this.chainDepth = 0;
    return head;
  }

  override set(_key: K, _value: V): this {
    throw new TypeError('NotesMap is immutable; use withSet/withDelete');
  }

  override delete(_key: K): boolean {
    throw new TypeError('NotesMap is immutable; use withSet/withDelete');
  }

  override clear(): void {
    throw new TypeError('NotesMap is immutable; use withSet/withDelete');
  }

  override get size(): number {
    return (this.core ?? this.materialize()).size;
  }

  override get(key: K): V | undefined {
    if (this.core !== null) return this.core.get(key);
    let cur: NotesMap<K, V> = this;
    for (let steps = 0; cur.core === null && steps < MAX_DELTA_WALK; steps++) {
      if (Object.is(cur.deltaKey, key) || cur.deltaKey === key) {
        return cur.deltaHad ? cur.deltaVal : undefined;
      }
      cur = cur.next!;
    }
    return cur.core !== null ? cur.core.get(key) : this.materialize().get(key);
  }

  override has(key: K): boolean {
    if (this.core !== null) return this.core.has(key);
    let cur: NotesMap<K, V> = this;
    for (let steps = 0; cur.core === null && steps < MAX_DELTA_WALK; steps++) {
      if (Object.is(cur.deltaKey, key) || cur.deltaKey === key) {
        return cur.deltaHad;
      }
      cur = cur.next!;
    }
    return cur.core !== null ? cur.core.has(key) : this.materialize().has(key);
  }

  override entries(): MapIterator<[K, V]> {
    const core = this.core ?? this.materialize();
    this.pinned = true;
    return core.entries();
  }

  override keys(): MapIterator<K> {
    const core = this.core ?? this.materialize();
    this.pinned = true;
    return core.keys();
  }

  override values(): MapIterator<V> {
    const core = this.core ?? this.materialize();
    this.pinned = true;
    return core.values();
  }

  override [Symbol.iterator](): MapIterator<[K, V]> {
    const core = this.core ?? this.materialize();
    this.pinned = true;
    return core[Symbol.iterator]();
  }

  override forEach(callbackfn: (value: V, key: K, map: Map<K, V>) => void, thisArg?: unknown): void {
    const core = this.core ?? this.materialize();
    this.forEachDepth++;
    try {
      core.forEach((v, k) => callbackfn.call(thisArg, v, k, this));
    } finally {
      this.forEachDepth--;
    }
  }
}
