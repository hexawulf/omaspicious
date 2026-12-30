// Runs Service.qml in invisible Quickshell processes against a local server that misbehaves, with a
// stand-in for the notification command. Real curl, no internet, nothing outside a temporary folder.
//
//   node tools/service-check.mjs
import { spawn } from 'node:child_process'
import { createServer } from 'node:http'
import { existsSync, mkdtempSync, mkdirSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { tmpdir } from 'node:os'

const root = dirname(dirname(fileURLToPath(import.meta.url)))
const shell = join(process.env.OMARCHY_PATH || '/usr/share/omarchy', 'shell')
const RIGHT = JSON.stringify({ LunarYear: '丁未年，羊', LunarDate: '正月初一' })

const requests = {}
const server = createServer((req, res) => {
  const [, name, query] = /^\/([\w-]+)\?(.*)$/.exec(req.url)
  ;(requests[name] ??= []).push({ method: req.method, query, headers: req.headers })
  const reply = scenarios.find(s => s.name === name).reply
  if (reply === 'hang') return
  if (reply === 'endless') {
    res.writeHead(200)
    const more = () => { while (!res.destroyed && res.write('x'.repeat(4096))); }
    res.on('drain', more)
    return more()
  }
  if (reply === 'redirect') { res.writeHead(302, { location: `/${name}?elsewhere` }); return res.end() }
  res.writeHead(reply[0]); res.end(reply[1])
})

const newYear = '2027-02-06T'
const on = { observatory: true, reminders: true, region: 'TW' }
// widgets: how many monitors hand over the same settings. starts: how often the shell starts that day.
const scenarios = [
  { name: 'off', settings: {}, at: newYear + '09:30', reply: [200, RIGHT], expect: { requests: 0, notes: 0, files: 0, answer: '' } },
  { name: 'both-on', settings: on, at: newYear + '09:30', reply: [200, RIGHT], expect: { requests: 1, notes: 1, answer: 'checked' } },
  { name: 'three-monitors', settings: on, at: newYear + '09:30', widgets: 3, starts: 3, reply: [200, RIGHT], expect: { requests: 1, notes: 1, answer: 'checked' } },
  { name: 'text-settings', settings: { observatory: 'true', reminders: 'true' }, at: newYear + '09:30', reply: [200, RIGHT], expect: { requests: 1, notes: 1, answer: 'checked' } },
  { name: 'before-nine', settings: on, at: newYear + '08:59', reply: [200, RIGHT], expect: { requests: 1, notes: 0, answer: 'checked' } },
  { name: 'nine-comes', settings: { reminders: true }, at: newYear + '08:59:58.500', wait: 3500, reply: [200, RIGHT], expect: { requests: 0, notes: 1, answer: '' } },
  { name: 'ordinary-day', settings: on, at: '2026-12-30T10:00', reply: [200, '{"LunarYear":"丙午年，馬","LunarDate":"十一月廿二"}'], expect: { requests: 1, notes: 0, answer: 'checked' } },
  { name: 'other-date', settings: on, at: newYear + '09:30', reply: [200, RIGHT.replace('初一', '初二')], expect: { requests: 1, notes: 1, answer: 'differs' } },
  { name: 'http-500', settings: on, at: newYear + '09:30', starts: 2, reply: [500, RIGHT], expect: { requests: 1, notes: 1, answer: '' } },
  { name: 'bad-json', settings: on, at: newYear + '09:30', reply: [200, '{"LunarYear":'], expect: { requests: 1, notes: 1, answer: '' } },
  { name: 'markup', settings: on, at: newYear + '09:30', reply: [200, '{"LunarYear":"<img src=x>","LunarDate":"<b>正月初一</b>"}'], expect: { requests: 1, notes: 1, answer: '' } },
  { name: 'too-large', settings: on, at: newYear + '09:30', reply: [200, RIGHT + ' '.repeat(20000)], expect: { requests: 1, notes: 1, answer: '' } },
  { name: 'endless', settings: on, at: newYear + '09:30', reply: 'endless', expect: { requests: 1, notes: 1, answer: '' } },
  { name: 'redirect', settings: on, at: newYear + '09:30', reply: 'redirect', expect: { requests: 1, notes: 1, answer: '' } },
  { name: 'timeout', settings: on, at: newYear + '09:30', wait: 6500, reply: 'hang', expect: { requests: 1, notes: 1, answer: '' } },
  { name: 'offline', settings: on, at: newYear + '09:30', offline: true, reply: [200, RIGHT], expect: { requests: 0, notes: 1, answer: '' } },
  { name: 'broken-files', settings: on, at: newYear + '09:30', files: '<b>{{{', reply: [200, RIGHT], expect: { requests: 1, notes: 1, answer: 'checked' } }
]

async function run(s, port) {
  const work = mkdtempSync(join(tmpdir(), 'omaspicious-service-'))
  const state = join(work, 'state', 'omaspicious')
  try {
    mkdirSync(join(work, 'config'))
    for (const name of readdirSync(shell)) if (name !== 'shell.qml') symlinkSync(join(shell, name), join(work, 'config', name))
    // curl as it is, but to the local server: only the address and the protocol change.
    const target = `http://127.0.0.1:${s.offline ? 9 : port}/${s.name}`
    writeFileSync(join(work, 'fetch'), `#!/bin/bash
printf '%s\\n' "$*" >> '${work}/fetches'
args=("\${@/#=https/=http}"); last=$((\${#args[@]} - 1)); args[last]="${target}?\${args[last]#*\\?}"
exec curl "\${args[@]}"\n`, { mode: 0o755 })
    writeFileSync(join(work, 'notify'), `#!/bin/bash\nprintf '%s|' "$@" >> '${work}/notes'; printf '\\n' >> '${work}/notes'\n`, { mode: 0o755 })
    writeFileSync(join(work, 'language'), 'en\n')
    if (s.files) {
      mkdirSync(state, { recursive: true })
      for (const f of ['observatory.json', 'last-reminder']) writeFileSync(join(state, f), s.files)
    }
    writeFileSync(join(work, 'config', 'shell.qml'), `import QtQuick
import Quickshell
ShellRoot {
  property var service: null
  Component.onCompleted: {
    var c = Qt.createComponent("file://${root}/Service.qml")
    if (c.status !== Component.Ready) { console.log("SERVICE broken " + c.errorString()); Qt.quit(); return }
    var began = Date.now()
    service = c.createObject(null, { clock: function() { return new Date(new Date("${s.at}").getTime() + Date.now() - began) }, fetcher: "${work}/fetch", notifier: "${work}/notify" })
    for (var i = 0; i < ${s.widgets || 1}; i++) service.configure(${JSON.stringify(s.settings)})
  }
  Timer { interval: ${s.wait || 1800}; running: true; onTriggered: { console.log("SERVICE answer=" + service.observatory + "."); Qt.quit() } }
}
`)
    let answer = null
    const problems = []
    for (let i = 0; i < (s.starts || 1); i++) {
      const log = await new Promise(done => {
        const p = spawn('quickshell', ['-p', join(work, 'config'), '--no-color'], { env: { ...process.env, XDG_STATE_HOME: join(work, 'state'), OMARCHY_LANGUAGE_FILE: join(work, 'language'), QT_QPA_PLATFORM: 'offscreen', QT_QUICK_BACKEND: 'software', QT_QPA_PLATFORMTHEME: '', QT_STYLE_OVERRIDE: '' } })
        let text = ''
        p.stdout.on('data', d => { text += d }); p.stderr.on('data', d => { text += d })
        const stop = setTimeout(() => p.kill(), 20000)
        p.on('close', () => { clearTimeout(stop); done(text) })
      })
      answer = /SERVICE answer=(\w*)\./.exec(log)?.[1] ?? 'no answer'
      problems.push(...log.split('\n').filter(l => /WARN|ERROR|broken/.test(l) && /omaspicious/i.test(l) && !/before its declaration/.test(l)))
    }
    const lines = f => existsSync(join(work, f)) ? readFileSync(join(work, f), 'utf8').trim().split('\n') : []
    const seen = { requests: (requests[s.name] || []).length, notes: lines('notes').length, answer }
    if ('files' in s.expect) seen.files = existsSync(state) ? readdirSync(state).length : 0
    return { name: s.name, seen, fetches: lines('fetches'), notes: lines('notes'), problems,
      ok: Object.entries(s.expect).every(([k, v]) => seen[k] === v) && !problems.length }
  } finally {
    rmSync(work, { recursive: true, force: true })
  }
}

server.listen(0, '127.0.0.1', async () => {
  const waiting = [...scenarios]
  const results = []
  await Promise.all(Array.from({ length: 6 }, async () => { while (waiting.length) results.push(await run(waiting.shift(), server.address().port)) }))
  results.sort((a, b) => scenarios.findIndex(s => s.name === a.name) - scenarios.findIndex(s => s.name === b.name))
  for (const r of results) console.log(r.ok ? 'ok  ' : 'FAIL', r.name.padEnd(15), JSON.stringify(r.seen), r.ok ? '' : JSON.stringify(scenarios.find(s => s.name === r.name).expect), r.problems.slice(0, 3).join(' '))
  const both = results.find(r => r.name === 'both-on')
  console.log('\ncommand:     ', both.fetches[0])
  console.log('sent:        ', JSON.stringify(requests['both-on']?.[0]))
  console.log('notification:', both.notes[0])
  const failed = results.filter(r => !r.ok).length
  console.log(`\n${results.length - failed} of ${results.length} as expected`)
  server.closeAllConnections(); server.close()
  process.exitCode = failed ? 1 : 0
})
