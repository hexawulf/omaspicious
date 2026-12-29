import assert from 'node:assert/strict'
import test from 'node:test'
import { engine, iso, plain, ymd } from './helpers.mjs'

const Finder = engine('Finder')
const Glossary = engine('Glossary')
const Almanac = engine('Almanac')
const fixture = { activity: 'kaiShi', from: ymd('2027-02-06'), to: ymd('2027-03-06'), protect: 3 }
const show = r => `${iso(r.date)} ${Glossary.pillarName(r.dayPillar)} ${r.lucky ? '吉' : '凶'} ${Glossary.ANIMALS[r.clash][2]} ${r.status}`

// The runbook lists the first five days. The engine also lists 開市 on 4 March, inside the same range.
test('open for business, 6 February to 6 March 2027, protecting the Rabbit', () => {
  assert.deepEqual(plain(Finder.run(fixture)).map(show), [
    '2027-02-08 戊午 凶 Rat listed',
    '2027-02-14 甲子 吉 Horse best',
    '2027-02-23 癸酉 凶 Rabbit clash',
    '2027-02-26 丙子 吉 Horse best',
    '2027-03-01 己卯 凶 Rooster listed',
    '2027-03-04 壬午 凶 Rat listed'
  ])
})

test('ranking puts the best first and clashes last', () => {
  assert.deepEqual(plain(Finder.ranked(Finder.run(fixture))).map(r => iso(r.date).slice(5)), ['02-14', '02-26', '02-08', '03-01', '03-04', '02-23'])
})

test('without a protected animal nothing clashes', () => {
  for (const protect of [null, undefined, -1, 12, 'x']) {
    assert.ok(plain(Finder.run({ ...fixture, protect })).every(r => r.status !== 'clash'), String(protect))
  }
})

test('the note about returning to work', () => {
  const finish = q => { const s = Finder.createSearch(q); while (!Finder.step(s, 50, Date.now)); return s }
  const note = Finder.returnToWorkNote(finish(fixture), 'TW')
  assert.equal(iso(note.date), '2027-02-11')
  assert.equal(iso(note.next.date), '2027-02-14')
  assert.equal(Finder.returnToWorkNote(finish({ ...fixture, activity: 'jiaQu' }), 'TW'), null)
  assert.equal(Finder.returnToWorkNote(finish({ ...fixture, from: ymd('2027-02-12') }), 'TW'), null)
  assert.equal(Finder.returnToWorkNote(finish({ ...fixture, to: ymd('2027-02-10') }), 'TW'), null)
  const long = finish({ ...fixture, from: ymd('2026-06-01'), to: ymd('2028-05-01') })
  assert.equal(iso(Finder.returnToWorkNote(long, 'TW').date), '2027-02-11')
})

test('days to avoid everything are skipped, even when they list the activity', () => {
  const day = Almanac.dayFacts(ymd('2027-02-04'), { hours: false })
  assert.ok(day.avoidEverything && plain(day.good.terms).includes('jiaoYi'))
  const dates = plain(Finder.run({ activity: 'jiaoYi', from: ymd('2027-02-04'), to: ymd('2027-02-05') })).map(r => iso(r.date))
  assert.deepEqual(dates, ['2027-02-05'])
})

test('a stepped search equals one long search and keeps to its budget', () => {
  const query = { activity: 'jiaQu', from: ymd('2027-01-01'), to: ymd('2027-12-31'), protect: 0 }
  const search = Finder.createSearch(query)
  let clock = 0
  let steps = 0
  let longest = 0
  // Every look at this clock costs 2.5 ms, about one day in Qt on a small computer.
  const now = () => (clock += 2.5)
  while (!search.done) {
    const before = clock
    Finder.step(search, 10, now)
    longest = Math.max(longest, clock - before)
    steps++
  }
  assert.deepEqual(plain(search.results), plain(Finder.run(query)))
  assert.ok(longest <= 12.5, `${longest} ms`)
  assert.ok(steps > 50)
  assert.equal(Finder.step(search, 10, now), true)
})

test('a clock that is set back ends the step', () => {
  const search = Finder.createSearch({ activity: 'jiaQu', from: ymd('2027-01-01'), to: ymd('2027-12-31') })
  let clock = 1e6
  Finder.step(search, 10, () => (clock -= 5))
  assert.equal(search.done, false)
  assert.equal(search.next, search.first + 1)
})

test('bad queries are refused', () => {
  const bad = [{ activity: 'nope' }, { activity: 'zhuShi' }, { activity: undefined }, { to: ymd('2027-02-05') }, { from: null }, { to: ymd('2030-01-01') }]
  for (const change of bad) assert.throws(() => Finder.createSearch({ ...fixture, ...change }), JSON.stringify(change))
  assert.equal(Finder.run({ ...fixture, to: fixture.from }).length, 0)
})

test('activity search works in every language', () => {
  const find = text => plain(Finder.activities(text))
  assert.equal(find('')[0], 'kaiShi')
  assert.equal(find('開市')[0], 'kaiShi')
  assert.equal(find('开市')[0], 'kaiShi')
  assert.ok(find('OPEN FOR').includes('kaiShi'))
  assert.ok(find('heirat').includes('jiaQu'))
  assert.deepEqual(find('<img src=x>'), [])
  assert.ok(!find('nothing').includes('none'))
  assert.ok(plain(Finder.POPULAR).every(id => Glossary.term(id, 'en')))
})

test('the finder uses the corrected lunar dates and month pillars', () => {
  const activities = Object.keys(plain(Glossary.TERMS)).filter(id => Glossary.group(id) !== 'note')
  const search = (from, to) => activities.flatMap(activity => plain(Finder.run({ activity, from: ymd(from), to: ymd(to) })).map(r => ({ ...r, activity })))
  // The corrected ninth month of 2057, 28 September to 27 October.
  const first = Almanac.toDayNumber(ymd('2057-09-28'))
  const days = new Set()
  for (const { date, lunar } of search('2057-09-28', '2057-10-27')) {
    assert.deepEqual(lunar, { year: 2057, month: 9, leap: false, day: Almanac.toDayNumber(date) - first + 1, monthDays: 30 })
    days.add(lunar.day)
  }
  assert.ok(days.size > 15, String(days.size))
  // The two days whose month pillar is corrected: exactly their own 宜 list, or nothing on an "avoid everything" day.
  for (const date of ['1917-12-07', '1927-09-08']) {
    const facts = plain(Almanac.dayFacts(ymd(date), { hours: false }))
    const hits = search(date, date)
    assert.deepEqual(hits.map(r => r.activity).sort(), facts.avoidEverything ? [] : facts.good.terms.toSorted())
    for (const hit of hits) assert.equal(hit.lucky, facts.lucky)
  }
})
