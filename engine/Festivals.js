.pragma library

// Festivals and New Year customs by lunar date.
// name: zh-TW, zh-CN. text: zh-TW, zh-CN, en, de.
// regions: where the entry is shown. day 0 means the last day of the lunar month.

var REGIONS = ['TW', 'HK', 'CN']

var FESTIVALS = [
  { id: 'newYear', month: 1, day: 1, name: ['春節', '春节'], text: ['農曆新年', '农历新年', 'New Year\'s Day', 'Neujahrstag'] },
  { id: 'jadeEmperor', month: 1, day: 9, regions: ['TW'], name: ['天公生', '天公生'], text: ['玉皇大帝誕辰', '玉皇大帝诞辰', 'Jade Emperor\'s birthday', 'Geburtstag des Jadekaisers'] },
  { id: 'lantern', month: 1, day: 15, name: ['元宵節', '元宵节'], text: ['賞燈吃元宵', '赏灯吃元宵', 'Lantern Festival', 'Laternenfest'] },
  { id: 'earthGod', month: 2, day: 2, regions: ['TW'], name: ['土地公生', '土地公生'], text: ['福德正神誕辰', '福德正神诞辰', 'Earth God\'s birthday', 'Geburtstag des Erdgottes'] },
  { id: 'dragonHead', month: 2, day: 2, regions: ['CN'], name: ['龍抬頭', '龙抬头'], text: ['春耕開始', '春耕开始', 'The dragon raises its head', 'Der Drache hebt den Kopf'] },
  { id: 'mazu', month: 3, day: 23, regions: ['TW', 'HK'], name: ['媽祖生', '妈祖生'], text: ['天后誕辰', '天后诞辰', 'Mazu\'s birthday', 'Geburtstag der Mazu'] },
  { id: 'buddha', month: 4, day: 8, regions: ['TW', 'HK'], name: ['佛誕', '佛诞'], text: ['浴佛節', '浴佛节', 'Buddha\'s birthday', 'Buddhas Geburtstag'] },
  { id: 'dragonBoat', month: 5, day: 5, name: ['端午節', '端午节'], text: ['划龍舟吃粽子', '划龙舟吃粽子', 'Dragon Boat Festival', 'Drachenbootfest'] },
  { id: 'qixi', month: 7, day: 7, name: ['七夕', '七夕'], text: ['牛郎織女相會', '牛郎织女相会', 'Lovers\' festival', 'Fest der Liebenden'] },
  { id: 'ghost', month: 7, day: 15, name: ['中元節', '中元节'], text: ['普渡祭祖', '普渡祭祖', 'Ghost Festival', 'Geisterfest'] },
  { id: 'midAutumn', month: 8, day: 15, name: ['中秋節', '中秋节'], text: ['賞月吃月餅', '赏月吃月饼', 'Mid-Autumn Festival', 'Mondfest'] },
  { id: 'doubleNinth', month: 9, day: 9, name: ['重陽節', '重阳节'], text: ['登高敬老', '登高敬老', 'Double Ninth Festival', 'Doppelneun-Fest'] },
  { id: 'laba', month: 12, day: 8, name: ['臘八節', '腊八节'], text: ['喝臘八粥', '喝腊八粥', 'Laba porridge day', 'Tag des Laba-Breis'] },
  { id: 'yearEve', month: 12, day: 0, name: ['除夕', '除夕'], text: ['吃年夜飯', '吃年夜饭', 'Reunion dinner', 'Festessen der Familie'] }
]

