.pragma library

// Every almanac word in the four languages of the panel. Order: zh-TW, zh-CN, en, de.
// The zh-CN form of a term is exactly the word the engine uses.

var LANGUAGES = ['zh-TW', 'zh-CN', 'en', 'de']

var GROUPS = {
  home: ['居家生活', '居家生活', 'Home and daily life', 'Haus und Alltag'],
  business: ['事業財務', '事业财务', 'Business and money', 'Geschäft und Geld'],
  family: ['婚嫁家庭', '婚嫁家庭', 'Marriage and family', 'Ehe und Familie'],
  travel: ['出行', '出行', 'Travel', 'Reisen'],
  worship: ['祭祀祈福', '祭祀祈福', 'Worship', 'Kult und Gebet'],
  building: ['建築修造', '建筑修造', 'Building', 'Bauen'],
  farming: ['農林漁牧', '农林渔牧', 'Farming and crafts', 'Landwirtschaft und Handwerk'],
  funeral: ['喪葬', '丧葬', 'Funerals', 'Bestattung'],
  other: ['其他', '其他', 'Other', 'Sonstiges'],
  note: ['註記', '注记', 'Notes', 'Hinweise']
}

// id: [group, zh-TW, zh-CN, en, de]
var TERMS = {
  jiSi: ['worship', '祭祀', '祭祀', 'Honour ancestors and gods', 'Ahnen und Götter ehren'],
  qiFu: ['worship', '祈福', '祈福', 'Pray for blessings', 'Um Segen bitten'],
  qiuSi: ['family', '求嗣', '求嗣', 'Pray for children', 'Um Kinder bitten'],
  kaiGuang: ['worship', '開光', '开光', 'Consecrate a statue', 'Götterfigur weihen'],
  suHui: ['worship', '塑繪', '塑绘', 'Sculpt or paint sacred images', 'Götterbilder gestalten'],
  qiJiao: ['worship', '齊醮', '齐醮', 'Hold a Taoist rite', 'Taoistisches Ritual abhalten'],
  zhaiJiao: ['worship', '齋醮', '斋醮', 'Hold a Taoist rite', 'Taoistisches Ritual abhalten'],
  muYu: ['home', '沐浴', '沐浴', 'Bathe and purify', 'Rituell baden'],
  chouShen: ['worship', '酬神', '酬神', 'Thank the gods', 'Den Göttern danken'],
  zaoMiao: ['worship', '造廟', '造庙', 'Build a temple', 'Tempel bauen'],
  siZhao: ['worship', '祀灶', '祀灶', 'Honour the Kitchen God', 'Den Küchengott ehren'],
  fenXiang: ['worship', '焚香', '焚香', 'Burn incense', 'Räucherwerk anzünden'],
  xieTu: ['worship', '謝土', '谢土', 'Thank the earth gods', 'Den Erdgöttern danken'],
  chuHuo: ['worship', '出火', '出火', 'Move the household altar', 'Hausaltar umstellen'],
  diaoKe: ['farming', '雕刻', '雕刻', 'Carve', 'Schnitzen und gravieren'],
  jiaQu: ['family', '嫁娶', '嫁娶', 'Marry', 'Heiraten'],
  dingHun: ['family', '訂婚', '订婚', 'Get engaged', 'Sich verloben'],
  naCai: ['family', '納采', '纳采', 'Send betrothal gifts', 'Brautgeschenke senden'],
  wenMing: ['family', '問名', '问名', 'Match birth details', 'Geburtsdaten abgleichen'],
  naXu: ['family', '納婿', '纳婿', 'Welcome a live-in son-in-law', 'Schwiegersohn aufnehmen'],
  guiNing: ['family', '歸寧', '归宁', 'Bride visits her parents', 'Braut besucht ihre Eltern'],
  anChuang: ['home', '安床', '安床', 'Set up a bed', 'Bett aufstellen'],
  heZhang: ['home', '合帳', '合帐', 'Make bed curtains', 'Bettvorhänge nähen'],
  guanJi: ['family', '冠笄', '冠笄', 'Coming-of-age ceremony', 'Volljährigkeit feiern'],
  dingMeng: ['family', '訂盟', '订盟', 'Agree on a betrothal', 'Verlobung vereinbaren'],
  jinRenKou: ['family', '進人口', '进人口', 'Welcome a new household member', 'Neues Haushaltsmitglied aufnehmen'],
  caiYi: ['home', '裁衣', '裁衣', 'Make clothes', 'Kleidung schneidern'],
  wanMian: ['home', '挽面', '挽面', 'Thread facial hair', 'Gesichtshaar zupfen'],
  kaiRong: ['home', '開容', '开容', 'Groom the bride\'s face', 'Gesicht der Braut pflegen'],
  xiuFen: ['funeral', '修墳', '修坟', 'Repair a grave', 'Grab ausbessern'],
  qiZuan: ['funeral', '啟攢', '启钻', 'Exhume for reburial', 'Zur Umbettung exhumieren'],
  poTu: ['funeral', '破土', '破土', 'Break ground for a grave', 'Grab ausheben'],
  anZang: ['funeral', '安葬', '安葬', 'Bury', 'Bestatten'],
  liBei: ['funeral', '立碑', '立碑', 'Set up a gravestone', 'Grabstein setzen'],
  chengFu: ['funeral', '成服', '成服', 'Put on mourning clothes', 'Trauerkleidung anlegen'],
  chuFu: ['funeral', '除服', '除服', 'End mourning', 'Trauerkleidung ablegen'],
  kaiShengFen: ['funeral', '開生墳', '开生坟', 'Prepare one\'s own grave', 'Eigenes Grab vorbereiten'],
  heShouMu: ['funeral', '合壽木', '合寿木', 'Make a coffin in advance', 'Sarg im Voraus bauen'],
  ruLian: ['funeral', '入殮', '入殓', 'Place in the coffin', 'Einsargen'],
  yiJiu: ['funeral', '移柩', '移柩', 'Move the coffin', 'Sarg überführen'],
  puDu: ['worship', '普渡', '普渡', 'Feed wandering spirits', 'Wandernde Geister speisen'],
  ruZhai: ['home', '入宅', '入宅', 'Move into a home', 'Neues Zuhause beziehen'],
  anXiang: ['worship', '安香', '安香', 'Set up a household altar', 'Hausaltar einrichten'],
  anMen: ['building', '安門', '安门', 'Install a door', 'Tür einbauen'],
  xiuZao: ['building', '修造', '修造', 'Build and renovate', 'Bauen und renovieren'],
  qiJi: ['building', '起基', '起基', 'Lay foundations', 'Fundament legen'],
  dongTu: ['building', '動土', '动土', 'Break ground', 'Ersten Spatenstich setzen'],
  shangLiang: ['building', '上樑', '上梁', 'Raise the roof beam', 'Firstbalken setzen'],
  shuZhu: ['building', '豎柱', '竖柱', 'Erect pillars', 'Säulen aufstellen'],
  kaiJing: ['building', '開井開池', '开井开池', 'Dig wells and ponds', 'Brunnen und Teiche graben'],
  zuoBei: ['farming', '作陂放水', '作陂放水', 'Dam and release water', 'Wasser stauen und ablassen'],
  chaiXie: ['building', '拆卸', '拆卸', 'Dismantle', 'Abbauen und zerlegen'],
  poWu: ['building', '破屋', '破屋', 'Demolish a house', 'Haus abreißen'],
  huaiYuan: ['building', '壞垣', '坏垣', 'Pull down a wall', 'Mauer einreißen'],
  buYuan: ['building', '補垣', '补垣', 'Mend a wall', 'Mauer ausbessern'],
  faMuZuoLiang: ['building', '伐木作樑', '伐木做梁', 'Cut timber for beams', 'Holz für Balken schlagen'],
  zuoZhao: ['home', '作灶', '作灶', 'Install a stove', 'Herd einbauen'],
  jieChu: ['home', '解除', '解除', 'Cleanse the home', 'Haus rituell reinigen'],
  kaiZhuYan: ['building', '開柱眼', '开柱眼', 'Cut pillar joints', 'Zapfenlöcher schlagen'],
  chuanPing: ['building', '穿屏扇架', '穿屏扇架', 'Assemble the house frame', 'Holzrahmen zusammensetzen'],
  gaiWuHeJi: ['building', '蓋屋合脊', '盖屋合脊', 'Finish the roof', 'Dach fertigstellen'],
  kaiCe: ['building', '開廁', '开厕', 'Build a toilet', 'Toilette bauen'],
  zaoCang: ['building', '造倉', '造仓', 'Build a storehouse', 'Speicher bauen'],
  saiXue: ['home', '塞穴', '塞穴', 'Block up burrows', 'Tierlöcher verschließen'],
  pingZhi: ['building', '平治道塗', '平治道涂', 'Level a road', 'Weg ebnen'],
  zaoQiao: ['building', '造橋', '造桥', 'Build a bridge', 'Brücke bauen'],
  zuoCe: ['building', '作廁', '作厕', 'Build a toilet', 'Toilette bauen'],
  zhuDi: ['building', '築堤', '筑堤', 'Build a dyke', 'Deich bauen'],
  kaiChi: ['building', '開池', '开池', 'Dig a pond', 'Teich anlegen'],
  faMu: ['farming', '伐木', '伐木', 'Fell trees', 'Bäume fällen'],
  kaiQu: ['building', '開渠', '开渠', 'Dig a channel', 'Kanal graben'],
  jueJing: ['building', '掘井', '掘井', 'Dig a well', 'Brunnen graben'],
  saoShe: ['home', '掃舍', '扫舍', 'Clean the house', 'Hausputz machen'],
  fangShui: ['farming', '放水', '放水', 'Let in water', 'Wasser einleiten'],
  zaoWu: ['building', '造屋', '造屋', 'Build a house', 'Haus bauen'],
  heJi: ['building', '合脊', '合脊', 'Close the roof ridge', 'Dachfirst schließen'],
  zaoChuChou: ['farming', '造畜稠', '造畜稠', 'Build an animal pen', 'Stall bauen'],
  xiuMen: ['building', '修門', '修门', 'Repair a door', 'Tür reparieren'],
  dingSang: ['building', '定磉', '定磉', 'Set column bases', 'Säulenbasen setzen'],
  zuoLiang: ['building', '作樑', '作梁', 'Make roof beams', 'Dachbalken fertigen'],
  xiuShi: ['building', '修飾垣牆', '修饰垣墙', 'Plaster and paint walls', 'Mauern verputzen'],
  jiaMa: ['building', '架馬', '架马', 'Set up work trestles', 'Arbeitsböcke aufstellen'],
  kaiShi: ['business', '開市', '开市', 'Open for business', 'Geschäft eröffnen'],
  guaBian: ['business', '掛匾', '挂匾', 'Hang a shop sign', 'Ladenschild aufhängen'],
  naChai: ['business', '納財', '纳财', 'Collect money', 'Geld einnehmen'],
  qiuCai: ['business', '求財', '求财', 'Seek wealth', 'Um Wohlstand bemühen'],
  kaiCang: ['business', '開倉', '开仓', 'Open the storehouse', 'Lager öffnen'],
  maiChe: ['business', '買車', '买车', 'Buy a vehicle', 'Fahrzeug kaufen'],
  zhiChan: ['business', '置產', '置产', 'Buy property', 'Immobilie kaufen'],
  guYong: ['business', '僱傭', '雇佣', 'Hire staff', 'Personal einstellen'],
  chuHuoCai: ['business', '出貨財', '出货财', 'Ship goods and pay out', 'Waren und Geld ausgeben'],
  anJiXie: ['business', '安機械', '安机械', 'Install machinery', 'Maschinen aufstellen'],
  zaoCheQi: ['farming', '造車器', '造车器', 'Build vehicles', 'Fahrzeuge bauen'],
  jingLuo: ['farming', '經絡', '经络', 'Set up looms or machines', 'Webstuhl oder Maschine aufstellen'],
  yunNiang: ['farming', '醞釀', '酝酿', 'Brew and ferment', 'Brauen und gären'],
  zuoRan: ['farming', '作染', '作染', 'Dye cloth', 'Stoff färben'],
  guZhu: ['farming', '鼓鑄', '鼓铸', 'Cast metal', 'Metall gießen'],
  zaoChuan: ['farming', '造船', '造船', 'Build a boat', 'Boot bauen'],
  geMi: ['farming', '割蜜', '割蜜', 'Harvest honey', 'Honig ernten'],
  zaiZhong: ['farming', '栽種', '栽种', 'Plant', 'Pflanzen'],
  quYu: ['farming', '取漁', '取渔', 'Fish', 'Fischen'],
  jieWang: ['farming', '結網', '结网', 'Make nets', 'Netze knüpfen'],
  muYang: ['farming', '牧養', '牧养', 'Raise livestock', 'Vieh halten'],
  anDuiWei: ['farming', '安碓磑', '安碓磑', 'Set up a mill', 'Mühle aufstellen'],
  xiYi: ['family', '習藝', '习艺', 'Learn a trade', 'Handwerk erlernen'],
  ruXue: ['family', '入學', '入学', 'Start school', 'Schule beginnen'],
  liFa: ['home', '理髮', '理发', 'Get a haircut', 'Haare schneiden'],
  tanBing: ['family', '探病', '探病', 'Visit the sick', 'Kranke besuchen'],
  jianGui: ['business', '見貴', '见贵', 'Meet someone influential', 'Einflussreiche treffen'],
  chengChuan: ['travel', '乘船', '乘船', 'Travel by boat', 'Mit dem Schiff reisen'],
  duShui: ['travel', '渡水', '渡水', 'Cross water', 'Gewässer überqueren'],
  zhenJiu: ['home', '針灸', '针灸', 'Have acupuncture', 'Akupunktur erhalten'],
  chuXing: ['travel', '出行', '出行', 'Travel', 'Verreisen'],
  yiXi: ['home', '移徙', '移徙', 'Relocate', 'Umziehen'],
  fenJu: ['family', '分居', '分居', 'Set up separate households', 'Haushalt teilen'],
  tiTou: ['home', '剃頭', '剃头', 'Shave the head', 'Kopf rasieren'],
  zhengShou: ['home', '整手足甲', '整手足甲', 'Trim nails', 'Nägel schneiden'],
  naChu: ['farming', '納畜', '纳畜', 'Buy livestock', 'Vieh anschaffen'],
  buZhuo: ['farming', '捕捉', '捕捉', 'Catch pests', 'Schädlinge fangen'],
  tianLie: ['farming', '畋獵', '畋猎', 'Hunt', 'Jagen'],
  jiaoNiuMa: ['farming', '教牛馬', '教牛马', 'Train oxen and horses', 'Ochsen und Pferde abrichten'],
  huiQinYou: ['family', '會親友', '会亲友', 'See family and friends', 'Familie und Freunde treffen'],
  fuRen: ['business', '赴任', '赴任', 'Start a new post', 'Neue Stelle antreten'],
  qiuYi: ['home', '求醫', '求医', 'See a doctor', 'Arzt aufsuchen'],
  zhiBing: ['home', '治病', '治病', 'Start treatment', 'Behandlung beginnen'],
  ciSong: ['business', '詞訟', '词讼', 'Go to court', 'Vor Gericht gehen'],
  qiJiDongTu: ['building', '起基動土', '起基动土', 'Break ground and lay foundations', 'Baugrund ausheben'],
  poWuHuaiYuan: ['building', '破屋壞垣', '破屋坏垣', 'Demolish house and walls', 'Haus und Mauern abreißen'],
  gaiWu: ['building', '蓋屋', '盖屋', 'Put on a roof', 'Dach decken'],
  zaoCangKu: ['building', '造倉庫', '造仓库', 'Build a warehouse', 'Lagerhaus bauen'],
  liQuanJiaoYi: ['business', '立券交易', '立券交易', 'Sign contracts and trade', 'Verträge und Handel abschließen'],
  jiaoYi: ['business', '交易', '交易', 'Trade', 'Handel treiben'],
  liQuan: ['business', '立券', '立券', 'Sign a contract', 'Vertrag schließen'],
  anJi: ['business', '安機', '安机', 'Install a machine', 'Maschine aufstellen'],
  huiYou: ['family', '會友', '会友', 'Meet friends', 'Freunde treffen'],
  qiuYiLiaoBing: ['home', '求醫療病', '求医疗病', 'Seek medical treatment', 'Sich behandeln lassen'],
  zhuShi: ['note', '諸事不宜', '诸事不宜', 'Avoid major undertakings', 'Größere Vorhaben meiden'],
  yuShi: ['note', '餘事勿取', '馀事勿取', 'And nothing else', 'Und sonst nichts'],
  xingSang: ['funeral', '行喪', '行丧', 'Hold a funeral', 'Trauerfeier abhalten'],
  duanYi: ['home', '斷蟻', '断蚁', 'Get rid of termites', 'Termiten bekämpfen'],
  guiXiu: ['other', '歸岫', '归岫', 'Return to the hills', 'In die Berge zurückkehren'],
  none: ['note', '無', '无', 'Nothing listed', 'Kein Eintrag']
}

