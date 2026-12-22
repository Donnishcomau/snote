// Acceptance tests for packaging/omarchy/setup installs the
// pre-built plugin-dist/ payload instead of running an npm build, finds
// Node without PATH, and writes a shim that resolves Node at run time.
//
// Every case uses its own temp HOME and XDG_DATA_HOME plus a throwaway
// clone directory (containing packaging/omarchy/setup, the real
// uninstall, and a small fake plugin-dist). No network, no real Node
// install: the setup script and the shim honour SNOTE_NODE, an override
// checked first by the same Node lookup.
import { describe, it, expect, afterAll, afterEach } from 'vitest';
import {
  mkdtempSync,
  rmSync,
  mkdirSync,
  writeFileSync,
  readFileSync,
  copyFileSync,
  chmodSync,
  existsSync,
} from 'node:fs';
import { dirname, join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';

const REAL_SETUP = join(process.cwd(), 'packaging', 'omarchy', 'setup');
const REAL_UNINSTALL = join(process.cwd(), 'packaging', 'omarchy', 'uninstall');
const SPAWN_TIMEOUT_MS = 2500;

let tmpDir: string;

afterEach(() => {
  if (tmpDir) {
    rmSync(tmpDir, { recursive: true, force: true });
  }
});

// #319: every clone this file makes is removed when the file ends, passed or failed.
const clones: string[] = [];
afterAll(() => {
  for (const c of clones.splice(0)) rmSync(c, { recursive: true, force: true });
});

// Build a throwaway clone: <dir>/packaging/omarchy/{setup,uninstall} and
// <dir>/plugin-dist/{cli.js,VERSION}. The fake cli.js prints
// "fake snote <VERSION>" so the shim can be run end-to-end.
function makeClone(version: string): string {
  const clone = mkdtempSync(join(tmpdir(), 'snote-prebuilt-clone-'));
  clones.push(clone);
  mkdirSync(join(clone, 'packaging', 'omarchy'), { recursive: true });
  copyFileSync(REAL_SETUP, join(clone, 'packaging', 'omarchy', 'setup'));
  copyFileSync(REAL_UNINSTALL, join(clone, 'packaging', 'omarchy', 'uninstall'));
  const dist = join(clone, 'plugin-dist');
  mkdirSync(dist, { recursive: true });
  writeFileSync(
    join(dist, 'cli.js'),
    `#!/usr/bin/env node\nconsole.log('fake snote ${version}');\n`
  );
  writeFileSync(join(dist, 'VERSION'), `${version}\n`);
  return clone;
}

function runSetup(clone: string, opts: { home: string; xdg: string; args?: string[]; node?: string }) {
  const env: Record<string, string> = {
    PATH: process.env.PATH ?? '',
    HOME: opts.home,
    XDG_DATA_HOME: opts.xdg,
  };
  if (opts.node !== undefined) env.SNOTE_NODE = opts.node;
  return spawnSync('bash', [join(clone, 'packaging', 'omarchy', 'setup'), ...(opts.args ?? [])], {
    encoding: 'utf8',
    env,
    timeout: SPAWN_TIMEOUT_MS,
    killSignal: 'SIGKILL',
  });
}

describe('packaging/omarchy/setup: pre-built install (no build step)', () => {

  it('4: WHEN plugin-dist is missing from the clone THEN setup exits non-zero and its output contains `plugin-dist`', () => {
    tmpDir = mkdtempSync(join(tmpdir(), 'snote-prebuilt-'));
    const clone = makeClone('9.9.9');
    rmSync(join(clone, 'plugin-dist'), { recursive: true, force: true });
    const home = join(tmpDir, 'home');
    const xdg = join(tmpDir, 'data');
    mkdirSync(home, { recursive: true });
    mkdirSync(xdg, { recursive: true });

    const result = runSetup(clone, { home, xdg, node: process.execPath });

    expect(result.status).not.toBe(0);
    expect(`${result.stdout}${result.stderr}`).toContain('plugin-dist');
  });

  it('5: WHEN packaging/omarchy/setup is read as text THEN it contains none of `npm ci`, `npm run build`, `rsync` and `node@22`', () => {
    tmpDir = mkdtempSync(join(tmpdir(), 'snote-prebuilt-'));
    const text = readFileSync(REAL_SETUP, 'utf8');
    expect(text).not.toContain('npm ci');
    expect(text).not.toContain('npm run build');
    expect(text).not.toContain('rsync');
    expect(text).not.toContain('node@22');
  });

});
