# Changelog

All notable changes to snote are documented here. Versions follow [Semantic
Versioning](https://semver.org/).

## 0.2.17

This is a security, packaging and CI hardening release. Public report
sanitisation strips nested HTML comments in linear time, and the
Homebrew formula and test suite are tightened for current runners and
strict formula audits. Your notes, in the app and on the server, are
not changed by the upgrade.

### Security and hardening

- Fixed-point linear-time HTML comment stripping in public report
  sanitisation (`src/core/public-log-clean.ts`), closing four public
  CodeQL alerts on incomplete multi-character sanitisation and
  polynomial regex backtracking.

### Packaging and CI

- Fixed `setup-binary` test compatibility on Ubuntu 26.04
  (`ubuntu-latest`), where `/usr/bin/env` is a symlink.
- Nested Homebrew formula `url` and `sha256` inside `on_arm` and
  `on_intel` blocks to pass `brew style` and `brew audit --strict`.
- Stabilised inline-editor burst test timing.

## 0.2.16

This release brings faster startup and terminal rendering, adds
`snote --update` to show the right upgrade command for how snote was
installed, and prepares signed standalone program packaging and
installer hardening across direct, Omarchy and Homebrew installs.
Your notes, in the app and on the server, are not changed by the
upgrade.

### Added

- `snote --update` prints update instructions tailored to your install
  type (Omarchy plugin, direct install, Homebrew or system package).
- `plugin-dist` now ships a `BUILD` identity file holding the SHA-256
  digest of `cli.js`, recorded in `SHA256SUMS`.

### Performance

- Faster startup and `--help` exit by deferring `USAGE` text and
  `Intl.Segmenter` loading until needed, with a fast path for narrow
  characters.
- Smoother terminal updates through cached app state snapshots,
  memoised note list and preview panes, O(1) list boundaries, and
  trimmed store dispatch on incoming sync frames.
- Faster tag hashing, note search, sorting, terminal sanitisation,
  inline markdown rendering, single-pass state loading and
  replacer-free state saves.

### Packaging and security

- Signed per-target standalone program builds (`.tar.xz` for Linux
  x86_64 and macOS Apple silicon) with reproducible build records and
  provenance checks.
- Direct installer, in-app updater, Omarchy plugin setup, Omarchy
  package recipe and Homebrew formula now route through signed
  program tarballs and scrub `BUN_*` environment variables before
  launching snote.

## 0.2.15

This is a security fix release. An oversize deletion queue is kept
and resent instead of treated as empty, and the Omarchy bar widget
uses a qualified color name. Your notes, in the app and on the
server, are not changed by the upgrade.

### Security fixes

- Before 0.2.15, a deletion-queue file larger than 1 MiB was treated
  as empty. Adding a deletion then replaced that file with one id, so
  earlier deletions were no longer recorded. The queue is now read up
  to 8 MiB, kept, and resent. A file larger than 8 MiB is left unread
  and is not replaced. A new write still cannot exceed 1 MiB.

### Other changes

- On Omarchy, the bar widget names its accent and foreground colors
  through the Commons module. The colors on screen are the same. A
  store check that flagged an unqualified color name no longer
  matches.

## 0.2.14

This is a login fix release. Login now asks for your password first,
and the emailed login code is behind `Ctrl+E`. A failed login shows a
short message from snote, not the server's error page, and a connection
that times out no longer reads as "could not reach". Your notes, in the
app and on the server, are not changed by the upgrade.

### Login

- Login starts with your password. Type your email and press Enter,
  then your password and press Enter. Esc goes back to the email step.
  The emailed code is behind `Ctrl+E`, on the email step and the
  password step. Simplenote's own login now asks for a reCAPTCHA check
  that a terminal app cannot answer, so Simplenote may refuse the code
  request. snote then says `Simplenote refused the login code request.
  Press Tab to log in with your password. No password yet? Set one at
  app.simplenote.com.` `Tab` opens the password step.
- Any other error reply that is a web page reads `unexpected reply from
  <host> (<status>)`. The page is never shown.
- A connection that times out, a host name that cannot be found and a
  refused connection each have their own message, naming the host only.
  Any other cause still reads `could not reach <host>`. A blog send that
  fails to connect shows the same wording for your blog's host.
- After three refused logins within a minute, snote pauses further
  attempts for up to a minute and shows how many seconds are left. A
  refused code request, a failed connection and a server error do not
  count. snote never retries a login by itself.
- While snote waits for the server to answer a login, the login screen
  ignores keys, so a double Enter sends one login.

### Other changes

- On Omarchy, the snote window opens tiled when started from the bar
  button, the desktop entry or the README hotkey, and starting snote
  again brings the open window to the front. snote finds that window by
  its window class only, never by its title. A launcher made with
  Install > TUI still opens snote floating.
- The README hotkey now runs `snote --focus-or-launch`. A hotkey copied
  from an older README (`omarchy-launch-tui --app-id=TUI.float snote`)
  still starts snote floating; change its command to
  `snote --focus-or-launch`.
- A `--server` address must start with `wss://`, or `ws://` for
  localhost, 127.0.0.1 or [::1], and must not hold a user name or
  password. Any other address is refused before anything is sent.
- Two blog-send tests turned off certificate checking, and CodeQL on
  the public repository flagged them. They now trust only their own
  stand-in certificate, and a new test fails if any tracked file turns
  certificate checks off. This changes tests only. Nothing in the snote
  you install changes.

## 0.2.13

This is a security fix release. Four prompts now act only on the note
they were opened for, and a failed blog send no longer shows local paths or
server text. Your notes, in the app and on the server, are not changed by
the upgrade.

### Security fixes

- Blog send: before 0.2.13, if sync removed the note you were asked
  about, pressing `y` could send the note that was selected instead. That
  could upload a different private note to your blog as a draft. A blog
  send now acts on the note it asked about only. If that note is gone or
  no longer selected, snote sends nothing and shows `not sent: that note
  is gone or no longer selected`.
- The checklist prompt (`a`), the export prompt (`w`) and the tag editor
  have the same rule. If the note is gone or no longer selected, they do
  nothing and show `not added`, `not exported` or `not changed`, then
  `: that note is gone or no longer selected`.
- A failed blog send shows a short message from snote. It can name your
  blog's host. It never shows a local file path or text sent back by a
  server.

### Other changes

- The embedded layout engine (Yoga, used by the terminal interface)
  ships as a WebAssembly file. That file is now shown to be a
  byte-for-byte rebuild of facebook/yoga v3.2.1 from source. The recipe,
  the hashes and the limits of the check are in
  `docs/reference/yoga-wasm-provenance.md`, and a test pins the bytes.
  The npm package publishes no signed attestation for the file.
- Three dependencies are updated: cross-spawn, minimatch and ws. None of
  them is part of the snote you install, and nothing changes for you.

## 0.2.12

snote can now be installed with Homebrew, on macOS (Apple silicon) and
on Linux. On a direct install and on the Omarchy plugin, one key applies
an update after snote has checked it. Your notes, in the app and on the
server, are not changed by the upgrade.

### Install and update

Homebrew, on macOS (Apple silicon) and on Linux:

```
brew install donnishcomau/snote/snote
```

Homebrew supplies Node. On a Mac it also supplies flock. A Homebrew
install does not check for updates, and `U` does not start one. Update
with `brew upgrade snote`.

Omarchy plugin: when snote shows an update, press `U` and answer `y`.
snote quits and opens the same update as the bar button. That window
asks `Update snote now? [y/N]` before it fetches anything. You can
still run `omarchy plugin update
io.github.donnishcomau.snote-simplenote`, click the bar button once,
then run `omarchy-restart-shell`.

Direct install (`snote-install`): press `U` and answer `y`. snote
saves your changes, downloads the newer release and checks it with the
keys already on this machine. The update helper installs it after
snote has quit. If a check fails, the old build stays.

A first install trusts the release it downloads.

A snote older than 0.2.12 does not run this check, so the update that
brings you to 0.2.12 is not verified. The check runs from 0.2.12 on.

### Security fixes

- Before a plugin update moves the plugin folder, snote checks the
  release signature and checks each file against the signed list. A
  failed check refuses the update.
- A direct-install update uses the same check. A failed check leaves
  the old build in place.
- If a plugin update check fails, the next start does not install the
  copy that failed.
- If a direct install is stopped during its start check, that
  unchecked build is not left as the one that runs.
- A setup error no longer prints a raw path from inside the installer.

### Fixes

- On macOS, after a crash or reboot, snote no longer refuses to start
  because a leftover lock file names a process ID that now belongs to
  another program, or to snote itself. When snote cannot check, the
  refusal names the lock file to remove.
- A waiting autosave no longer writes after you log out.
- A save made in an editor that stayed open across a restart is kept.
- On macOS, a temporary directory in the data folder no longer stops
  start or logout.
- Markdown headings in the preview and in the inline editor are
  coloured by level.
- The inline editor shows the time of the last autosave.
- In nvim, the top line says when the note was last saved. If the note
  stays unsaved, that line uses your theme's warning colour, then its
  error colour.
- The shortcut line under the notes list includes `j` and `k`.
- On the login screen, the sign-up address is a link when the terminal
  supports it, and a plain URL otherwise:
  `https://app.simplenote.com/signup/`.
- The blog token prompt says where to register a Skryf account.
- If start-up cannot read saved data, snote says it kept the file as
  `state.json.corrupt` and that your offline notes were kept.
- With `CI=true` set in the environment, snote still draws in a real
  terminal.
- On macOS, copying a public link uses the system clipboard.
- A Homebrew install on a Mac takes a kernel lock through Homebrew's
  flock, so two copies started together do not both run.
- Note saves still wait until they are on disk. Other writes no longer
  wait on a flush, so a slow disk does not stall every write.
- A one-time prompt asks once, after real use (8 launches and 7 days,
  never at first start), whether you would star snote on GitHub. Press
  `s` to star or `n` for no thanks. With the GitHub CLI (`gh`)
  installed in a standard location (/usr/bin, /usr/local/bin or
  Homebrew), `s` runs `gh auth status`, which has `gh` check your
  sign-in with GitHub, then asks `[y/N]`; only on `y` does snote star
  the repo through your own `gh`. Otherwise `s` opens
  https://github.com/Donnishcomau/snote in your browser. snote never
  reads or stores a GitHub token. Turn the prompt off with
  `--no-star-prompt` or `SNOTE_STAR_PROMPT=off`.

### Notes for PKGBUILD clone users

This is for a git clone you build with `packaging/aur/PKGBUILD`. The
build packages the clone you already have. It does not download a
second copy of snote.

```
git pull
cd packaging/aur && makepkg -Cfsi
```

`makepkg -si` stops when `src/snote-<version>` is left from an earlier
build. Nothing is installed and nothing of yours is removed. `makepkg
-Cfsi` clears that folder and builds. The build also stops if the
clone's version and the version in the PKGBUILD differ.

### Known issues

- If snote is killed (not quit) within about 150 ms of saving with `:w`
  while the editor is open, the note can appear twice at the next start.
  Both copies keep your text; nothing is lost. A normal quit is not
  affected.
- An editor that passes the file to a window that is already open is not
  watched for `:w`, and snote saves nothing from it. Set `SNOTE_EDITOR`
  to a command that waits: `code --wait`, `codium --wait`, `subl -w` or
  `gvim -f`.
- Rare restart cases can still double or lose a change. After a restart
  that downloads every note again, an edit can appear twice: the text is
  doubled, not lost. In rare timing cases, an edit made around a restart
  can be lost. In an unusual case, an untouched line can still be dropped
  when another device moved a line that you deleted offline. After a
  restart, check recent edits in History (`h`).
- With no kernel lock (a Mac without Homebrew's flock, a Linux without
  util-linux, or a data folder on a network drive), two copies started
  at the same moment can both run. Run one snote at a time on that
  folder.

## 0.2.11

Installs from 0.2.0 to 0.2.10 need a one-time reinstall: see the
release notes. This release also fixes sync after a laptop sleeps,
rare doubled changes after a restart and an offline edit that could be
lost after a restart, and adds an opt-in way to write new notes in the
built-in editor. Your saved notes, in the app and on the server, are
not changed by the upgrade.

### Added

- With `SNOTE_NEW_NOTE_EDITOR=inline` set, the `n` key writes a new
  note in the built-in editor. It saves as you type and makes no note
  until you type some text. The external editor stays the default.
- The main screen has a one-line header, `>_ snote`, at the top.
- In nvim, the line at the top of the editor shows `:w save & sync`
  and the time of the last save. The first `:w` of a new note creates
  it while nvim stays open.
- The export prompt (`w`) lets you edit the folder and the file name,
  not only add to the end. It never overwrites a file.

### Changed

- Installs from 0.2.0 to 0.2.10 need a one-time reinstall (`omarchy
  plugin remove`, then `omarchy plugin add`, then one click on the bar
  button) because the public history was rewritten; notes, account and
  unsent changes are kept. See the release notes.

### Fixed

- After a laptop sleep, a connection stuck at `[stale]` now
  reconnects by itself and sends your unsent edits once.
- In two rare sync cases a change could be added to a note twice after
  a restart. Each change now lands once.
- When two devices make the same edit, the note no longer shows a
  conflict block that holds the same text twice.
- If you stopped snote right after a restart that held an offline
  edit, that edit, or another device's change to the same note, could
  be lost. Both are kept now.
- If the server is slow to answer when snote starts with an offline
  edit waiting, another device's change to that note is no longer
  lost, and text you type while snote waits for the reply is kept.
- An edit that is still waiting to be sent now shows as pending in the
  status bar. Quit tells you about it, and logout asks you to type
  `logout` before it removes the edit. If sending that edit fails at
  start-up, it stays counted as unsent.
- A note deleted forever on another device while it is open in the
  built-in editor comes back with your typed text, its tags and its
  pin, and snote says so.
- If the sync service answers a sign-in without a sign-in token, snote
  refuses the reply and saves nothing.
- More invisible format characters in a note, a tag or a server reply
  are kept off the screen and out of export file names.
- If the server redirects a sign-in request, snote no longer sends it
  on to the other address.
- snote removes only its own lock files, and a start no longer waits
  on a lock path that is not a plain file.
- Omarchy setup no longer waits forever when the Node check does not
  finish.
- If the draft copy of a note could not be written during `:w`, later
  `:w` saves in that editor session were not followed. They are now.
- snote no longer reads an update-check file that is too large.
- The status bar no longer stays at `[offline]` with no reason while
  the connection is open.
- Closing the terminal window, or stopping snote, no longer loses the
  last couple of seconds you typed in the built-in editor.
- After you sign out, snote no longer writes your old notes' text back
  to disk.
- The rest is internal checks.

### Known issues

- If snote is killed (not quit) within about 150 ms of saving with
  `:w` while the editor is open, the note can appear twice at the next
  start. Both copies keep your text; nothing is lost. A normal quit in
  that window is not affected.
- An editor that passes the file to a window that is already open is
  not watched for `:w`, and snote saves nothing from it. Set
  `SNOTE_EDITOR` to a command that waits, such as `code --wait`.
- Rare restart cases can still double or lose a change: after a
  restart that re-downloads every note, an edit can appear twice, and
  an edit made around a restart can be lost. After a restart, check
  recent edits in History (`h`). The full list is under 0.2.8 below.
- With no kernel lock (macOS, a Linux without util-linux, or a data
  folder on a network drive), two copies of snote started at the same
  moment can both run. Run one snote at a time on a data folder.
- snote does not check the signature of the checksum list yet, on
  install or on update. Setup checks the files it installs against the
  list, which catches a damaged or changed download but does not show
  who made the release.
- Two devices adding text to one note within about a second once
  produced a garbled note on the real service. It has not been seen
  again.
- With `CI=true` set in the environment, snote draws nothing. Run
  `unset CI` first.

## 0.2.10

A fix for note export: a write cut short, for example by a full disk,
no longer reports `exported`. Your saved notes, in the app and on the
server, are not changed by the upgrade.

### Fixed

- Exporting a note could be cut short by a short write (for example a
  full disk) and still print `exported: <path>`. snote now writes the
  whole file or fails with `export failed: <reason>`, and when the write
  fails it removes the file it created. The same write is used for the
  instance lock file. Your saved notes were not touched by this bug. It
  was found by the Omarchy marketplace review.

### Changed

- The rest is internal checks plus an update to a development-only
  dependency that is not shipped.

### Known issues

- If snote is killed (not quit) within about 150 ms of an identical or
  new `:w` while the editor is open, the note can appear twice at the
  next start. Nothing is lost: both copies keep the text. A normal quit
  in that window is fixed in 0.2.9.
- An editor that hands the file to an already open window is not
  watched for `:w`; the note still saves when the editor closes.
- Without the kernel lock (no `flock`, or a folder that refuses locks,
  such as a network drive), two copies started at the same moment can
  both run. Run one snote at a time on a data folder.
- Rare restart cases from 0.2.8 that 0.2.9 and this release do not
  close remain: see 0.2.8 Known issues. After a restart, check recent
  edits in History (`h`).
- snote does not check the signature of the checksum list yet, on
  install or on update. Setup checks the files it installs against the
  list, which catches a damaged or changed download but does not show
  who made the release.
- If the connection to the sync service opens but sign-in never
  finishes, the status bar can show `[offline]` with no reason.
- With `CI=true` set in the environment, snote draws nothing. Run
  `unset CI` first.
- When two devices make the same edit, the note can show a conflict
  block that holds the same text twice. Nothing is lost.
- The README screenshots show an earlier version. They are refreshed in
  0.2.11.

## 0.2.9

Saving with `:w` syncs while the editor is open, a quit sends your
waiting changes first, and a server sign-out keeps your unsynced
changes, and saves do less work with many notes. Your saved notes
are not changed by the upgrade. Each release's checksum list is now
signed (see Known issues).

### Added

- Writing the file with `:w` in an external editor saves the note and
  syncs it while the editor is still open.
- A normal quit hands pending changes to the server and waits a few
  seconds for the answer. If some could not be sent, snote says how many
  are kept and that they go out at the next start.
- `snote --screen-reader` (or `SNOTE_SCREEN_READER=1`) gives a linear,
  colourless screen for screen readers. `--no-screen-reader` wins over
  the variable. Help, the editor hand-off, search, tags and history work
  in it. `INK_SCREEN_READER` is still ignored.
- When you log out yourself with changes waiting, snote says how many
  and asks you to type `logout`.
- Each save does less work with many notes: snote no longer rewrites
  the whole notes file on every change, only the notes waiting to sync.
  A kill at any moment keeps your edit, including after restoring a
  history version.
- From 0.2.9, each release's list of file checksums (`SHA256SUMS`) is
  signed by the maintainer with a hardware security key. The signature
  (`SHA256SUMS.sig`) and the public keys
  (`packaging/release/allowed_signers`) are published with the release.
  When a release includes `SHA256SUMS`, setup checks the files it
  installs against that list and stops with `update refused: the
  download could not be verified` if one differs.

### Fixed

- A sign-out forced by the server no longer deletes the account's
  unsynced changes and editor drafts. The notice says how many are kept.
  Log in to the same account to sync them.
- Merging when two devices edit one note: both changing the same word
  or line no longer drops the other device's edit; a very large note is
  no longer doubled on editor close; a lone surrogate (a stray
  half-character) in a note no longer crashes snote on editor close or
  loses an inline save, and in a tag name no longer stops the start-up
  re-send of offline edits.
- The inline editor (`i`) stores your text as you type and keeps a
  draft that survives a quit or a crash.
- An editor that returns at once (it handed the file to an open window)
  is detected: snote says `Set SNOTE_EDITOR to a command that waits,
  e.g. code --wait. Nothing was saved`.
- Two snotes starting together on one data folder: snote takes a kernel
  lock on the folder with `/usr/bin/flock`, retries a failed lock once,
  and the notice line says when a start runs without it.
- Restarts: an edit that only moves lines is kept. In the usual case an
  untouched line is no longer dropped when another device moved it, and a
  note deleted forever is no longer brought back by a restart that
  downloads every note again. An edit no longer appears twice after a
  quit and a full re-download.
- Trash (`d`) is no longer ignored once on the real service. Two `y`
  presses in one tick no longer send a blog draft twice, and a blog send
  that finishes while a second question is open no longer makes the next
  `y` do nothing.
- A restored editor draft is no longer cut short.
- Two accounts with similar emails no longer share one local folder.
- Login, blog send and the bar update have a time limit and a size limit
  on what they read. Sync no longer hangs if the server never answers the
  websocket upgrade.
- snote no longer writes through a symlink at its data folder,
  `auth.json`, a `.tmp` file or the setup folders. A save cut off
  halfway leaves no `auth.json.tmp` or `blog.json.tmp`, and logout
  removes any that remain. Setup and the `snote` shim call
  `/usr/bin/env`.
- The bar's update prompt installs the new version (it pulls the plugin
  clone first). The bar shows the installed version and an update names
  its version with a link to its release notes, and stops saying "update
  available" once you are on the latest.
