import QtQuick

// A square stamp. Filled means yes, outlined means no, so it reads without colour.
Rectangle {
  id: root
  required property Model m
  property string text: ""
  property bool filled: false
  property bool soft: false     // a quiet outline
  property real size: 46
  property real glyph: 28
  property real edge: 2

  width: Math.round(m.px(size))
  height: width
  color: filled ? m.urgent : "transparent"
  border.width: Math.max(1, m.px(edge))
  border.color: filled ? m.urgent : soft ? m.dim : m.fg

  Label {
    m: root.m
    anchors.centerIn: parent
    strong: true
    size: root.glyph
    text: root.text
    color: root.filled ? root.m.cutout : root.m.fg
  }
}
