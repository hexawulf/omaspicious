.pragma library
.import "Lunar.js" as Lib
.import "Terms.js" as Terms

// The almanac for one day as typed data. Nothing in here is display text:
// stems, branches, officers and spirits are indexes, terms and directions are ids.
//
// Solar terms are in China Standard Time, which is also the civil time of Taiwan and Hong Kong.

var MIN_YEAR = 1900
var MAX_YEAR = 2101

// Index 0 is the winter solstice, as in the engine.
var SOLAR_TERMS = ['冬至', '小寒', '大寒', '立春', '雨水', '惊蛰', '春分', '清明', '谷雨', '立夏', '小满', '芒种',
  '夏至', '小暑', '大暑', '立秋', '处暑', '白露', '秋分', '寒露', '霜降', '立冬', '小雪', '大雪']
var OFFICERS = '建除满平定执破危成收开闭'
var SPIRITS = ['青龙', '明堂', '天刑', '朱雀', '金匮', '天德', '白虎', '玉堂', '天牢', '玄武', '司命', '勾陈']
var MANSIONS = '角亢氐房心尾箕斗牛女虚危室壁奎娄胃昴毕觜参井鬼柳星张翼轸'
var TRIGRAMS = { '坎': 'N', '艮': 'NE', '震': 'E', '巽': 'SE', '离': 'S', '坤': 'SW', '兑': 'W', '乾': 'NW' }
var COMPASS = { '东': 'E', '南': 'S', '西': 'W', '北': 'N' }

function isLeapYear(year) {
  return year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0)
}

function daysInMonth(year, month) {
  return month === 2 ? (isLeapYear(year) ? 29 : 28) : [4, 6, 9, 11].indexOf(month) >= 0 ? 30 : 31
}

function isInteger(value, min, max) {
  return typeof value === 'number' && Math.floor(value) === value && value >= min && value <= max
}

function isValidDate(date) {
  return !!date && isInteger(date.year, MIN_YEAR, MAX_YEAR) && isInteger(date.month, 1, 12) &&
    isInteger(date.day, 1, daysInMonth(date.year, date.month))
}

// Days since 1970-01-01 in the proleptic Gregorian calendar. No Date object, so no time zone.
function toDayNumber(date) {
  var y = date.month <= 2 ? date.year - 1 : date.year
  var era = Math.floor(y / 400)
  var yoe = y - era * 400
  var doy = Math.floor((153 * (date.month + (date.month > 2 ? -3 : 9)) + 2) / 5) + date.day - 1
  return era * 146097 + yoe * 365 + Math.floor(yoe / 4) - Math.floor(yoe / 100) + doy - 719468
}

function fromDayNumber(number) {
  var z = number + 719468
  var era = Math.floor(z / 146097)
  var doe = z - era * 146097
  var yoe = Math.floor((doe - Math.floor(doe / 1460) + Math.floor(doe / 36524) - Math.floor(doe / 146096)) / 365)
  var doy = doe - (365 * yoe + Math.floor(yoe / 4) - Math.floor(yoe / 100))
  var mp = Math.floor((5 * doy + 2) / 153)
  var month = mp < 10 ? mp + 3 : mp - 9
  return { year: yoe + era * 400 + (month <= 2 ? 1 : 0), month: month, day: doy - Math.floor((153 * mp + 2) / 5) + 1 }
}

function addDays(date, days) {
  return fromDayNumber(toDayNumber(date) + days)
}

// 0 is Sunday.
function weekday(date) {
  return (((toDayNumber(date) + 4) % 7) + 7) % 7
}

// The engine mixes three markers into its term lists. They are not activities:
//   无        nothing is listed
//   馀事勿取  "and nothing else"
//   诸事不宜  "no undertaking is suitable"
function readTerms(words) {
  var list = { terms: [], none: false, nothingElse: false, everything: false }
  for (var i = 0; i < words.length; i++) {
    var id = Terms.IDS[words[i]]
    if (!id) throw new Error('Unknown almanac term: ' + words[i])
    if (id === 'none') list.none = true
    else if (id === 'yuShi') list.nothingElse = true
    else if (id === 'zhuShi') list.everything = true
    else list.terms.push(id)
  }
  return list
}

