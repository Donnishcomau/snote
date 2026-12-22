import type { Note, TagName, TagHash } from '@vendor/types';
import { getTerms } from '@vendor/utils/filter-notes';
import { tagHashOf } from '@vendor/utils/tag-hash';

type ParsedQuery = { terms: string[]; tags: Set<TagHash> };

const TAG_TOKEN_PATTERN = /(?:\btag:)([^\s,]+)/g;
const UNTAGGED_HASH = 'untagged' as TagHash; // OMARCHY: boundary cast

export function parseQuery(query: string): ParsedQuery {
  const tags = new Set<TagHash>();
  const terms = getTerms(query).map((t) => t.toLocaleLowerCase());

  // Collect tag hashes from tag: tokens
  for (const match of query.matchAll(TAG_TOKEN_PATTERN)) {
    tags.add(tagHashOf(match[1] as TagName)); // OMARCHY: boundary cast
  }

  return { terms, tags };
}

export function matchParsed(note: Note, parsed: ParsedQuery): boolean {
  // (a) evaluate tags first to avoid lowercasing note.content when tags reject or terms are empty
  if (parsed.tags.size > 0) {
    if (parsed.tags.has(UNTAGGED_HASH)) {
      if (note.tags.length !== 0) {
        return false;
      }
    } else {
      const noteTags = note.tags;
      if (noteTags.length === 0) {
        return false;
      }
      for (const tagHash of parsed.tags) {
        let matches = false;
        for (let i = 0; i < noteTags.length; i++) {
          if (tagHashOf(noteTags[i]) === tagHash) {
            matches = true;
            break;
          }
        }
        if (!matches) {
          return false;
        }
      }
    }
  }

  // (b) every term must be a substring of note.content (lowercased)
  if (parsed.terms.length > 0) {
    const contentLower = (note.content ?? '').toLocaleLowerCase();
    for (let i = 0; i < parsed.terms.length; i++) {
      if (!contentLower.includes(parsed.terms[i])) {
        return false;
      }
    }
  }

  return true;
}

export function matchNote(note: Note, query: string): boolean {
  return matchParsed(note, parseQuery(query));
}

export function filterNotes(notes: Note[], query: string): Note[] {
  const parsed = parseQuery(query);
  if (parsed.tags.size === 0 && parsed.terms.length === 0) {
    return notes.slice();
  }
  return notes.filter((note) => matchParsed(note, parsed));
}
