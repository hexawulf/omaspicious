import QtQuick

// One day that was found: its date, its lunar date and pillar, what it clashes with, and its seal.
Item {
  id: root
  required property Model m
  required property var r
  property bool chosen: false
  readonly property bool clash: r.status === "clash"
  readonly property real shift: m.px(chosen ? 12 : 6)
  Accessible.role: Accessible.ListItem
  Accessible.name: m.shortDate(r.date) + ", " + m.rowTitle(r) + ", " + m.rowText(r) + ", " + m.t("month." + r.status)
  Accessible.selected: chosen

Label {
  m: root.m
  strong: true
  quiet: root.clash
  font.strikeout: root.clash
  size: 20
  x: root.shift
  anchors.verticalCenter: parent.verticalCenter
  text: m.shortDate(root.r.date)
}
Column {
  x: root.shift + root.m.px(106)
  anchors.verticalCenter: parent.verticalCenter
  Label { m: root.m; strong: true; quiet: root.clash; font.strikeout: root.clash; size: 18; text: m.rowTitle(root.r) }
  Label { m: root.m; quiet: true; size: 13; text: m.rowText(root.r) }
}
Seal {
  m: root.m
  size: 32
  glyph: 17
  edge: 1
  soft: true
  filled: root.r.status === "best"
  text: m.rowSeal(root.r)
  anchors.right: parent.right
  anchors.rightMargin: m.px(6)
  anchors.verticalCenter: parent.verticalCenter
}
Rectangle { anchors.bottom: parent.bottom; width: parent.width; height: 1; color: root.m.line }
}
