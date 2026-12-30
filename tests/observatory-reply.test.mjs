import assert from 'node:assert/strict'
import test from 'node:test'
import { engine, plain, ymd } from './helpers.mjs'

const Observatory = engine('Observatory')
const body = (LunarYear, LunarDate, extra = {}) => JSON.stringify({ LunarYear, LunarDate, ...extra })
const read = (text, status = 200) => plain(Observatory.readReply({ status, body: text }))
const good = body('丁未年，羊', '正月初一')

test('real answers from the service', () => {
  // Recorded on 2026-12-29.
  const recorded = [
    ['丁未年，羊', '正月初一', [3, 7], [1, false, 1]], ['乙巳年，蛇', '閏六月初一', [1, 5], [6, true, 1]],
    ['乙巳年，蛇', '閏六月十七', [1, 5], [6, true, 17]], ['丙午年，馬', '十一月廿一', [2, 6], [11, false, 21]],
    ['丙午年，馬', '十二月廿九', [2, 6], [12, false, 29]], ['丙午年，馬', '十月二十', [2, 6], [10, false, 20]],
    ['癸卯年，兔', '十二月三十', [9, 3], [12, false, 30]]
  ]
  for (const [year, date, [stem, branch], [month, leap, day]] of recorded) {
    assert.deepEqual(read(body(year, date)), { ok: true, year: { stem, branch }, lunar: { month, leap, day } })
  }
  assert.deepEqual(read('Not Available'), { ok: false, reason: 'unavailable' })
})

test('every month and day name can be read', () => {
  const months = ['正', '二', '三', '四', '五', '六', '七', '八', '九', '十', '十一', '十二']
  const Glossary = engine('Glossary')
  months.forEach((name, m) => {
    for (let day = 1; day <= 30; day++) {
      for (const leap of ['', '閏']) {
        assert.deepEqual(read(body('丁未年，羊', leap + name + '月' + Glossary.lunarDayName(day))).lunar, { month: m + 1, leap: leap !== '', day })
      }
    }
  })
})

test('offline, timeout and HTTP errors', () => {
  assert.equal(Observatory.readReply({ error: 'offline' }).reason, 'offline')
  assert.equal(Observatory.readReply({ error: 'timeout' }).reason, 'timeout')
  for (const status of [500, 503, 404, 301, 204, 0, '200', undefined]) assert.equal(Observatory.readReply({ status, body: good }).reason, 'http')
})

test('oversized bodies are refused before they are parsed', () => {
  assert.equal(read(good + ' '.repeat(16384)).reason, 'size')
  assert.equal(read('年'.repeat(6000)).reason, 'size')
  assert.equal(read('x'.repeat(5e6)).reason, 'size')
  assert.equal(read(good + ' '.repeat(16000)).ok, true)
})

test('bad JSON and wrong shapes', () => {
  const bad = ['', ' ', '{', '[]', 'null', '1', '"正月初一"', '{}', good.slice(0, -1), good + good, `<html>${good}</html>`,
    JSON.stringify({ LunarYear: '丁未年，羊' }), JSON.stringify({ LunarYear: ['丁未年，羊'], LunarDate: '正月初一' }),
    JSON.stringify({ LunarYear: { toString: '丁未年，羊' }, LunarDate: 1 }), JSON.stringify([['LunarYear', '丁未年，羊']]), '['.repeat(9000)]
  for (const text of bad) assert.deepEqual(read(text), { ok: false, reason: 'format' }, text.slice(0, 60))
  for (const reply of [undefined, null, 'x', {}, { status: 200 }, { status: 200, body: { LunarDate: 'x' } }]) assert.equal(Observatory.readReply(reply).ok, false)
})

test('markup and other text never get through', () => {
  const evil = ['<img src=https://example.invalid/x>', '正月初一<img src=x>', '<b>正月初一</b>', '正月初一\n<script>', ' 正月初一', '正月初一 ', '正月初一\n',
    '正月初十一', '正月三一', '正月廿十', '正月零一', '十三月初一', '閏閏正月初一', '正月初', '一月初一', '正月\u202e初一', '&lt;b&gt;', '']
  for (const text of evil) assert.deepEqual(read(body('丁未年，羊', text)), { ok: false, reason: 'format' }, text)
  for (const text of ['丁未年，<b>羊</b>', '丁未年，牛', '甲丑年，牛', '丁未年,羊', '丁未年，羊\n', '丁未', '', '<img src=x>']) {
    assert.deepEqual(read(body(text, '正月初一')), { ok: false, reason: 'format' }, text)
  }
  const reading = read(body('丁未年，羊', '正月初一', { note: '<img src=x>', __proto__: { a: 1 } }))
  assert.deepEqual(reading, { ok: true, year: { stem: 3, branch: 7 }, lunar: { month: 1, leap: false, day: 1 } })
})

test('the request holds the date and nothing else', () => {
  assert.equal(Observatory.requestUrl(ymd('2027-02-06')), 'https://data.weather.gov.hk/weatherAPI/opendata/lunardate.php?date=2027-02-06')
  for (const date of [null, {}, { year: '2027&x=1', month: 2, day: 6 }, { year: 2027, month: '2', day: 6 }, { year: 1900, month: 1, day: 1 }, { year: 2027, month: 1.5, day: 1 }]) {
    assert.equal(Observatory.requestUrl(date), '')
  }
})

test('compare a reading with our own facts', () => {
  const facts = { lunar: { month: 1, leap: false, day: 1 }, yearPillar: { stem: 3, branch: 7 } }
  assert.equal(Observatory.matches(Observatory.readReply({ status: 200, body: good }), facts), true)
  for (const other of [body('丁未年，羊', '正月初二'), body('丁未年，羊', '閏正月初一'), body('丙午年，馬', '正月初一'), body('丁未年，羊', '二月初一')]) {
    assert.equal(Observatory.matches(Observatory.readReply({ status: 200, body: other }), facts), false)
  }
})

test('one check a day, none while the switch is off', () => {
  const today = ymd('2027-02-06')
  const cache = Observatory.readCache(Observatory.writeCache(today, 'failed'))
  assert.equal(Observatory.shouldCheck(true, null, today), true)
  assert.equal(Observatory.shouldCheck(true, cache, today), false)
  assert.equal(Observatory.shouldCheck(true, cache, ymd('2027-02-07')), true)
  for (const off of [false, undefined, null, 0, 'false', 'true', 1]) assert.equal(Observatory.shouldCheck(off, null, today), false)
})

test('a damaged cache counts as no cache', () => {
  assert.deepEqual(plain(Observatory.readCache('{"version":1,"date":"2027-02-06","result":"match","x":"<b>"}')), { version: 1, date: '2027-02-06', result: 'match' })
  for (const text of [null, undefined, '', '{', 'null', '[]', '{"version":2,"date":"2027-02-06","result":"match"}', '{"version":1,"date":"<b>","result":"match"}',
    '{"version":1,"date":"2027-02-06","result":"<img>"}', ' '.repeat(300)]) assert.equal(Observatory.readCache(text), null)
})
