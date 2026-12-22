# snote 0.2.16

This release brings faster startup and terminal rendering, adds `snote --update` to show the right upgrade command for how snote was installed, and prepares signed standalone program packaging and installer hardening across direct, Omarchy and Homebrew installs. Your notes, in the app and on the server, are not changed by the upgrade.

## Update

Omarchy plugin and direct install: when snote shows an update, press `U` and answer `y`, as in 0.2.12. snote checks the release before it installs anything. If a check fails, the old build stays. You can also run `snote --update` at any time to see the right update command for your install.

Homebrew: run `brew update`, then `brew upgrade snote`. The tap is updated after this release is published, so Homebrew may still show 0.2.15 until then.

## What changed

- Added `snote --update` to print tailored update instructions for Omarchy plugin, direct, Homebrew and system package installs.
- Added a `BUILD` identity file (the SHA-256 digest of `cli.js`) to `plugin-dist` alongside `VERSION` and listed it in `SHA256SUMS`.
- Reduced startup and rendering work across CLI `--help`, lazy ICU segmenter loading, cached state snapshots, memoised note list and preview rendering, faster search, sorting, tag hashing, sanitisation, inline markdown, state loading and sync frames.
- Added signed standalone program packaging (`.tar.xz` per target with provenance checks) and hardened the direct installer, in-app updater, Omarchy plugin setup, Omarchy package recipe and Homebrew formula to verify signed program archives and clear `BUN_*` environment variables before launch.

## Still open

Everything listed as open in the 0.2.12 notes is still open. Nothing in this release changes it.
