/**
 * #1050: the words snote shows when a login or another request to a server fails. One place to amend:
 * every test imports these. Host names only, and no text the server sent. Copy C4 to C9 in the #1050 brief.
 */

/** C4: request-login answered 400, or with a body that is not JSON (Simplenote now wants a reCAPTCHA token). */
export const CODE_REQUEST_REFUSED =
  'Simplenote refused the login code request. Press Tab to log in with your password. No password yet? Set one at app.simplenote.com.';

/** C5: an error reply whose body is an HTML page. */
export const unexpectedReply = (host: string, status: number): string => `unexpected reply from ${host} (${status})`;

/** C6: a login call whose connection timed out. */
export const loginHostSilent = (host: string): string =>
  `${host} is not answering from this network. It may be pausing your connection after failed logins. Wait a while, then try once more.`;

/** C6b: any other call whose connection timed out. */
export const hostSilent = (host: string): string => `${host} is not answering from this network. Try again in a minute.`;

/** C7: the host name did not resolve. */
export const hostNotFound = (host: string): string =>
  `Cannot find ${host}. Check your internet connection and DNS settings.`;

/** C8: the host refused the connection. */
export const hostRefused = (host: string): string => `${host} refused the connection. Try again in a minute.`;

/** C9: three login calls through one loginCalls() trio failed within a minute; whole seconds left of the pause. */
export const tooManyFailures = (seconds: number): string => `Too many failed logins. Wait ${seconds} s, then try again.`;

/** a --server login base that is not https, or http to the loopback, or carries a user name or password. */
export const LOGIN_BASE_REFUSED = 'This --server address is not allowed for login, so snote sent nothing. Start snote again with wss://, or ws:// to localhost, 127.0.0.1 or [::1], and no username or password.';
