// Worker: compares the engine with the Observatory for some years, see observatory.test.mjs.
import { parentPort, workerData } from 'node:worker_threads'
import { engine, iso } from './helpers.mjs'

const Almanac = engine('Almanac')
const { from, to, table } = workerData
const starts = new Map(table.months.map(row => row.split(' ')).map(([date, month]) => [date, +month]))
const terms = new Map(table.terms.map(row => row.split(' ')).map(([date, term]) => [date, +term]))
const lunar = []
const solarTerms = []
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
  checked++
}
parentPort.postMessage({ checked, lunar, solarTerms })
