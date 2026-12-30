import QtQuick
import "../engine/Zodiac.js" as Zodiac

// One paper-cut animal. The cuts are real holes, because bars and panels can be see-through.
Canvas {
  id: root
  property int animal: 0
  property color ink: "red"
  property real side: 22

  implicitWidth: side
  implicitHeight: side
  renderStrategy: Canvas.Immediate
  onAnimalChanged: requestPaint()
  onInkChanged: requestPaint()

  onPaint: {
    var ctx = getContext("2d")
    var drawing = Zodiac.outlines(animal, width)
    ctx.reset()
    ctx.fillRule = Qt.WindingFill
    ctx.translate(width / 2, height / 2)
    ctx.scale(width / (2 * Zodiac.SIZE), height / (2 * Zodiac.SIZE))
    ctx.fillStyle = ink
    ctx.path = drawing.ink
    ctx.fill()
    ctx.globalCompositeOperation = "destination-out"
    ctx.path = drawing.cut
    ctx.fill()
  }
}
