pragma ComponentBehavior: Bound
import QtQuick

// The day: the dial and the date, the chosen hour, what the day is good and bad for, the directions.
Column {
  id: root
  required property Model m
  readonly property var facts: m.facts
  readonly property bool short: m.compact

  // A long list takes the room of the dial.
  Item {
    id: hero
    visible: !root.m.expanded
    width: root.width
    height: Math.max(dial.height, date.height)

    Dial {
      id: dial
      m: root.m
      side: root.short ? 284 : 410
    }

    Places {
      m: root.m
      visible: root.short
      upright: true
      width: m.px(118)
      x: dial.width + (date.x - dial.width - width) / 2
      rowSpacing: Math.max(0, (dial.height - naturalHeight) / 3)
      readonly property real naturalHeight: { var h = 0; for (var i = 0; i < children.length; i++) h += children[i].implicitHeight; return h }
    }

    Row {
      id: date
      anchors.right: parent.right
      topPadding: root.m.px(4)
      spacing: root.m.px(16)
      readonly property var pillars: root.m.pillarTexts()

      Repeater {
        model: 3
        Vertical {
          required property int index
          m: root.m
          quiet: true
          size: root.short ? 16 : 20
          text: date.pillars[2 - index]
        }
      }
      Vertical {
        m: root.m
        size: root.short ? 48 : 66
        gap: 4
        text: root.m.lunarName(root.facts.lunar)
      }
    }
    Label {
      m: root.m
      visible: !root.short && text !== ""
      quiet: true
      anchors.right: parent.right
      y: date.height + m.px(6)
      text: m.lunarText(root.facts.lunar)
    }
  }

  // As high without the large characters as with them, so nothing below moves from day to day.
  Item {
    width: root.width
    height: line.y + hourName.implicitHeight

    Row {
      id: line
      y: root.m.expanded ? 0 : root.m.px(root.short ? 4 : 8)
      spacing: root.m.px(4)

      Label {
        id: hourName
        m: root.m
        visible: root.m.shownHour >= 0
        strong: true
        size: 19
        text: visible ? root.m.hourName() : ""
      }
      Label {
        id: hourText
        m: root.m
        quiet: true
        topPadding: hourName.baselineOffset - ruler.ascent
        text: root.m.hourText()
        FontMetrics { id: ruler; font: hourText.font }
      }
    }

    Row {
      anchors.right: parent.right
      y: line.y + hourName.baselineOffset - dateRuler.ascent
      FontMetrics { id: dateRuler; font: longDate.font }

      Tap { m: root.m; text: "‹"; tip: m.t("day.previous"); onTapped: m.move(-1) }
      Label { id: longDate; m: root.m; quiet: true; text: m.longDate(m.day); leftPadding: m.px(10); rightPadding: m.px(10) }
      Tap { m: root.m; text: "›"; tip: m.t("day.next"); onTapped: m.move(1) }
      Tap { m: root.m; visible: !m.isToday; text: m.t("day.today"); onTapped: m.goToToday() }
    }
  }

  // 七十二候
  Item {
    width: root.width
    height: season.height
    Label { id: season; m: root.m; quiet: true; width: root.width - (lunar.visible ? lunar.width + m.px(16) : 0); elide: Text.ElideRight; text: m.microSeason }
    // Without the large characters, or without room under them, the lunar date stands under the other one.
    Label { id: lunar; m: root.m; visible: (root.short || m.expanded) && text !== ""; quiet: true; anchors.right: parent.right; text: m.lunarText(root.facts.lunar) }
  }

  Item { width: 1; height: root.m.px(root.short ? 12 : 18) }

  Row {
    visible: !root.facts.avoidEverything
    spacing: root.m.px(30)

    TermList {
      m: root.m
      width: (root.width - parent.spacing) / 2
      side: "good"
      seal: "宜"
      title: root.m.t("day.good")
      list: root.facts.good
    }
    TermList {
      m: root.m
      width: (root.width - parent.spacing) / 2
      side: "avoid"
      seal: "忌"
      title: root.m.t("day.avoid")
      list: root.facts.avoid
    }
  }

  // 諸事不宜: one frame across the panel.
  Rectangle {
    visible: root.facts.avoidEverything
    width: root.width
    height: Math.round(warning.height + 2 * root.m.px(16) + 4)
    color: "transparent"
    border.width: Math.max(1, root.m.px(2))
    border.color: root.m.fg

    Row {
      id: warning
      x: root.m.px(20)
      anchors.verticalCenter: parent.verticalCenter
      spacing: root.m.px(12)

      Seal {
        id: warningSeal
        m: root.m
        text: "忌"
        size: root.short ? 40 : 46
        glyph: root.short ? 24 : 28
      }
      Column {
        anchors.verticalCenter: warningSeal.verticalCenter
        Label { m: root.m; strong: true; size: 24; text: m.termChinese("zhuShi") }
        Label { m: root.m; visible: !m.zh; size: 17; text: m.termWord("zhuShi") }
      }
    }
  }
  Label {
    m: root.m
    visible: root.facts.avoidEverything && root.facts.good.terms.length > 0
    quiet: true
    size: 13.5
    width: root.width
    topPadding: m.px(root.short ? 3 : 8)
    wrapMode: Text.Wrap
    text: visible ? m.t("day.stillGood") + (m.zh ? "" : " ") + root.facts.good.terms.map(m.term).join(m.listComma) : ""
  }

  Item { visible: places.visible; width: 1; height: root.m.px(18) }
  Places {
    id: places
    m: root.m
    visible: !root.short && !root.m.expanded
    width: root.width
  }
}
