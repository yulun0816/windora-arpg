// 掉落試算：node tools/drops.mjs。每局兩隻菁英怪加王，跑 4000 個玩家
import { readFileSync } from 'fs';
const { roll, slot, GEAR } = await import('data:text/javascript,' + encodeURIComponent(readFileSync(new URL('../src/gear.js', import.meta.url), 'utf8')));
const N = 4000;
for (const [n, m, d] of [['平溪普通', 0, 0], ['平溪困難', 0, 1], ['冰雪普通', 1, 0], ['雷廟噩夢', 2, 2]]) {
  const c = [0, 0, 0, 0], full = [], at = [0, 0]; const all = Object.keys(GEAR).filter(k => !GEAR[k][3] || GEAR[k][3].map === m || d >= (GEAR[k][3].df || 9)).length, l = .5 * d + .35 * m;
  for (let i = 0; i < N; i++) { const has = {}; let g = 0; while (Object.keys(has).length < all && g < 900) { g++; for (const it of [roll(m, l + .3, 1, false, has, d), roll(m, l + .3, 1, false, has, d), roll(m, l + .8, 1, true, has, d)]) { if (g === 1) c[it.r]++; has[it.k] = 1; } if (g === 5) at[0] += Object.keys(has).length; } full.push(g); }
  full.sort((a, b) => a - b); console.log(n, '每局 精良/稀有/傳說', c.slice(1).map(x => (x / N).toFixed(2)).join(' / '), '｜5 局後平均', (at[0] / N).toFixed(1), '/', all, '件｜全收滿中位數', full[N / 2], '局');
}
