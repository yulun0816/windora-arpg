import * as T from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { make } from './chars.js';
import { buildWorld, LAMPS, RAD, START, solids, glow, glowMat } from './world.js';
import { sfx, music, setMood, unlock, toggle } from './sound.js';

const $ = i => document.getElementById(i), TAU = Math.PI * 2, clamp = (v, a, b) => v < a ? a : v > b ? b : v, rnd = (a, b) => a + Math.random() * (b - a), pickR = a => a[Math.random() * a.length | 0];

/* ---------- 畫面 ---------- */
const rn = new T.WebGLRenderer({ canvas: $('gl'), antialias: true, powerPreference: 'high-performance' });
rn.toneMapping = T.ACESFilmicToneMapping; rn.shadowMap.enabled = true; rn.shadowMap.type = T.PCFShadowMap;
const S = new T.Scene, C = new T.PerspectiveCamera(42, 1, 1, 130); S.background = new T.Color(0x4a3384); S.fog = new T.Fog(0x4a3384, 32, 62);
{ const p = new T.PMREMGenerator(rn); S.environment = p.fromScene(new RoomEnvironment, .04).texture; }
const hemi = new T.HemisphereLight(0xb8b0ff, 0x5a4468, 1.35); S.add(hemi);
const sun = new T.DirectionalLight(0xffc8a0, 1.7); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -15, right: 15, top: 17, bottom: -17, near: 1, far: 60 }); sun.shadow.bias = -.001; sun.shadow.normalBias = .08; S.add(sun, sun.target);
const world = buildWorld(S), ov = $('ov').getContext('2d');
let VW, VH, DPR = Math.min(devicePixelRatio || 1, 2), camD = 22;
const size = () => { VW = innerWidth; VH = innerHeight; rn.setPixelRatio(DPR); rn.setSize(VW, VH, false); const d = Math.min(devicePixelRatio || 1, 2); $('ov').width = VW * d; $('ov').height = VH * d; ov.setTransform(d, 0, 0, d, 0, 0); C.aspect = VW / VH; camD = VW / VH < .8 ? 24 : 19; C.updateProjectionMatrix(); };
addEventListener('resize', size); size();

/* ---------- 特效池 ---------- */
const ADD = (c, o = 1) => new T.MeshBasicMaterial({ color: c, transparent: true, opacity: o, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, toneMapped: false });
const pool = (mk) => { const f = []; return { get() { const m = f.pop() || mk(); m.visible = true; return m; }, put(m) { m.visible = false; f.push(m); } }; };
const crescent = (() => { const s = new T.Shape; s.absarc(0, 0, 1, -1.15, 1.15, false); s.absarc(-.42, 0, 1.12, .92, -.92, true); const g = new T.ShapeGeometry(s, 14); g.rotateX(-Math.PI / 2); g.translate(-.55, 0, 0); return g; })();
const bladeP = pool(() => { const m = new T.Mesh(crescent, ADD(0xcfeaff, .95)); S.add(m); return m; });
const ringG = new T.RingGeometry(.82, 1, 48).rotateX(-Math.PI / 2), discG = new T.CircleGeometry(1, 40).rotateX(-Math.PI / 2), barG = new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2).translate(0, 0, .5);
const ringP = pool(() => { const m = new T.Mesh(ringG, ADD(0xffffff)); S.add(m); return m; });
const shotP = pool(() => { const g = new T.Group; g.add(new T.Mesh(new T.SphereGeometry(.3, 12, 8), new T.MeshBasicMaterial({ toneMapped: false })), new T.Sprite(glowMat(0xffffff, .9))); g.children[1].scale.setScalar(1.7); S.add(g); return g; });
const orbP = pool(() => { const g = new T.Group; g.add(new T.Mesh(new T.OctahedronGeometry(.2), new T.MeshBasicMaterial({ color: 0x8ae0ff, toneMapped: false })), new T.Sprite(glowMat(0x50b0ff, .7))); S.add(g); return g; });
const zoneP = pool(() => { const g = new T.Group, m = (c, o) => new T.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, toneMapped: false }); g.add(new T.Mesh(discG, m(0xff3a3a, .22)), new T.Mesh(discG, m(0xff5040, .4)), new T.Mesh(ringG, m(0xffb0a0, .9))); g.position.y = .07; S.add(g); return g; });
const lineP = pool(() => { const g = new T.Group, m = o => new T.MeshBasicMaterial({ color: 0xff4038, transparent: true, opacity: o, depthWrite: false, toneMapped: false }); g.add(new T.Mesh(barG, m(.25)), new T.Mesh(barG, m(.45))); g.position.y = .07; S.add(g); return g; });
const NP = 260, pm = new T.InstancedMesh(new T.IcosahedronGeometry(.13, 0), new T.MeshBasicMaterial({ toneMapped: false }), NP), PT = [...Array(NP)].map(() => ({ l: 0 })), M4 = new T.Matrix4, COL = new T.Color; pm.frustumCulled = false; for (let i = 0; i < NP; i++) pm.setColorAt(i, COL.set(0xffffff)); S.add(pm); let pi = 0;
const puff = (x, y, z, n, c, sp = 5, up = 3, s = 1) => { for (let i = 0; i < n; i++) { const p = PT[pi], a = Math.random() * TAU, v = sp * (.4 + Math.random() * .6); Object.assign(p, { x, y, z, vx: Math.cos(a) * v, vz: Math.sin(a) * v, vy: up * (.5 + Math.random()), l: 1, d: rnd(1.4, 2.6), s: s * rnd(.7, 1.5) }); pm.setColorAt(pi, COL.set(c)); pi = (pi + 1) % NP; } pm.instanceColor.needsUpdate = true; };
const rings = []; const ring = (x, z, r0, r1, t, c, y = .12, o = r1 > 6 ? .4 : .9) => { const m = ringP.get(); m.material.color.set(c); m.position.set(x, y, z); rings.push({ m, r0, r1, t, T: t, o }); };
const nums = []; const num = (x, y, z, s, c, big) => { if (nums.length > 40) nums.shift(); nums.push({ x: x + rnd(-.3, .3), y, z, s, c, big, t: 0 }); };

// 龍捲風模型：會轉的風帶
const tornGeo = (() => { const p = [], ix = [], cl = []; let o = 0; for (let k = 0; k < 7; k++) { const N = 40, ph = k * .9, st = k * .09; for (let i = 0; i <= N; i++) { const u = i / N, t = Math.min(1, st + u * .5), a = ph + u * 9, r = .22 + 1.25 * Math.pow(t, 1.2), w = .3 * Math.sin(u * Math.PI) * (.4 + t); for (const q of [-1, 1]) { p.push(Math.cos(a) * r, t * 3 + q * w * .5, Math.sin(a) * r); const c = k % 2 ? 1 : .7; cl.push(c * .8, c * .92, 1); } if (i < N) { const b = o + i * 2; ix.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); } } o += (N + 1) * 2; } const g = new T.BufferGeometry; g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('color', new T.Float32BufferAttribute(cl, 3)); g.setIndex(ix); return g; })();
const tornM = o => { const m = new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: o, side: T.DoubleSide, depthWrite: false, toneMapped: false }); return new T.Mesh(tornGeo, m); };
const tornP = pool(() => { const m = tornM(.8); S.add(m); return m; });

