import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { engine, iso, plain, ymd } from './helpers.mjs'

const NewYear = engine('NewYear')
const Holidays = engine('Holidays')
const Festivals = engine('Festivals')
const Glossary = engine('Glossary')
const Almanac = engine('Almanac')
const count = date => plain(NewYear.countdown(ymd(date)))
const timeline = (year, region) => plain(NewYear.customs(year, region)).map(c => `${iso(c.date).slice(5)} ${c.name[0]}${c.holiday ? ' *' : ''}`)

test('39 days on 29 December 2026', () => {
  const c = count('2026-12-29')
  assert.equal(c.phase, 'before')
  assert.equal(c.days, 39)
  assert.equal(iso(c.date), '2027-02-06')
  assert.equal(c.animal, 7)
  assert.equal(Glossary.pillarName(c.pillar), '丁未')
})

test('New Year\'s Eve, New Year\'s Day, the season, and the next year', () => {
  assert.deepEqual([count('2027-02-05').phase, count('2027-02-05').days], ['before', 1])
  assert.deepEqual([count('2027-02-06').phase, count('2027-02-06').days, count('2027-02-06').dayOfYear], ['newYear', 0, 1])
  assert.deepEqual([count('2027-02-20').phase, count('2027-02-20').dayOfYear], ['season', 15])
  const next = count('2027-02-21')
  assert.deepEqual([next.phase, iso(next.date), next.days, next.animal], ['before', '2028-01-26', 339, 8])
})

test('New Year\'s Day equals the Observatory table, 1902 to 2100', () => {
  const table = JSON.parse(readFileSync(new URL('./fixtures/hko-1901-2100.json', import.meta.url)))
  const official = table.months.filter(row => row.endsWith(' 1')).map(row => row.slice(0, 10))
  assert.equal(official.length, 200)
  for (const date of official) assert.equal(iso(NewYear.newYearDate(+date.slice(0, 4))), date)
})

test('the Taiwan timeline of the visual target', () => {
  assert.deepEqual(timeline(2027, 'TW'), ['01-23 尾牙', '01-31 送神', '02-04 立春 *', '02-05 除夕 *', '02-06 春節 *', '02-07 初二 *',
    '02-09 接神 *', '02-10 初五 *', '02-14 天公生', '02-20 元宵節'])
  assert.deepEqual(plain(NewYear.customs(2027, 'TW')[2].time), { hour: 9, minute: 46 })
})

test('Hong Kong and mainland timelines', () => {
  assert.deepEqual(timeline(2027, 'HK'), ['01-31 謝灶', '02-04 年廿八', '02-04 立春', '02-05 除夕', '02-06 春節 *', '02-07 開年 *', '02-08 赤口 *', '02-12 人日', '02-20 元宵節'])
  assert.deepEqual(timeline(2027, 'CN'), ['01-15 臘八節', '01-30 小年', '02-04 立春', '02-05 除夕 *', '02-06 春節 *', '02-07 初二 *', '02-10 初五 *', '02-12 人日 *', '02-20 元宵節'])
  assert.deepEqual(timeline(2027, 'nowhere'), timeline(2027, 'TW'))
})

test('New Year\'s Eve is the day before New Year in every year', () => {
  for (let year = 1902; year <= 2100; year++) {
    const list = NewYear.customs(year, 'TW')
    const eve = list.find(c => c.id === 'yearEve')
    assert.equal(iso(Almanac.addDays(eve.date, 1)), iso(NewYear.newYearDate(year)))
    assert.equal(list.length, 10)
  }
})

test('a year without holiday data shows no holiday', () => {
  assert.equal(Holidays.springBreak(2028, 'TW'), null)
  assert.ok(NewYear.customs(2028, 'TW').every(c => !c.holiday))
})

test('return to work', () => {
  const back = region => { const b = Holidays.springBreak(2027, region); return [iso(b.from), iso(b.to), iso(b.back), b.verified] }
  assert.deepEqual(back('TW'), ['2027-02-04', '2027-02-10', '2027-02-11', true])
  assert.deepEqual(back('HK'), ['2027-02-06', '2027-02-09', '2027-02-10', true])
  // The mainland works on Sunday 14 February to make up for the break.
  assert.deepEqual(back('CN'), ['2027-02-05', '2027-02-13', '2027-02-14', false])
})

test('Taiwan 2027: weekends and holidays make 121 days off, with no make-up days', () => {
  const off = []
  let weekends = 0
  for (let d = ymd('2027-01-01'); d.year === 2027; d = Almanac.addDays(d, 1)) {
    const type = Holidays.dayType(d, 'TW')
    assert.notEqual(type, 'work')
    if (type === 'off') off.push(iso(d).slice(5))
    if (type !== 'off' && Almanac.weekday(d) % 6 === 0) weekends++
  }
  assert.deepEqual(off, ['01-01', '02-04', '02-05', '02-06', '02-07', '02-08', '02-09', '02-10', '02-28', '03-01', '04-04', '04-05', '04-06', '04-30',
    '05-01', '06-09', '09-15', '09-28', '10-10', '10-11', '10-25', '12-24', '12-25', '12-31'])
  assert.equal(off.length + weekends, 121)
})

