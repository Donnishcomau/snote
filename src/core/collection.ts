import type { Note, Tag, TagName, TagHash, Collection } from '@vendor/types';
import { tagHashOf } from '@vendor/utils/tag-hash';
import isEmailTag from '@vendor/utils/is-email-tag';
import type * as A from '@vendor/state/action-types';
import { sanitizeForTerminal } from './sanitize';

/**
 * Return an ordered list of tag names for the tags pane.
 *
 * Sorted by `index` ascending (tags without `index` come after all
 * tagged ones), ties and the rest by `name.localeCompare`.
 * Returns a new array; the Map is never mutated.
 */
export function tagRows(tags: Map<TagHash, Tag>): TagName[] {
  return tagRowsStored(tags).map(
    // OMARCHY: boundary cast — TagName is a branded string and the
    // sanitize result is a plain string with identical runtime shape.
    // proof: test/core/sanitize.test.tsx
    (name) => sanitizeForTerminal(name) as TagName
  );
}

/**
 * Return the stored (raw) tag names in exactly the same order as
 * `tagRows`, without the display sanitising. Actions that address a tag
 * (open, rename, delete, move) must use these names: a stored name may
 * hold control characters or an emoji selector, and `tagHashOf` of the
 * sanitised form would not match the note's tag.
 */
export function tagRowsStored(tags: Map<TagHash, Tag>): TagName[] {
  const arr: Tag[] = [];
  tags.forEach((tag) => {
    if (typeof tag?.name === 'string' && tag.name !== '' && !isEmailTag(tag.name)) arr.push(tag);
  });
  arr.sort((a, b) => {
    const aIdx = a.index ?? Infinity;
    const bIdx = b.index ?? Infinity;
    if (aIdx !== bIdx) return aIdx - bIdx;
    return a.name.localeCompare(b.name);
  });
  // OMARCHY: boundary cast — TagName is a branded string; the stored name
  // is a plain string with identical runtime shape.
  return arr.map((tag) => tag.name as TagName);
}

/**
 * Whether `note` belongs to the given `collection`.
 *
 * - `all` / `trash`  → always `true`
 * - `untagged`       → `note.tags.length === 0`
 * - `tag`            → when `hasQuery` is true the filter is ignored
 *   (return `true`); otherwise whether one of the note's tag names has
 *   the same hash as `collection.tagName`.
 */
export function inCollection(
  note: Note,
  collection: Collection,
  hasQuery: boolean = false,
  tagHash?: TagHash,
): boolean {
  if (collection.type === 'all' || collection.type === 'trash') {
    return true;
  }

  if (collection.type === 'untagged') {
    return note.tags.length === 0;
  }

  // collection.type === 'tag'
  if (hasQuery) {
    return true;
  }

  const tags = note.tags;
  if (tags.length === 0) {
    return false;
  }

  const hash = tagHash ?? tagHashOf(collection.tagName);
  for (let i = 0; i < tags.length; i++) {
    if (tagHashOf(tags[i]) === hash) {
      return true;
    }
  }
  return false;
}

/**
 * Build a reusable predicate for filtering many notes against `collection`,
 * hashing `collection.tagName` once instead of once per note.
 */
export function collectionPredicate(
  collection: Collection,
  hasQuery: boolean = false,
): (note: Note) => boolean {
  if (collection.type === 'all' || collection.type === 'trash') {
    return () => true;
  }

  if (collection.type === 'untagged') {
    return (note) => note.tags.length === 0;
  }

  if (hasQuery) {
    return () => true;
  }

  const hash = tagHashOf(collection.tagName);
  return (note) => {
    const tags = note.tags;
    for (let i = 0; i < tags.length; i++) {
      if (tagHashOf(tags[i]) === hash) {
        return true;
      }
    }
    return false;
  };
}

/**
 * Return the `REORDER_TAG` actions needed to move `tagName` one position
 * up (`delta === -1`) or down (`delta === 1`) within the ordered `rows`.
 *
 * Returns an empty array when the tag is not found, would move off the
 * ends, or `rows` is empty.  Otherwise copies `rows`, swaps the two
 * positions, and returns one `REORDER_TAG` action per row so that the
 * caller can dispatch them in order.
 */
export function moveTagActions(
  rows: TagName[],
  tagName: TagName,
  delta: -1 | 1,
): A.ActionType[] {
  const targetHash = tagHashOf(tagName);
  const i = rows.findIndex(
    (name) => tagHashOf(name) === targetHash,
  );

  if (i === -1) {
    return [];
  }

  const j = i + delta;

  if (j < 0 || j >= rows.length) {
    return [];
  }

  const copy = [...rows];
  [copy[i], copy[j]] = [copy[j], copy[i]];

  return copy.map((name, k) => ({
    type: 'REORDER_TAG',
    tagName: name,
    newIndex: k,
  }));
}
