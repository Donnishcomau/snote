// #836: the stand-in direct install the live update harness builds for each run. copyFile keeps the git mode of
// packaging/direct/install (100644), and writeFileSync's mode applies only when it creates a file, so the helper is
// made executable with chmodSync.
import { chmodSync, copyFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

/**
 * A stand-in direct install of `running` under `root`/`name`; returns the HOME, the entry and the app dir.
 * @param {string} root
 * @param {string} name
 * @param {string} running
 * @returns {{ home: string, entry: string, app: string }}
 */
export function standIn(root, name, running) {
  const home = join(root, name);
  const app = join(home, '.local', 'share', 'snote-app', 'app');
  mkdirSync(app, { recursive: true, mode: 0o700 });
  writeFileSync(join(app, 'cli.js'), `console.log('snote ${running}');\n`);
  writeFileSync(join(app, 'VERSION'), running + '\n');
  copyFileSync('packaging/release/allowed_signers', join(app, 'allowed_signers'));
  const helper = join(app, 'update-helper');
  copyFileSync('packaging/direct/install', helper);
  chmodSync(helper, 0o700);
  return { home, entry: join(app, 'cli.js'), app };
}
