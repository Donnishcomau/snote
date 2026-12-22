import { ink } from './ink-host'; // #819: Ink parts from App, so this chunk imports no Ink
import { extraInk } from './ink-extra';
import React, { useLayoutEffect, useRef, useState } from 'react';
// pasted email/code drawn through sanitizeForTerminal (display only)
// proof: test/tui/login-paste-sanitised.test.tsx
import { theme } from './theme'; import { sanitizeForTerminal } from '../core/sanitize';
import { signupLink } from '../core/hyperlink';
const { Box, Text, useInput } = ink;
const { useStdin } = extraInk;

interface LoginProps {
  width: number;
  height: number;
  requestCode: (email: string) => Promise<unknown>;
  completeLogin: (email: string, code: string) => Promise<string>;
  onLoggedIn: (auth: { email: string; token: string }) => void;
  passwordLogin?: (email: string, password: string) => Promise<string>; // T70
}

/**
 * Login screen: email step, then the password step (#1050: password first); Ctrl+E asks for an emailed code instead.
 */
const hidden = (s: string): boolean => sanitizeForTerminal(s) !== s; // control/direction chars
const REFUSED = 'Email or code has control or hidden characters';
// #1050 copy C1 to C3: the long hints from width 100, the short ones below it
const CODE_HINT = 'email me a code instead (Simplenote may refuse it)';
const CODE_HINT_ESC = 'email me a code instead (Simplenote may refuse it)  Esc: change email';

export function Login({
  width,
  height,
  requestCode,
  completeLogin,
  onLoggedIn,
  passwordLogin,
}: LoginProps): React.JSX.Element {
  const [step, setStep] = useState<'email' | 'code' | 'password'>('email'); // T70
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState(''); // T70
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);
  const busy = useRef(false); // #1050: set as a login call starts, before the screen re-renders

  // the step's input starts empty and its error is cleared
  const go = (next: typeof step): void => {
    setStep(next);
    setCode('');
    setPassword('');
    setError('');
  };

  // #1050: every login call starts here: refused when `bad`, one at a time, its error shown, `failed` clears what it needs
  const run = <T,>(bad: boolean, call: () => Promise<T>, done: (value: T) => void, failed: () => void): void => {
    if (bad) { setError(REFUSED); return; }
    setError('');
    setPending(busy.current = true);
    call()
      .then(done)
      .catch((err: Error) => {
        failed();
        setError(err.message);
      })
      .finally(() => setPending(busy.current = false));
  };

  // an email with hidden characters is refused; #1050: a failed code request shows on the email step
  const askCode = (): void => run(hidden(email), () => requestCode(email.trim()), () => go('code'), () => go('email'));

  const loggedIn = (token: string): void => onLoggedIn({ email: email.trim(), token });

  // #1059: Ink buffers escapes and splits back-to-back sequences (e.g. ESC+Alt+x -> ESC ESC + x,
  // ESC[ + CSI -> ESC[ + params), and useInput strips leading ESC; inspect raw 'input' ahead of useInput.
  const em = (useStdin() as { internal_eventEmitter?: NodeJS.EventEmitter }).internal_eventEmitter;
  const esc = useRef(0); // 1: raw ESC sequence; 2: same-tick spillover after split ESC
  useLayoutEffect(() => {
    if (!em) return;
    let p = '';
    const on = (d: unknown): void => {
      const s = String(d);
      const q = p;
      p = /^\x1b[\x1b[\]]$/.test(s) ? (queueMicrotask(() => { p = ''; }), s) : '';
      esc.current = s[0] === '\x1b' ? 1 : (q && (q !== '\x1b[' || /^[\x20-\x3f]+$/.test(s)) ? 2 : 0);
    };
    em.on('input', on);
    return () => { em.off('input', on); };
  }, [em]);

  useInput((input, key) => {
    if (busy.current || esc.current > 1) return; // #1050: one login call at a time; #1059: drop split escape leftovers
    const field = step === 'email' ? setEmail : step === 'code' ? setCode : setPassword;
    // Enter first
    if (key.return) {
      if (step === 'email') {
        if (email.trim() === '') return;
        if (passwordLogin !== undefined) go('password'); // #1050
        else askCode();
      } else if (step === 'code') {
        if (code.trim() === '') return;
        run(hidden(code), () => completeLogin(email.trim(), code.trim()), loggedIn, () => setCode(''));
      } else { // T70
        if (password === '') return;
        run(hidden(email), () => passwordLogin!(email.trim(), password), loggedIn, () => setPassword('')); // S5c-02
      }
      return;
    }

    if (passwordLogin !== undefined && email.trim() !== '') {
      if (key.tab) { // T70: Tab goes to the password step (#1050: from the code step too)
        if (step !== 'password') go('password');
        return;
      }
      if (key.ctrl && input === 'e') { // #1050: Ctrl+E asks for an emailed code
        if (step !== 'code') askCode();
        return;
      }
    }

    // Escape: back to the email step
    if (key.escape) {
      if (step !== 'email') go('email');
      return;
    }

    // Backspace / delete
    if (key.backspace || key.delete) {
      field((prev) => prev.slice(0, -1));
      return;
    }

    // Regular text entry (#1059: drop raw ESC-prefixed sequences whose leading ESC Ink stripped)
    if (input !== '' && !key.ctrl && !key.meta && !key.tab && !esc.current) {
      field((prev) => prev + input);
    }
  });

  // #600: the constant sign-up URL, as an OSC 8 link on a terminal (src/core/hyperlink.ts)
  const signup = signupLink(process.stdout.isTTY === true);
  return (
    <Box flexDirection="column" height={height} width={width} paddingX={2}>
      <Text bold>Simplenote login</Text>
      {step === 'email' ? (
        <>
          <Text>Email: {sanitizeForTerminal(email)}</Text>
          {passwordLogin !== undefined ? (
            <>
              <Text>Enter: log in with a password  Ctrl+E: {width >= 100 ? CODE_HINT : 'email code'}</Text>
              <Text {...theme.muted}>Simplenote may refuse email codes from this app.</Text>
            </>
          ) : null}
          <Text {...theme.muted}>No account? Sign up at {signup}</Text>
        </>
      ) : step === 'password' ? (
        <>
          <Text>Password login for {sanitizeForTerminal(email)}</Text>
          <Text>Password: {'*'.repeat(password.length)}</Text>
          <Text>Enter: log in  Ctrl+E: {width >= 100 ? CODE_HINT_ESC : 'email code  Esc: back'}</Text>
        </>
      ) : (
        <>
          <Text>Code sent to {sanitizeForTerminal(email)}</Text>
          <Text>Code: {sanitizeForTerminal(code)}</Text>
        </>
      )}
      {pending ? <Text>Contacting the server...</Text> : null}
      {error !== '' ? <Text {...theme.error}>Error: {sanitizeForTerminal(error)}</Text> : null}
    </Box>
  );
}

export default Login;
