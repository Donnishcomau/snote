import './quiet-warnings';
import './terminal-env';
import { main } from './main';

// #1022: the launcher runs only for `snote --focus-or-launch`, so it is loaded with import() and stays out of the start set
(process.argv[2] === '--focus-or-launch'
  ? import('../core/focus-or-launch').then(({ focusOrLaunch, focusOrLaunchRequest }) =>
      focusOrLaunch(focusOrLaunchRequest(process.argv.slice(2)) ?? 'usage', undefined, () => main(['--notify-new'], { log: () => {} }).then((c) => c === 0, () => false)))
  : main(process.argv.slice(2))
).then((code) => process.exit(code));
