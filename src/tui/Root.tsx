import { isInlineEditOpen } from './inline-editor-state';
import { Box, Text, useApp, useInput, useStdout, useStdin } from 'ink';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useReadGate } from './read-gate';

import { setExtraInk } from './ink-extra';
import { lazySlot, useLazyChunk } from './lazy-chunk';
import { App } from './App';
import { HeaderBar } from './HeaderBar';
import { loadToken, saveToken, logoutShown, signOutByServer, keptChangesNotice } from '../core/token';
import { clearProblem, publishProblem } from '../core/problem-signal';
import { setActiveAccount } from '../core/data-root';
import { identityOf, resolveAccountDir } from '../core/account-id';
import type { Store } from 'redux';
import { endSyncClient, type State } from '../core/store';
import { theme } from './theme';
import { sanitizeForTerminal } from '../core/sanitize';

export type Auth = { email: string; token: string; server?: string };

setExtraInk({ useStdin, useReadGate });
const loginSlot = lazySlot(() => import('./Login').then((m) => m.Login));

// #1049: auth.json keeps the server without a URL's user name and password, and the saved
// token's server is compared in that form, so an auth.json an older build wrote still matches.
// proof: test/tui/root-server-userinfo.test.tsx
const keptServer = (server?: string): string | undefined =>
  server === undefined || server === '' ? server : identityOf('', server).server;

interface RootProps {
  dataDir: string;
  server?: string;
  width: number;
  height: number;
  makeStoreFor: (auth: Auth, onLogout: () => void) => Store<State>;
  requestCode: (email: string) => Promise<unknown>;
  completeLogin: (email: string, code: string) => Promise<string>;
  passwordLogin?: (email: string, password: string) => Promise<string>;
  onQuit?: () => void;
  // called when an instance-lock error is detected
  onLockError?: (message: string) => void;
  startNew?: boolean;
}

type Phase = 'loading' | 'login' | 'app';

const MIN_W = 20;
const MIN_H = 7;
const TOO_SMALL = `snote needs at least ${MIN_W}x${MIN_H} — make the window bigger`;

// The message cut into lines that fit the window: at most `rows` lines of at
// most `cols` characters.
function smallLines(cols: number, rows: number): string[] {
  const w = Math.max(1, cols);
  const out: string[] = [];
  for (let i = 0; i < TOO_SMALL.length && out.length < Math.max(1, rows); i += w) {
    out.push(TOO_SMALL.slice(i, i + w));
  }
  return out;
}