// The timeline of the New Year tab. "last" and "term" entries have no fixed lunar day.
var CUSTOMS = [
  { id: 'laba', month: 12, day: 8, regions: ['CN'], name: ['臘八節', '腊八节'], text: ['喝臘八粥', '喝腊八粥', 'Eat Laba porridge', 'Laba-Brei essen'] },
  { id: 'weiya', month: 12, day: 16, regions: ['TW'], name: ['尾牙', '尾牙'], text: ['年終宴請員工', '年终宴请员工', 'Year-end banquet', 'Jahresabschlussessen'] },
  { id: 'kitchenGod', month: 12, day: 23, regions: ['CN'], name: ['小年', '小年'], text: ['祭灶，北方習俗', '祭灶，北方习俗', 'Send off the Kitchen God (north)', 'Abschied des Küchengotts (Norden)'] },
  { id: 'kitchenGod', month: 12, day: 24, regions: ['TW'], name: ['送神', '送神'], text: ['送灶神上天', '送灶神上天', 'Send off the Kitchen God', 'Abschied des Küchengotts'] },
  { id: 'kitchenGod', month: 12, day: 24, regions: ['HK'], name: ['謝灶', '谢灶'], text: ['送灶神上天', '送灶神上天', 'Send off the Kitchen God', 'Abschied des Küchengotts'] },
  { id: 'cleaning', month: 12, day: 28, regions: ['HK'], name: ['年廿八', '年廿八'], text: ['洗邋遢，大掃除', '洗邋遢，大扫除', 'Clean the house', 'Großer Hausputz'] },
  { id: 'lichun', term: 3, regions: ['TW', 'HK', 'CN'], name: ['立春', '立春'], text: ['春天開始', '春天开始', 'Spring begins', 'Frühlingsbeginn'] },
  { id: 'yearEve', month: 12, day: 0, regions: ['TW', 'HK', 'CN'], name: ['除夕', '除夕'], text: ['吃年夜飯', '吃年夜饭', 'Reunion dinner', 'Festessen der Familie'] },
  { id: 'newYear', month: 1, day: 1, regions: ['TW', 'HK', 'CN'], name: ['春節', '春节'], text: ['拜年', '拜年', 'New Year\'s Day', 'Neujahrstag'] },
  { id: 'secondDay', month: 1, day: 2, regions: ['TW', 'CN'], name: ['初二', '初二'], text: ['回娘家', '回娘家', 'Visit the wife\'s family', 'Besuch bei der Familie der Frau'] },
  { id: 'secondDay', month: 1, day: 2, regions: ['HK'], name: ['開年', '开年'], text: ['吃開年飯', '吃开年饭', 'Opening meal of the year', 'Erstes Festmahl des Jahres'] },
  { id: 'redMouth', month: 1, day: 3, regions: ['HK'], name: ['赤口', '赤口'], text: ['不宜拜年', '不宜拜年', 'Stay home, avoid quarrels', 'Zu Hause bleiben, Streit meiden'] },
  { id: 'godsReturn', month: 1, day: 4, regions: ['TW'], name: ['接神', '接神'], text: ['迎接眾神回人間', '迎接众神回人间', 'Welcome the gods back', 'Rückkehr der Götter'] },
  { id: 'wealthGod', month: 1, day: 5, regions: ['TW', 'CN'], name: ['初五', '初五'], text: ['迎財神', '迎财神', 'Welcome the God of Wealth', 'Empfang des Reichtumsgottes'] },
  { id: 'everyone', month: 1, day: 7, regions: ['HK', 'CN'], name: ['人日', '人日'], text: ['眾人生日', '众人生日', 'Everyone\'s birthday', 'Geburtstag aller Menschen'] },
  { id: 'jadeEmperor', month: 1, day: 9, regions: ['TW'], name: ['天公生', '天公生'], text: ['玉皇大帝誕辰', '玉皇大帝诞辰', 'Jade Emperor\'s birthday', 'Geburtstag des Jadekaisers'] },
  { id: 'lantern', month: 1, day: 15, regions: ['TW', 'HK', 'CN'], name: ['元宵節', '元宵节'], text: ['賞燈吃元宵', '赏灯吃元宵', 'Lantern Festival', 'Laternenfest'] }
]

function region(value) {
  return REGIONS.indexOf(value) >= 0 ? value : 'TW'
}

// The festivals of one day. A leap month does not repeat them.
function festivalsOf(facts, regionCode) {
  var where = region(regionCode)
  var found = []
  if (facts.lunar.leap) return found
  for (var i = 0; i < FESTIVALS.length; i++) {
    var f = FESTIVALS[i]
    if (f.month !== facts.lunar.month || (f.regions && f.regions.indexOf(where) < 0)) continue
    if ((f.day || facts.lunar.monthDays) === facts.lunar.day) found.push(f)
  }
  return found
}
