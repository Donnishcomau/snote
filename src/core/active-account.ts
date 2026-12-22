// F237b / #1153: active signed-in account holder, kept free of token.ts imports so Help's lazy chunk
// can read it without pulling token.ts out of snote-main.js.
let account: { root: string; ownFolder: string } | null = null;

export function setActiveAccountRef(root: string | null, ownFolder = ''): void {
  account = root === null ? null : { root, ownFolder };
}

export function activeAccount(): { root: string; ownFolder: string } | null {
  return account;
}
