.pragma library

// One all-day event as iCalendar text (RFC 5545). The text holds the date and the activity only.

function escapeText(text) {
  return String(text).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r\n|\r|\n/g, '\\n')
}

// Lines hold at most 75 bytes. Three bytes per character is the most outside surrogate pairs,
// so 24 characters are always safe, and a pair is never split.
function fold(line) {
  var out = ''
  while (line.length > 24 && /[^\x20-\x7e]/.test(line) || line.length > 73) {
    var at = /[^\x20-\x7e]/.test(line) ? 24 : 73
    var code = line.charCodeAt(at - 1)
    if (code >= 0xd800 && code <= 0xdbff) at--
    out += line.slice(0, at) + '\r\n '
    line = line.slice(at)
  }
  return out + line
}

function two(number) {
  return (number < 10 ? '0' : '') + number
}

function stamp(date) {
  return '' + date.year + two(date.month) + two(date.day)
}

// event: { date, end, title, note, id, now }
//   end  the day after, because the end of an all-day event is not included
//   now  { year, month, day, hour, minute, second } in UTC
function calendar(event) {
  var now = stamp(event.now) + 'T' + two(event.now.hour) + two(event.now.minute) + two(event.now.second) + 'Z'
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//hexawulf//Omaspicious//EN', 'BEGIN:VEVENT',
    'UID:' + stamp(event.date) + '-' + event.id + '@omaspicious.invalid', 'DTSTAMP:' + now,
    'DTSTART;VALUE=DATE:' + stamp(event.date), 'DTEND;VALUE=DATE:' + stamp(event.end),
    'SUMMARY:' + escapeText(event.title), 'DESCRIPTION:' + escapeText(event.note), 'TRANSP:TRANSPARENT',
    'END:VEVENT', 'END:VCALENDAR'].map(fold).join('\r\n') + '\r\n'
}
