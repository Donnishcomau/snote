/**
 * #836: the live update harness's stand-in update-helper is mode 0700 after the copy, so startDirectHandOff can start
 * it. The test never runs the helper.
 */
import { accessSync, constants, existsSync, mkdtempSync, readFileSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { afterEach, describe, expect, it } from 'vitest';

const dirs: string[] = [];
afterEach(() => {
  for (const d of dirs.splice(0)) rmSync(d, { recursive: true, force: true });
});

describe('#836 the stand-in update helper is executable', () => {
  it("9: WHEN standIn runs on a fresh folder THEN update-helper is mode 0700, executable and byte-identical to packaging/direct/install, VERSION is 0.2.11, allowed_signers matches, and entry is cli.js", async () => {
    const root = mkdtempSync(join(tmpdir(), 'snote-live-direct-update-standin-'));
    dirs.push(root);
    const mod = await import(pathToFileURL(join(process.cwd(), 'scripts/live-direct-update-standin.mjs')).href);
    const s = mod.standIn(root, 'a', '0.2.11') as { home: string; entry: string; app: string };
    const helper = join(s.app, 'update-helper');
    expect(statSync(helper).mode & 0o777).toBe(0o700);
    expect(() => accessSync(helper, constants.X_OK)).not.toThrow();
    expect(readFileSync(helper)).toEqual(readFileSync('packaging/direct/install'));
    expect(readFileSync(join(s.app, 'VERSION'), 'utf8')).toBe('0.2.11\n');
    expect(readFileSync(join(s.app, 'allowed_signers'))).toEqual(readFileSync('packaging/release/allowed_signers'));
    expect(s.entry).toBe(join(s.app, 'cli.js'));
    expect(s.home).toBe(join(root, 'a'));
  });

  it('10: WHEN the entry text is read THEN it imports standIn from the stand-in module, defines no standIn, and sets no write mode 0700', () => {
    const entry = readFileSync('scripts/live-direct-update-entry.ts', 'utf8');
    expect(entry).toContain("import { standIn } from './live-direct-update-standin.mjs';");
    expect(entry).not.toContain('function standIn(');
    expect(entry).not.toContain('{ mode: 0o700 }');
  });

  // scripts/export.d is private (the export does not carry it): the export-tree run skips this case.
  it.skipIf(!existsSync('scripts/export.d'))('11: WHEN the private export entries are present THEN line 1 of scripts/export.d/include/scripts-live-direct-update-standin-mjs is scripts/live-direct-update-standin.mjs', () => {
    expect(readFileSync('scripts/export.d/include/scripts-live-direct-update-standin-mjs', 'utf8').split('\n')[0]).toBe('scripts/live-direct-update-standin.mjs');
  });
});
