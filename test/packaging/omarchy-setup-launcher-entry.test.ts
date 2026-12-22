// #1 and #61 (0.3.0, S4): the plugin's setup copies the launcher entry and its two icons from
// the installed build into the data folder on every run that ends with snote installed, says
// once that snote now appears in the app launcher, and uninstall removes the three files only
// when they are the build's own bytes. Every case runs in its own mkdtemp sandbox (HOME,
// XDG_DATA_HOME and a throwaway plugin clone); nothing touches the real HOME. Linux only:
// setup uses GNU realpath -m, mv -T and flock.
import { afterEach, describe, expect, it } from 'vitest';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const ROOT = process.cwd();
const ENTRY = 'applications/snote.desktop';
const SVG = 'icons/hicolor/scalable/apps/snote.svg';
const TIMEOUT = 30_000;

const temps: string[] = [];
afterEach(() => {
  for (const t of temps.splice(0)) rmSync(t, { recursive: true, force: true });
});

describe('packaging/omarchy/setup and uninstall: the launcher entry and icons (#1, #61)', () => {
  it('7: WHEN install.sh installs into an empty data folder THEN entry and icon are at mode `644`, and all four installers name `applications/snote.desktop` and `icons/hicolor/scalable/apps/snote.svg`', () => {
    const data = mkdtempSync(join(tmpdir(), 'omarchy-setup-launcher-entry-'));
    temps.push(data);

    const r = spawnSync('sh', [join(ROOT, 'packaging', 'omarchy', 'install.sh')], {
      encoding: 'utf8',
      env: { PATH: '/usr/bin:/bin', HOME: data, XDG_DATA_HOME: data },
      timeout: 10_000,
    });

    expect(r.status).toBe(0);
    expect(statSync(join(data, ENTRY)).mode & 0o777).toBe(0o644);
    expect(statSync(join(data, SVG)).mode & 0o777).toBe(0o644);
    for (const file of ['omarchy/setup', 'omarchy/uninstall', 'omarchy/install.sh', 'direct/install']) {
      const text = readFileSync(join(ROOT, 'packaging', file), 'utf8');
      expect(text, file).toContain('applications/snote.desktop');
      expect(text, file).toContain('icons/hicolor/scalable/apps/snote.svg');
    }
  }, TIMEOUT);
});
