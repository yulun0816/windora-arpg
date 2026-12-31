// 裝備資料和計算。畫面在 chars.js 的 gear 模型，穿脫在 game.js
export const RAR = [['普通', '#cfc6de', 0xcfc6de], ['精良', '#5ab4ff', 0x2890ff], ['稀有', '#c58aff', 0xa040ff], ['傳說', '#ffc04a', 0xffa818]];
// 部位：名稱、主要能力、四種稀有度的數值、單位
export const SLOT = { hat: ['頭飾', '最大生命', [6, 10, 15, 22], ''], fan: ['武器', '攻擊力', [5, 8, 12, 18], '%'], cape: ['披風', '走路速度', [2, 3, 4, 6], '%'], charm: ['護符', '爆擊率', [2, 4, 6, 9], '%'] };
// 每件的特殊能力。{v} 換成數值；map 有寫的只在那張地圖掉，boss 是王才會掉，df 是困難（1）或噩夢（2）以上才掉
export const GEAR = {
  hat0: ['斗笠', '受到的傷害 －{v}%', [4, 6, 9, 13]], hat1: ['貓耳毛帽', '補血效果 ＋{v}%', [15, 25, 40, 60]], hat2: ['燈籠王冠', '對王的傷害 ＋{v}%', [4, 7, 11, 16], { map: 0, boss: 1 }], hat3: ['冰晶后冠', '每 {v} 秒擋下一次傷害', [18, 15, 12, 9], { map: 1, boss: 1 }], hat4: ['雷公冠', '受傷時落雷反擊，威力 {v}%', [120, 170, 240, 330], { map: 2, boss: 1 }],
  hat5: ['舞獅帽', '每打倒 {v} 隻怪，震開周圍的敵人', [22, 18, 14, 10], { df: 1 }], hat6: ['鳳凰冠', '每局一次，倒下時浴火重生，生命 {v}%', [20, 30, 40, 60], { df: 2 }], hat7: ['獅王冠', '衝刺把怪撞飛，頭昏 {v} 秒', [.8, 1.1, 1.5, 2], { map: 3, boss: 1 }], hat8: ['海龍冠', '每 {v} 秒湧起一圈浪，沖開周圍的敵人', [14, 12, 10, 8], { map: 4, boss: 1 }], hat9: ['神木冠', '生命低於一半時，受到的傷害 －{v}%', [12, 18, 25, 35], { map: 5, boss: 1 }], hata: ['將軍盔', '受傷後 {v} 秒內，攻擊力多三成', [2, 3, 4, 6], { map: 6, boss: 1 }],
  fan0: ['竹扇', '攻擊速度 ＋{v}%，絕招冷卻 －10%', [6, 9, 13, 18]], fan1: ['夜行劍', '爆擊率 ＋12%，爆擊傷害 ＋{v}%', [20, 34, 52, 75]], fan2: ['燈籠鎚', '打中會燃燒，每秒 {v}% 傷害', [30, 42, 58, 80], { map: 0 }], fan3: ['冰晶杖', '同一隻打中 {v} 次就凍住，王會變慢', [11, 10, 9, 7], { map: 1 }], fan4: ['雷紋戟', '每打中 {v} 次，閃電連劈 3 隻', [7, 6, 5, 4], { map: 2 }],
  fan5: ['芭蕉扇', '每 5 次攻擊颳起大風，吹開敵人；小絕招威力 {v}%', [25, 32, 42, 55], { df: 1 }], fan6: ['月輪', '兩顆月輪繞著你轉，碰到敵人造成 {v}% 傷害', [30, 40, 52, 68], { df: 2 }], fan7: ['糖葫蘆', '每打中 {v} 次，補 1 滴血', [20, 16, 13, 10], { map: 3 }], fan8: ['海神叉', '每打中 {v} 次，湧出一道水浪，穿過一整排敵人', [9, 8, 7, 5], { map: 4 }], fan9: ['檜木弓', '離敵人越遠打越痛，最多 ＋{v}%', [15, 22, 30, 42], { map: 5 }], fana: ['仙女棒', '打中時 {v}% 機會射出一支沖天炮', [8, 12, 17, 25], { map: 6 }],
  cape0: ['順風披肩', '撿東西的範圍 ＋{v}%', [15, 25, 40, 60]], cape1: ['夜空披風', '衝刺冷卻 －{v}%', [4, 7, 11, 16]], cape2: ['雪絨披風', '冰上打滑和受凍 －{v}%', [40, 55, 70, 90], { map: 1 }], cape3: ['藍焰披風', '衝刺留下藍火，威力 {v}%', [25, 35, 50, 70], { map: 0 }], cape4: ['雲錦披風', '受傷後無敵時間 ＋{v}%', [30, 50, 75, 110], { map: 2 }],
  cape5: ['殘影披風', '衝刺留下殘影，爆開威力 {v}%', [60, 90, 130, 180], { df: 1 }], cape6: ['星河披風', '衝刺撞到敵人，回 {v} 生命', [1, 2, 3, 4], { df: 2 }], cape7: ['彩球披風', '受傷時灑出一圈彩球，威力 {v}%', [60, 90, 130, 180], { map: 3 }], cape8: ['漁網披風', '衝刺撞到的敵人變慢 {v} 秒', [1.2, 1.8, 2.5, 3.5], { map: 4 }], cape9: ['雲海披風', '放絕招後 {v} 秒內，走路快三成', [1.5, 2.2, 3, 4], { map: 5 }], capea: ['炮衣', '飛彈類的傷害 －{v}%', [10, 15, 22, 32], { map: 6 }],
  charm0: ['銅鈴鐺', '絕招冷卻 －{v}%', [4, 7, 11, 16]], charm1: ['月兔吊飾', '夥伴傷害 ＋{v}%', [10, 16, 24, 35]], charm2: ['雷紋石', '每 {v} 次攻擊劈下一道雷', [14, 12, 10, 7]], charm3: ['福袋', '每局福氣 ＋{v}%', [6, 10, 16, 25]], charm4: ['定風珠', '絕招範圍 ＋{v}%', [8, 13, 20, 30], { map: 2 }],
  charm5: ['小天燈', '每 {v} 秒放一盞天燈，追著敵人炸開', [9, 8, 6.5, 5], { df: 1 }], charm6: ['時光沙漏', '放絕招時，小怪變慢 {v} 秒', [1.5, 2, 2.7, 3.5], { df: 2 }], charm7: ['鞭炮串', '放絕招時丟出鞭炮，威力 {v}%', [60, 90, 130, 180], { map: 3 }], charm8: ['夜光貝', '每 10 秒補 {v} 生命', [1, 1.5, 2, 3], { map: 4 }], charm9: ['林鐵車票', '升級需要的經驗 －{v}%', [4, 7, 11, 16], { map: 5 }], charma: ['平安符', '每升 1 級，攻擊力多 {v}%', [.4, .6, .9, 1.3], { map: 6 }]
};
// 套裝：每套頭飾、武器、披風、護符各一件，不看稀有度。穿 2 件、4 件各多一個能力（作用在 total() 和 game.js 的 st()）
export const SETS = {
  trav: ['旅人', ['hat0', 'fan0', 'cape0', 'charm3'], '生命 ＋15', '每點亮一座燈塔，多回三成生命'],
  night: ['夜行', ['hat1', 'fan1', 'cape1', 'charm2'], '爆擊率 ＋6%', '衝刺後的下一次攻擊一定爆擊，傷害加倍'],
  king: ['燈籠王', ['hat2', 'fan2', 'cape3', 'charm1'], '對王的傷害 ＋8%', '燃燒的怪倒下時會爆開，燒到旁邊的怪'],
  ice: ['冰燈后', ['hat3', 'fan3', 'cape2', 'charm0'], '受到的傷害 －8%', '打倒凍住的怪會碎開，炸傷周圍'],
  thun: ['雷公', ['hat4', 'fan4', 'cape4', 'charm4'], '絕招範圍 ＋10%', '絕招範圍裡會劈下更多雷'],
  market: ['夜市', ['hat7', 'fan7', 'cape7', 'charm7'], '補血效果 ＋15%', '衝刺撞到怪，會丟出三串鞭炮'],
  sea: ['海港', ['hat8', 'fan8', 'cape8', 'charm8'], '絕招冷卻 －6%', '放絕招時，腳下湧起大浪沖開敵人'],
  rail: ['林鐵', ['hat9', 'fan9', 'cape9', 'charm9'], '走路速度 ＋5%', '放絕招時，叫來一台小火車撞開前面的敵人'],
  boom: ['蜂炮', ['hata', 'fana', 'capea', 'charma'], '爆擊傷害 ＋12%', '放絕招時，八支沖天炮飛出去追敵人'],
  vet: ['百戰', ['hat5', 'fan5', 'cape5', 'charm5'], '攻擊速度 ＋6%', '每打倒 10 隻怪，攻擊 ＋3%，最多 ＋36%'],
  star: ['星河', ['hat6', 'fan6', 'cape6', 'charm6'], '衝刺冷卻 －8%', '生命低於一半時，攻擊速度 ＋25%']
};
export const setOf = k => Object.keys(SETS).find(s => SETS[s][1].includes(k));
// 圖鑑：收滿一個部位送的福氣
export const SETP = 150, LEGP = 500; // 收滿一個部位、整個部位都拿過傳說
export const BAG = 40, MAXP = 5;
export const slot = k => k.slice(0, -1);
// 頭飾加的是生命，一定是整數，而且每強化一次至少多 1
export const mainV = i => slot(i.k) === 'hat' ? Math.round(SLOT.hat[2][i.r] + i.p * Math.max(1, SLOT.hat[2][i.r] * .1)) : Math.round(SLOT[slot(i.k)][2][i.r] * (1 + .1 * i.p) * 10) / 10;
export const mainT = i => { const s = SLOT[slot(i.k)]; return `${s[1]} ＋${mainV(i)}${s[3]}`; };
// 升階：j 是 0～4（畫面寫 1～5 階），只加特殊能力，滿階比 1 階強兩成；「每 n 次」那種是變少。CAPJ 是不能超過 100% 的
export const MAXJ = 4, JN = ['1', '2', '3', '4', '5'], CAPJ = { cape2: 100 };
export const specV = (i, j = i.j || 0) => { const L = GEAR[i.k][2], v = L[i.r]; if (!j) return v; const to = L[3] < L[0] ? v * .8 : Math.min(v * 1.2, CAPJ[i.k] || 1e9), n = v + (to - v) * j / MAXJ, q = n < 10 ? 100 : 10; return Math.round(n * q) / q; };
// 第 n 次該不該觸發「每 v 次」；v 可以有小數，會照平均觸發
export const every = (n, v) => v > 0 && Math.floor(n / v + 1e-9) > Math.floor((n - 1) / v + 1e-9);
export const specT = (i, j) => GEAR[i.k][1].replace('{v}', specV(i, j));
export const upCost = i => (i.r + 1) * 8 * (i.p + 1);
export const worth = i => { let n = [4, 10, 25, 60][i.r]; for (let p = 0; p < i.p; p++) n += (i.r + 1) * 4 * (p + 1); return n + [4, 10, 25, 60][i.r] * (i.j || 0); };
export const score = i => i.r * 10 + i.p + (i.j || 0) + (i.a || []).reduce((n, [, t]) => n + t + 1, 0) / 100;
/* ---------- 附加能力（洗能力） ---------- */
// 裝備的 a 是 [[能力, 等級 0～3], …]，條數看稀有度 NAF，同一件不會重複
// AF：短名、全名、四種等級的數值、單位、正負號、加到 total() 的哪裡（主要能力，或借用某件特殊能力的算法）
export const AF = {
  hp: ['生命', '最大生命', [2, 3, 5, 7], '', '＋', 'hat'], atk: ['攻擊', '攻擊力', [1, 2, 3, 4], '%', '＋', 'fan'], cr: ['爆擊', '爆擊率', [1, 1.5, 2, 3], '%', '＋', 'charm'], mv: ['跑速', '走路速度', [.5, 1, 1.5, 2], '%', '＋', 'cape'],
  cd: ['爆傷', '爆擊傷害', [3, 5, 7, 10], '%', '＋', 'fan1'], as: ['攻速', '攻擊速度', [1, 2, 3, 4], '%', '＋', 'fan0'], ds: ['衝刺', '衝刺冷卻', [1, 2, 3, 4], '%', '－', 'cape1'], tn: ['絕招', '絕招冷卻', [1, 2, 3, 4], '%', '－', 'charm0'],
  df: ['減傷', '受到的傷害', [1, 1.5, 2, 3], '%', '－', 'hat0'], he: ['補血', '補血效果', [3, 5, 8, 12], '%', '＋', 'hat1'], bs: ['對王', '對王的傷害', [1, 2, 3, 4], '%', '＋', 'hat2'], lk: ['福氣', '每局福氣', [2, 3, 5, 8], '%', '＋', 'charm3']
};
export const NAF = [0, 1, 2, 3], AFW = [53, 30, 12, 5]; // 每種稀有度幾條、每種等級的機率（%）。使用者決定不要保底
export const WASH = 4, WIN_ST = 1, stoneOf = i => [0, 0, 1, 2][i.r] * (1 + (i.j || 0)); // 洗一次幾顆洗鍊石、打贏王給幾顆、拆掉給幾顆
export const afT = ([k, t], full) => { const f = AF[k]; return `${f[full ? 1 : 0]}${full ? ' ' : ''}${f[4]}${f[2][t]}${f[3]}`; };
// 抽一條，不和 no 裡的重複；was 是原本那條，不會洗出一模一樣的
export const rollAf = (no = [], was = null, rnd = Math.random) => {
  let q = rnd() * 100, t = 0; while ((q -= AFW[t]) >= 0 && t < 3) t++;
  const L = Object.keys(AF).filter(k => !no.includes(k) && !(was && was[0] === k && was[1] === t)); return [L[Math.floor(rnd() * L.length)], t];
};
// 補滿條數。舊存檔的裝備用自己的編號當種子，重開或重搬進度都會是同一組
export const fillAf = (i, rnd = Math.random) => { const a = i.a || []; while (a.length < NAF[i.r]) a.push(rollAf(a.map(q => q[0]), null, rnd)); i.a = a; return i; };
export const seedOf = i => { let q = (i.id * 2654435761 ^ [...i.k].reduce((n, c) => n * 31 + c.charCodeAt(0) | 0, i.r)) >>> 0 || 1; return () => { q ^= q << 13; q >>>= 0; q ^= q >>> 17; q ^= q << 5; q >>>= 0; return q / 4294967296; }; };
// 抽一件。luck 越高越容易出好的，min 是最低稀有度
// 芭蕉扇（fan5）比較難掉。has 是圖鑑：還沒拿過的，抽中的機會加倍
export const roll = (map, luck, min = 0, boss = false, has = {}, df = 0) => {
  const w = [55, 32, 11, .6].map((n, r) => r < min ? 0 : n * (1 + luck) ** r); let q = Math.random() * w.reduce((a, b) => a + b), r = 0; while ((q -= w[r]) > 0 && r < 3) r++;
  const L = Object.keys(GEAR).filter(k => { const o = GEAR[k][3]; return !o || (o.df ? df >= o.df : o.map === map && !o.boss); }), own = Object.keys(GEAR).find(k => GEAR[k][3]?.boss && GEAR[k][3].map === map);
  const wt = k => { const d = GEAR[k][3]?.df; return k === 'fan5' ? .5 : d ? d > 1 ? .7 : 1 : has[k] ? 1 : 2; }; let n = Math.random() * L.reduce((a, k) => a + wt(k), 0), pick = L[0]; for (const k of L) { pick = k; if ((n -= wt(k)) <= 0) break; }
  return fillAf({ k: boss && Math.random() < .5 ? own : pick, r, p: 0 });
};
// 身上裝備加總：主要能力加特殊能力
export const total = L => { const g = { hat: 0, fan: 0, cape: 0, charm: 0, sp: {}, st: {}, leg: 0 }; for (const i of L) { g[slot(i.k)] += mainV(i); if (slot(i.k) === 'fan') g.w = i.k; g.sp[i.k] = specV(i); const q = setOf(i.k); g.st[q] = (g.st[q] || 0) + 1; if (i.r > 2) g.leg = 1; } if (g.st.trav > 1) g.hat += 15; if (g.st.night > 1) g.charm += 6; if (g.st.rail > 1) g.cape += 5;
  const A = {}; for (const i of L) for (const [k, t] of i.a || []) A[k] = (A[k] || 0) + AF[k][2][t];
  for (const k in A) { const v = A[k], w = AF[k][5]; if (w in SLOT) g[w] = Math.round((g[w] + v) * 10) / 10; else g.sp[w] = (g.sp[w] || 0) + v; } return g; };

