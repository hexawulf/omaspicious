import assert from 'node:assert/strict'
import test from 'node:test'
import { engine, plain } from './helpers.mjs'

const Zodiac = engine('Zodiac')
const animals = plain(Zodiac.ANIMALS)
const all = animals.flatMap(a => [[a.id, a.half, a.cut], [`${a.id} small`, a.small.half, a.small.cut]])

test('twelve animals in branch order', () => {
  assert.deepEqual(animals.map(a => a.id), ['rat', 'ox', 'tiger', 'rabbit', 'dragon', 'snake', 'horse', 'goat', 'monkey', 'rooster', 'dog', 'pig'])
})

test('every path is simple, closed, on the right of the fold and inside the box', () => {
  for (const [id, half, cut] of all) {
    assert.ok(half.length && cut.length, id)
    for (const d of [...half, ...cut]) {
      assert.match(d, /^M-?[\d.]+,-?[\d.]+(( [CL]?-?[\d.]+,-?[\d.]+)+|( a[\d.]+,[\d.]+ 0 1 0 -?[\d.]+,0){2}) Z$/, `${id}: ${d}`)
      for (const [, x, y] of d.replace(/a[\d.]+,[\d.]+ 0 1 0 -?[\d.]+,0/g, '').matchAll(/(-?[\d.]+),(-?[\d.]+)/g)) {
        assert.ok(+x >= 0 && +x <= Zodiac.SIZE && Math.abs(+y) <= Zodiac.SIZE, `${id}: ${x},${y}`)
      }
    }
  }
})

test('small sizes use the simple version', () => {
  assert.deepEqual(plain(Zodiac.paths(5, 22)), animals[5].small)
  assert.deepEqual(plain(Zodiac.paths(5, 200)), { half: animals[5].half, cut: animals[5].cut })
  for (const a of animals) assert.ok(a.small.cut.length <= a.cut.length, a.id)
})

// Shapes as lists of points, with straight lines and curves told apart.
const shapes = text => text.split(/(?=M)/).map(shape => [...shape.matchAll(/([MLC])([^MLCZ]+)/g)].map(([, c, n]) => ({ c, n: n.trim().split(/[ ,]/).map(Number) })))

test('outlines are symmetric and have no edge on the fold', () => {
  for (let i = 0; i < 12; i++) {
    for (const px of [22, 240]) {
      const { ink, cut } = Zodiac.outlines(i, px)
      for (const text of [ink, cut]) {
        assert.match(text, /^[MLCZ\d., -]+$/)
        const points = new Map()
        for (const shape of shapes(text)) {
          let before = null
          for (const { c, n } of shape) {
            const at = n.slice(-2)
            assert.ok(!(c === 'L' && before[0] === 0 && at[0] === 0), `${animals[i].id} at ${px} px: edge on the fold at ${before} to ${at}`)
            for (let k = 0; k < n.length; k += 2) {
              const key = `${Math.abs(n[k])},${n[k + 1]}`
              if (n[k]) points.set(key, (points.get(key) || 0) + Math.sign(n[k]))
            }
            before = at
          }
          assert.deepEqual(before, shape[0].n, `${animals[i].id}: open shape`)
        }
        assert.deepEqual([...points].filter(([, sum]) => sum).map(([key]) => key), [], `${animals[i].id} at ${px} px: the sides differ`)
      }
    }
  }
})

test('every outline of an animal runs in the same direction, so that overlaps stay filled', () => {
  const area = shape => shape.flatMap(s => s.n).reduce((sum, _, i, p) => i % 2 ? sum : sum + p[i] * p[(i + 3) % p.length] - p[(i + 2) % p.length] * p[i + 1], 0)
  for (let i = 0; i < 12; i++) for (const px of [22, 240]) {

    for (const shape of shapes(Zodiac.outlines(i, px).ink)) assert.ok(area(shape) > 0, `${animals[i].id} at ${px} px`)
  }
})
