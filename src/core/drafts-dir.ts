import { join } from 'node:path';

// The open account's drafts folder, set by buildStore.
let accountDrafts: string | null = null;

/** buildStore sets `<dataDir>/drafts` for the account it opens; null clears it. */
export function setDraftsDir(dir: string | null): void {
  accountDrafts = dir;
}

/**
 * The drafts folder: the open account's `<dataDir>/drafts`. Before any
 * account is open (tests only) it is `<XDG_STATE_HOME or HOME/.local/state>/snote/drafts`.
 */
export function draftsDir(env: NodeJS.ProcessEnv = process.env): string {
  if (accountDrafts !== null) return accountDrafts;
  const state = env.XDG_STATE_HOME ? env.XDG_STATE_HOME : join(env.HOME ?? '', '.local', 'state');
  return join(state, 'snote', 'drafts');
}
