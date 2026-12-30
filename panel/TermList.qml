pragma ComponentBehavior: Bound
import QtQuick
import "../engine/Glossary.js" as Glossary

// One side of the day: the seal, then what the almanac lists, Chinese first.
Column {
  id: root
  required property Model m
  property string side: "good"       // "good" or "avoid"
  property string seal: ""
  property string title: ""
  property var list: ({ terms: [], nothingElse: false })

  readonly property int limit: m.zh ? 10 : 5
  readonly property bool open: m.expanded === side
  readonly property var shown: open ? list.terms : list.terms.slice(0, limit)
  readonly property bool medical: shown.some(function(id) { return Glossary.isMedical(id) })

  component Note: Label {
    m: root.m
    quiet: true
    size: 13.5
    width: root.width
    topPadding: m.px(m.compact ? 3 : 8)
    wrapMode: Text.Wrap
  }

  Row {
    spacing: root.m.px(12)
    bottomPadding: root.m.px(root.m.compact ? 4 : 8)

    Seal {
      id: stamp
      m: root.m
      text: root.seal
      filled: root.side === "good"
      size: root.m.compact ? 40 : 46
      glyph: root.m.compact ? 24 : 28
    }
    Label {
      m: root.m
      size: 14
      text: root.title
      anchors.verticalCenter: stamp.verticalCenter
    }
  }

  Note {
    visible: root.list.terms.length === 0
    text: root.m.term(root.list.nothingElse ? "yuShi" : "none")
  }

  Grid {
    columns: root.m.zh ? 2 : 1
    columnSpacing: root.m.px(18)

    Repeater {
      model: root.shown

      Item {
        id: entry
        required property string modelData
        readonly property real pad: root.m.px(root.m.compact ? 3 : 4)
        width: root.m.zh ? (root.width - root.m.px(18)) / 2 : root.width
        height: Math.round(Math.max(chinese.height, translation.visible ? translation.y - pad + translation.height : 0) + 2 * pad + 1)

        Label {
          id: chinese
          m: root.m
          y: entry.pad
          strong: true
          size: 18
          text: root.m.termChinese(entry.modelData)
        }
        Label {
          id: translation
          visible: !root.m.zh
          m: root.m
          y: chinese.y + chinese.baselineOffset - baselineOffset
          anchors.right: parent.right
          width: entry.width - chinese.width - root.m.px(12)
          horizontalAlignment: Text.AlignRight
          wrapMode: Text.Wrap
          quiet: true
          size: 13.5
          text: visible ? root.m.termWord(entry.modelData) : ""
        }
        Rectangle {
          anchors.bottom: parent.bottom
          width: parent.width
          height: 1
          color: root.m.line
        }
      }
    }
  }

  Note {
    visible: root.list.nothingElse && root.list.terms.length > 0 && root.shown.length === root.list.terms.length
    text: root.m.term("yuShi")
  }

  Tap {
    visible: root.list.terms.length > root.limit
    m: root.m
    size: 13.5
    reach: 0
    topPadding: m.px(m.compact ? 3 : 8)
    text: root.open ? m.t("day.less") : m.tn("day.more", root.list.terms.length - root.limit)
    onTapped: m.expanded = root.open ? "" : root.side
  }

  Note {
    visible: root.medical
    text: root.m.t("day.medical")
  }
}
