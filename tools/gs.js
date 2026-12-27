// 在電腦上跑 server/Code.gs，給測試用
const fs = require('fs'), http = require('http'), store = new Map; let busy = 0;
global.CacheService = { getScriptCache: () => ({ get: k => store.get(k) ?? null, getAll: L => Object.fromEntries(L.filter(k => store.has(k)).map(k => [k, store.get(k)])), put: (k, v, t) => { if (typeof v !== 'string' || v.length > 100000 || t > 21600) throw Error('cache'); store.set(k, v); } }) };
global.LockService = { getScriptLock: () => ({ tryLock: () => !busy && (busy = 1, true), releaseLock: () => { busy = 0; } }) };
global.ContentService = { MimeType: { JSON: 'j' }, createTextOutput: s => ({ s, setMimeType() { return this; } }) };
(0, eval)(fs.readFileSync(__dirname + '/../server/Code.gs', 'utf8') + ';globalThis.doPost=doPost;globalThis.doGet=doGet;globalThis.name_=name_;');
const ask = b => JSON.parse(doPost({ postData: { contents: typeof b === 'string' ? b : JSON.stringify(b) } }).s);
if (process.argv[2] === 'test') {
  const ok = (n, c, x) => console.log(c ? '✓' : '✗', n, c ? '' : JSON.stringify(x)), id = i => ('p' + i).padEnd(16, 'a'); let r;
  ok('壞資料不會出錯', [ask('{'), ask('null'), ask({}), ask({ t: 'plaza', id: '<x>' }), ask('x'.repeat(900))].every(o => o.ok === 0));
  ask({ t: 'plaza', id: id(1), n: '<b>阿明</b>一二三四五六七八', x: 999, z: 'x', g: ['hat1', 'evil', 'fan9'], b: 'zzz' }); r = ask({ t: 'plaza', id: id(2), n: '小美', x: 1, z: 2, g: [], b: 'king', e: 2, k: 5 }); ok('看得到別人、內容有清乾淨', r.list.length === 1 && !/[<>]/.test(r.list[0].n) && [...r.list[0].n].length <= 8 && r.list[0].x === 21 && r.list[0].g.join() === 'hat1' && r.list[0].b === '', r);
  ok('不會洩漏玩家編號', !JSON.stringify(r).includes(id(1)), r); ok('不雅暱稱會換掉', name_('F u c k 你') === '小風' && name_('=1+1') === '=1+1' && name_('') === '小風');
  ask({ t: 'plaza', id: id(1), bye: 1 }); r = ask({ t: 'plaza', id: id(2), n: '小美' }); ok('離開就消失、留在最近來過', r.list.length === 0 && r.past.length === 1, r);
  for (let i = 10; i < 25; i++) r = ask({ t: 'plaza', id: id(i), n: 'n' + i }); ok('一間最多 10 人，滿了開下一間', Object.keys(JSON.parse(store.get('room0'))).length === 10 && Object.keys(JSON.parse(store.get('room1'))).length === 6, r);
  const m = JSON.parse(store.get('room0')); for (const k in m) m[k].s -= 20000; store.set('room0', JSON.stringify(m)); r = ask({ t: 'plaza', id: id(2), n: '小美' }); ok('15 秒沒動靜就清掉', r.ok === 1 && !r.list.some(q => /^n1[0-8]$/.test(q.n)), r); ok('最近來過最多 8 位', JSON.parse(store.get('past')).length === 8);
} else http.createServer((q, s) => { let b = ''; q.on('data', d => b += d); q.on('end', () => { s.writeHead(200, { 'access-control-allow-origin': '*' }); s.end(q.method === 'POST' ? doPost({ postData: { contents: b } }).s : doGet().s); }); }).listen(8791, '127.0.0.1');
