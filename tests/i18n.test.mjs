import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

const read = code => JSON.parse(readFileSync(new URL(`../i18n/${code}.json`, import.meta.url)))
const en = read('en')
const holes = text => (text.match(/%\d/g) || []).sort().join()

for (const code of ['zh-TW', 'zh-CN', 'de']) {
  test(`${code} has every string with the same placeholders`, () => {
    const other = read(code)
    assert.deepEqual(Object.keys(other), Object.keys(en))
    for (const key of Object.keys(en)) {
      const a = en[key]
      const b = other[key]
      assert.equal(typeof a, typeof b, key)
      const texts = typeof b === 'string' ? [b] : Object.values(b)
      for (const text of texts) assert.equal(holes(text), holes(typeof a === 'string' ? a : a.other), key)
      if (typeof b === 'object') assert.deepEqual(Object.keys(b), code === 'de' ? ['one', 'other'] : ['other'], key)
    }
  })
}

// "春天開始，09:46": full-width punctuation in Chinese text, and no space after it.
const wrong = /[，。、：；！？」”]\s|\p{Script=Han}\s*[,;:!?()]|[,;:!?()]\s*\p{Script=Han}|\p{Script=Han}\./u

test('Chinese texts use full-width punctuation without a space', async () => {
  const { engine, plain } = await import('./helpers.mjs')
  const words = value => typeof value === 'string' ? [value] : value && typeof value === 'object' ? Object.values(value).flatMap(words) : []
  const texts = [...words(read('zh-TW')), ...words(read('zh-CN'))]
  for (const list of ['FESTIVALS', 'CUSTOMS']) for (const e of plain(engine('Festivals')[list])) texts.push(...e.name, e.text[0], e.text[1])
  assert.ok(texts.length > 200)
  assert.deepEqual(texts.filter(text => wrong.test(text)), [])
  for (const bad of ['春天開始, 09:46', '春天開始， 09:46', '宜:']) assert.match(bad, wrong)
})
