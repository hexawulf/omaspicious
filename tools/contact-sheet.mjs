// Writes a contact sheet of the twelve animals as HTML, at 200 px and 22 px, dark and light.
// Usage: node tools/contact-sheet.mjs > sheet.html
import { fileURLToPath } from 'node:url'
import { createLoader } from './qml-js.mjs'

const { ANIMALS, SIZE, paths } = createLoader()(fileURLToPath(new URL('../engine/Zodiac.js', import.meta.url)))
const both = (paths, fill) => {
  const half = paths.map(d => `<path d="${d}"/>`).join('')
  return `<g fill="${fill}">${half}<g transform="scale(-1,1)">${half}</g></g>`
}
const svg = (i, px) => `<svg width="${px}" height="${px}" viewBox="${-SIZE} ${-SIZE} ${2 * SIZE} ${2 * SIZE}">${both(paths(i, px).half, 'var(--red)')}${both(paths(i, px).cut, 'var(--bg)')}</svg>`
const sheet = name => `<section class="${name}"><div class="big">${ANIMALS.map((a, i) => `<figure>${svg(i, 200)}<figcaption>${a.id}</figcaption></figure>`).join('')}</div>
<div class="small">${ANIMALS.map((a, i) => svg(i, 22)).join('')}</div></section>`
console.log(`<!doctype html><meta charset="utf-8"><title>Zodiac contact sheet</title><style>
body{margin:0;font:13px sans-serif;width:1320px}section{background:var(--bg);color:var(--fg);padding:20px}
.dark{--bg:#1d2126;--fg:#938f86;--red:#e0604c}.light{--bg:#f5f1e8;--fg:#6b665c;--red:#b3321f}
.big{display:grid;grid-template-columns:repeat(6,1fr);gap:8px}figure{margin:0;text-align:center}
.small{display:flex;gap:26px;justify-content:center;margin-top:16px}</style>${sheet('dark')}${sheet('light')}`)
