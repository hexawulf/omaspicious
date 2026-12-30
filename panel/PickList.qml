pragma ComponentBehavior: Bound
import QtQuick
import qs.Ui

// The open list under a field. Up, Down, Enter and Esc work, and so does the mouse.
Rectangle {
  id: root
  required property Model m
  readonly property real rowHeight: Math.round(m.px(34))
  readonly property int count: m.options.length

  height: count ? Math.min(count * rowHeight, m.px(330)) + 2 : m.px(38)
  color: m.bg
  border.width: Math.max(1, Math.floor(m.px(1.5)))
  border.color: m.line

  Label {
    m: root.m
    visible: root.count === 0
    quiet: true
    size: 13.5
    x: m.px(12)
    anchors.verticalCenter: parent.verticalCenter
    text: m.t("find.noActivity")
  }

  PointerMoveGate { id: gate; referenceItem: list }

  ListView {
    id: list
    anchors.fill: parent
    anchors.margins: 1
    clip: true
    boundsBehavior: Flickable.StopAtBounds
    model: root.m.options
    currentIndex: root.m.pick
    highlightMoveDuration: 0
    onCurrentIndexChanged: gate.reset()

    WheelScroll { flickable: list; stepHeight: root.rowHeight; gate: gate }

    delegate: Rectangle {
      id: row
      required property var modelData
      required property int index
      readonly property bool current: index === root.m.pick
      width: list.width
      height: root.rowHeight
      color: current ? root.m.line : root.m.bg
      Accessible.role: Accessible.ListItem
      Accessible.name: modelData.chinese + " " + modelData.word
      Accessible.selected: current
      Accessible.onPressAction: root.m.take(row.index)

      Label {
        id: chinese
        m: root.m
        strong: true
        x: m.px(12)
        anchors.verticalCenter: parent.verticalCenter
        text: row.modelData.chinese
      }
      Label {
        m: root.m
        quiet: !row.current
        x: chinese.text ? row.width - width - m.px(12) : m.px(12)
        anchors.verticalCenter: parent.verticalCenter
        text: row.modelData.word
      }
      MouseArea {
        anchors.fill: parent
        hoverEnabled: true
        cursorShape: Qt.PointingHandCursor
        onPositionChanged: function(mouse) { if (gate.moved(row, mouse)) root.m.pick = row.index }
        onClicked: root.m.take(row.index)
      }
    }
  }
}
