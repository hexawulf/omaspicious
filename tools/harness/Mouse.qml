import QtQuick
import QtTest

// Presses the panel with a real pointer and checks what happened. Used by tools/mouse-check.mjs.
Item {
  id: root
  property var stage: null
  readonly property var m: stage.model

  TestCase { id: hand; when: false }

  function items(from, fits) {
    var found = []
    function walk(item) {
      if (!item.visible) return
      if (fits(item)) found.push(item)
      for (var i = 0; i < item.children.length; i++) walk(item.children[i])
    }
    walk(from)
    return found
  }
  function named(text) {
    var found = items(stage.content, function(i) { return i.text === text && i.width > 0 })
    if (!found.length) throw new Error("not on the panel: " + text)
    return found[found.length - 1]
  }
  function press(what, twice) {
    hand.wait(40)                    // new rows find their place first
    var item = typeof what === "string" ? named(what) : what
    if (twice) hand.mouseDoubleClickSequence(item, item.width / 2, item.height / 2)
    else hand.mouseClick(item, item.width / 2, item.height / 2)
  }
  function settle() {
    var limit = 2000
    do hand.wait(20); while (m.worker.running && --limit)
  }
  function check(name, got, want) {
    var ok = JSON.stringify(got) === JSON.stringify(want)
    console.log("MOUSE " + (ok ? "ok   " : "FAIL ") + name + (ok ? "" : ": " + JSON.stringify(got) + " instead of " + JSON.stringify(want)))
  }
  function cell(day) {
    return items(stage.content, function(i) { return i.date !== undefined && i.outside === false && i.date.day === day })[0]
  }

  function run() {
    try { steps() } catch (e) { console.log("MOUSE FAIL " + e) }
    console.log("MOUSE_DONE")
  }

  function steps() {
    settle()
    var arrows = items(stage.content, function(i) { return i.text === "›" })
    press(arrows[0]); check("next day", m.iso(m.day), "2027-02-07")
    press("‹"); press("‹"); check("day before", m.iso(m.day), "2027-02-05")
    var dial = items(stage.content, function(i) { return i.pointedHour === undefined && i.width === i.height && i.width > 200 })[0]
    hand.mouseMove(dial, dial.width / 2, dial.height * 0.06); check("pointing at the top of the dial", m.pointedHour, 0)
    hand.mouseMove(dial, dial.width * 0.94, dial.height / 2); check("pointing at the right of the dial", m.pointedHour, 3)
    hand.mouseMove(stage.content, 2, 2); check("pointing away", m.pointedHour, -1)

    var asked = 0
    stage.content.repoRequested.connect(function() { asked++ })
    var mark = named("\u{F02A4}"), last = named("年 New Year")
    check("the GitHub mark is clear of the tabs", mark.mapToItem(stage.content, 0, 0).x > last.mapToItem(stage.content, last.width, 0).x, true)
    press(mark); check("press the GitHub mark", [asked, m.tab], [1, "day"])

    var saved = []
    stage.content.saveRequested.connect(function() { saved.push(m.iso(m.selected)) })
    var save = named("Save .ics")
    check("the save link is between the tabs and the mark", [save.mapToItem(stage.content, 0, 0).x > last.mapToItem(stage.content, last.width, 0).x,
      save.mapToItem(stage.content, save.width, 0).x < mark.mapToItem(stage.content, mark.leftPadding, 0).x], [true, true])
    press(save); check("press the save link", saved, [m.iso(m.day)])
    check("the lunar date in words", !!named(m.lunarText(m.facts.lunar)), true)
    press("年 New Year"); settle(); check("nothing to save on the New Year tab", items(stage.content, function(i) { return i.text === "Save .ics" }).length, 0)
    press("日 Day"); settle()

    press("月 Month"); settle(); check("month tab", m.tab, "month")
    press(cell(20)); check("a day in the month", m.iso(m.day), "2027-02-20")
    press("›"); settle(); check("next month", [m.iso(m.day), !!named("March 2027")], ["2027-03-20", true])
    press("Today"); settle(); check("today", m.iso(m.day), "2027-02-06")
    press(cell(14), true); check("double-click opens the day", [m.tab, m.iso(m.day)], ["day", "2027-02-14"])
    press("月 Month"); settle(); press("Open this day ›"); check("link to the day", m.tab, "day")
    press("月 Month"); settle(); press("Choose an activity to mark its days ›"); check("link to the activities", [m.tab, m.choosing], ["find", "activity"])
    press("Marry"); settle(); check("pick an activity", [m.activity, m.choosing, m.chosen], ["jiaQu", "", true])
    check("the first day found can be copied", m.iso(m.selected), m.iso(m.results[0].date))
    press("nobody"); check("list of animals", [m.choosing, m.options.length], ["protect", 13])
    press("Rabbit"); settle(); check("pick an animal", [m.protect, m.choosing], [3, ""])
    press("29 days"); press("90 days"); settle(); check("pick a range", [m.days, m.choosing], [90, ""])
    var rows = items(stage.content, function(i) { return i.r !== undefined && i.place !== undefined })
    check("all rows are there", rows.length, m.found)
    press(rows[2]); check("press a row", m.row, 2)
    var date = m.iso(m.results[2].date)
    press(rows[2], true); check("double-click a row", [m.tab, m.iso(m.day)], ["day", date])
    press("月 Month"); settle()
    var marked = m.cells.filter(function(c) { return m.markOf(c) !== "" }).length
    check("the month marks the activity", marked > 0, true)
    press("年 New Year"); check("year tab", m.tab, "year")
    press("日 Day"); check("day tab", m.tab, "day")
  }
}
