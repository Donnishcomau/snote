// OMARCHY: modified for snote from Automattic's simplenote-electron (GPLv2); see NOTICE (2026-10-28).
import type * as T from '../types';

export const MAX_TAG_HASH_LENGTH = 256;

const ASCII_LOWER_TAG = /^[a-z0-9]+$/; // OMARCHY: fast-path already-normalized ASCII lowercase tags
const ASCII_ALNUM_TAG = /^[A-Za-z0-9]+$/; // OMARCHY: fast-path ASCII alphanumeric tags

export const tagHashOf = (tagName: T.TagName): T.TagHash => {
  if (ASCII_LOWER_TAG.test(tagName)) return tagName as unknown as T.TagHash; // OMARCHY: identical to NFC + en-US lower + encodeURIComponent
  if (ASCII_ALNUM_TAG.test(tagName)) return tagName.toLowerCase() as T.TagHash; // OMARCHY: identical to NFC + en-US lower + encodeURIComponent

  const normalized = tagName.normalize('NFC');
  const lowercased = normalized.toLocaleLowerCase('en-US');
  const encoded = encodeURIComponent(lowercased.replace(/\p{Cs}/gu, '\uFFFD')); // OMARCHY: a lone surrogate half hashes as U+FFFD

  return encoded.replace(
    /[!'()*\-_~.]/g,
    (c) => '%' + c.charCodeAt(0).toString(16).toUpperCase()
  ) as T.TagHash;
};

export const tagNameOf = (tagHash: T.TagHash): T.TagName =>
  decodeURIComponent(tagHash) as T.TagName;

export const withTag = (tags: T.TagName[], tag: T.TagName): T.TagName[] => {
  const hash = tagHashOf(tag);
  const tagAt = tags.findIndex((tagName) => tagHashOf(tagName) === hash);
  return tagAt > -1 ? tags : [...tags, tag];
};

export const withoutTag = (tags: T.TagName[], tag: T.TagName): T.TagName[] => {
  const hash = tagHashOf(tag);

  for (const tagName of tags) {
    if (tagHashOf(tagName) === hash) {
      return tags.filter((tagName) => tagHashOf(tagName) !== hash);
    }
  }

  return tags;
};
