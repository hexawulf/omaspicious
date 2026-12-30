import { test } from 'node:test'
import assert from 'node:assert/strict'
import { engine, ymd, iso, plain } from './helpers.mjs'

const Reminders = engine('Reminders')
const Almanac = engine('Almanac')
const names = (date, region) => plain(Reminders.announcements(ymd(date), region)).map(a => a.name[0])

test('festivals and New Year customs are announced on their day', () => {
  assert.deepEqual(names('2027-02-20', 'TW'), ['元宵節'])
  assert.deepEqual(names('2027-02-06', 'TW'), ['春節'])
  assert.deepEqual(names('2027-01-23', 'TW'), ['尾牙'])
  assert.deepEqual(names('2026-12-30', 'TW'), [])
})

test('each region has its own customs', () => {
  assert.deepEqual(names('2027-02-07', 'TW'), ['初二'])
  assert.deepEqual(names('2027-02-07', 'HK'), ['開年'])
  assert.deepEqual(names('2027-01-30', 'CN'), ['小年'])
  assert.deepEqual(names('2027-01-30', 'TW'), [])
})

test('a year has a sensible number of announcements, and no name twice on one day', () => {
  for (const region of ['TW', 'HK', 'CN']) {
    for (const year of [2027, 2028, 2033]) {
      let days = 0
      const first = Almanac.toDayNumber({ year, month: 1, day: 1 })
      for (let n = first; n < first + 365; n++) {
        const list = names(iso(Almanac.fromDayNumber(n)), region)
        assert.equal(new Set(list).size, list.length)
        if (list.length) days++
      }
      assert.ok(days >= 12 && days <= 26, `${region} ${year}: ${days}`)
    }
  }
})

test('a reminder is due once a day from nine, and only when switched on', () => {
  const at = hour => ({ ...ymd('2027-02-20'), hour })
  assert.equal(Reminders.isDue(true, at(8), ''), false)
  assert.equal(Reminders.isDue(true, at(9), ''), true)
  assert.equal(Reminders.isDue(true, at(23), '2027-02-19'), true)
  assert.equal(Reminders.isDue(true, at(9), '2027-02-20'), false)
  assert.equal(Reminders.isDue(false, at(9), ''), false)
  assert.equal(Reminders.isDue(undefined, at(9), ''), false)
})

test('a damaged file counts as no reminder yet', () => {
  assert.equal(Reminders.readLast('2027-02-20\n'), '2027-02-20')
  for (const bad of ['', '<b>2027-02-20</b>', '2027-02-20 x', null, undefined, 5]) assert.equal(Reminders.readLast(bad), '')
})
