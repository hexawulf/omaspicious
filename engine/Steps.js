.pragma library

// Long work in small steps, so that the panel never misses a frame.
// "work" does one unit and returns true when nothing is left. "now" returns milliseconds.
// Runs for about budgetMs and returns whether the work is finished. It stops early when
// another unit as slow as the slowest so far would not fit.
function run(work, budgetMs, now) {
  var start = now()
  var before = start
  var slowest = 0
  while (!work()) {
    var after = now()
    slowest = Math.max(slowest, after - before)
    before = after
    // A clock that was set back must not turn a step into the whole job.
    if (after < start || after - start + slowest > budgetMs) return false
  }
  return true
}