export function Root(props: RootProps): React.JSX.Element {
  const [phase, setPhase] = useState<Phase>('loading');
  const [store, setStore] = useState<Store<State> | null>(null);
  const [error, setError] = useState<string>('');
  const [forced, setForced] = useState<string | null>(null); // the login notice after a server-forced sign-out
  const userLogoutRef = useRef(false);
  const [lockMessage, setLockMessage] = useState<string | null>(null);
  const [size, setSize] = useState({
    width: props.width,
    height: props.height,
  });
  const { mod: LoginView, failed: loginFailed } = useLazyChunk(loginSlot, phase === 'login');

  const { stdout } = useStdout();
  const { exit } = useApp();
  const tooSmall = size.width < MIN_W || size.height < MIN_H;
  const roomy = useRef(size);
  if (!tooSmall) roomy.current = size;
  const quitRef = useRef<() => void>(() => {});
  quitRef.current = props.onQuit ?? exit;

  // While too small, the read gate drops every key and paste but `q` (one wrapper,).
  useReadGate({
    onCtrlC: () => quitRef.current(), // Ctrl+C quits only as a read of its own
    whileSmall: tooSmall
      ? (input) => {
          if (input === 'q' && !isInlineEditOpen()) quitRef.current(); // keep unsaved inline text
        }
      : undefined,
  });

  useInput(
    (input, key) => {
      if (input === 'q' || key.escape) quitRef.current();
    },
    { isActive: phase === 'login' && loginFailed },
  );

  useEffect(() => {
    const onResize = () => {
      setSize({
        width: stdout.columns ?? props.width,
        height: stdout.rows ?? size.height,
      });
    };
    stdout.on('resize', onResize);
    return () => {
      stdout.off('resize', onResize);
    };
  }, [stdout, props.width, size.height]);

  // On mount: check for saved token
  useEffect(() => {
    let cancelled = false;
    loadToken(props.dataDir)
      .then((auth) => {
        if (cancelled) return;
        if (auth !== null && auth.server !== keptServer(auth.server)) void saveToken(props.dataDir, { ...auth, server: keptServer(auth.server) }).catch(() => undefined);
        if (auth === null || keptServer(auth.server) !== keptServer(props.server)) {
          // No saved token, or it was issued for a different server than the
          // effective one — never send it to the mismatched host.
          setPhase('login');
        } else {
          let made: Store<State> | null = null;
          const onLogout = () => {
            endSyncClient(made); // #79, #1116: also after the user's own logout, whose end() leaves a connecting socket open
            if (userLogoutRef.current) logoutShown(props.dataDir, setError); else setForced(signOutByServer(props.dataDir, resolveAccountDir(props.dataDir, auth.email, props.server)));
            setStore(null);
            // The middleware also calls this after the user's own logout;
            // only a server-forced sign-out (expired or revoked token)
            // deserves an explanation on the login screen.
            if (!userLogoutRef.current) {
              setError('Your session has expired or was revoked. Log in again.');
            }
            setPhase('login');
          };
          made = props.makeStoreFor(auth, onLogout);
          setActiveAccount(props.dataDir, resolveAccountDir(props.dataDir, auth.email, props.server)); // F237b
          setStore(made);
          setPhase('app');
        }
      })
      .catch((e) => {
        if (cancelled) return;
        const msg = e instanceof Error ? e.message : String(e);
        if (msg.includes('holds the instance lock')) {
          setLockMessage(msg);
          props.onLockError?.(msg);
          return;
        }
        setPhase('login');
      });
    return () => {
      cancelled = true;
    };
  }, [props.dataDir, props.server, props.makeStoreFor]);

  const handleLogout = useCallback(() => {
    logoutShown(props.dataDir, setError);
    setStore(null);
    setPhase('login');
  }, [props.dataDir]);

  const onLoggedIn = useCallback(
    async (auth: Auth) => {
      try {
        await saveToken(props.dataDir, { ...auth, server: keptServer(props.server) });
        userLogoutRef.current = false;
        setError('');
        setForced(null);
        clearProblem(); // #655: no notice of the account that signed out
        let made: Store<State> | null = null;
        const onLogout = () => {
          endSyncClient(made); // #1116: the fresh sign-in's session too
          if (userLogoutRef.current) logoutShown(props.dataDir, setError); else setForced(signOutByServer(props.dataDir, resolveAccountDir(props.dataDir, auth.email, props.server)));
          setStore(null);
          // Same rule as the saved-token path above: a forced sign-out
          // explains itself, the user's own logout stays silent.
          if (!userLogoutRef.current) {
            setError('Your session has expired or was revoked. Log in again.');
          }
          setPhase('login');
        };
        made = props.makeStoreFor(auth, onLogout);
        setActiveAccount(props.dataDir, resolveAccountDir(props.dataDir, auth.email, props.server)); // F237b
        setStore(made);
        setPhase('app');
        const kept = keptChangesNotice(props.dataDir, resolveAccountDir(props.dataDir, auth.email, props.server)); // another account's kept changes
        if (kept) publishProblem(kept);
      } catch (e) {
        const msg = e instanceof Error ? e.message : String(e);
        if (msg.includes('holds the instance lock')) {
          setLockMessage(msg);
          props.onLockError?.(msg);
          return;
        }
        setError(msg);
      }
    },
    [props.dataDir, props.makeStoreFor],
  );

  let screen: React.JSX.Element;
  if (phase === 'loading') {
    screen = (
      <Box flexDirection="column">
        <Text>Loading...</Text>
        {lockMessage ? <Text {...theme.error}>{sanitizeForTerminal(lockMessage)}</Text> : null}
      </Box>
    );
  } else if (phase === 'login') {
    screen = (
      <Box flexDirection="column">
        {LoginView ? (
          <LoginView
            width={roomy.current.width}
            height={roomy.current.height}
            requestCode={props.requestCode}
            completeLogin={props.completeLogin}
            passwordLogin={props.passwordLogin}
            onLoggedIn={onLoggedIn}
          />
        ) : loginFailed ? (
          <Text {...theme.error}>Could not load login screen. Press q or Esc to quit.</Text>
        ) : null}
        {error ? <Text {...theme.error}>Error: {sanitizeForTerminal(error)}</Text> : null}
        {forced ? <Text>{forced}</Text> : null}
      </Box>
    );
  } else {
    // #134: the header row (HeaderBar) above the app from 8 rows; at 7 the row goes to the notes
    const header = roomy.current.height >= 8;
    screen = (
      <Box flexDirection="column">
        {header ? <HeaderBar /> : null}
        <App
          store={store!}
          width={roomy.current.width}
          height={roomy.current.height - (header ? 1 : 0)}
          onQuit={props.onQuit}
          startNew={props.startNew}
          onLogout={() => {
            userLogoutRef.current = true;
            store!.dispatch({ type: 'REALLY_LOG_OUT' });
            void handleLogout();
          }}
        />
      </Box>
    );
  }

  // One stable tree in both states, so the hidden screen keeps its state.
  return (
    <Box flexDirection="column">
      {tooSmall ? (
        <Box flexDirection="column">
          {smallLines(size.width, size.height).map((l, i) => (
            <Text key={i}>{l}</Text>
          ))}
        </Box>
      ) : null}
      <Box display={tooSmall ? 'none' : 'flex'} flexDirection="column">
        {screen}
      </Box>
    </Box>
  );
}

export default Root;
