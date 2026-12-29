// Worker: compares the engine with the Observatory for some years, see observatory.test.mjs.
import { parentPort, workerData } from 'node:worker_threads'
import { fileURLToPath } from 'node:url'
import { createLoader } from '../tools/qml-js.mjs'
import { engine, iso } from './helpers.mjs'

const Almanac = engine('Almanac')
// The same wrapper without its correction tables, to see exactly which days they change.
const raw = createLoader()(fileURLToPath(new URL('../engine/Almanac.js', import.meta.url)))
for (const fixes of [raw.TERM_FIXES, raw.MONTH_FIXES]) for (const year of Object.keys(fixes)) delete fixes[year]
const { from, to, table } = workerData
const starts = new Map(table.months.map(row => row.split(' ')).map(([date, month]) => [date, +month]))
const terms = new Map(table.terms.map(row => row.split(' ')).map(([date, term]) => [date, +term]))
const lunar = []
const solarTerms = []
const corrected = []
let checked = 0
let month = null
let day = table.firstDay - 1
for (let date = { year: 1901, month: 1, day: 1 }; date.year <= to; date = Almanac.addDays(date, 1)) {
  const key = iso(date)
  day++
  if (starts.has(key)) { month = starts.get(key); day = 1 }
  if (date.year < from) continue
  const facts = Almanac.dayFacts(date, { hours: false })
  const ours = (facts.lunar.leap ? -1 : 1) * facts.lunar.month
  // The first 19 rows of 1901 give a day but no month.
  if (facts.lunar.day !== day || (month !== null && ours !== month)) lunar.push(`${key}: Observatory ${month}/${day}, engine ${ours}/${facts.lunar.day}`)
  const term = facts.solarTerm ? facts.solarTerm.index : undefined
  if (term !== terms.get(key)) solarTerms.push(`${key}: Observatory ${terms.get(key) ?? '-'}, engine ${term ?? '-'}`)
  const before = raw.dayFacts(date, { hours: false })
  if (JSON.stringify(before) !== JSON.stringify(facts)) {
    const fields = Object.keys(facts).flatMap(k => k === 'lunar' ? Object.keys(facts.lunar).map(l => ['lunar.' + l, before.lunar[l], facts.lunar[l]]) : [[k, before[k], facts[k]]])
    corrected.push({ date: key, fields: fields.filter(([, a, b]) => JSON.stringify(a) !== JSON.stringify(b)).map(([k]) => k) })
  }
  checked++
}
parentPort.postMessage({ checked, lunar, solarTerms, corrected })
