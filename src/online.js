// 燈籠廣場的連線。API 是空的就不顯示廣場按鈕
let API = 'https://script.google.com/macros/s/AKfycbwmNJJ84pJUCo_1gsArfui8V3v49hqXa3MCJjXOfJPQSu1wXsNyGqO00fnVKskdjTyZ/exec';
export const setApi = u => API = u;
// 只有公開網址（和電腦測試）連得出去，其他地方就不顯示按鈕
export const canPlaza = () => !!API && /(^|\.)github\.io$|^localhost$|^127\.0\.0\.1$/.test(location.hostname);
const KEY = 'windora_arpg_id'; let id = ''; try { id = localStorage.getItem(KEY) || ''; } catch { }
if (!/^[a-z0-9]{16}$/.test(id)) { id = [...crypto.getRandomValues(new Uint8Array(16))].map(n => (n % 36).toString(36)).join(''); try { localStorage.setItem(KEY, id); } catch { } }
// 編號代表「這個玩家」，暱稱和排行榜都認它。跟著進度碼走，換手機才不會丟掉自己的名字
export const useId = s => { if (/^[a-z0-9]{16}$/.test(s || '') && s !== id) { id = s; try { localStorage.setItem(KEY, id); } catch { } } return id; };
let timer = 0, on = false, busy = false, again = false, last = 0;
const ask = async (body, ms = 9000) => { const c = new AbortController, t = setTimeout(() => c.abort(), ms); try { const r = await fetch(API, { method: 'POST', body: JSON.stringify({ t: 'plaza', id, ...body }), signal: c.signal }); return await r.json(); } finally { clearTimeout(t); } };
// 暱稱和排行榜。回傳 { ok, why }：used 有人用了、bad 不能用、busy 太忙、net 連不上、old 對方還是舊版
const call = async body => { try { const o = await ask(body, 15000); return o.ok ? o : { ok: 0, why: o.why || (o.busy ? 'busy' : 'old') }; } catch { return { ok: 0, why: 'net' }; } };
export const claimName = n => call({ t: 'name', n });
export const sendScore = (n, m, w, s, k = 'e') => call({ t: 'score', n, m, w, s, k });
export const getTop = () => call({ t: 'top' });
// state() 給現在的自己，got(資料) 收別人，連不上時 got(null)
let state, got;
const tick = async () => { clearTimeout(timer); if (!on) return; if (busy) { again = true; return; } busy = true; again = false; last = Date.now(); let o = null; if (!document.hidden) { try { o = await ask(state()); } catch { } if (on) got(o && o.ok ? o : null); } busy = false; if (on) timer = setTimeout(tick, again ? 900 : 3200); };
export const enter = (s, g) => { state = s; got = g; on = true; again = false; tick(); };
export const poke = () => { if (!on) return; if (busy) { again = true; return; } clearTimeout(timer); timer = setTimeout(tick, Math.max(0, 1200 - (Date.now() - last))); };
export const leave = () => { if (!on) return; on = false; clearTimeout(timer); try { navigator.sendBeacon(API, JSON.stringify({ t: 'plaza', id, bye: 1 })); } catch { } };
addEventListener('pagehide', () => { if (on) try { navigator.sendBeacon(API, JSON.stringify({ t: 'plaza', id, bye: 1 })); } catch { } });
addEventListener('visibilitychange', () => { if (on && !document.hidden) poke(); });
