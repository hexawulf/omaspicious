.pragma library

// Shared by the panels of all monitors: the animal unfolds the first time the panel opens on a day.
var shownOn = ''

function firstToday(key) {
  if (shownOn === key) return false
  shownOn = key
  return true
}
