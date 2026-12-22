#!/usr/bin/env node
import { createRequire as __cr } from 'node:module';
const require = __cr(import.meta.url);
import {
  afterNextSave
} from "./chunk-S6EX7GRT.js";

// src/core/editor-state.ts
var handedBack = [];
var remover = null;
var editing = null;
var creating = null;
function expectNote(noteId, newNote = null) {
  editing = noteId;
  creating = newNote;
}
function takeExpectedNote() {
  const out = { editing, creating };
  editing = null;
  creating = null;
  return out;
}
function handBackDraft(folder, removeDrafts) {
  remover = removeDrafts;
  handedBack.push(folder);
}
function releaseDraftsAfterSave() {
  const drafts = handedBack;
  handedBack = [];
  const fn = remover;
  if (drafts.length > 0 && fn) afterNextSave(() => fn(drafts));
}

export {
  expectNote,
  takeExpectedNote,
  handBackDraft,
  releaseDraftsAfterSave
};
