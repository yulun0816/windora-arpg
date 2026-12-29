// 裝備資料和計算。畫面在 chars.js 的 gear 模型，穿脫在 game.js
export const RAR = [['普通', '#cfc6de', 0xcfc6de], ['精良', '#5ab4ff', 0x2890ff], ['稀有', '#c58aff', 0xa040ff], ['傳說', '#ffc04a', 0xffa818]];
// 部位：名稱、主要能力、四種稀有度的數值、單位
export const SLOT = { hat: ['頭飾', '最大生命', [6, 10, 15, 22], ''], fan: ['扇子', '攻擊力', [5, 8, 12, 18], '%'], cape: ['披風', '走路速度', [2, 3, 4, 6], '%'], charm: ['護符', '爆擊率', [2, 4, 6, 9], '%'] };
// 每件的特殊能力。{v} 換成數值；map 有寫的只在那張地圖掉，boss 是王才會掉，df 是困難（1）或噩夢（2）以上才掉
export const GEAR = {
  hat0: ['斗笠', '受到的傷害 －{v}%', [4, 6, 9, 13]], hat1: ['貓耳毛帽', '補血效果 ＋{v}%', [15, 25, 40, 60]], hat2: ['燈籠王冠', '對王的傷害 ＋{v}%', [4, 7, 11, 16], { map: 0, boss: 1 }], hat3: ['冰晶后冠', '每 {v} 秒擋下一次傷害', [18, 15, 12, 9], { map: 1, boss: 1 }], hat4: ['雷公冠', '受傷時落雷反擊，威力 {v}%', [120, 170, 240, 330], { map: 2, boss: 1 }],
  hat5: ['舞獅帽', '每打倒 {v} 隻怪，震開周圍的敵人', [22, 18, 14, 10], { df: 1 }], hat6: ['鳳凰冠', '每局一次，倒下時浴火重生，生命 {v}%', [20, 30, 40, 60], { df: 2 }], hat7: ['獅王冠', '衝刺把怪撞飛，頭昏 {v} 秒', [.8, 1.1, 1.5, 2], { map: 3, boss: 1 }],
  fan0: ['竹扇', '攻擊速度 ＋{v}%', [3, 5, 8, 12]], fan1: ['鐵骨扇', '爆擊傷害 ＋{v}%', [15, 25, 40, 60]], fan2: ['火羽扇', '打中時 {v}% 機會炸開火花', [8, 12, 17, 25], { map: 0 }], fan3: ['冰晶扇', '打中時 {v}% 機會凍住小怪', [6, 10, 15, 22], { map: 1 }], fan4: ['雷羽扇', '爆擊時 {v}% 機會劈下雷', [30, 45, 65, 90], { map: 2 }],
  fan5: ['芭蕉扇', '龍捲風多放一個小的，威力 {v}%', [25, 32, 42, 55], { df: 1 }], fan6: ['月輪扇', '每 {v} 刀甩出月輪，飛出去再飛回來', [12, 10, 8, 6], { df: 2 }], fan7: ['糖葫蘆扇', '打倒怪時 {v}% 機會掉補血', [2, 3, 4.5, 6], { map: 3 }],
  cape0: ['順風披肩', '撿東西的範圍 ＋{v}%', [15, 25, 40, 60]], cape1: ['夜空披風', '衝刺冷卻 －{v}%', [4, 7, 11, 16]], cape2: ['雪絨披風', '冰上打滑和受凍 －{v}%', [40, 55, 70, 90], { map: 1 }], cape3: ['藍焰披風', '衝刺留下藍火，威力 {v}%', [25, 35, 50, 70], { map: 0 }], cape4: ['雲錦披風', '受傷後無敵時間 ＋{v}%', [30, 50, 75, 110], { map: 2 }],
  cape5: ['殘影披風', '衝刺留下殘影，爆開威力 {v}%', [60, 90, 130, 180], { df: 1 }], cape6: ['星河披風', '衝刺撞到敵人，回 {v} 生命', [1, 2, 3, 4], { df: 2 }], cape7: ['彩球披風', '受傷時灑出一圈彩球，威力 {v}%', [60, 90, 130, 180], { map: 3 }],
  charm0: ['銅鈴鐺', '龍捲風冷卻 －{v}%', [4, 7, 11, 16]], charm1: ['月兔吊飾', '夥伴傷害 ＋{v}%', [10, 16, 24, 35]], charm2: ['雷紋石', '每 {v} 刀劈下一道雷', [14, 12, 10, 7]], charm3: ['福袋', '每局福氣 ＋{v}%', [6, 10, 16, 25]], charm4: ['定風珠', '龍捲風範圍 ＋{v}%', [8, 13, 20, 30], { map: 2 }],
  charm5: ['小天燈', '每 {v} 秒放一盞天燈，追著敵人炸開', [9, 8, 6.5, 5], { df: 1 }], charm6: ['時光沙漏', '放龍捲風時，小怪變慢 {v} 秒', [1.5, 2, 2.7, 3.5], { df: 2 }], charm7: ['鞭炮串', '放龍捲風時丟出鞭炮，威力 {v}%', [60, 90, 130, 180], { map: 3 }]
};
// 套裝：每套頭飾、扇子、披風、護符各一件，不看稀有度。穿 2 件、4 件各多一個能力（作用在 total() 和 game.js 的 st()）
export const SETS = {
  trav: ['旅人', ['hat0', 'fan0', 'cape0', 'charm3'], '生命 ＋15', '每點亮一座燈塔，多回三成生命'],
  night: ['夜行', ['hat1', 'fan1', 'cape1', 'charm2'], '爆擊率 ＋6%', '衝刺後的下一刀一定爆擊，傷害加倍'],
  king: ['燈籠王', ['hat2', 'fan2', 'cape3', 'charm1'], '對王的傷害 ＋8%', '火花炸開時，會再引爆旁邊的怪'],
  ice: ['冰燈后', ['hat3', 'fan3', 'cape2', 'charm0'], '受到的傷害 －8%', '打倒凍住的怪會碎開，炸傷周圍'],
  thun: ['雷公', ['hat4', 'fan4', 'cape4', 'charm4'], '龍捲風範圍 ＋10%', '龍捲風會一路劈雷'],
  market: ['夜市', ['hat7', 'fan7', 'cape7', 'charm7'], '補血效果 ＋15%', '衝刺撞到怪，會丟出三串鞭炮'],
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
export const specV = i => GEAR[i.k][2][i.r];
export const specT = i => GEAR[i.k][1].replace('{v}', specV(i));
export const upCost = i => (i.r + 1) * 8 * (i.p + 1);
export const worth = i => { let n = [4, 10, 25, 60][i.r]; for (let p = 0; p < i.p; p++) n += (i.r + 1) * 4 * (p + 1); return n; };
export const score = i => i.r * 10 + i.p;
// 抽一件。luck 越高越容易出好的，min 是最低稀有度
// 芭蕉扇（fan5）比較難掉。has 是圖鑑：還沒拿過的，抽中的機會加倍
export const roll = (map, luck, min = 0, boss = false, has = {}, df = 0) => {
  const w = [55, 32, 11, 2].map((n, r) => r < min ? 0 : n * (1 + luck) ** r); let q = Math.random() * w.reduce((a, b) => a + b), r = 0; while ((q -= w[r]) > 0 && r < 3) r++;
  const L = Object.keys(GEAR).filter(k => { const o = GEAR[k][3]; return !o || (o.df ? df >= o.df : o.map === map && !o.boss); }), own = Object.keys(GEAR).find(k => GEAR[k][3]?.boss && GEAR[k][3].map === map);
  const wt = k => { const d = GEAR[k][3]?.df; return k === 'fan5' ? .5 : d ? d > 1 ? .7 : 1 : has[k] ? 1 : 2; }; let n = Math.random() * L.reduce((a, k) => a + wt(k), 0), pick = L[0]; for (const k of L) { pick = k; if ((n -= wt(k)) <= 0) break; }
  return { k: boss && Math.random() < .5 ? own : pick, r, p: 0 };
};
// 身上裝備加總：主要能力加特殊能力
export const total = L => { const g = { hat: 0, fan: 0, cape: 0, charm: 0, sp: {}, st: {}, leg: 0 }; for (const i of L) { g[slot(i.k)] += mainV(i); g.sp[i.k] = specV(i); const q = setOf(i.k); g.st[q] = (g.st[q] || 0) + 1; if (i.r > 2) g.leg = 1; } if (g.st.trav > 1) g.hat += 15; if (g.st.night > 1) g.charm += 6; return g; };