- A stopped over-size bar download no longer makes git dump core.
- After two failed connection attempts the notice line reads
  `sync server not answering, retrying (attempt N)`.
- A quit from the login screen after a sign-out no longer prints the
  unsent-changes line for the old account's changes.
- Two note-id sets no longer grow for the whole session, and the
  start-up copy of your notes is no longer kept in memory all session.
- A pin, trash or tag made while snote catches up after a restart is
  sent once, not twice, and no extra empty version is created.
- A note created while offline is no longer lost at start-up when
  snote's saved state cannot be loaded. It is kept and syncs.
- With three or more devices syncing, a device still catching up no
  longer adds another device's line to a note a second time. A
  restarting device can no longer delete another device's text while it
  catches up (fixed in tests, never seen live). Live trial, 30 Oct: 0
  duplicates in 110 runs, against 2 in 36 before the fix.
- A sync change with a broken character (half of an emoji pair) from
  another device or a misbehaving server no longer makes snote exit. No
  text is lost.
- A note synced from another client or a misbehaving server with
  missing or odd tag fields now shows normally, instead of leaving
  snote's screen blank.
- A note whose copy on the server has tags or system tags that are not a
  list no longer stops snote re-sending your offline edits at start-up.
- A saved data file (`state.json`) with the wrong contents no longer
  crashes start-up or costs you offline notes. A tag with no name, a
  broken tag link or saved history that snote cannot use is dropped
  and the rest of the file loads. If the notes cannot be read, the
  file is set aside as `state.json.corrupt` and your offline notes are
  still kept.
