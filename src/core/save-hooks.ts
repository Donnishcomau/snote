// #819: save-completion callback list, split from persistence.ts so lazy editor chunks do not pull persistence into __esm.
const afterSave: Array<() => void> = [];
let saverStopped = false;

export function setSaverStopped(stopped: boolean): void {
  saverStopped = stopped;
}

export function takeAfterSave(): Array<() => void> {
  return afterSave.splice(0);
}

export function clearAfterSave(): void {
  afterSave.length = 0;
}

/**
 * Run *fn* once, after the next successful save of state.json by
 * persistOnChange. Register it after the dispatch whose result must be on
 * disk: that save holds the dispatched change.
 */
export function afterNextSave(fn: () => void): void {
  if (saverStopped) return; // #895: a step handed in after the stop waits for no save (a later save may be another account's), so a draft folder it would remove stays
  afterSave.push(fn);
}

/** Tests only (#97): how many callbacks wait for the next successful save. */
export function afterSaveCount(): number {
  return afterSave.length;
}
