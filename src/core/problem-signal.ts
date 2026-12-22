/**
 * The one problem signal: a single module-level slot holding the
 * last failure message published by core code, so a write failure that
 * cannot reach the screen by itself still shows up on the notice line.
 * Same shape as the update signal: one stored value, many subscribers,
 * nothing async and no timers. Unlike the update signal, publishing the
 * same message again notifies every listener again.
 */

let current: string | null = null;
let currentInfo = false;
const listeners = new Set<(message: string, info: boolean) => void>();

/**
 * Publish a problem message. Every listener is notified on every
 * publish, even when the message repeats the current one. A listener
 * that throws is ignored so the rest still run, and every run of
 * whitespace in the message (newlines included) is folded to one space
 * so the notice line stays on a single row.
 */
export function publishProblem(message: string): void {
  emit(message, false);
}

/**
 * #89: publish a message that is not a failure (a draft was restored). Same
 * slot and listeners as publishProblem; listeners get `info` = true and the
 * notice line draws it in the info style, not the error style.
 */
export function publishInfo(message: string): void {
  emit(message, true);
}

function notify(line: string, info: boolean, cleared = false): void {
  for (const listener of listeners as Set<(line: string, info: boolean, cleared?: boolean) => void>) {
    try {
      listener(line, info, ...(cleared ? [true] as const : []));
    } catch {
      // one bad listener must not stop the rest
    }
  }
}

function emit(message: string, info: boolean): void {
  const line = message.replace(/\s+/g, ' ');
  current = line;
  currentInfo = info;
  notify(line, info);
}

/**
 * The current message, or `null` when nothing has been published.
 * Returns the message once, then null: a reader that takes it clears it.
 */
export function currentProblem(): string | null {
  const taken = current;
  current = null;
  currentInfo = false;
  return taken;
}

/** #89: true when the stored message was published with publishInfo. Read it before currentProblem(). */
export function currentProblemIsInfo(): boolean {
  return current !== null && currentInfo;
}

/** Subscribe to problems; returns the unsubscribe function. A clear passes `cleared`. */
export function onProblem(listener: (message: string, info: boolean, cleared?: boolean) => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/**
 * #655: a new session starts without the last session's notice; the listeners stay.
 * #1441: listeners are notified so a mounted notice drops. `only` clears just that exact line
 * and sends that text so the TUI can leave a different screen notice (save, export, update).
 * A bare call still clears everything (#655).
 */
export function clearProblem(only?: string): void {
  if (only !== undefined && current !== only) return;
  const line = only !== undefined ? only : '';
  current = null;
  currentInfo = false;
  notify(line, false, true);
}

/** Tests only: clear the stored value and every listener. */
export function resetProblemSignal(): void {
  current = null;
  currentInfo = false;
  listeners.clear();
}

/**
 * The message for a caught failure: `code` when the error carries a
 * string one (an `EISDIR` from `fs`), the `message` of an Error, and the
 * `String` of anything else.
 */
export function problemText(label: string, err: unknown): string {
  if (typeof err === 'object' && err !== null && typeof (err as { code?: unknown }).code === 'string') {
    return `${label}: ${(err as { code: string }).code}`;
  }
  if (err instanceof Error) {
    return `${label}: ${err.message}`;
  }
  return `${label}: ${String(err)}`;
}
