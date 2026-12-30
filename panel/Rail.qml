pragma ComponentBehavior: Bound
import QtQuick

// The holiday bar on a day: solid for a day off, dots for a working day.
Item {
  id: root
  required property Model m
  property bool working: false
  height: Math.max(2, Math.round(m.px(4)))
  clip: true

  Rectangle { visible: !root.working; anchors.fill: parent; color: root.m.urgent }
  Row {
    visible: root.working
    spacing: root.height
    Repeater {
      model: root.working ? Math.ceil(root.width / (2 * root.height)) : 0
      Rectangle { width: root.height; height: root.height; radius: root.height / 2; color: root.m.dim }
    }
  }
}
