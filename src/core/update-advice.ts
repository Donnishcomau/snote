import type { InstallKind } from './install-kind';

/**
 * #616: `snote --update` prints how this snote was installed and the one way to update it, and runs nothing: no update
 * check, nothing downloaded or started, no file written. It loads with import() only for `--update`, so it is not in the start set,
 * and it loads install-kind with import() too, so that chunk stays as it is. The text is fixed per kind, one row per
 * kind (growth by data): no path and no remote text. No privilege or fetch command word appears here, so the
 * marketplace scanner's capability set stays as it is.
 * proof: test/cli/update-command.test.ts
 */
const PLUGIN_UPDATE = 'omarchy plugin update io.github.donnishcomau.snote-simplenote';

const updateHow = (homepage: string): Record<InstallKind, string> => ({
  plugin: `installed as the Omarchy bar plugin.\nTo update, run: ${PLUGIN_UPDATE}`,
  homebrew: 'installed with Homebrew.\nTo update, run: brew upgrade snote',
  binary: 'installed with the snote installer.\nTo update, start snote and press U when it shows an update.',
  direct: 'installed with the snote installer.\nTo update, start snote and press U when it shows an update.',
  package: 'installed as a system package.\nTo update, update your system with omarchy-update or pacman.',
  dev: 'running from a git checkout.\nTo update, update the checkout and build it again.',
  unknown: `installed in a way snote cannot tell.\nTo update, use the way you installed it; see ${homepage}`,
});

/** The `snote --update` lines for a kind; the Omarchy plugin installed beside another kind is named with its own command. */
export function updateAdvice(kind: InstallKind, pluginPresent: boolean, version: string, homepage: string): string {
  const lines = [`snote ${version}, ${updateHow(homepage)[kind]}`];
  if (pluginPresent && kind !== 'plugin') lines.push(`The Omarchy bar plugin is installed too. To update it, run: ${PLUGIN_UPDATE}`);
  return lines.join('\n');
}

/** `snote --update` for the running snote (kind of `process.argv[1]`, plugin build under the data home): prints, returns 0. */
export async function updateCommand(version: string, log: (text: string) => void): Promise<number> {
  const k = await import('./install-kind');
  log(updateAdvice(k.runningInstallKind(), k.pluginAppPresent(), version, k.HOMEPAGE));
  return 0;
}
