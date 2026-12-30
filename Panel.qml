pragma ComponentBehavior: Bound
import QtQuick
import Quickshell
import Quickshell.Io
import qs.Commons
import qs.Ui
import "panel"
import "panel/Once.js" as Once

// The window of the almanac. The content is built when it first opens.
Panel {
  id: root
  moduleName: "io.github.hexawulf.omaspicious"
  manageIpc: false

  required property Model m
  required property Item anchorItem
  required property var hostWidget

  function open() {
    m.show("day")
    m.goToToday()
    m.unfolding = Once.firstToday(m.todayKey)
    controller.show()
  }

  function copy() {
    var date = m.iso(m.selected)
    Quickshell.execDetached(["wl-copy", "--", date])
    m.message = m.t("find.copied", date)
  }

  // One fixed address, and only on a click.
  readonly property string repository: "https://github.com/hexawulf/omaspicious"
  function openRepository() {
    Util.execArgv(["xdg-open", repository])
    close()
  }

  // Into the download folder, and never over a file that is already there.
  function save() {
    if (writer.running) return
    writer.command = ["bash", "-c", writer.script, "bash", "omaspicious-" + m.iso(m.selected), m.calendarFile()]
    writer.running = true
  }

  Process {
    id: writer
    readonly property string script: `
      set -uo pipefail
      dir=$(xdg-user-dir DOWNLOAD 2>/dev/null)
      [ -d "$dir" ] || dir=$HOME
      for n in "" -2 -3 -4 -5 -6 -7 -8 -9; do
        file="$dir/$1$n.ics"
        [ -e "$file" ] && continue
        if (set -C; printf %s "$2" > "$file") 2>/dev/null; then printf %s "$1$n.ics"; exit 0; fi
      done
      exit 1`
    stdout: StdioCollector { id: written }
    onExited: function(code) { root.m.message = code === 0 ? root.m.t("find.saved", written.text) : root.m.t("find.notSaved") }
  }

  Binding { target: root.m; property: "roomWidth"; value: panel.availableCardWidth; when: panel.availableCardWidth > 0 }
  Binding { target: root.m; property: "roomHeight"; value: panel.availableCardHeight; when: panel.availableCardHeight > 0 }

  KeyboardPanel {
    id: panel
    anchorItem: root.anchorItem
    owner: root.hostWidget
    bar: root.bar
    open: root.opened
    padding: 0
    focusTarget: panel.loadedContent
    contentWidth: panel.fittedContentWidth(root.m.cardWidth)
    contentHeight: panel.fittedContentHeight(panel.loadedContentHeight)

    content: PanelContent {
      m: root.m
      anchors.fill: parent
      roomHeight: panel.availableCardHeight - panel.verticalContentInset
      onEscaped: root.close()
      onCopyRequested: root.copy()
      onSaveRequested: root.save()
      onRepoRequested: root.openRepository()
      onTabRequested: function(direction) {
        if (root.bar && typeof root.bar.switchPanelFrom === "function") root.bar.switchPanelFrom(root.hostWidget, direction)
      }
    }
  }
}
