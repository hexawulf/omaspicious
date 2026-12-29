import assert from 'node:assert/strict'
import test from 'node:test'
import { engine, ymd } from './helpers.mjs'

const Ics = engine('Ics')
const event = { date: ymd('2027-02-28'), end: ymd('2027-03-01'), title: '開市 Open for business', note: '甲子日', id: 'kaiShi', now: { ...ymd('2026-12-29'), hour: 4, minute: 5, second: 6 } }

test('an all-day event', () => {
  const lines = Ics.calendar(event).split('\r\n')
  assert.equal(lines[0], 'BEGIN:VCALENDAR')
  for (const line of ['DTSTART;VALUE=DATE:20270228', 'DTEND;VALUE=DATE:20270301', 'DTSTAMP:20261229T040506Z', 'UID:20270228-kaiShi@omaspicious.invalid']) assert.ok(lines.includes(line), line)
  assert.equal(lines.at(-2), 'END:VCALENDAR')
})

test('text is escaped and folded without loss', () => {
  const title = 'a;b,c\\d\nBEGIN:VEVENT ' + '開市🐐'.repeat(40) + ' x'.repeat(100)
  const text = Ics.calendar({ ...event, title })
  assert.ok(!/^BEGIN:VEVENT /m.test(text))
  for (const line of text.split('\r\n')) {
    assert.ok(Buffer.byteLength(line) <= 75, line)
    assert.ok(!line.includes('\ufffd') && Buffer.from(line).toString() === line)
  }
  assert.ok(text.replaceAll('\r\n ', '').includes('SUMMARY:a\\;b\\,c\\\\d\\nBEGIN:VEVENT 開市🐐'))
})
