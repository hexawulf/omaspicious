import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { engine, iso, plain, ymd } from './helpers.mjs'

const Almanac = engine('Almanac')
const Lunar = engine('Lunar')
const Terms = engine('Terms')
const facts = (date, options) => Almanac.dayFacts({ ...ymd(date.slice(0, 10)), ...(date[10] ? { hour: +date.slice(11, 13), minute: +date.slice(14, 16) } : {}) }, options)
const range = function* (from, days) { for (let i = 0; i < days; i++) yield Almanac.addDays(ymd(from), i) }
const STEMS = '甲乙丙丁戊己庚辛壬癸'
const BRANCHES = '子丑寅卯辰巳午未申酉戌亥'
const pillar = p => STEMS[p.stem] + BRANCHES[p.branch]

test('the vendored engine is the unmodified upstream file', () => {
  const code = readFileSync(new URL('../engine/Lunar.js', import.meta.url), 'utf8')
  const body = code.slice(code.indexOf('// >>> upstream\n') + 16, code.indexOf('\n// <<< upstream'))
  const recorded = code.match(/markers: ([0-9a-f]{64})/)[1]
  assert.equal(createHash('sha256').update(body).digest('hex'), recorded)
  assert.match(body, /lunar-javascript v1\.8\.2/)
})

test('6 February 2027 as in the visual target', () => {
  const f = facts('2027-02-06 07:42')
  assert.deepEqual(plain(f.lunar), { year: 2027, month: 1, leap: false, day: 1, monthDays: 30 })
  assert.deepEqual([pillar(f.yearPillar), pillar(f.monthPillar), pillar(f.dayPillar)], ['丁未', '壬寅', '丙辰'])
  assert.equal(f.animal, 7)
  assert.equal(f.officer, 2)
  assert.equal(f.date.weekday, 6)
  assert.equal(f.hours.map(h => +h.lucky).join(''), '001011001101')
  assert.equal(f.currentHour, 4)
  assert.equal(f.hours[4].spirit, 0)
  assert.deepEqual(plain(f.clash), { animal: 10, direction: 'S' })
  assert.deepEqual(plain(f.directions), { joy: 'SW', wealth: 'SW', fortune: 'NW' })
  assert.equal(f.good.terms.length, 17)
  assert.deepEqual(plain(f.avoid.terms), ['ruZhai', 'zuoZhao', 'zhiBing', 'anZang', 'yiXi'])
})

test('trap: 无 under 忌 means nothing is listed', () => {
  const f = facts('2027-02-05')
  assert.equal(f.avoid.none, true)
  assert.deepEqual(plain(f.avoid.terms), [])
  assert.equal(f.avoidEverything, false)
})

test('trap: 馀事勿取 is a note, not an activity', () => {
  const f = facts('2027-02-03')
  assert.deepEqual(plain(f.good), { terms: ['jiSi', 'jieChu', 'jiaoNiuMa', 'huiQinYou'], none: false, nothingElse: true })
})

test('trap: 诸事不宜 means avoid everything, on either side', () => {
  assert.equal(facts('2027-02-04').avoidEverything, true)
  assert.deepEqual(plain(facts('2027-02-04').avoid.terms), [])
  // Not in the runbook: the engine also puts it under 宜, alone or after other terms.
  assert.equal(facts('2028-05-02').avoidEverything, true)
  assert.equal(facts('2026-03-07').avoidEverything, true)
  assert.equal(facts('2027-02-06').avoidEverything, false)
})

test('no marker ever appears as an activity, 2026 to 2035', () => {
  for (const date of range('2026-01-01', 3652)) {
    const f = Almanac.dayFacts(date, { hours: false })
    for (const id of [...f.good.terms, ...f.avoid.terms]) assert.ok(!['none', 'yuShi', 'zhuShi'].includes(id), iso(date))
  }
})

test('trap: 13 periods become 12, with the late 子 hour before midnight', () => {
  const day = facts('2027-02-06 12:00')
  const night = facts('2027-02-06 23:10')
  assert.equal(day.hours.length, 12)
  assert.equal(night.hours.length, 12)
  assert.equal(day.hours[0].late, false)
  assert.equal(night.hours[0].late, true)
  assert.equal(pillar(day.hours[0]), '戊子')
  assert.equal(pillar(night.hours[0]), '庚子')
  assert.equal(night.currentHour, 0)
  assert.equal(facts('2027-02-06 00:59').currentHour, 0)
  assert.equal(facts('2027-02-06 01:00').currentHour, 1)
  assert.equal(facts('2027-02-06').currentHour, null)
})

