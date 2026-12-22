#!/usr/bin/env node
import * as nodeModule from 'node:module';
import * as fs from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
process.noDeprecation = true;
process.removeAllListeners('warning');
const __a = process.argv.slice(2);
if (__a.length === 1 && (__a[0] === '--help' || __a[0] === '-h')) {
  process.stdout.write("usage: snote [options]\n\nOptions:\n  --check          Check configuration and exit\n  --logout         Logout current account\n  --help, -h       Show this help message\n  --version, -v    Print the snote version and exit\n  --update         Show how to update this snote and exit\n  --data-dir <value>   Data directory path\n  --app-id <value>     Simperium app ID\n  --server <value>     Simperium server URL\n  --report        Write a bundle for your coding agent (--report --agent opens it)\n  --log-report     File a scrubbed public report (or --report --log [--description TEXT])\n  --suggest        Submit a one-line suggestion to Donnishcomau/snote via gh\n  --new            Open the editor for a new note at start\n  --notify-new     Ask a running snote to open a new note, then exit\n  --screen-reader      Screen-reader mode: one linear column, no colour; Help and the editor hand-off work (or SNOTE_SCREEN_READER=1)\n  --no-screen-reader   Leave it off even when SNOTE_SCREEN_READER=1 is set\n  --no-star-prompt     Never show the one-time request to star snote on GitHub\n");
} else {
  if (process.stdout.isTTY === true) {
    delete process.env.CI;
    delete process.env.CONTINUOUS_INTEGRATION;
  }
  try {
    const d = join(process.env.XDG_CACHE_HOME || join(homedir(), '.cache'), 'snote', 'compile-cache');
    fs.mkdirSync(d, { recursive: true });
    if (!fs.lstatSync(d).isSymbolicLink()) {
      const fd = fs.openSync(d, fs.constants.O_DIRECTORY | fs.constants.O_NOFOLLOW);
      fs.fchmodSync(fd, 0o700);
      fs.closeSync(fd);
      nodeModule.enableCompileCache?.(d);
    }
  } catch {}
  await import('./snote-main.js');
}