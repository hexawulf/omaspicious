import QtQuick
import qs.Commons
import qs.Commons as Commons
import "../engine/Almanac.js" as Almanac
import "../engine/Glossary.js" as Glossary
import "../engine/MicroSeasons.js" as MicroSeasons
import "../engine/Finder.js" as Finder
import "../engine/Holidays.js" as Holidays
import "../engine/Month.js" as Month
import "../engine/NewYear.js" as NewYear
import "../engine/Ics.js" as Ics
import "Contrast.js" as Contrast

// What the panel shows, and every word and colour in it. The tabs only lay things out.
QtObject {
  id: m

  // The widget writes it to shell.json. Nothing here is written anywhere else.
  signal settingChanged(string key, var value)

  // ---- Given by the panel
  property bool active: true         // closed, no long work runs
  property var now: ({ year: 2027, month: 2, day: 6, hour: 12, minute: 0 })
  property var settings: ({})
  property real roomWidth: 10000     // the most the card may take on this screen
  property real roomHeight: 10000
  property color text: Commons.Color.popups.text
  property color paper: Commons.Color.popups.background

  // ---- Choices
  readonly property var tabs: ["day", "month", "find", "year"]
  property string tab: "day"
  property var day: Almanac.fromDayNumber(Almanac.toDayNumber(now))
  property int pointedHour: -1
  property string expanded: ""       // "good" or "avoid" while a long list is open
  property bool unfolding: false
  property string observatory: ""    // today's live check: "checked", "differs" or nothing
  property string message: ""

  readonly property string region: oneOf(settings.region, ["TW", "HK", "CN"])
  readonly property string dayStart: oneOf(settings.dayStart, ["midnight", "zi"])
  readonly property int protect: /^(\d|1[01])$/.test(String(settings.protect)) ? Number(settings.protect) : -1
  readonly property string yearStart: oneOf(settings.yearStart, ["newYear", "lichun"])

  function oneOf(value, allowed) {
    return allowed.indexOf(value) >= 0 ? value : allowed[0]
  }

  // ---- Colours: three from the theme, the rest mixed from them
  readonly property color fg: Qt.rgba(text.r, text.g, text.b, 1)
  readonly property color bg: Qt.rgba(paper.r, paper.g, paper.b, 1)
  readonly property color urgent: Commons.Color.urgent
  readonly property color dim: solid(Contrast.quiet(fg, bg))
  readonly property color line: solid(Contrast.mix(fg, bg, 0.16))
  readonly property color cutout: solid(Contrast.on(urgent, bg, fg))

  function solid(c) {
    return Qt.rgba(c.r, c.g, c.b, 1)
  }

  // ---- Sizes and fonts. The panel is designed 700 wide. A short screen gets a layout that needs 706
  // of height, and a screen too small for that at the user's text size gets everything a bit smaller.
  readonly property bool compact: roomHeight < Style.spaceReal(942)
  readonly property real fit: Math.max(0.4, Math.min(1, roomWidth / Style.spaceReal(700), roomHeight / Style.spaceReal(706)))
  readonly property int cardWidth: Math.floor(Style.spaceReal(700) * fit)

  function px(n) {
    return Style.spaceReal(n) * fit
  }

  readonly property FontLoader tcFont: FontLoader { source: Qt.resolvedUrl("../fonts/NotoSerifTC-Bold-subset.otf") }
  readonly property FontLoader scFont: FontLoader { source: Qt.resolvedUrl("../fonts/NotoSerifSC-Bold-subset.otf") }
  readonly property string serif: (lang === "zh-CN" ? scFont : tcFont).name
  property string sans: lang === "zh-CN" ? "Noto Sans CJK SC" : "Noto Sans CJK TC"

  // ---- Language. Omarchy has 50; the panel has four and falls back to English.
  readonly property Commons.Translations strings: Commons.Translations { directory: Qt.resolvedUrl("../i18n") }
  readonly property string lang: Glossary.LANGUAGES.indexOf(Commons.I18n.language) >= 0 ? Commons.I18n.language : "en"
  readonly property bool zh: lang.indexOf("zh") === 0
  readonly property var locale: Qt.locale({ "zh-TW": "zh_TW", "zh-CN": "zh_CN", en: "en_GB", de: "de_DE" }[lang])

  function fill(sentence, values) {
    for (var i = 0; i < values.length; i++) sentence = sentence.split("%" + (i + 1)).join(String(values[i]))
    // German short dates end in a full stop, so a sentence may end in two.
    return sentence.replace(/\.\.(?=\s|$)/g, ".")
  }
  function t(key, a, b, c) {
    return fill(strings.t(key), [a, b, c].filter(function(v) { return v !== undefined }))
  }
  function tn(key, count, value) {
    return fill(strings.tn(key, count), [value === undefined ? count : value])
  }
  // Full-width punctuation brings its own space.
  function sentences(list) {
    return list.filter(function(s) { return !!s }).join(zh ? "" : " ")
  }
  readonly property string comma: zh ? "，" : ", "
  readonly property string listComma: zh ? "、" : ", "

  function cn(row) {
    return Glossary.chinese(row, lang)
  }
  function word(row) {
    return Glossary.pick(row, lang)
  }
  function both(row) {
    return zh ? cn(row) : cn(row) + " " + word(row)
  }
  function term(id) {
    return zh ? Glossary.termChinese(id, lang) : Glossary.termChinese(id, lang) + " " + Glossary.term(id, lang)
  }
  function termChinese(id) {
    return Glossary.termChinese(id, lang)
  }
  function termWord(id) {
    return Glossary.term(id, lang)
  }
  function lunarName(l) {
    return Glossary.lunarMonthName(l.month, l.leap, lang) + Glossary.lunarDayName(l.day)
  }

  // ---- Dates
  function two(n) {
    return (n < 10 ? "0" : "") + n
  }
  function iso(d) {
    return d.year + "-" + two(d.month) + "-" + two(d.day)
  }
  function same(a, b) {
    return a.year === b.year && a.month === b.month && a.day === b.day
  }
  // At noon, because midnight does not exist on every day in every time zone.
  function format(d, pattern) {
    return new Date(d.year, d.month - 1, d.day, 12).toLocaleDateString(locale, pattern)
  }
  // German gives "Mo.". Without the full stop, as calendars print it.
  function weekday(d) {
    return format(d, "ddd").replace(/\.$/, "")
  }
  function shortDate(d) {
    return zh ? d.month + "月" + d.day + "日" : format(d, lang === "de" ? "d. MMM" : "d MMM").replace(" ", "\u00a0")
  }
  function longDate(d) {
    return format(d, zh ? "yyyy年M月d日dddd" : lang === "de" ? "dddd, d. MMM yyyy" : "dddd, d MMM yyyy")
  }

  readonly property bool isToday: same(day, now)
  readonly property int minuteOfDay: now.hour * 60 + now.minute
  readonly property string todayKey: iso(now)

  function move(days) {
    var next = Almanac.addDays(day, days)
    if (next.year >= 1901 && next.year <= 2100) day = next
  }
  function goToToday() {
    day = Almanac.fromDayNumber(Almanac.toDayNumber(now))
  }
  function show(name) {
    dayWanted = name === "day"       // first, so that the tab is made with the right day
    tab = name
    expanded = ""
    message = ""
    choosing = ""
  }
  // A panel that shows today keeps doing so after midnight.
  property string lastToday: todayKey
  onTodayKeyChanged: {
    if (iso(day) === lastToday) goToToday()
    lastToday = todayKey
  }
  onDayChanged: {
    pointedHour = -1
    message = ""
  }

  // ---- Today, for the bar
  readonly property string barKey: JSON.stringify([now.year, now.month, now.day, dayStart === "zi" || yearStart === "lichun" ? now.hour : -1,
    yearStart === "lichun" ? now.minute : 0, dayStart, yearStart])
  readonly property var today: factsFor(barKey, true)

  // ---- The day. The key changes with the hour, not with every minute.
  readonly property string factsKey: JSON.stringify([day.year, day.month, day.day, isToday ? now.hour : -1,
    isToday && yearStart === "lichun" ? now.minute : 0, dayStart, yearStart])
  // Only the day tab needs all of them. Elsewhere the last ones stay, and paging stays quick.
  readonly property var kept: ({ key: "", facts: null, results: [] })
  property bool dayWanted: true
  readonly property var facts: {
    if ((dayWanted || !kept.facts) && kept.key !== factsKey) {
      kept.key = factsKey
      kept.facts = factsFor(factsKey)
    }
    return kept.facts
  }

  function factsFor(key, short) {
    var k = JSON.parse(key)
    var date = { year: k[0], month: k[1], day: k[2] }
    if (k[3] >= 0) {
      date.hour = k[3]
      date.minute = k[4]
    }
    return Almanac.dayFacts(date, { dayStart: k[5], yearStart: k[6], hours: !short })
  }

  function dialText() {
    var lucky = facts.hours.filter(function(h) { return h.lucky }).map(function(h) { return Glossary.BRANCHES[h.branch] }).join("")
    return both(Glossary.ANIMALS[facts.animal]) + (zh ? "，" : ". ") + t("day.lucky") + (zh ? "：" : ": ") + lucky
  }

  readonly property int shownHour: pointedHour >= 0 ? pointedHour : isToday && facts.currentHour !== null ? facts.currentHour : -1
  function hourName() {
    var hour = facts.hours[shownHour]
    return Glossary.BRANCHES[shownHour] + (lang === "zh-CN" ? "时" : "時") + "　" + (hour.lucky ? "吉" : "凶")
  }
  function hourText() {
    if (shownHour < 0) return t("day.pickHour")
    var hour = facts.hours[shownHour]
    var from = (shownHour * 2 + 23) % 24
    return two(from) + ":00–" + two((from + 2) % 24) + ":00" + comma + (zh ? "" : t(hour.lucky ? "day.lucky" : "day.unlucky") + ", ") +
      t("day.hour", both(Glossary.SPIRITS[hour.spirit]))
  }

  // The micro-season (七十二候) of the day.
  readonly property string microSeason: {
    var row = MicroSeasons.NAMES[Almanac.microSeason(facts.almanacDate)]
    return zh ? cn(row) : cn(row) + "  " + word(row)
  }

  // The three pillars, for the vertical columns.
  function pillarTexts() {
    var belongs = (lang === "zh-CN" ? "属" : "屬") + cn(Glossary.ANIMALS[facts.animal])
    return [Glossary.pillarName(facts.yearPillar) + "年　" + belongs,
      Glossary.pillarName(facts.monthPillar) + "月",
      Glossary.pillarName(facts.dayPillar) + "日　" + cn(Glossary.OFFICERS[facts.officer]) + "日"]
  }

  // Clash and the three directions: [label, Chinese, translation].
  function places() {
    var animal = Glossary.ANIMALS[facts.clash.animal]
    var list = [[t("day.clash"), cn(animal), zh ? "" : word(animal)]]
    var names = ["joy", "wealth", "fortune"]
    for (var i = 0; i < 3; i++) {
      var row = Glossary.DIRECTIONS[facts.directions[names[i]]]
      list.push([t("day." + names[i]), cn(row), zh ? "" : word(row)])
    }
    return list
  }

  // ---- Long work: a few milliseconds at a time, so the panel never misses a frame
  readonly property int budget: 6
  readonly property Timer worker: Timer {
    interval: 1
    repeat: true
    running: m.active && (m.gridWorking || m.searchWorking)
    onTriggered: {
      if (m.gridWorking) m.workOnGrid()
      else m.workOnSearch()
    }
  }

  function clock() {
    return Date.now()
  }

  // ---- Month
  property string activity: "kaiShi"
  property bool chosen: false        // the month marks an activity only after one was picked
  readonly property int monthYear: day.year
  readonly property int monthMonth: day.month
  // The month on show: { year, month, start, cells }. It changes in one go, when the next one is ready.
  property var shown: ({ year: 0, month: 0, start: 0, cells: [] })
  readonly property var cells: shown.cells
  property var grid: null
  property bool gridWorking: false
  readonly property string gridKey: tab !== "month" ? "" : JSON.stringify([monthYear, monthMonth, lang === "zh-TW" ? 0 : 1, region, chosen ? activity : "", protect])
  property string gridFor: ""
  onGridKeyChanged: {
    if (!gridKey || gridKey === gridFor) return
    var k = JSON.parse(gridKey)
    gridFor = gridKey
    grid = Month.createGrid(k[0], k[1], { firstDay: k[2], region: k[3], activity: k[4], protect: k[5] < 0 ? null : k[5] })
    // The very first month shows its dates at once.
    if (!shown.cells.length) shown = { year: k[0], month: k[1], start: grid.start, cells: [] }
    gridWorking = true
  }

  function workOnGrid() {
    // The last piece of work and the redrawing get a frame each.
    if (grid.ready) {
      gridWorking = false
      var k = JSON.parse(gridFor)
      shown = { year: k[0], month: k[1], start: grid.start, cells: grid.cells }
    } else if (Month.step(grid, budget, clock)) grid.ready = true
  }
  function gridDate(index) {
    return Almanac.fromDayNumber(shown.start + index)
  }
  function goMonth(by) {
    var next = Month.shiftMonth(day.year, day.month, by)
    day = { year: next.year, month: next.month, day: Math.min(day.day, Almanac.daysInMonth(next.year, next.month)) }
  }
  function monthTitle() {
    return format({ year: shown.year, month: shown.month, day: 1 }, zh ? "yyyy年M月" : "MMMM yyyy")
  }
  function cellLabel(c) {
    if (c.label === "festival") return cn(c.festivals[0].name)
    if (c.label === "term") return cn(Glossary.SOLAR_TERMS[c.solarTerm.index])
    if (c.label === "month") return Glossary.lunarMonthName(c.lunar.month, c.lunar.leap, lang)
    return Glossary.lunarDayName(c.lunar.day)
  }
  // A cross on every other day would hide the good ones, so only the selected day shows it.
  function markOf(c) {
    return c.mark !== "avoid" || same(c.date, day) ? c.mark : ""
  }
  readonly property var picked: {
    for (var i = 0; i < cells.length; i++) if (same(cells[i].date, day)) return cells[i]
    return null
  }
  function special() {
    if (!picked) return ""
    var list = picked.festivals.map(function(f) { return zh ? cn(f.name) : cn(f.name) + " " + word(f.text) })
    var term = picked.solarTerm
    if (term) list.push(both(Glossary.SOLAR_TERMS[term.index]) + (term.hour === null ? "" : " " + two(term.hour) + ":" + two(term.minute)))
    return list.join(listComma)
  }
  function brief(terms) {
    return terms.length ? terms.slice(0, zh ? 10 : 4).map(term).join(listComma) : term("none")
  }
  function cellText(c) {
    var parts = [longDate(c.date), cellLabel(c)]
    if (c.dayType) parts.push(t(c.dayType === "off" ? "month.holiday" : "month.work"))
    if (markOf(c)) parts.push(t("month." + c.mark))
    return parts.join(comma)
  }

  // ---- Find a day
  property int days: 29
  property string choosing: ""       // the open list: "activity", "protect", "days" or none
  property string typed: ""
  property int pick: 0
  property int row: 0
  property var search: null
  property bool searchWorking: false
  readonly property int rowsAtOnce: 4
  property int found: 0              // grows while the search runs
  readonly property var results: search ? search.results : []
  readonly property var searchTo: Almanac.addDays(now, days - 1)
  readonly property string searchKey: tab !== "find" ? "" : JSON.stringify([activity, now.year, now.month, now.day, days, protect])
  property string searchFor: ""
  onSearchKeyChanged: {
    if (!searchKey || searchKey === searchFor) return
    searchFor = searchKey
    row = 0
    found = 0
    message = ""
    search = Finder.createSearch({ activity: activity, from: { year: now.year, month: now.month, day: now.day }, to: searchTo, protect: protect < 0 ? null : protect })
    kept.results = search.results
    searchWorking = true
  }

  function workOnSearch() {
    // Drawing a row takes longer than finding it, so rows come a few at a time.
    var done = Finder.step(search, budget / 2, clock)
    found = Math.min(search.results.length, found + rowsAtOnce)
    searchWorking = !done || found < search.results.length
  }

  // The rows of the open list: { value, chinese, word }
  readonly property var options: {
    if (choosing === "activity") return Finder.activities(typed).slice(0, 40).map(function(id) {
      return { value: id, chinese: termChinese(id), word: zh ? word(Glossary.GROUPS[Glossary.group(id)]) : termWord(id) }
    })
    if (choosing === "protect") return [{ value: -1, chinese: "", word: t("find.nobody") }].concat(Glossary.ANIMALS.map(function(a, i) {
      return { value: i, chinese: cn(a), word: zh ? "" : word(a) }
    }))
    if (choosing === "days") return [29, 90, 365].map(function(n) { return { value: n, chinese: "", word: tn("find.days", n) } })
    return []
  }
  function choose(kind) {
    typed = ""
    message = ""
    choosing = choosing === kind ? "" : kind
    pick = kind === "protect" ? protect + 1 : kind === "days" ? [29, 90, 365].indexOf(days) : 0
  }
  function type(text) {
    typed = text
    pick = 0
  }
  function movePick(by) {
    pick = Math.max(0, Math.min(options.length - 1, pick + by))
  }
  function take(index) {
    var option = options[index]
    if (!option) return
    if (choosing === "activity") {
      activity = option.value
      chosen = true
    } else if (choosing === "protect") settingChanged("protect", option.value)
    else days = option.value
    choosing = ""
  }
  function moveRow(by) {
    row = Math.max(0, Math.min(found - 1, row + by))
    message = ""
  }
  function rowTitle(r) {
    return lunarName(r.lunar) + "　" + Glossary.pillarName(r.dayPillar) + "日"
  }
  function rowText(r) {
    return weekday(r.date) + comma + t("find.clashes", word(Glossary.ANIMALS[r.clash]))
  }
  function rowSeal(r) {
    return { best: "吉", listed: "凶", clash: lang === "zh-CN" ? "冲" : "沖" }[r.status]
  }
  readonly property var workNote: search && !searchWorking && found >= 0 ? Finder.returnToWorkNote(search, region) : null
  function workNoteTitle() {
    return workNote.date.month + "月" + workNote.date.day + "日　忌" + termChinese(activity)
  }
  function workNoteText() {
    return sentences([t("find.back", t("region." + region), shortDate(workNote.date)), workNote.next ? t("find.nextBest", shortDate(workNote.next.date)) : ""])
  }

  // ---- New Year
  readonly property var countdown: NewYear.countdown({ year: now.year, month: now.month, day: now.day })
  readonly property int lunarYear: countdown.lunarYear
  readonly property var customs: tab === "year" ? NewYear.customs(lunarYear, region) : []
  readonly property string yearName: t("year.name." + countdown.animal)
  function countTitle() {
    if (countdown.phase === "before") return String(countdown.days)
    if (countdown.phase === "newYear") return lang === "zh-CN" ? "新年快乐" : "新年快樂"
    return "正月" + Glossary.lunarDayName(countdown.dayOfYear)
  }
  function countText() {
    if (countdown.phase === "before") return tn("year.daysTo", countdown.days, yearName)
    if (countdown.phase === "season") return t("year.season", countdown.dayOfYear, yearName)
    return zh ? t("year.begins", yearName) : t("year.happy") + ". " + t("year.begins", yearName)
  }
  function yearPillarText() {
    return Glossary.pillarName(countdown.pillar) + "年"
  }
  // 1 for a day to come, 0 for today, -1 for a day gone by.
  function when(date) {
    return Math.sign(Almanac.toDayNumber(date) - Almanac.toDayNumber(now))
  }
  function customText(c) {
    return word(c.text) + (c.time ? comma + two(c.time.hour) + ":" + two(c.time.minute) : "")
  }
  function taiSuiText() {
    return NewYear.taiSui(countdown.animal).map(function(x) { return both(Glossary.ANIMALS[x.animal]) }).join(listComma)
  }
  function taiSuiNote() {
    var temple = NewYear.templeCount(lunarYear)
    return sentences([zh ? "" : t("year.taiSui") + ".", t("year.schools"),
      temple ? t("year.temples", lunarYear, word(Glossary.ANIMALS[temple.use]), word(Glossary.ANIMALS[temple.instead])) : ""])
  }

  // ---- Copy and save
  // The results grow in place, which QML does not see. The count tells it.
  readonly property var selected: tab !== "find" ? day : row < found ? results[row].date : null
  function calendarFile() {
    var d = new Date()
    var f = Almanac.dayFacts(selected, { hours: false })
    var finding = tab === "find"
    return Ics.calendar({
      date: selected, end: Almanac.addDays(selected, 1), id: finding ? activity : "day",
      title: finding ? term(activity) : lunarName(f.lunar),
      note: lunarName(f.lunar) + " " + Glossary.pillarName(f.dayPillar) + "日" + (zh ? "。" : ". ") + t("day.school"),
      now: { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, day: d.getUTCDate(), hour: d.getUTCHours(), minute: d.getUTCMinutes(), second: d.getUTCSeconds() }
    })
  }

  // ---- The line at the foot of the panel
  readonly property string source: {
    if (message) return message
    // A test covers every date in this range.
    if (tab === "day") return sentences([t("day.school"), isToday && observatory ? t("day." + observatory) : day.year >= 1901 && day.year <= 2100 ? t("day.observatory") : ""])
    if (tab === "find") return t("find.keys")
    if (tab === "month") {
      var status = Holidays.yearStatus(day.year, region)
      return status ? sentences([t("month.rail", t("region." + region)), status === "unverified" ? t("year.unverified") : ""]) : t("year.noHoliday")
    }
    var rest = Holidays.springBreak(lunarYear, region)
    return rest ? sentences([t("year.holiday", t("region." + region), shortDate(rest.from), shortDate(rest.to)), rest.verified ? "" : t("year.unverified")]) : t("year.noHoliday")
  }
}
