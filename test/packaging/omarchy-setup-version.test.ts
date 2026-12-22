// #200: setup prints a version only after it passed the plain-version check
// that bar-update uses. A clone whose plugin-dist/VERSION holds an escape sequence or a second line is refused
// before anything is copied; an installed build's VERSION that is not plain prints as `unknown`.
// RUNNER: Linux only (setup uses flock). Every case runs in its own mkdtemp sandbox.
import { afterEach, describe, expect, it } from 'vitest';
import { existsSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { type Sandbox, cleanup, makeSandbox, runSetup, setBuild } from '../helpers/omarchy-sandbox';

let sb: Sandbox | undefined;
afterEach(() => {
  cleanup(sb);
  sb = undefined;
});

const OSC = '\u001b]52;c;QUJD\u0007';
const all = (r: { stdout: string; stderr: string }): string => r.stdout + r.stderr;

describe('packaging/omarchy/setup: the version it prints (#200)', () => {
  it('1: WHEN plugin-dist/VERSION holds anything but a plain version (an ESC byte, or a second line) THEN setup exits `1` before copying anything, says `plain version number` and no ESC byte reaches stdout or stderr', () => {
    for (const bad of [`1.0.0${OSC}`, '1.0.0\n2.0.0', '1.0.0-rc1', '..']) {
      sb = makeSandbox('1.0.0');
      setBuild(sb, bad);
      writeFileSync(join(sb.clone, 'plugin-dist', 'VERSION'), `${bad}\n`);
      const r = runSetup(sb);
      expect(r.status, JSON.stringify(bad)).toBe(1);
      expect(r.stderr).toContain('plain version number');
      expect(all(r)).not.toContain('\u001b');
      expect(existsSync(join(sb.pluginDir, 'app'))).toBe(false);
      expect(existsSync(sb.shim)).toBe(false);
      cleanup(sb);
    }
    sb = undefined;
  });

});