/* ---------- 主角與狀態 ---------- */
const hero = new T.Group, hb = make.feng(); hb.scale.setScalar(.62); const skirt = tornM(.75); skirt.scale.set(.42, .28, .42); hero.add(hb, skirt); S.add(hero);
const pal = make.rabbit(); pal.scale.setScalar(.45); S.add(pal);
const lans = [...Array(5)].map(() => { const m = make.sky(); m.scale.setScalar(.34); S.add(m); return m; });
const arrow = new T.Mesh(new T.ConeGeometry(.28, .7, 4), new T.MeshBasicMaterial({ color: 0xffd040, toneMapped: false })); S.add(arrow);
const kingA = make.king(), kingB = make.kingHappy(), kingG = new T.Group; kingG.add(kingA, kingB); kingG.scale.setScalar(1.35); S.add(kingG); const kGlow = glow(kingG, 0, 0, -.6, 7, 0xff6a20, .5);
const EP = Object.fromEntries(['cloud', 'bad', 'cracker'].map(k => [k, pool(() => { const m = make[k](); S.add(m); return m; })]));
const ED = { cloud: { hp: 26, r: .75, sp: 2.6, d: 12, s: .72, y: 1.25, xp: 1 }, bad: { hp: 30, r: .65, sp: 2, d: 11, s: .72, y: 1.35, xp: 2 }, cracker: { hp: 17, r: .55, sp: 3.7, d: 18, s: .66, y: .85, xp: 1 } };

let G, E = [], B = [], K = [], Z = [], O = [], X = [], mode = 'menu', shake = 0, stop = 0, slow = 1;
const inp = { x: 0, z: 0, on: false };
for (const o of [hero, kingG]) o.rotation.order = 'YXZ';
const up2 = a => -.38 * Math.max(0, Math.cos(a)); // 面向鏡頭時抬頭，看得到臉
const cam = new T.Vector3, look = new T.Vector3;

/* ---------- 升級與寶物 ---------- */
const UP = {
  multi: ['刃', '風刃＋1', '每次多射一道風刃', 4], dmg: ['力', '強風', '攻擊力 ＋25%', 5], rate: ['快', '疾風', '攻擊速度 ＋18%', 5], big: ['大', '巨刃', '風刃變大，多穿過 1 隻', 3],
  torn: ['捲', '大龍捲', '龍捲風更大、更痛，冷卻更短', 4], dash: ['衝', '爆衝', '衝刺結束時炸開一圈風', 3], lan: ['燈', '護身天燈', '天燈繞著你轉，碰到就燒', 5], pal: ['兔', '月兔助陣', '月兔會跳出去踩敵人', 4],
  bolt: ['雷', '連鎖雷', '每 5 刀劈下一道雷，會連到旁邊', 4], heal: ['福', '福氣護體', '最大生命 ＋20，補血 30', 4], move: ['跑', '順風', '走得更快，撿東西範圍變大', 3]
};
const RARE = { scarf: ['巾', '紅圍巾', '衝刺可以連用兩次'], bell: ['鈴', '金鈴鐺', '每次升級、每 8 秒震開身邊的敵人'], purse: ['袋', '福氣荷包', '倒下時復活一次，補一半生命'], ice: ['冰', '冰晶', '風刃會讓敵人變慢'], drum: ['鼓', '雷公鼓', '對燈籠王的傷害 ＋30%'], tea: ['茶', '熱奶茶', '打倒敵人有機會補血'] };
const u = k => G.up[k] || 0;
const showPick = (rare) => {
  if (mode !== 'play') return; const L = rare ? Object.keys(RARE).filter(k => !G.rare[k]) : Object.keys(UP).filter(k => u(k) < UP[k][3]); const c = []; while (c.length < 3 && L.length) c.push(L.splice(Math.random() * L.length | 0, 1)[0]);
  if (!c.length) return; mode = 'pick'; msgT = 0; $('msg').style.opacity = 0; G.offer = c; G.offRare = rare; inp.on = false; inp.x = inp.z = 0; joy = null; $('pt').textContent = rare ? '燈塔點亮了！選一件寶物' : `升到 Lv ${G.lv}！選一個能力`;
  $('cards').innerHTML = c.map((k, i) => { const d = rare ? RARE[k] : UP[k]; return `<button class="card${rare ? ' rare' : ''}" data-i="${i}"><em>${d[0]}</em><div><b>${d[1]}${rare ? '' : `<small>${u(k) ? `${u(k)} → ${u(k) + 1} 級` : '新能力'}</small>`}</b><span>${d[2]}</span></div></button>`; }).join(''); $('pick').hidden = false; G.pickAt = performance.now();
};
const choose = i => { const k = G.offer[i]; if (!k) return; if (G.offRare) G.rare[k] = 1; else { G.up[k] = u(k) + 1; if (k === 'heal') { G.mhp += 20; heal(30); } } $('pick').hidden = true; mode = 'play'; if (G.rare.bell) nova(G.x, G.z, 4, 14); G.inv = Math.max(G.inv, .8); hud(); };
$('cards').onclick = e => { const b = e.target.closest('.card'); if (b && performance.now() - G.pickAt > 350) choose(+b.dataset.i); };

/* ---------- 開局 ---------- */
const clear = () => { E.forEach(e => EP[e.k].put(e.m)); B.forEach(b => shotP.put(b.m)); K.forEach(b => bladeP.put(b.m)); Z.forEach(z => (z.line ? lineP : zoneP).put(z.m)); O.forEach(o => orbP.put(o.m)); X.forEach(t => tornP.put(t.m)); rings.forEach(r => ringP.put(r.m)); E = []; B = []; K = []; Z = []; O = []; X = []; rings.length = nums.length = 0; };
const start = () => {
  clear(); G = { x: START[0], z: START[1], vx: 0, vz: 0, a: Math.PI, hp: 100, mhp: 100, inv: 1, lv: 1, xp: 0, need: 5, up: {}, rare: {}, t: 0, kills: 0, atk: .3, cut: 0, dashT: 0, dx: 0, dz: 0, dCd: 0, dN: 1, tCd: 0, lit: 0, fight: -1, wave: 0, sp: 2, boss: null, late: [], sq: 0, bell: 8, palT: 2, taken: 0, tipK: 0, moved: 0, dashed: 0, torned: 0 };
  world.zones.forEach(z => z.set(false)); world.sky.forEach(s => s.visible = false); kingG.visible = false; light(0); mode = 'play'; stop = 0; slow = 1; setMood(1);
  for (const i of ['start', 'end', 'pick', 'pause', 'boss']) $(i).hidden = true; for (const i of ['hud', 'dash', 'torn']) $(i).hidden = false; cam.set(G.x, 0, G.z); hud(); msg('點亮三座燈塔', '跟著黃色箭頭走');
};
const light = n => { hemi.intensity = 1.35 + n * .28; sun.intensity = 1.7 + n * .25; S.background.set(0x4a3384).lerp(COL.set(0xb0608c), n * .17); S.fog.color.copy(S.background); };
const later = (t, f) => G.late.push({ t, f });
let msgT = 0; const msg = (a, b = '', t = 2.2) => { $('msg').innerHTML = a + (b ? `<small>${b}</small>` : ''); $('msg').style.opacity = 1; msgT = t; };