/* ---------- 同一件武器，每個主角拿起來不一樣 ---------- */
export const WTYPE = { tan: '鎚', yu: '傘', dong: '鼓棒' }, WNAME = { fan0: '竹', fan1: '夜行', fan2: '燈籠', fan3: '冰晶', fan4: '雷紋', fan5: '芭蕉', fan6: '月輪', fan7: '糖葫蘆', fan8: '海神', fan9: '檜木', fana: '煙火' };
// 檜木近戰版：炭炭、咚咚打不遠，改成連續打同一隻
export const heroT = (k, t, he) => k === 'fan9' && (he === 'tan' || he === 'dong') ? t.replace('離敵人越遠打越痛', '連續打同一隻，越打越痛') : t;
// 絕招跟著武器變：f 火、i 冰、t 雷、b 竹、n 夜行、p 芭蕉、m 月輪、k 糖葫蘆、s 海神、y 檜木、h 煙火
export const ELEM = { fan0: 'b', fan1: 'n', fan2: 'f', fan3: 'i', fan4: 't', fan5: 'p', fan6: 'm', fan7: 'k', fan8: 's', fan9: 'y', fana: 'h' };
const N4 = (feng, tan, yu, dong) => ({ feng, tan, yu, dong });
export const ULT = { f: N4('火龍捲', '爆炎砸', '火雨傘', '烈火鼓'), i: N4('冰龍捲', '冰封砸', '冰雹傘', '寒冰鼓'), t: N4('雷龍捲', '落雷砸', '雷雨傘', '雷神鼓'),
  b: N4('疾風龍捲', '疾風砸', '疾風傘', '疾風鼓'), n: N4('暗夜龍捲', '夜襲砸', '星夜傘', '夜行鼓'), p: N4('雙龍捲', '連環砸', '雙雨傘', '四連鼓'), m: N4('月光龍捲', '滿月砸', '月華傘', '月輪鼓'),
  k: N4('糖果龍捲', '糖果砸', '糖果傘', '糖果鼓'), s: N4('海龍捲', '海嘯砸', '潮水傘', '浪花鼓'), y: N4('箭雨龍捲', '箭雨砸', '箭雨傘', '箭雨鼓'), h: N4('煙火龍捲', '花火砸', '煙火傘', '花火鼓') };
export const ULTT = { f: N4('龍捲風燒起來，走過的地方留下火', '砸下去後再爆炸一次', '傘下落火球，敵人一直燃燒', '每一下都噴出火焰，最後再爆一次'), i: N4('捲到的敵人會凍住', '落地變成冰面，周圍全部凍住', '下冰雹，敵人一陣一陣凍住', '第三下把周圍全部凍住'), t: N4('龍捲風邊走邊劈雷', '落地時雷劈四周', '傘變成雷雲，一直落雷', '每一下都有雷落下'),
  b: '放完後 4 秒內，攻擊快四成', n: '每一下都是爆擊', p: N4('多放一個小龍捲風，散開時吹飛敵人', '再往旁邊砸一次，吹飛敵人', '多撐一把小傘，收傘時吹飛敵人', '多敲第四下，把敵人吹飛'), m: '4 秒內月輪變成四顆，更大、轉更快', k: '打中越多敵人，補越多血', s: '最後湧起一圈大浪，把敵人推開', y: '最後落下一陣箭雨，專門射敵人', h: '最後炸開滿天煙火，煙火會追敵人' };
export const ultT = (k, he) => { const t = ULTT[ELEM[k]]; return typeof t === 'string' ? t : t[he]; };
