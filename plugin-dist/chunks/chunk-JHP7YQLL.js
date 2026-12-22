#!/usr/bin/env node
import { createRequire as __cr } from 'node:module';
const require = __cr(import.meta.url);

// src/core/crash-ring.ts
var MAX_KEY_EVENTS = 20;
function pushKeyEvent(ring, event) {
  const newRing = [...ring, event];
  if (newRing.length > MAX_KEY_EVENTS) {
    return newRing.slice(newRing.length - MAX_KEY_EVENTS);
  }
  return newRing;
}
function sessionSnapshot(state, keys, term) {
  const noteLengths = [];
  state.data.notes.forEach((note) => {
    noteLengths.push((note.content ?? "").length);
  });
  return {
    version: term.version,
    terminal: `${term.columns}x${term.rows}`,
    noteCount: state.data.notes.size,
    noteLengths,
    tagCount: state.data.tags.size,
    collectionType: state.ui.collection.type,
    keys
  };
}

export {
  MAX_KEY_EVENTS,
  pushKeyEvent,
  sessionSnapshot
};
