import QtQuick
import Quickshell
import Quickshell.Io
import qs.Commons
import "engine/Almanac.js" as Almanac
import "engine/Glossary.js" as Glossary
import "engine/Observatory.js" as Observatory
import "engine/Reminders.js" as Reminders

// One for the whole shell, however many monitors there are: the optional check with the Hong Kong
// Observatory and the reminders. Both are off until the user switches them on, and then nothing here runs.
Item {
  id: root

  // The bar widgets hand over their settings. All of them hold the same ones.
  property bool checking: false
  property bool reminding: false
  property string region: "TW"

  // Today's answer: "checked", "differs" or nothing.
  readonly property string observatory: !checking || !cache || cache.date !== today ? "" : cache.result === "match" ? "checked" : cache.result === "differs" ? "differs" : ""

  property string today: ""
  property var cache: null
  property string lastReminder: ""
  property bool stateRead: false

  readonly property string folder: (Quickshell.env("XDG_STATE_HOME") || Quickshell.env("HOME") + "/.local/state") + "/omaspicious"
  // Tests point these elsewhere. Nothing in the plugin sets them.
  property var clock: function() { return new Date() }
  property string fetcher: "curl"
  property string notifier: "omarchy-notification-send"

  function configure(settings) {
    var s = settings || {}
    // "omarchy bar set" stores text unless it is called with --json.
    checking = s.observatory === true || s.observatory === "true"
    reminding = s.reminders === true || s.reminders === "true"
    region = ["TW", "HK", "CN"].indexOf(s.region) >= 0 ? s.region : "TW"
    tick()
  }

  function tick() {
    if (!checking && !reminding) {
      timer.stop()
      return
    }
    if (!stateRead) {
      checkFile.reload()
      reminderFile.reload()
      cache = Observatory.readCache(checkFile.text())
      lastReminder = Reminders.readLast(reminderFile.text())
      stateRead = true
    }
    var d = clock()
    var now = { year: d.getFullYear(), month: d.getMonth() + 1, day: d.getDate(), hour: d.getHours() }
    today = Reminders.dateKey(now)
    if (Reminders.isDue(reminding, now, lastReminder)) remind(now)
    if (Observatory.shouldCheck(checking, cache, now) && !request.running) check(now)
    // Every hour on the hour, which is also nine o'clock and midnight. After a sleep it is late by less than that.
    timer.interval = Math.max(1000, 3600000 - (d.getMinutes() * 60 + d.getSeconds()) * 1000 - d.getMilliseconds() + 50)
    timer.restart()
  }

  Timer { id: timer; onTriggered: root.tick() }

  // ---- Reminders
  function remind(now) {
    var list = Reminders.announcements(now, region)
    // Written first: a shell that restarts must not announce the day again.
    lastReminder = today
    write(reminderFile, today + "\n")
    if (!list.length) return
    var lang = Glossary.LANGUAGES.indexOf(I18n.language) >= 0 ? I18n.language : "en"
    var chinese = lang.indexOf("zh") === 0
    var lunar = Almanac.dayFacts({ year: now.year, month: now.month, day: now.day }, { hours: false }).lunar
    var title = list.map(function(e) { return Glossary.chinese(e.name, lang) }).join(chinese ? "、" : ", ")
    var text = list.map(function(e) { return Glossary.pick(e.text, lang) }).join(chinese ? "、" : ", ")
    Util.execArgv([notifier, title, text + (chinese ? "，" : ", ") + Glossary.lunarMonthName(lunar.month, lunar.leap, lang) + Glossary.lunarDayName(lunar.day)])
  }

  // ---- The Observatory. One request a day with the date and nothing else.
  property var asked: null

  function check(now) {
    asked = { year: now.year, month: now.month, day: now.day }
    // -q: the user's own curl settings must not add anything. No redirects.
    request.command = [fetcher, "-q", "--silent", "--proto", "=https", "--max-time", String(Observatory.TIMEOUT_MS / 1000),
      "--max-filesize", String(Observatory.MAX_BYTES), "--user-agent", "Omaspicious", "--write-out", "\n%{http_code}", Observatory.requestUrl(asked)]
    request.running = true
  }

  Process {
    id: request
    stdout: StdioCollector { id: answer }
    onExited: function(code) {
      var body = answer.text
      var cut = body.lastIndexOf("\n")
      var reply = code === 28 ? { error: "timeout" } : code !== 0 ? { error: "offline" }
        : { status: Number(body.slice(cut + 1)), body: body.slice(0, cut) }
      root.finish(Observatory.readReply(reply))
    }
  }

  function finish(reading) {
    var facts = Almanac.dayFacts(asked, { hours: false })
    var result = !reading.ok ? "failed" : Observatory.matches(reading, facts) ? "match" : "differs"
    var text = Observatory.writeCache(asked, result)
    cache = Observatory.readCache(text)
    write(checkFile, text + "\n")
  }

  // ---- Two small files, only for those who use one of the two
  function write(file, text) {
    pending = pending.concat([[file, text]])
    if (!folderMaker.running) folderMaker.running = true
  }
  property var pending: []
  Process {
    id: folderMaker
    command: ["mkdir", "-p", "--", root.folder]
    onExited: {
      var list = root.pending
      root.pending = []
      for (var i = 0; i < list.length; i++) list[i][0].setText(list[i][1])
    }
  }
  FileView { id: checkFile; path: root.folder + "/observatory.json"; preload: false; blockLoading: true; atomicWrites: true; printErrors: false }
  FileView { id: reminderFile; path: root.folder + "/last-reminder"; preload: false; blockLoading: true; atomicWrites: true; printErrors: false }
}
