#!/usr/bin/env bash
unset CDPATH   # #1245: no cd in this script searches the caller's CDPATH (a relative cd must stay relative to the current folder)
# Sync vendored Simplenote source from Automattic/simplenote-electron at a pinned commit.
#   scripts/vendor.sh            # copy FILES at UPSTREAM_COMMIT into vendor/simplenote (overwrites!); STUBS are hashed, not copied
#   scripts/vendor.sh --diff     # show what changed upstream (trunk) vs the pinned commit for our file list
#   scripts/vendor.sh --hashes <clone>      # only rewrite vendor/simplenote/UPSTREAM_SHA256.json from the UPSTREAM_COMMIT files of an upstream clone made by git clone (a copied or downloaded .git is not checked); needs git 2.44 or later, as an older git ignores GIT_NO_LAZY_FETCH, so it is refused and nothing is written (#854)
# Every copy run also rewrites UPSTREAM_SHA256.json (path -> sha256 of the upstream file of each FILES and STUBS path, #615);
# STUBS are snote's own stubs of upstream modules, hashed only. test/structure/vendor-upstream-hash.test.ts checks them all.
# Vendored files are GPLv2 (NOTICE) and snote as a whole is GPL-2.0-only (LICENSE). Keep local edits minimal and marked with
# `// OMARCHY:` comments so upstream diffs stay easy to port.
set -euo pipefail
UPSTREAM_REPO=https://github.com/Automattic/simplenote-electron
UPSTREAM_COMMIT=9fddf71c196fa286da614e73075aae906db94b6b   # trunk on 2026-09-08
FILES=(
  lib/types.ts
  lib/search/index.ts
  lib/utils/note-utils.ts lib/utils/note-utils.test.ts
  lib/utils/filter-notes.ts lib/utils/filter-at-most.ts
  lib/utils/tag-hash.ts lib/utils/is-email-tag.ts
  lib/utils/get-note-references.ts lib/utils/task-transform.ts
  lib/state/action-types.ts lib/state/actions.ts lib/state/selectors.ts
  lib/state/data/actions.ts lib/state/data/middleware.ts lib/state/data/reducer.ts
  lib/state/settings/actions.ts lib/state/settings/reducer.ts
  lib/state/ui/actions.ts lib/state/ui/reducer.ts
  lib/state/simperium/reducer.ts lib/state/simperium/middleware.ts
  lib/state/simperium/functions/bucket-queue.ts lib/state/simperium/functions/bucket-queue.test.ts
  lib/state/simperium/functions/in-memory-bucket.ts lib/state/simperium/functions/in-memory-ghost.ts
  lib/state/simperium/functions/note-bucket.ts lib/state/simperium/functions/tag-bucket.ts
  lib/state/simperium/functions/preferences-bucket.ts lib/state/simperium/functions/redux-ghost.ts
  lib/state/simperium/functions/unconfirmed-changes.ts lib/state/simperium/functions/username-monitor.ts
  lib/state/simperium/functions/connection-monitor.ts
)
STUBS=(lib/state/index.ts lib/state/persistence.ts lib/state/analytics/actions.ts lib/state/electron/actions.ts
  lib/state/simperium/actions.ts lib/state/simperium/functions/change-announcer.ts
  lib/state/simperium/functions/tab-close-confirmation.ts lib/utils/platform.ts)
