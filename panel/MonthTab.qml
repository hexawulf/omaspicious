pragma ComponentBehavior: Bound
import QtQuick
import "../engine/Almanac.js" as Almanac

// Six weeks, and the chosen day in short below them.
Column {
  id: root
  required property Model m
  signal findRequested()

  readonly property real cellHeight: Math.round(m.px(m.compact ? 62 : 78))
  function places(fits) {
    var list = []
    for (var i = 0; i < m.cells.length; i++) if (fits(m.cells[i])) list.push(i)
    return list
  }
  // Whole pixels, so that all lines are equally thick.
  function edge(column) { return Math.round((width - 1) * column / 7) }

  Item {
    width: root.width
    height: title.height + root.m.px(12)

    Label { id: title; m: root.m; strong: true; size: 26; text: m.monthTitle() }
    Row {
      anchors.right: parent.right
      spacing: root.m.px(10)
      Tap { id: back; m: root.m; size: 20; text: "‹"; tip: m.t("month.previous"); onTapped: m.goMonth(-1) }
      Tap { m: root.m; size: 14; text: m.t("day.today"); anchors.baseline: back.baseline; onTapped: m.goToToday() }
      Tap { m: root.m; size: 20; text: "›"; tip: m.t("month.next"); onTapped: m.goMonth(1) }
      y: (title.height - height) / 2
    }
  }

  Item {
    width: root.width
    height: root.m.px(13 * 1.45 + 6)
    Repeater {
      model: 7
      Label {
        required property int index
        m: root.m
        quiet: true
        size: 13
        x: root.edge(index)
        width: root.edge(index + 1) - x
        horizontalAlignment: Text.AlignHCenter
        text: m.weekday(m.gridDate(index))
      }
    }
  }

  Item {
    width: root.width
    height: 6 * root.cellHeight + 1

    Repeater {
      model: 42

      Item {
        id: cell
        required property int index
        // Until the almanac is ready a cell shows only its date.
        readonly property var c: root.m.cells[index] || null
        readonly property var date: root.m.gridDate(index)
        readonly property bool outside: date.month !== root.m.shown.month
        x: root.edge(index % 7)
        y: Math.floor(index / 7) * root.cellHeight
        width: root.edge(index % 7 + 1) - x + 1
        height: root.cellHeight + 1
        Accessible.role: Accessible.Button
        Accessible.name: c ? root.m.cellText(c) : root.m.longDate(date)
        Accessible.onPressAction: root.m.day = cell.date

        Column {
          x: root.m.px(9)
          anchors.verticalCenter: parent.verticalCenter
          width: parent.width - 2 * x

          Label {
            id: number
            m: root.m
            strong: !cell.outside
            font.family: m.serif
            quiet: cell.outside
            size: m.compact ? 18 : 21
            lineHeight: 1.2 * font.pixelSize
            lineHeightMode: Text.FixedHeight
            text: cell.date.day

            // Today.
            Loader {
              active: root.m.same(cell.date, root.m.now)
              y: number.height - root.m.px(1)
              width: number.width
              sourceComponent: Rectangle { implicitHeight: Math.max(2, root.m.px(3)); color: root.m.urgent }
            }
          }
          Label {
            m: root.m
            readonly property bool special: !!cell.c && cell.c.label !== "day"
            strong: special && !cell.outside
            quiet: !special || cell.outside
            size: 13
            width: parent.width
            elide: Text.ElideRight
            // Holds its line while the almanac is being read.
            text: cell.c ? m.cellLabel(cell.c) : " "
          }
        }
      }
    }

    Repeater {
      model: 8
      Rectangle { required property int index; x: root.edge(index); width: 1; height: 6 * root.cellHeight + 1; color: root.m.line }
    }
    Repeater {
      model: 7
      Rectangle { required property int index; y: index * root.cellHeight; width: root.width; height: 1; color: root.m.line }
    }

    // Few days have a bar or a mark, so these are not part of every cell.
    Repeater {
      model: root.places(function(c) { return c.dayType !== "" })
      Rail {
        required property int modelData
        m: root.m
        working: root.m.cells[modelData].dayType === "work"
        x: root.edge(modelData % 7) + 1
        y: Math.floor(modelData / 7) * root.cellHeight + 1
        width: root.edge(modelData % 7 + 1) - x
      }
    }
    Repeater {
      model: root.places(function(c) { return root.m.markOf(c) !== "" })
      Mark {
        required property int modelData
        m: root.m
        kind: { var c = root.m.cells[modelData]; return c ? m.markOf(c) : "" }
        x: root.edge(modelData % 7 + 1) + 1 - width - m.px(9)
        y: Math.floor(modelData / 7) * root.cellHeight + m.px(m.compact ? 9 : 12)
      }
    }
    Rectangle {
      readonly property int place: Almanac.toDayNumber(root.m.day) - root.m.shown.start
      visible: place >= 0 && place < 42
      x: root.edge(place % 7)
      y: Math.floor(place / 7) * root.cellHeight
      width: root.edge(place % 7 + 1) - x + 1
      height: root.cellHeight + 1
      color: "transparent"
      border.width: Math.max(1, root.m.px(2))
      border.color: root.m.fg
    }
    MouseArea {
      anchors.fill: parent
      cursorShape: Qt.PointingHandCursor
      function dateAt(x, y) {
        for (var column = 6; column > 0 && x < root.edge(column); column--);
        return root.m.gridDate(Math.min(5, Math.floor(y / root.cellHeight)) * 7 + column)
      }
      onClicked: function(mouse) { root.m.day = dateAt(mouse.x, mouse.y) }
      onDoubleClicked: function(mouse) {
        root.m.day = dateAt(mouse.x, mouse.y)
        root.m.show("day")
      }
    }
  }

  Item { width: 1; height: root.m.px(12) }

  // What the marks and the bars mean.
  Flow {
    width: root.width
    spacing: root.m.px(18)

    component Meaning: Row {
      id: meaning
      default property alias shape: holder.data
      property string text: ""
      spacing: root.m.px(5)
      Item { id: holder; width: childrenRect.width; height: childrenRect.height; anchors.verticalCenter: parent.verticalCenter }
      Label { m: root.m; quiet: true; size: 13; text: meaning.text }
    }

    Row {
      visible: root.m.chosen
      spacing: root.m.px(5)
      Label { m: root.m; quiet: true; size: 13; text: m.t("month.marks") }
      Label { m: root.m; strong: true; size: 13; text: m.termChinese(m.activity) }
      Label { m: root.m; visible: !m.zh; quiet: true; size: 13; text: m.termWord(m.activity) }
    }
    Meaning { visible: root.m.chosen; text: root.m.t("month.best"); Mark { m: root.m; kind: "best" } }
    Meaning { visible: root.m.chosen; text: root.m.t("month.listed"); Mark { m: root.m; kind: "listed" } }
    Meaning { visible: root.m.chosen && root.m.protect >= 0; text: root.m.t("month.clash"); Mark { m: root.m; kind: "clash" } }
    Meaning { visible: root.m.chosen && !!root.m.picked && root.m.picked.mark === "avoid"; text: root.m.t("month.avoid"); Mark { m: root.m; kind: "avoid" } }
    Tap {
      m: root.m
      visible: !m.chosen
      size: 13
      reach: 0
      text: m.t("month.hint") + (m.zh ? "" : " ›")
      onTapped: root.findRequested()
    }
    Meaning { text: root.m.t("month.holiday"); Rail { m: root.m; width: m.px(18) } }
    Meaning { visible: root.m.region === "CN"; text: root.m.t("month.work"); Rail { m: root.m; working: true; width: m.px(18) } }
  }

  Item { width: 1; height: root.m.px(12) }
  Rectangle { width: root.width; height: 1; color: root.m.line }
  Item { width: 1; height: root.m.px(12) }

  // The chosen day in short.
  readonly property var facts: Almanac.dayFacts(m.day, { hours: false, yearStart: m.yearStart })

  Item {
    width: root.width
    height: lunar.height
    Label { id: lunar; m: root.m; strong: true; size: 19; text: m.rowTitle(root.facts) }
    Row {
      anchors.right: parent.right
      y: lunar.baselineOffset - dateText.baselineOffset
      Label { id: dateText; m: root.m; quiet: true; text: m.longDate(m.day); rightPadding: m.px(10) }
      Tap { m: root.m; text: m.t("month.open") + " ›"; onTapped: m.show("day") }
    }
  }
  Label {
    m: root.m
    visible: text !== ""
    topPadding: m.px(4)
    width: root.width
    wrapMode: Text.Wrap
    text: m.special()
  }
  Label {
    m: root.m
    visible: root.facts.avoidEverything
    topPadding: m.px(6)
    text: m.term("zhuShi")
  }

  component Brief: Item {
    id: brief
    property string seal: ""
    property var terms: []
    visible: !root.facts.avoidEverything
    width: root.width
    height: Math.round(Math.max(mark.height, list.y - mark.y + list.height) + root.m.px(8) + 1)
    Label { id: mark; m: root.m; y: m.px(4); strong: true; size: 18; text: brief.seal }
    Label {
      id: list
      m: root.m
      quiet: true
      size: 13.5
      x: mark.width + m.px(12)
      y: mark.y + mark.baselineOffset - baselineOffset
      width: brief.width - x
      wrapMode: Text.Wrap
      text: m.brief(brief.terms)
    }
    Rectangle { anchors.bottom: parent.bottom; width: parent.width; height: 1; color: root.m.line }
  }
  Brief { seal: "宜"; terms: root.facts.good.terms }
  Brief { seal: "忌"; terms: root.facts.avoid.terms }
}
