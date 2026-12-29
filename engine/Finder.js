.pragma library
.import "Almanac.js" as Almanac
.import "Glossary.js" as Glossary
.import "Holidays.js" as Holidays

// Finds the days that list an activity under 宜.
// A search runs in steps, so that a long range never blocks the panel.

var MAX_DAYS = 731

// Shown before the user types anything.
var POPULAR = ['kaiShi', 'jiaQu', 'ruZhai', 'chuXing', 'dongTu', 'liQuan', 'naCai', 'anChuang', 'xiuZao', 'huiQinYou', 'qiFu', 'saoShe']

// query: { activity, from, to, protect }
//   from, to  dates, both included
//   protect   the index of an animal, or null
function createSearch(query) {
  if (!Glossary.term(query.activity, 'en') || Glossary.group(query.activity) === 'note') throw new Error('Not an activity')
  if (!Almanac.isValidDate(query.from) || !Almanac.isValidDate(query.to)) throw new Error('Not a supported date')
  var first = Almanac.toDayNumber(query.from)
  var last = Almanac.toDayNumber(query.to)
  if (last < first) throw new Error('The range ends before it starts')
  if (last - first + 1 > MAX_DAYS) throw new Error('The range is too long')
  var protect = typeof query.protect === 'number' && query.protect >= 0 && query.protect < 12 ? query.protect : null
  return { activity: query.activity, protect: protect, first: first, next: first, last: last, results: [], done: false }
}

// Checks one day. status:
//   'best'     listed, and the day itself is 吉
//   'listed'   listed, but the day is 凶
//   'clash'    listed, but the day clashes with the protected animal
// A day under "avoid everything" is skipped, even when it lists the activity.
function checkDay(search, date) {
  var facts = Almanac.dayFacts(date, { hours: false })
  if (facts.avoidEverything || facts.good.terms.indexOf(search.activity) < 0) return null
  var clash = search.protect !== null && facts.clash.animal === search.protect
  return {
    date: { year: date.year, month: date.month, day: date.day },
    weekday: facts.date.weekday,
    lunar: facts.lunar,
    dayPillar: facts.dayPillar,
    lucky: facts.lucky,
    clash: facts.clash.animal,
    status: clash ? 'clash' : facts.lucky ? 'best' : 'listed'
  }
}

// Works for about budgetMs, then returns whether the search is finished. "now" returns milliseconds.
// It stops early when another day as slow as the slowest so far would not fit.
function step(search, budgetMs, now) {
  var start = now()
  var slowest = 0
  var before = start
  while (!search.done) {
    var found = checkDay(search, Almanac.fromDayNumber(search.next))
    if (found) search.results.push(found)
    search.next++
    search.done = search.next > search.last
    var after = now()
    slowest = Math.max(slowest, after - before)
    before = after
    // A clock that was set back must not turn a step into the whole search.
    if (after < start || after - start + slowest > budgetMs) break
  }
  return search.done
}

function run(query) {
  var search = createSearch(query)
  while (!search.done) step(search, 1000, function () { return 0 })
  return search.results
}

// Best matches first, clashes last, each in date order.
function ranked(results) {
  var order = ['best', 'listed', 'clash']
  var sorted = []
  for (var i = 0; i < order.length; i++) {
    for (var j = 0; j < results.length; j++) if (results[j].status === order[i]) sorted.push(results[j])
  }
  return sorted
}

// The note under the list: work starts again after New Year, but the almanac says avoid.
// Returns { date, next } or null. "next" is the first best match after that day, or null.
function returnToWorkNote(search, region) {
  if (Glossary.group(search.activity) !== 'business') return null
  var rest = null
  for (var year = Almanac.fromDayNumber(search.first).year; year <= Almanac.fromDayNumber(search.last).year && !rest; year++) {
    var spring = Holidays.springBreak(year, region)
    var day = spring ? Almanac.toDayNumber(spring.back) : 0
    if (spring && day >= search.first && day <= search.last) rest = spring
  }
  if (!rest) return null
  var back = Almanac.toDayNumber(rest.back)
  var facts = Almanac.dayFacts(rest.back, { hours: false })
  if (!facts.avoidEverything && facts.avoid.terms.indexOf(search.activity) < 0) return null
  var next = null
  for (var i = 0; i < search.results.length && !next; i++) {
    if (search.results[i].status === 'best' && Almanac.toDayNumber(search.results[i].date) > back) next = search.results[i]
  }
  return { date: rest.back, next: next }
}

// Activities whose name in any language contains the text. Without text, the popular ones.
function activities(text) {
  var needle = String(text || '').toLowerCase().trim()
  if (!needle) return POPULAR.slice()
  var starts = []
  var contains = []
  for (var id in Glossary.TERMS) {
    if (Glossary.TERMS[id][0] === 'note') continue
    var best = -1
    for (var i = 1; i < 5; i++) {
      var at = Glossary.TERMS[id][i].toLowerCase().indexOf(needle)
      if (at >= 0 && (best < 0 || at < best)) best = at
    }
    if (best === 0) starts.push(id)
    else if (best > 0) contains.push(id)
  }
  return starts.concat(contains)
}
