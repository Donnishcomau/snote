// #819: the Ink parts that Help, a screen in its own chunk, uses. App imports Ink statically and hands them over when it
// loads; Help reads them here instead of importing 'ink', so a one-file build (scripts/build.mjs) does not wrap Ink for lazy
// start-up (+23,000 bytes). eslint.text-child.mjs reads a `Text` taken from `ink` here as Ink's own.
import type * as Ink from 'ink';

export type InkParts = Pick<typeof Ink, 'Box' | 'Text' | 'useInput' | 'useIsScreenReaderEnabled'>;
export let ink: InkParts;
export function setInk(parts: InkParts): void {
  ink = parts;
}
