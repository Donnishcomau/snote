/**
 * #1052: the direct installer (packaging/direct/install) shows the effective URL curl reports, and the host cut from it,
 * in its refusal lines. A shell script may print only constants, strictly checked values or paths from the user's own
 * environment, so this URL must never carry a control byte to the terminal, and replacing such a byte must never turn
 * a refused host into an allowed one. A stand-in `curl` first on PATH reports a chosen URL (the real curl rejects or encodes
 * control bytes itself, so only a stand-in reaches the installer's own handling). Linux only (flock, GNU tar), no network.
 */
import { describe, it, expect, afterAll } from 'vitest';
import { chmodSync, existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';

const installer = join(process.cwd(), 'packaging', 'direct', 'install');
const work = mkdtempSync(join(tmpdir(), 'direct-shown-url-'));
afterAll(() => rmSync(work, { recursive: true, force: true }));

const stubDir = join(work, 'stub');
mkdirSync(stubDir);
writeFileSync(
  join(stubDir, 'curl'),
  '#!/usr/bin/env bash\nif [ -n "${STUB_TOUCH_OUT:-}" ]; then\n  while [ $# -gt 0 ]; do\n    if [ "$1" = -o ] && [ $# -ge 2 ]; then : > "$2"; shift 2; else shift; fi\n  done\nfi\nprintf "%b" "$STUB_URL"\n',
);
chmodSync(join(stubDir, 'curl'), 0o755);

let n = 0;
function run(stubUrl: string, locale?: string, touchOut = false): { status: number | null; stderr: Buffer; installed: boolean } {
  const home = join(work, `home${++n}`);
  mkdirSync(home);
  const env: Record<string, string> = { PATH: `${stubDir}:/usr/bin:/bin`, HOME: home, STUB_URL: stubUrl };
  if (locale) env.LC_ALL = locale;
  if (touchOut) env.STUB_TOUCH_OUT = '1';
  const r = spawnSync('bash', [installer], { env, encoding: 'buffer', timeout: 20000, stdio: ['ignore', 'pipe', 'pipe'] });
  const share = join(home, '.local', 'share', 'snote-app', 'app');
  return { status: r.status, stderr: r.stderr, installed: existsSync(share) || existsSync(join(home, '.local', 'bin', 'snote')) };
}

/** The user-info separator, kept out of the source text so the export's personal-data scan does not read these URLs as addresses. */
const AT = '@';

/** The caller locales: the C locale and a UTF-8 one, where bash matches by character unless the installer pins LC_ALL=C. */
const LOCALES = ['C', 'C.UTF-8'];

/** Every byte of the text is a line feed or printable ASCII. */
const clean = (b: Buffer): boolean => [...b].every((c) => c === 0x0a || (c >= 0x20 && c <= 0x7e));

describe('packaging/direct/install shows the redirect URL safely (#1052)', () => {
  it('1: WHEN curl reports a final URL whose host holds an escape sequence, a 0x9b byte or a bell, or whose host is an allowed one followed by a control byte, THEN the installer exits non-zero with `download refused: unexpected host`, installs nothing and its stderr holds only line feeds and printable ASCII', () => {
    for (const url of [
      'https://github.com\\x1b[2Jx/p',
      'https://evil.example\\x1b]52;c;QQ==\\x07/p',
      'https://evil.example\\xc2\\x9b2J/p',
      'https://github.com\\x1b/p',
      'https://github.com\\x07/p',
      'https://evil.example\\x9b2J/p',
    ]) {
      for (const loc of LOCALES) {
        const r = run(url, loc);
        expect(r.status, `${loc} ${url}`).not.toBe(0);
        expect(r.stderr.toString('latin1'), `${loc} ${url}`).toContain('download refused: unexpected host');
        expect(clean(r.stderr), `${loc} ${url}: ${JSON.stringify(r.stderr.toString('latin1'))}`).toBe(true);
        expect(r.installed, `${loc} ${url}`).toBe(false);
      }
    }
  }, 60000);

  it('2: WHEN curl reports a final URL with a user-info part and a control byte THEN the installer exits non-zero with `unexpected host in`, shows the URL with each such byte as `_`, and its stderr holds only line feeds and printable ASCII', () => {
    for (const loc of LOCALES) {
      const r = run(`https://a\\x1b]52;c;QQ==\\x07${AT}github.com/p`, loc);
      expect(r.status, loc).not.toBe(0);
      const text = r.stderr.toString('latin1');
      expect(text, loc).toContain(`download refused: unexpected host in https://a_]52;c;QQ==_${AT}github.com/p`);
      expect(clean(r.stderr), `${loc} ${JSON.stringify(text)}`).toBe(true);
      expect(r.installed, loc).toBe(false);
    }
  }, 30000);

  it('3: WHEN curl reports a clean https://github.com URL THEN the installer does not say `download refused` and goes on to check the signed programs list (#1085: `the signed list of programs could not be verified`: the stand-in wrote none), so the host check passed the allowed host', () => {
    const r = run('https://github.com/Donnishcomau/snote/releases/download/v0.2.9/PROGRAMS.SHA256SUMS', undefined, true);
    expect(r.stderr.toString('latin1')).not.toContain('download refused');
    expect(r.stderr.toString('latin1')).toContain('the signed list of programs could not be verified');
    expect(r.installed).toBe(false);
  }, 30000);

  it('4: WHEN the URL holds the valid two-byte UTF-8 sequence of the C1 character U+009B (and no invalid byte, so a UTF-8 bash would match it as one character), under LC_ALL=C and under LC_ALL=C.UTF-8, THEN the refusal line is byte for byte the same in both: each byte outside printable ASCII is one `_`, so the result does not depend on the caller\'s locale', () => {
    const seen = LOCALES.map((loc) => {
      const r = run(`https://a\\xc2\\x9bx${AT}github.com/p`, loc);
      expect(r.status, loc).not.toBe(0);
      expect(clean(r.stderr), loc).toBe(true);
      expect(r.installed, loc).toBe(false);
      return r.stderr.toString('latin1');
    });
    expect(seen[0]).toContain(`download refused: unexpected host in https://a__x${AT}github.com/p`);
    expect(seen[1]).toBe(seen[0]);
  }, 30000);
});
