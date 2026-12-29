.pragma library

// Reads the answer of the Hong Kong Observatory's lunar date service. No network code here.
// The reply is untrusted: only indexes and numbers leave this file, never text from the reply.
//
// Reply: {"LunarYear":"丁未年，羊","LunarDate":"正月初一"}, or the plain words: Not Available

var SERVICE = 'https://data.weather.gov.hk/weatherAPI/opendata/lunardate.php?date='
var TIMEOUT_MS = 5000
var MAX_BYTES = 16384

var STEMS = '甲乙丙丁戊己庚辛壬癸'
var BRANCHES = '子丑寅卯辰巳午未申酉戌亥'
var ANIMALS = '鼠牛虎兔龍蛇馬羊猴雞狗豬'
var MONTHS = ['正', '二', '三', '四', '五', '六', '七', '八', '九', '十', '十一', '十二']
var DIGITS = '一二三四五六七八九'

function two(number) {
  return (number < 10 ? '0' : '') + number
}

function isDate(date) {
  return !!date && [date.year, date.month, date.day].every(function (n) { return typeof n === 'number' && Math.floor(n) === n }) &&
    date.year >= 1901 && date.year <= 2100 && date.month >= 1 && date.month <= 12 && date.day >= 1 && date.day <= 31
}

function dateKey(date) {
  return isDate(date) ? date.year + '-' + two(date.month) + '-' + two(date.day) : ''
}

// The whole request. It holds the date and nothing else. Empty for an unsupported date.
function requestUrl(date) {
  var key = dateKey(date)
  return key ? SERVICE + key : ''
}

// Bytes in UTF-8, counted no further than the limit.
function tooLarge(text) {
  if (text.length > MAX_BYTES) return true
  var bytes = 0
  for (var i = 0; i < text.length; i++) {
    var code = text.charCodeAt(i)
    bytes += code < 0x80 ? 1 : code < 0x800 || (code >= 0xd800 && code <= 0xdfff) ? 2 : 3
  }
  return bytes > MAX_BYTES
}

function readYear(text) {
  var match = /^([甲乙丙丁戊己庚辛壬癸])([子丑寅卯辰巳午未申酉戌亥])年，([鼠牛虎兔龍蛇馬羊猴雞狗犬豬])$/.exec(text)
  if (!match) return null
  var stem = STEMS.indexOf(match[1])
  var branch = BRANCHES.indexOf(match[2])
  var animal = match[3] === '犬' ? 10 : ANIMALS.indexOf(match[3])
  // Only 60 of the 120 pairs exist, and the animal must belong to the branch.
  return stem % 2 === branch % 2 && animal === branch ? { stem: stem, branch: branch } : null
}

function readDay(text) {
  if (text === '初十') return 10
  if (text === '二十') return 20
  if (text === '三十') return 30
  var ten = ['初', '十', '廿'].indexOf(text.charAt(0))
  var digit = DIGITS.indexOf(text.charAt(1))
  return text.length === 2 && ten >= 0 && digit >= 0 ? ten * 10 + digit + 1 : 0
}

function readDate(text) {
  var match = /^(閏?)(正|十[一二]?|[二三四五六七八九])月(..)$/.exec(text)
  if (!match) return null
  var day = readDay(match[3])
  return day ? { month: MONTHS.indexOf(match[2]) + 1, leap: match[1] !== '', day: day } : null
}

function failure(reason) {
  return { ok: false, reason: reason }
}

// reply: { status, body } or { error: 'offline' | 'timeout' }
// Returns { ok: true, year: { stem, branch }, lunar: { month, leap, day } } or { ok: false, reason }.
// reason: 'offline', 'timeout', 'http', 'size', 'unavailable' or 'format'
function readReply(reply) {
  if (!reply || typeof reply !== 'object') return failure('format')
  if (reply.error) return failure(reply.error === 'timeout' ? 'timeout' : 'offline')
  if (reply.status !== 200) return failure('http')
  if (typeof reply.body !== 'string') return failure('format')
  if (tooLarge(reply.body)) return failure('size')
  if (reply.body.trim() === 'Not Available') return failure('unavailable')
  var data
  try {
    data = JSON.parse(reply.body.replace(/^\ufeff/, ''))
  } catch (e) {
    return failure('format')
  }
  if (!data || typeof data !== 'object' || typeof data.LunarYear !== 'string' || typeof data.LunarDate !== 'string') return failure('format')
  var year = readYear(data.LunarYear)
  var lunar = readDate(data.LunarDate)
  return year && lunar ? { ok: true, year: year, lunar: lunar } : failure('format')
}

// facts: Almanac.dayFacts() for the same date with the zodiac year from Lunar New Year.
function matches(reading, facts) {
  return reading.lunar.month === facts.lunar.month && reading.lunar.leap === facts.lunar.leap && reading.lunar.day === facts.lunar.day &&
    reading.year.stem === facts.yearPillar.stem && reading.year.branch === facts.yearPillar.branch
}

// The stored result: { version: 1, date: 'YYYY-MM-DD', result: 'match' | 'differs' | 'failed' }.
// Anything else counts as no result.
function readCache(text) {
  if (typeof text !== 'string' || text.length > 200) return null
  try {
    var data = JSON.parse(text)
    if (data && data.version === 1 && typeof data.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(data.date) &&
      ['match', 'differs', 'failed'].indexOf(data.result) >= 0) {
      return { version: 1, date: data.date, result: data.result }
    }
  } catch (e) {}
  return null
}

function writeCache(date, result) {
  return JSON.stringify({ version: 1, date: dateKey(date), result: result })
}

// At most one request a day, a failed one included, and none while the switch is off.
function shouldCheck(enabled, cache, today) {
  return enabled === true && isDate(today) && !(cache && cache.date === dateKey(today))
}
