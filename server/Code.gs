/**
 * 風燈島 ARPG：燈籠廣場的後端（Google Apps Script）
 *
 * 廣場：只記「現在誰在廣場、站在哪、穿什麼」，放在暫存區，15 秒沒動靜就消失。
 * 「最近來過」只留暱稱和裝扮，最多 8 位，6 小時後消失。沒有聊天。
 * 暱稱和排行榜：存在這個專案自己的「指令碼屬性」，不用試算表。暱稱先取先贏，不能重複；
 * 排行榜每張地圖留前 50 名，只有玩家自己按上傳才會記。
 *
 * 部署：右上角「部署」→「新增部署作業」→ 類型選「網頁應用程式」
 *       執行身分：我　　誰可以存取：所有人
 */
const MAX = 10, ROOMS = 6, STALE = 15000, KEEP = 21600;
const BLOCK = ['幹', '操你', '婊', 'fuck', 'shit', '雞掰', '機掰', '智障', '垃圾', '去死']; // 不給看的暱稱，可以自己加
const RESERVE = ['小風', '官方', '管理員', '系統', '風燈島']; // 不能拿來當暱稱
const HIDE = []; // 要從排行榜拿掉的暱稱寫在這裡，例如 ['阿明']，存檔後重新部署新版本
const TOP = 50, MAPS = 8, IDLE = 180; // 名次留幾個、幾張地圖（先多留四張）、暱稱幾天沒用而且不在榜上就可以讓出來

