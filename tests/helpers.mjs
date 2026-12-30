import { fileURLToPath } from 'node:url'
import { createLoader } from '../tools/qml-js.mjs'

const load = createLoader()
export const engine = name => load(fileURLToPath(new URL(`../engine/${name}.js`, import.meta.url)))
export const ymd = iso => { const [year, month, day] = iso.split('-').map(Number); return { year, month, day } }
export const iso = d => `${d.year}-${String(d.month).padStart(2, '0')}-${String(d.day).padStart(2, '0')}`
// Values from the engine belong to another JavaScript context. Copy them before a strict comparison.
export const plain = value => JSON.parse(JSON.stringify(value))
