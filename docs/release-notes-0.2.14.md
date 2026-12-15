# snote 0.2.14

This is a login fix release. Login now asks for your password first, and the emailed login code is behind `Ctrl+E`. A failed login shows a short message from snote, not the server's error page, and a connection that times out no longer reads as "could not reach". Your notes, in the app and on the server, are not changed by the upgrade.

## Update

snote 0.2.13 checks for an update only after you log in. If its login fails for you, it never offers this update, so use one of these routes.

In snote 0.2.13: on the email step, type your email address and press `Tab`, then type your password and press Enter. If you have no password yet, set one at app.simplenote.com first. Once you are logged in, press `U` when snote shows the update, and answer `y`. snote checks the release before it installs anything. If a check fails, the old build stays. On an Omarchy plugin install, that check currently refuses this update because the public tree is larger than 8 MiB, so use the plugin route below instead.

Omarchy plugin, without logging in: quit snote first (Ctrl+C on the login screen). Run `omarchy plugin update io.github.donnishcomau.snote-simplenote` and confirm. Click the bar button once. When the terminal asks `Update snote now? [y/N]`, answer `y`. Then run `omarchy-restart-shell`.

Direct install, without logging in: quit snote first. Download the installer again and run it, as for a first install: `curl -fL -o snote-install https://github.com/donnishcomau/snote/releases/latest/download/snote-install`, then `bash snote-install`. The installer updates the existing install in place, keeps the previous build as a fallback, and leaves your notes folder untouched.

Homebrew: run `brew update`, then `brew upgrade snote`. The tap is updated after this release is published, so Homebrew may still show 0.2.13 until then.

## What to do now when you log in

Use your password. Type your email address and press Enter, then type your password and press Enter. Press Esc to go back and change the email. If you have no password yet, set one at app.simplenote.com first.

To ask for an emailed code instead, press `Ctrl+E` on the email step or the password step. Simplenote's own login now asks for a reCAPTCHA check, which a terminal app cannot answer, so Simplenote may refuse the request. If it does, snote shows `Simplenote refused the login code request. Press Tab to log in with your password. No password yet? Set one at app.simplenote.com.` and keeps your email on screen. `Tab` opens the password step.

## Login fixes

- Before 0.2.14, login started with the emailed code. On Simplenote's current servers that request was refused, and snote printed the server's error page. Login now starts with the password step. The code request is one key away, and a refusal reads as the message above.
- Any other error reply that is a web page now reads `unexpected reply from <host> (<status>)`, with the host name and status code only.
- A connection that times out, a host name that cannot be found and a refused connection each have their own message, naming the host only. If a login call times out, snote says the host is not answering from this network and may be pausing your connection after failed logins, and to wait a while and try once more. Any other cause still reads `could not reach <host>`. A blog send that fails to connect shows the same wording for your blog's host.
- After three refused logins within a minute, snote pauses further attempts for up to a minute and shows `Too many failed logins. Wait N s, then try again.` A refused code request, a failed connection and a server error do not count toward the three. snote never retries a login by itself.
- While snote waits for the server to answer a login, the login screen ignores keys, so a double Enter sends one login.

## Other changes

- On Omarchy, the snote window now opens tiled when you start it from the bar button, from snote's desktop entry or with the hotkey in the README. Starting snote again brings the open window to the front. snote finds that window by its own window class only, never by its title, so a window from another program with snote in its title can no longer be brought to the front in its place and take what you type next. A launcher made with Omarchy's Install > TUI still opens snote floating.
- If you added the hotkey from an older README (`omarchy-launch-tui --app-id=TUI.float snote`), change its command to `snote --focus-or-launch`. In `~/.config/hypr/bindings.lua` that is `o.bind("SUPER + SHIFT + N", "snote", "snote --focus-or-launch")`. The old command still starts snote in a floating window.
- A `--server` address must now start with `wss://`, or with `ws://` for this computer only (localhost, 127.0.0.1 or [::1]), and must not hold a user name or password. snote refuses any other address before it sends anything, with `This --server address cannot be used to log in: use wss://, or ws:// to localhost.` Logging in without `--server` is not affected.
- Two blog-send tests turned off certificate checking, and the public repository's code scanning (CodeQL) flagged them. They now trust only their own stand-in certificate, and a new test fails if any tracked file turns certificate checks off. This changes tests only. Nothing in the snote you install changes.

## Still open

Everything listed as open in the 0.2.12 notes is still open. Nothing in this release changes it. If Simplenote keeps refusing emailed codes from a terminal app, snote does not try to get round the check: log in with your password.