- An edit is no longer lost when an error happens right after it is
  applied.
- Quitting right after an identical `:w` no longer duplicates the note
  at the next start.
- Logout no longer leaves an email-named folder behind.
- Export accepts only real email patterns.
- Opening a note's history loads each revision once, not twice.
- The update check's in-clone git calls carry the same safety flags as
  the other git calls. Setup comments no longer claim signature
  verification.

### Changed

- Pinned notes have a `Pinned` label row. Only the focused pane shows
  the inverse selected row, and its heading is a full-width accent bar.
  The footer names the arrow keys and tag names are no longer cut
  silently. Note titles are cut by screen width, not character count.
- Setup and the first click use the Node.js a standard Omarchy already
  has (through mise). Setup installs nothing but snote.
- Every kind of install (plugin, source, package) gets the update steps
  that fit it.
- snote starts with less code; the update check loads only when it
  runs.
- SECURITY.md lists the 24-hour update re-check, the bar update's
  `git fetch` and the local-path update origin.

### Known issues

- If snote is killed (not quit) within about 150 ms of an identical or
  new `:w` while the editor is open, the note can appear twice at the
  next start. Nothing is lost: both copies keep the text.
- An editor that hands the file to an already open window is not
  watched for `:w`; the note still saves when the editor closes.
