.pragma library

// Colours mixed from the three that a theme gives us. Colours are { r, g, b } from 0 to 1.

function mix(top, bottom, share) {
  return { r: top.r * share + bottom.r * (1 - share), g: top.g * share + bottom.g * (1 - share), b: top.b * share + bottom.b * (1 - share) }
}

function luminance(c) {
  var part = function (v) { return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4) }
  return 0.2126 * part(c.r) + 0.7152 * part(c.g) + 0.0722 * part(c.b)
}

// WCAG contrast, from 1 to 21.
function contrast(a, b) {
  var x = luminance(a)
  var y = luminance(b)
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)
}

// The quiet text colour: two thirds of the way to the text colour, or as much more as
// a theme with little contrast needs to stay readable.
function quiet(text, background) {
  for (var share = 0.66; share < 1; share += 0.02) {
    var c = mix(text, background, share)
    if (contrast(c, background) >= 4.5) return c
  }
  return text
}

// Text on a filled seal: the background colour, as if cut out, unless the other is easier to read.
function on(fill, background, text) {
  return contrast(background, fill) >= 4.5 || contrast(background, fill) >= contrast(text, fill) ? background : text
}
