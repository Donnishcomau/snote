// #1022: `snote --focus-or-launch [--new]` is the one launcher every snote launch path runs (desktop entries, the
// README binding, the bar, the update hand-off). It focuses an open snote window only when that window's Wayland
// class is exactly org.omarchy.snote, read from `hyprctl clients -j` (fields `class` and `address`, Hyprland 0.57).
// Omarchy's omarchy-launch-or-focus matches the class OR the TITLE against an unescaped regex, so any window titled
// like "org omarchy snote" (a web page can set that) was focused instead, and typed note text went to it.
// Fail closed for focus: no hyprctl, no JSON, no exact class or an address that is not plain hex means no focus, and
// snote is launched instead (a second snote is then refused by the data-folder instance lock).
// proof: test/cli/focus-or-launch.test.ts
import { execFileSync, spawn } from 'node:child_process';
import * as os from 'node:os';
import { launchTarget, runningInstallKind } from './install-kind';
import { guardOutputStream } from './output-guard';

export const APP_CLASS = 'org.omarchy.snote';
export const FOCUS_OR_LAUNCH_FLAG = '--focus-or-launch';

const ADDRESS = /^0x[0-9a-fA-F]{1,16}$/;

export type FocusOrLaunchRequest = { extra: string[] } | 'usage';

/** undefined when argv is not a launcher call; the only extra word the launcher passes on is `--new`. */
export function focusOrLaunchRequest(argv: string[]): FocusOrLaunchRequest | undefined {
  if (argv[0] !== FOCUS_OR_LAUNCH_FLAG) return undefined;
  const extra = argv.slice(1);
  if (extra.length === 0) return { extra: [] };
  if (extra.length === 1 && extra[0] === '--new') return { extra: ['--new'] };
  return 'usage';
}

/** The address of the first client whose `class` is exactly APP_CLASS, or undefined. Titles are never read. */
export function exactWindow(clientsJson: string): string | undefined {
  let clients: unknown;
  try {
    clients = JSON.parse(clientsJson);
  } catch {
    return undefined;
  }
  if (!Array.isArray(clients)) return undefined;
  for (const c of clients) {
    if (c === null || typeof c !== 'object') continue;
    const { class: cls, address } = c as { class?: unknown; address?: unknown };
    if (cls === APP_CLASS && typeof address === 'string' && ADDRESS.test(address)) return address;
  }
  return undefined;
}

function hyprctl(args: string[]): string | undefined {
  try {
    return execFileSync('hyprctl', args, { encoding: 'utf8', timeout: 2000, maxBuffer: 1048576, stdio: ['ignore', 'pipe', 'ignore'] });
  } catch {
    return undefined;
  }
}

function spawnDetached(cmd: string, args: string[]): Promise<boolean> {
  return new Promise((resolve) => {
    try {
      const child = spawn(cmd, args, { detached: true, stdio: 'ignore', timeout: 10_000 });
      child.once('error', () => resolve(false));
      child.once('spawn', () => {
        child.unref();
        resolve(true);
      });
    } catch {
      resolve(false);
    }
  });
}

export const USAGE_LINE = 'usage: snote --focus-or-launch [--new]\n';
export const NO_TERMINAL_LINE = 'snote: found neither omarchy-launch-tui nor xdg-terminal-exec to open a terminal\n';
type Line = typeof USAGE_LINE | typeof NO_TERMINAL_LINE;

export async function focusOrLaunch(request: FocusOrLaunchRequest, err: (line: Line) => void = (line) => { guardOutputStream(process.stderr).write(line); }): Promise<number> {
  if (request === 'usage') {
    err(USAGE_LINE);
    return 2;
  }
  const clients = hyprctl(['clients', '-j']);
  const address = clients === undefined ? undefined : exactWindow(clients);
  // hyprctl prints `ok` for a dispatch it ran; an error or a warning (window gone, unknown dispatcher) can still exit 0.
  const focused = (args: string[]): boolean => hyprctl(args)?.trim() === 'ok';
  if (address !== undefined && (focused(['dispatch', `hl.dsp.focus({ window = "address:${address}" })`]) || focused(['dispatch', 'focuswindow', `address:${address}`]))) return 0;
  // omarchy-launch-tui names the window org.omarchy.<basename of the first word> on Omarchy 3.2 to 4.6 (only 4.x reads a leading --app-id),
  // so the first word snote, or the shim's path, gives APP_CLASS; proof: test/packaging/omarchy-contract.test.ts test 10 runs the pinned script.
  const target = launchTarget(runningInstallKind(), os.homedir()); // #1349: a kind with a shim opens it by path, not a snote found first on PATH
  if (await spawnDetached('omarchy-launch-tui', [target, ...request.extra])) return 0;
  if (await spawnDetached('xdg-terminal-exec', [`--app-id=${APP_CLASS}`, '-e', target, ...request.extra])) return 0;
  err(NO_TERMINAL_LINE);
  return 1;
}
