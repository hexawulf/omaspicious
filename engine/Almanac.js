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

// Month lengths by lunar year. Building a lunar year is the slowest step in the engine.
var monthLengths = {}

function daysInLunarMonth(year, month) {
  if (!monthLengths[year]) {
    var lengths = {}
    var months = Lib.LunarYear.fromYear(year).getMonths()
    for (var i = 0; i < months.length; i++) {
      if (months[i].getYear() === year) lengths[months[i].getMonth()] = months[i].getDayCount()
    }
    monthLengths[year] = lengths
  }
  return monthLengths[year][month]
}

function solarTermOf(lunar) {
  var name = lunar.getJieQi()
  if (!name) return null
  var at = lunar.getJieQiTable()[name]
  return { index: SOLAR_TERMS.indexOf(name), hour: at.getHour(), minute: at.getMinute() }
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
  var month = lunar.getMonth()
  var lists = readDay(lunar.getDayYi(), lunar.getDayJi())
  var dayStem = lunar.getDayGanIndex()
  var dayBranch = lunar.getDayZhiIndex()
  var spirit = SPIRITS.indexOf(lunar.getDayTianShen())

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
    lunar: {
      year: lunar.getYear(),
      month: Math.abs(month),
      leap: month < 0,
      day: lunar.getDay(),
      monthDays: daysInLunarMonth(lunar.getYear(), month)
    },
    yearPillar: { stem: yearStem, branch: yearBranch },
    monthPillar: { stem: lunar.getMonthGanIndex(), branch: lunar.getMonthZhiIndex() },
    dayPillar: { stem: dayStem, branch: dayBranch },
    animal: yearBranch,
    officer: OFFICERS.indexOf(lunar.getZhiXing()),
    spirit: spirit,
    lucky: isLuckySpirit(spirit),
    mansion: MANSIONS.indexOf(lunar.getXiu()),
    clash: { animal: (dayBranch + 6) % 12, direction: COMPASS[lunar.getDaySha()] },
    directions: {
      joy: TRIGRAMS[lunar.getDayPositionXi()],
      wealth: TRIGRAMS[lunar.getDayPositionCai()],
      fortune: TRIGRAMS[lunar.getDayPositionFu()]
    },
    solarTerm: solarTermOf(lunar),
    avoidEverything: lists.avoidEverything,
    good: lists.good,
    avoid: lists.avoid,
    hours: hours,
    currentHour: hasTime ? Math.floor((date.hour + 1) / 2) % 12 : null
  }
}
