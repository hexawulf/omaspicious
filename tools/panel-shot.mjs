// Draws the open panel in a separate, temporary Quickshell window and saves pictures of it. It works
// like `omarchy agent look plugin`, which shows only the bar. Your theme, language, settings and bar
// stay as they are: everything is set inside that one process, and its window closes at the end.
//
//   node tools/panel-shot.mjs --date 2027-02-06T07:42 --tab day --lang de --screen 1366x768 --out day.png
//   node tools/panel-shot.mjs --jobs jobs.json --offscreen
//
// --colors light|dark|low or a theme directory. --base is Omarchy's text size (12). --bar top|bottom|left|right.
// A jobs file holds a list of objects with the same names. Without "out" a job is only measured.
import { spawn, execFileSync } from 'node:child_process'
import { existsSync, mkdtempSync, mkdirSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { tmpdir } from 'node:os'

const here = dirname(fileURLToPath(import.meta.url))
const shell = join(process.env.OMARCHY_PATH || '/usr/share/omarchy', 'shell')
const PALETTES = {
  dark: 'background = "#1d2126"\nforeground = "#d9d4c7"\naccent = "#d9d4c7"\nred = "#e0604c"',
  light: 'background = "#f5f1e8"\nforeground = "#24262b"\naccent = "#24262b"\nred = "#b3321f"',
  low: 'background = "#2b303b"\nforeground = "#8f96a3"\naccent = "#8f96a3"\nred = "#8a5a5f"'
}

function parse(argv) {
  const options = {}
  for (let i = 0; i < argv.length; i++) {
    const name = argv[i].replace(/^--/, '')
    if (['offscreen', 'whole', 'closed', 'transparent'].includes(name)) options[name] = true
    else options[name] = argv[++i]
  }
  return options
}

export function prepare(job) {
  const m = /^(\d{4})-(\d\d)-(\d\d)(?:T(\d\d):(\d\d))?$/.exec(job.date || '')
  if (!m) throw new Error('A job needs a date such as 2027-02-06T07:42')
  const [width, height] = (job.screen || '2560x1440').split('x').map(Number)
  const colors = job.colors || 'dark'
  const theme = PALETTES[colors] ? { colors: PALETTES[colors], shell: '' }
    : { colors: readFileSync(join(colors, 'colors.toml'), 'utf8'), shell: existsSync(join(colors, 'shell.toml')) ? readFileSync(join(colors, 'shell.toml'), 'utf8') : '' }
  return { ...job, ...theme, width, height, base: +(job.base || 12), out: job.out ? resolve(job.out) : '', wallpaper: job.wallpaper ? pathToFileURL(resolve(job.wallpaper)).href : '',
    now: { year: +m[1], month: +m[2], day: +m[3], hour: +(m[4] ?? 12), minute: +(m[5] ?? 0) } }
}

// One process per language, because Omarchy reads the language from a file.
export async function shoot(jobs, { offscreen = false, settle = 80, timeout = 300 } = {}) {
  const groups = Map.groupBy(jobs.map((job, i) => ({ ...prepare(job), index: i })), job => job.lang || 'en')
  const results = []
  await Promise.all([...groups].map(([lang, list]) => run(lang, list, results, offscreen, settle, timeout)))
  return results
}

async function run(lang, list, results, offscreen, settle, timeout) {
  const work = mkdtempSync(join(tmpdir(), 'omaspicious-shot-'))
  try {
    mkdirSync(join(work, 'config'))
    for (const name of readdirSync(shell)) if (name !== 'shell.qml') symlinkSync(join(shell, name), join(work, 'config', name))
    for (const job of list) if (job.out) mkdirSync(dirname(job.out), { recursive: true })
    writeFileSync(join(work, 'language'), lang + '\n')
    writeFileSync(join(work, 'jobs.json'), JSON.stringify(list))
    writeFileSync(join(work, 'config', 'shell.qml'), shellQml(work, settle))
    const env = { ...process.env, OMARCHY_LANGUAGE_FILE: join(work, 'language'), QT_QPA_PLATFORMTHEME: '', QT_STYLE_OVERRIDE: '' }
    if (offscreen) Object.assign(env, { QT_QPA_PLATFORM: 'offscreen', QT_QUICK_BACKEND: 'software' })
    const log = await quickshell(work, env, offscreen, timeout)
    const problems = [...new Set(log.split('\n').filter(l => /WARN|ERROR/.test(l) && /omaspicious|SHOT_ERROR/.test(l) && !/before its declaration/.test(l)))]
    for (const line of log.split('\n')) {
      const m = /SHOT (\{.*\})/.exec(line)
      if (m) results.push(JSON.parse(m[1]))
    }
    const got = results.filter(r => list.some(j => j.index === r.index)).length
    if (got !== list.length || problems.length) throw new Error(`${lang}: ${got} of ${list.length} pictures\n${problems.slice(0, 20).join('\n') || log.slice(-3000)}`)
  } finally {
    rmSync(work, { recursive: true, force: true })
  }
}

export function quickshell(work, env, offscreen, timeout) {
  const args = [String(timeout), 'quickshell', '-p', join(work, 'config'), '--no-color']
  if (offscreen) {
    return new Promise((done, fail) => {
      const child = spawn('timeout', args, { env, stdio: ['ignore', 'pipe', 'pipe'] })
      let log = ''
      for (const pipe of [child.stdout, child.stderr]) pipe.on('data', d => { log += d; if (/SHOT_DONE/.test(log)) child.kill() })
      child.on('error', fail)
      child.on('close', () => done(log))
    })
  }
  // Started by Hyprland, so that the window floats and does not take the keyboard.
  const quote = s => `'${String(s).replaceAll("'", `'\\''`)}'`
  const names = ['HOME', 'OMARCHY_PATH', 'OMARCHY_LANGUAGE_FILE', 'QT_QPA_PLATFORMTHEME', 'QT_STYLE_OVERRIDE', 'QSG_RENDER_TIMING'].filter(n => env[n] !== undefined)
  const logFile = join(work, 'log')
  const script = `export ${names.map(n => n + '=' + quote(env[n])).join(' ')}; echo $$ > ${quote(join(work, 'pid'))}; exec timeout ${args.map(quote).join(' ')} > ${quote(logFile)} 2>&1`
  execFileSync('hyprctl', ['dispatch', `hl.dsp.exec_cmd(${JSON.stringify('bash -c ' + quote(script))}, { float = true, no_initial_focus = true })`], { stdio: 'ignore' })
  return new Promise(done => {
    const started = Date.now()
    const timer = setInterval(() => {
      const log = existsSync(logFile) ? readFileSync(logFile, 'utf8') : ''
      if (!/SHOT_DONE|SHOT_ERROR|Failed to load/.test(log) && Date.now() - started < timeout * 1000) return
      clearInterval(timer)
      try { process.kill(+readFileSync(join(work, 'pid'), 'utf8')) } catch { /* already gone */ }
      setTimeout(() => done(log), 200)
    }, 200)
  })
}

const shellQml = (work, settle) => `import QtQuick
import Quickshell
import Quickshell.Io

ShellRoot {
  id: root
  property var jobs: []
  property int at: -1
  property var stage: null
  property bool worked: false

  FloatingWindow {
    id: win
    implicitWidth: 900
    implicitHeight: 1100
    color: "black"
    title: "Omaspicious picture"
    Item { id: host; width: 1; height: 1 }
  }

  FileView { id: file; path: ${JSON.stringify(join(work, 'jobs.json'))}; blockLoading: true }

  // Omarchy reads its own theme files as soon as something uses its colours. The pictures start after that.
  Timer { interval: 700; running: root.stage !== null; onTriggered: root.next() }
  Timer { interval: 50; running: true; onTriggered: {
    root.jobs = JSON.parse(file.text())
    var c = Qt.createComponent(${JSON.stringify(pathToFileURL(join(here, 'harness', 'Stage.qml')).href)})
    if (c.status !== Component.Ready) { console.log("SHOT_ERROR " + c.errorString()); return }
    root.stage = c.createObject(host)
  } }

  Timer { id: settle; interval: ${settle}; onTriggered: root.take() }

  function next() {
    at++
    if (at >= jobs.length) { console.log("SHOT_DONE"); return }
    stage.apply(jobs[at])
    settle.restart()
  }
  function take() {
    // A search or a month is worked out over several frames, and then the card has to grow.
    if (stage.model.worker.running || worked) { worked = stage.model.worker.running; settle.restart(); return }
    var job = jobs[at]
    var result = stage.report()
    result.index = job.index
    result.out = job.out
    if (!job.out) { console.log("SHOT " + JSON.stringify(result)); next(); return }
    // Drawing once lays everything out, even while the window itself is not shown.
    stage.grabToImage(function () { root.save(job) })
  }
  function save(job) {
    var result = stage.report()
    result.index = job.index
    result.out = job.out
    var f = stage.frame()
    stage.grabToImage(function (picture) {
      picture.saveToFile(job.out)
      result.frame = f
      console.log("SHOT " + JSON.stringify(result))
      root.next()
    })
  }
}
`

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { jobs: file, offscreen, ...one } = parse(process.argv.slice(2))
  const jobs = file ? JSON.parse(readFileSync(file, 'utf8')) : [{ out: 'panel.png', ...one }]
  const results = await shoot(jobs, { offscreen })
  for (const r of results.sort((a, b) => a.index - b.index)) {
    if (r.out && !jobs[r.index].whole) {
      const [x, y, w, h] = r.frame.map(Math.round)
      execFileSync('magick', [r.out, '-crop', `${w}x${h}+${x}+${y}`, '+repage', r.out])
    }
    console.log(`${r.out || 'measured'} ${r.width}x${r.height} of ${r.room}${r.compact ? ' compact' : ''}${r.fit < 1 ? ' at ' + r.fit.toFixed(2) : ''}${r.scrolls ? ' SCROLLS' : ''}`)
  }
}