// "Everything is unsuitable" can stand on either side. It always means the same: avoid.
function readDay(goodWords, avoidWords) {
  var good = readTerms(goodWords)
  var avoid = readTerms(avoidWords)
  return {
    avoidEverything: good.everything || avoid.everything,
    good: { terms: good.terms, none: good.none, nothingElse: good.nothingElse },
    avoid: { terms: avoid.terms, none: avoid.none, nothingElse: avoid.nothingElse }
  }
}

// LunarTime in the engine rebuilds the whole lunar year for every hour. These are the same
// look-ups without that cost; a test compares them with the engine's own getTimes().
function readHour(dayStem, dayBranch, branch, late) {
  // The late 子 hour already belongs to the next day's cycle.
  var stemOfDay = late ? (dayStem + 1) % 10 : dayStem
  var branchOfDay = late ? (dayBranch + 1) % 12 : dayBranch
  var stem = ((stemOfDay % 5) * 2 + branch) % 10
  var util = Lib.LunarUtil
  var dayName = util.GAN[stemOfDay + 1] + util.ZHI[branchOfDay + 1]
  var hourName = util.GAN[stem + 1] + util.ZHI[branch + 1]
  var spirit = (branch + util.ZHI_TIAN_SHEN_OFFSET[util.ZHI[branchOfDay + 1]]) % 12
  var lists = readDay(util.getTimeYi(dayName, hourName), util.getTimeJi(dayName, hourName))
  return {
    branch: branch,
    stem: stem,
    late: late,
    spirit: spirit,
    lucky: isLuckySpirit(spirit),
    clash: (branch + 6) % 12,
    avoidEverything: lists.avoidEverything,
    good: lists.good,
    avoid: lists.avoid
  }
}

function isLuckySpirit(spirit) {
  var util = Lib.LunarUtil
  return util.TIAN_SHEN_TYPE_LUCK[util.TIAN_SHEN_TYPE[SPIRITS[spirit]]] === '吉'
}

// Where the engine and the Hong Kong Observatory put a date on different sides of midnight,
// the Observatory is followed. Source: its Gregorian-Lunar Calendar Conversion Tables,
// https://www.hko.gov.hk/tc/gts/time/calendar/text/files/T<year>c.txt
// Reason: the engine's calculated time is shown in "engineTime", in China Standard Time. Six are
// within 13 minutes of midnight. The Observatory names the new moon of 2057 as uncertain by a day.
// The tests compare every date from 1901 to 2100.
var TERM_FIXES = {
  1912: { index: 22, engine: { month: 11, day: 22 }, official: { month: 11, day: 23 }, engineTime: '23:48:08' },
  1913: { index: 18, engine: { month: 9, day: 23 }, official: { month: 9, day: 24 }, engineTime: '23:52:41' },
  1917: { index: 23, engine: { month: 12, day: 8 }, official: { month: 12, day: 7 }, engineTime: '00:00:59' },
  1927: { index: 17, engine: { month: 9, day: 9 }, official: { month: 9, day: 8 }, engineTime: '00:05:25' },
  1928: { index: 12, engine: { month: 6, day: 22 }, official: { month: 6, day: 21 }, engineTime: '00:06:23' },
  1979: { index: 2, engine: { month: 1, day: 20 }, official: { month: 1, day: 21 }, engineTime: '23:59:56' }
}
// By lunar year. The month starts this many days later than in the engine.
var MONTH_FIXES = {
  2057: { month: 9, previous: 8, days: -1 }
}

// First day (as a day number) and length of every month of a lunar year; a leap month has a
// negative number. Building a lunar year is the slowest step in the engine, so keep the result.
var monthsByYear = {}