# any other argument would fall through to the copy run, which overwrites vendor/simplenote: refuse it, writing nothing (#1293)
case ${1:-} in ''|--diff|--hashes) ;; *) echo "vendor.sh: unknown argument $1 (use none, --diff or --hashes <clone>); nothing written" >&2; exit 1;; esac
# ROOT is physical: cd -P sets PWD to the physical path, and the x keeps $( ) from dropping a newline at its end; CDPATH
# is cleared so a relative $0 is not looked up elsewhere
ROOT=$(CDPATH= cd -P -- "$(dirname -- "$0")/.." && printf '%sx' "$PWD"); ROOT=${ROOT%x}
# mktemp names must be absolute (put reads its FILE by that path from inside another folder)
case ${TMPDIR:-/tmp} in /*) ;; *) echo "vendor.sh: TMPDIR must be an absolute path; nothing written" >&2; exit 1;; esac
# a symlinked destination would be written through: refuse before the clone, writing nothing (#412)
refuse_link() { if [[ -L $1 ]]; then echo "vendor.sh: $1 is a symlink; nothing written" >&2; exit 1; fi; }
for f in "${FILES[@]}"; do d="$ROOT/vendor/simplenote/${f#lib/}"; while [[ $d != "$ROOT" && $d != / ]]; do refuse_link "$d"; d=${d%/*}; d=${d:-/}; done; done
for d in "$ROOT/vendor/simplenote/UPSTREAM_COMMIT" "$ROOT/vendor/simplenote/UPSTREAM_SHA256.json" "$ROOT/dist" "$ROOT/dist/upstream.diff"; do refuse_link "$d"; done
# the checks above run before the clone; every write after it goes through put (#1126). In a subshell, put enters DEST's
# folder with cd -P and goes on only when PWD (which cd -P sets to the physical path) is that folder's expected path (ROOT
# is physical, so a link at any folder above DEST makes them differ); from then on it works by the last name only, inside
# the folder it holds. The file is made by a noclobber open (it refuses an existing plain file or a link to one, and a new
# name is opened with O_EXCL; a link to a fifo or a device is opened, and the checks below then stop the run; its mode
# comes from the umask, with no chmod), renamed into place right after the name is checked again, and checked to be a
# plain file after the rename. The rename is perl's rename, the rename call itself (perl ships with macOS and git; it
# starts in a few ms, where node takes tens per file): it replaces a link at the name instead of following it, even a link
# to a folder (without -T, which is GNU only, a move would put the file inside it).
put() { # put FILE DEST: write DEST with the bytes of FILE
  local src=$1 dir=${2%/*} base=${2##*/}
  [[ $src == /* ]] || { echo "vendor.sh: $src is not an absolute path; nothing written" >&2; exit 1; }
  ( cd -P -- "$dir" && [[ $PWD == "$dir" ]] || { echo "vendor.sh: a folder in $dir is a symlink; nothing written" >&2; exit 1; }
    n=$base.$$.$RANDOM$RANDOM
    ( set -C; cat -- "$src" > "$n" ) || { echo "vendor.sh: cannot create $dir/$n; nothing written" >&2; exit 1; }
    if [[ -L $base ]]; then rm -f -- "$n"; refuse_link "$2"; fi
    perl -e 'rename($ARGV[0], $ARGV[1]) or exit 1' -- "$n" "$base" || { rm -f -- "$n"; exit 1; }
    [[ -f $base && ! -L $base ]] || { echo "vendor.sh: $2 is not a plain file after the rename; nothing more written" >&2; exit 1; }
  ) || exit 1
}
# mkdirs DIR (a folder under ROOT): make DIR one folder at a time, not with mkdir -p, which would follow a link at any
# part. In a subshell it enters ROOT, then for each part makes that one name inside the folder it holds, enters it with
# cd -P (as ./part, so CDPATH and a part named - play no role) and goes on only when PWD is the expected path, so a link
# at any part, planted before or after that part is made, is refused before anything is made through it. The compare is
# made after entering, on the folder held; PWD is read, not captured by $( ), which would drop a newline at its end.
mkdirs() {
  local rel=${1#"$ROOT"/}
  [[ $1 == "$ROOT"/?* ]] || { echo "vendor.sh: $1 is outside $ROOT; nothing written" >&2; exit 1; }
  ( want=$ROOT
    cd -P -- "$ROOT" && [[ $PWD == "$ROOT" ]] || { echo "vendor.sh: a folder in $1 is a symlink; nothing written" >&2; exit 1; }
    while [[ -n $rel ]]; do
      part=${rel%%/*}; if [[ $rel == */* ]]; then rel=${rel#*/}; else rel=; fi; want=$want/$part
      mkdir -- "$part" 2>/dev/null || [[ -d $part ]] || { echo "vendor.sh: cannot create $want; nothing written" >&2; exit 1; }
      cd -P -- "./$part" && [[ $PWD == "$want" ]] || { echo "vendor.sh: a folder in $1 is a symlink; nothing written" >&2; exit 1; }
    done
  ) || exit 1
}
# write UPSTREAM_SHA256.json (sorted keys, 2-space JSON), one entry per FILES and STUBS path, from the git objects of UPSTREAM_COMMIT in the clone $1 (its working tree is not read; git runs with no inherited GIT_* variable, no lazy fetch (GIT_NO_LAZY_FETCH needs git 2.44 or later: --hashes refuses an older git, and the copy run's own fresh clone is a full clone with nothing to fetch) and no replace refs; the clone must be one made by git clone, as a copied or downloaded .git is not checked); a path that commit lacks writes nothing
write_hashes() {
  node -e 'const fs = require("fs"), c = require("crypto"), run = require("child_process"); const [dir, pin, out, tail, ...files] = process.argv.slice(1); const o = {}; const env = { ...Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith("GIT_"))), GIT_NO_LAZY_FETCH: "1", GIT_NO_REPLACE_OBJECTS: "1", GIT_TERMINAL_PROMPT: "0" };
    for (const f of [...files].sort((a, b) => (a.slice(4) < b.slice(4) ? -1 : 1))) { let blob; try { blob = run.execFileSync("git", ["-C", dir, "cat-file", "blob", pin + ":" + f], { env, stdio: ["ignore", "pipe", "ignore"], maxBuffer: 1 << 26 }); } catch { console.error("vendor.sh: " + dir + " has no " + pin + ":" + f + "; " + tail); process.exit(1); } o[f.slice(4)] = c.createHash("sha256").update(blob).digest("hex"); }
    fs.writeFileSync(out, JSON.stringify(o, null, 2) + "\n");' "$1" "$UPSTREAM_COMMIT" "$2" "$3" "${FILES[@]}" "${STUBS[@]}"
}
if [[ ${1:-} == --hashes ]]; then
  [[ -d ${2:-} ]] || { echo "vendor.sh: --hashes needs an upstream checkout folder" >&2; exit 1; }; [[ $(git version) =~ ^git\ version\ ([0-9]+)\.([0-9]+) ]] && (( BASH_REMATCH[1] * 1000 + BASH_REMATCH[2] >= 2044 )) || { echo "vendor.sh: --hashes needs git 2.44 or later (GIT_NO_LAZY_FETCH); nothing written" >&2; exit 1; }
  h=$(mktemp); write_hashes "$2" "$h" "nothing written" || { rm -f "$h"; exit 1; }; put "$h" "$ROOT/vendor/simplenote/UPSTREAM_SHA256.json"; rm -f "$h"; echo "Wrote UPSTREAM_SHA256.json ($(( ${#FILES[@]} + ${#STUBS[@]} )) files) from $2"; exit 0
