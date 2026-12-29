// The Hong Kong Observatory tables for 1901 to 2100, every date.
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { Worker } from 'node:worker_threads'
import { engine } from './helpers.mjs'

const Almanac = engine('Almanac')
const table = JSON.parse(readFileSync(new URL('./fixtures/hko-1901-2100.json', import.meta.url)))
const parts = await Promise.all([[1901, 1967], [1968, 2034], [2035, 2100]].map(async ([from, to]) => {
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