/* ---------- 戰鬥 ---------- */
const heal = n => { const h = Math.min(n, G.mhp - G.hp); G.hp += h; if (h > 1) num(G.x, 2.6, G.z, '+' + Math.round(h), '#8dff9a', 1); };
const spawn = (k, x, z, tag) => { const d = ED[k], n = G.lit, hp = d.hp * (1 + n * .95 + G.t / 300); const r = Math.hypot(x, z); if (r > RAD - 1) { x *= (RAD - 1) / r; z *= (RAD - 1) / r; } const e = { k, x, z, r: d.r, hp, mhp: hp, m: EP[k].get(), kx: 0, kz: 0, t: rnd(.6, 1.6), st: 0, fl: 0, born: .45, tag, a: 0, ph: Math.random() * 9, slow: 0, sp: d.sp * (1 + n * .08) }; E.push(e); puff(x, .5, z, 6, 0x8a6ad8, 3, 2); return e; };
const nova = (x, z, r, d) => { ring(x, z, .5, r, .35, 0xbfe4ff); for (const e of [...E]) { const q = Math.hypot(e.x - x, e.z - z); if (q < r + e.r) hurt(e, d, (e.x - x) / (q || 1) * 11, (e.z - z) / (q || 1) * 11); } const b = G.boss; if (b && b.hit && Math.hypot(b.x - x, b.z - z) < r + 2) hurtBoss(d); };
const pow = () => 10 * (1 + .25 * u('dmg'));
const hurt = (e, d, kx = 0, kz = 0) => {
  if (e.hp <= 0) return; const cr = Math.random() < .12; if (cr) d *= 1.8; e.hp -= d; e.fl = 1; const h = e.k === 'cracker' && e.st ? 1.3 : 1; e.kx += kx * h; e.kz += kz * h; num(e.x, 2.2, e.z, Math.round(d), cr ? '#ffd24a' : '#fff', cr); sfx('hit');
  if (e.hp <= 0) die(e);
};
const die = e => { const i = E.indexOf(e); if (i < 0) return; E.splice(i, 1); EP[e.k].put(e.m); G.kills++; const c = { cloud: 0xb8a0ff, bad: 0xff9a50, cracker: 0xff5a4a }[e.k]; puff(e.x, 1, e.z, 12, c, 6, 4); ring(e.x, e.z, .3, 1.6, .25, c); sfx('kill'); stop = Math.max(stop, .02); const n = ED[e.k].xp; for (let j = 0; j < n; j++) orb(e.x + rnd(-.4, .4), e.z + rnd(-.4, .4), 0); if (Math.random() < .05) orb(e.x, e.z, 1); if (G.rare.tea && Math.random() < .14) heal(5); if (e.k === 'cracker' && e.st) boom(e); };
const orb = (x, z, k) => { const m = orbP.get(); m.children[0].material.color.set(k ? 0xff7a90 : 0x8ae0ff); m.children[1].material.color.set(k ? 0xff4060 : 0x50b0ff); m.scale.setScalar(k ? 1.7 : 1); O.push({ x, z, k, m, t: 0, g: 0 }); };
const boom = e => { puff(e.x, .8, e.z, 22, 0xffb040, 9, 5, 1.4); ring(e.x, e.z, .5, 2.7, .3, 0xffa040); sfx('boom'); shake = Math.max(shake, .35); if (Math.hypot(G.x - e.x, G.z - e.z) < 2.5) harm(18 + G.lit * 2); for (const o of [...E]) if (o !== e && Math.hypot(o.x - e.x, o.z - e.z) < 2.9) hurt(o, 32, (o.x - e.x) * 4, (o.z - e.z) * 4); const b = G.boss; if (b && b.hit && Math.hypot(b.x - e.x, b.z - e.z) < 4.6) hurtBoss(90, 1); };
const harm = d => {
  if (G.inv > 0 || G.dashT > 0 || mode !== 'play') return; G.hp -= d; G.taken += d; G.inv = .7; shake = Math.max(shake, .4); stop = Math.max(stop, .06); num(G.x, 2.6, G.z, '-' + Math.round(d), '#ff7a6a', 1); sfx('hurt'); puff(G.x, 1, G.z, 8, 0xffffff, 5, 3);
  if (G.hp <= 0) { if (G.rare.purse && !G.rev) { G.rev = 1; G.hp = G.mhp / 2; G.inv = 2.5; nova(G.x, G.z, 6, 60); msg('福氣荷包救了你！'); sfx('lamp'); } else { G.hp = 0; finish(false); } } hud();
};
const bossAt = () => G.boss && G.boss.hit ? G.boss : null;
const near = (x, z, r, not) => { let b = null, q = r; for (const e of E) { if (e.born > 0 || not?.has(e)) continue; const d = Math.hypot(e.x - x, e.z - z) - e.r; if (d < q) { q = d; b = e; } } const k = bossAt(); if (k && !not?.has(k)) { const d = Math.hypot(k.x - x, k.z - z) - 2; if (d < q) b = k; } return b; };
const slash = t => {
  const a = Math.atan2(t.x - G.x, t.z - G.z), n = 1 + u('multi'), big = 1 + .28 * u('big'); G.sq = 1; G.cut++; G.face = a; G.faceT = .3; sfx('slash');
  for (let i = 0; i < n; i++) { const o = (i - (n - 1) / 2) * .24, m = bladeP.get(); m.material.color.set(G.rare.ice ? 0x9adcff : 0xd8f0ff); K.push({ x: G.x + Math.sin(a + o) * .7, z: G.z + Math.cos(a + o) * .7, a: a + o, s: 15, l: .46, r: .75 * big, p: 1 + u('big'), d: pow() * (n > 1 ? .82 : 1), m, h: new Set }); }
  if (u('bolt') && G.cut % 5 === 0) { let c = t; const seen = new Set; for (let i = 0; i < 2 + u('bolt') && c; i++) { seen.add(c); strike(c); c = near(c.x, c.z, 4.5, seen); } }
};
const strike = e => { const m = bladeP.get(); bladeP.put(m); ring(e.x, e.z, .2, 1.3, .25, 0xfff08a); puff(e.x, 1.6, e.z, 6, 0xffe860, 3, 6); G.bolts = (G.bolts || []).filter(b => b.t > 0); G.bolts.push({ x: e.x, z: e.z, t: .18 }); e === G.boss ? hurtBoss(pow() * 1.5) : hurt(e, pow() * 1.5); };
const dash = (x, z) => {
  if (mode !== 'play' || G.dCd > 0 && G.dN < 1 || G.dashT > 0) return; let l = Math.hypot(x, z); if (l < .1) { x = Math.sin(G.a); z = Math.cos(G.a); l = 1; } G.dx = x / l; G.dz = z / l; G.dashT = .2; G.dN--; if (G.dCd <= 0) G.dCd = 2; G.dh = new Set; G.dashed++; sfx('dash'); puff(G.x, .5, G.z, 8, 0xdfeeff, 4, 1.5); };
const torn = () => { if (mode !== 'play' || G.tCd > 0) return; const l = u('torn'), t = near(G.x, G.z, 11), a = t ? Math.atan2(t.x - G.x, t.z - G.z) : G.a; G.tMax = G.tCd = 8 - l * .9; G.torned++; X.push({ x: G.x + Math.sin(a), z: G.z + Math.cos(a), a, r: 2.9 + .5 * l, l: 2.6 + .25 * l, tk: 0, d: pow() * (.55 + .16 * l), m: tornP.get(), g: 0 }); sfx('torn'); shake = Math.max(shake, .15); };
const shot = (x, z, a, s, d, c, r = .3) => { const m = shotP.get(); m.children[0].material.color.set(c); m.children[1].material.color.set(c); m.scale.setScalar(r / .3); B.push({ x, z, vx: Math.sin(a) * s, vz: Math.cos(a) * s, d, r, l: 3.6, m }); };
const zone = (x, z, r, t, d, fn) => { const m = zoneP.get(); m.position.x = x; m.position.z = z; m.scale.setScalar(1); m.children[0].scale.setScalar(r); m.children[2].scale.setScalar(r); const o = { x, z, r, t, T: t, d, fn, m }; Z.push(o); return o; };
const line = (x, z, a, len, t) => { const m = lineP.get(); m.position.x = x; m.position.z = z; m.rotation.y = a; m.children[0].scale.set(.9, 1, len); Z.push({ x, z, len, t, T: t, m, line: 1 }); };

