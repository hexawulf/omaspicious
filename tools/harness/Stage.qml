import QtQuick
import qs.Commons
import qs.Commons as Commons
import qs.Ui
import "../../panel"

// A strip of bar and the open card on a plain screen. Used by tools/panel-shot.mjs, never by the plugin.
Rectangle {
  id: stage
  property var job: ({})
  readonly property string bar: job.bar || "top"
  readonly property bool upright: bar === "left" || bar === "right"
  readonly property real strip: upright ? Style.bar.sizeVertical : Style.bar.sizeHorizontal
  readonly property real gap: Style.gapsOut
  readonly property alias content: content
  readonly property alias model: m

  width: job.width || 2560
  height: job.height || 1440
  color: job.ground || Qt.darker(Commons.Color.background, 1.35)

  Model {
    id: m
    roomWidth: stage.width - (stage.upright ? stage.strip + 2 * stage.gap : 2 * stage.gap)
    roomHeight: stage.height - (stage.upright ? 2 * stage.gap : stage.strip + 2 * stage.gap)
    onSettingChanged: function(key, value) {
      var next = Object.assign({}, m.settings)
      next[key] = value
      m.settings = next
    }
  }

  Image {
    anchors.fill: parent
    source: stage.job.wallpaper || ""
    fillMode: Image.PreserveAspectCrop
    asynchronous: false
  }

  Rectangle {
    id: strip
    x: stage.bar === "right" ? parent.width - width : 0
    y: stage.bar === "bottom" ? parent.height - height : 0
    width: stage.upright ? stage.strip : parent.width
    height: stage.upright ? parent.height : stage.strip
    color: stage.job.transparent ? "transparent" : Commons.Color.bar.background
    BarLabel {
      id: label
      m: stage.model
      anchors.centerIn: parent
      vertical: stage.upright
      thickness: stage.strip
      ink: Commons.Color.bar.text
    }
  }

  BorderSurface {
    id: card
    visible: !stage.job.closed
    readonly property real edge: Border.left(borderSpec) + Border.right(borderSpec)
    readonly property real edgeY: Border.top(borderSpec) + Border.bottom(borderSpec)
    width: m.cardWidth
    height: content.implicitHeight + edgeY
    x: stage.bar === "left" ? stage.strip + stage.gap : stage.bar === "right" ? stage.width - stage.strip - stage.gap - width : Math.round((stage.width - width) / 2)
    y: stage.bar === "top" ? stage.strip + stage.gap : stage.bar === "bottom" ? stage.height - stage.strip - stage.gap - height : Math.round((stage.height - height) / 2)
    color: Commons.Color.popups.background
    borderSpec: Border.surfaceSpec("popups", "border", Commons.Color.popups.border, Math.max(1, Style.space(2)))
    radius: Style.cornerRadius

    PanelContent {
      id: content
      m: stage.model
      width: card.width - card.edge
      height: implicitHeight
      roomHeight: m.roomHeight - card.edgeY
    }
  }

  function apply(next) {
    Commons.Color.loadUserShell("[font]\nbase-size = " + (next.base || 12))
    Commons.Color.loadColors(next.colors)
    Commons.Color.loadShell(next.shell || "")
    Style.cornerRadius = next.rounding || 0
    Style.gapsOut = next.gap === undefined ? 5 : next.gap
    Style.reduceMotion = true
    job = next
    m.settings = next.settings || {}
    m.chosen = false
    m.activity = "kaiShi"
    m.days = 29
    m.now = next.now
    m.day = next.day || { year: next.now.year, month: next.now.month, day: next.now.day }
    m.show(next.tab || "day")
    if (next.sans) m.sans = next.sans
    for (var key in next.set || {}) m[key] = next.set[key]
  }

  function report() {
    return {
      width: card.width, height: card.height, room: m.roomHeight, scrolls: content.scrolls, tab: content.tabHeight,
      over: Math.max(0, content.tabHeight + content.frameHeight - content.height), compact: m.compact, fit: m.fit, language: m.lang, bar: [label.implicitWidth, label.implicitHeight]
    }
  }

  // Only the card and a little around it, unless the whole screen is wanted.
  function frame() {
    if (job.whole || job.closed) return [0, 0, width, height]
    var left = Math.max(0, card.x - 24)
    var top = stage.bar === "top" ? 0 : Math.max(0, card.y - 24)
    return [left, top, Math.min(width, card.x + card.width + 24) - left, Math.min(height, card.y + card.height + 24) - top]
  }
}
