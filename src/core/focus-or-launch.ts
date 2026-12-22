// #1022: `snote --focus-or-launch [--new]` is the one launcher every snote launch path runs (desktop entries, the
// README binding, the bar, the update hand-off). It focuses an open snote window only when that window's Wayland
// class is exactly org.omarchy.snote, read from `hyprctl clients -j` (fields `class` and `address`, Hyprland 0.57).
// Omarchy's omarchy-launch-or-focus matches the class OR the TITLE against an unescaped regex, so any window titled
// like "org omarchy snote" (a web page can set that) was focused instead, and typed note text went to it.
// Fail closed for focus: no hyprctl, no JSON, no exact class or an address that is not plain hex means no focus, and
// snote is launched instead (a second snote is then refused by the data-folder instance lock).
// #1268: CLI-only entrypoint; src/cli/index.ts exits immediately with the returned code so the detached child outlives
// the parent and its R1 spawn timeout dies with the parent (never call from a long-lived process without exiting).
// proof: test/cli/focus-or-launch.test.ts
import { execFileSync, spawn } from 'node:child_process';
import { accessSync, constants, lstatSync, realpathSync } from 'node:fs';
import * as os from 'node:os';
import { guardOutputStream } from './output-guard';

export const APP_CLASS = 'org.omarchy.snote';
export const USAGE_LINE = 'usage: snote --focus-or-launch [--new]\n';
export const NO_TERMINAL_LINE = 'snote: found neither omarchy-launch-tui nor xdg-terminal-exec to open a terminal\n';
export const NO_NEW_NOTE_LINE = 'snote: window is already open; no new note was started\n';
export const LINUX_ONLY_LINE = 'snote: --focus-or-launch is Linux-only; run snote directly\n';
type Line = typeof USAGE_LINE | typeof NO_TERMINAL_LINE | typeof NO_NEW_NOTE_LINE | typeof LINUX_ONLY_LINE;
type Tool = 'hyprctl' | 'omarchy-launch-tui' | 'xdg-terminal-exec';
export type FocusOrLaunchRequest = { extra: string[] } | 'usage';
export interface FocusOrLaunchOptions {
  home?: string;
  sysDirs?: readonly string[];
  hyprctlTimeoutMs?: number;
  probeMs?: number;
}

/** undefined when argv is not a launcher call; the only extra word the launcher passes on is `--new`. */
export function focusOrLaunchRequest(a: string[]): FocusOrLaunchRequest | undefined {
  return a[0] !== '--focus-or-launch' ? undefined : a.length === 1 ? { extra: [] } : a.length === 2 && a[1] === '--new' ? { extra: ['--new'] } : 'usage';
}

/** The address of the first client whose `class` is exactly APP_CLASS, or undefined. Titles are never read. */
export function exactWindow(s: string): string | undefined {
  try {
    const a = JSON.parse(s);
    if (Array.isArray(a)) for (const c of a) if (c && typeof c === 'object' && c.class === APP_CLASS && typeof c.address === 'string' && /^0x[0-9a-fA-F]{1,16}$/.test(c.address)) return c.address;
  } catch { /* fail closed */ }
  return undefined;
}

function cleanEnv(): NodeJS.ProcessEnv {
  const e = { ...process.env };
  for (const k in e) {
    const u = k.toUpperCase();
    if (u === 'NODE_OPTIONS' || u.startsWith('BUN_')) delete e[k];
  }
  return e;
}

/** Resolves a launcher tool from trusted system/Omarchy dirs before remaining absolute PATH entries, returning undefined when absent or unsafe (#1268). */
export function resolveTool(
  n: Tool,
  e: NodeJS.ProcessEnv = process.env,
  h = os.homedir(),
  sys: readonly string[] = ['/usr/bin', '/usr/local/bin'],
  stat: (p: string) => { isFile(): boolean; mode: number; uid: number } = lstatSync,
): string | undefined {
  const p = (e.PATH ?? '').split(':').filter((x) => x.startsWith('/'));
  const o = `${h}/.local/share/omarchy/bin`;
  const u = process.getuid?.();
  const trusted = [...(n[0] === 'o' ? [o] : []), ...sys.filter((x) => p.includes(x)), ...(n[0] === 'x' ? [o] : [])]
    .filter((d, i, a) => d.startsWith('/') && a.indexOf(d) === i);
  const rest = p.filter((d, i, a) => !trusted.includes(d) && a.indexOf(d) === i);
  const check = (d: string): string | 'bad' | undefined => {
    let r: string;
    try { r = realpathSync(`${d}/${n}`); } catch { return undefined; }
    try {
      const s = stat(r);
      if (s.isFile() && !(s.mode & 0o022) && (!s.uid || s.uid === u) && (s.uid === u ? (s.mode & 0o100) : (s.mode & 0o001))) {
        if (stat === lstatSync) accessSync(r, constants.X_OK);
        return r;
      }
    } catch { /* unsafe */ }
    return 'bad';
  };
  let badTrusted = false;
  for (const d of trusted) {
    const hit = check(d);
    if (hit === 'bad') badTrusted = true;
    else if (hit) return hit;
  }
  if (badTrusted) return undefined;
  for (const d of rest) {
    const hit = check(d);
    if (hit && hit !== 'bad') return hit;
  }
  return undefined;
}

