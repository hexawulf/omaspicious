import QtQuick

// All text goes through here or through Vertical.qml. Plain text only: never markup.
Text {
  required property Model m
  property bool strong: false   // the bundled Chinese display font
  property bool quiet: false
  property real size: 15

  textFormat: Text.PlainText
  color: quiet ? m.dim : m.fg
  font.family: strong ? m.serif : m.sans
  font.bold: strong
  font.pixelSize: Math.max(1, Math.round(m.px(size)))
}
