// The Hong Kong Observatory tables for 1901 to 2100, every date.
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { Worker } from 'node:worker_threads'
import { engine, iso, ymd } from './helpers.mjs'

const Almanac = engine('Almanac')
const table = JSON.parse(readFileSync(new URL('./fixtures/hko-1901-2100.json', import.meta.url)))
const parts = await Promise.all([[1901, 1950], [1951, 2000], [2001, 2050], [2051, 2100]].map(async ([from, to]) => {
  const worker = new Worker(new URL('./observatory-scan.mjs', import.meta.url), { workerData: { from, to, table } })
  return (await once(worker, 'message'))[0]
}))

test('every date in the tables is checked', () => {
  assert.equal(table.rows, 73049)
  assert.equal(parts.reduce((sum, part) => sum + part.checked, 0), 73049)
})

test('every lunar date matches', () => {
  const diffs = parts.flatMap(part => part.lunar)
  assert.equal(diffs.length, 0, `${diffs.length} dates differ\n${diffs.join('\n')}`)
})

test('every solar term falls on the same date', () => {
  const diffs = parts.flatMap(part => part.solarTerms)
  assert.equal(diffs.length, 0, `${diffs.length} rows differ\n${diffs.join('\n')}`)
})

test('the corrections change only the days they are about', t => {
  const changed = parts.flatMap(part => part.corrected)
  t.diagnostic('corrected days: ' + changed.map(c => `${c.date} (${c.fields.join(', ')})`).join('; '))
  const days = (from, count) => Array.from({ length: count }, (_, i) => iso(Almanac.addDays(ymd(from), i)))
  assert.deepEqual(changed.map(c => c.date), [
    ...days('1912-11-22', 2), ...days('1913-09-23', 2), ...days('1917-12-07', 2), ...days('1927-09-08', 2),
    ...days('1928-06-21', 2), ...days('1979-01-20', 2), ...days('2057-08-30', 59)
  ])
  for (const { date, fields } of changed) {
    // Month 8 of 2057 is one day shorter: its 29 days keep everything but the length of the month.
    if (date >= '2057-08-30' && date < '2057-09-28') assert.deepEqual(fields, ['lunar.monthDays'], date)
    else if (date === '2057-09-28') assert.deepEqual(fields, ['lunar.month', 'lunar.day'], date)
    else if (date > '2057') assert.deepEqual(fields, ['lunar.day', 'lunar.monthDays'], date)
    else if (date === '1917-12-07' || date === '1927-09-08') assert.ok(fields.includes('monthPillar') && fields.includes('officer') && fields.includes('spirit'), date)
    else assert.deepEqual(fields, ['solarTerm'], date)
  }
})

test('every year has the same stem, branch and animal', () => {
  const stems = '甲乙丙丁戊己庚辛壬癸'
  const branches = '子丑寅卯辰巳午未申酉戌亥'
  const animals = '鼠牛虎兔龍蛇馬羊猴雞狗豬'
  table.years.forEach((name, i) => {
    const { yearPillar: y, animal } = Almanac.dayFacts({ year: 1901 + i, month: 7, day: 1 }, { hours: false })
    // The Observatory writes the dog as 犬 in some years and 狗 in others.
    assert.equal(stems[y.stem] + branches[y.branch] + animals[animal], name.replace('犬', '狗'))
  })
})
