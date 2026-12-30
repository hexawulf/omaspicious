pragma ComponentBehavior: Bound
import QtQuick

// Chinese from top to bottom, one character per line.
Column {
  id: root
  required property Model m
  property string text: ""
  property real size: 20
  property real gap: 3
  property real line: size
  property bool quiet: false

  Accessible.role: Accessible.StaticText
  Accessible.name: text

  Repeater {
    model: root.text.split("")

    Label {
      required property string modelData
      m: root.m
      strong: true
      quiet: root.quiet
      size: root.size
      text: modelData
      width: root.m.px(root.line)
      height: root.m.px(root.size + root.gap)
      horizontalAlignment: Text.AlignHCenter
      verticalAlignment: Text.AlignVCenter
      Accessible.ignored: true
    }
  }
}
