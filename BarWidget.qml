import QtQuick
import Quickshell
import Quickshell.Io
import qs.Commons as Commons
import qs.Ui

// Bar widget for snote: a bar button that launches (or focuses) snote, a
// Simplenote client, in a terminal. There is no panel — a left click either
// runs the launcher (snote already on PATH, and up to date) or opens a
// visible setup terminal that installs snote by copying this plugin clone's
// own pre-built files into place (or refreshes them, after a plugin
// update), then launches it. Nothing is compiled; the install is a copy.
// When the machine is missing a new-enough Node.js, this same terminal
// shows the one command that fixes it (setup checks for Node before it
// copies anything, and exits non-zero with that command before the
// launcher line can run).
BarWidget {
  id: root
  moduleName: "io.github.donnishcomau.snote-simplenote"

  // On a left or right bar the slot spans the bar's width (root.barSize),
  // as Omarchy's own icon buttons do; on a top or bottom bar it is the
  // icon button's own width. root.vertical (bool) and root.barSize (int) are
  // declared by Omarchy's BarWidget base, shell/Ui/BarWidget.qml (Omarchy
  // v4.0.6 and 4.6.0); test/packaging/bar-vertical.test.ts test 4 reads them
  // from the pinned Omarchy source (test/fixtures/omarchy-pin.json).
  implicitWidth: root.vertical ? root.barSize : button.implicitWidth
  implicitHeight: button.implicitHeight

  // "unknown" until the shim-file probe below finishes, then "available" or
  // "missing". Starting unknown keeps the tooltip from claiming snote is
  // missing before the check has actually run.
  property string snoteStatus: "unknown"
  readonly property bool snoteAvailable: snoteStatus === "available"

  // Where setup installs the launcher shim (setup puts it there directly),
  // so the probe checks that file instead of trusting the shell's PATH.
  readonly property string snoteShim: Quickshell.env("HOME") + "/.local/bin/snote"

  // "unknown" until the version-compare probe below finishes, then
  // "current" or "stale". A plugin update (`omarchy plugin update`)
  // refreshes this clone's own pre-built payload under plugin-dist/ but
  // not the already installed copy under
  // ~/.local/share/omarchy-snote-plugin/app — this probe is what notices
  // that and routes the next click back through setup, so the copy is
  // refreshed, even though the shim probe still succeeds (pointing at the
  // previously installed copy).
  property string versionStatus: "unknown"
  readonly property bool snoteStale: versionStatus === "stale"

  // Drives the glyph's colour below: true while snote is missing or out
  // of date (theme accent, Commons.Color.accent), false while it is installed and
  // current (the host bar's own text colour, Commons.Color.foreground when no bar
  // is bound). The bar button's foreground binding reads this and
  // re-evaluates whenever it flips.
  readonly property bool needsAttention: root.snoteStatus === "missing" || root.snoteStale

  // tooltip-format:begin
  // A release version the bar may show or put in a link: plain digits and dots.
  function validVersion(v) {
    return typeof v === "string" && /^\d{1,6}\.\d{1,6}\.\d{1,6}$/.test(v)
  }

  // The only link the bar opens: this repository's release page for one version.
  function notesUrl(v) {
    return validVersion(v) ? "https://github.com/Donnishcomau/snote/releases/tag/v" + v : ""
  }

  // status.json is only kept fresh while snote runs (`alive` is its
  // heartbeat, written every 30 s): an old heartbeat means "not running".
  function stoppedSnote(status, nowMs) {
    return typeof status.alive === "string" && nowMs - Date.parse(status.alive) > 120000
  }

  // The version a running snote announces as available, or "" when there is
  // none, the file is old, or the text is not plain digits and dots.
  function announcedVersionOf(status, nowMs) {
    if (status === null || status.update !== "available" || stoppedSnote(status, nowMs)) return ""
    return validVersion(status.updateVersion) ? status.updateVersion : ""
  }

  function formatAgo(diffMs) {
    var sec = Math.floor(diffMs / 1000)
    if (sec < 60) return "just now"
    var min = Math.floor(sec / 60)
    if (min < 60) return min + "m ago"
    var hr = Math.floor(min / 60)
    if (hr < 24) return hr + "h ago"
    var day = Math.floor(hr / 24)
    return day + "d ago"
  }

  function formatTooltip(status, nowMs, baseText, installed) {
    var head = validVersion(installed) ? "snote v" + installed : "snote"
    if (status === null) {
      return baseText.replace(/^snote/, head) + "\nClick: open · Middle-click: new note"
    }
    var lines = []
    var noun = status.count === 1 ? "note" : "notes"
    lines.push(head + " — " + status.count + " " + noun)
    if (status.last !== null) lines.push("Last: " + status.last.title)
    // An old heartbeat means "not running", not a failed sync. A file
    // without `alive` is shown as before.
    var notRunning = stoppedSnote(status, nowMs)
    if (notRunning) {
      if (status.synced === null) {
        lines.push("snote is not running")
      } else {
        lines.push("snote is not running · last synced " + formatAgo(nowMs - Date.parse(status.synced)))
      }
    } else if (status.synced === null) {
      lines.push("Not synced yet")
    } else {
      var ago = formatAgo(nowMs - Date.parse(status.synced))
      lines.push(ago === "just now" ? "Synced just now" : "Synced " + ago)
    }
    // The notice belongs to a running snote: an old process that stopped
    // (crash, kill) must not keep announcing an update the user has taken.
    var newVersion = announcedVersionOf(status, nowMs)
    if (newVersion !== "") {
      lines.push("Update available v" + newVersion)
      lines.push("Right-click: See notes")
    } else if (!notRunning && status.update === "available") {
      lines.push("Update available: omarchy plugin update io.github.donnishcomau.snote-simplenote")
      lines.push("then click this button and run omarchy-restart-shell")
    } else if (!notRunning && status.update === "restart") {
      lines.push("Update downloaded: restart snote / the bar to use it")
    }
    lines.push("Click: open · Middle-click: new note")
    return lines.join("\n")
  }
  // tooltip-format:end

  // Live status snapshot read from the status.json the app writes while
  // it runs; null while the file is missing or unreadable, which
  // falls the tooltip back to defaultTooltip plus the click hint.
  property var statusData: null

  // When the tooltip was last hovered: the only moment the ages shown
  // there are recomputed (no ticking timer).
  property double nowMs: Date.now()

  // Where the app publishes status.json — the same location the app's
  // statusDir() computes: SNOTE_STATUS_DIR when non-empty, else the
  // plugin's data directory under XDG_DATA_HOME (or ~/.local/share).
  readonly property string statusPath: {
    var dir = Quickshell.env("SNOTE_STATUS_DIR")
    if (!dir) {
      var base = Quickshell.env("XDG_DATA_HOME") || (Quickshell.env("HOME") + "/.local/share")
      dir = base + "/omarchy-snote-plugin"
    }
    return dir + "/status.json"
  }

  // status-apply:begin
  // Parse a status.json payload; keep the object only when it actually
  // carries a note count, else fall back to null.
  function applyStatus(raw) {
    try {
      var s = JSON.parse(raw)
      root.statusData = (typeof s.count === "number") ? s : null
    } catch (e) {
      root.statusData = null
    }
    // A fresh status.json while the bar shows "update" or "missing" means
    // something just ran (setup finished and snote started, or an old
    // process still writes): look at the install again, so the update line
    // clears without a shell restart. Only the two probes run, not the
    // status file, so this cannot loop.
    if (root.needsAttention) root.reprobeVersion()
  }

  function reprobeVersion() {
    checkSnoteProc.running = true
    checkVersionProc.running = true
  }
  // status-apply:end

  // FileView cannot observe a file that does not exist yet (status.json
  // appears only after snote first runs), so reprobe() reloads it
  // explicitly on every hover and on the install countdown timer.
  // onFileChanged routes through reload() because text() is stale in
  // the change signal itself.
  FileView {
    id: statusFile
    path: root.statusPath
    watchChanges: true
    printErrors: false
    onLoaded: root.applyStatus(text())
    onLoadFailed: root.statusData = null
    onFileChanged: reload()
  }

  // The installed app's own version stamp, written by setup next to the app
  // (never the data folder). Only plain digits and dots are kept.
  property string installedVersion: ""
  readonly property string installedPath: (Quickshell.env("XDG_DATA_HOME") ||
    (Quickshell.env("HOME") + "/.local/share")) + "/omarchy-snote-plugin/app/VERSION"

  FileView {
    id: installedFile
    path: root.installedPath
    printErrors: false
    onLoaded: root.installedVersion = root.validVersion(text().trim()) ? text().trim() : ""
    onLoadFailed: root.installedVersion = ""
  }

  // The version the running snote announces, or "" (see announcedVersionOf).
  // Recomputed with nowMs, so on hover.
  readonly property string announced: root.announcedVersionOf(root.statusData, root.nowMs)

  readonly property string defaultTooltip: "snote — Simplenote in your terminal"
  readonly property string installTooltip: "Click to install snote (copies the pre-built app, no build)"
  readonly property string updateTooltip: "snote — update available, click to install and launch"
  readonly property string tooltipMessage: snoteStatus === "missing" ? root.installTooltip
    : root.snoteStale ? root.updateTooltip
    : root.formatTooltip(root.statusData, root.nowMs, root.defaultTooltip, root.installedVersion)

  // Resolve a file shipped next to this .qml (the plugin's own clone
  // directory) to a plain filesystem path, the same pattern the camera
  // plugin uses for its probe script: Qt.resolvedUrl gives a file:// URL,
  // and Process.command wants a real path.
  function localPath(name) {
    var url = Qt.resolvedUrl(name).toString()
    if (url.indexOf("file://") === 0) return decodeURIComponent(url.substring(7))
    return url
  }

  readonly property string setupScript: root.localPath("packaging/omarchy/setup")

  // The update action: brings this clone to the newest release, then runs
  // setup. A fixed script; no remote text is ever put in a command here.
  readonly property string updateScript: root.localPath("packaging/omarchy/bar-update")

  // Escape a string as one single-quoted POSIX shell word.
  function shellEscapeSingleQuoted(path) {
    return String(path).replace(/'/g, "'\\''")
  }

  // setup-command:begin
  // Wrap a string in single quotes for one shell pass, escaping any
  // literal single quote inside it.
  function q(s) {
    return "'" + String(s).replace(/'/g, "'\\''") + "'"
  }

  // Build the full command for bar.run. It passes through TWO shells:
  // bar.run executes with `bash -lc`, and the launcher joins its
  // arguments with `cmd="$*"` and runs them again with `bash -c`. One
  // level of escaping is not enough — the setup path must be quoted for
  // the inner shell, and the whole inner command quoted again for the
  // outer one, or a space, quote or $(...) in the path breaks the
  // install or runs as a command.
  function setupCommand(path, shim) {
    var inner = q(path) + " && " + q(shim) + " --focus-or-launch"
    return "omarchy-launch-floating-terminal-with-presentation " + q(inner)
  }
  // setup-command:end

  // After a setup click, bar.run is fire-and-forget, so nothing reports the
  // install back here; reprobe() counts down on a timer until both probes
  // agree the install is done. settle() stops the countdown early once
  // snoteStatus === "available" and versionStatus === "current".
  property int reprobeLeft: 0

  function reprobe() {
    root.reprobeVersion()
    statusFile.reload()
    installedFile.reload()
  }

  function settle() {
    if (root.snoteStatus === "available" && root.versionStatus === "current")
      root.reprobeLeft = 0
  }

  function launchOrHint() {
    if (root.snoteAvailable && !root.snoteStale) {
      if (root.bar) root.bar.run("'" + root.shellEscapeSingleQuoted(root.snoteShim) + "' --focus-or-launch")
      return
    }
    if (root.bar) {
      if (root.snoteStatus === "missing") root.bar.run(root.setupCommand(root.setupScript, root.snoteShim))
      else root.bar.run(root.setupCommand(root.updateScript, root.snoteShim))
      root.reprobeLeft = 15
    }
  }

  // Middle click: a new note. Only meaningful when snote is installed
  // and current; otherwise it does what a left click does (the install
  // path) rather than a broken `--new`. When snote is already running,
  // the shim's `--notify-new` hands the new-note request to that running
  // instance first, and the launcher focuses its window second; with no
  // snote running the request exits non-zero and the launcher cold-starts
  // snote with `--new`, as before.
  function newNote() {
    if (root.snoteAvailable && !root.snoteStale) {
      if (root.bar) root.bar.run("if '" + root.shellEscapeSingleQuoted(root.snoteShim) + "' --notify-new; then '" + root.shellEscapeSingleQuoted(root.snoteShim) + "' --focus-or-launch; else '" + root.shellEscapeSingleQuoted(root.snoteShim) + "' --focus-or-launch --new; fi")
      return
    }
    root.launchOrHint()
  }

  // #30 L5b: while the running snote announces an update (status.json `update: "available"`, only while its update
  // check runs), a left click only ASKS: `--ask-update` hands the request to that snote, which shows its own y/n
  // question, and the launcher focuses it. This widget runs no setup, no download and no install for it.
  function askUpdate() {
    if (root.bar) root.bar.run("'" + root.shellEscapeSingleQuoted(root.snoteShim) + "' --ask-update; '" + root.shellEscapeSingleQuoted(root.snoteShim) + "' --focus-or-launch")
  }

  // notes-action:begin
  // Right-click: open the release notes of the announced version in the
  // browser, and run nothing else. With no announced version it does nothing.
  function openNotes() {
    var url = root.notesUrl(root.announced)
    if (url !== "") Qt.openUrlExternally(url)
  }
  // notes-action:end

  Process {
    id: checkSnoteProc
    command: ["test", "-x", root.snoteShim]
    onExited: function(exitCode) {
      root.snoteStatus = exitCode === 0 ? "available" : "missing"
      root.settle()
    }
  }

  // `packaging/omarchy/bar-update --check` exits 0 when the bar should offer
  // no update: the installed app is newer than this clone, or setup's own
  // `--check` (the plain-text VERSION compare of its idempotent fast path,
  // read without invoking node) says current. One definition, not a copy in QML.
  Process {
    id: checkVersionProc
    command: [root.updateScript, "--check"]
    onExited: function(exitCode) {
      root.versionStatus = exitCode === 0 ? "current" : "stale"
      root.settle()
      installedFile.reload()
    }
  }

  Timer {
    id: reprobeTimer
    interval: 4000
    repeat: true
    running: root.reprobeLeft > 0
    onTriggered: {
      root.reprobeLeft = root.reprobeLeft - 1
      root.reprobe()
    }
  }

  Timer {
    id: ageTimer
    interval: 30000
    repeat: true
    running: button.tooltipHovered
    onTriggered: root.nowMs = Date.now()
  }

  // Shown again (the bar was hidden, or the widget was re-created): look again.
  onVisibleChanged: if (visible) root.reprobe()

  Component.onCompleted: {
    root.reprobe()
  }

  BarIconButton {
    id: button
    anchors.fill: parent
    bar: root.bar
    text: "\uf249"
    foreground: root.needsAttention ? Commons.Color.accent : (root.bar ? root.bar.barForeground : Commons.Color.foreground)
    tooltipText: root.tooltipMessage
    onTooltipHoveredChanged: if (tooltipHovered) { root.nowMs = Date.now(); root.reprobe() }

    onPressed: function(b) {
      if (b === Qt.RightButton) { root.openNotes(); return }
      if (b === Qt.MiddleButton) { root.newNote(); return }
      if (root.snoteAvailable && !root.snoteStale && root.announced !== "") { root.askUpdate(); return }
      root.launchOrHint()
    }
  }
}
