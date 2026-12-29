.pragma library
.import "Almanac.js" as Almanac
.import "Lunar.js" as Lib

// Public holidays. "verified" says whether the dates were read from an official source.
//
// TW  UNVERIFIED. Spring Festival 2027 only, as given by the maintainer. To be replaced by the
//     DGPA office calendar (data.gov.tw dataset 14718).
// HK  Read on 2026-12-29 from https://www.1823.gov.hk/common/ical/en.json (Hong Kong SAR Government).
// CN  From HolidayUtil in lunar-javascript, not checked against the State Council notice.

var TW = { '2027-02-04': 1, '2027-02-05': 1, '2027-02-06': 1, '2027-02-07': 1, '2027-02-08': 1, '2027-02-09': 1, '2027-02-10': 1 }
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
  TW: { 2027: { from: [2027, 2, 4], to: [2027, 2, 10], verified: false } },
  HK: { 2027: { from: [2027, 2, 6], to: [2027, 2, 9], verified: true } },
  CN: { 2027: { from: [2027, 2, 5], to: [2027, 2, 13], verified: false } }
}

function key(date) {
  return date.year + (date.month < 10 ? '-0' : '-') + date.month + (date.day < 10 ? '-0' : '-') + date.day
}

// 'off', 'work' for a make-up working day, or '' when nothing is known.
function dayType(date, region) {
  if (region === 'CN') {
    var holiday = Lib.HolidayUtil.getHoliday(key(date))
    return holiday ? (holiday.isWork() ? 'work' : 'off') : ''
  }
  return (region === 'HK' ? HK : TW)[key(date)] ? 'off' : ''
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