- Without the kernel lock (no `flock`, or a folder that refuses locks,
  such as a network drive), two copies started at the same moment can
  both run. Run one snote at a time on a data folder.
- Rare restart cases from 0.2.8 that this release does not close remain:
  see 0.2.8 Known issues. After a restart, check recent edits in History
  (`h`).
- snote does not check the signature of the checksum list yet, on
  install or on update. Setup checks the files it installs against the
  list, which catches a damaged or changed download but does not show
  who made the release.
- If the connection to the sync service opens but sign-in never
  finishes, the status bar can show `[offline]` with no reason.
- With `CI=true` set in the environment, snote draws nothing. Run
  `unset CI` first.
- When two devices make the same edit, the note can show a conflict
  block that holds the same text twice. Nothing is lost.

## 0.2.8

Data-safety fixes for typing, pasting and restarts, a more careful
update path, and clearer lists and status words. Your saved notes are
not changed by the upgrade. Releases are not signed yet (see Known
issues).

### Fixed

- Fast typing or a paste right after a key such as `i` or `/` no longer
  runs list commands on the selected note. When several keys arrive in
  one read, only the first acts as a command; the rest go to the text
  box it opened, never to a yes/no question, and the notice line says
  `Several keys at once: only the first was used`. A yes/no question,
  such as sending a note to your blog or logging out, is answered only
  by a single key. Ctrl+C bunched with other keys no longer quits snote.