/* ---------- 燈籠王 ---------- */
const bossIn = () => { E.slice().forEach(e => { puff(e.x, 1, e.z, 6, 0x8a6ad8); EP[e.k].put(e.m); }); E = []; const a = Math.atan2(-G.x, -G.z), x = clamp(G.x + Math.sin(a) * 6, -12, 12), z = clamp(G.z + Math.cos(a) * 6 - 1, -12, 12); G.boss = { x, z, y: 22, hp: 7200, mhp: 7200, st: 'in', t: 1.5, hit: false, a: 0, last: '', fl: 0, n: 0, dizzy: 0 }; kingG.visible = true; kingA.visible = true; kingB.visible = false; zone(x, z, 3, 1.5, 15); msg('燈籠王來了！', '紅色地方快閃開', 2.6); sfx('king'); setMood(2); $('boss').hidden = false; hud(); };
const hurtBoss = (d, big) => { const b = G.boss; if (!b || !b.hit || b.hp <= 0) return; if (b.dizzy > 0) d *= 1.5; if (G.rare.drum) d *= 1.3; const cr = Math.random() < .12; if (cr) d *= 1.8; b.hp -= d; b.fl = 1; num(b.x + rnd(-1, 1), 4.4, b.z, Math.round(d), b.dizzy > 0 ? '#ffb040' : cr ? '#ffd24a' : '#fff', cr || big); sfx('hit'); if (b.hp <= 0) { b.hp = 0; b.hit = false; finish(true); } $('boss').querySelector('i').style.transform = `scaleX(${b.hp / b.mhp})`; };
const bossStep = dt => {
  const b = G.boss; if (!b) return; b.t -= dt; b.fl = Math.max(0, b.fl - dt * 9); if (b.dizzy > 0) b.dizzy -= dt; const dx = G.x - b.x, dz = G.z - b.z, d = Math.hypot(dx, dz) || 1, rage = b.hp < b.mhp * .5, w = rage ? .8 : 1;
  if (b.st !== 'spin' && !(b.dizzy > 0)) { let q = Math.atan2(dx, dz) - b.a; q = Math.atan2(Math.sin(q), Math.cos(q)); b.a += q * Math.min(1, dt * 4); }
  if (rage && !b.rage) { b.rage = 1; msg('燈籠王生氣了！', '', 1.6); sfx('king'); shake = .6; ring(b.x, b.z, 1, 9, .6, 0xff5020); for (const q of [-2.5, 0, 2.5]) orb(b.x + q, b.z + 3, 1); }
  if (b.st === 'in') { b.y = Math.max(0, 22 * Math.pow(Math.max(0, b.t) / 1.5, 2)); if (b.t <= 0) { b.y = 0; b.hit = true; land(b, 0); b.st = 'walk'; b.t = 1.4; } return; }
  if (b.st === 'walk') { if (d > 3.4) { b.x += dx / d * dt * (rage ? 2.4 : 1.8); b.z += dz / d * dt * (rage ? 2.4 : 1.8); } if (d < 2.5) harm(10); if (b.t <= 0) { const o = ['fan', 'slam', 'spin', 'crack'].filter(k => k !== b.last); b.st = b.last = b.n < 1 ? 'fan' : b.n < 2 ? 'slam' : pickR(o); b.n++; b.ph = 0; b.t = { fan: .85, slam: 1.15, spin: .7, crack: .6 }[b.st] * w; if (b.st === 'fan') aimFan(b, rage); if (b.st === 'slam') { b.sx = b.x; b.sz = b.z; b.tx = G.x; b.tz = G.z; b.T = b.t; zone(b.tx, b.tz, 3.1, b.t, 0); sfx('warn'); } if (b.st === 'spin') { sfx('warn'); zone(b.x, b.z, 2.6, b.t, 12); } if (b.st === 'crack') sfx('king'); } return; }
  if (b.st === 'fan') { if (b.t <= 0) { for (const a of b.fan) shot(b.x + Math.sin(a) * 1.8, b.z + Math.cos(a) * 1.8, a, 9, 19, 0xff7a20, .45); sfx('boom'); if (rage && b.ph++ < 1) { b.t = .65; aimFan(b, rage, .5); } else rest(b, 1.3 * w); } return; }
  if (b.st === 'slam') { const q = 1 - b.t / b.T; b.x = b.sx + (b.tx - b.sx) * Math.min(1, q * 1.25); b.z = b.sz + (b.tz - b.sz) * Math.min(1, q * 1.25); b.y = Math.sin(Math.min(1, q) * Math.PI) * 8; b.hit = b.y < 3; if (b.t <= 0) { b.y = 0; b.hit = true; land(b, 28); if (rage && b.ph++ < 1) { b.t = b.T = .85; b.sx = b.x; b.sz = b.z; b.tx = G.x; b.tz = G.z; zone(b.tx, b.tz, 3.1, b.t, 0); } else { b.dizzy = 2; msg('他頭昏了，快打！', '', 1.3); rest(b, 2.1); } } return; }
  if (b.st === 'spin') { if (b.ph === 0) { if (b.t <= 0) { b.ph = 1; b.t = 2.6; b.sh = 0; b.dir = Math.random() < .5 ? 1 : -1; } } else { b.a += dt * 7; b.sh -= dt; if (b.sh <= 0) { b.sh = rage ? .17 : .21; const n = rage ? 4 : 3; b.aa = (b.aa || 0) + .27 * b.dir; for (let i = 0; i < n; i++) shot(b.x, b.z, b.aa + i / n * TAU, 5.4, 15, 0xffa030, .36); } if (b.t <= 0) rest(b, 1.4 * w); } return; }
  if (b.st === 'crack') { if (b.t <= 0) { const n = rage ? 4 : 3; for (let i = 0; i < n; i++) { const a = b.a + (i - (n - 1) / 2) * 1; spawn('cracker', b.x + Math.sin(a) * 3.4, b.z + Math.cos(a) * 3.4); } rest(b, 1.7 * w); } }
};
const aimFan = (b, rage, o = 0) => { const n = rage ? 7 : 5, a = Math.atan2(G.x - b.x, G.z - b.z); b.fan = []; for (let i = 0; i < n; i++) { const q = a + (i - (n - 1) / 2 + o) * .34; b.fan.push(q); line(b.x, b.z, q, 11, b.t); } sfx('warn'); };
const rest = (b, t) => { b.st = 'walk'; b.t = t; };
const land = (b, d) => { shake = .8; sfx('boom'); puff(b.x, .4, b.z, 26, 0xffb870, 11, 4, 1.5); ring(b.x, b.z, 1, 7, .5, 0xffa050); if (d && Math.hypot(G.x - b.x, G.z - b.z) < 3.1) harm(d); };