// These carry the line "Folk custom, not medical advice".
var MEDICAL = ['zhiBing', 'zhenJiu', 'qiuYi', 'qiuYiLiaoBing']

// Calendar names, by the index that Almanac.dayFacts() returns.
var STEMS = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸']
var BRANCHES = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥']

var ANIMALS = [
  ['鼠', '鼠', 'Rat', 'Ratte'], ['牛', '牛', 'Ox', 'Büffel'], ['虎', '虎', 'Tiger', 'Tiger'], ['兔', '兔', 'Rabbit', 'Hase'],
  ['龍', '龙', 'Dragon', 'Drache'], ['蛇', '蛇', 'Snake', 'Schlange'], ['馬', '马', 'Horse', 'Pferd'], ['羊', '羊', 'Goat', 'Ziege'],
  ['猴', '猴', 'Monkey', 'Affe'], ['雞', '鸡', 'Rooster', 'Hahn'], ['狗', '狗', 'Dog', 'Hund'], ['豬', '猪', 'Pig', 'Schwein']
]

// 建除十二神, the twelve day officers
var OFFICERS = [
  ['建', '建', 'Establish', 'Gründen'], ['除', '除', 'Remove', 'Entfernen'], ['滿', '满', 'Full', 'Fülle'],
  ['平', '平', 'Balance', 'Ausgleich'], ['定', '定', 'Settle', 'Festigen'], ['執', '执', 'Hold', 'Halten'],
  ['破', '破', 'Break', 'Brechen'], ['危', '危', 'Danger', 'Gefahr'], ['成', '成', 'Success', 'Gelingen'],
  ['收', '收', 'Receive', 'Empfangen'], ['開', '开', 'Open', 'Öffnen'], ['閉', '闭', 'Close', 'Schließen']
]

