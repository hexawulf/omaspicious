pragma ComponentBehavior: Bound
import QtQuick
import qs.Commons
import qs.Ui

// Everything inside the card: tabs, the chosen tab and the line at the foot. It knows nothing about
// windows, so the test harness can draw it alone. Keys arrive here through Omarchy's key catcher.
PanelKeyCatcher {
  id: root
  required property Model m
  // Omarchy mirrors a panel when its own language is read from right to left. Ours never is: every
  // language of this plugin, English for all others included, is read from left to right.
  LayoutMirroring.enabled: false
  LayoutMirroring.childrenInherit: true
  property real roomHeight: 10000    // the most the card may take

  readonly property real sidePad: m.px(28)
  readonly property real topPad: m.px(m.compact ? 16 : 24)
  readonly property real footPad: m.px(m.compact ? 10 : 16)
  readonly property real tabHeight: currentTab ? currentTab.implicitHeight : 0
  readonly property real frameHeight: topPad + tabs.height + gapBelow + foot.height + footPad
  readonly property real gapBelow: m.px(m.compact ? 12 : 18)
  readonly property bool scrolls: tabHeight > view.height + 0.5
  readonly property Item currentTab: (m.tab === "find" ? finder.item : tab.item) as Item

  // Copying, saving and opening the browser is the window's work.
  signal copyRequested()
  signal saveRequested()
  signal repoRequested()

  // The activity field takes the keys while someone types in it.
  readonly property FindTab find: m.tab === "find" ? finder.item as FindTab : null
  blocked: !!find && find.typing

  function search() {
    m.show("find")
    find.startTyping()
  }
  function scrollTo(top, bottom) {
    var last = Math.max(0, view.contentHeight - view.height)
    if (top < view.contentY) view.contentY = Math.max(0, top)
    else if (bottom > view.contentY + view.height) view.contentY = Math.min(last, bottom - view.height)
  }

  onMoveRequested: function(dx, dy) {
    if (m.choosing) m.movePick(dy)
    else if (m.tab === "find") {
      if (dy) m.moveRow(dy)
      // The first row brings the fields back into view.
      if (find) scrollTo(m.row ? find.rowTop : 0, find.rowTop + find.rowHeight)
    } else if (m.tab === "year") scrollTo(view.contentY + dy * m.px(60), view.contentY + view.height + dy * m.px(60))
    else m.move(dx + 7 * dy)
  }
  onReturnRequested: {
    if (m.choosing) m.take(m.pick)
    else if (m.selected) copyRequested()
  }
  onCloseRequested: if (m.choosing) m.choosing = ""; else escaped()
  signal escaped()
  onTextKey: function(key) {
    if (/^[1-4]$/.test(key)) m.show(m.tabs[Number(key) - 1])
    else if (key === "t" || key === "T") m.goToToday()
    else if (key === "/") search()
    else if ((key === "e" || key === "E") && m.selected) saveRequested()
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

    // The same as the E key: the day that is chosen, as a calendar file.
    Tap {
      m: root.m
      visible: m.tab !== "year" && !!m.selected
      size: 14
      anchors.right: mark.left
      anchors.rightMargin: m.px(4)
      bottomPadding: m.px(9)
      text: m.t("panel.save")
      onTapped: root.saveRequested()
    }

    // The mark is in the icon font that Omarchy uses for the bar.
    Tap {
      id: mark
      m: root.m
      size: 17
      anchors.right: parent.right
      anchors.rightMargin: -m.px(reach)
      y: (row.height - m.px(9) - height) / 2
      font.family: Style.font.family
      text: "\u{F02A4}"
      tip: m.t("panel.repo")
      onTapped: root.repoRequested()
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
      sourceComponent: ({ day: dayTab, month: monthTab, find: null, year: yearTab })[root.m.tab]
      onLoaded: view.contentY = 0
    }
    // The find tab stays once it was open. A long list takes time to build and to clear away.
    Loader {
      id: finder
      property bool wanted: root.m.tab === "find"
      onWantedChanged: if (wanted) {
        active = true
        view.contentY = 0
      }
      width: view.width
      visible: wanted
      active: false
      sourceComponent: findTab
      Component.onCompleted: if (wanted) active = true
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
  Component { id: monthTab; MonthTab { m: root.m; onFindRequested: root.search() } }
  Component { id: findTab; FindTab { m: root.m; onDone: root.forceActiveFocus() } }
  Component { id: yearTab; YearTab { m: root.m } }
}
