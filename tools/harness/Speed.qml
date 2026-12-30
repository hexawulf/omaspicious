pragma ComponentBehavior: Bound
import QtQuick
import "../../panel"

// Measures how long the panel keeps the main thread busy. Used by tools/speed-check.mjs.
Item {
  id: root
  property var stage: null
  readonly property Model m: Model { roomWidth: 1300; roomHeight: 1300; now: ({ year: 2027, month: 2, day: 6, hour: 7, minute: 42 }); settings: ({ protect: 3 }) }
  property real last: 0
  property real longest: 0
  property var todo: []
  property var measured: ({})
  property real began: 0
  property string name: ""

  Component { id: panel; PanelContent { m: root.m; width: 700; roomHeight: 1300; height: implicitHeight } }

  // Beats on every turn of the event loop. The longest pause between two beats is the longest piece of work.
  property bool beating: false
  function beat() {
    if (!beating) return
    var now = Date.now()
    longest = Math.max(longest, now - last)
    last = now
    if (!m.worker.running && now - began > 60) finish()
    else Qt.callLater(beat)
  }

  function start(what, work) {
    name = what
    longest = 0
    began = Date.now()
    last = began
    work()
    var call = Date.now() - began
    measured = { call: call }
    beating = true
    Qt.callLater(beat)
  }
  function finish() {
    beating = false
    console.log("SPEED " + JSON.stringify({ name: name, call: measured.call, longest: longest, total: Date.now() - began - 60 }))
    Qt.callLater(next)
  }
  property var shown: null
  function next() {
    if (!todo.length) { console.log("SHOT_DONE"); return }
    var job = todo[0]
    todo = todo.slice(1)
    start(job[0], job[1])
  }

  function open(tab) {
    m.show(tab)
    shown = panel.createObject(root)
  }
  function close() { if (shown) shown.destroy(); shown = null }

  function run() {
    var list = []
    m.day = { year: 2027, month: 2, day: 6 }
    list.push(["nothing", function() {}])
    for (var i = 0; i < 6; i++) {
      list.push([i ? "open again" : "open first", function() { root.open("day") }])
      list.push(["close", function() { root.close() }])
    }
    list.push(["open", function() { root.open("day") }])
    for (var d = 0; d < 6; d++) list.push(["next day", function() { m.move(1) }])
    list.push(["month tab", function() { m.show("month") }])
    m.chosen = true
    for (var n = 0; n < 14; n++) list.push(["next month", function() { m.goMonth(1) }])
    list.push(["find tab", function() { m.show("find") }])
    ;["jiaQu", "jiSi", "kaiShi", "chuXing"].forEach(function(a) {
      list.push(["year search", function() { m.days = 365; m.activity = a }])
      list.push(["next row", function() { m.moveRow(1) }])
    })
    list.push(["list of activities", function() { m.choose("activity") }])
    list.push(["typing", function() { m.type("ma") }])
    list.push(["year tab", function() { m.show("year") }])
    list.push(["day tab", function() { m.show("day") }])
    todo = list
    next()
  }
}
