.pragma library
.import "Almanac.js" as Almanac
.import "Festivals.js" as Festivals
.import "Glossary.js" as Glossary
.import "Holidays.js" as Holidays
.import "Steps.js" as Steps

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
//
// A grid takes several frames on a slow computer, so it is built in steps, like a search:
// createGrid(), then step() until it returns true. "cells" fills up from the first day.
function createGrid(year, month, options) {
  var opts = options || {}
  var firstDay = opts.firstDay === 0 ? 0 : 1
  var first = { year: year, month: month, day: 1 }
  if (!Almanac.isValidDate(first)) throw new Error('Not a supported month')
  return {
    month: month,
    region: Festivals.region(opts.region),
    activity: Glossary.term(opts.activity, 'en') ? opts.activity : '',
    protect: opts.protect,
    start: Almanac.toDayNumber(first) - ((Almanac.weekday(first) - firstDay + 7) % 7),
    cells: [],
    done: false
  }
}

function step(grid, budgetMs, now) {
  if (grid.done) return true
  // Reading a year of holidays can fill a whole step.
  if (!Holidays.prepare(Almanac.fromDayNumber(grid.start).year, grid.region)) return false
  if (!Holidays.prepare(Almanac.fromDayNumber(grid.start + 41).year, grid.region)) return false
  return Steps.run(function () {
    var number = grid.start + grid.cells.length
    if (!Almanac.prepare(Almanac.fromDayNumber(number).year)) return false
    grid.cells.push(cellOf(grid, number))
    grid.done = grid.cells.length === 42
    return grid.done
  }, budgetMs, now)
}

// The whole grid at once.
function monthGrid(year, month, options) {
  var grid = createGrid(year, month, options)
  while (!grid.done) step(grid, 1000, function () { return 0 })
  return grid.cells
}

// Facts do not depend on the region or the activity, so another choice needs no new almanac work.
var MAX_FACTS = 500
var factsByDay = {}
var factsCount = 0

function factsOf(number) {
  if (!factsByDay[number]) {
    if (factsCount >= MAX_FACTS) {
      factsByDay = {}
      factsCount = 0
    }
    factsByDay[number] = Almanac.dayFacts(Almanac.fromDayNumber(number), { hours: false })
    factsCount++
  }
  return factsByDay[number]
}

function cellOf(grid, number) {
  var date = Almanac.fromDayNumber(number)
  var facts = factsOf(number)
  var festivals = Festivals.festivalsOf(facts, grid.region)
  return {
    date: date,
    weekday: facts.date.weekday,
    inMonth: date.month === grid.month,
    lunar: facts.lunar,
    solarTerm: facts.solarTerm,
    festivals: festivals,
    label: festivals.length ? 'festival' : facts.solarTerm ? 'term' : facts.lunar.day === 1 ? 'month' : 'day',
    dayType: Holidays.dayType(date, grid.region),
    lucky: facts.lucky,
    avoidEverything: facts.avoidEverything,
    mark: grid.activity ? markOf(facts, grid.activity, grid.protect) : ''
  }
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
