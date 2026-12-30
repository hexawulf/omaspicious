pragma ComponentBehavior: Bound
import QtQuick
import qs.Commons
import qs.Commons as Commons
import qs.Ui
import "panel"

// The animal of the year and the lunar date in the bar. A click opens the almanac.
BarWidget {
  id: root
  moduleName: "io.github.hexawulf.omaspicious"
  implicitWidth: button.implicitWidth
  implicitHeight: button.implicitHeight

  // Bar.qml looks for these on the widget.
  readonly property bool opened: panelLoader.item ? panelLoader.item.opened === true : false
  readonly property bool popoutSwitchClosing: panelLoader.item ? panelLoader.item.popoutSwitchClosing === true : false
  readonly property real openPanelIndicatorWidth: label.implicitWidth
  readonly property real openPanelIndicatorHeight: label.implicitHeight

  function open() { if (panelLoader.item) panelLoader.item.open() }
  function close() { if (panelLoader.item) panelLoader.item.close() }
  function toggle() { if (opened) close(); else open() }
  function closeForPopoutSwitch() { if (panelLoader.item) panelLoader.item.closeForPopoutSwitch() }

  // ---- The time. Closed, the timer waits for the next full hour; open, for the next minute.
  function tick() {
    var d = new Date()
    almanac.now = { year: d.getFullYear(), month: d.getMonth() + 1, day: d.getDate(), hour: d.getHours(), minute: d.getMinutes() }
    var seconds = (opened ? 60 : 3600) - (opened ? 0 : d.getMinutes() * 60) - d.getSeconds()
    clock.interval = Math.max(1000, seconds * 1000 - d.getMilliseconds() + 20)
    clock.restart()
  }
  onOpenedChanged: tick()
  Component.onCompleted: {
    tick()
    findService()
  }

  Timer { id: clock; onTriggered: root.tick() }

  // A timer stands still while the computer sleeps. Omarchy locks the session then, so unlocking is the
  // moment to look at the time again.
  Connections {
    target: root.bar
    ignoreUnknownSignals: true
    function onSessionLockedChanged() {
      root.tick()
      if (root.service) root.service.tick()
    }
  }

  Model {
    id: almanac
    settings: root.settings || ({})
    active: root.opened
    observatory: root.service ? root.service.observatory : ""
    onSettingChanged: function(key, value) { root.save(key, value) }
  }

  // Shown at once here. Omarchy writes shell.json and hands the same settings back.
  function save(key, value) {
    var next = Object.assign({ id: root.moduleName }, root.settings)
    next[key] = value
    root.settings = next
    if (root.bar && root.bar.shell && typeof root.bar.shell.updateEntryInline === "function") root.bar.shell.updateEntryInline(root.moduleName, next)
  }

  // ---- The one service behind all bars. It may start a little after the bar does.
  property var service: null
  property int serviceTries: 0

  function findService() {
    var shell = root.bar ? root.bar.shell : null
    service = shell && typeof shell.serviceFor === "function" ? shell.serviceFor(root.moduleName) : null
    if (service) service.configure(root.settings)
    else if (++serviceTries < 10) serviceRetry.restart()
  }
  Timer { id: serviceRetry; interval: 1000; onTriggered: root.findService() }

  function injectPanel() {
    var panel = panelLoader.item
    if (!panel) return
    panel.bar = root.bar
    panel.settings = root.settings
  }
  onBarChanged: {
    injectPanel()
    findService()
  }
  onSettingsChanged: {
    injectPanel()
    if (service) service.configure(root.settings)
  }

  Loader {
    id: panelLoader
    visible: false
    Component.onCompleted: setSource(Qt.resolvedUrl("Panel.qml"), { m: almanac, anchorItem: button, hostWidget: root })
    onLoaded: root.injectPanel()
  }

  ShellIpc {
    target: root.moduleName
    function open(): void { root.open() }
    function close(): void { root.close() }
    function show(): void { root.open() }
    function hide(): void { root.close() }
    function toggle(): void { root.toggle() }
  }

  WidgetButton {
    id: button
    anchors.fill: parent
    bar: root.bar
    labelVisible: false
    hasVisualContent: true
    pressFeedbackButtons: Qt.NoButton
    fixedWidth: root.vertical ? -1 : Math.ceil(label.implicitWidth + 2 * scaledHorizontalMargin)
    fixedHeight: root.vertical ? Math.ceil(label.implicitHeight + 2 * scaledVerticalPadding) : -1
    onPressed: function(mouseButton) { if (mouseButton === Qt.LeftButton) root.toggle() }

    BarLabel {
      id: label
      anchors.centerIn: parent
      m: almanac
      vertical: root.vertical
      thickness: root.barSize
      ink: root.bar ? root.bar.barForeground : Commons.Color.bar.text
    }
  }
}
