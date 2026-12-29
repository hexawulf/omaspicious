.pragma library
.import "Almanac.js" as Almanac
.import "Lunar.js" as Lib

// Public holidays. "verified" is false while the panel must say that the dates are not checked yet.
//
// TW  2027. Source: a public copy of the DGPA office calendar (github.com/ruyut/TaiwanCalendar). With the
//     weekends it gives 121 days off, the total that the DGPA announced. No make-up working days.
//     Before release: compare with the DGPA's own CSV (data.gov.tw dataset 14718).
// HK  Read on 2026-12-29 from https://www.1823.gov.hk/common/ical/en.json (Hong Kong SAR Government).
// CN  From HolidayUtil in lunar-javascript, not checked against the State Council notice.

var TW = {
  '2027-01-01': 1, '2027-02-04': 1, '2027-02-05': 1, '2027-02-06': 1, '2027-02-07': 1, '2027-02-08': 1, '2027-02-09': 1,
  '2027-02-10': 1, '2027-02-28': 1, '2027-03-01': 1, '2027-04-04': 1, '2027-04-05': 1, '2027-04-06': 1, '2027-04-30': 1,
  '2027-05-01': 1, '2027-06-09': 1, '2027-09-15': 1, '2027-09-28': 1, '2027-10-10': 1, '2027-10-11': 1, '2027-10-25': 1,
  '2027-12-24': 1, '2027-12-25': 1, '2027-12-31': 1
}
var HK = {
  '2026-01-01': 1, '2026-02-17': 1, '2026-02-18': 1, '2026-02-19': 1, '2026-04-03': 1, '2026-04-04': 1, '2026-04-06': 1,
  '2026-04-07': 1, '2026-05-01': 1, '2026-05-25': 1, '2026-06-19': 1, '2026-07-01': 1, '2026-09-26': 1, '2026-10-01': 1,
  '2026-10-19': 1, '2026-12-25': 1, '2026-12-26': 1,
  '2027-01-01': 1, '2027-02-06': 1, '2027-02-08': 1, '2027-02-09': 1, '2027-03-26': 1, '2027-03-27': 1, '2027-03-29': 1,
  '2027-04-05': 1, '2027-05-01': 1, '2027-05-13': 1, '2027-06-09': 1, '2027-07-01': 1, '2027-09-16': 1, '2027-10-01': 1,
  '2027-10-08': 1, '2027-12-25': 1, '2027-12-27': 1
}

// The break around Lunar New Year, by lunar year. Hong Kong's includes the Sunday inside it.
var SPRING = {
  TW: { 2027: { from: [2027, 2, 4], to: [2027, 2, 10], verified: true } },
  HK: { 2027: { from: [2027, 2, 6], to: [2027, 2, 9], verified: true } },
  CN: { 2027: { from: [2027, 2, 5], to: [2027, 2, 13], verified: false } }
}

// The library knows the mainland holidays of these years. Its own look-up is slow for some dates
// (it finds the digits inside other entries), so each year is read once and kept.
var CN_FIRST = 2001
var CN_LAST = 2027
var cnYears = {}

function cnYear(year) {
  if (!cnYears[year]) {
    var days = {}
    var list = year >= CN_FIRST && year <= CN_LAST ? Lib.HolidayUtil.getHolidays(String(year)) : []
    for (var i = 0; i < list.length; i++) days[list[i].getDay()] = list[i].isWork() ? 'work' : 'off'
    cnYears[year] = days
  }
  return cnYears[year]
}

// Work in steps calls this first. It reads at most one year and returns true when nothing is left.
function prepare(year, region) {
  if (region !== 'CN' || cnYears[year]) return true
  cnYear(year)
  return false
}

function key(date) {
  return date.year + (date.month < 10 ? '-0' : '-') + date.month + (date.day < 10 ? '-0' : '-') + date.day
}

// 'off', 'work' for a make-up working day, or '' when nothing is known.
function dayType(date, region) {
  if (region === 'CN') {
    return cnYear(date.year)[key(date)] || ''
  }
  return (region === 'HK' ? HK : TW)[key(date)] ? 'off' : ''
}

// What is known about a calendar year: 'verified', 'unverified' or ''.
function yearStatus(year, region) {
  if (region === 'CN') return year >= CN_FIRST && year <= CN_LAST ? 'unverified' : ''
  if (region === 'HK') return year === 2026 || year === 2027 ? 'verified' : ''
  return year === 2027 ? 'verified' : ''
}

function toDate(parts) {
  return { year: parts[0], month: parts[1], day: parts[2] }
}

// { from, to, back, verified } or null. "back" is the first working day after the break.
function springBreak(lunarYear, region) {
  var years = SPRING[region]
  var row = years && years[lunarYear]
  if (!row) return null
  var back = Almanac.addDays(toDate(row.to), 1)
  while (dayType(back, region) !== 'work' && (Almanac.weekday(back) % 6 === 0 || dayType(back, region) === 'off')) {
    back = Almanac.addDays(back, 1)
  }
  return { from: toDate(row.from), to: toDate(row.to), back: back, verified: row.verified }
}