- Restarts keep more of your changes:
  - A pin, trash, tag or untag made just after start is no longer undone
    when an offline edit syncs.
  - Tags changed on another device are no longer lost when an offline
    edit syncs after a restart.
  - Undoing an edit just after a restart is no longer lost when the
    server confirms the edit you made before quitting.
  - A change made just after a restart no longer makes the change you
    made before quitting land twice, and a second save waiting behind an
    unconfirmed one lands once.
  - A note deleted forever just after a restart stays deleted.
- When the editor ends with an error while you edit an existing note,
  the next start puts the kept text back into that note if the note
  still holds the text the edit began with. Otherwise it comes back as a
  new note, as before, and the notice says why. A kept file larger than
  1 MiB is left on disk, untouched, and a notice says so. The
  "restored" notice no longer looks like an error.
- Opening History (`h`) on a note with a damaged version no longer
  crashes snote. A version with no usable date reads `unknown date`, and
  a version without text is left out.
- The status bar no longer sits on `[offline]` with no reason. It reads
  `[connecting]` before the first answer, `[stale]` when the connection
  is open but silent, and `[offline]` when it is closed. If the sync
  server keeps ignoring the sign-in, the notice line reads
  `sync server ignored sign-in, retrying (attempt N)`. Pressing `r`
  while not connected says `sync requested`, not `synced`.
- When the server signs you out, snote now closes the old connection
  instead of leaving it open.
- A preview that holds wide characters (Chinese, Japanese, Korean or
  emoji) stays inside the list column.
- In Help at 70 columns by 35 rows, a description no longer touches the
  next key.
- A very large note of non-ASCII text is refused for inline edit
  quickly, without the time and memory it took before.
- Crash reports (`snote --report`) keep common error codes such as
  `ENOSPC` and `EAI_AGAIN`, so they are easier to read. They are also
  stricter about what they include: only the fields snote writes itself
  are used, an upper-case code snote does not know is hidden like a
  lower-case one, and the lines under `Caused by:` are cut.

### Changed

- Note titles in the list are bold. The preview lines are indented under
  the title.
- The footer shows the pin key: `p Pin`, or `p Unpin` when the selected
  note is pinned.
- The version you are running is shown in the app: on the first line of
  Help, and at the right end of the status line when the terminal is 80
  columns or wider.
- snote tells you about a new version while it is open. A line reading
  `Update available: <running> -> <new>` appears above the panes until
  you press Escape in the plain list, which hides it for that version.
  `SNOTE_UPDATE_CHECK=off` turns the check off.
- The check for a new version asks GitHub at most once a day, also
  across restarts, instead of at every start. It remembers the answer
  in a small file, `update-tag-check.json`, in snote's status folder.
- The update step (`setup`) is safer. It stops with
  `snote is running: quit it and run setup again` instead of replacing
  the build under a running snote. It installs the new build beside the
  old one and runs it once before switching; if that fails, the old
  build stays and it says `update failed: kept <version>`.
  `setup --rollback` brings the previous build back. It touches nothing
  in your data folder.
- When a release carries a `SHA256SUMS` file, `setup` checks every file
  against it first and, if one differs, stops with
  `update refused: the download could not be verified`.

### Known issues

- Rare restart cases can still lose or double a change. After a restart
  that re-downloads every note, a note deleted forever can come back, and
  an edit can appear twice (text is duplicated, not lost). An edit that
  only moves lines can be dropped, and so can an untouched line when
  another device moved a line you deleted offline. In rare timing cases
  an edit made around a restart can be lost. If you restart and see a
  difference in a note, check it in History (`h`).
- When the server signs you out, snote deletes the account's folder,
  including changes not yet synced and kept editor text.
- A restored editor draft can, rarely, be cut short.
- Two devices adding text to one note within about a second once
  produced a garbled note on the real service. It has not been seen
  again. Pressing `d` to trash a note was once ignored on the real
  service. It has not been seen again.
- The status can show `[offline]` for a moment after a save, even though
  the edit arrives once.
- Releases are not signed yet. Signature checks are not part of 0.2.8.
- The bar's update prompt can reinstall the version you already have
  when the plugin has not been updated first. Run
  `omarchy plugin update io.github.donnishcomau.snote-simplenote` before
  clicking the bar.

## 0.2.7

A small release. Your saved notes are not changed by the upgrade.

### Fixed

- snote no longer keeps old versions of your notes in memory. The list
  remembered the title and preview of every version of a note it had
  shown, so a long session with a shared note that someone else keeps
  editing used memory without limit. It now keeps them only while the
  note itself is in the list, and a note whose text changed always
  shows its newest title. What you see and what is saved are the same
  as before.
- Opening a note's history no longer keeps old versions in memory for
  the rest of the session. They are released when you close history,
  and opening it again shows them again.

### Changed

- Updated a development-only dependency (`source-map-js`) to 1.2.2. It
  is used only to run the tests and is not part of the program you run.

