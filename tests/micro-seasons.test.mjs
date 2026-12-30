import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads'
import { fileURLToPath } from 'node:url'
import { createLoader } from '../tools/qml-js.mjs'

const root = new URL('..', import.meta.url).pathname
const load = createLoader()
const Almanac = load(root + 'engine/Almanac.js')
const Lib = load(root + 'engine/Lunar.js')

// Every day from the first to the last year: our micro-season and the library's.
function walk([from, to]) {
  const found = []
  for (let n = Almanac.toDayNumber({ year: from, month: 1, day: 1 }); n <= Almanac.toDayNumber({ year: to, month: 12, day: 31 }); n++) {
    const day = Almanac.fromDayNumber(n)
    const theirs = Lib.LunarUtil.WU_HOU.indexOf(Lib.Solar.fromYmd(day.year, day.month, day.day).getLunar().getWuHou())
    found.push([n, Almanac.microSeason(day), theirs])
  }
  return found
}

if (!isMainThread) parentPort.postMessage(walk(workerData))
else {
  const { NAMES } = load(root + 'engine/MicroSeasons.js')
  const iso = n => Object.values(Almanac.fromDayNumber(n)).slice(0, 3).join('-')

  test('all 72 micro-seasons have every language', () => {
    assert.equal(NAMES.length, 72)
    for (const row of NAMES) {
      assert.equal(row.length, 4)
      for (const text of row) assert.ok(text.trim() && !/[⚠|]/.test(text), row.join())
    }
    assert.deepEqual(Array.from(NAMES, row => row[1]), Array.from(Lib.LunarUtil.WU_HOU))
    for (const column of [0, 1, 2, 3]) assert.equal(new Set(NAMES.map(row => row[column])).size, 72)
  })

  // The work is split over eight threads. Together they still look at each of the 73,049 days.
  test('the 72 follow each other without a gap from 1901 to 2100', async t => {
    const parts = await Promise.all(Array.from({ length: 8 }, (_, i) => new Promise((done, fail) => {
      const worker = new Worker(fileURLToPath(import.meta.url), { workerData: [1901 + i * 25, 1925 + i * 25] })
      worker.on('message', done)
      worker.on('error', fail)
    })))
    const days = parts.flat()
    assert.equal(days.length, 73049)

    // Only the micro-seasons next to a corrected term may differ from the library.
    const near = Object.entries(Almanac.TERM_FIXES).map(([year, fix]) => {
      const [a, b] = [fix.engine, fix.official].map(d => Almanac.toDayNumber({ year: +year, month: d.month, day: d.day }))
      return { from: Math.min(a, b), to: Math.max(a, b) + 16, first: Math.min(a, b) - 16 }
    })
    let start = days[0][0]
    let whole = false
    const lengths = {}
    const odd = []
    const differ = []
    for (let i = 1; i < days.length; i++) {
      const [n, ours, theirs] = days[i]
      assert.equal(n, days[i - 1][0] + 1)
      if (ours !== theirs) {
        assert.ok(near.some(x => n >= x.from && n <= x.to), `${iso(n)}: ${ours}, library ${theirs}`)
        differ.push(iso(n))
      }
      if (ours === days[i - 1][1]) continue
      assert.equal(ours, (days[i - 1][1] + 1) % 72, `gap on ${iso(n)}`)
      if (whole) {
        const length = n - start
        lengths[length] = (lengths[length] || 0) + 1
        if (length < 4 || length > 6) {
          odd.push(`${iso(start)}: ${length} days, ${NAMES[days[i - 1][1]][0]}`)
          assert.ok(near.some(x => start >= x.first && start <= x.to), odd.at(-1))
        }
      }
      whole = true
      start = n
    }
    t.diagnostic(`lengths in days: ${JSON.stringify(lengths)}`)
    t.diagnostic(`outside 4 to 6 days because of a corrected term: ${odd.join('; ') || 'none'}`)
    t.diagnostic(`days that differ from the library: ${differ.join(' ') || 'none'}`)
  })

  test('it follows the setting for the start of the day', () => {
    const at = (dayStart, hour) => Almanac.microSeason(Almanac.dayFacts({ year: 2027, month: 2, day: 8, hour, minute: 30 }, { dayStart }).almanacDate)
    assert.deepEqual([at('midnight', 23), at('zi', 22), at('zi', 23)], [9, 9, 10])
    assert.equal(NAMES[Almanac.microSeason({ year: 2027, month: 2, day: 6 })][2], 'East wind melts the ice')
  })
}
