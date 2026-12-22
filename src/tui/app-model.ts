import type { Note, EntityId } from '@vendor/types';
import { noteTitleAndPreview } from '@vendor/utils/note-utils';

type Entry = { id: EntityId; note: Note };

let collatorCompare: ((a: string, b: string) => number) | undefined;

function sortBucket(
  list: Entry[],
  sortType: string,
  sortReversed: boolean,
): Entry[] {
  if (list.length <= 1) return list;

  if (sortType === 'alphabetical') {
    const compare = (collatorCompare ??= new Intl.Collator().compare);
    const keyed = new Array<{ entry: Entry; title: string }>(list.length);
    for (let i = 0; i < list.length; i++) {
      const entry = list[i];
      keyed[i] = { entry, title: noteTitleAndPreview(entry.note).title };
    }
    keyed.sort((a, b) => {
      const cmp = compare(a.title, b.title);
      if (cmp === 0) return compare(a.entry.id, b.entry.id);
      return sortReversed ? -cmp : cmp;
    });
    for (let i = 0; i < keyed.length; i++) {
      list[i] = keyed[i].entry;
    }
    return list;
  }

  const isCreation = sortType === 'creationDate';
  list.sort((a, b) => {
    const comparison = isCreation
      ? b.note.creationDate - a.note.creationDate
      : b.note.modificationDate - a.note.modificationDate;
    if (comparison === 0) {
      return a.id.localeCompare(b.id);
    }
    return sortReversed ? -comparison : comparison;
  });
  return list;
}

/**
 * Sort note entries according to settings: pinned first, then by sort type.
 */
export function sortEntries(
  entries: Entry[],
  sortType: string,
  sortReversed: boolean,
  inTrash: boolean
): Entry[] {
  const pinned: Entry[] = [];
  const plain: Entry[] = [];

  for (let i = 0; i < entries.length; i++) {
    const entry = entries[i];
    if (Boolean(entry.note.deleted) !== inTrash) continue;
    if (entry.note.systemTags.includes('pinned')) {
      pinned.push(entry);
    } else {
      plain.push(entry);
    }
  }

  sortBucket(pinned, sortType, sortReversed);
  sortBucket(plain, sortType, sortReversed);

  if (pinned.length === 0) return plain;
  if (plain.length === 0) return pinned;
  return pinned.concat(plain);
}
