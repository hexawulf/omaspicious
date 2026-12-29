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
      assert.match(d, /^M-?[\d.]+,-?[\d.]+( [CL]?-?[\d.]+,-?[\d.]+)+ Z$/, `${id}: ${d}`)
      for (const [, x, y] of d.matchAll(/(-?[\d.]+),(-?[\d.]+)/g)) {
        assert.ok(+x >= 0 && +x <= Zodiac.SIZE && Math.abs(+y) <= Zodiac.SIZE, `${id}: ${x},${y}`)
      }
    }
  }
})

test('small sizes use the simple version', () => {
  assert.deepEqual(plain(Zodiac.paths(5, 22)), animals[5].small)
  assert.deepEqual(plain(Zodiac.paths(5, 200)), { half: animals[5].half, cut: animals[5].cut })
  for (const a of animals) assert.ok(a.small.cut.length < a.cut.length, a.id)
})