function lunarMonths(year) {
  if (!monthsByYear[year]) {
    var found = {}
    var months = Lib.LunarYear.fromYear(year).getMonths()
    for (var i = 0; i < months.length; i++) {
      if (months[i].getYear() !== year) continue
      var first = Lib.Solar.fromJulianDay(months[i].getFirstJulianDay())
      found[months[i].getMonth()] = {
        first: toDayNumber({ year: first.getYear(), month: first.getMonth(), day: first.getDay() }),
        days: months[i].getDayCount()
      }
    }
    var fix = MONTH_FIXES[year]
    if (fix) {
      found[fix.previous].days += fix.days
      found[fix.month].first += fix.days
      found[fix.month].days -= fix.days
    }
    monthsByYear[year] = found
  }
  return monthsByYear[year]
}

// The first day of a new year needs two lunar years, by far the slowest thing in here. Work that is
// split into steps calls this first: it builds at most one, and returns true when nothing is left.
function prepare(year) {
  for (var y = year - 1; y <= year; y++) {
    if (!monthsByYear[y]) {
      lunarMonths(y)
      return false
    }
  }
  return true
}

function lunarDateOf(lunar, number) {
  var year = lunar.getYear()
  var months = lunarMonths(year)
  var month = lunar.getMonth()
  var fix = MONTH_FIXES[year]
  if (fix && month === fix.previous && number >= months[fix.month].first) month = fix.month
  else if (fix && month === fix.month && number < months[fix.month].first) month = fix.previous
  return { year: year, month: Math.abs(month), leap: month < 0, day: number - months[month].first + 1, monthDays: months[month].days }
}

function isDay(day, monthDay) {
  return day.month === monthDay.month && day.day === monthDay.day
}

// hour and minute are null where the date is corrected: the engine's time belongs to the other day.
function solarTermOf(lunar, day) {
  var fix = TERM_FIXES[day.year]
  if (fix && isDay(day, fix.official)) return { index: fix.index, hour: null, minute: null }
  if (fix && isDay(day, fix.engine)) return null
  var name = lunar.getJieQi()
  if (!name) return null
  var at = lunar.getJieQiTable()[name]
  return { index: SOLAR_TERMS.indexOf(name), hour: at.getHour(), minute: at.getMinute() }
}

// The odd terms (節) start a new almanac month. Everything that depends on the month reads this pillar.
// Which of the 72 micro-seasons (七十二候) a day of the almanac belongs to, from 0 at the winter
// solstice: three to a solar term, five days each, and the third lasts until the next term.
// Give it the almanacDate of dayFacts, which follows the setting for the start of the day.
function microSeason(day) {
  for (var back = 0; back < 17; back++) {
    var start = addDays(day, -back)
    var term = solarTermOf(Lib.Solar.fromYmd(start.year, start.month, start.day).getLunar(), start)
    if (term) return term.index * 3 + Math.min(2, Math.floor(back / 5))
  }
  throw new Error('No solar term found')
}

function monthPillarOf(lunar, day) {
  var stem = lunar.getMonthGanIndex()
  var branch = lunar.getMonthZhiIndex()
  var fix = TERM_FIXES[day.year]
  if (fix && fix.index % 2 === 1) {
    var number = toDayNumber(day)
    var engine = toDayNumber({ year: day.year, month: fix.engine.month, day: fix.engine.day })
    var official = toDayNumber({ year: day.year, month: fix.official.month, day: fix.official.day })
    var shift = number >= official && number < engine ? 1 : number >= engine && number < official ? -1 : 0
    stem = (stem + shift + 10) % 10
    branch = (branch + shift + 12) % 12
  }
  return { stem: stem, branch: branch }
}

function pillarWord(pillar) {
  return Lib.LunarUtil.GAN[pillar.stem + 1] + Lib.LunarUtil.ZHI[pillar.branch + 1]
}

// 吉神 and 凶煞 of a day from dayFacts, as the engine's own Simplified Chinese names.
// The panel does not show them, so they have no translation.
function daySpirits(facts) {
  var day = pillarWord(facts.dayPillar)
  return {
    lucky: Lib.LunarUtil.getDayJiShen(facts.monthPillar.branch, day),
    unlucky: Lib.LunarUtil.getDayXiongSha(facts.monthPillar.branch, day)
  }
}

