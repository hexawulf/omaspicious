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
