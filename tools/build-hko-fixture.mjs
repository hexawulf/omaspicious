// Condenses the 200 yearly tables of the Hong Kong Observatory into tests/fixtures/hko-1901-2100.json.
// Usage: node tools/build-hko-fixture.mjs <directory with T1901c.txt to T2100c.txt>
// Every row is read and must follow from the row before it, so the short form loses no date.
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const DAYS = [...'一二三四五六七八九十'].map(c => '初' + c)
  .concat([...'一二三四五六七八九'].map(c => '十' + c), '二十', [...'一二三四五六七八九'].map(c => '廿' + c), '三十')
const MONTHS = ['正', '二', '三', '四', '五', '六', '七', '八', '九', '十', '十一', '十二']
const TERMS = ['冬至', '小寒', '大寒', '立春', '雨水', '驚蟄', '春分', '清明', '穀雨', '立夏', '小滿', '芒種',
  '夏至', '小暑', '大暑', '立秋', '處暑', '白露', '秋分', '寒露', '霜降', '立冬', '小雪', '大雪']

const dir = process.argv[2]
if (!dir) throw new Error('Usage: node tools/build-hko-fixture.mjs <directory>')
const out = { source: 'https://www.hko.gov.hk/tc/gts/time/conversion1_text.htm', rows: 0, firstDay: 0, years: [], months: [], terms: [] }
let expected = Date.UTC(1901, 0, 1)
let day = 0

for (let year = 1901; year <= 2100; year++) {
  const lines = readFileSync(join(dir, `T${year}c.txt`), 'utf8').replace(/^\ufeff/, '').split(/\r?\n/)
  const title = lines[0].match(/^(\d{4})\((..)\s*-\s*肖(.)\)/)
  if (!title || +title[1] !== year) throw new Error(`Title of ${year}`)
  out.years.push(title[2] + title[3])
  for (const line of lines.slice(1)) {
    if (!/^\d{4}年/.test(line)) continue
    const row = line.match(/^(\d{4})年(\d+)月(\d+)日\s+(\S+)\s+星期(\S)\s*(\S*)\s*$/)
    if (!row) throw new Error(`Row: ${line}`)
    const time = Date.UTC(+row[1], +row[2] - 1, +row[3])
    if (time !== expected || +row[1] !== year) throw new Error(`Date order: ${line}`)
    if ('日一二三四五六'[new Date(time).getUTCDay()] !== row[5]) throw new Error(`Weekday: ${line}`)
    const iso = new Date(time).toISOString().slice(0, 10)
    const month = row[4].match(/^(閏?)(.+)月$/)
    if (month) {
      const index = MONTHS.indexOf(month[2]) + 1
      if (!index) throw new Error(`Month: ${line}`)
      out.months.push(`${iso} ${month[1] ? '-' : ''}${index}`)
      day = 1
    } else {
      const value = DAYS.indexOf(row[4]) + 1
      if (!value || (day && value !== day + 1)) throw new Error(`Lunar day: ${line}`)
      day = value
    }
    if (!out.rows) out.firstDay = day
    if (row[6]) {
      const term = TERMS.indexOf(row[6])
      if (term < 0) throw new Error(`Solar term: ${line}`)
      out.terms.push(`${iso} ${term}`)
    }
    out.rows++
    expected = time + 86400000
  }
}
if (expected !== Date.UTC(2101, 0, 1)) throw new Error('The tables end early')
writeFileSync(new URL('../tests/fixtures/hko-1901-2100.json', import.meta.url), JSON.stringify(out, null, 0).replaceAll('",', '",\n') + '\n')
console.log(`${out.rows} dates, ${out.months.length} lunar months, ${out.terms.length} solar terms`)