Thanks to the Omarchy marketplace review for spotting the memory growth.
The cases listed under Known issues in 0.2.6 still apply; this release
does not change them. A fix is planned for 0.2.8.

## 0.2.6

Data-safety and polish fixes. Your saved notes are not changed by the
upgrade.

### Changed

- `i` does not open the inline editor on a note with more than 20,000
  non-ASCII characters (an emoji counts as one); the notice line
  suggests `e` to edit in your editor. Long notes of plain ASCII text
  still open. The 10,000-character line limit is checked first.
- Help cuts a description that does not fit with `…` instead of in the
  middle of a word, and never cuts a key name.
- Help uses the sectioned layout only when its columns are wide enough
  to read; otherwise it shows the one-column list that scrolls with `j`
  and `k`.

### Fixed

- An edit saved less than half a second before snote was closed or
  killed is kept: it is written to disk at once instead of after a
  short delay.

- In the inline editor, Delete removes the character after the caret
  (at a line end it joins the next line, at the end of the text it does
  nothing). It used to delete backwards like Backspace. Backspace is
  unchanged, and so are Alt+Delete and Ctrl+Delete.
- When snote quits normally (`q` or Ctrl+C), the bar tooltip says
  "snote is not running" at once instead of "Synced …" for up to two
  minutes. After a crash or kill the two-minute fallback still applies.
- An edit no longer appears twice after you quit within about two
  seconds of saving. snote now keeps a record of the changes it sent
  but the server had not yet confirmed (`sent-changes.json` in its data
  folder), and on the next start counts the server's copy of such a
  change as its own confirmation. A change that never reached the
  server is still sent, other devices' edits still merge, and a damaged
  record is ignored.
- A note you deleted for good on another device no longer comes back
  on this device after a restart that re-reads the whole note list.

### Known issues

- A change can be lost in three rare cases, all needing a change that
  had not reached the server when snote closed and then a change to the
  same note right after the next start, before snote has caught up with
  the server: a pin, trash or tag on a note edited offline can be
  undone; another device's change to the note's tags, pin or Markdown
  setting is dropped when you change the same setting; and changing a
  note back to exactly how it was before an unconfirmed edit brings the
  edit back. No note text is removed. 0.2.5 behaves the same; a fix is
  planned for 0.2.7.
- A second save made while the first was still unconfirmed, followed by
  a quit and restart, can still double the first edit. In a few rarer
  timing cases around a quit, a crash or a reconnect, a change can still
  appear twice, for example when the server is slow to answer after a
  restart (half a second or more is enough). Nothing is lost in these cases; a
  fix is planned for 0.2.7.

## 0.2.5

The first release since 0.2.3: it also ships every change listed under
0.2.4, which was not released on its own.

### Added

- Below 20x7 snote shows "snote needs at least 20x7 — make the window
  bigger" instead of overlapping panes. It keeps your place, including
  unsaved inline-editor text and an open search, ignores every key but
  `q`, and returns to the same screen when the window is big enough.
  `q` quits from there, except while an inline edit is open, when it is
  ignored too so unsaved text is not lost.
- When Help does not fit the window, it shows a one-column list that
  scrolls with `j` and `k`, so it never draws one row over another at
  any size from 20x7.

### Changed

- The notice line stays on one row, cut to the window width with `…`,
  so it no longer pushes the key hints or the status line away.
- The status line fits its width: when it is wider than the window it
  is cut with `…` instead of squeezed.
- The inline editor uses the same rows as the Preview and draws the
  same divider, so its footer and text no longer land on the key hints
  or the list.
- `i` does not open the inline editor on a note with a line over
  10,000 characters; the notice line suggests `e` to edit in your
  editor.
- The error for a refused endpoint override says what is allowed:
  https, or http only to localhost, 127.0.0.1 or `[::1]`, and never an
  address with a username or password.
- Lint warnings now fail the check, and code comments about
  `SNOTE_NODE` match what the launcher does.

### Fixed

- The Help screen no longer draws one row over another at widths 50-99
  and heights 30 and up.
- When snote is not running, the bar says "snote is not running"
  instead of implying a stale sync.
- Keys typed quickly in the inline editor, or pasted in a burst, are
  no longer lost or applied to stale text, and every arrow key in a
  burst moves the caret once, in order.

## 0.2.4

### Added

- snote checks whether a plugin update is available at start-up, at most once every 24 hours, and says so on its notice line and in the bar tooltip.
- `SNOTE_UPDATE_CHECK=off` turns the check off and also silences the
  local "downloaded, restart" notice. The README has an Updating section
  (the plugin update command, `q` for the diff pager,
  `omarchy-restart-shell`).
- The login screen's email step now shows where to create an account:
  `https://app.simplenote.com/signup/`.

### Changed

- The bar button's middle-click now opens a new note in an already
  running snote, via `snote --notify-new`.
- Pane headings are in the accent colour and bold; the focused heading
  stays inverse.
- In rendered markdown notes, heading rows are accent, links are blue
  and underlined, `inline code` is yellow, and checkboxes are dim or
  green.
- The notes list dims preview lines and shows the selected row in
  accent.
- The tags list shows the selected tag in accent and dims the system
  rows.
- The status line's note count is dim and says `1 note`, not
  `1 notes`.
- The `g add tag` hint is dim.
- The update notice is yellow (the warning colour), not the green used
  for success.

### Fixed

- The launcher finds a mise-installed Node when `XDG_*` or `MISE_*`
  directories are customised.
- The launcher passes the user's arguments through unchanged.
- The update check reports an update available only when the remote
  has something the local plugin clone does not; a clone that is ahead
  of, or has diverged from, its remote stays quiet.
- Quitting snote removes the update notice from the bar's status file,
  so the bar tooltip stops saying "Update available" after
  `omarchy plugin update` without a restart.
- A failed login shows at most 200 characters of the server's reply,
  on one line, instead of a whole error page.
- Login says when the server cannot be reached or does not answer,
  gives up after 15 seconds, and shows `Contacting the server...`
  while it waits.
- When the server signs snote out, the login screen says the session
  ended instead of returning there with no reason.