fi
WORK=$(mktemp -d)
# remove WORK on every exit; a copy run that stops after its first write says so, not "nothing written" (#1294)
wrote=0; trap 'rc=$?; rm -rf "$WORK"; (( rc == 0 || wrote == 0 )) || echo "vendor.sh: stopped after writing into vendor/simplenote (git status shows what changed)" >&2' EXIT
git clone -q "$UPSTREAM_REPO" "$WORK/up"
if [[ ${1:-} == --diff ]]; then
  for f in "${FILES[@]}"; do
    git -C "$WORK/up" diff --stat "$UPSTREAM_COMMIT" trunk -- "$f" | tail -1
  done
  mkdirs "$ROOT/dist"
  u=$(mktemp "$WORK/diff.XXXXXX"); git -C "$WORK/up" diff "$UPSTREAM_COMMIT" trunk -- "${FILES[@]}" > "$u" || true
  put "$u" "$ROOT/dist/upstream.diff"
  echo "Full diff written to dist/upstream.diff"; rm -rf "$WORK"; exit 0
fi
git -C "$WORK/up" checkout -q "$UPSTREAM_COMMIT"
# the copy loop would take the bytes a link in the checkout points at: refuse a linked FILES path or folder there, writing nothing (#1296)
for f in "${FILES[@]}"; do d="$WORK/up/$f"; while [[ $d != "$WORK/up" ]]; do refuse_link "$d"; d=${d%/*}; done; done
wrote=1
for f in "${FILES[@]}"; do
  dest="$ROOT/vendor/simplenote/${f#lib/}"; mkdirs "${dest%/*}"; put "$WORK/up/$f" "$dest"
done
u=$(mktemp "$WORK/pin.XXXXXX"); echo "$UPSTREAM_COMMIT" > "$u"; put "$u" "$ROOT/vendor/simplenote/UPSTREAM_COMMIT"
j=$(mktemp "$WORK/json.XXXXXX"); write_hashes "$WORK/up" "$j" "UPSTREAM_SHA256.json not written"; put "$j" "$ROOT/vendor/simplenote/UPSTREAM_SHA256.json"
rm -rf "$WORK"; echo "Vendored ${#FILES[@]} files at $UPSTREAM_COMMIT"