function hyprctl(args: string[], opts?: FocusOrLaunchOptions): string | undefined {
  try {
    const env = cleanEnv(), bin = resolveTool('hyprctl', env, opts?.home, opts?.sysDirs), timeout = Math.max(1, opts?.hyprctlTimeoutMs ?? 2000);
    return bin ? execFileSync(bin, args, { encoding: 'utf8', timeout, killSignal: 'SIGKILL', maxBuffer: 1048576, stdio: ['ignore', 'pipe', 'ignore'], env }) : undefined;
  } catch {
    return undefined;
  }
}

let errOut: { write(s: string): unknown } | undefined;
function writeErr(s: Line): void {
  (errOut ??= guardOutputStream(process.stderr, { plain: true })).write(s);
}

export async function focusOrLaunch(
  request: FocusOrLaunchRequest,
  err: (line: Line) => void = writeErr,
  notifyNew?: () => Promise<boolean> | boolean,
  platform: NodeJS.Platform = process.platform,
  opts?: FocusOrLaunchOptions,
): Promise<number> {
  if (request === 'usage') return (err(USAGE_LINE), 2);
  if (platform !== 'linux') return (err(LINUX_ONLY_LINE), 1);
  const c = hyprctl(['clients', '-j'], opts), a = c ? exactWindow(c) : undefined;
  // hyprctl prints `ok` for a dispatch it ran; an error or a warning (window gone, unknown dispatcher) can still exit 0.
  const ok = (args: string[]): boolean => hyprctl(args, opts)?.trim() === 'ok';
  if (a && (ok(['dispatch', `hl.dsp.focus({ window = "address:${a}" })`]) || ok(['dispatch', 'focuswindow', `address:${a}`]))) {
    // #1032: deliver --new to the running account instead of dropping it
    if (request.extra.includes('--new') && !(await notifyNew?.())) err(NO_NEW_NOTE_LINE);
    return 0;
  }
  // omarchy-launch-tui names the window org.omarchy.<basename of the first word> on Omarchy 3.2 to 4.6 (only 4.x reads a leading --app-id),
  // so the first word snote, or the shim's path, gives APP_CLASS; proof: test/packaging/omarchy-contract.test.ts test 10 runs the pinned script.
  const { launchTarget, runningInstallKind } = await import('./install-kind');
  const target = launchTarget(runningInstallKind(), os.homedir()); // #1349: a kind with a shim opens it by path, not a snote found first on PATH
  // Pinned omarchy-launch-tui (Omarchy v4.0.6) runs `exec setsid uwsm-app -- xdg-terminal-exec ...`; under `detached: true`
  // setsid forks and exits 0 immediately on success, so any non-zero exit or signal before `probeMs` (default 500 ms) means
  // the launcher failed before opening a terminal (missing setsid/uwsm-app -> 126/127, or uwsm-app/xdg-terminal-exec error -> 1).
  const spawnDetached = (cmd: Tool, args: string[]): Promise<boolean> => new Promise((r) => {
    let t: ReturnType<typeof setTimeout> | undefined;
    const end = (ok: boolean): void => (clearTimeout(t), r(ok));
    try {
      const env = cleanEnv(), bin = resolveTool(cmd, env, opts?.home, opts?.sysDirs), probe = Math.max(0, opts?.probeMs ?? 500);
      if (!bin) return end(false);
      const c = spawn(bin, args, { detached: true, stdio: 'ignore', env, timeout: 10_000 });
      c.once('error', () => end(false)).once('exit', (k, g) => end(k === 0 && !g)).once('spawn', () => { c.unref(); t = setTimeout(() => end(true), probe); });
    } catch { end(false); }
  });
  if (await spawnDetached('omarchy-launch-tui', [target, ...request.extra])) return 0;
  if (await spawnDetached('xdg-terminal-exec', [`--app-id=${APP_CLASS}`, '-e', target, ...request.extra])) return 0;
  return (err(NO_TERMINAL_LINE), 1);
}
