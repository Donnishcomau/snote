// Issue #208: packaging/omarchy/setup and the `snote` shim it writes (a heredoc inside setup)
// call env (and the shim's printenv) only by absolute path, never a bare name resolved from PATH, where a
// user-writable directory ahead of /usr/bin could substitute it. Tests 1 and 2 read the text;
// tests 3 to 5 put a fake `env` first on PATH that records every call and then fails, run setup
// and the installed shim in the sandbox, and require that it was never called. Linux only: the
// run lock uses flock(1) and /proc (test/helpers/omarchy-sandbox.ts).
import { afterEach, describe, expect, it } from 'vitest';
import { spawnSync } from 'node:child_process';
import { chmodSync, existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { cleanup, makeSandbox, type Sandbox } from '../helpers/omarchy-sandbox';

const SETUP_TEXT = readFileSync(join(process.cwd(), 'packaging', 'omarchy', 'setup'), 'utf8');
const SPAWN_TIMEOUT_MS = Number(process.env.SNOTE_TEST_SPAWN_MS ?? 2500);

/** The shim template: the lines of the heredoc that writes the shim. */
function shimTemplate(text: string): string {
  const lines = text.split('\n');
  const start = lines.findIndex((l) => /^cat > "\$shim_tmp" <<EOF$/.test(l));
  const end = lines.findIndex((l, i) => i > start && l === 'EOF');
  return start < 0 || end < 0 ? '' : lines.slice(start + 1, end).join('\n');
}

const PREFIX = '(^|[;&|(`]|\\$\\(|\\b(?:exec|then|do|else|command|xargs|nice|time|bounded)\\s|!\\s)\\s*';
/** Every `name` word at a command position (line start, after `$(`, `(`, a backtick, `;`, `&&`, `||`, `|`, `!`, `exec`, `then`, `do`, `else`, `command`, `xargs`, `nice`, `time`), as bare or /usr/bin/<name>; comment lines skipped. Returns those lines. */
function calls(text: string, name: string): string[] {
  const re = new RegExp(`${PREFIX}(/usr/bin/)?${name}(\\s|\\)|$)`);
  return text.split('\n').filter((l) => !/^\s*#/.test(l) && re.test(l));
}
const isBare = (line: string, name: string): boolean => new RegExp(`${PREFIX}${name}(\\s|\\)|$)`).test(line);
const envCalls = (text: string): string[] => calls(text, 'env');

let sb: Sandbox | undefined;
afterEach(() => {
  cleanup(sb);
  sb = undefined;
});

/** A directory first on PATH whose `env` records its arguments to <sandbox>/env-called.log and exits 97. */
function fakeEnvDir(s: Sandbox): { bin: string; log: string } {
  const bin = join(s.root, 'fakebin');
  const log = join(s.root, 'env-called.log');
  mkdirSync(bin, { recursive: true });
  writeFileSync(join(bin, 'env'), `#!/bin/sh\necho "$@" >> '${log}'\nexit 97\n`);
  chmodSync(join(bin, 'env'), 0o755);
  return { bin, log };
}

function run(cmd: string, args: string[], s: Sandbox, bin: string) {
  return spawnSync(cmd, args, {
    encoding: 'utf8',
    env: { PATH: `${bin}:/usr/bin:/bin`, HOME: s.home, XDG_DATA_HOME: s.xdg, SNOTE_NODE: process.execPath },
    timeout: SPAWN_TIMEOUT_MS,
    killSignal: 'SIGKILL',
  });
}

describe('setup and the shim call /usr/bin/env, never a bare env (#208)', () => {

  it('2: WHEN `env` follows `$(`, `exec`, `&&`, `|`, `;`, `then`, `do`, `else`, `!`, `command`, `xargs`, `nice` or `time`, or starts a line, THEN the detector reports it bare, and `/usr/bin/env`, `printenv`, `dev-env` and comments are not', () => {
    const bare = [
      'x="$(env -u A b)"', '  exec env -u A b', 'a && env -i b', 'a | env b', 'a; env b', '  env -i \\',
      'if a; then env b; fi', 'for i in a; do env b; done', 'else env b', '! env b', 'command env b', 'a | xargs env b', 'nice env b', 'time env b',
    ];
    for (const line of bare) expect(envCalls(line).filter((l) => isBare(l, 'env')), line).toHaveLength(1);
    const clean = ['x="$(/usr/bin/env -u A b)"', '  exec /usr/bin/env b', 'v=$(printenv HOME)', 'omarchy-install-dev-env', '# env -u A b is mentioned in a comment', 'then /usr/bin/env b', 'command /usr/bin/env b'];
    for (const line of clean) expect(envCalls(line).filter((l) => isBare(l, 'env')), line).toEqual([]);
    expect(calls('v=$(printenv HOME)', 'printenv').filter((l) => isBare(l, 'printenv'))).toHaveLength(1);
    expect(calls('v=$(/usr/bin/printenv HOME)', 'printenv').filter((l) => isBare(l, 'printenv'))).toEqual([]);
  });

});
