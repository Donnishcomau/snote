# snote 0.2.15

This is a security fix release. An oversize deletion queue is kept and resent instead of treated as empty, and the Omarchy bar widget uses a qualified color name. Your notes, in the app and on the server, are not changed by the upgrade.

## Update

Omarchy plugin and direct install: when snote shows an update, press `U` and answer `y`, as in 0.2.12. snote checks the release before it installs anything. If a check fails, the old build stays.

Homebrew: run `brew update`, then `brew upgrade snote`. The tap is updated after this release is published, so Homebrew may still show 0.2.14 until then.

## Security fixes

- Before 0.2.15, a deletion-queue file larger than 1 MiB was treated as empty. Adding a deletion then replaced that file with one id, so earlier deletions were no longer recorded. The queue is now read up to 8 MiB, kept, and resent. A file larger than 8 MiB is left unread and is not replaced. A new write still cannot exceed 1 MiB.

## Other changes

- On Omarchy, the bar widget names its accent and foreground colors through the Commons module. The colors on screen are the same. A store check that flagged an unqualified color name no longer matches.

## Still open

Everything listed as open in the 0.2.12 notes is still open. Nothing in this release changes it.
