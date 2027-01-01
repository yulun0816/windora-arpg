// 進度：福氣、修行、難度、最佳紀錄、設定。存在玩家的瀏覽器，讀不到就當新玩家
import { GEAR, SLOT, SETP, LEGP, BAG, MAXP, slot, score, upCost, worth, total, AF, NAF, WASH, WIN_ST, MAXJ, stoneOf, rollAf, fillAf, seedOf } from './gear.js';
const KEY = 'windora_arpg_save';
const int = (v, a, b) => { v = Math.floor(Number(v)); return v >= a ? Math.min(v, b) : a; };
export const TRAIN = { // 名稱、能力、1～10 級每級、單位、圖示字、11～20 級每級（舊存檔點過的加成不能變少）
  hp: ['生命', '最大生命', 3, '', '命', 1], atk: ['攻擊', '攻擊力', 2.5, '%', '力', .8], move: ['移動', '走路速度', 1, '%', '跑', .3],
  dash: ['衝刺', '衝刺冷卻', -2.5, '%', '衝', -1], torn: ['絕招', '絕招冷卻', -2.5, '%', '捲', 0]
};
// 修行加成的數值。龍捲風 10 級之後冷卻不再減，改加傷害（tornUp）
export const tv = (k, l = P.tr[k]) => Math.round((TRAIN[k][2] * Math.min(l, 10) + TRAIN[k][5] * Math.max(0, l - 10)) * 10) / 10;
export const tornUp = (l = P.tr.torn) => 2 * Math.max(0, l - 10);
// 夥伴：名稱、招式、怎麼取得。熟練度累積到 BLV 就升級，最多 10 級：2～5 級加招式傷害，6～10 級開啟陪伴加成（PERK）
export const BUDDY = { rabbit: ['月兔', '跳進怪堆踩一腳，震開周圍的敵人', ''], king: ['小燈籠王', '噴出一排藍火，燒穿前面的敵人', '打贏燈籠王，他就會加入'], ice: ['小冰燈后', '放出寒氣，凍住周圍的敵人', '打贏冰雪村莊的冰燈后，她就會加入'], thunder: ['小雷公', '敲響雷鼓，落雷劈向附近的敵人', '打贏雲上雷廟的雷公燈，他就會加入'], lion: ['小舞獅', '咚咚鏘！往前衝，撞飛一整排敵人', '打贏燈火夜市的舞獅燈，他就會加入'], dragon: ['小海龍', '噴出水柱沖開前面的敵人，也幫你補一點血', '打贏海港燈塔的海龍燈，他就會加入'], cedar: ['小神木', '地上冒出樹根，拉住附近的敵人讓他們變慢', '打贏阿里山林鐵的神木爺，他就會加入'], fort: ['小將軍', '射出一把沖天炮，自己去追附近的敵人', '打贏鹽水蜂炮的炮城將軍，他就會加入'] };
export const BLV = [0, 4, 12, 24, 40, 70, 110, 160, 225, 300], PALDMG = 5;
// 陪伴加成：只有帶出戰的那隻有效。能力名、正負、單位、10 級的數值（大約等於兩件套裝）；不給攻擊力，免得大家只帶同一隻
export const PERK = { rabbit: ['走路速度', '＋', '%', 5], king: ['對王的傷害', '＋', '%', 6], ice: ['受到的傷害', '－', '%', 5], thunder: ['爆擊率', '＋', '%', 4], lion: ['衝刺冷卻', '－', '%', 6], dragon: ['補血效果', '＋', '%', 15], cedar: ['最大生命', '＋', '', 12], fort: ['絕招冷卻', '－', '%', 5] };
export const perkV = (k, l = blv(k)) => { const v = PERK[k][3] * Math.max(0, l - PALDMG) / (BLV.length - PALDMG); return PERK[k][2] ? Math.round(v * 10) / 10 : Math.round(v); };
export const perkT = (k, l) => `${PERK[k][0]} ${PERK[k][1]}${perkV(k, l)}${PERK[k][2]}`;
export const pk = k => P.buddy === k ? perkV(k) : 0;
// 招式傷害比 1 級多幾成（每隻的底不一樣，顯示真正多出來的百分比）
const PBASE = { rabbit: .8, king: .62 / .7, ice: 1.05, thunder: 1.15, lion: .95, dragon: 1.05, cedar: .95, fort: .84 };
// 3 級的新招、5 級的新造型
export const PALX = { rabbit: ['月步連跳', '踩完再跳一次，去踩下一群', '月光裝'], king: ['烈焰雙噴', '噴完再補一排更寬的火', '燈王龍袍'], ice: ['冰花綻放', '寒氣散開後，外圈再開一朵冰花', '冰晶之翼'], thunder: ['追加落雷', '打完再劈最近的兩隻敵人', '雷神鼓環'], lion: ['回馬獅', '衝過去，再轉身衝一次', '彩球錦衣'], dragon: ['三叉水柱', '左右再多噴兩道水柱', '龍宮珠冠'], cedar: ['落花二重', '樹根再拉一次，落花炸開', '花開神木'], fort: ['煙火彈', '射完再補一發大煙火，炸開一圈', '凱旋戰袍'] };
export const palSkill = k => !!PALX[k] && blv(k) > 2, palLook = k => PALX[k] && blv(k) > 4 ? 1 : 0;
export const palUp = (k, l = blv(k)) => Math.round((Math.min(l, PALDMG) - 1) * 10 / PBASE[k]);
export const blv = (k, x = P.bx[k]) => BLV.filter(n => x >= n).length;
export const own = (k, s = P) => k === 'rabbit' || k === 'king' && s.win.some(n => n > 0) || k === 'ice' && s.win1.some(n => n > 0) || k === 'thunder' && s.win2.some(n => n > 0) || k === 'lion' && s.win3.some(n => n > 0) || k === 'dragon' && s.win4.some(n => n > 0) || k === 'cedar' && s.win5.some(n => n > 0) || k === 'fort' && s.win6.some(n => n > 0);
// 主角：名字、一句話、普通攻擊、絕招名、絕招說明、衝刺、怎麼解鎖。hp 生命倍率、df 受傷倍率（打法在 game.js 的 HK）
export const HERO = {
  feng: { n: '小風', role: '遠近都行', atk: '往前射出風刃，穿過敵人', sk: '龍捲風', skd: '捲起龍捲風，把敵人吸在一起', ds: '往前衝，路上撞到的敵人會受傷', how: '', hp: 1, df: 1 },
  tan: { n: '炭炭', role: '貼身近戰・血厚', atk: '揮出一片扇形火焰，一次燒一整排', sk: '重砸', skd: '跳進敵人堆重砸，地上留下一片火', ds: '用力撞開敵人，傷害比較高', how: '打贏平溪村的燈籠王', hp: 1.4, df: .58 },
  yu: { n: '雨雨', role: '遠距控場・血薄', atk: '丟出水珠，會在敵人之間彈跳', sk: '油紙傘', skd: '撐傘下雨，敵人變慢，站在傘下會回血', ds: '滑過去，留下讓敵人變慢的水窪', how: '打贏海港燈塔的海龍燈', hp: .9, df: 1 },
  dong: { n: '咚咚', role: '節拍範圍', atk: '每拍一圈震波，第四拍特別重。第四拍打中會熱起來，滿了放出大震波', sk: '三連鼓', skd: '連敲三下，一圈比一圈大，把敵人震暈', ds: '衝刺停下時，把旁邊的敵人震開', how: '打贏燈火夜市的舞獅燈', hp: 1.25, df: .66 },
  yan: { n: '燕燕', role: '貼身速度・血薄', atk: '雙刀連砍，一直砍就越砍越快，停下來會慢回去', sk: '燕子穿梭', skd: '在敵人之間來回穿梭連斬，過程中不會受傷', ds: '可以連衝兩次', how: '打贏雲上雷廟的雷公燈', hp: 1, df: .72 },
  mo: { n: '墨墨', role: '中距離・畫地', atk: '大毛筆揮出去，地上留下墨跡，敵人踩到會一直受傷', sk: '福字印', skd: '寫一個大字蓋下去，把敵人壓住，地上留下一大片墨', ds: '衝過的地方畫出一條墨線', how: '打贏冰雪村莊的冰燈后', hp: 1.05, df: .82 },
  ou: { n: '偶偶', role: '召喚・自己躲後面', atk: '兩個戲偶自己衝去打怪。紅的打得重，粉的讓敵人變慢', sk: '好戲登台', skd: '搭起戲台，戲偶變大，在台前輪流跳起來踩敵人', ds: '跟戲偶換位：你衝走，戲偶補到原地砸一下', how: '打贏鹽水蜂炮的炮城將軍', hp: 1.05, df: .84 }
};
export const hasHero = (k, s = P) => k === 'feng' || (s[{ tan: 'win', dong: 'win3', yu: 'win4', yan: 'win2', mo: 'win1', ou: 'win6' }[k]] || []).some(n => n > 0);
export const MAXLV = 20;
// 地圖：名稱、王、每個難度的說明、福氣倍率
export const MAPS = [
  { name: '平溪村', sh: '平溪', boss: '燈籠王', luck: 1, hp: 1, dmg: 1, k: ['win', 'best', 'top'], note: ['照自己的步調，點亮平溪村', '小怪更多，燈籠王會下天燈雨', '小怪成群，燈籠王再多一招火環', '', '王會連續出招，守衛裡有兩隻菁英'] },
  { name: '冰雪村莊', sh: '冰雪', boss: '冰燈后', luck: 1.3, hp: 1.3, dmg: 1.8, k: ['win1', 'best1', 'top1'], note: ['冰面會滑，小心別衝過頭', '小怪更多，冰燈后會下冰錐雨', '小怪成群，冰燈后再多一招寒冰環', '', '王會連續出招，守衛裡有兩隻菁英'] },
  { name: '雲上雷廟', sh: '雷廟', boss: '雷公燈', luck: 1.6, hp: 1.75, dmg: 2.5, k: ['win2', 'best2', 'top2'], note: ['落雷會追著你，引去劈怪、敲大鼓', '小怪更多，雷公燈會下雷雨', '小怪成群，雷公燈再多一招雷環', '', '王會連續出招，守衛裡有兩隻菁英'] },
  { name: '燈火夜市', sh: '夜市', boss: '舞獅燈', luck: 1.9, hp: 1.8, dmg: 2.4, k: ['win3', 'best3', 'top3'], note: ['攤車、木箱、燈籠都能打壞，小心鞭炮桶', '小怪更多，舞獅燈會下彩球雨', '小怪成群，舞獅燈再多一招彩帶環', '', '王會連續出招，守衛裡有兩隻菁英'] },
  { name: '海港燈塔', sh: '海港', boss: '海龍燈', luck: 2.2, hp: 1.9, dmg: 2.5, k: ['win4', 'best4', 'top4'], note: ['漲潮時泡水會變慢，站到木棧台上', '小怪更多，海龍燈會下暴雨', '小怪成群，海龍燈再多一招浪環', '', '王會連續出招，守衛裡有兩隻菁英'] },
  { name: '阿里山林鐵', sh: '林鐵', boss: '神木爺', luck: 2.5, hp: 1.9, dmg: 2.25, k: ['win5', 'best5', 'top5'], note: ['小火車會衝過軌道，引怪去撞', '小怪更多，神木爺會下松果雨', '小怪成群，神木爺再多一招落葉環', '', '王會連續出招，守衛裡有兩隻菁英'] },
  { name: '鹽水蜂炮', sh: '蜂炮', boss: '炮城將軍', luck: 2.8, hp: 1.85, dmg: 2.05, k: ['win6', 'best6', 'top6'], note: ['炮城冒煙時打它一下，會轉頭射怪', '小怪更多，將軍會下煙火雨', '小怪成群，將軍再多一招炮火環', '', '王會連續出招，守衛裡有兩隻菁英'] }
];
export const LOCK = ['', '打贏燈籠王', '打贏冰燈后，或平溪村困難', '打贏雷公燈', '打贏舞獅燈', '打贏海龍燈', '打贏神木爺'];
export const rec = (m = P.map, s = P) => { const [a, b, c] = MAPS[m].k; return { win: s[a], best: s[b], top: s[c] }; };
export const mapOpen = (m, s = P) => m < 1 || (m === 1 ? s.win.some(n => n > 0) : m === 2 ? s.win1.some(n => n > 0) || s.win[1] > 0 : m === 3 ? s.win2.some(n => n > 0) : m === 4 ? s.win3.some(n => n > 0) : m === 5 ? s.win4.some(n => n > 0) : s.win5.some(n => n > 0));
// 每級固定多 14，20 級一路平均往上，一項點滿 2900
export const cost = l => 12 + l * 14;
// hp 小怪生命、boss 王的生命、dmg 受到的傷害、n 每波多幾隻、luck 福氣倍率
export const DIFF = [
  { name: '普通', note: '照自己的步調，點亮平溪村', hp: 1, boss: 1, dmg: 1, n: 0, luck: 1 },
  { name: '困難', note: '小怪更多，燈籠王會下天燈雨', hp: 1.3, boss: 1.35, dmg: 1.35, n: 1, luck: 1.6 },
  { name: '噩夢', note: '小怪成群，燈籠王再多一招火環', hp: 1.5, boss: 1.75, dmg: 1.7, n: 2, luck: 2.4 },
  { name: '無盡', note: '', hp: 1, boss: 1, dmg: 1.35, n: 0, luck: 2 },
  { name: '煉獄', note: '', hp: 1.7, boss: 2.1, dmg: 1.95, n: 3, luck: 3.4 } // 編號 4，排在無盡前面顯示
];
// 煉獄每張地圖再乘的倍率：小怪生命、王的生命、受到的傷害（前面的地圖底子比較簡單，要補多一點）
// 煉獄分層：破一層開下一層。hl 是每張地圖破到第幾層，hs 是現在選第幾層。HLUP：每多一層，小怪生命、王生命、傷害各多幾成
export const HLMAX = 10, HLUP = [.15, .18, .08];
export const HELL = [[1.35, 1.75, 1.6], [1.3, 1.5, 1.55], [1.2, 1.4, 1.5], [1, 1, 1], [1.15, 1.2, 1.2], [1.15, 1.2, 1.25], [1.05, 1.1, 1.1]];
// 無盡燈塔：第 w 波值 12 ＋ w，乘上地圖倍率；倒下只帶走 KEEP 成
export const KEEP = 7, deepLuck = (w, m, g = 0) => Math.round((w * 12 + w * (w + 1) / 2) * ([1.1, 1.4, 1.7, 2, 2.3, 2.6, 2.9][m] + g / 100));
/* ---------- 每日挑戰 ---------- */
// 台灣時間半夜 12 點換題。同一天所有人的地圖和規則都一樣；七種規則每週輪一遍，順序每週不同
// mod：pow 攻擊、hp 生命、sp 怪的速度、ehp 怪的生命、xp 經驗倍率；ban 這天抽不到的能力；ico 圖示
export const RULES = {
  torn: { name: '絕招日', desc: '不能用普通攻擊，但絕招冷卻超短、更痛', ico: 'torn', pow: 1.3, ban: ['multi', 'rate', 'big', 'split', 'still', 'bolt'] },
  fast: { name: '飛毛腿日', desc: '怪跑得特別快，但經驗加倍', ico: 'move', sp: 1.55, xp: 2 },
  glass: { name: '玻璃日', desc: '生命只有一半，但攻擊力加倍', ico: 'dmg', hp: .5, pow: 2 },
  elite: { name: '菁英日', desc: '每一波都有菁英怪，打倒給很多經驗', ico: 'drum' },
  fuse: { name: '合體日', desc: '怪比較硬，但兩種能力各 1 級就能合體', ico: 'bolt', ehp: 1.3 },
  dash: { name: '衝刺日', desc: '攻擊變弱，但衝刺超快，起步還會爆炸', ico: 'dash', pow: .75 },
  grow: { name: '快快長大', desc: '怪的生命變多，但經驗加倍', ico: 'heal', ehp: 1.6, xp: 2 }
};
export const DAYLUCK = [80, 140, 200], dayKey = (t = Date.now()) => Math.floor((t + 288e5) / 864e5);
const week = w => { const L = Object.keys(RULES); let q = (w * 2654435761 >>> 0) || 1; for (let i = L.length - 1; i > 0; i--) { q = (q * 1103515245 + 12345) >>> 0; const j = (q >>> 8) % (i + 1); [L[i], L[j]] = [L[j], L[i]]; } return L; };
export const daily = (k = dayKey()) => { const w = Math.floor(k / 7), i = k - w * 7, L = week(w); if (week(w - 1)[6] === L[0]) [L[0], L[1]] = [L[1], L[0]]; return { k, rule: L[i], map: (k + w) % MAPS.length }; };
// 難度用這張地圖已經開放的最高難度（不含無盡）；還沒開放的地圖用普通
export const dayDiff = m => mapOpen(m) ? [2, 1, 0].find(i => open(i, P, m)) : 0;
export const dayNow = () => P.day.k === dayKey() ? P.day : { k: dayKey(), t: 0, w: 0, n: P.day.n };
const fresh = () => ({ v: 1, luck: 0, tr: Object.fromEntries(Object.keys(TRAIN).map(k => [k, 0])), win: [0, 0, 0, 0, 0], best: [0, 0, 0, 0, 0], top: [0, 0, 0, 0, 0], diff: 0, plays: 0, tips: 0, snd: 1, bgm: 70, effects: 80, fine: 1, left: 0, buddy: 'rabbit', hero: 'feng', hsn: 1, bx: { rabbit: 0, king: 0, ice: 0, thunder: 0, lion: 0, dragon: 0, cedar: 0, fort: 0 }, met: 0, nick: '', map: 0, win1: [0, 0, 0, 0, 0], best1: [0, 0, 0, 0, 0], top1: [0, 0, 0, 0, 0], win2: [0, 0, 0, 0, 0], best2: [0, 0, 0, 0, 0], top2: [0, 0, 0, 0, 0], win3: [0, 0, 0, 0, 0], best3: [0, 0, 0, 0, 0], top3: [0, 0, 0, 0, 0], win4: [0, 0, 0, 0, 0], best4: [0, 0, 0, 0, 0], top4: [0, 0, 0, 0, 0], win5: [0, 0, 0, 0, 0], best5: [0, 0, 0, 0, 0], top5: [0, 0, 0, 0, 0], win6: [0, 0, 0, 0, 0], best6: [0, 0, 0, 0, 0], top6: [0, 0, 0, 0, 0], bag: [], eq: {}, gid: 0, stone: 0, wash: null, hl: MAPS.map(() => 0), hs: MAPS.map(() => 1), hsent: MAPS.map(() => 0), dex: {}, set: {}, deep: MAPS.map(() => 0), dsec: MAPS.map(() => 0), sent: MAPS.map(() => 0), pid: '', day: { k: 0, t: 0, w: 0, n: 0 } });
export const setDone = (k, s = P) => Object.keys(GEAR).every(g => slot(g) !== k || s.dex[g]);
export const legDone = (k, s = P) => Object.keys(GEAR).every(g => slot(g) !== k || s.dex[g] === 4);
// 先領收滿的，再領傳說的。回傳現在可以領多少
export const prize = k => !P.set[k] ? setDone(k) ? SETP : 0 : P.set[k] < 2 && legDone(k) ? LEGP : 0;
export const canClaim = () => Object.keys(SLOT).some(prize);
export const claim = k => { const n = prize(k); if (!n) return false; P.set[k] = (P.set[k] || 0) + 1; P.luck += n; save(); return true; };
// 附加能力只留看得懂、沒重複、沒超過條數的
const goodAf = (a, r) => { const L = []; if (Array.isArray(a)) for (const q of a) if (Array.isArray(q) && Object.hasOwn(AF, q[0]) && L.length < NAF[r] && !L.some(w => w[0] === q[0])) L.push([q[0], int(q[1], 0, 3)]); return L; };
const load = o => {
  const s = fresh(); if (!o) try { o = JSON.parse(localStorage.getItem(KEY)); } catch { } if (!o || typeof o !== 'object') return s;
  if (Array.isArray(o.bag)) for (const i of o.bag.slice(0, BAG)) if (i && Object.hasOwn(GEAR, i.k) && !s.bag.some(q => q.id === i.id)) s.bag.push({ id: int(i.id, 1, 1e9), k: i.k, r: int(i.r, 0, 3), p: int(i.p, 0, MAXP), n: i.n ? 1 : 0, a: goodAf(i.a, int(i.r, 0, 3)), j: int(i.j, 0, MAXJ) });
  for (const i of s.bag) fillAf(i, seedOf(i));
  s.stone = int(o.stone, 0, 99999); { const w = o.wash, i = w && s.bag.find(q => q.id === w.id); if (i && i.a[w.l] && Object.hasOwn(AF, w.k) && !i.a.some((q, n) => n !== w.l && q[0] === w.k)) s.wash = { id: i.id, l: int(w.l, 0, 2), k: w.k, t: int(w.t, 0, 3) }; }
  s.gid = Math.max(int(o.gid, 0, 1e9), 0, ...s.bag.map(i => i.id)); for (const i of s.bag) if (o.eq?.[slot(i.k)] === i.id) s.eq[slot(i.k)] = i.id;
  // 圖鑑：每件拿過的最高稀有度（1～4）。舊存檔用背包裡有的補上
  for (const k in GEAR) { const n = Math.max(int(o.dex?.[k], 0, 4), 0, ...s.bag.filter(i => i.k === k).map(i => i.r + 1)); if (n) s.dex[k] = n; } for (const k in SLOT) { const n = int(o.set?.[k], 0, 2); if (n > 1 && Object.keys(s.dex).filter(g => slot(g) === k && s.dex[g] === 4).length > 6) s.set[k] = 2; /* 加新裝備前領過的不收回 */ else if (n && Object.keys(s.dex).filter(g => slot(g) === k).length > 4) s.set[k] = 1; }
  s.luck = int(o.luck, 0, 999999); for (const k in s.tr) s.tr[k] = int(o.tr?.[k], 0, MAXLV);
  for (const k of ['win', 'best', 'top', 'win1', 'best1', 'top1', 'win2', 'best2', 'top2', 'win3', 'best3', 'top3', 'win4', 'best4', 'top4', 'win5', 'best5', 'top5', 'win6', 'best6', 'top6']) for (let i = 0; i < 5; i++) s[k][i] = int(o[k]?.[i], 0, 99999);
  for (let i = 0; i < MAPS.length; i++) { s.hl[i] = s[MAPS[i].k[0]][4] ? int(o.hl?.[i], 1, HLMAX) : 0; s.hs[i] = int(o.hs?.[i], 1, Math.min(HLMAX, s.hl[i] + 1)); s.hsent[i] = int(o.hsent?.[i], 0, HLMAX); }
  s.plays = int(o.plays, 0, 99999); s.tips = o.tips ? 1 : 0; s.snd = o.snd === 0 ? 0 : 1;
  for (const k of ['bgm','effects']) if (Number.isFinite(o[k])) s[k] = int(o[k],0,100);
  s.fine = o.fine === undefined ? 1 : int(o.fine, 0, 2); s.left = o.left ? 1 : 0; s.met = int(o.met, 0, 9); s.nick = typeof o.nick === 'string' ? [...o.nick].slice(0, 8).join('') : ''; s.map = int(o.map, 0, MAPS.length - 1); if (!mapOpen(s.map, s)) s.map = 0; for (const k in s.bx) s.bx[k] = int(o.bx?.[k], 0, 999); if (BUDDY[o.buddy] && Object.hasOwn(BUDDY, o.buddy) && own(o.buddy, s)) s.buddy = o.buddy; if (Object.hasOwn(HERO, o.hero) && hasHero(o.hero, s)) s.hero = o.hero; s.hsn = int(o.hsn, 1, 9); for (let i = 0; i < MAPS.length; i++) { s.deep[i] = int(o.deep?.[i], 0, 999); s.dsec[i] = int(o.dsec?.[i], 0, 99999); s.sent[i] = int(o.sent?.[i], 0, 999); } s.pid = /^[a-z0-9]{16}$/.test(o.pid || '') ? o.pid : ''; { const d = o.day || {}; s.day = { k: int(d.k, 0, 999999), t: int(d.t, 0, 9999), w: d.w ? 1 : 0, n: int(d.n, 0, 99999) }; } s.diff = int(o.diff, 0, 4); if (!open(s.diff, s)) s.diff = 0; return s;
};
// 無盡：任何一張地圖打贏噩夢就開放
export const open = (i, s = P, m = s.map) => i > 3 ? rec(m, s).win[2] > 0 : i > 2 ? s.win[2] + s.win1[2] + s.win2[2] + s.win3[2] + s.win4[2] + s.win5[2] + s.win6[2] > 0 : i < 1 || rec(m, s).win[i - 1] > 0;
// 破了幾張地圖的煉獄
export const hells = (s = P) => MAPS.filter((_, m) => rec(m, s).win[4] > 0).length;
export let P = load();
export const save = () => { try { localStorage.setItem(KEY, JSON.stringify(P)); return true; } catch { return false; } };
// 搬進度：換到別的網址或手機時，用一串碼帶過去
export const toCode = () => 'WD1.' + btoa(unescape(encodeURIComponent(JSON.stringify(P))));
export const readCode = text => {
  const m = /^WD1\.([A-Za-z0-9+/]+={0,2})$/.exec(String(text).replace(/\s/g,''));
  if (!m) return null;
  try {
    const raw = JSON.parse(decodeURIComponent(escape(atob(m[1]))));
    if (raw?.v !== 1 || !Number.isFinite(raw.luck) || !Array.isArray(raw.win) ||
        !raw.tr || typeof raw.tr !== 'object' || Array.isArray(raw.tr)) return null;
    return load(raw);
  } catch { return null; }
};
export const fromCode = text => {
  const candidate = readCode(text);
  if (!candidate) return false;
  // 儲存失敗時，維持目前的記憶體進度。
  try { localStorage.setItem(KEY, JSON.stringify(candidate)); }
  catch { return false; }
  Object.assign(P, candidate);
  return true;
};
export const wipe = () => { const { snd, bgm, effects, fine, left } = P; Object.assign(P, fresh(), { snd, bgm, effects, fine, left }); try { localStorage.removeItem(KEY); } catch { } save(); };
export const buy = k => { const l = P.tr[k]; if (l >= MAXLV || P.luck < cost(l)) return false; P.luck -= cost(l); P.tr[k]++; save(); return true; };
// 裝備：放進背包（滿了就把最差的、沒穿的換成福氣）、穿脫、強化、換福氣
export const worn = () => P.bag.filter(i => P.eq[slot(i.k)] === i.id);
export const gearSum = () => total(worn());
export const isOn = i => P.eq[slot(i.k)] === i.id;
export const addItem = o => { const i = { a: [], j: 0, ...o, id: ++P.gid, n: 1 }; let sold = null; const first = !P.dex[i.k]; P.dex[i.k] = Math.max(P.dex[i.k] || 0, i.r + 1); P.bag.push(i); if (P.bag.length > BAG) { sold = P.bag.filter(q => !isOn(q)).sort((a, b) => score(a) - score(b))[0]; sell(sold); } const on = P.bag.includes(i) && !P.eq[slot(i.k)]; if (on) P.eq[slot(i.k)] = i.id; save(); return { i, on, sold, first }; };
export const equip = i => { const s = slot(i.k); if (P.eq[s] === i.id) delete P.eq[s]; else P.eq[s] = i.id; save(); };
export const sell = i => { const n = P.bag.indexOf(i); if (n < 0 || isOn(i)) return 0; P.bag.splice(n, 1); const w = worth(i); P.luck += w; P.stone += stoneOf(i); if (P.wash?.id === i.id) P.wash = null; save(); return w; };
// 升階：吃掉一件同名、同稀有度、沒穿的，升 1 階。便宜的排前面
export const mates = i => P.bag.filter(q => q !== i && q.k === i.k && q.r === i.r && !isOn(q)).sort((a, b) => score(a) - score(b));
export const ascend = (i, q) => { if ((i.j || 0) >= MAXJ || !mates(i).includes(q)) return false; P.bag.splice(P.bag.indexOf(q), 1); if (P.wash?.id === q.id) P.wash = null; i.j = (i.j || 0) + 1; save(); return true; };
// 洗第 l 條：扣洗鍊石，新的先放在 P.wash（關掉遊戲也還在），選了才換
export const wash = (i, l) => { if (P.wash || P.stone < WASH || !i.a?.[l]) return false; P.stone -= WASH; const [k, t] = rollAf(i.a.filter((_, n) => n !== l).map(q => q[0]), i.a[l]); P.wash = { id: i.id, l, k, t }; save(); return true; };
export const washEnd = take => { const w = P.wash, i = w && P.bag.find(q => q.id === w.id); if (i && take) i.a[w.l] = [w.k, w.t]; P.wash = null; save(); };
export const winStone = n => { P.stone += n * WIN_ST; save(); };
export const enhance = i => { const c = upCost(i); if (i.p >= MAXP || P.luck < c) return false; P.luck -= c; i.p++; save(); return true; };
export const canBuy = () => Object.values(P.tr).some(l => l < MAXLV && P.luck >= cost(l));
export const reward = (lit, win, kills, d, m = 0, g = 0, h = 1) => { const a = lit * 10, b = win ? 30 : 0, c = kills / 20 | 0; return { a, b, c, all: Math.round((a + b + c) * (DIFF[d].luck * (1 + .1 * (h - 1)) * MAPS[m].luck + g / 100)) }; };
