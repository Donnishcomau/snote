#!/usr/bin/env node
import { createRequire as __cr } from 'node:module';
const require = __cr(import.meta.url);

// vendor/simplenote/utils/tag-hash.ts
var ASCII_LOWER_TAG = /^[a-z0-9]+$/;
var ASCII_ALNUM_TAG = /^[A-Za-z0-9]+$/;
var tagHashOf = (tagName) => {
  if (ASCII_LOWER_TAG.test(tagName)) return tagName;
  if (ASCII_ALNUM_TAG.test(tagName)) return tagName.toLowerCase();
  const normalized = tagName.normalize("NFC");
  const lowercased = normalized.toLocaleLowerCase("en-US");
  const encoded = encodeURIComponent(lowercased.replace(new RegExp("\\p{Cs}", "gu"), "\uFFFD"));
  return encoded.replace(
    /[!'()*\-_~.]/g,
    (c) => "%" + c.charCodeAt(0).toString(16).toUpperCase()
  );
};
var tagNameOf = (tagHash) => decodeURIComponent(tagHash);
var withTag = (tags, tag) => {
  const hash = tagHashOf(tag);
  const tagAt = tags.findIndex((tagName) => tagHashOf(tagName) === hash);
  return tagAt > -1 ? tags : [...tags, tag];
};
var withoutTag = (tags, tag) => {
  const hash = tagHashOf(tag);
  for (const tagName of tags) {
    if (tagHashOf(tagName) === hash) {
      return tags.filter((tagName2) => tagHashOf(tagName2) !== hash);
    }
  }
  return tags;
};

export {
  tagHashOf,
  tagNameOf,
  withTag,
  withoutTag
};
