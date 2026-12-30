pragma ComponentBehavior: Bound
import QtQuick
import "../engine/Glossary.js" as Glossary

// Find a day: an activity, an animal to protect, a range, and the days that fit.
Column {
  id: root
  required property Model m
  // The open list, not the focus: a window that loses the keyboard for a moment keeps its list.
  readonly property bool typing: m.choosing === "activity"
  readonly property real rowHeight: Math.round(m.px(67))
  // Where the chosen row is, for the panel to scroll to.
  readonly property real rowTop: results.y + m.row * rowHeight
  signal done()

  function startTyping() {
    if (m.choosing !== "activity") m.choose("activity")
    input.forceActiveFocus()
  }

  // A choice with a small arrow. The list opens below the box.
  component Choice: Item {
    id: choice
    property string kind: ""
    property string chinese: ""
    property string text: ""
    property bool quiet: false
    signal opened()
    width: words.width
    height: words.height
    Accessible.role: Accessible.ComboBox
    Accessible.name: chinese + " " + text
    Accessible.onPressAction: opened()

    Row {
      id: words
      spacing: root.m.px(4)
      Label { m: root.m; quiet: choice.quiet; visible: text !== ""; text: choice.chinese }
      Label { m: root.m; quiet: choice.quiet; visible: text !== ""; text: choice.text }
      Item { width: root.m.px(6); height: 1 }
      Canvas {
        id: arrow
        width: Math.round(root.m.px(9))
        height: width
        anchors.verticalCenter: parent.verticalCenter
        readonly property color ink: choice.quiet ? root.m.dim : root.m.fg
        onInkChanged: requestPaint()
        onPaint: {
          var ctx = getContext("2d")
          ctx.reset()
          ctx.strokeStyle = ink
          ctx.lineWidth = Math.max(1, width / 6)
          ctx.beginPath()
          ctx.moveTo(width * 0.1, height * 0.3)
          ctx.lineTo(width * 0.5, height * 0.7)
          ctx.lineTo(width * 0.9, height * 0.3)
          ctx.stroke()
        }
      }
    }
    MouseArea {
      anchors.fill: parent
      anchors.margins: -root.m.px(6)
      cursorShape: Qt.PointingHandCursor
      onClicked: choice.opened()
    }
  }

  component Box: Rectangle {
    property bool lit: false
    width: root.width
    height: Math.round(root.m.px(44))
    color: "transparent"
    border.width: Math.max(1, Math.floor(root.m.px(1.5)))
    border.color: lit ? root.m.fg : root.m.line
  }

  Box {
    lit: root.m.choosing === "activity"

    Row {
      id: current
      visible: root.m.choosing !== "activity"
      x: root.m.px(13)
      anchors.verticalCenter: parent.verticalCenter
      spacing: root.m.px(15)
      Label { id: chinese; m: root.m; strong: true; size: 18; text: m.termChinese(m.activity) }
      Label { m: root.m; visible: !m.zh; text: m.termWord(m.activity); y: chinese.baselineOffset - baselineOffset }
    }
    MouseArea {
      anchors.fill: parent
      cursorShape: Qt.IBeamCursor
      onClicked: root.startTyping()
    }
    Label {
      m: root.m
      quiet: true
      visible: input.text === "" && input.preeditText === ""
      x: input.x
      anchors.verticalCenter: parent.verticalCenter
      text: m.t("find.search")
    }
    TextInput {
      id: input
      x: root.m.choosing === "activity" ? root.m.px(13) : current.x + current.width + root.m.px(13)
      width: parent.width - x - root.m.px(13)
      anchors.verticalCenter: parent.verticalCenter
      visible: root.m.choosing === "activity"
      clip: true
      maximumLength: 40
      color: root.m.fg
      selectionColor: root.m.line
      selectedTextColor: root.m.fg
      font.family: root.m.sans
      font.pixelSize: Math.max(1, Math.round(root.m.px(15)))
      Accessible.role: Accessible.EditableText
      Accessible.name: root.m.t("find.activity")
      onTextEdited: root.m.type(text)
      Keys.onPressed: function(event) {
        if (event.key === Qt.Key_Escape) root.m.choosing = ""
        else if (event.key === Qt.Key_Down) root.m.movePick(1)
        else if (event.key === Qt.Key_Up) root.m.movePick(-1)
        else if (event.key === Qt.Key_Return || event.key === Qt.Key_Enter) root.m.take(root.m.pick)
        else if (event.key !== Qt.Key_Tab && event.key !== Qt.Key_Backtab) return
        event.accepted = true
      }
      // The keys go back to the panel when the list closes.
      Connections {
        target: root.m
        function onChoosingChanged() {
          if (root.m.choosing === "activity") return
          input.text = ""
          root.done()
        }
      }
    }
  }

  PickList { m: root.m; visible: m.choosing === "activity"; width: root.width }
  Item { width: 1; height: root.m.px(10) }

  Box {
    lit: root.m.choosing === "protect" || root.m.choosing === "days"

    Row {
      x: root.m.px(13)
      anchors.verticalCenter: parent.verticalCenter
      spacing: root.m.px(8)
      Label { m: root.m; text: m.t("find.skip") }
      Choice {
        chinese: root.m.protect < 0 ? "" : root.m.cn(Glossary.ANIMALS[root.m.protect])
        text: root.m.protect < 0 ? root.m.t("find.nobody") : root.m.zh ? "" : root.m.word(Glossary.ANIMALS[root.m.protect])
        onOpened: root.m.choose("protect")
      }
    }
    Row {
      anchors.right: parent.right
      anchors.rightMargin: root.m.px(13)
      anchors.verticalCenter: parent.verticalCenter
      spacing: root.m.px(10)
      Choice { quiet: true; text: root.m.tn("find.days", root.m.days); onOpened: root.m.choose("days") }
      Label { m: root.m; quiet: true; text: m.shortDate(m.now) + (m.zh ? "至" : " – ") + m.shortDate(m.searchTo) }
    }
  }

  PickList { m: root.m; visible: m.choosing === "protect" || m.choosing === "days"; width: root.width }
  Item { width: 1; height: root.m.px(10) }

  Label { m: root.m; quiet: true; size: 13; text: m.searchWorking ? "…" : m.tn("find.found", m.found) }

  Item {
    id: results
    width: root.width
    height: rows.count * root.rowHeight

    // Rows are added as they are found, so a long list never arrives in one frame.
    ListModel { id: rows }
    function fill() {
      while (rows.count < root.m.found) rows.append({ place: rows.count })
    }
    Component.onCompleted: fill()
    Connections {
      target: root.m
      function onSearchStarted() { rows.clear() }
      function onFoundChanged() { results.fill() }
    }

    Repeater {
      model: rows

      Item {
        id: line
        required property int place
        readonly property var r: root.m.results[place]
        readonly property bool clash: r.status === "clash"
        readonly property bool chosen: root.m.row === place
        readonly property real shift: chosen ? root.m.px(12) : root.m.px(6)
        y: place * root.rowHeight
        width: results.width
        height: root.rowHeight
        Accessible.role: Accessible.ListItem
        Accessible.name: root.m.shortDate(r.date) + ", " + root.m.rowTitle(r) + ", " + root.m.rowText(r) + ", " + root.m.t("month." + r.status)
        Accessible.selected: chosen

        Rectangle { visible: line.chosen; width: root.m.px(3); height: parent.height; color: root.m.fg }
        Label {
          m: root.m
          strong: true
          quiet: line.clash
          font.strikeout: line.clash
          size: 20
          x: line.shift
          anchors.verticalCenter: parent.verticalCenter
          text: m.shortDate(line.r.date)
        }
        Column {
          x: line.shift + root.m.px(106)
          anchors.verticalCenter: parent.verticalCenter
          Label { m: root.m; strong: true; quiet: line.clash; font.strikeout: line.clash; size: 18; text: m.rowTitle(line.r) }
          Label { m: root.m; quiet: true; size: 13; text: m.rowText(line.r) }
        }
        Seal {
          m: root.m
          size: 32
          glyph: 17
          edge: 1
          soft: true
          filled: line.r.status === "best"
          text: m.rowSeal(line.r)
          anchors.right: parent.right
          anchors.rightMargin: m.px(6)
          anchors.verticalCenter: parent.verticalCenter
        }
        Rectangle { anchors.bottom: parent.bottom; width: parent.width; height: 1; color: root.m.line }
        MouseArea {
          anchors.fill: parent
          cursorShape: Qt.PointingHandCursor
          onClicked: root.m.row = line.place
          onDoubleClicked: {
            root.m.day = line.r.date
            root.m.show("day")
          }
        }
      }
    }
  }

  Label {
    m: root.m
    visible: !m.searchWorking && m.found === 0
    quiet: true
    size: 13.5
    topPadding: m.px(8)
    width: root.width
    wrapMode: Text.Wrap
    text: m.t("find.none")
  }

  Item { visible: note.visible; width: 1; height: root.m.px(20) }
  Rectangle {
    id: note
    visible: !!root.m.workNote
    width: root.width
    height: Math.round(words.height + 2 * root.m.px(14))
    color: "transparent"
    border.width: Math.max(1, Math.floor(root.m.px(1.5)))
    border.color: root.m.urgent

    Column {
      id: words
      x: root.m.px(18)
      y: root.m.px(14)
      width: parent.width - 2 * x
      spacing: root.m.px(5)
      Label { m: root.m; strong: true; size: 18; text: m.workNote ? m.workNoteTitle() : "" }
      Label { m: root.m; width: parent.width; wrapMode: Text.Wrap; text: m.workNote ? m.workNoteText() : "" }
    }
  }
}
