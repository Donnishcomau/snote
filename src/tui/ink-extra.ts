// #819: non-Text Ink hooks for lazy chunks (Login's useStdin, Confirm's useReadGate; plus one-file bundle TextArea bridge).
// Root imports Ink statically and hands them over at load; Text stays in src/tui/ink-host.ts.
import type * as Ink from 'ink';
import type { ReadGateRole } from './read-gate';

export type ExtraInkParts = Pick<typeof Ink, 'useStdin'> & {
  useReadGate: (role: ReadGateRole) => void;
};
const EXTRA_SYM = Symbol.for('snote.extraInk');
const host = globalThis as Record<symbol, ExtraInkParts | undefined>;
export let extraInk: ExtraInkParts = host[EXTRA_SYM] as ExtraInkParts;
export function setExtraInk(parts: ExtraInkParts): void {
  extraInk = parts;
  host[EXTRA_SYM] = parts;
}
export let taMod: unknown;
export function setTaMod(mod: unknown): void {
  taMod = mod;
}
