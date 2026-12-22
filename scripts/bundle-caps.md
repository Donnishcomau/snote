# Bundle Size Cap History

Source of truth for active caps: `scripts/bundle-caps.json` (read by `test/helpers/bundle-size.ts`,
pinned as a review tripwire in `test/structure/bundle-cap.test.ts`; centralized in `#767`).

When raising or lowering a cap in `scripts/bundle-caps.json`, update the matching literal pin in
`test/structure/bundle-cap.test.ts` and append a dated entry below with the measured byte count and reason.

## `BUNDLE_CAP` (cap c: single-file bundle total)

- **2026-10-16 (chunk-keys slice 2)**: `1,545,000 -> 1,565,000` (measured `1,544,516` bytes at `8755a49` in a normal checkout, giving `20,484` bytes of headroom, the same margin as the `2026-10-07` and `2026-10-09` raises; a regression of Ink devtools and `ws` (~129 KB) still exceeds it; `test/cli/bundle-size.test.ts` guards that directly).
- **2026-10-21 (`#30cap`, split cap)**: `1,565,000 -> 1,600,000` for the single-file total only (cap c). The updater is lazy-loaded, so the cost of a normal start is capped separately (`STARTUP_CAP`, cap a) and the updater's own chunks too (`LAZY_CAP`, cap b).
- **2026-10-22 (`cap3`)**: `1,600,000 -> 1,620,000` for the lazy `0.2.9` installer code.
- **2026-10-30 (`#478` carrier, revised)**: `1,620,000 -> 1,624,000` (measured `#478` `1,620,463`, `#543` `1,622,164`, `#545` `+193`; all three queued).
- **2026-10-30 (`#555`)**: `1,624,000 -> 1,624,300` (measured `#555` `1,623,693` alone, `+429`; `1,624,094` stacked on `#553`'s `+401`).
- **2026-10-30 (`#558`)**: `1,624,300 -> 1,624,600` (measured `1,624,490` with `#558` and `#553` added to `#555`: absent tags and `systemTags` are filled at the mend seam).
- **2026-10-31 (`#553` v9)**: `1,624,600 -> 1,625,200` (measured `1,624,478`; v9 adds an estimated `+110` to `+150`; `#562` follows).
- **2026-11-02 (`#606`)**: `1,625,200 -> 1,625,800` (measured `1,625,519`; the `secureExclusiveCreate` fix is `+436`; headroom comes back with the `#572` diet).
- **2026-11-03 (`#572` diet)**: `1,625,800 -> 1,603,900` (measured `1,591,814` with the websocket client-only plugin, `-33,843`; `+12,000` = `2,000` Q-REG-08 floor + about `10,000` for `0.2.11` work items 2 to 10).
- **2026-11-03 (`0.2.11` caps, `#674`)**: `1,603,900 -> 1,609,000` (measured main `3751be4c` `1,598,534`; the `0.2.11` changes still to land sum about `7,233`).
- **2026-11-06 (`0.2.11` stack, owner call)**: `1,609,000 -> 1,613,000` (measured main `47402122` + `#706` rev4 + `#711` + `#710` `1,610,491`).
- **2026-11-06 (`#713` diet)**: `1,613,000 -> 1,598,700` (measured `fa011e86` + `#713` `1,594,513`, `-16,358`: `ansi-styles` once, not four times; cut by the win minus the `2,000` Q-REG-08 floor, CAPS-0.2.12 ruling 2).
- **2026-12-22 (`0.2.16` backlog, owner A1 ruling on `#1487`)**: `1,598,700 -> 1,625,000` (`+26,300` B bounded raise for Milestone `0.2.16` Waves 1-7; `STARTUP_CAP` and `LAZY_CAP` unchanged).
- **2026-12-22 (`#819` minimal start shell + `#168`/`#169`/`#170` headroom, owner approval)**: `1,625,000 -> 1,675,000` (measured `1,634,500` bytes after rebasing `#819` onto `3ff98d70`; owner-approved bounded raise covering `#819` plus `#168`, `#169`, and `#170` headroom).
- **2026-12-22 (`#169` public report log + `#170` headroom, owner standing ruling on `#1487`)**: `1,675,000 -> 1,720,000` (measured `1,693,051` bytes after rebasing `#169` onto `33c9d342` with SA hardening fixes; covers `#169` plus upcoming `#170` with `26,949` B headroom).

## `STARTUP_CAP` (cap a: plugin-dist start set)

Bytes of `cli.js`, `snote-main.js`, and everything they import statically.

- **2026-10-21 (`cap2`)**: `1,583,000 -> 1,595,000` once for `0.2.9` (`109` measured `1,583,446`; `f237`, `f237b`, the bar chain and `sync-8` follow).
- **2026-10-26 (`#137`)**: `1,596,000 -> 1,597,000` for the logout warning (`+`about `1,060` bytes).
- **2026-10-28 (`#387`)**: `1,597,000 -> 1,598,000` for the inline autosave.
- **2026-10-28 (`#97` `97b`)**: `1,598,000 -> 1,599,500` for the write watch (covers `97c` to `97f`).
- **2026-10-29 (`#97` `97e`)**: `1,599,500 -> 1,600,100` for the sidecar after each write (`97e` measured `+748`).
- **2026-10-29 (`#97` `97g`)**: `1,600,100 -> 1,601,000` for the sidecar at close (`97g` measured `+285`).
- **2026-10-29 (`#494` with `#415`)**: `1,601,000 -> 1,601,200` for the preview strip (`#494` `+120`) stacked on the simperium queue trim (`#415` `+571`, stacked `1,601,074`).
- **2026-10-30 (`#336a` with `#337`)**: `1,601,400 -> 1,605,000` for the pending-notes file (`336a` `+1,698`) and the held-send fix (`337` `+~900`) plus the `336a` data-loss fixes A1-A3; `diet3` must free bytes before anything else starts.
- **2026-10-30 (`#336a` with `#337c` and `#545`)**: `1,605,000 -> 1,605,600` (measured `1,605,150` with `#541` + `#542`; `#545` about `+152`); `diet3` resets.
- **2026-10-30 (`#546` `diet3`)**: `1,605,600 -> 1,598,300` (measured S `1,594,799`; headroom for `#545` `#543` `#478` `#475`, `+3,130` estimated).
- **2026-10-30 (`#555`)**: `1,598,300 -> 1,599,000` (measured `#555` `1,598,473` alone, `+429`; `1,598,874` stacked on `#553`).
- **2026-10-30 (`#558`)**: `1,599,000 -> 1,599,400` (measured `1,599,268` with `#558` and `#553` added to `#555`).
- **2026-10-31 (`#553` v9)**: `1,599,400 -> 1,600,000` (measured `1,599,256`; v9 adds an estimated `+110` to `+150`; `#562` follows).
- **2026-11-02 (`#606`)**: `1,600,000 -> 1,600,600` (measured main `8f510eba` `1,599,859`; fix `1,600,295`, `+436`; headroom returns with the `#572` diet).
- **2026-11-03 (`#572` diet)**: `1,600,600 -> 1,578,600` (measured `1,566,599` with the websocket client-only plugin, `-33,797`; `+12,000` = `2,000` Q-REG-08 floor + about `10,000` for `0.2.11` work items 2 to 10).
- **2026-11-03 (`0.2.11` caps, `#674`)**: `1,578,600 -> 1,583,000` (measured main `3751be4c` `1,571,864`; the `0.2.11` changes still to land sum about `7,176`).
- **2026-11-06 (`0.2.11` stack, owner call)**: `1,583,000 -> 1,586,000` (measured main `47402122` + `#706` rev4 + `#711` + `#710` `1,583,738`).
- **2026-11-06 (`#713` diet)**: `1,586,000 -> 1,571,700` (measured `fa011e86` + `#713` `1,567,796`, `-16,322`; cut by the win minus the `2,000` floor, CAPS-0.2.12 ruling 2).
- **2026-12-22 (`#819` minimal start shell, owner approval)**: `1,571,700 -> 1,436,000` (measured `1,432,069` bytes on `3ff98d70` with on-demand features split into lazy chunks, crash-import fallback, lazy failure recovery, and pending-chunk input hold; `-135,700` B below previous cap, `3,931` B headroom above `MIN_MARGIN = 2,000`).
- **2026-12-22 (`#168` report-agent startup shell, owner ruling on `#1487`)**: `1,436,000 -> 1,449,000` (measured `1,445,330` bytes after rebasing `#168` onto `66344e20` and adding crash hand-off tracking + 80x24 wrapped TUI report footer sizing in `src/core/crash-notice.ts`, `src/tui/report-ask.tsx`, and `src/tui/MainPanes.tsx` while keeping `src/core/report-agent.ts` strictly lazy; `3,670` B headroom above `MIN_MARGIN = 2,000`).
- **2026-12-22 (`#169` CLI flag wiring in `src/cli/main.tsx`, owner standing ruling on `#1487`)**: `1,449,000 -> 1,450,000` (measured `1,446,208` bytes after rebasing `#169` onto `33c9d342` while keeping `src/core/public-log.ts` and `src/core/public-log-clean.ts` strictly lazy; `3,792` B headroom above `MIN_MARGIN = 2,000`).

## `LAZY_CAP` (cap b: updater dynamic-import chunks)

- **Current (`30,000` bytes)**: bytes of the updater's own dynamic-import chunks and what only they pull in.

## `MIN_MARGIN` (minimum headroom floor)

- **2026-12-22 (`#767`)**: `2,000` bytes — minimum remaining headroom before `checkCapMargin` raises a margin warning.