// 黃道黑道十二神, the spirits of the day and of the hour
var SPIRITS = [
  ['青龍', '青龙', 'Green Dragon', 'Grüner Drache'], ['明堂', '明堂', 'Bright Hall', 'Helle Halle'],
  ['天刑', '天刑', 'Heavenly Punishment', 'Himmelsstrafe'], ['朱雀', '朱雀', 'Vermilion Bird', 'Roter Vogel'],
  ['金匱', '金匮', 'Golden Coffer', 'Goldene Truhe'], ['天德', '天德', 'Heavenly Virtue', 'Himmelstugend'],
  ['白虎', '白虎', 'White Tiger', 'Weißer Tiger'], ['玉堂', '玉堂', 'Jade Hall', 'Jadehalle'],
  ['天牢', '天牢', 'Heavenly Prison', 'Himmelskerker'], ['玄武', '玄武', 'Black Tortoise', 'Schwarze Schildkröte'],
  ['司命', '司命', 'Lord of Destiny', 'Herr des Schicksals'], ['勾陳', '勾陈', 'Curved Array', 'Gebogene Reihe']
]

// Index 0 is the winter solstice.
var SOLAR_TERMS = [
  ['冬至', '冬至', 'Winter Solstice', 'Wintersonnenwende'], ['小寒', '小寒', 'Lesser Cold', 'Kleine Kälte'],
  ['大寒', '大寒', 'Greater Cold', 'Große Kälte'], ['立春', '立春', 'Spring begins', 'Frühlingsbeginn'],
  ['雨水', '雨水', 'Rain Water', 'Regenwasser'], ['驚蟄', '惊蛰', 'Insects awaken', 'Erwachen der Insekten'],
  ['春分', '春分', 'Spring Equinox', 'Frühlings-Tagundnachtgleiche'], ['清明', '清明', 'Clear and Bright', 'Klar und hell'],
  ['穀雨', '谷雨', 'Grain Rain', 'Saatregen'], ['立夏', '立夏', 'Summer begins', 'Sommerbeginn'],
  ['小滿', '小满', 'Lesser Fullness', 'Kleine Fülle'], ['芒種', '芒种', 'Grain in Ear', 'Ähren mit Grannen'],
  ['夏至', '夏至', 'Summer Solstice', 'Sommersonnenwende'], ['小暑', '小暑', 'Lesser Heat', 'Kleine Hitze'],
  ['大暑', '大暑', 'Greater Heat', 'Große Hitze'], ['立秋', '立秋', 'Autumn begins', 'Herbstbeginn'],
  ['處暑', '处暑', 'Heat ends', 'Ende der Hitze'], ['白露', '白露', 'White Dew', 'Weißer Tau'],
  ['秋分', '秋分', 'Autumn Equinox', 'Herbst-Tagundnachtgleiche'], ['寒露', '寒露', 'Cold Dew', 'Kalter Tau'],
  ['霜降', '霜降', 'Frost falls', 'Reif fällt'], ['立冬', '立冬', 'Winter begins', 'Winterbeginn'],
  ['小雪', '小雪', 'Lesser Snow', 'Kleiner Schnee'], ['大雪', '大雪', 'Greater Snow', 'Großer Schnee']
]

