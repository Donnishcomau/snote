# Release assets: the signed asset list

A release that users install directly from GitHub carries four files, and only these four:

| File | What it is |
| --- | --- |
| `snote-<version>.tar.gz` | the files under `plugin-dist/` of the release tree, owner 0, mtime 0, built the same way every time |
| `snote-install` | a byte copy of `packaging/direct/install` at the release commit (the installer the README downloads) |
| `ASSETS.SHA256SUMS` | line 1 `snote-assets <version> <commit>`, then the SHA-256 of the two files above, nothing else |
| `ASSETS.SHA256SUMS.sig` | the release owner's signature of `ASSETS.SHA256SUMS`, made with the same key and namespace as `SHA256SUMS.sig` |

`scripts/release-asset.sh` writes them into `<export-dir>-assets/`, next to the release tree and never inside it. It needs GNU tar, so it and
the release gate run on the Linux release host.

## Steps, after `release-manifest.sh` has written `SHA256SUMS` and it is signed (docs/RELEASE-SIGNING.md)

1. `bash scripts/release-asset.sh /tmp/snote-public <version> <commit>` writes the three files. Before it makes the assets folder, it checks every
   folder on its path up to `/`: each must be yours or root's, and no other user may write to it unless it is sticky like `/tmp`. A path that fails
   gets no folder. Then it checks that the assets folder is yours and that no other user can write to it,
   and leaves a folder that is not yours as it is. Then it deletes any old `ASSETS.SHA256SUMS.sig` before it writes anything.
   On a normal host `/tmp/snote-public` passes. If the refusal names a folder of yours, another user can write to it (a folder made under
   umask 002 has a group write bit): run `chmod go-w` on that folder, or keep the export in `/tmp`. If it names a folder of another user, you
   cannot fix it: use a path that does not go through it.
2. `bash scripts/release-asset.sh --check /tmp/snote-public <version> <commit>` must print `is right for`. It proves the tarball holds exactly the
   `plugin-dist/` files of the signed `SHA256SUMS`, each byte for byte, that `snote-install` equals `packaging/direct/install`, and that no entry is
   a link, a device, an absolute path, a `..` path or a name with a control character or a backslash.
3. Only now sign, in the assets folder: `ssh-keygen -Y sign -f ~/.ssh/snote-release-main -n snote-release ASSETS.SHA256SUMS` (touch the key; give the PIN).
4. Run `scripts/release-gate.sh <version>` again. It verifies `ASSETS.SHA256SUMS.sig` with the same keys as `SHA256SUMS.sig` and repeats step 2.
5. Upload exactly the four files of the assets folder, the ones the gate checked. Do not rebuild after signing: a rebuild changes nothing when the
   tree is the same, but the files you upload must be the files that were checked. After the upload, download the four files into a new empty
   folder and check that copy, never the assets folder. In the new folder, on the release host, run these three commands. `<repo>` is your own
   checkout of the release commit, and `<version>` and `<commit>` are the ones you gave in step 1.

   ```sh
   ssh-keygen -Y verify -f <repo>/packaging/release/allowed_signers -I snote-release -n snote-release -s ASSETS.SHA256SUMS.sig < ASSETS.SHA256SUMS &&
   head -n 1 ASSETS.SHA256SUMS | grep -xF 'snote-assets <version> <commit>' &&
   tail -n 2 ASSETS.SHA256SUMS | sha256sum --check --strict
   ```

   The first must print `Good "snote-release" signature`. The second must print `snote-assets <version> <commit>`. A complete, validly signed
   set from an earlier release fails here, because its first line names that release. The third must print `snote-<version>.tar.gz: OK` and
   `snote-install: OK`. Any other output, or no output, means the files on GitHub are not the ones you signed for this release: stop and do not
   announce it.

The README installer command checks the tarball against `ASSETS.SHA256SUMS` only. That catches a broken or cut-off download. It does not catch a
tampered release, because the installer does not check the signature. The release gate checks the signature before the upload.

## Standalone program assets (0.2.16 and later)

From `0.2.16` on, the release assets folder carries five additional files (nine in total): `snote-<version>-darwin-arm64.tar.xz`,
`snote-<version>-linux-x64.tar.xz`, `PROGRAMS.PROVENANCE`, `PROGRAMS.SHA256SUMS`, and `PROGRAMS.SHA256SUMS.sig`.

1. Pass `<programs-dir>` (from `scripts/build-binary.mjs`) to step 1: `bash scripts/release-asset.sh /tmp/snote-public <version> <commit> <programs-dir>`.
2. In step 3, sign `PROGRAMS.SHA256SUMS` with the same key and namespace: `ssh-keygen -Y sign -f ~/.ssh/snote-release-main -n snote-release PROGRAMS.SHA256SUMS`.
3. In step 5, upload all nine files and also verify `PROGRAMS.SHA256SUMS.sig`, line 1 `snote-programs <version> <commit>`, and the four SHA-256 lines (`tail -n 4 PROGRAMS.SHA256SUMS | sha256sum --check --strict`).

## The omarchy-pkgs recipe

`packaging/omarchy-pkgs/PKGBUILD` is the recipe the Omarchy package repository (omarchy-pkgs) builds as `pkgbuilds/snote/PKGBUILD`. It
downloads the tarball, `ASSETS.SHA256SUMS` and `ASSETS.SHA256SUMS.sig` of the release, checks the signature with the two release keys written in
the recipe, checks that line 1 names its `pkgver` and that the tarball's SHA-256 is the one the signed list names, and only then unpacks and
installs. It builds nothing and runs no network command after the download.

1. The recipe's key lines are the key lines of `packaging/release/allowed_signers`, in the same order (a test keeps them equal), so a key change
   edits both in one commit. A new signing key must be in the omarchy-pkgs recipe, merged there, before the first release signed with it;
   until then that release's package update fails to build and nothing is shipped.
2. Each release, once omarchy-pkgs holds the package, save its `pkgbuilds/snote/PKGBUILD` into a new empty folder and run
   `bash packaging/omarchy-pkgs/check-upstream.sh <that file>`. It must exit 0: the two may differ only in `pkgver`, `pkgrel` and the
   `sha256sums` values, the lines the update bot changes. Any other difference (a key line, `prepare()`, a download address) stops the release
   report until it is explained.
3. The recipe's `pkgver` is 0.3.0, the first release whose tarball holds `snote.desktop` and the icons it installs (v0.2.13's signed set
   verifies with the recipe but has no app entry, so its package step fails). From 0.3.0 on, `pkgver` is the `version` of `package.json` (a
   test keeps them so), and the version bump moves both in one commit. Do not open the omarchy-pkgs pull request before the v0.3.0 release
   and its four asset files are published: until then the recipe's downloads fail and nothing is built.