test('the hours equal the engine\'s own getTimes(), all 60 days of the cycle', () => {
  for (const date of range('2027-01-01', 60)) {
    const times = Lunar.Solar.fromYmd(date.year, date.month, date.day).getLunar().getTimes()
    const early = Almanac.dayFacts(date).hours
    const late = Almanac.dayFacts({ ...date, hour: 23, minute: 0 }).hours[0]
    ;[...early, late].forEach((h, i) => {
      const t = times[i]
      assert.equal(pillar(h), t.getGanZhi())
      assert.equal(h.lucky, t.getTianShenLuck() === '吉')
      assert.equal(Almanac.SPIRITS[h.spirit], t.getTianShen())
      assert.deepEqual(plain(h.good), plain(Almanac.readDay(t.getYi(), t.getJi()).good))
      assert.deepEqual(plain(h.avoid), plain(Almanac.readDay(t.getYi(), t.getJi()).avoid))
    })
  }
})

test('trap: the day changes at midnight, or at 23:00 when asked', () => {
  for (const date of range('2027-01-20', 70)) {
    for (const hour of [0, 12, 22, 23]) {
      const lunar = Lunar.Solar.fromYmdHms(date.year, date.month, date.day, hour, 0, 0).getLunar()
      const at = { ...date, hour, minute: 0 }
      assert.equal(pillar(Almanac.dayFacts(at, { hours: false }).dayPillar), lunar.getDayInGanZhiExact2())
      assert.equal(pillar(Almanac.dayFacts(at, { hours: false, dayStart: 'zi' }).dayPillar), lunar.getDayInGanZhiExact())
    }
  }
  const eve = facts('2027-02-05 23:00', { dayStart: 'zi' })
  assert.deepEqual([eve.lunar.month, eve.lunar.day], [1, 1])
  assert.deepEqual(plain(eve.almanacDate), ymd('2027-02-06'))
  assert.deepEqual(plain(eve.date), { ...ymd('2027-02-05'), weekday: 5 })
  assert.equal(eve.hours[0].late, false)
  assert.equal(facts('2027-02-05 23:00').lunar.day, 29)
})

test('trap: New Year\'s Eve is 廿九, there is no 三十', () => {
  const eve = facts('2027-02-05')
  assert.deepEqual([eve.lunar.month, eve.lunar.day, eve.lunar.monthDays], [12, 29, 29])
})

test('the zodiac year changes at Lunar New Year, or at 立春 when asked', () => {
  const animal = (date, yearStart) => facts(date, { yearStart }).animal
  assert.equal(animal('2027-02-05'), 6)
  assert.equal(animal('2027-02-06'), 7)
  assert.equal(animal('2027-02-03', 'lichun'), 6)
  assert.equal(animal('2027-02-04', 'lichun'), 7)
  assert.equal(animal('2027-02-04 09:45', 'lichun'), 6)
  assert.equal(animal('2027-02-04 09:46', 'lichun'), 7)
  assert.equal(pillar(facts('2027-02-04', { yearStart: 'lichun' }).yearPillar), '丁未')
  // 2025: 立春 on 3 February, after New Year on 29 January.
  assert.equal(animal('2025-02-01'), 5)
  assert.equal(animal('2025-02-01', 'lichun'), 4)
})

test('立春 2027 is on 4 February at 09:46', () => {
  assert.deepEqual(plain(facts('2027-02-04').solarTerm), { index: 3, hour: 9, minute: 46 })
  assert.equal(facts('2027-02-05').solarTerm, null)
})

test('leap months in 2028 and 2033', () => {
  const starts = year => {
    const found = []
    for (const date of range(`${year}-01-01`, 420)) {
      const { lunar } = Almanac.dayFacts(date, { hours: false })
      if (lunar.leap && lunar.day === 1) found.push([iso(date), lunar.month, lunar.monthDays])
    }
    return found
  }
  assert.deepEqual(starts(2028), [['2028-06-23', 5, 29]])
  assert.deepEqual(starts(2033), [['2033-12-22', 11, 29]])
})

