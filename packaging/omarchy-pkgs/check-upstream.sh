#!/usr/bin/env bash
# check-upstream.sh <PKGBUILD read from omarchy-pkgs>: compares the recipe omarchy-pkgs builds with packaging/omarchy-pkgs/PKGBUILD.
# Exit 0 when the two are the same except the first pkgver= line, the first pkgrel= line (each before the first function) and the
# sha256sums=(...) lines (hex or SKIP values only), the lines the update bot changes; 1, with the differing lines, when any other
# line differs (a key line, prepare(), a URL or a further pkgver= or pkgrel= line); 2 when a file cannot be read.
# The differing lines come from a third-party file: they are printed with every control byte shown as ^X text (cat -v).
# A release report stops on 1 or 2 (docs/RELEASE-ASSETS.md).
# proof: test/packaging/omarchy-pkgs-recipe.test.ts
set -u
here=$(CDPATH= cd -- "$(dirname "${BASH_SOURCE[0]}")" && pwd) || exit 2
[[ $# -eq 1 && -f $1 && -r $1 ]] || { echo "check-upstream: usage: check-upstream.sh <PKGBUILD file read from omarchy-pkgs>" >&2; exit 2; }
[[ -f $here/PKGBUILD && -r $here/PKGBUILD ]] || { echo "check-upstream: there is no PKGBUILD next to this script" >&2; exit 2; }
# The lines the update bot may change are left out; a sums line of any other shape stays in, so it shows as a difference.
strip() {
  awk -v h="('[0-9a-f]+'|'SKIP')" '
    s { if ($0 ~ "^[[:space:]]+" h "[)]?$") { if ($0 ~ /[)]$/) s = 0; next } s = 0 }
    $0 ~ "^sha256sums=[(]" h "?([[:space:]]+" h ")*[)]?$" { if ($0 !~ /[)]$/) s = 1; next }
    /^[A-Za-z_][A-Za-z0-9_]*[[:space:]]*[(][)]/ || /^function[[:space:]]/ { f = 1 }
    /^pkgver=[0-9]+(\.[0-9]+)*$/ && !f && !v++ { next }
    /^pkgrel=[0-9]+$/ && !f && !r++ { next }
    { print }' "$1"
}
ours=$(strip "$here/PKGBUILD") || exit 2
theirs=$(strip "$1") || exit 2
out=$(diff <(printf '%s\n' "$ours") <(printf '%s\n' "$theirs")) && exit 0
echo "check-upstream: the omarchy-pkgs recipe differs from packaging/omarchy-pkgs/PKGBUILD in more than pkgver, pkgrel and sha256sums:" >&2
printf '%s\n' "$out" | cat -v >&2
exit 1
