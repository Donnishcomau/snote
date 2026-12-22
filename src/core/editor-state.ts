// #819: lightweight sync state shared between app-actions.ts and the lazy src/core/editor.ts chunk.
import { afterNextSave } from './save-hooks';

type NewNoteTarget = { id: string; onWrite: (text: string) => void };
type DraftRemover = (folders: string[]) => void;

let handedBack: string[] = [];
let remover: DraftRemover | null = null;
let editing: string | null = null;
let creating: NewNoteTarget | null = null;

export function expectNote(noteId: string | null, newNote: NewNoteTarget | null = null): void {
  editing = noteId;
  creating = newNote;
}

export function takeExpectedNote(): { editing: string | null; creating: NewNoteTarget | null } {
  const out = { editing, creating };
  editing = null;
  creating = null;
  return out;
}

export function handBackDraft(folder: string, removeDrafts: DraftRemover): void {
  remover = removeDrafts;
  handedBack.push(folder);
}

export function releaseDraftsAfterSave(): void {
  const drafts = handedBack;
  handedBack = [];
  const fn = remover;
  if (drafts.length > 0 && fn) afterNextSave(() => fn(drafts));
}