var DIRECTIONS = {
  N: ['正北', '正北', 'North', 'Norden'], NE: ['東北', '东北', 'Northeast', 'Nordosten'],
  E: ['正東', '正东', 'East', 'Osten'], SE: ['東南', '东南', 'Southeast', 'Südosten'],
  S: ['正南', '正南', 'South', 'Süden'], SW: ['西南', '西南', 'Southwest', 'Südwesten'],
  W: ['正西', '正西', 'West', 'Westen'], NW: ['西北', '西北', 'Northwest', 'Nordwesten']
}

var MONTH_NAMES = ['正月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '冬月', '臘月']
var DIGITS = ['十', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十']

// An unknown language falls back to English, like Omarchy's own catalogs.
function column(language) {
  var i = LANGUAGES.indexOf(language)
  return i < 0 ? 2 : i
}

function pick(row, language) {
  return row[column(language)]
}

// The Chinese form to show beside a translation: Simplified for zh-CN, else Traditional.
function chinese(row, language) {
  return row[language === 'zh-CN' ? 1 : 0]
}

function termRow(id) {
  return Object.prototype.hasOwnProperty.call(TERMS, id) ? TERMS[id] : null
}

function term(id, language) {
  var row = termRow(id)
  return row ? row[column(language) + 1] : ''
}

function termChinese(id, language) {
  var row = termRow(id)
  return row ? row[language === 'zh-CN' ? 2 : 1] : ''
}

function group(id) {
  var row = termRow(id)
  return row ? row[0] : ''
}

function isMedical(id) {
  return MEDICAL.indexOf(id) >= 0
}

function lunarMonthName(month, leap, language) {
  var name = MONTH_NAMES[month - 1]
  if (language === 'zh-CN') name = name.replace('臘', '腊')
  return (leap ? (language === 'zh-CN' ? '闰' : '閏') : '') + name
}

function lunarDayName(day) {
  if (day === 20) return '二十'
  if (day === 30) return '三十'
  return (day <= 10 ? '初' : day < 20 ? '十' : '廿') + DIGITS[day === 10 ? 10 : day % 10]
}

function pillarName(pillar) {
  return STEMS[pillar.stem] + BRANCHES[pillar.branch]
}