/* ---------- 流程 ---------- */
const COMP = [[['cloud', 5]], [['cloud', 3], ['bad', 2]], [['cloud', 3], ['cracker', 3]], [['bad', 3], ['cracker', 2]], [['cloud', 5], ['bad', 2]], [['cloud', 3], ['bad', 2], ['cracker', 3]]];
const waveIn = () => { const i = G.fight, L = LAMPS[i], c = G.wave === 0 && G.lit === 0 ? COMP[0] : G.wave === 0 ? pickR(COMP.slice(1, 4)) : pickR(COMP.slice(2)); for (const [k, n] of c) for (let j = 0; j < n + (G.lit > 0 ? 1 : 0) + (G.lit > 1 && k === 'cloud' ? 1 : 0); j++) { const a = Math.random() * TAU, r = rnd(5, 8); later(j * .12, () => spawn(k, L[0] + Math.cos(a) * r, L[1] + Math.sin(a) * r, 1)); } G.wave++; G.grace = 1.4; };
const lampOn = () => { const i = G.fight, L = LAMPS[i]; G.fight = -1; G.wave = 0; G.lit++; world.zones[i].set(true); light(G.lit); puff(L[0], 2.5, L[1], 40, 0xffc850, 9, 6, 1.5); ring(L[0], L[1], 1, 13, .9, 0xffb040); shake = .4; sfx('lamp'); msg('燈塔亮了！', G.lit < 3 ? `還有 ${3 - G.lit} 座` : '有什麼東西要來了…'); heal(35); O.forEach(o => o.g = 1); B.forEach(b => b.l = 0); hud(); later(1.1, () => showPick(true)); if (G.lit === 3) later(3.2, bossIn); };
const finish = win => {
  if (mode === 'end') return; mode = 'end'; G.win = win; for (const i of ['dash', 'torn', 'tip']) $(i).hidden = true; $('boss').hidden = true; inp.x = inp.z = 0; joy = null; setMood(win ? 1 : 0); Z.forEach(z => z.t = 0); B.forEach(b => b.l = 0);
  if (win) { sfx('win'); slow = .35; shake = .8; kingA.visible = false; kingB.visible = true; G.boss.y = 0; G.boss.a = 0; const b = G.boss; puff(b.x, 2.5, b.z, 60, 0xffd060, 12, 8, 1.6); ring(b.x, b.z, 1, 14, 1, 0xffd060); E.slice().forEach(die); light(3.6); world.sky.forEach(s => { s.visible = true; s.position.y = -2 - s.dl * 2; }); msg('平溪村亮起來了！', '燈籠王變回好朋友', 3); } else { sfx('lose'); slow = .5; msg('小風累倒了…', '', 1.6); }
  const tm = `${G.t / 60 | 0}:${String(G.t % 60 | 0).padStart(2, '0')}`; $('et').textContent = win ? '平溪村亮起來了！' : '差一點點！'; $('ew').textContent = win ? '燈籠王恢復笑容，村民都回來了。' : G.boss ? `燈籠王還剩 ${Math.ceil(G.boss.hp / G.boss.mhp * 100)}% 生命` : `點亮了 ${G.lit} 座燈塔，再試一次`; $('es').innerHTML = `<div><b>${tm}</b>時間</div><div><b>${G.kills}</b>打倒</div><div><b>Lv ${G.lv}</b>等級</div>`;
  G.endT = win ? 3.4 : 1.7;
};
const hud = () => { $('hp').children[0].style.transform = `scaleX(${G.hp / G.mhp})`; $('hp').children[1].textContent = `${Math.ceil(G.hp)} / ${G.mhp}`; $('xp').children[0].style.transform = `scaleX(${G.xp / G.need})`; $('lvt').textContent = 'Lv ' + G.lv; const s = [0, 1, 2].map(i => `<span class="${i < G.lit ? 'on' : ''}">●</span>`).join(''); if (G.hs !== s) $('lamps').innerHTML = G.hs = s; const q = G.boss ? '打倒燈籠王' : G.fight >= 0 ? `守衛 剩 ${E.filter(e => e.tag).length + G.late.length}` : G.lit < 3 ? '找到燈塔' : ''; if ($('left').textContent !== q) $('left').textContent = q; };
const tip = t => { $('tip').hidden = !t; if (t) $('tip').textContent = t; };

