// #199: setup moves its directories (mv_dir) and
// its files (mv_file, 207-A1) through one helper, which refuses a symlinked
// destination and uses `mv -T`, so a symlink that appears at the instant of a
// move never sends the moved entry into the link's target.
// Linux only (GNU mv -T, flock). Each case runs in its own
// mkdtemp sandbox. On a loaded runner set SNOTE_TEST_SPAWN_MS=30000 and add
// --testTimeout=90000.
import { spawnSync } from 'node:child_process';
import { afterEach, describe, expect, it } from 'vitest';
import { chmodSync, existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, symlinkSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { type Sandbox, cleanup, env, makeSandbox, runSetup, runShim, setBuild } from '../helpers/omarchy-sandbox';

let sb: Sandbox | undefined;
afterEach(() => {
  cleanup(sb);
  sb = undefined;
});

const SETUP = join(process.cwd(), 'packaging', 'omarchy', 'setup');
const SPAWN_MS = Number(process.env.SNOTE_TEST_SPAWN_MS ?? 2500);
const REAL_MV = spawnSync('sh', ['-c', 'command -v mv'], { encoding: 'utf8' }).stdout.trim();

// A stand-in mv on PATH: the first time it is asked to move something onto $RACE_NAME it first
// replaces that name by a symlink to $RACE_VICTIM (the last-instant swap), then runs the real mv.
const RACING_MV = `#!/bin/bash
last="\${@: -1}"
if [ -n "\${RACE_NAME:-}" ] && [ ! -e "$RACE_DONE" ] && [ "$(basename "$last")" = "$RACE_NAME" ]; then
  : > "$RACE_DONE"; rm -rf "$last"; ln -s "$RACE_VICTIM" "$last"
fi
exec "$REAL_MV" "$@"
`;

function victim(s: Sandbox): { dir: string; file: string } {
  const dir = join(s.root, 'victim');
  mkdirSync(dir, { recursive: true });
  const file = join(dir, 'important.txt');
  writeFileSync(file, 'do not touch\n');
  return { dir, file };
}

function racingSetup(s: Sandbox, name: string, vdir: string) {
  const bin = join(s.root, 'racebin');
  mkdirSync(bin, { recursive: true });
  writeFileSync(join(bin, 'mv'), RACING_MV);
  chmodSync(join(bin, 'mv'), 0o755);
  return spawnSync('bash', [join(s.clone, 'packaging', 'omarchy', 'setup')], {
    encoding: 'utf8',
    timeout: SPAWN_MS,
    killSignal: 'SIGKILL',
    env: { ...env(s), PATH: `${bin}:${process.env.PATH ?? ''}`, REAL_MV, RACE_NAME: name, RACE_VICTIM: vdir, RACE_DONE: join(s.root, 'race.done') },
  });
}

const SETUP_TEXT = readFileSync(SETUP, 'utf8');

describe('packaging/omarchy/setup: directory swaps never go through a symlinked destination (#199)', () => {

  it('5: WHEN the comments in setup describe `mv` THEN they do not claim that a plain mv never follows a destination symlink and they name `mv_dir` and `mv_file`', () => {
    expect(SETUP_TEXT).not.toContain('does not dereference a');
    expect(SETUP_TEXT).not.toContain('neither follows a destination symlink');
    expect(SETUP_TEXT).not.toContain('replaces the destination entry directly');
    expect(SETUP_TEXT).toContain('Every directory move goes');
    expect(SETUP_TEXT).toContain('mv_dir');
    expect(SETUP_TEXT).toContain('mv_file');
  });

  it('6: WHEN setup is scanned THEN every `mv` line is inside `mv_dir`, the 3 rollback moves use `mv_dir`, and the file temporaries `$tmp`, `$mark_tmp`, `$signers_tmp` and the kept shim (#1087) move through `mv_file`', () => {
    const mvLines = SETUP_TEXT.split('\n').filter((l) => /^\s*(if \[[^;]*; then )?mv\s/.test(l) && !l.trim().startsWith('#'));
    const inHelper = /then mv -T -- "\$1" "\$2"; else mv -- "\$1" "\$2"; fi$/;
    expect(mvLines.length).toBe(1);
    expect(mvLines.filter((l) => !inHelper.test(l))).toEqual([]);
    expect(SETUP_TEXT.split('\n').filter((l) => /^\s*mv_dir "/.test(l)).length).toBe(3);
    for (const v of ['$tmp', '$mark_tmp', '$signers_tmp']) {
      expect(SETUP_TEXT.split('\n').filter((l) => l.trim().startsWith(`mv_file "${v}" `)).length, v).toBe(1);
    }
    expect(SETUP_TEXT).toContain('mv_file() { mv_dir "$1" "$2" "$3"; }');
    expect(SETUP_TEXT).toContain('mv_file "$shim" "$shim_aside" "the kept shim"');
    expect(SETUP_TEXT).toContain('mv_file "$shim_aside" "$shim" "the shim"');
  });

});
