import QtQuick

// A label that can be clicked. Quiet until the pointer is over it.
Label {
  id: tap
  property bool lit: false
  property real reach: 6
  property string tip: ""
  signal tapped()

  quiet: !lit && !area.containsMouse
  leftPadding: m.px(reach)
  rightPadding: m.px(reach)
  Accessible.role: Accessible.Button
  Accessible.name: tip || text
  Accessible.onPressAction: tap.tapped()

  MouseArea {
    id: area
    anchors.fill: parent
    hoverEnabled: true
    cursorShape: Qt.PointingHandCursor
    onClicked: tap.tapped()
  }
}