// date:    { year, month, day } and, for the current moment, { hour, minute }
// options: dayStart   'midnight' (default) or 'zi', which starts the almanac day at 23:00
//          yearStart  'newYear' (default) or 'lichun', which changes the zodiac year at 立春
//          hours      false leaves out the 12 double hours, for lists of many days
function dayFacts(date, options) {
  if (!isValidDate(date)) throw new Error('Not a supported date')
  var hasTime = date.hour !== undefined
  if (hasTime && !(isInteger(date.hour, 0, 23) && isInteger(date.minute === undefined ? 0 : date.minute, 0, 59))) {
    throw new Error('Not a time of day')
  }
  var opts = options || {}
  var minute = date.minute || 0
  var lateZi = hasTime && date.hour === 23
  var shifted = lateZi && opts.dayStart === 'zi'
  var day = shifted ? addDays(date, 1) : { year: date.year, month: date.month, day: date.day }
  var lunar = Lib.Solar.fromYmd(day.year, day.month, day.day).getLunar()
  var util = Lib.LunarUtil
  var dayStem = lunar.getDayGanIndex()
  var dayBranch = lunar.getDayZhiIndex()
  var dayPillar = { stem: dayStem, branch: dayBranch }
  // From here on, nothing may ask the engine for a value that depends on the month.
  var monthPillar = monthPillarOf(lunar, day)
  var lists = readDay(util.getDayYi(pillarWord(monthPillar), pillarWord(dayPillar)), util.getDayJi(pillarWord(monthPillar), pillarWord(dayPillar)))
  var spirit = (dayBranch + util.ZHI_TIAN_SHEN_OFFSET[util.ZHI[monthPillar.branch + 1]]) % 12

  var yearStem = lunar.getYearGanIndex()
  var yearBranch = lunar.getYearZhiIndex()
  if (opts.yearStart === 'lichun') {
    // With a time, change at the exact minute. Without one, the whole day of 立春 counts as the new year.
    var moment = hasTime ? Lib.Solar.fromYmdHms(date.year, date.month, date.day, date.hour, minute, 59).getLunar() : null
    yearStem = moment ? moment.getYearGanIndexExact() : lunar.getYearGanIndexByLiChun()
    yearBranch = moment ? moment.getYearZhiIndexExact() : lunar.getYearZhiIndexByLiChun()
  }

  var hours = null
  if (opts.hours !== false) {
    hours = []
    // The engine lists 13 periods, with 子 at both ends of the day. The dial has 12 segments.
    for (var i = 0; i < 12; i++) hours.push(readHour(dayStem, dayBranch, i, i === 0 && lateZi && !shifted))
  }

  return {
    date: { year: date.year, month: date.month, day: date.day, weekday: weekday(date) },
    almanacDate: { year: day.year, month: day.month, day: day.day },
    lunar: lunarDateOf(lunar, toDayNumber(day)),
    yearPillar: { stem: yearStem, branch: yearBranch },
    monthPillar: monthPillar,
    dayPillar: dayPillar,
    animal: yearBranch,
    officer: (dayBranch - monthPillar.branch + 12) % 12,
    spirit: spirit,
    lucky: isLuckySpirit(spirit),
    mansion: MANSIONS.indexOf(lunar.getXiu()),
    clash: { animal: (dayBranch + 6) % 12, direction: COMPASS[lunar.getDaySha()] },
    directions: {
      joy: TRIGRAMS[lunar.getDayPositionXi()],
      wealth: TRIGRAMS[lunar.getDayPositionCai()],
      fortune: TRIGRAMS[lunar.getDayPositionFu()]
    },
    solarTerm: solarTermOf(lunar, day),
    avoidEverything: lists.avoidEverything,
    good: lists.good,
    avoid: lists.avoid,
    hours: hours,
    currentHour: hasTime ? Math.floor((date.hour + 1) / 2) % 12 : null
  }
}
