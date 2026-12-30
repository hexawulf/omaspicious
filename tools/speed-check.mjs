// Measures the longest time that the panel keeps the shell's main thread busy, in milliseconds.
//
//   node tools/speed-check.mjs              without a window: the panel's own work, limit 16 ms
//   node tools/speed-check.mjs --window     in a real window: also what the graphics driver takes, for example
//                                           for characters that are drawn for the first time. No limit.
import { mkdtempSync, mkdirSync, readdirSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { tmpdir } from 'node:os'
import { prepare, quickshell } from './panel-shot.mjs'

const here = dirname(fileURLToPath(import.meta.url))
const shell = join(process.env.OMARCHY_PATH || '/usr/share/omarchy', 'shell')
const offscreen = !process.argv.includes('--window')
const work = mkdtempSync(join(tmpdir(), 'omaspicious-speed-'))
try {
  mkdirSync(join(work, 'config'))
  for (const name of readdirSync(shell)) if (name !== 'shell.qml') symlinkSync(join(shell, name), join(work, 'config', name))
  writeFileSync(join(work, 'language'), 'en\n')
  writeFileSync(join(work, 'config', 'shell.qml'), `import QtQuick
import Quickshell
ShellRoot {
  FloatingWindow {
    implicitWidth: 760; implicitHeight: 1100; title: "Omaspicious picture"; color: "black"
    Item { id: host; anchors.fill: parent; property var stage: null; property var speed: null }
  }
  Timer { interval: 100; running: true; onTriggered: {
    var s = Qt.createComponent("file://${here}/harness/Stage.qml"), t = Qt.createComponent("file://${here}/harness/Speed.qml")
    if (s.status !== Component.Ready || t.status !== Component.Ready) { console.log("SHOT_ERROR " + s.errorString() + t.errorString()); return }
    host.stage = s.createObject(host)
    host.stage.visible = false
    host.stage.apply(${JSON.stringify(prepare({ date: '2027-02-06T07:42', settings: { protect: 3 } }))})
    host.speed = t.createObject(host, { stage: host.stage })
    start.start()
  } }
  Timer { id: start; interval: 900; onTriggered: host.speed.run() }
}
`)
  const env = { ...process.env, OMARCHY_LANGUAGE_FILE: join(work, 'language'), QT_QPA_PLATFORMTHEME: '', QT_STYLE_OVERRIDE: '' }
  if (offscreen) Object.assign(env, { QT_QPA_PLATFORM: 'offscreen', QT_QUICK_BACKEND: 'software' })
  const log = await quickshell(work, env, offscreen, 25)
  const rows = [...log.matchAll(/SPEED (\{.*\})/g)].map(m => JSON.parse(m[1]))
  const names = [...new Set(rows.map(r => r.name))]
  console.log('what'.padEnd(20), 'times', ' call', 'longest', 'total')
  for (const name of names) {
    const all = rows.filter(r => r.name === name)
    const most = key => String(Math.round(Math.max(...all.map(r => r[key]))))
    console.log(name.padEnd(20), String(all.length).padStart(5), most('call').padStart(5), most('longest').padStart(7), most('total').padStart(5))
  }
  const problems = log.split('\n').filter(l => /WARN|ERROR/.test(l) && /omaspicious|SHOT_ERROR/.test(l) && !/before its declaration/.test(l))
  for (const line of problems) console.log(line)
  const slow = rows.filter(r => r.longest > 16).length
  console.log(rows.length ? `${rows.length - slow} of ${rows.length} within one frame (16 ms)` : 'nothing measured')
  process.exitCode = rows.length && !(slow && offscreen) && !problems.length ? 0 : 1
  if (!rows.length) console.log(log.split("\n").filter(l => !/before its declaration/.test(l)).slice(-12).join("\n"))
} finally {
  rmSync(work, { recursive: true, force: true })
}