/* ---------- 每一步 ---------- */
const block = (o, r) => { for (const [x, z, q] of solids) { const dx = o.x - x, dz = o.z - z, d = Math.hypot(dx, dz), m = q + r; if (d < m) { o.x = x + dx / (d || 1) * m; o.z = z + dz / (d || 1) * m; } } const d = Math.hypot(o.x, o.z), m = RAD - r; if (d > m) { o.x *= m / d; o.z *= m / d; } };
function step(dt) {
  if (mode === 'play') {
    G.t += dt; G.inv -= dt; G.atk -= dt; G.tCd = Math.max(0, G.tCd - dt); const mx = G.rare.scarf ? 2 : 1; if (G.dCd > 0) { G.dCd -= dt; if (G.dCd <= 0) { G.dN = Math.min(mx, G.dN + 1); if (G.dN < mx) G.dCd = 2; } } else if (G.dN < mx) G.dCd = 2;
    for (const l of [...G.late]) { l.t -= dt; if (l.t <= 0) { if (mode !== 'play') { l.t = .05; continue; } G.late.splice(G.late.indexOf(l), 1); l.f(); } }
    if (mode !== 'play') return;
    // 走路與衝刺
    const sp = 5 * (1 + .1 * u('move')); if (G.dashT > 0) { G.dashT -= dt; G.x += G.dx * 21 * dt; G.z += G.dz * 21 * dt; G.a = Math.atan2(G.dx, G.dz); for (const e of [...E]) if (!G.dh.has(e) && Math.hypot(e.x - G.x, e.z - G.z) < e.r + 1) { G.dh.add(e); hurt(e, pow() * 1.2, G.dx * 9, G.dz * 9); } puff(G.x, .7, G.z, 1, 0xcfe4ff, 1.5, 1); if (G.dashT <= 0) { G.inv = Math.max(G.inv, .12); if (u('dash')) nova(G.x, G.z, 2.4 + .5 * u('dash'), pow() * (1 + .7 * u('dash'))); } } else { G.vx += (inp.x * sp - G.vx) * Math.min(1, dt * 14); G.vz += (inp.z * sp - G.vz) * Math.min(1, dt * 14); G.x += G.vx * dt; G.z += G.vz * dt; G.moved += Math.hypot(G.vx, G.vz) * dt; }
    block(G, .55); G.faceT = (G.faceT || 0) - dt; const mv = Math.hypot(inp.x, inp.z), ta = G.faceT > 0 ? G.face : mv > .1 ? Math.atan2(inp.x, inp.z) : G.a; let q = Math.atan2(Math.sin(ta - G.a), Math.cos(ta - G.a)); G.a += q * Math.min(1, dt * 16);
    // 自動攻擊
    if (G.atk <= 0 && G.dashT <= 0) { const t = near(G.x, G.z, 5.6); if (t) { slash(t); G.atk = .46 / (1 + .18 * u('rate')); } }
    // 能力：天燈、月兔、鈴鐺
    const n = u('lan'); for (let i = 0; i < lans.length; i++) { const m = lans[i]; m.visible = i < n; if (i < n) { const a = G.t * 2.6 + i / n * TAU, x = G.x + Math.cos(a) * 2.3, z = G.z + Math.sin(a) * 2.3; m.position.set(x, 1.1 + Math.sin(G.t * 4 + i) * .1, z); for (const e of [...E]) if (!(e.lc > G.t) && Math.hypot(e.x - x, e.z - z) < e.r + .5) { e.lc = G.t + .45; hurt(e, pow() * .75, (e.x - G.x) * 2, (e.z - G.z) * 2); } const b = bossAt(); if (b && !(b.lc > G.t) && Math.hypot(b.x - x, b.z - z) < 2.4) { b.lc = G.t + .4; hurtBoss(pow() * .75); } } }
    pal.visible = u('pal') > 0; if (pal.visible) { const p = G.pal ||= { x: G.x - 1, z: G.z + 1, y: 0 }; if (p.j > 0) { p.j -= dt; const k = 1 - p.j / .5; p.x = p.sx + (p.tx - p.sx) * k; p.z = p.sz + (p.tz - p.sz) * k; p.y = Math.sin(k * Math.PI) * 2.6; if (p.j <= 0) { p.y = 0; ring(p.x, p.z, .4, 2.2, .3, 0xffd890); puff(p.x, .3, p.z, 8, 0xffe0a0, 5, 2); const d = pow() * (1.3 + .5 * u('pal')); for (const e of [...E]) if (Math.hypot(e.x - p.x, e.z - p.z) < 2 + e.r) hurt(e, d, (e.x - p.x) * 3, (e.z - p.z) * 3); const b = bossAt(); if (b && Math.hypot(b.x - p.x, b.z - p.z) < 4) hurtBoss(d); } } else { const d = Math.hypot(G.x - p.x, G.z - p.z); if (d > 1.7) { p.x += (G.x - p.x) * dt * 3; p.z += (G.z - p.z) * dt * 3; } G.palT -= dt; if (G.palT <= 0) { const t = near(p.x, p.z, 7); if (t) { p.j = .5; p.sx = p.x; p.sz = p.z; p.tx = t.x; p.tz = t.z; p.a = Math.atan2(t.x - p.x, t.z - p.z); G.palT = 2.4 - .3 * u('pal'); } } } pal.position.set(p.x, .85 + p.y + Math.abs(Math.sin(G.t * 5)) * .12, p.z); pal.rotation.y = p.a ?? G.a; }
    if (G.rare.bell) { G.bell -= dt; if (G.bell <= 0) { G.bell = 8; nova(G.x, G.z, 4, pow() * 1.6); } }
    // 燈塔
    if (!G.boss && G.lit < 3) { if (G.fight < 0) { for (let i = 0; i < 3; i++) if (!world.zones[i].lit.visible && Math.hypot(LAMPS[i][0] - G.x, LAMPS[i][1] - G.z) < 6.2) { G.fight = i; G.wave = 0; msg('守衛出現！', '全部打倒就能點亮'); sfx('warn'); waveIn(); hud(); break; } } else { G.grace -= dt; if (G.grace <= 0 && !G.late.length) { const c = E.filter(e => e.tag).length; if (G.wave < (G.lit ? 4 : 3) && c <= 1) waveIn(); else if (!c) lampOn(); } } }
    // 路上的小怪
    if (!G.boss && G.lit < 3) { G.sp -= dt; if (G.sp <= 0) { G.sp = 2.4; if (E.length < (G.fight >= 0 ? 4 : 5 + G.lit * 2)) { const a = Math.random() * TAU, k = G.lit < 1 && G.t < 25 ? 'cloud' : pickR(['cloud', 'cloud', 'bad', 'cracker']); for (let i = 0; i < 2; i++) spawn(k, G.x + Math.cos(a + i * .3) * 8.5, G.z + Math.sin(a + i * .3) * 8.5); } } }
    // 提示
    const tk = G.moved < 3 ? '按住畫面拖動，小風就會走' : G.t > 9 && !G.torned && E.length > 1 ? '點一下畫面：放龍捲風' : G.t > 18 && G.torned && !G.dashed && E.length ? '快速滑一下：衝刺閃躲' : ''; if (tk !== G.tk) { G.tk = tk; tip(tk); }
    // 小怪
    for (const e of [...E]) {
      if (e.hp <= 0) continue; if (e.born > 0) { e.born -= dt; continue; } const dx = G.x - e.x, dz = G.z - e.z, d = Math.hypot(dx, dz) || 1, D = ED[e.k]; e.t -= dt; e.fl = Math.max(0, e.fl - dt * 9); e.slow = Math.max(0, e.slow - dt); let s = e.sp * (e.slow > 0 ? .5 : 1), ax = dx / d, az = dz / d; if (e.st !== 2) e.a = Math.atan2(dx, dz);
      if (e.k === 'cloud') { if (e.st === 0) { if (d < 3 && e.t <= 0) { e.st = 1; e.t = .5; e.ax = ax; e.az = az; } } else if (e.st === 1) { s = -.6; if (e.t <= 0) { e.st = 2; e.t = .32; e.ax = ax; e.az = az; } } else { s = 10; ax = e.ax; az = e.az; if (e.t <= 0) { e.st = 0; e.t = rnd(1, 2); } } if (d < e.r + .5 && e.st === 2) harm(D.d + G.lit * 2); else if (d < e.r + .4) harm(5 + G.lit); }
      if (e.k === 'bad') { if (e.st === 0) { s *= d > 6 ? 1 : d < 3.6 ? -.8 : 0; if (d < 7.5 && e.t <= 0) { e.st = 1; e.t = .65; } } else { s = 0; if (e.t <= 0) { shot(e.x, e.z, e.a, 5.2, D.d + G.lit * 2, 0xd070ff); if (G.lit > 1) shot(e.x, e.z, e.a + .3, 5.2, D.d, 0xd070ff); e.st = 0; e.t = rnd(1.7, 2.8); } } }
      if (e.k === 'cracker') { if (e.st === 0) { if (d < 1.9) { e.st = 1; e.t = .8; e.z0 = zone(e.x, e.z, 2.5, .8, 0); sfx('warn'); } } else { s = 0; e.z0.x = e.m.position.x = e.x; e.z0.m.position.x = e.x; e.z0.m.position.z = e.z0.z = e.z; if (e.t <= 0) { boom(e); e.hp = 0; const i = E.indexOf(e); if (i >= 0) { E.splice(i, 1); EP.cracker.put(e.m); G.kills++; orb(e.x, e.z, 0); } continue; } } }
      e.x += (ax * s + e.kx) * dt; e.z += (az * s + e.kz) * dt; const f = Math.exp(-dt * 7); e.kx *= f; e.kz *= f; for (const o of E) if (o !== e) { const qx = e.x - o.x, qz = e.z - o.z, m = e.r + o.r, qq = qx * qx + qz * qz; if (qq < m * m && qq > 0) { const l = Math.sqrt(qq), p = (m - l) * .25; e.x += qx / l * p; e.z += qz / l * p; o.x -= qx / l * p; o.z -= qz / l * p; } } block(e, e.r);
    }
    bossStep(dt);
    // 風刃
    for (const b of K) { b.l -= dt; b.x += Math.sin(b.a) * b.s * dt; b.z += Math.cos(b.a) * b.s * dt; for (const e of [...E]) if (b.p > 0 && e.born <= 0 && !b.h.has(e) && Math.hypot(e.x - b.x, e.z - b.z) < e.r + b.r) { b.h.add(e); b.p--; if (G.rare.ice) e.slow = 1.6; hurt(e, b.d, Math.sin(b.a) * 5, Math.cos(b.a) * 5); } const k = bossAt(); if (k && b.p > 0 && !b.h.has(k) && Math.hypot(k.x - b.x, k.z - b.z) < 2 + b.r) { b.h.add(k); b.p = 0; hurtBoss(b.d); } if (b.p <= 0) b.l = Math.min(b.l, .06); }
    // 龍捲風
    for (const t of X) { t.l -= dt; t.g = Math.min(1, t.g + dt * 4); const q = near(t.x, t.z, 9); if (q) { const a = Math.atan2(q.x - t.x, q.z - t.z), z = Math.atan2(Math.sin(a - t.a), Math.cos(a - t.a)); t.a += z * Math.min(1, dt * 3); } t.x += Math.sin(t.a) * 2.6 * dt; t.z += Math.cos(t.a) * 2.6 * dt; t.tk -= dt; const hit = t.tk <= 0; if (hit) t.tk = .28; for (const e of [...E]) { const dx = t.x - e.x, dz = t.z - e.z, d = Math.hypot(dx, dz) || 1; if (d < t.r + 1.4) { e.x += (dx / d * 5 - dz / d * 3) * dt; e.z += (dz / d * 5 + dx / d * 3) * dt; if (e.k !== 'cracker' && e.st) e.st = 0; if (hit && d < t.r) hurt(e, t.d); } } for (const b of B) if (Math.hypot(b.x - t.x, b.z - t.z) < t.r * .8) b.l = 0; const b = bossAt(); if (b && hit && Math.hypot(b.x - t.x, b.z - t.z) < t.r + 1.6) hurtBoss(t.d * 1.3); if (t.l <= 0) { nova(t.x, t.z, t.r + .6, pow() * 2); puff(t.x, 1, t.z, 20, 0xcfe6ff, 9, 5); shake = Math.max(shake, .25); } }
    // 敵人的彈
    for (const b of B) { b.l -= dt; b.x += b.vx * dt; b.z += b.vz * dt; if (Math.hypot(b.x - G.x, b.z - G.z) < b.r + .42) { if (G.inv <= 0 && G.dashT <= 0) { harm(b.d); b.l = 0; } } if (Math.hypot(b.x, b.z) > RAD + 1) b.l = 0; }
    // 撿東西
    const mr = 2.2 + .9 * u('move'); for (const o of O) { o.t += dt; const dx = G.x - o.x, dz = G.z - o.z, d = Math.hypot(dx, dz); if (o.t > .3 && (d < mr || o.g)) o.g = Math.max(1, o.g + dt * 9); if (o.g) { const s = Math.min(1, (6 + o.g * 3) * dt / (d || 1)); o.x += dx * s; o.z += dz * s; } if (d < .6 && o.t > .3) { o.dead = 1; sfx('orb'); if (o.k) heal(18); else if (++G.xp >= G.need) { G.xp -= G.need; G.lv++; G.need = 5 + G.lv * 2.5 | 0; later(.05, () => { sfx('lv'); ring(G.x, G.z, .5, 3, .4, 0x8ae0ff); showPick(false); }); } } }
    hud();
  }
  // 清掉用完的
  const sweep = (a, dead, put) => { let n = 0; for (const o of a) if (dead(o)) put(o); else a[n++] = o; a.length = n; };
  for (const z of Z) z.t -= dt; sweep(Z, z => z.t <= 0, z => { if (z.d && mode === 'play' && Math.hypot(G.x - z.x, G.z - z.z) < z.r) harm(z.d); (z.line ? lineP : zoneP).put(z.m); });
  sweep(B, b => b.l <= 0, b => shotP.put(b.m)); sweep(K, b => b.l <= 0, b => bladeP.put(b.m)); sweep(X, t => t.l <= 0 || mode === 'end', t => tornP.put(t.m)); sweep(O, o => o.dead, o => orbP.put(o.m)); if (mode === 'end' && G.endT > 0) { G.endT -= dt / slow; if (G.endT <= 0) { $('end').classList.toggle('win', G.win); $('end').hidden = false; $('msg').style.opacity = 0; } }
}

