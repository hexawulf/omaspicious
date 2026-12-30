.pragma library
.import "Almanac.js" as Almanac
.import "Festivals.js" as Festivals
.import "NewYear.js" as NewYear

// Which days are announced: the festivals and the New Year customs of the chosen region, once each,
// on the day itself from nine in the morning.

var HOUR = 9

// The rows to announce on a date: [{ name, text }]. Usually none.
function announcements(date, regionCode) {
  var region = Festivals.region(regionCode)
  var number = Almanac.toDayNumber(date)
  var list = Festivals.festivalsOf(Almanac.dayFacts({ year: date.year, month: date.month, day: date.day }, { hours: false }), region).slice()
  // The customs run from the twelfth month to the Lantern Festival, so from December to March.
  var years = date.month === 12 ? [date.year + 1] : date.month <= 3 ? [date.year] : []
  for (var i = 0; i < years.length; i++) {
    var customs = NewYear.customs(years[i], region)
    for (var j = 0; j < customs.length; j++) if (Almanac.toDayNumber(customs[j].date) === number) list.push(customs[j])
  }
  var found = []
  for (var k = 0; k < list.length; k++) {
    var known = found.some(function (f) { return f.name[0] === list[k].name[0] })
    if (!known) found.push({ name: list[k].name, text: list[k].text })
  }
  return found
}

function dateKey(date) {
  return date.year + '-' + (date.month < 10 ? '0' : '') + date.month + '-' + (date.day < 10 ? '0' : '') + date.day
}

// now: { year, month, day, hour }. last: the day of the last announcement, or empty.
function isDue(enabled, now, last) {
  return enabled === true && now.hour >= HOUR && last !== dateKey(now)
}

// The stored day, or empty. The file could hold anything.
function readLast(text) {
  var match = /^(\d{4}-\d{2}-\d{2})\s*$/.exec(typeof text === 'string' ? text : '')
  return match ? match[1] : ''
}
