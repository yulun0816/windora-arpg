// 進度：福氣、修行、難度、最佳紀錄、設定。存在玩家的瀏覽器，讀不到就當新玩家
const KEY = 'windora_arpg_save';
const int = (v, a, b) => { v = Math.floor(Number(v)); return v >= a ? Math.min(v, b) : a; };
export const TRAIN = { // 名稱、每級說明、每級加多少、單位、圖示字
  hp: ['生命', '最大生命', 3, '', '命'], atk: ['攻擊', '攻擊力', 2.5, '%', '力'], move: ['移動', '走路速度', 1, '%', '跑'],
  dash: ['衝刺', '衝刺冷卻', -2.5, '%', '衝'], torn: ['龍捲風', '龍捲風冷卻', -2.5, '%', '捲']
};
export const MAXLV = 10;
export const cost = l => 8 + l * 6;
// hp 小怪生命、boss 王的生命、dmg 受到的傷害、n 每波多幾隻、luck 福氣倍率
export const DIFF = [
  { name: '普通', note: '照自己的步調，點亮平溪村', hp: 1, boss: 1, dmg: 1, n: 0, luck: 1 },
  { name: '困難', note: '小怪更多，燈籠王會下天燈雨', hp: 1.3, boss: 1.35, dmg: 1.35, n: 1, luck: 1.6 },
  { name: '噩夢', note: '小怪成群，燈籠王再多一招火環', hp: 1.5, boss: 1.75, dmg: 1.7, n: 2, luck: 2.4 }
];
const fresh = () => ({ v: 1, luck: 0, tr: Object.fromEntries(Object.keys(TRAIN).map(k => [k, 0])), win: [0, 0, 0], best: [0, 0, 0], top: [0, 0, 0], diff: 0, plays: 0, tips: 0, snd: 1, fine: 1, left: 0 });
const load = () => {
  const s = fresh(); let o; try { o = JSON.parse(localStorage.getItem(KEY)); } catch { } if (!o || typeof o !== 'object') return s;
  s.luck = int(o.luck, 0, 999999); for (const k in s.tr) s.tr[k] = int(o.tr?.[k], 0, MAXLV);
  for (const k of ['win', 'best', 'top']) for (let i = 0; i < 3; i++) s[k][i] = int(o[k]?.[i], 0, 99999);
  s.plays = int(o.plays, 0, 99999); s.tips = o.tips ? 1 : 0; s.snd = o.snd === 0 ? 0 : 1; s.fine = o.fine === undefined ? 1 : int(o.fine, 0, 2); s.left = o.left ? 1 : 0; s.diff = int(o.diff, 0, 2); if (!open(s.diff, s)) s.diff = 0; return s;
};
export const open = (i, s = P) => i < 1 || s.win[i - 1] > 0;
export let P = load();
export const save = () => { try { localStorage.setItem(KEY, JSON.stringify(P)); return true; } catch { return false; } };
export const wipe = () => { const { snd, fine, left } = P; Object.assign(P, fresh(), { snd, fine, left }); try { localStorage.removeItem(KEY); } catch { } save(); };
export const buy = k => { const l = P.tr[k]; if (l >= MAXLV || P.luck < cost(l)) return false; P.luck -= cost(l); P.tr[k]++; save(); return true; };
export const canBuy = () => Object.values(P.tr).some(l => l < MAXLV && P.luck >= cost(l));
export const reward = (lit, win, kills, d) => { const a = lit * 10, b = win ? 30 : 0, c = kills / 20 | 0; return { a, b, c, all: Math.round((a + b + c) * DIFF[d].luck) }; };