test('only Taiwan 2027 and Hong Kong are marked as checked', () => {
  assert.deepEqual([2026, 2027, 2028].map(y => Holidays.yearStatus(y, 'TW')), ['', 'verified', ''])
  assert.deepEqual([2025, 2026, 2027, 2028].map(y => Holidays.yearStatus(y, 'HK')), ['', 'verified', 'verified', ''])
  assert.deepEqual([2026, 2027, 2040].map(y => Holidays.yearStatus(y, 'CN')), ['unverified', 'unverified', ''])
})

test('the temple count names the Dragon for 2027 only', () => {
  assert.deepEqual(plain(NewYear.templeCount(2027)), { use: 4, instead: 0 })
  assert.ok(NewYear.taiSui(7).some(e => e.animal === 0) && !NewYear.taiSui(7).some(e => e.animal === 4))
  for (let year = 1901; year <= 2100; year++) if (year !== 2027) assert.equal(NewYear.templeCount(year), null)
})

test('the kept mainland holidays equal the library, day by day', () => {
  const { HolidayUtil } = engine('Lunar')
  for (let year = 1995; year <= 2035; year++) assert.equal(HolidayUtil.getHolidays(String(year)).length > 0, year >= Holidays.CN_FIRST && year <= Holidays.CN_LAST, String(year))
  let found = 0
  for (let d = ymd('2020-01-01'); d.year < 2029; d = Almanac.addDays(d, 1)) {
    const h = HolidayUtil.getHoliday(iso(d))
    assert.equal(Holidays.dayType(d, 'CN'), h ? (h.isWork() ? 'work' : 'off') : '', iso(d))
    found += h ? 1 : 0
  }
  assert.ok(found > 250)
})

test('the breaks agree with the single days', () => {
  for (const region of ['TW', 'HK', 'CN']) {
    const rest = Holidays.springBreak(2027, region)
    for (let d = rest.from; iso(d) <= iso(rest.to); d = Almanac.addDays(d, 1)) {
      assert.ok(Holidays.dayType(d, region) === 'off' || Almanac.weekday(d) === 0, `${region} ${iso(d)}`)
    }
  }
  assert.equal(Holidays.dayType(ymd('2027-02-14'), 'CN'), 'work')
  assert.equal(Holidays.dayType(ymd('2027-02-11'), 'TW'), '')
})

test('太歲 2027: Goat, Ox, Rat, Dog', () => {
  assert.deepEqual(plain(NewYear.taiSui(7)), [
    { animal: 7, relations: ['year'] }, { animal: 1, relations: ['clash', 'punish'] },
    { animal: 0, relations: ['harm'] }, { animal: 10, relations: ['punish', 'break'] }
  ])
  const names = branch => NewYear.taiSui(branch).map(e => Glossary.ANIMALS[e.animal][2]).sort().join(' ')
  assert.equal(names(4), 'Dog Dragon Ox Rabbit')
  assert.equal(names(5), 'Monkey Pig Snake Tiger')
  assert.equal(names(6), 'Horse Ox Rabbit Rat')
})

test('太歲 relations are symmetric', () => {
  for (let b = 0; b < 12; b++) {
    assert.equal(NewYear.HARM[NewYear.HARM[b]], b)
    assert.equal(NewYear.BREAK[NewYear.BREAK[b]], b)
    for (const p of NewYear.PUNISH[b]) assert.ok(p === b || NewYear.PUNISH[p].includes(b))
  }
})

test('festival data is complete', () => {
  for (const f of [...plain(Festivals.FESTIVALS), ...plain(Festivals.CUSTOMS)]) {
    assert.equal(f.name.length, 2, f.id)
    assert.equal(f.text.length, 4, f.id)
    assert.ok([...f.name, ...f.text].every(t => t && t === t.trim()), f.id)
  }
})

test('festivals of a day, and none in a leap month', () => {
  const on = (date, region) => plain(Festivals.festivalsOf(Almanac.dayFacts(ymd(date), { hours: false }), region)).map(f => f.id)
  assert.deepEqual(on('2027-02-05', 'TW'), ['yearEve'])
  assert.deepEqual(on('2027-02-14', 'TW'), ['jadeEmperor'])
  assert.deepEqual(on('2027-02-14', 'CN'), [])
  assert.deepEqual(on('2027-09-15', 'TW'), ['midAutumn'])
  assert.deepEqual(on('2028-05-28', 'TW'), ['dragonBoat'])
  assert.deepEqual(on('2028-06-27', 'TW'), [])
})

test('every lunar month starts on the Observatory\'s date, from lunar to Gregorian', () => {
  const table = JSON.parse(readFileSync(new URL('./fixtures/hko-1901-2100.json', import.meta.url)))
  let year = 1901
  let checked = 0
  for (const row of table.months.slice(table.months.findIndex(r => r.endsWith(' 1')))) {
    const [date, month] = row.split(' ')
    if (month === '1') year = +date.slice(0, 4)
    assert.equal(iso(NewYear.lunarDate(year, +month, 1)), date, `${year}/${month}`)
    checked++
  }
  assert.ok(checked > 2460, String(checked))
})

test('重陽 2057 is on 6 October', () => {
  assert.equal(iso(NewYear.lunarDate(2057, 9, 9)), '2057-10-06')
  assert.equal(iso(NewYear.lunarDate(2057, 9, 0)), '2057-10-27')
  const names = date => Festivals.festivalsOf(Almanac.dayFacts(ymd(date), { hours: false }), 'TW').map(f => f.id)
  assert.deepEqual(plain(names('2057-10-06')), ['doubleNinth'])
  assert.deepEqual(plain(names('2057-10-07')), [])
})
