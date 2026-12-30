import QtQuick
import qs.Commons
import qs.Commons as Commons
import "../engine/Almanac.js" as Almanac
import "../engine/Glossary.js" as Glossary
import "../engine/MicroSeasons.js" as MicroSeasons
import "Contrast.js" as Contrast

// What the panel shows, and every word and colour in it. The tabs only lay things out.
QtObject {
  id: m

  // ---- Given by the panel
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
  property string message: ""

  readonly property string region: oneOf(settings.region, ["TW", "HK", "CN"])
  readonly property string dayStart: oneOf(settings.dayStart, ["midnight", "zi"])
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
  function shortDate(d) {
    return zh ? d.month + "月" + d.day + "日" : format(d, lang === "de" ? "d. MMM" : "d MMM")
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
    tab = name
    expanded = ""
    message = ""
  }
  // A panel that shows today keeps doing so after midnight.
  property string lastToday: todayKey
  onTodayKeyChanged: {
    if (iso(day) === lastToday) goToToday()
    lastToday = todayKey
  }
  onDayChanged: pointedHour = -1

  // ---- Today, for the bar
  readonly property string barKey: JSON.stringify([now.year, now.month, now.day, dayStart === "zi" || yearStart === "lichun" ? now.hour : -1,
    yearStart === "lichun" ? now.minute : 0, dayStart, yearStart])
  readonly property var today: factsFor(barKey, true)

  // ---- The day. The key changes with the hour, not with every minute.
  readonly property string factsKey: JSON.stringify([day.year, day.month, day.day, isToday ? now.hour : -1,
    isToday && yearStart === "lichun" ? now.minute : 0, dayStart, yearStart])
  readonly property var facts: factsFor(factsKey)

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

  readonly property int shownHour: pointedHour >= 0 ? pointedHour : isToday ? facts.currentHour : -1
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

  // ---- The line at the foot of the panel
  readonly property string source: {
    if (message) return message
    // A test covers every date in this range.
    if (tab === "day") return sentences([t("day.school"), day.year >= 1901 && day.year <= 2100 ? t("day.observatory") : ""])
    return ""
  }
}
