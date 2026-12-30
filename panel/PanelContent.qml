pragma ComponentBehavior: Bound
import QtQuick
import qs.Ui

// Everything inside the card: tabs, the chosen tab and the line at the foot. It knows nothing about
// windows, so the test harness can draw it alone. Keys arrive here through Omarchy's key catcher.
PanelKeyCatcher {
  id: root
  required property Model m
  property real roomHeight: 10000    // the most the card may take

  readonly property real sidePad: m.px(28)
  readonly property real topPad: m.px(m.compact ? 16 : 24)
  readonly property real footPad: m.px(m.compact ? 10 : 16)
  readonly property real tabHeight: tab.item ? tab.item.implicitHeight : 0
  readonly property real frameHeight: topPad + tabs.height + gapBelow + foot.height + footPad
  readonly property real gapBelow: m.px(m.compact ? 12 : 18)
  readonly property bool scrolls: tabHeight > view.height + 0.5
  readonly property Item currentTab: tab.item

  onMoveRequested: function(dx, dy) { if (m.tab === "day") m.move(dx + 7 * dy) }
  onTextKey: function(key) {
    if (/^[1-4]$/.test(key)) m.show(m.tabs[Number(key) - 1])
    else if (key === "t" || key === "T") m.goToToday()
  }

  implicitHeight: Math.ceil(Math.min(roomHeight, frameHeight + tabHeight))

  Item {
    id: tabs
    x: root.sidePad
    y: root.topPad
    width: root.width - 2 * root.sidePad
    height: row.height

    Rectangle { anchors.bottom: parent.bottom; width: parent.width; height: 1; color: root.m.line }

    Row {
      id: row
      spacing: root.m.px(22)

      Repeater {
        model: root.m.tabs

        Tap {
          id: button
          required property string modelData
          readonly property bool chosen: root.m.tab === modelData
          m: root.m
          size: 14
          reach: 0
          lit: chosen
          font.bold: chosen
          bottomPadding: m.px(9)
          text: {
            var glyphs = { day: "日", month: "月", find: m.lang === "zh-CN" ? "择日" : "擇日", year: "年" }
            return m.zh ? m.t("tab." + modelData) : glyphs[modelData] + " " + m.t("tab." + modelData)
          }
          Accessible.role: Accessible.PageTab
          Accessible.selected: chosen
          onTapped: m.show(modelData)

          Rectangle {
            visible: button.chosen
            anchors.bottom: parent.bottom
            width: parent.width
            height: Math.max(1, root.m.px(2))
            color: root.m.urgent
          }
        }
      }
    }
  }

  Flickable {
    id: view
    x: root.sidePad
    y: tabs.y + tabs.height + root.gapBelow
    width: tabs.width
    height: Math.max(0, root.height - root.frameHeight)
    contentHeight: root.tabHeight
    boundsBehavior: Flickable.StopAtBounds
    interactive: root.scrolls
    clip: root.scrolls

    WheelScroll { flickable: view; stepHeight: root.m.px(30) }

    Loader {
      id: tab
      width: view.width
      sourceComponent: ({ day: dayTab })[root.m.tab] || null
      onLoaded: view.contentY = 0
    }
  }

  Rectangle {
    visible: root.scrolls
    x: root.width - root.sidePad / 2 - width / 2
    y: view.y + (view.height - height) * (view.contentY / Math.max(1, view.contentHeight - view.height))
    width: Math.max(2, root.m.px(4))
    height: Math.max(root.m.px(24), view.height * view.height / Math.max(1, view.contentHeight))
    radius: width / 2
    color: root.m.line
  }

  Label {
    id: foot
    m: root.m
    quiet: true
    size: 12
    x: root.sidePad
    y: root.height - root.footPad - height
    width: tabs.width
    height: Math.max(implicitHeight, m.px(28))
    topPadding: m.px(m.compact ? 6 : 10)
    wrapMode: Text.Wrap
    text: m.source
  }

  Component { id: dayTab; DayTab { m: root.m } }
}
