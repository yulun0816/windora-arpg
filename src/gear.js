// 裝備資料和計算。畫面在 chars.js 的 gear 模型，穿脫在 game.js
export const RAR = [['普通', '#cfc6de', 0xcfc6de], ['精良', '#5ab4ff', 0x2890ff], ['稀有', '#c58aff', 0xa040ff], ['傳說', '#ffc04a', 0xffa818]];
// 部位：名稱、主要能力、四種稀有度的數值、單位
export const SLOT = { hat: ['頭飾', '最大生命', [6, 10, 15, 22], ''], fan: ['扇子', '攻擊力', [5, 8, 12, 18], '%'], cape: ['披風', '走路速度', [2, 3, 4, 6], '%'], charm: ['護符', '爆擊率', [2, 4, 6, 9], '%'] };
// 每件的特殊能力。{v} 換成數值；map 有寫的只在那張地圖掉，boss 是王才會掉
export const GEAR = {
  hat0: ['斗笠', '受到的傷害 －{v}%', [4, 6, 9, 13]], hat1: ['貓耳毛帽', '補血效果 ＋{v}%', [15, 25, 40, 60]], hat2: ['燈籠王冠', '對王的傷害 ＋{v}%', [4, 7, 11, 16], { map: 0, boss: 1 }], hat3: ['冰晶后冠', '每 {v} 秒擋下一次傷害', [18, 15, 12, 9], { map: 1, boss: 1 }], hat4: ['雷公冠', '受傷時落雷反擊，威力 {v}%', [120, 170, 240, 330], { map: 2, boss: 1 }],
  fan0: ['竹扇', '攻擊速度 ＋{v}%', [3, 5, 8, 12]], fan1: ['鐵骨扇', '爆擊傷害 ＋{v}%', [15, 25, 40, 60]], fan2: ['火羽扇', '打中時 {v}% 機會炸開火花', [8, 12, 17, 25], { map: 0 }], fan3: ['冰晶扇', '打中時 {v}% 機會凍住小怪', [6, 10, 15, 22], { map: 1 }], fan4: ['雷羽扇', '爆擊時 {v}% 機會劈下雷', [30, 45, 65, 90], { map: 2 }],
  cape0: ['順風披肩', '撿東西的範圍 ＋{v}%', [15, 25, 40, 60]], cape1: ['夜空披風', '衝刺冷卻 －{v}%', [4, 7, 11, 16]], cape2: ['雪絨披風', '冰上打滑和受凍 －{v}%', [40, 55, 70, 90], { map: 1 }], cape3: ['藍焰披風', '衝刺留下藍火，威力 {v}%', [25, 35, 50, 70], { map: 0 }], cape4: ['雲錦披風', '受傷後無敵時間 ＋{v}%', [30, 50, 75, 110], { map: 2 }],
  charm0: ['銅鈴鐺', '龍捲風冷卻 －{v}%', [4, 7, 11, 16]], charm1: ['月兔吊飾', '夥伴傷害 ＋{v}%', [10, 16, 24, 35]], charm2: ['雷紋石', '每 {v} 刀劈下一道雷', [14, 12, 10, 7]], charm3: ['福袋', '每局福氣 ＋{v}%', [6, 10, 16, 25]], charm4: ['定風珠', '龍捲風範圍 ＋{v}%', [8, 13, 20, 30], { map: 2 }]
};
// 圖鑑：收滿一個部位送的福氣
export const SETP = 150;
export const BAG = 40, MAXP = 5;
export const slot = k => k.slice(0, -1);
export const mainV = i => Math.round(SLOT[slot(i.k)][2][i.r] * (1 + .1 * i.p) * 10) / 10;
export const mainT = i => { const s = SLOT[slot(i.k)]; return `${s[1]} ＋${mainV(i)}${s[3]}`; };
export const specV = i => GEAR[i.k][2][i.r];
export const specT = i => GEAR[i.k][1].replace('{v}', specV(i));
export const upCost = i => (i.r + 1) * 8 * (i.p + 1);
export const worth = i => { let n = [4, 10, 25, 60][i.r]; for (let p = 0; p < i.p; p++) n += (i.r + 1) * 4 * (p + 1); return n; };
export const score = i => i.r * 10 + i.p;
// 抽一件。luck 越高越容易出好的，min 是最低稀有度
// has 是圖鑑：還沒拿過的，抽中的機會加倍
export const roll = (map, luck, min = 0, boss = false, has = {}) => {
  const w = [55, 32, 11, 2].map((n, r) => r < min ? 0 : n * (1 + luck) ** r); let q = Math.random() * w.reduce((a, b) => a + b), r = 0; while ((q -= w[r]) > 0 && r < 3) r++;
  const L = Object.keys(GEAR).filter(k => { const o = GEAR[k][3]; return !o || o.map === map && !o.boss; }), own = Object.keys(GEAR).find(k => GEAR[k][3]?.boss && GEAR[k][3].map === map);
  const N = L.flatMap(k => has[k] ? [k] : [k, k]);
  return { k: boss && Math.random() < .5 ? own : N[Math.random() * N.length | 0], r, p: 0 };
};
// 身上裝備加總：主要能力加特殊能力
export const total = L => { const g = { hat: 0, fan: 0, cape: 0, charm: 0, sp: {}, leg: 0 }; for (const i of L) { g[slot(i.k)] += mainV(i); g.sp[i.k] = specV(i); if (i.r > 2) g.leg = 1; } return g; };
