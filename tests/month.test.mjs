import assert from 'node:assert/strict'
import test from 'node:test'
import { engine, iso, plain, ymd } from './helpers.mjs'

const Month = engine('Month')
const Glossary = engine('Glossary')
const grid = (y, m, options) => plain(Month.monthGrid(y, m, options))
const at = (cells, date) => cells.find(c => iso(c.date) === date)

test('42 days in a row, starting on the chosen weekday', () => {
  for (const firstDay of [0, 1]) {
    for (let m = 1; m <= 12; m++) {
      const cells = grid(2027, m, { firstDay })
      assert.equal(cells.length, 42)
      assert.equal(cells[0].weekday, firstDay)
      assert.equal(cells.filter(c => c.inMonth).length, new Date(Date.UTC(2027, m, 0)).getUTCDate())
      assert.ok(cells.findIndex(c => c.inMonth) < 7)
    }
  }
})

test('February 2027: festivals, solar terms, holidays and marks', () => {
  const cells = grid(2027, 2, { activity: 'kaiShi', protect: 3 })
  assert.equal(at(cells, '2027-02-06').label, 'festival')
  assert.equal(at(cells, '2027-02-06').festivals[0].id, 'newYear')
  assert.equal(at(cells, '2027-02-04').label, 'term')
  assert.equal(at(cells, '2027-02-08').label, 'day')
  assert.deepEqual(cells.filter(c => c.dayType === 'off').map(c => iso(c.date).slice(5)), ['02-04', '02-05', '02-06', '02-07', '02-08', '02-09', '02-10', '02-28', '03-01'])
  const marks = Object.fromEntries(cells.filter(c => c.mark).map(c => [iso(c.date).slice(5), c.mark]))
  assert.equal(marks['02-04'], 'avoid')
  assert.equal(marks['02-08'], 'listed')
  assert.equal(marks['02-11'], 'avoid')
  assert.equal(marks['02-14'], 'best')
  assert.equal(marks['02-23'], 'clash')
  assert.equal(marks['02-26'], 'best')
  assert.ok(grid(2027, 2).every(c => c.mark === ''))
})

test('the month marks agree with the finder', () => {
  const Finder = engine('Finder')
  for (const activity of ['kaiShi', 'jiaQu', 'ruZhai']) {
    const cells = grid(2027, 5, { activity, protect: 0 })
    const found = plain(Finder.run({ activity, protect: 0, from: cells[0].date, to: cells[41].date })).map(r => iso(r.date) + r.status)
    assert.deepEqual(cells.filter(c => ['best', 'listed', 'clash'].includes(c.mark)).map(c => iso(c.date) + c.mark), found)
  }
})

test('a grid built in steps equals the whole grid', () => {
  const options = { activity: 'kaiShi', protect: 3, region: 'TW' }
  let time = 0
  const now = () => time++
  const slow = Month.createGrid(2027, 2, options)
  let steps = 0
  while (!Month.step(slow, 3, now)) {
    steps++
    assert.ok(slow.cells.length < 42 && steps < 100)
  }
  assert.ok(steps > 5, String(steps))
  assert.deepEqual(plain(slow.cells), grid(2027, 2, options))
  assert.equal(Month.step(slow, 3, now), true)
  assert.equal(slow.cells.length, 42)
  // A clock that runs backwards still gives one cell per step.
  const back = Month.createGrid(2027, 2, options)
  Month.step(back, 1000, () => time--)
  assert.equal(back.cells.length, 1)
})

test('the kept facts never leak between regions, activities or many months', () => {
  const first = grid(2027, 9, { region: 'TW', activity: 'kaiShi' })
  assert.notDeepEqual(grid(2027, 9, { region: 'HK' }), first)
  for (let m = 0; m < 30; m++) grid(2030 + Math.floor(m / 12), m % 12 + 1)
  assert.deepEqual(grid(2027, 9, { region: 'TW', activity: 'kaiShi' }), first)
})

test('leap months in 2028 and 2033', () => {
  const name = c => Glossary.lunarMonthName(c.lunar.month, c.lunar.leap, 'zh-TW')
  const june = at(grid(2028, 6), '2028-06-23')
  assert.deepEqual([june.label, name(june)], ['month', '閏五月'])
  assert.equal(name(at(grid(2028, 7), '2028-07-22')), '六月')
  const december = at(grid(2033, 12), '2033-12-22')
  assert.equal(name(december), '閏冬月')
  assert.deepEqual([december.lunar.month, december.lunar.leap, december.lunar.day], [11, true, 1])
  assert.equal(december.label, 'month')
  assert.equal(name(at(grid(2034, 1), '2034-01-20')), '臘月')
})

test('mainland make-up days are marked as work', () => {
  assert.equal(at(grid(2027, 2, { region: 'CN' }), '2027-02-14').dayType, 'work')
  assert.equal(at(grid(2027, 2, { region: 'HK' }), '2027-02-09').dayType, 'off')
})

test('moving between months stays inside the supported years', () => {
  assert.deepEqual(plain(Month.shiftMonth(2027, 1, -1)), { year: 2026, month: 12 })
  assert.deepEqual(plain(Month.shiftMonth(2027, 12, 1)), { year: 2028, month: 1 })
  assert.deepEqual(plain(Month.shiftMonth(1901, 1, -1)), { year: 1901, month: 1 })
  assert.deepEqual(plain(Month.shiftMonth(2100, 12, 5)), { year: 2100, month: 12 })
  assert.equal(grid(1901, 1).length, 42)
  assert.equal(grid(2100, 12).length, 42)
})

test('bad input is refused, an unknown activity marks nothing', () => {
  for (const [y, m] of [[2027, 0], [2027, 13], [NaN, 1], ['2027', 2], [1899, 12]]) assert.throws(() => Month.monthGrid(y, m))
  for (const activity of ['__proto__', 'nope']) assert.ok(grid(2027, 2, { activity }).every(c => c.mark === ''))
})

test('the grid shows the corrected dates', () => {
  const cell = (month, date) => plain(Month.monthGrid(ymd(date).year, month, { region: 'TW' })).find(c => iso(c.date) === date)
  assert.equal(cell(9, '2057-09-28').label, 'month')
  assert.equal(cell(9, '2057-09-29').label, 'day')
  assert.deepEqual(cell(10, '2057-10-06').festivals.map(f => f.id), ['doubleNinth'])
  assert.deepEqual(cell(10, '2057-10-07').festivals, [])
  assert.deepEqual([cell(10, '2057-10-27').lunar.day, cell(10, '2057-10-28').lunar.day], [30, 1])
  for (const [right, wrong] of [['1912-11-23', '1912-11-22'], ['1913-09-24', '1913-09-23'], ['1917-12-07', '1917-12-08'], ['1927-09-08', '1927-09-09'], ['1928-06-21', '1928-06-22'], ['1979-01-21', '1979-01-20']]) {
    const month = ymd(right).month
    assert.equal(cell(month, right).solarTerm.hour, null)
    assert.equal(cell(month, wrong).solarTerm, null)
  }
})
