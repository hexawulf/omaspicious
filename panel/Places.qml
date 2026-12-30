pragma ComponentBehavior: Bound
import QtQuick

// The clash and the three directions: four columns, or one beside the dial on a short screen.
Grid {
  id: root
  required property Model m
  property bool upright: false
  property real gap: upright ? 0 : m.px(14)
  readonly property real cell: upright ? width : (width - 3 * gap) / 4

  columns: upright ? 1 : 4
  columnSpacing: gap

  Repeater {
    model: root.m.places()

    Column {
      required property var modelData
      width: root.cell

      Label {
        m: root.m
        quiet: true
        size: 13
        width: parent.width
        elide: Text.ElideRight
        text: parent.modelData[0]
      }
      Label {
        m: root.m
        strong: true
        size: root.upright ? 18 : 19
        text: parent.modelData[1]
      }
      Label {
        m: root.m
        visible: text !== ""
        size: 13
        width: parent.width
        elide: Text.ElideRight
        text: parent.modelData[2]
      }
    }
  }
}
