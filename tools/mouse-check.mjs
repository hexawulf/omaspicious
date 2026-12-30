// Clicks through the panel with a real pointer, in an invisible window of its own.
//
//   node tools/mouse-check.mjs
import { spawnSync } from 'node:child_process'
import { mkdtempSync, mkdirSync, readdirSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { tmpdir } from 'node:os'
import { prepare } from './panel-shot.mjs'

const here = dirname(fileURLToPath(import.meta.url))
const shell = join(process.env.OMARCHY_PATH || '/usr/share/omarchy', 'shell')
const work = mkdtempSync(join(tmpdir(), 'omaspicious-mouse-'))
try {
  mkdirSync(join(work, 'config'))
  for (const name of readdirSync(shell)) if (name !== 'shell.qml') symlinkSync(join(shell, name), join(work, 'config', name))
  writeFileSync(join(work, 'language'), 'en\n')
  writeFileSync(join(work, 'config', 'shell.qml'), `import QtQuick
import Quickshell
ShellRoot {
  FloatingWindow {
    implicitWidth: 1000; implicitHeight: 1300
    Item { id: host; anchors.fill: parent }
  }
  Timer { interval: 100; running: true; onTriggered: {
    var s = Qt.createComponent("file://${here}/harness/Stage.qml"), t = Qt.createComponent("file://${here}/harness/Mouse.qml")
    if (s.status !== Component.Ready || t.status !== Component.Ready) { console.log("MOUSE FAIL " + s.errorString() + t.errorString() + " MOUSE_DONE"); Qt.quit(); return }
    host.stage = s.createObject(host)
    host.stage.apply(${JSON.stringify(prepare({ date: '2027-02-06T07:42', screen: '1000x1300' }))})
    host.hand = t.createObject(host, { stage: host.stage })
    start.start()
  } }
  Timer { id: start; interval: 800; onTriggered: { host.hand.run(); Qt.quit() } }
}
`.replace('Item { id: host; anchors.fill: parent }', 'Item { id: host; anchors.fill: parent; property var stage: null; property var hand: null }'))
  const run = spawnSync('timeout', ['60', 'quickshell', '-p', join(work, 'config'), '--no-color'], { encoding: 'utf8', env: { ...process.env,
    OMARCHY_LANGUAGE_FILE: join(work, 'language'), QT_QPA_PLATFORM: 'offscreen', QT_QUICK_BACKEND: 'software', QT_QPA_PLATFORMTHEME: '', QT_STYLE_OVERRIDE: '' } })
  const log = run.stdout + run.stderr
  const lines = [...log.matchAll(/MOUSE (ok|FAIL) +(.*)/g)]
  for (const [, state, text] of lines) console.log(state.padEnd(5) + text)
  const warnings = log.split('\n').filter(l => /WARN|ERROR/.test(l) && /omaspicious/.test(l) && !/before its declaration/.test(l))
  for (const line of warnings) console.log(line)
  const passed = lines.filter(l => l[1] === 'ok').length
  console.log(`${passed} of ${lines.length} as expected`)
  if (!lines.length) console.log(log.slice(-2000))
  process.exitCode = log.includes('MOUSE_DONE') && passed && passed === lines.length && !warnings.length ? 0 : 1
} finally {
  rmSync(work, { recursive: true, force: true })
}
