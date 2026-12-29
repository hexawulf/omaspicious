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
  '(function () { var out = []; for (var i = 0; i < 800; i++) out.push(M_Almanac.dayFacts(M_Almanac.addDays({ year: 2026, month: 12, day: 1 }, i), { hours: false, yearStart: "lichun" })); return JSON.stringify(out) })()'
]
const context = vm.createContext({})
programs.forEach(p => vm.runInContext(p.code, context))
console.log(JSON.stringify({ programs, samples: samples.map(code => ({ code, answer: vm.runInContext(code, context) })) }))
