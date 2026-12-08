# snote 0.2.13

This is a security fix release. Four prompts now act only on the note they were opened for, and a failed blog send no longer shows local paths or server text. Your notes, in the app and on the server, are not changed by the upgrade.

## Update

Omarchy plugin and direct install: when snote shows an update, press `U` and answer `y`, as in 0.2.12. snote checks the release before it installs anything. If a check fails, the old build stays.

Homebrew: run `brew update`, then `brew upgrade snote`. The tap is updated after this release is published, so Homebrew may still show 0.2.12 until then.

## Security fixes

- Blog send. Before 0.2.13, if sync removed the note you were asked about, pressing `y` could send the note that was selected instead. That could upload a different private note to your blog as a draft. It needed a blog set up, a second note, and a sync that removed the first while the question was open. A blog send now acts on the note it asked about only. If that note is gone or no longer selected, snote sends nothing and shows `not sent: that note is gone or no longer selected`.
- The same rule for the checklist prompt (`a`), the export prompt (`w`) and the tag editor. If the note is gone or no longer selected, they do nothing and show `not added`, `not exported` or `not changed`, followed by `: that note is gone or no longer selected`.
- A failed blog send shows a short message from snote. It can name your blog's host. It never shows a local file path or text sent back by a server.

## Other changes

- The embedded layout engine (Yoga, used by the terminal interface) ships as a WebAssembly file. That file is now shown to be a byte-for-byte rebuild of facebook/yoga v3.2.1 from source. The recipe, the hashes and the limits of the check are in `docs/reference/yoga-wasm-provenance.md`, and a test pins the bytes. The npm package publishes no signed attestation for the file, so this is a rebuild by one recipe, not a publisher's attestation.
- Three dependencies are updated: cross-spawn, minimatch and ws. None of them is part of the snote you install, and nothing changes for you.

## Still open

Everything listed as open in the 0.2.12 notes is still open. Nothing in this release changes it.
