// Writes the engine as plain programs, with sample questions and Node's answers, for tools/qt-check.py.
// Usage: node tools/qt-check.mjs > /tmp/qt-check.json && python3 tools/qt-check.py /tmp/qt-check.json
import { readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import vm from 'node:vm'
import { parse, wrap } from './qml-js.mjs'

const dir = fileURLToPath(new URL('../engine/', import.meta.url))
const order = []
const visit = path => {
  if (order.some(o => o.path === path)) return
  const parsed = parse(path)
  parsed.imports.forEach(i => visit(i.path))
  order.push({ path, parsed })
}
readdirSync(dir).filter(f => f.endsWith('.js')).forEach(f => visit(dir + f))
const nameOf = path => path.slice(dir.length, -3)
const programs = order.map(({ path, parsed }) => ({
  name: nameOf(path),
  code: `var M_${nameOf(path)} = ${wrap(parsed)}(${parsed.imports.map(i => 'M_' + nameOf(i.path)).join(', ')});`
}))
const samples = [
  'JSON.stringify(M_Almanac.dayFacts({ year: 2027, month: 2, day: 6, hour: 23, minute: 5 }))',
  '(function () { var out = []; for (var i = 0; i < 800; i++) out.push(M_Almanac.dayFacts(M_Almanac.addDays({ year: 2026, month: 12, day: 1 }, i), { hours: false, yearStart: "lichun" })); return JSON.stringify(out) })()',
  'JSON.stringify(M_Month.monthGrid(2027, 2, { activity: "kaiShi", protect: 3 }))',
  'JSON.stringify([M_NewYear.customs(2027, "TW"), M_NewYear.countdown({ year: 2026, month: 12, day: 29 }), M_NewYear.taiSui(7)])',
  'JSON.stringify(M_Finder.run({ activity: "kaiShi", from: { year: 2027, month: 1, day: 1 }, to: { year: 2027, month: 12, day: 31 }, protect: 3 }))'
]
// Not compared, only measured: the longest single step of a 365-day search with a 6 ms budget.
const timings = [
  '(function () { var s = M_Finder.createSearch({ activity: "jiaQu", from: { year: 2029, month: 1, day: 1 }, to: { year: 2029, month: 12, day: 31 } }); var worst = 0, steps = 0; while (!s.done) { var t = Date.now(); M_Finder.step(s, 6, Date.now); worst = Math.max(worst, Date.now() - t); steps++ } return "365-day search: " + steps + " steps, longest " + worst + " ms" })()',
  '(function () { var worst = 0, steps = 0; for (var i = 0; i < 24; i++) { var g = M_Month.createGrid(2031 + Math.floor(i / 12), i % 12 + 1, { region: "CN", activity: "jiaQu" }); while (!g.done) { var t = Date.now(); M_Month.step(g, 6, Date.now); worst = Math.max(worst, Date.now() - t); steps++ } } return "24 new months in steps: " + steps + " steps, longest " + worst + " ms" })()',
  '(function () { M_Month.monthGrid(2027, 2, {}); var t = Date.now(); M_Month.monthGrid(2027, 2, { activity: "kaiShi", protect: 3 }); return "same month, another activity: " + (Date.now() - t) + " ms" })()',
  '(function () { var t = Date.now(); M_Month.monthGrid(2030, 5, {}); return "month grid, first use of a year: " + (Date.now() - t) + " ms" })()',
  '(function () { var t = Date.now(); M_Month.monthGrid(2030, 6, {}); return "month grid, next month: " + (Date.now() - t) + " ms" })()'
]
const context = vm.createContext({})
programs.forEach(p => vm.runInContext(p.code, context))
console.log(JSON.stringify({ programs, samples: samples.map(code => ({ code, answer: vm.runInContext(code, context) })), timings }))