/* ---------- 畫 ---------- */
const V3 = new T.Vector3, toScr = (x, y, z) => { V3.set(x, y, z).project(C); return [(V3.x + 1) / 2 * VW, (1 - V3.y) / 2 * VH, V3.z]; };
let gt = 0;
function draw(dt) {
  gt += dt; const run = Math.min(1, Math.hypot(G.vx, G.vz) / 5), dsh = G.dashT > 0; G.sq = Math.max(0, G.sq - dt * 7); const lose = mode === 'end' && !G.win; hero.position.set(G.x, 0, G.z); hero.rotation.y = G.a; hb.position.y = .58 + Math.sin(gt * 5) * .07; hb.rotation.x = dsh ? .7 : run * .22 + G.sq * .25 + up2(G.a) * .7; hb.rotation.z = lose ? .9 : Math.sin(gt * 9) * .06 * run; const k = 1 + G.sq * .1; hb.scale.set(.62 * k, .62 * (2 - k), .62 * k); skirt.rotation.y = -gt * 11; skirt.visible = !lose; hb.visible = !(mode === 'play' && G.inv > 0 && G.t > 1.2 && Math.sin(gt * 40) > .3);
  for (const m of hb.mats) { m.emissive.set(0x9ac8ff); m.emissiveIntensity = dsh ? .7 : 0; }
  for (const e of E) { const m = e.m, D = ED[e.k], b = e.born > 0 ? 1 - e.born / .45 : 1; let s = D.s * b, sy = s; if (e.k === 'cracker') { const j = Math.abs(Math.sin(gt * 9 + e.ph)); m.position.set(e.x, D.y + j * .25, e.z); if (e.st) { s *= 1 + .18 * Math.sin(gt * 40); sy = s; } } else { m.position.set(e.x, D.y + Math.sin(gt * 4 + e.ph) * .14, e.z); if (e.st === 1) { s *= 1.16; sy *= .86; } } m.scale.set(s, sy, s); m.rotation.order = 'YXZ'; m.rotation.y = e.a; m.rotation.x = (e.st === 2 ? .4 : 0) + up2(e.a); const w = e.fl > 0 ? e.fl : e.st === 1 ? .35 + .3 * Math.sin(gt * 30) : 0; for (const q of m.mats) { q.emissive.set(e.fl > 0 ? 0xffffff : e.slow > 0 ? 0x4090ff : 0xff3020); q.emissiveIntensity = Math.max(w, e.slow > 0 ? .35 : 0); } }
  const b = G.boss; if (b) { const hz = b.dizzy > 0; kingG.position.set(b.x, 2.95 + b.y + Math.sin(gt * 2.6) * .16 - (hz ? .35 : 0), b.z); kingG.rotation.set((hz ? .1 : 0) + up2(b.a), b.a, hz ? Math.sin(gt * 9) * .22 : Math.sin(gt * 2) * .04); const w = b.fl * .5; for (const q of kingA.mats) { q.emissive.set(b.fl > .3 ? 0xffffff : 0xff3a10); q.emissiveIntensity = Math.max(w, b.rage ? .22 + .1 * Math.sin(gt * 8) : 0); } kGlow.material.opacity = b.rage ? .75 : .45; if (mode === 'end' && G.win) { kingG.rotation.y = Math.sin(gt * 2) * .3; kingG.position.y += Math.abs(Math.sin(gt * 4)) * .5; } }
  for (const b of K) { b.m.position.set(b.x, .95, b.z); b.m.rotation.y = b.a - Math.PI / 2; b.m.scale.setScalar(b.r * 1.15); b.m.material.opacity = Math.min(1, b.l * 7); }
  for (const t of X) { const s = t.r / 1.75 * t.g * Math.min(1, t.l * 5); t.m.position.set(t.x, 0, t.z); t.m.scale.set(s, s * 1.05, s); t.m.rotation.y = -gt * 13; }
  for (const b of B) b.m.position.set(b.x, .95, b.z); for (const o of O) { o.m.position.set(o.x, .5 + Math.sin(gt * 5 + o.x) * .1 + Math.max(0, .3 - o.t) * 3, o.z); o.m.rotation.y = gt * 3; }
  for (const z of Z) { const q = 1 - z.t / z.T; if (z.line) z.m.children[1].scale.set(.9, 1, z.len * q + .01); else z.m.children[1].scale.setScalar(Math.max(.01, z.r * q)); }
  for (let i = rings.length; i--;) { const r = rings[i]; r.t -= dt; if (r.t <= 0) { ringP.put(r.m); rings.splice(i, 1); continue; } const q = 1 - r.t / r.T; r.m.scale.setScalar(r.r0 + (r.r1 - r.r0) * (1 - (1 - q) ** 2)); r.m.material.opacity = r.o * (1 - q); }
  for (let i = 0; i < NP; i++) { const p = PT[i]; if (p.l > 0) { p.l -= dt * p.d; p.vy -= dt * 11; p.x += p.vx * dt; p.y = Math.max(.08, p.y + p.vy * dt); p.z += p.vz * dt; const s = Math.max(0, p.l) * p.s; M4.makeScale(s, s, s).setPosition(p.x, p.y, p.z); } else M4.makeScale(0, 0, 0); pm.setMatrixAt(i, M4); } pm.instanceMatrix.needsUpdate = true;
  for (const s of world.sky) if (s.visible) { s.position.y += s.sp * dt; s.rotation.y += dt * .4; if (s.position.y > 24) s.position.y = -2; }
  // 箭頭指向最近的暗燈塔
  let tx = null; if (mode === 'play' && !G.boss && G.fight < 0 && G.lit < 3) { let q = 99; LAMPS.forEach((l, i) => { if (!world.zones[i].lit.visible) { const d = Math.hypot(l[0] - G.x, l[1] - G.z); if (d < q) { q = d; tx = l; } } }); } arrow.visible = !!tx; if (tx) { const a = Math.atan2(tx[0] - G.x, tx[1] - G.z), r = 2.1 + Math.sin(gt * 6) * .18; arrow.position.set(G.x + Math.sin(a) * r, .35, G.z + Math.cos(a) * r); arrow.rotation.set(Math.PI / 2, 0, -a, 'XYZ'); }
  // 鏡頭
  shake = Math.max(0, shake - dt * 1.8); let fx = G.x + G.vx * .12, fz = G.z + G.vz * .12; if (b && mode === 'play') { fx = fx * .68 + b.x * .32; fz = fz * .68 + b.z * .32; } if (mode === 'end' && G.win) { fx = b.x; fz = b.z; } cam.x += (fx - cam.x) * Math.min(1, dt * 6); cam.z += (fz - cam.z) * Math.min(1, dt * 6); const sx = (Math.random() - .5) * shake * .7, sz = (Math.random() - .5) * shake * .7, D = camD * (b && mode === 'play' ? 1.1 : mode === 'end' && G.win ? .95 : 1), an = mode === 'end' && G.win ? .55 : .83; C.position.set(cam.x + sx, D * Math.sin(an), cam.z + D * Math.cos(an) + sz); look.set(cam.x + sx, mode === 'end' && G.win ? 3.4 : .8, cam.z + .8); C.lookAt(look); sun.target.position.set(cam.x, 0, cam.z); sun.position.set(cam.x - 11, 24, cam.z + 9);
  rn.render(S, C); overlay(dt);
  // 按鈕冷卻
  const dc = G.dN > 0 ? 0 : G.dCd / 2, tc = G.tCd / (G.tMax || 8); $('dash').children[0].style.setProperty('--c', dc * 360 + 'deg'); $('torn').children[0].style.setProperty('--c', tc * 360 + 'deg'); $('dash').classList.toggle('off', dc > 0); $('torn').classList.toggle('off', tc > 0);
  if (msgT > 0) { msgT -= dt; if (msgT <= 0) $('msg').style.opacity = 0; }
}
function overlay(dt) {
  ov.clearRect(0, 0, VW, VH); ov.textAlign = 'center'; ov.lineJoin = 'round';
  for (const e of E) if (e.hp < e.mhp && e.born <= 0) { const [x, y] = toScr(e.x, 2.5, e.z); ov.fillStyle = '#1a0f38cc'; ov.fillRect(x - 17, y, 34, 5); ov.fillStyle = '#ff7a5a'; ov.fillRect(x - 16, y + 1, 32 * Math.max(0, e.hp / e.mhp), 3); }
  if (G.bolts) for (const b of G.bolts) { b.t -= dt; if (b.t <= 0) continue; let [x, y] = toScr(b.x, .3, b.z); ov.strokeStyle = '#fff6a0'; ov.lineWidth = 4; ov.beginPath(); ov.moveTo(x, y); for (let i = 1; i < 7; i++) ov.lineTo(x + rnd(-13, 13), y - i * 30); ov.stroke(); }
  for (let i = nums.length; i--;) { const n = nums[i]; n.t += dt; if (n.t > .75) { nums.splice(i, 1); continue; } const [x, y] = toScr(n.x, n.y + n.t * 1.8, n.z), s = (n.big ? 25 : 17) * (n.t < .1 ? 1.4 - n.t * 4 : 1); ov.globalAlpha = Math.min(1, (0.75 - n.t) * 4); ov.font = `900 ${s}px system-ui,sans-serif`; ov.lineWidth = 4; ov.strokeStyle = '#2a1040'; ov.strokeText(n.s, x, y); ov.fillStyle = n.c; ov.fillText(n.s, x, y); } ov.globalAlpha = 1;
  if (joy && joy.mv) { ov.strokeStyle = '#ffffff66'; ov.lineWidth = 3; ov.beginPath(); ov.arc(joy.ox, joy.oy, 46, 0, TAU); ov.stroke(); ov.fillStyle = '#ffffff99'; ov.beginPath(); ov.arc(joy.ox + inp.x * 40, joy.oy + inp.z * 40, 19, 0, TAU); ov.fill(); }
}

