import assert from 'node:assert/strict'
import test from 'node:test'
import { engine, plain } from './helpers.mjs'

const Glossary = engine('Glossary')
const words = plain(engine('Terms').IDS)
const terms = plain(Glossary.TERMS)
const groups = Object.keys(plain(Glossary.GROUPS))
const filled = value => typeof value === 'string' && value.trim() === value && value.length > 0

test('every engine term has a group and four translations', () => {
  assert.deepEqual(Object.keys(terms).sort(), Object.values(words).sort())
  for (const [id, row] of Object.entries(terms)) {
    assert.equal(row.length, 5, id)
    assert.ok(groups.includes(row[0]), `${id}: group ${row[0]}`)
    row.slice(1).forEach((text, i) => assert.ok(filled(text), `${id}: ${Glossary.LANGUAGES[i]}`))
  }
})

test('zh-CN is exactly the engine word', () => {
  for (const [word, id] of Object.entries(words)) assert.equal(terms[id][2], word)
})

test('only the three markers are in the note group', () => {
  assert.deepEqual(Object.keys(terms).filter(id => terms[id][0] === 'note').sort(), ['none', 'yuShi', 'zhuShi'])
})

test('every group is used and translated', () => {
  for (const [id, row] of Object.entries(plain(Glossary.GROUPS))) {
    assert.ok(row.length === 4 && row.every(filled), id)
    assert.ok(Object.values(terms).some(t => t[0] === id), id)
  }
})

test('scripts do not leak into the wrong language', () => {
  const han = /\p{Script=Han}/u
  const rows = [...Object.values(terms).map(r => r.slice(1)), ...['GROUPS', 'ANIMALS', 'OFFICERS', 'SPIRITS', 'SOLAR_TERMS', 'DIRECTIONS'].flatMap(k => Object.values(plain(Glossary[k])))]
  for (const [tw, cn, en, de] of rows) {
    assert.match(tw, /^\p{Script=Han}+$/u)
    assert.match(cn, /^\p{Script=Han}+$/u)
    assert.ok(!han.test(en + de) && /^[\p{Lu}]/u.test(en) && /^[\p{Lu}]/u.test(de), en + de)
    assert.equal(tw.length, cn.length)
  }
})

test('translations are short enough for a panel column', () => {
  for (const [id, row] of Object.entries(terms)) {
    assert.ok(row[3].length <= 32, `${id}: ${row[3]}`)
    assert.ok(row[4].length <= 34, `${id}: ${row[4]}`)
  }
})

test('name lists are complete', () => {
  const sizes = { STEMS: 10, BRANCHES: 12, ANIMALS: 12, OFFICERS: 12, SPIRITS: 12, SOLAR_TERMS: 24, MONTH_NAMES: 12 }
  for (const [name, size] of Object.entries(sizes)) assert.equal(new Set(plain(Glossary[name]).map(String)).size, size, name)
  assert.equal(Object.keys(plain(Glossary.DIRECTIONS)).length, 8)
})

test('lunar day and month names', () => {
  const days = Array.from({ length: 30 }, (_, i) => Glossary.lunarDayName(i + 1)).join(' ')
  assert.equal(days, '初一 初二 初三 初四 初五 初六 初七 初八 初九 初十 十一 十二 十三 十四 十五 十六 十七 十八 十九 二十 廿一 廿二 廿三 廿四 廿五 廿六 廿七 廿八 廿九 三十')
  assert.equal(Glossary.lunarMonthName(1, false, 'zh-TW'), '正月')
  assert.equal(Glossary.lunarMonthName(5, true, 'zh-TW'), '閏五月')
  assert.equal(Glossary.lunarMonthName(12, true, 'zh-CN'), '闰腊月')
  assert.equal(Glossary.lunarMonthName(12, false, 'en'), '臘月')
})

test('an unknown language or term is safe', () => {
  assert.equal(Glossary.term('kaiShi', 'fr'), 'Open for business')
  assert.equal(Glossary.termChinese('kaiShi', 'fr'), '開市')
  for (const id of ['nope', 'constructor', '__proto__', undefined]) {
    assert.equal(Glossary.term(id, 'en'), '')
    assert.equal(Glossary.termChinese(id, 'en'), '')
    assert.equal(Glossary.group(id), '')
  }
})

test('medical terms are marked', () => {
  for (const id of ['zhiBing', 'zhenJiu', 'qiuYi', 'qiuYiLiaoBing']) assert.equal(Glossary.isMedical(id), true)
  assert.equal(Glossary.isMedical('kaiShi'), false)
})

test('歸岫 is in no subject group, because its meaning is not confirmed', () => {
  assert.equal(Glossary.group('guiXiu'), 'other')
  assert.deepEqual(Object.keys(terms).filter(id => terms[id][0] === 'other'), ['guiXiu'])
})
