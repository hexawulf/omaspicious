.pragma library
.import "Lunar.js" as Lib
.import "Almanac.js" as Almanac
.import "Festivals.js" as Festivals
.import "Holidays.js" as Holidays

// Countdown, customs timeline and 太歲 for the New Year tab.

// The Gregorian date of the first day of a lunar year.
function newYearDate(lunarYear) {
  return lunarDate(lunarYear, 1, 1)
}

// First day and length of every month of a lunar year. Building a lunar year is slow.
var monthsByYear = {}

function monthsOf(lunarYear) {
  if (!monthsByYear[lunarYear]) {
    var found = {}
    var months = Lib.LunarYear.fromYear(lunarYear).getMonths()
    for (var i = 0; i < months.length; i++) {
      if (months[i].getYear() !== lunarYear) continue
      var first = Lib.Solar.fromJulianDay(months[i].getFirstJulianDay())
      found[months[i].getMonth()] = {
        first: Almanac.toDayNumber({ year: first.getYear(), month: first.getMonth(), day: first.getDay() }),
        days: months[i].getDayCount()
      }
    }
    monthsByYear[lunarYear] = found
  }
  return monthsByYear[lunarYear]
}

// Day 0 is the last day, because the twelfth month has 29 or 30 days.
function lunarDate(lunarYear, month, day) {
  var row = monthsOf(lunarYear)[month]
  return Almanac.fromDayNumber(row.first + (day || row.days) - 1)
}

// phase 'before':  counting down, days is 1 or more
// phase 'newYear': New Year's Day
// phase 'season':  the second to the fifteenth day, dayOfYear tells which
function countdown(date) {
  var today = Almanac.toDayNumber(date)
  var year = date.year
  var start = newYearDate(year)
  var passed = today - Almanac.toDayNumber(start)
  var phase = 'before'
  if (passed === 0) phase = 'newYear'
  else if (passed > 0 && passed < 15) phase = 'season'
  else if (passed >= 15) {
    year = year + 1
    start = newYearDate(year)
  }
  var branch = (((year - 4) % 12) + 12) % 12
  return {
    phase: phase,
    days: Math.max(0, Almanac.toDayNumber(start) - today),
    dayOfYear: phase === 'before' ? 0 : passed + 1,
    date: start,
    lunarYear: year,
    pillar: { stem: (((year - 4) % 10) + 10) % 10, branch: branch },
    animal: branch
  }
}

// The timeline from the twelfth month to the Lantern Festival, in date order.
function customs(lunarYear, regionCode) {
  var where = Festivals.region(regionCode)
  var rest = Holidays.springBreak(lunarYear, where)
  var list = []
  for (var i = 0; i < Festivals.CUSTOMS.length; i++) {
    var custom = Festivals.CUSTOMS[i]
    if (custom.regions.indexOf(where) < 0) continue
    var date = null
    var time = null
    if (custom.term !== undefined) {
      // 立春 is always between 3 and 5 February.
      for (var day = 3; day <= 5 && !date; day++) {
        var facts = Almanac.dayFacts({ year: lunarYear, month: 2, day: day }, { hours: false })
        if (facts.solarTerm && facts.solarTerm.index === custom.term) {
          date = { year: lunarYear, month: 2, day: day }
          time = { hour: facts.solarTerm.hour, minute: facts.solarTerm.minute }
        }
      }
    } else {
      date = lunarDate(custom.month === 12 ? lunarYear - 1 : lunarYear, custom.month, custom.day)
    }
    var number = Almanac.toDayNumber(date)
    list.push({
      id: custom.id,
      date: date,
      time: time,
      name: custom.name,
      text: custom.text,
      holiday: !!rest && number >= Almanac.toDayNumber(rest.from) && number <= Almanac.toDayNumber(rest.to),
      order: number * 100 + i
    })
  }
  list.sort(function (a, b) { return a.order - b.order })
  return list
}

// 犯太歲: the animals in conflict with the year, from the relations between the twelve branches.
// Schools name the lesser relations differently; the four main ones are the same everywhere.
var HARM = [7, 6, 5, 4, 3, 2, 1, 0, 11, 10, 9, 8]
var BREAK = [9, 4, 11, 6, 1, 8, 3, 10, 5, 0, 7, 2]
var PUNISH = [[3], [7, 10], [5, 8], [0], [4], [2, 8], [6], [1, 10], [2, 5], [9], [1, 7], [11]]

function taiSui(branch) {
  var relations = [['year', [branch]], ['clash', [(branch + 6) % 12]], ['harm', [HARM[branch]]], ['punish', PUNISH[branch]], ['break', [BREAK[branch]]]]
  var result = []
  for (var i = 0; i < relations.length; i++) {
    for (var j = 0; j < relations[i][1].length; j++) {
      var animal = relations[i][1][j]
      var entry = null
      for (var k = 0; k < result.length; k++) if (result[k].animal === animal) entry = result[k]
      if (entry) entry.relations.push(relations[i][0])
      else result.push({ animal: animal, relations: [relations[i][0]] })
    }
  }
  return result
}
