import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { createLoader } from '../tools/qml-js.mjs'

const root = new URL('..', import.meta.url).pathname
const files = ['.', 'panel'].flatMap(dir => readdirSync(root + dir).filter(f => f.endsWith('.qml')).map(f => `${dir}/${f}`))
const source = Object.fromEntries(files.map(f => [f, readFileSync(root + f, 'utf8').replace(/^\s*\/\/.*$/gm, '')]))
const Contrast = createLoader()(root + 'panel/Contrast.js')
const rgb = hex => ({ r: parseInt(hex.slice(1, 3), 16) / 255, g: parseInt(hex.slice(3, 5), 16) / 255, b: parseInt(hex.slice(5, 7), 16) / 255 })

test('all text is plain text', () => {
  for (const [file, text] of Object.entries(source)) {
    if (file === './panel/Label.qml' || file === 'panel/Label.qml') assert.match(text, /textFormat: Text\.PlainText/)
    else assert.doesNotMatch(text, /(^|[^\w.])(Text|TextEdit) \{|textFormat|RichText|StyledText/, file)
  }
})

test('no fixed colours', () => {
  for (const [file, text] of Object.entries(source)) assert.doesNotMatch(text, /#[0-9a-fA-F]{6}/, file)
})

// QML reads "onSomething" as a signal handler, not as a property.
test('no property is named like a signal handler', () => {
  for (const [file, text] of Object.entries(source)) assert.doesNotMatch(text, /property\s+\w+\s+on[A-Z]/, file)
})

test('every duration follows the animation switch', () => {
  for (const [file, text] of Object.entries(source)) {
    for (const line of text.split('\n').filter(l => /duration:/.test(l))) assert.match(line, /Style\.duration\(/, file)
  }
})

test('quiet text and text on seals are easy to read', () => {
  for (const [bg, fg, urgent] of [['#1d2126', '#d9d4c7', '#e0604c'], ['#f5f1e8', '#24262b', '#b3321f'], ['#13252e', '#e2dccf', '#fe7e5e'], ['#000000', '#ffffff', '#ff0000'], ['#ffffff', '#000000', '#cc0000']]) {
    assert.ok(Contrast.contrast(Contrast.quiet(rgb(fg), rgb(bg)), rgb(bg)) >= 4.5, `quiet on ${bg}`)
    const on = Contrast.on(rgb(urgent), rgb(bg), rgb(fg))
    assert.ok(Contrast.contrast(on, rgb(urgent)) >= 4.5, `seal ${urgent} on ${bg}`)
  }
  // A theme that has less contrast than that gets its full text colour.
  assert.deepEqual(Contrast.quiet(rgb('#555555'), rgb('#333333')), rgb('#555555'))
})

const manifest = JSON.parse(readFileSync(root + 'manifest.json', 'utf8'))

test('the network check and the reminders are off until someone switches them on', () => {
  assert.equal(manifest.barWidget.defaults.observatory, false)
  assert.equal(manifest.barWidget.defaults.reminders, false)
  for (const entry of manifest.barWidget.schema) assert.equal(entry.defaultValue, manifest.barWidget.defaults[entry.key], entry.key)
  assert.match(source['./Service.qml'], /property bool checking: false/)
  assert.match(source['./Service.qml'], /property bool reminding: false/)
})

test('only the service can reach the network, and only with curl', () => {
  // One address for the browser, opened by a click on the GitHub mark.
  const link = 'readonly property string repository: "https://github.com/hexawulf/omaspicious"\n'
  assert.equal(source['./Panel.qml'].split(link).length, 2)
  for (const [file, whole] of Object.entries(source)) {
    const text = file === './Panel.qml' ? whole.replace(link, '') : whole
    assert.doesNotMatch(text, /XMLHttpRequest|WebSocket|https?:\/\//, file)
    if (file === './Panel.qml') assert.deepEqual(text.match(/.*(repository|xdg-open).*/g).map(l => l.trim()), ['Util.execArgv(["xdg-open", repository])'])
    else assert.doesNotMatch(text, /xdg-open|openUrlExternally/, file)
    if (file !== './Service.qml') assert.doesNotMatch(text, /curl|Observatory\.js/, file)
  }
})

// Birth years and the protected animal stay in shell.json.
test('the protected animal is not in the calendar file or the request', () => {
  const model = source['panel/Model.qml']
  const file = model.slice(model.indexOf('function calendarFile'), model.indexOf('// ----', model.indexOf('function calendarFile')) >>> 0)
  assert.ok(file.length > 100)
  assert.doesNotMatch(file, /protect|clash/)
  assert.doesNotMatch(source['./Service.qml'], /protect/)
  for (const text of Object.values(source)) assert.doesNotMatch(text, /console\.(log|warn|error)/)
})
