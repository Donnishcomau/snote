import { activeAccount, setActiveAccountRef } from './active-account';
import { defaultDataDir, keptElsewhereCount } from './token';

// the data root main() resolved (`--data-dir`, else defaultDataDir()).
// The blog files (blog.json, blog-sent.json) live at this root, so the four
// blog sites in src/tui read the directory snote actually started with
// instead of re-deriving the default. null resets to the default.
let root: string | null = null;

export function setDataRoot(dir: string | null): void {
  root = dir;
}

// F237b: the signed-in account (set by Root), so the logout warning can count
// what the OTHER accounts' folders keep. null = no account known (0 kept).
export function setActiveAccount(root: string | null, ownFolder = ''): void {
  setActiveAccountRef(root, ownFolder);
}
export function keptElsewhere(): number {
  const acct = activeAccount();
  return acct === null ? 0 : keptElsewhereCount(acct.root, acct.ownFolder);
}

export function dataRoot(): string {
  return root ?? defaultDataDir();
}