function doGet() { return out_({ ok: 1, msg: '風燈島廣場運作中' }); }
function doPost(e) {
  try {
    const raw = e && e.postData && e.postData.contents || '';
    if (raw.length > 600) return out_({ ok: 0 });
    const b = JSON.parse(raw);
    return out_(b.t === 'plaza' ? plaza_(b) : b.t === 'name' ? locked_(b, setName_) : b.t === 'score' ? locked_(b, score_) : b.t === 'top' ? top_(b) : { ok: 0 });
  } catch (err) { return out_({ ok: 0 }); }
}
function out_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function num_(x, a) { x = Number(x); return isFinite(x) ? Math.round(Math.max(-a, Math.min(a, x)) * 100) / 100 : 0; }
function name_(s) {
  s = String(s == null ? '' : s).replace(/[\u0000-\u001f\u007f\u200b-\u200f\u2028-\u202f\u2060-\u206f\ufeff<>&"'`]/g, '').trim();
  s = Array.from(s).slice(0, 8).join('');
  const l = s.toLowerCase().replace(/\s/g, '');
  return !l || BLOCK.some(w => l.indexOf(w) >= 0) ? '小風' : s;
}
// 對外只給縮短過的代號，別人拿不到真正的編號
function pub_(id) { let h = 5381; for (let i = 0; i < id.length; i++) h = (h * 33 ^ id.charCodeAt(i)) >>> 0; return h.toString(36); }

/* ---------- 暱稱：先取先贏 ---------- */
const ID = /^[a-z0-9]{12,24}$/;
function props_() { return PropertiesService.getScriptProperties(); }
function day_() { return Math.floor(Date.now() / 864e5); }
// 全形半形、大小寫、空白不同，都算同一個名字
function key_(s) { return s.normalize('NFKC').toLowerCase().replace(/[\s\u3164\u115f\u1160\u00ad\u034f\ufe00-\ufe0f]/g, ''); }
// 兩種榜：b 是無盡（比波數）、h 是煉獄（比層數）。每種每張地圖一份
function parse_(s) { try { return JSON.parse(s || '[]'); } catch (e) { return []; } }
function boards_() { const all = props_().getProperties(), L = []; ['b', 'h'].forEach(k => { for (let m = 0; m < MAPS; m++) L.push({ key: k + m, list: parse_(all[k + m]) }); }); return L; }
function locked_(b, fn) {
  if (!ID.test(String(b.id || ''))) return { ok: 0, why: 'id' };
  const lock = LockService.getScriptLock(); if (!lock.tryLock(6000)) return { ok: 0, why: 'busy' };
  try { return fn(b); } finally { lock.releaseLock(); }
}
function sweep_() { // 滿了才清：很久沒用、也不在排行榜上的暱稱
  const p = props_(), all = p.getProperties(), keep = {}; boards_().forEach(o => o.list.forEach(q => keep[q.i] = 1));
  for (const k in all) if (k.indexOf('n_') === 0) { const v = all[k].split('|'); if (!keep[v[0]] && day_() - v[1] > IDLE) { p.deleteProperty(k); p.deleteProperty('i_' + v[0]); } }
}
function claim_(id, raw) {
  const n = name_(raw), k = key_(n), p = props_();
  if (!k || RESERVE.some(w => key_(w) === k) || BLOCK.some(w => k.indexOf(w) >= 0) || HIDE.some(w => key_(w) === k)) return { ok: 0, why: 'bad' };
  const had = p.getProperty('n_' + k), v = had ? had.split('|') : null; if (v && v[0] !== id) return { ok: 0, why: 'used' };
  const old = p.getProperty('i_' + id), put = () => { p.setProperty('n_' + k, id + '|' + day_()); p.setProperty('i_' + id, k); };
  if (!v || old !== k || day_() - v[1] > 7) { try { put(); } catch (e) { sweep_(); put(); } }
  if (old && old !== k) { const o = p.getProperty('n_' + old); if (o && o.split('|')[0] === id) p.deleteProperty('n_' + old); }
  if (!v || old !== k) boards_().forEach(o => { const q = o.list.find(q => q.i === id); if (q && q.n !== n) { q.n = n; p.setProperty(o.key, JSON.stringify(o.list)); } });
  return { ok: 1, n: n };
}
function setName_(b) { return claim_(b.id, b.n); }

/* ---------- 排行榜：無盡燈塔最高波數、煉獄最高層數 ---------- */
function int_(x, a, b) { x = Math.floor(Number(x)); return x >= a && x <= b ? x : -1; }
function score_(b) {
  const hell = b.k === 'h', m = int_(b.m, 0, MAPS - 1), w = int_(b.w, 1, hell ? 30 : 300), t = int_(b.s, 0, 36000);
  // 煉獄一局再快也要半分鐘；無盡一波最快也要好幾秒，時間短得不合理就不收。0 是舊版沒記到時間的紀錄
  if (m < 0 || w < 0 || t < 0 || t && t < (hell ? 30 : w * 6)) return { ok: 0, why: 'score' };
  const cache = CacheService.getScriptCache(), ck = 'up' + b.id; if (cache.get(ck)) return { ok: 0, why: 'busy' };
  const c = claim_(b.id, b.n); if (!c.ok) return c;
  const key = (hell ? 'h' : 'b') + m, L = parse_(props_().getProperty(key)), q = L.find(q => q.i === b.id);
  if (!q) L.push({ i: b.id, n: c.n, w: w, t: t }); else if (w > q.w || w === q.w && t && (!q.t || t < q.t)) { q.w = w; q.t = t; }
  L.sort((a, b) => b.w - a.w || (a.t || 1e9) - (b.t || 1e9)); props_().setProperty(key, JSON.stringify(L.slice(0, TOP))); cache.put(ck, '1', 3);
  return top_(b);
}
function top_(b) {
  const id = String(b.id || ''), all = boards_().map(o => o.list.filter(q => !HIDE.some(w => key_(w) === key_(q.n))).map(q => ({ n: q.n, w: q.w, t: q.t, me: q.i === id ? 1 : 0 })));
  return { ok: 1, top: all.slice(0, MAPS), hell: all.slice(MAPS) };
}

function plaza_(b) {
  const id = String(b.id || '');
  if (!ID.test(id)) return { ok: 0 };
  const now = Date.now(), cache = CacheService.getScriptCache(), lock = LockService.getScriptLock();
  if (!lock.tryLock(4000)) return { ok: 0, busy: 1 };
  try {
    const keys = []; for (let r = 0; r < ROOMS; r++) keys.push('room' + r);
    const got = cache.getAll(keys.concat('past')), rooms = keys.map(k => { let m = {}; try { m = JSON.parse(got[k] || '{}'); } catch (e) { } for (const i in m) if (!(now - m[i].s < STALE)) delete m[i]; return m; });
    let r = rooms.findIndex(m => m[id]); const old = r >= 0 ? rooms[r][id] : null;
    if (b.bye) { if (r >= 0) { delete rooms[r][id]; cache.put(keys[r], JSON.stringify(rooms[r]), 120); } return { ok: 1 }; }
    if (r < 0) { // 先進人多但沒滿的，才遇得到人
      let best = -1; rooms.forEach((m, i) => { const n = Object.keys(m).length; if (n < MAX && n > best) { best = n; r = i; } });
      if (r < 0) return { ok: 1, full: 1, list: [], past: [] };
    }
    // 進場或改名時才查一次暱稱；被別人取走的就先顯示「小風」
    const raw = Array.from(String(b.n == null ? '' : b.n)).slice(0, 16).join('');
    let nm = old && old.r === raw ? { n: old.n, d: old.d } : null; if (!nm) { let c = { ok: 0 }; try { c = claim_(id, raw); } catch (e) { } nm = { n: c.ok ? c.n : '小風', d: c.why === 'used' ? 1 : 0 }; }
    const me = { s: now, r: raw, d: nm.d, n: nm.n, x: num_(b.x, 21), z: num_(b.z, 21), a: num_(b.a, 7),
      g: (Array.isArray(b.g) ? b.g : []).filter(k => /^(hat|fan|cape|charm)[0-9a-z]$/.test(k)).slice(0, 4),
      b: /^[a-z]{2,10}$/.test(b.b) ? b.b : '', e: Math.max(0, Math.min(3, b.e | 0)), k: (b.k | 0) & 65535, h: Math.max(0, Math.min(MAPS, b.h | 0)) };
    rooms[r][id] = me; cache.put(keys[r], JSON.stringify(rooms[r]), 120);
    let past = []; try { past = JSON.parse(got.past || '[]'); } catch (e) { }
    const p = pub_(id);
    if (!old) { past = [{ p: p, n: me.n, g: me.g, b: me.b }].concat(past.filter(q => q.p !== p)).slice(0, 8); cache.put('past', JSON.stringify(past), KEEP); }
    const list = Object.keys(rooms[r]).filter(i => i !== id).map(i => { const q = rooms[r][i]; return { p: pub_(i), n: q.n, x: q.x, z: q.z, a: q.a, g: q.g, b: q.b, e: q.e, k: q.k, h: q.h || 0 }; });
    return { ok: 1, dup: me.d, list: list, past: past.filter(q => q.p !== p && !list.some(o => o.p === q.p)) };
  } finally { lock.releaseLock(); }
}
