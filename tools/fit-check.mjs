// Measures the Day tab on every day of a year in all four languages on a 1366x768 screen, without
// making pictures. Fails when a day needs scrolling. Needs Omarchy 4.6. About half a minute.
//   node tools/fit-check.mjs [year]
import { shoot } from './panel-shot.mjs'

const year = +(process.argv[2] || 2027)
const jobs = []
for (const lang of ['zh-TW', 'zh-CN', 'en', 'de']) {
  for (let d = new Date(Date.UTC(year, 0, 1)); d.getUTCFullYear() === year; d.setUTCDate(d.getUTCDate() + 1)) {
    jobs.push({ date: d.toISOString().slice(0, 10) + 'T07:42', lang, screen: '1366x768' })
  }
}
const results = await shoot(jobs, { offscreen: true, settle: 25 })
let bad = 0
for (const lang of ['zh-TW', 'zh-CN', 'en', 'de']) {
  const mine = results.filter(r => jobs[r.index].lang === lang)
  const tallest = mine.reduce((a, b) => b.height > a.height ? b : a)
  const scrolling = mine.filter(r => r.scrolls)
  const wrong = mine.filter(r => r.language !== lang || !r.compact || r.fit < 1)
  bad += scrolling.length + wrong.length
  console.log(`${lang}: ${mine.length} days, tallest ${tallest.height} of ${tallest.room} on ${jobs[tallest.index].date.slice(0, 10)}, ${scrolling.length} scroll${wrong.length ? ', ' + wrong.length + ' measured wrongly' : ''}`)
  if (scrolling.length) console.log('  ' + scrolling.slice(0, 8).map(r => jobs[r.index].date.slice(0, 10)).join(' '))
}
process.exit(bad ? 1 : 0)