- A stale `instance.lock` whose process id has been reused by another
  program is reclaimed, instead of snote saying another snote is
  already using this data.
- A failed save or a failed re-send, and a force sync that cannot
  reach the server, shows a red notice instead of crashing or failing
  silently, and one press of force sync shows at most one `force sync`
  notice.
- After a corrupt ghost file, an edit made offline still reaches the
  server.
- An unchanged note is not re-sent.
- A note saved to the server just before a crash comes back on the
  next start, as the server has it.
- A note deleted forever stays deleted after a crash, and a failed
  save at start shows a notice instead of stopping snote.
- An edit or trash made offline is sent on the next start even if the
  note changed on another device meanwhile.
- A note created offline never disappears while snote catches up
  after a restart.
- Tags holding control characters or an emoji selector can be opened,
  renamed and deleted.
- Login waits the full 15 seconds for a slow server before giving up.
- The first key typed into the checklist or export prompt goes only
  into the prompt.
- A paste into the notes list changes nothing and shows
  `Paste ignored`.
- The AUR package passes `namcap`.
- Notes held for an offline catch-up are released even when a later
  step of the catch-up fails.
- An unsent offline change survives several offline sessions until the
  server confirms it.
- `snote --report` shows the real note count.

### Security

- A note's text (for example a shared note) could carry terminal
  control sequences such as OSC 52, which some terminals use to set
  the clipboard. snote now filters OSC, DCS, APC, PM, SOS and C1
  control strings, and every escape sequence except the cursor and
  colour (display CSI) ones the interface itself needs, on both stdout
  and stderr; `INK_SCREEN_READER=true` no longer bypasses that, and
  exported file names drop control characters. Reported in the
  Omarchy plugin marketplace review.
- The `shared with:`, `published:` and blog lines now show sanitised
  server text, and a publish link is used only when its id is valid,
  so `y` can never copy a link built from hostile text.
- Terminal text and export file names drop bidi controls, zero-width
  characters and line/paragraph separators (the emoji joiner is
  kept).
- The crash and report key ring never stores typed text: keystrokes in
  the inline editor and pasted text in any mode are stored as
  `<text>`.
- The inline editor shows control, bidi and zero-width characters as
  visible stand-ins and saves the note's bytes unchanged.
- The output guard keeps Ink's own output unchanged, drops every other
  escape, keeps one state per stream across writes and `Buffer`s, and
  ends a dropped string on `CAN` or `SUB` so later output is not lost.
- snote's own output to stderr goes through the output guard as well.
  The `e` external terminal editor draws note text itself, so what it
  shows is not filtered.
- The update check never lets the plugin clone's git config run
  anything: it reads the origin URL itself, refuses anything that is
  not `https` or a local path, and runs `git ls-remote` outside any
  repository with a clean environment. Its other git steps run in the
  plugin's own clone.
- The bar's first-click setup command quotes the setup path for both
  shells it passes through, so a space or a quote in the path can run
  nothing.
- Endpoint overrides must use https (`http://` only for localhost and
  127.0.0.1), and `NODE_TLS_REJECT_UNAUTHORIZED=0` prints a warning.
  An endpoint address is judged by its parsed host, and one with a
  username or password in it is refused.
- A pasted text containing ESC is stored in the crash key ring as
  `<text>`.
- Signing out (logout) removes only snote's own files, not other files
  in the data folder.
- The one-time migration moves only snote's own old files.
- The update check runs outside any repository, treats a timed-out git
  step as unknown (never available), and accepts only a hex commit id.
- The CI workflow runs with a read-only token and its actions pinned
  by commit SHA.
- The vendored in-memory bucket no longer carries dead debug logging
  that could print account data.
- Logout, both in the app and with `snote --logout`, removes all of
  snote's files in its data folder including `unsynced.json`, and
  `snote --logout` also removes the bar status file. Crash and report
  files, the update-check file and the compile cache stay.
- A blog address must be https, or http only to this machine
  (localhost), and the token is never sent anywhere else. A blog send
  never follows a redirect, so the note text goes only to the address
  you configured.
- Crash reports no longer copy the error text: they keep only known
  words of the message, the error type, its code and the stack frames
  (code locations). `snote --report` redacts an older crash file the
  same way before sharing it, and drops the key list of a crash file
  written by 0.2.3 or older.
- Pasted text in search, the tag editor, prompts and the inline editor
  is drawn safely, with no colours or direction overrides; the inline
  editor still saves exactly what was pasted.
- The compile cache folder is private (0700) and the lock file is
  private (0600).

## 0.2.3

### Changed

- First-click setup installs Node.js 22 through Omarchy
  (`omarchy-install-dev-env node`) when it is missing, so there is no
  manual step.
- The line under the panes says `focus: preview` when the preview pane
  has focus.
- The bar tooltip's sync age keeps updating while the tooltip is open.

## 0.2.2

### Added

- Arrow keys move between the tags, notes and preview panes.
- The tags list filters the notes as you move; Trash is still on Enter.
- Footer key hint `Tab Tags`.
- `snote --new`, and middle-click on the bar button, starts a new note.
- The bar tooltip shows the note count, the last note and the last sync
  time.

### Changed

- Pane headings are bold, and the focused pane is shown inverse.
- Colours come from theme roles, so key hints are blue, and dividers and
  brackets are dim and follow the terminal theme.
- Pinned notes sit above a dim rule instead of ending in ` *`.
- The bar button is a themed Nerd Font glyph and re-checks the install,
  so the tooltip no longer says "Click to install" after setup.

## 0.2.1

### Fixed

- Blog draft links are always absolute. Skryf returns `//host/write/<id>`;
  snote now shows `https://host/write/<id>`, including for drafts sent
  earlier.
- Verified end-to-end: sending a note from snote to Skryf was tested against
  the real service.

## 0.2.0

### Added

- Built-in editor. Press `i` to edit the selected note inside the preview
  pane. Ctrl+S saves through the same sync and merge path as the external
  editor; Esc cancels and asks before discarding unsaved changes. `e` still
  opens your own editor.

### Changed

