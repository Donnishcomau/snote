// T73: the three login calls the root screen hands to the login screen.
// No side effects when this module loads or when loginCalls() runs.

import type { AuthOpts } from '../core/auth';
import { isAllowed } from '../core/endpoint-check';

// diet2 (#30): the login requests load on the first call, so a signed-in start never parses them.
const auth = (): Promise<typeof import('../core/auth')> => import('../core/auth');

interface LoginCalls {
  requestCode: (email: string) => Promise<unknown>;
  completeLogin: (email: string, code: string) => Promise<string>;
  passwordLogin: (email: string, password: string) => Promise<string>;
}

/**
 * Build the login call trio bound to an optional fake-server URL.
 *
 * With a `server` (`ws://host` or `wss://host`), both HTTP bases point at
 * the same host over http/https. Without one, the production defaults in
 * `src/core/auth` apply and only `appId` is overridden.
 */
export function loginCalls(server: string | undefined, appId: string): LoginCalls {
  let opts: AuthOpts;
  if (server) {
    const base = server.replace(/^ws/, 'http');
    if (!isAllowed(base)) {
      // refused before auth() loads, so nothing is sent. The text loads with import() only on a refused call
      // (net-messages stays out of the start set; never import it statically here). If that load fails, the call
      // still rejects, with the load error: a refused base never falls through to auth().
      const refuse = async (): Promise<never> => {
        const { LOGIN_BASE_REFUSED } = await import('../core/net-messages');
        throw new Error(LOGIN_BASE_REFUSED);
      };
      return { requestCode: refuse, completeLogin: refuse, passwordLogin: refuse };
    }
    opts = { accountBase: base, authBase: base, appId };
  } else {
    opts = { appId };
  }
  return {
    requestCode: async (email) => (await auth()).requestLoginCode(email, opts),
    completeLogin: async (email, code) => (await auth()).completeLogin(email, code, opts),
    passwordLogin: async (email, password) => (await auth()).loginWithPassword(email, password, opts),
  };
}