/* ---------- 手指 ---------- */
let joy = null; const kb = {};
const cv = $('gl');
cv.addEventListener('pointerdown', e => { unlock(); if (mode !== 'play') return; if (joy) return; joy = { id: e.pointerId, ox: e.clientX, oy: e.clientY, sx: e.clientX, sy: e.clientY, t: e.timeStamp }; try { cv.setPointerCapture(e.pointerId); } catch { } });
cv.addEventListener('pointermove', e => { if (!joy || e.pointerId !== joy.id) return; let dx = e.clientX - joy.ox, dy = e.clientY - joy.oy; const d = Math.hypot(dx, dy); if (d > 9) joy.mv = 1; if (!joy.mv) return; if (d > 60) { joy.ox += dx * (1 - 60 / d); joy.oy += dy * (1 - 60 / d); } const m = Math.min(1, d / 34); inp.x = dx / (d || 1) * m; inp.z = dy / (d || 1) * m; });
const up = e => { if (!joy || e.pointerId !== joy.id) return; const dt = e.timeStamp - joy.t, dx = e.clientX - joy.sx, dy = e.clientY - joy.sy, d = Math.hypot(dx, dy); joy = null; inp.x = inp.z = 0; if (e.type === 'pointercancel') return; if (dt < 260 && d > 38) dash(dx, dy); else if (dt < 260 && d < 12) torn(); };
cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
$('dash').addEventListener('pointerdown', e => { e.preventDefault(); dash(inp.x, inp.z); }); $('torn').addEventListener('pointerdown', e => { e.preventDefault(); torn(); });
document.addEventListener('touchmove', e => { if (!e.target.closest?.('.pop')) e.preventDefault(); }, { passive: false });
const keys = () => { if (joy) return; const x = (kb.d || kb.arrowright ? 1 : 0) - (kb.a || kb.arrowleft ? 1 : 0), z = (kb.s || kb.arrowdown ? 1 : 0) - (kb.w || kb.arrowup ? 1 : 0), l = Math.hypot(x, z) || 1; inp.x = x / l; inp.z = z / l; };
addEventListener('keydown', e => { const k = e.key.toLowerCase(); if (mode === 'pick' && '123'.includes(k)) return choose(+k - 1); if (mode !== 'play') return; if (k === ' ') { e.preventDefault(); dash(inp.x, inp.z); } else if (k === 'j' || k === 'e') torn(); else if (k === 'escape') pause(); else { kb[k] = 1; keys(); } }); addEventListener('keyup', e => { kb[e.key.toLowerCase()] = 0; if (mode === 'play') keys(); });
const pause = () => { if (mode !== 'play') return; mode = 'pause'; joy = null; inp.x = inp.z = 0; $('pause').hidden = false; };
$('pz').onclick = pause; $('res').onclick = () => { $('pause').hidden = true; mode = 'play'; unlock(); }; $('snd').onclick = () => { unlock(); $('snd').textContent = '聲音：' + (toggle() ? '開' : '關'); };
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
$('play').onclick = $('again').onclick = () => { unlock(); start(); };

/* ---------- 迴圈 ---------- */
let last = performance.now(), slowN = 0, frames = 0;
function loop(now) {
  requestAnimationFrame(loop); if (self.__stop) return; const raw = (now - last) / 1000; last = now; const dt = Math.min(.05, raw);
  // 手機跑不順就自動降畫質
  if (mode === 'play' && raw < .3) { frames++; if (raw > .024) slowN++; if (frames >= 90) { if (slowN > 50) { if (DPR > 1.3) { DPR = 1.25; size(); } else if (rn.shadowMap.enabled && !self.__q) { self.__q = 1; sun.castShadow = false; } else if (DPR > 1) { DPR = 1; size(); } } frames = slowN = 0; } }
  let g = dt; if (stop > 0) { stop -= dt; g = 0; } if (mode === 'end') { if (slow < 1) slow = Math.min(1, slow + dt * .5); g *= slow; }
  if (mode === 'play' || mode === 'end') step(g); music(); draw(mode === 'pick' || mode === 'pause' ? 0 : g);
}
start(); mode = 'menu'; for (const i of ['hud', 'dash', 'torn']) $(i).hidden = true; $('start').hidden = false; $('msg').style.opacity = 0; msgT = 0; $('tip').hidden = true; setMood(0);
draw(.016); $('play').disabled = false; $('play').textContent = '出發！'; requestAnimationFrame(loop);
if (location.hash === '#test') self.__t = { get G() { return G; }, get E() { return E; }, get B() { return B; }, get Z() { return Z; }, get O() { return O; }, get mode() { return mode; }, inp, step, draw, start, dash, torn, choose, spawn, bossIn, LAMPS, solids, world, rn, showPick, finish, lampOn };