- The Omarchy bar-button plugin now installs pre-built files, so the first
  click no longer runs an npm build. It needs Node.js 22 or newer, which
  Omarchy installs through mise; if it is missing, run
  `omarchy-install-dev-env node`. `plugin-dist/` is shipped in the public
  repository and CI verifies it matches the source.

### Fixed

- The `snote` launcher tries every Node candidate, and its version check
  ignores `NODE_OPTIONS`.

## 0.1.4

### Security

- `packaging/omarchy/setup` no longer uses `rsync --delete` into an
  existing directory. It refuses when the plugin data directory or
  the build directory is a symlink, builds into a fresh directory it
  creates itself and swaps it in, writes the `~/.local/bin/snote` shim
  through a temp file and only ever over its own shim (marker line, or
  the recognised pre-0.1.4 shim), and `uninstall` removes only what the
  installer created. `install.sh` got the same treatment. Reported by
  the Omarchy plugin marketplace maintainers
  (omacom/omarchy-plugin-marketplace#9458).
- `XDG_DATA_HOME` and `~/.local/bin` are resolved with `realpath -m`
  rather than refused outright for being symlinks (common for dotfile
  managers and second disks); the hard refusal is scoped to the
  directories this installer actually owns.

### Fixed

- Error notices still render red; success and info notices (`draft
  sent to your blog`, `New note saved`) now render green instead of
  looking like failures.

## 0.1.3

### Added

- Send the open note to your blog as a draft with `b`. Skryf
  (https://skryf.art) is the ready-to-go default: the first `b` asks
  only for a Skryf token, with a pointer to where to create one
  (https://skryf.art/settings/keys). Set `SNOTE_BLOG_ORIGIN` to point
  snote at another `https` blog that speaks the same API instead; then
  the first `b` asks for that blog's token. The origin and token are
  stored locally in `blog.json` (mode `0600`), next to the Simplenote
  login. snote posts `{ title, markdown, draft: true }` to
  `<origin>/api/agent/posts`. A note that was already sent asks before
  creating another draft. The preview shows `Sent as draft`, the date,
  and the editor URL. That line stays on this machine; it is not written
  into the note. Tags are not sent. Checklist lines are rewritten to
  `☐` and `☑` before the post. Publishing the draft live stays on the
  blog.
- A new demo GIF in the README and the plugin listing shows the blog
  send flow.

### Fixed

- A second blog send's `y` answer could be dropped right after the
  first send.
- The saved blog token and send records were lost on restart.

### Changed

- The direct `esbuild` dependency is `0.28.2`.
- `vitest` and `@vitest/mocker` are `4.1.11`.
- The Omarchy plugin marketplace listing moved to a new plugin id,
  `io.github.donnishcomau.snote-simplenote`, because the marketplace
  can't move a listing between repos. Remove any old listing under
  the previous id and add the plugin again to pick up the new one.

## 0.1.2

### Added

- An Omarchy bar-button plugin now lives in this repo (`manifest.json`,
  `BarWidget.qml`, `preview.png`, `snote-icon.png`,
  `packaging/omarchy/setup` and `uninstall`). Install it with one command:
  `omarchy plugin add https://github.com/donnishcomau/snote --enable`. If
  snote isn't installed yet, the first click builds and installs it through
  `mise` (Node 22, `npm ci`, then the build), with no `sudo`; it installs a
  `~/.local/bin/snote` shim and rebuilds automatically after a plugin
  update.
- `docs/INSTALL.md` now holds the manual pacman/makepkg install steps,
  linked from the README.

### Changed

- The bundle is 8.5% smaller: Ink's unused devtools code (and the `ws`
  package it pulled in) is stripped from the build.

## 0.1.1

### Fixed

- `snote --version` (or `-v`) now prints `snote 0.1.1`, so the version the
  bug-report template asks for is easy to get.

## 0.1.0 — initial public release

First public release of snote, a keyboard-driven terminal client for
Simplenote built for Omarchy.

### Features

- Three-pane TUI (tags / notes / preview) with full keyboard navigation
  (`j`/`k`, `Tab`, arrow keys).
- Rendered markdown preview (`v`) alongside the raw note editor.
- Note editing through your `$EDITOR` (or Omarchy's Omawrite by default),
  with checklist item toggling (`c`) and adding (`a`) inline.
- Tagging: a dedicated tags pane, add/rename/delete/reorder tags (`g`, `t`,
  `R`, `x`, `J`/`K`).
- Search (`/`), sort by modified/created/A-Z with reverse order (`s`/`S`),
  and pinning (`p`).
- Trash workflow: move to trash, restore, delete forever, and empty trash
  (`d`, `u`, `D`, `T`, `E`).
- Publish/unpublish a note and copy its public link (`P`, `y`).
- Note history with restore (`h`).
- Export a single note to a `.md` file (`w`).
- Login by email code or password; log out with a confirmation (`L`).
- `snote --check` diagnostic command and `snote --report` bug-report bundle.
- Terminal colours use only the 16 ANSI colours from your theme — no
  hardcoded palette.

### Sync reliability

- Sync runs on Simperium, the same service the official Simplenote apps use,
  keeping notes, tags, and pins consistent across devices.
- Offline edits are queued locally and sent once the connection is back, and
  are rebased three-way onto the server's current version so a concurrent
  remote edit no longer causes data loss on reconnect.
- An edit made while snote is closed is still delivered after the next
  launch, including when the server's catch-up reply carries no changes of
  its own.
- One sync client instance per account data directory, enforced by a lock
  file, so two processes can no longer race and corrupt local state.
- Published links use `https://simp.ly/...` rather than plain `http`.

### Security hardening

- All server-supplied text (note content, tags, and other synced strings)
  passes through a terminal sanitizer before it is rendered, closing a class
  of terminal control-sequence injection issues, including in the tag editor
  and the note preview's tag line.
- The account token is bound to the server it came from and is never sent
  elsewhere.
- The local data directory and its files are created with restrictive
  permissions (`secureMkdir`, 0600 files) instead of the previous default
  directory mode.
- Note export no longer follows a symlink at the destination path.
- Emoji with a variation selector (e.g. a heart with `U+FE0F`) no longer
  misaligns the panes; the sanitizer now strips variation selectors.
