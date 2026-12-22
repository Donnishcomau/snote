# snote 0.2.17

This is a security, packaging and CI hardening release. Public report sanitisation strips nested HTML comments in linear time, and the Homebrew formula and test suite are tightened for current runners and strict formula audits. Your notes, in the app and on the server, are not changed by the upgrade.

## Update

Omarchy plugin and direct install: when snote shows an update, press `U` and answer `y`, as in 0.2.12. snote checks the release before it installs anything. If a check fails, the old build stays. You can also run `snote --update` at any time to see the right update command for your install.

Homebrew: run `brew update`, then `brew upgrade snote`. The tap is updated after this release is published, so Homebrew may still show 0.2.16 until then.

## What changed

- Hardened public report sanitisation (`src/core/public-log-clean.ts`) with fixed-point linear-time HTML comment stripping, closing four public CodeQL alerts on incomplete multi-character sanitisation and polynomial regex backtracking.
- Fixed `setup-binary` test compatibility on Ubuntu 26.04 (`ubuntu-latest`), where `/usr/bin/env` is a symlink.
- Nested Homebrew formula `url` and `sha256` inside `on_arm` and `on_intel` blocks to pass `brew style` and `brew audit --strict`.
- Stabilised inline-editor burst test timing.

## Still open

Everything listed as open in the 0.2.12 notes is still open. Nothing in this release changes it.
