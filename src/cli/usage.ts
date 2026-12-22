/**
 * The `--help` text. It loads with import() only for `--help` or a bad option, so a normal start does not carry it
 * (#616 pays its start bytes with this move). proof: test/cli/update-command.test.ts
 */
export const USAGE: string = [
  'usage: snote [options]',
  '',
  'Options:',
  '  --check          Check configuration and exit',
  '  --logout         Logout current account',
  '  --help, -h       Show this help message',
  '  --version, -v    Print the snote version and exit',
  '  --update         Show how to update this snote and exit',
  '  --data-dir <value>   Data directory path',
  '  --app-id <value>     Simperium app ID',
  '  --server <value>     Simperium server URL',
  '  --report        Write a bundle for your coding agent (--report --agent opens it)',
  '  --log-report     File a scrubbed public report (or --report --log [--description TEXT])',
  '  --suggest        Submit a one-line suggestion to Donnishcomau/snote via gh',
  '  --new            Open the editor for a new note at start',
  '  --notify-new     Ask a running snote to open a new note, then exit',
  '  --screen-reader      Screen-reader mode: one linear column, no colour; Help and the editor hand-off work (or SNOTE_SCREEN_READER=1)',
  '  --no-screen-reader   Leave it off even when SNOTE_SCREEN_READER=1 is set',
  '  --no-star-prompt     Never show the one-time request to star snote on GitHub',
].join('\n');
