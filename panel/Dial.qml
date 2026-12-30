pragma ComponentBehavior: Bound
import QtQuick
import qs.Commons
import "../engine/Glossary.js" as Glossary

// Twelve double hours around the animal of the year. Filled hours are lucky. The current hour stands
// out and a pointer follows the time.
Item {
  id: root
  required property Model m
  property real side: 410
  readonly property real k: width / 410
  readonly property int current: m.isToday ? m.facts.currentHour : -1

  implicitWidth: Math.round(m.px(side))
  implicitHeight: implicitWidth
  Accessible.role: Accessible.Graphic
  Accessible.name: m.dialText()

  Canvas {
    id: ring
    anchors.fill: parent
    renderStrategy: Canvas.Immediate
    // Read here, so that every change paints again.
    readonly property var paintKey: [root.m.facts, root.current, root.m.urgent, root.m.dim, root.m.fg, root.m.isToday ? root.m.minuteOfDay : -1]
    onPaintKeyChanged: requestPaint()

    onPaint: {
      var ctx = getContext("2d")
      ctx.reset()
      ctx.translate(width / 2, height / 2)
      ctx.scale(root.k, root.k)
      ctx.lineWidth = 1.5
      var step = Math.PI / 6
      for (var i = 0; i < 12; i++) {
        var from = (i - 0.5) * step + 0.022 - Math.PI / 2
        var to = (i + 0.5) * step - 0.022 - Math.PI / 2
        var lucky = root.m.facts.hours[i].lucky
        ctx.beginPath()
        ctx.arc(0, 0, i === root.current ? 202 : 192, from, to, false)
        ctx.arc(0, 0, 148, to, from, true)
        ctx.closePath()
        ctx.strokeStyle = lucky ? root.m.urgent : root.m.dim
        if (lucky) {
          ctx.fillStyle = root.m.urgent
          ctx.fill()
        }
        ctx.stroke()
      }
      if (root.current >= 0) {
        var a = root.m.minuteOfDay / 1440 * 2 * Math.PI
        ctx.beginPath()
        ctx.moveTo(128 * Math.sin(a - 0.05), -128 * Math.cos(a - 0.05))
        ctx.lineTo(143 * Math.sin(a), -143 * Math.cos(a))
        ctx.lineTo(128 * Math.sin(a + 0.05), -128 * Math.cos(a + 0.05))
        ctx.closePath()
        ctx.fillStyle = root.m.fg
        ctx.fill()
      }
    }
  }

  Repeater {
    model: 12

    Label {
      required property int index
      m: root.m
      strong: true
      text: Glossary.BRANCHES[index]
      color: root.m.facts.hours[index].lucky ? root.m.cutout : root.m.fg
      font.pixelSize: Math.max(1, Math.round(25 * root.k))
      x: root.width / 2 + 171 * root.k * Math.sin(index * Math.PI / 6) - width / 2
      y: root.height / 2 - 171 * root.k * Math.cos(index * Math.PI / 6) - height / 2
      Accessible.ignored: true
    }
  }

  Animal {
    id: animal
    anchors.centerIn: parent
    width: Math.round(root.width * 212 * 1.12 / 410)
    height: width
    animal: root.m.facts.animal
    ink: root.m.urgent
    transform: Scale {
      id: fold
      origin.x: animal.width / 2
    }
    NumberAnimation {
      running: root.m.unfolding
      target: fold
      property: "xScale"
      from: 0.1
      to: 1
      duration: Style.duration(280)
      easing.type: Easing.Bezier
      easing.bezierCurve: Style.easeOut
    }
  }

  MouseArea {
    anchors.fill: parent
    hoverEnabled: true
    acceptedButtons: Qt.NoButton
    onPositionChanged: function(mouse) {
      var x = (mouse.x - width / 2) / root.k
      var y = (mouse.y - height / 2) / root.k
      var r = Math.sqrt(x * x + y * y)
      var hour = Math.floor((Math.atan2(x, -y) / (Math.PI / 6) + 12.5)) % 12
      root.m.pointedHour = r >= 148 && r <= (hour === root.current ? 202 : 192) ? hour : -1
    }
    onExited: root.m.pointedHour = -1
  }
}