test('every field is a known value on every day of 2026 to 2028', () => {
  const inRange = (v, n) => assert.ok(Number.isInteger(v) && v >= 0 && v < n, String(v))
  const codes = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW']
  for (const date of range('2026-01-01', 1096)) {
    const f = Almanac.dayFacts(date, { hours: false })
    const lunar = Lunar.Solar.fromYmd(date.year, date.month, date.day).getLunar()
    inRange(f.officer, 12); inRange(f.spirit, 12); inRange(f.mansion, 28); inRange(f.animal, 12)
    for (const d of [f.clash.direction, f.directions.joy, f.directions.wealth, f.directions.fortune]) assert.ok(codes.includes(d))
    if (f.solarTerm) inRange(f.solarTerm.index, 24)
    assert.equal(pillar(f.monthPillar), lunar.getMonthInGanZhi())
    assert.equal(f.lucky, lunar.getDayTianShenLuck() === '吉')
    assert.equal(Almanac.OFFICERS[f.officer], lunar.getZhiXing())
    assert.equal(Almanac.SPIRITS[f.spirit], lunar.getDayTianShen())
    assert.deepEqual([f.lunar.year, f.lunar.month * (f.lunar.leap ? -1 : 1), f.lunar.day], [lunar.getYear(), lunar.getMonth(), lunar.getDay()])
    const words = Almanac.readDay(lunar.getDayYi(), lunar.getDayJi())
    assert.deepEqual(plain([f.good, f.avoid]), plain([words.good, words.avoid]))
    assert.deepEqual(plain(Almanac.daySpirits(f)), plain({ lucky: lunar.getDayJiShen(), unlucky: lunar.getDayXiongSha() }))
    assert.equal(f.date.weekday, lunar.getWeek())
    assert.equal(BRANCHES[f.clash.animal], lunar.getDayChong())
    assert.ok(f.lunar.day <= f.lunar.monthDays)
  }
})

test('date arithmetic agrees with the calendar', () => {
  for (let t = Date.UTC(1899, 11, 1), n = Almanac.toDayNumber(ymd('1899-12-01')); t < Date.UTC(2102, 0, 1); t += 86400000, n++) {
    const d = new Date(t)
    const got = Almanac.fromDayNumber(n)
    if (iso(got) !== d.toISOString().slice(0, 10) || Almanac.toDayNumber(got) !== n || Almanac.weekday(got) !== d.getUTCDay()) assert.fail(iso(got))
  }
})

test('invalid dates are refused', () => {
  const bad = [null, {}, { year: 2027, month: 2, day: 29 }, { year: 2027, month: 0, day: 1 }, { year: 2027, month: 13, day: 1 },
    { year: 1899, month: 12, day: 31 }, { year: 2102, month: 1, day: 1 }, { year: '2027', month: 1, day: 1 }, { year: 2027, month: 1.5, day: 1 },
    { year: NaN, month: 1, day: 1 }, { year: 2027, month: 1, day: 1, hour: 24, minute: 0 }, { year: 2027, month: 1, day: 1, hour: 1, minute: 60 }]
  for (const date of bad) assert.throws(() => Almanac.dayFacts(date))
  assert.equal(Almanac.isValidDate(ymd('2028-02-29')), true)
  assert.doesNotThrow(() => Almanac.dayFacts(ymd('1900-01-01')))
  assert.doesNotThrow(() => Almanac.dayFacts(ymd('2101-12-31')))
})

test('the time zone of the computer changes nothing', () => {
  const before = process.env.TZ
  const results = ['Asia/Taipei', 'Europe/Berlin', 'America/Los_Angeles', 'Pacific/Kiritimati', 'Pacific/Apia'].map(zone => {
    process.env.TZ = zone
    return JSON.stringify([...range('2027-01-30', 60)].map(d => Almanac.dayFacts({ ...d, hour: 23, minute: 30 }, { dayStart: 'zi', yearStart: 'lichun' })))
  })
  if (before === undefined) delete process.env.TZ
  else process.env.TZ = before
  assert.equal(new Set(results).size, 1)
})

test('term ids are unique and complete', () => {
  const ids = Object.values(plain(Terms.IDS))
  assert.equal(ids.length, 142)
  assert.equal(new Set(ids).size, 142)
})

