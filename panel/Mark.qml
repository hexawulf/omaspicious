pragma ComponentBehavior: Bound
import QtQuick

// How a day suits the activity, told by shape: filled, outlined, crossed out once or twice.
Item {
  id: root
  required property Model m
  property string kind: ""
  visible: kind !== ""
  width: Math.round(m.px(14))
  height: width

  Rectangle {
    visible: root.kind !== "avoid"
    anchors.fill: parent
    color: root.kind === "best" ? root.m.urgent : "transparent"
    border.width: Math.max(1, Math.floor(root.m.px(1.5)))
    border.color: root.kind === "best" ? root.m.urgent : root.m.dim
  }
  component Stroke: Rectangle {
    anchors.centerIn: parent
    width: root.width * 1.28
    height: Math.max(1, root.m.px(1.5))
    color: root.m.dim
    antialiasing: true
  }
  Stroke { visible: root.kind === "clash" || root.kind === "avoid"; rotation: -45 }
  Stroke { visible: root.kind === "avoid"; rotation: 45 }
}
