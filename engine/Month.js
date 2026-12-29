.pragma library
.import "Almanac.js" as Almanac
.import "Festivals.js" as Festivals
.import "Glossary.js" as Glossary
.import "Holidays.js" as Holidays

// The 6 x 7 grid of the Month tab.
//
// options: firstDay  0 Sunday or 1 Monday (default)
//          region    'TW' (default), 'HK' or 'CN'
//          activity  a term id, or empty
//          protect   the index of an animal, or null
//
// label says what the second line of a cell shows, the most special first:
//   'festival', 'term' (solar term), 'month' (first day of a lunar month) or 'day'
// mark is the result for the activity: 'best', 'listed', 'clash', 'avoid' or ''.
function monthGrid(year, month, options) {
  var opts = options || {}
  var firstDay = opts.firstDay === 0 ? 0 : 1
  var region = Festivals.region(opts.region)
  var first = { year: year, month: month, day: 1 }
  if (!Almanac.isValidDate(first)) throw new Error('Not a supported month')
  var activity = Glossary.term(opts.activity, 'en') ? opts.activity : ''
  var start = Almanac.toDayNumber(first) - ((Almanac.weekday(first) - firstDay + 7) % 7)
  var cells = []
  for (var i = 0; i < 42; i++) {
    var date = Almanac.fromDayNumber(start + i)
    var facts = Almanac.dayFacts(date, { hours: false })
    var festivals = Festivals.festivalsOf(facts, region)
    cells.push({
      date: date,
      weekday: facts.date.weekday,
      inMonth: date.month === month,
      lunar: facts.lunar,
      solarTerm: facts.solarTerm,
      festivals: festivals,
      label: festivals.length ? 'festival' : facts.solarTerm ? 'term' : facts.lunar.day === 1 ? 'month' : 'day',
      dayType: Holidays.dayType(date, region),
      lucky: facts.lucky,
      avoidEverything: facts.avoidEverything,
      mark: activity ? markOf(facts, activity, opts.protect) : ''
    })
  }
  return cells
}

function markOf(facts, activity, protect) {
  if (facts.avoidEverything || facts.avoid.terms.indexOf(activity) >= 0) return 'avoid'
  if (facts.good.terms.indexOf(activity) < 0) return ''
  if (typeof protect === 'number' && facts.clash.animal === protect) return 'clash'
  return facts.lucky ? 'best' : 'listed'
}

// The month before or after, within the supported years.
function shiftMonth(year, month, by) {
  var index = year * 12 + month - 1 + by
  index = Math.max((Almanac.MIN_YEAR + 1) * 12, Math.min((Almanac.MAX_YEAR - 1) * 12 + 11, index))
  return { year: Math.floor(index / 12), month: (index % 12) + 1 }
}
