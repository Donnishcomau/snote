import { parseArgs } from 'node:util';

interface CliOptions {
  check: boolean;
  logout: boolean;
  help: boolean;
  dataDir?: string;
  appId?: string;
  server?: string;
}

export function splitNewFlag(argv: string[]): {
  args: string[];
  startNew: boolean;
} {
  return {
    args: argv.filter((a) => a !== '--new'),
    startNew: argv.includes('--new'),
  };
}

export function starPromptFlag(argv: string[]): { args: string[]; noStarPrompt: boolean } {
  return {
    args: argv.filter((a) => a !== '--no-star-prompt'),
    noStarPrompt: argv.includes('--no-star-prompt'),
  };
}

export function splitSuggestFlag(argv: string[]): { args: string[]; suggest: boolean } {
  return { args: argv.filter((a) => a !== '--suggest'), suggest: argv.includes('--suggest') };
}

export function splitNotifyFlag(argv: string[]): {
  args: string[];
  notifyNew: boolean;
  askUpdate: boolean;
} {
  return {
    args: argv.filter((a) => a !== '--notify-new' && a !== '--ask-update'),
    notifyNew: argv.includes('--notify-new'),
    askUpdate: argv.includes('--ask-update'), // #30 L5b: the bar's update click; not in USAGE (the bar's own flag)
  };
}

export function parseCli(argv: string[]): CliOptions {
  const result = parseArgs({
    args: argv,
    options: {
      check: { type: 'boolean' },
      logout: { type: 'boolean' },
      help: { type: 'boolean', short: 'h' },
      'data-dir': { type: 'string' },
      'app-id': { type: 'string' },
      server: { type: 'string' },
    },
  });

  const values = result.values;

  return {
    check: values.check ?? false,
    logout: values.logout ?? false,
    help: values.help ?? false,
    dataDir: values['data-dir'] ?? undefined,
    appId: values['app-id'] ?? undefined,
    server: values.server ?? undefined,
  };
}

export function checkReport(info: {
  editor: string;
  dataDir: string;
  columns: number;
  rows: number;
}): string {
  return [
    `editor: ${info.editor}`,
    `data dir: ${info.dataDir}`,
    `terminal: ${info.columns}x${info.rows}`,
  ].join('\n');
}
