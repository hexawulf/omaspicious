pragma ComponentBehavior: Bound
import QtQuick
import "../engine/Glossary.js" as Glossary

// The animal of the year and the lunar date, side by side or one character per line.
Item {
  id: root
  required property Model m
  property bool vertical: false
  property color ink: m.fg
  property real thickness: 26
  readonly property string date: m.lunarName(m.today.lunar)

  implicitWidth: vertical ? thickness : row.width
  implicitHeight: vertical ? column.height : thickness
  Accessible.role: Accessible.StaticText
  Accessible.name: m.both(Glossary.ANIMALS[m.today.animal]) + ", " + date

  component Beast: Animal {
    animal: root.m.today.animal
    ink: root.m.urgent
    width: Math.round(root.thickness * 0.65)
    height: width
  }
  component Word: Label {
    m: root.m
    strong: true
    color: root.ink
    font.pixelSize: Math.max(1, Math.round(root.thickness * 0.46))
  }

  Row {
    id: row
    visible: !root.vertical
    anchors.centerIn: parent
    spacing: Math.round(root.thickness * 0.2)
    Beast { anchors.verticalCenter: parent.verticalCenter }
    Word { anchors.verticalCenter: parent.verticalCenter; text: root.date }
  }

  Column {
    id: column
    visible: root.vertical
    anchors.centerIn: parent
    spacing: Math.round(root.thickness * 0.1)
    Beast { anchors.horizontalCenter: parent.horizontalCenter }
    Column {
      anchors.horizontalCenter: parent.horizontalCenter
      Repeater {
        model: root.vertical ? root.date.split("") : []
        Word {
          required property string modelData
          text: modelData
          lineHeight: 0.85
        }
      }
    }
  }
}