test('corrected 節 start the almanac month: 大雪 1917 and 白露 1927', () => {
  for (const [date, name, term] of [['1917-12-07', '壬子', 23], ['1927-09-08', '己酉', 17]]) {
    const f = facts(date)
    const next = facts(iso(Almanac.addDays(ymd(date), 1)))
    assert.equal(pillar(facts(iso(Almanac.addDays(ymd(date), -1))).monthPillar), name === '壬子' ? '辛亥' : '戊申')
    assert.equal(pillar(f.monthPillar), name)
    assert.equal(pillar(next.monthPillar), name)
    assert.deepEqual(plain(f.solarTerm), { index: term, hour: null, minute: null })
    assert.equal(next.solarTerm, null)
    // The engine's own rule tables, asked directly for this month and day.
    const util = Lunar.LunarUtil
    const words = Almanac.readDay(util.getDayYi(name, pillar(f.dayPillar)), util.getDayJi(name, pillar(f.dayPillar)))
    assert.deepEqual(plain([f.good, f.avoid, f.avoidEverything]), plain([words.good, words.avoid, words.avoidEverything]))
    assert.equal(f.officer, (f.dayPillar.branch - BRANCHES.indexOf(name[1]) + 12) % 12)
    const spirit = util.TIAN_SHEN[(f.dayPillar.branch + util.ZHI_TIAN_SHEN_OFFSET[name[1]]) % 12 + 1]
    assert.equal(Almanac.SPIRITS[f.spirit], spirit)
    assert.equal(f.lucky, util.TIAN_SHEN_TYPE_LUCK[util.TIAN_SHEN_TYPE[spirit]] === '吉')
    const branch = BRANCHES.indexOf(name[1])
    assert.deepEqual(plain(Almanac.daySpirits(f)), plain({ lucky: util.getDayJiShen(branch, pillar(f.dayPillar)), unlucky: util.getDayXiongSha(branch, pillar(f.dayPillar)) }))
    // And they are not those of the month before.
    assert.notDeepEqual(plain(Almanac.daySpirits(f)), plain({ lucky: util.getDayJiShen((branch + 11) % 12, pillar(f.dayPillar)), unlucky: util.getDayXiongSha((branch + 11) % 12, pillar(f.dayPillar)) }))
  }
})

test('corrected 中氣 move the term, not the month pillar, and show no clock time', () => {
  for (const [right, wrong, term] of [['1912-11-23', '1912-11-22', 22], ['1913-09-24', '1913-09-23', 18], ['1928-06-21', '1928-06-22', 12], ['1979-01-21', '1979-01-20', 2]]) {
    assert.deepEqual(plain(facts(right).solarTerm), { index: term, hour: null, minute: null })
    assert.equal(facts(wrong).solarTerm, null)
    assert.equal(pillar(facts(right).monthPillar), pillar(facts(wrong).monthPillar))
  }
})

test('2057: month 8 has 29 days and month 9 has 30', () => {
  const lunar = date => { const l = facts(date).lunar; return [l.month, l.day, l.monthDays] }
  assert.deepEqual(lunar('2057-08-30'), [8, 1, 29])
  assert.deepEqual(lunar('2057-09-27'), [8, 29, 29])
  assert.deepEqual(lunar('2057-09-28'), [9, 1, 30])
  assert.deepEqual(lunar('2057-10-06'), [9, 9, 30])
  assert.deepEqual(lunar('2057-10-27'), [9, 30, 30])
  assert.deepEqual(lunar('2057-10-28').slice(0, 2), [10, 1])
  const months = Almanac.lunarMonths(2057)
  assert.deepEqual(plain(Almanac.fromDayNumber(months[9].first)), ymd('2057-09-28'))
  assert.equal(months[8].first + months[8].days, months[9].first)
  assert.equal(months[9].first + months[9].days, months[10].first)
})

test('every correction has the engine time that caused it', () => {
  for (const [year, fix] of Object.entries(Almanac.TERM_FIXES)) {
    const table = Lunar.Solar.fromYmd(+year, fix.engine.month, fix.engine.day).getLunar().getJieQiTable()
    const at = table[Almanac.SOLAR_TERMS[fix.index]]
    assert.equal(at.toYmdHms(), `${year}-${String(fix.engine.month).padStart(2, '0')}-${String(fix.engine.day).padStart(2, '0')} ${fix.engineTime}`)
  }
})
