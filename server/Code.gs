/**
 * 風燈島 ARPG：燈籠廣場的後端（Google Apps Script）
 *
 * 只記「現在誰在廣場、站在哪、穿什麼」，放在暫存區，15 秒沒動靜就消失，不寫進任何檔案或試算表。
 * 「最近來過」只留暱稱和裝扮，最多 8 位，6 小時後消失。沒有聊天，也不收其他資料。
 *
 * 部署：右上角「部署」→「新增部署作業」→ 類型選「網頁應用程式」
 *       執行身分：我　　誰可以存取：所有人
 */
const MAX = 10, ROOMS = 6, STALE = 15000, KEEP = 21600;
const BLOCK = ['幹', '操你', '婊', 'fuck', 'shit', '雞掰', '機掰', '智障', '垃圾', '去死']; // 不給看的暱稱，可以自己加

function doGet() { return out_({ ok: 1, msg: '風燈島廣場運作中' }); }
function doPost(e) {
  try {
    const raw = e && e.postData && e.postData.contents || '';
    if (raw.length > 600) return out_({ ok: 0 });
    const b = JSON.parse(raw);
    return out_(b.t === 'plaza' ? plaza_(b) : { ok: 0 });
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

function plaza_(b) {
  const id = String(b.id || '');
  if (!/^[a-z0-9]{12,24}$/.test(id)) return { ok: 0 };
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
    const me = { s: now, n: name_(b.n), x: num_(b.x, 21), z: num_(b.z, 21), a: num_(b.a, 7),
      g: (Array.isArray(b.g) ? b.g : []).filter(k => /^(hat|fan|cape|charm)[0-6]$/.test(k)).slice(0, 4),
      b: ['rabbit', 'king', 'ice', 'thunder'].indexOf(b.b) >= 0 ? b.b : '', e: Math.max(0, Math.min(3, b.e | 0)), k: (b.k | 0) & 65535 };
    rooms[r][id] = me; cache.put(keys[r], JSON.stringify(rooms[r]), 120);
    let past = []; try { past = JSON.parse(got.past || '[]'); } catch (e) { }
    const p = pub_(id);
    if (!old) { past = [{ p: p, n: me.n, g: me.g, b: me.b }].concat(past.filter(q => q.p !== p)).slice(0, 8); cache.put('past', JSON.stringify(past), KEEP); }
    const list = Object.keys(rooms[r]).filter(i => i !== id).map(i => { const q = rooms[r][i]; return { p: pub_(i), n: q.n, x: q.x, z: q.z, a: q.a, g: q.g, b: q.b, e: q.e, k: q.k }; });
    return { ok: 1, list: list, past: past.filter(q => q.p !== p && !list.some(o => o.p === q.p)) };
  } finally { lock.releaseLock(); }
}
