/**
 * #1081 (#434 B2): the running snote's own file. In a bun-compiled program `process.argv[1]` is the virtual entry
 * `/$bunfs/root/<name>` and `process.execPath` is the real program file; under Node `process.argv[1]` is the entry
 * file. A leaf module (no imports), so the lazy chunks that use it (install-kind, direct-download, release-check-cli)
 * share a few bytes instead of each other.
 * proof: test/core/install-kind.test.ts (#1081)
 */
const BUNFS = '/$bunfs/';

/** The entry is a compiled program's virtual entry (starts with `/$bunfs/`). */
export function isCompiledEntry(argv1: string | undefined): boolean {
  return argv1 !== undefined && argv1.startsWith(BUNFS);
}

/** The running snote's file: `execPath` for a compiled program, else the entry itself. */
export function selfEntry(argv1: string | undefined, execPath: string): string | undefined {
  return isCompiledEntry(argv1) ? execPath : argv1;
}

/** The running snote's own file: selfEntry of this process. */
export function ownEntry(): string | undefined {
  return selfEntry(process.argv[1], process.execPath);
}
