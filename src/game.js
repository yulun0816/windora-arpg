import * as T from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { make, uW } from './chars.js';
import { buildWorld, LAMPS, RAD, START, solids, glow, glowMat, uT, uP, uZ } from './world.js';
import { sfx, music, setMood, unlock, toggle, setOn } from './sound.js';
import { makePost } from './post.js';
import { makeFx, bladeMat, bladeGeo } from './fx.js';
import { BUDDY, BLV, blv, own, P, save, wipe, buy, canBuy, cost, open, reward, TRAIN, MAXLV, DIFF } from './save.js';

const $ = i => document.getElementById(i), TAU = Math.PI * 2, clamp = (v, a, b) => v < a ? a : v > b ? b : v, rnd = (a, b) => a + Math.random() * (b - a), pickR = a => a[Math.random() * a.length | 0];

/* ---------- 畫面 ---------- */
const rn = new T.WebGLRenderer({ canvas: $('gl'), antialias: P.fine < 1, powerPreference: P.fine > 1 ? 'high-performance' : 'default' });
rn.toneMapping = T.ACESFilmicToneMapping; rn.shadowMap.enabled = true; rn.shadowMap.type = T.PCFShadowMap; rn.shadowMap.autoUpdate = false;
const S = new T.Scene, C = new T.PerspectiveCamera(42, 1, 1, 130); S.background = new T.Color(0x4a3384); S.fog = new T.Fog(0x4a3384, 32, 62);
{ const p = new T.PMREMGenerator(rn); S.environment = p.fromScene(new RoomEnvironment, .04).texture; }
const hemi = new T.HemisphereLight(0xa8b0ff, 0x4a4068, 1.0); S.add(hemi);
const sun = new T.DirectionalLight(0xffd0a8, 2.3); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -15, right: 15, top: 17, bottom: -17, near: 1, far: 60 }); sun.shadow.bias = -.001; sun.shadow.normalBias = .08; S.add(sun, sun.target);
const post = makePost(rn); let usePost = !!P.fine; rn.info.autoReset = false;
const world = buildWorld(S), ov = $('ov').getContext('2d');
let VW, VH, CAP = [1.3, 1.6, 2], DPR = Math.min(devicePixelRatio || 1, CAP[P.fine]), camD = 22;
const size = () => { VW = innerWidth; VH = innerHeight; rn.setPixelRatio(DPR); rn.setSize(VW, VH, false); const d = Math.min(devicePixelRatio || 1, 1.6); $('ov').width = VW * d; $('ov').height = VH * d; ov.setTransform(d, 0, 0, d, 0, 0); post.size(VW * DPR | 0, VH * DPR | 0); uZ.value = VH * DPR; const sc = sun.shadow.camera, sw = VW / VH < .8 ? 13 : 19; sc.left = -sw; sc.right = sw; sc.updateProjectionMatrix(); C.aspect = VW / VH; camD = VW / VH < .8 ? 24 : 19; C.updateProjectionMatrix(); };
addEventListener('resize', size); size();

/* ---------- 特效池 ---------- */
const ADD = (c, o = 1) => new T.MeshBasicMaterial({ color: c, transparent: true, opacity: o, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, toneMapped: false });
const pool = (mk) => { const f = []; return { get() { const m = f.pop() || mk(); m.visible = true; return m; }, put(m) { m.visible = false; f.push(m); } }; };
const fx = makeFx(S); fx.lite = !P.fine;
const bladeP = pool(() => { const m = new T.Mesh(bladeGeo, bladeMat()); m.renderOrder = 1; S.add(m); return m; });
const ringG = new T.RingGeometry(.82, 1, 48).rotateX(-Math.PI / 2), discG = new T.CircleGeometry(1, 40).rotateX(-Math.PI / 2), barG = new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2).translate(0, 0, .5);
const ringP = pool(() => { const m = new T.Mesh(ringG, ADD(0xffffff)); S.add(m); return m; });
const shotP = pool(() => { const g = new T.Group; g.add(new T.Mesh(new T.SphereGeometry(.3, 12, 8), new T.MeshBasicMaterial({ toneMapped: false })), new T.Sprite(glowMat(0xffffff, .9))); g.children[1].scale.setScalar(1.7); S.add(g); return g; });
const orbP = pool(() => { const g = new T.Group; g.add(new T.Mesh(new T.OctahedronGeometry(.2), new T.MeshBasicMaterial({ color: 0x8ae0ff, toneMapped: false })), new T.Sprite(glowMat(0x50b0ff, .7))); S.add(g); return g; });
const zoneP = pool(() => { const g = new T.Group, m = (c, o) => new T.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, toneMapped: false }); g.add(new T.Mesh(discG, m(0xff2a2a, .34)), new T.Mesh(discG, m(0xff3020, .5)), new T.Mesh(ringG, m(0xffb0a0, .9))); g.children.forEach(c => c.renderOrder = 4); g.position.y = .07; S.add(g); return g; });
const lineP = pool(() => { const g = new T.Group, m = o => new T.MeshBasicMaterial({ color: 0xff4038, transparent: true, opacity: o, depthWrite: false, toneMapped: false }); g.add(new T.Mesh(barG, m(.25)), new T.Mesh(barG, m(.45))); g.children.forEach(c => c.renderOrder = 4); g.position.y = .07; S.add(g); return g; });
const NP = 260, pm = new T.InstancedMesh(new T.IcosahedronGeometry(.13, 0), new T.MeshBasicMaterial({ toneMapped: false }), NP), PT = [...Array(NP)].map(() => ({ l: 0 })), M4 = new T.Matrix4, COL = new T.Color; pm.frustumCulled = false; for (let i = 0; i < NP; i++) pm.setColorAt(i, COL.set(0xffffff)); S.add(pm); let pi = 0;
const puff = (x, y, z, n, c, sp = 5, up = 3, s = 1) => { for (let i = 0; i < n; i++) { const p = PT[pi], a = Math.random() * TAU, v = sp * (.4 + Math.random() * .6); Object.assign(p, { x, y, z, vx: Math.cos(a) * v, vz: Math.sin(a) * v, vy: up * (.5 + Math.random()), l: 1, d: rnd(1.4, 2.6), s: s * rnd(.7, 1.5) }); pm.setColorAt(pi, COL.set(c)); pi = (pi + 1) % NP; } pm.instanceColor.needsUpdate = true; };
// 每個角色腳下的柔和影子
const NB = 48, blob = new T.InstancedMesh(new T.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), new T.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: 'varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 v;void main(){float a=max(0.,1.-length(v));gl_FragColor=vec4(.05,.03,.14,a*a*(3.-2.*a)*.72);}' }), NB); blob.frustumCulled = false; S.add(blob);
const rings = []; const ring = (x, z, r0, r1, t, c, y = .12, o = r1 > 6 ? .2 : .75) => { const m = ringP.get(); m.material.color.set(c); m.position.set(x, y, z); rings.push({ m, r0, r1, t, T: t, o }); };
const nums = []; const num = (x, y, z, s, c, big) => { if (nums.length > 40) nums.shift(); nums.push({ x: x + rnd(-.3, .3), y, z, s, c, big, t: 0 }); };

// 龍捲風模型：會轉的風帶
const tornGeo = (() => { const p = [], ix = [], cl = []; let o = 0; for (let k = 0; k < 7; k++) { const N = 40, ph = k * .9, st = k * .09; for (let i = 0; i <= N; i++) { const u = i / N, t = Math.min(1, st + u * .5), a = ph + u * 9, r = .22 + 1.25 * Math.pow(t, 1.2), w = .3 * Math.sin(u * Math.PI) * (.4 + t); for (const q of [-1, 1]) { p.push(Math.cos(a) * r, t * 3 + q * w * .5, Math.sin(a) * r); const c = k % 2 ? 1 : .7; cl.push(c * .5, c * .72, .95); } if (i < N) { const b = o + i * 2; ix.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); } } o += (N + 1) * 2; } const g = new T.BufferGeometry; g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('color', new T.Float32BufferAttribute(cl, 3)); g.setIndex(ix); return g; })();
const tornM = o => { const m = new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: o, side: T.DoubleSide, depthWrite: false, toneMapped: false }); return new T.Mesh(tornGeo, m); };
const lanP = pool(() => { const m = make.sky(); m.scale.setScalar(.7); S.add(m); return m; });
const GAP = .62, waveG = new T.RingGeometry(.9, 1.02, 72, 1, Math.PI * 1.5 + GAP, TAU - GAP * 2).rotateX(-Math.PI / 2), waveP = pool(() => { const g = new T.Group, m = new T.Mesh(waveG, new T.MeshBasicMaterial({ color: 0xff4a20, transparent: true, depthWrite: false, side: T.DoubleSide, toneMapped: false })), n = new T.Mesh(waveG, ADD(0xff7a20, .5)); m.position.y = .1; n.position.y = .5; m.renderOrder = n.renderOrder = 4; g.add(m, n); S.add(g); return g; });
const fireP = pool(() => { const m = make.fire(); S.add(m); return m; });
const tornP = pool(() => { const m = new T.Group, r = tornM(.26); m.add(r, fx.shell()); S.add(m); return m; });

/* ---------- 主角與狀態 ---------- */
const hero = new T.Group, hb = make.feng(); hb.scale.setScalar(.62); const arms = [-1, 1].map(s => { const a = make.arm(); a.position.set(s * .8, .66, .5); hb.add(a); hb.mats.push(...a.mats); return a; }), scarf = make.scarf(); hb.add(scarf); hb.mats.push(...scarf.mats); const skirt = tornM(.75); skirt.scale.set(.42, .28, .42); hero.add(hb, skirt); S.add(hero);
const pals = { rabbit: make.rabbit(), king: make.kingHappy() }; for (const k in pals) S.add(pals[k]); // 出戰的夥伴
const lans = [...Array(5)].map(() => { const m = make.sky(); m.scale.setScalar(.34); S.add(m); return m; });
const arrow = new T.Mesh(new T.ConeGeometry(.28, .7, 4), new T.MeshBasicMaterial({ color: 0xffd040, toneMapped: false })); S.add(arrow);
const kingA = make.king(), kingB = make.kingHappy(), kingG = new T.Group; kingG.add(kingA, kingB); kingG.scale.setScalar(1.35); S.add(kingG); const kGlow = glow(kingG, 0, 0, -.6, 7, 0xff6a20, .5);
const EP = Object.fromEntries(['cloud', 'bad', 'cracker'].map(k => [k, pool(() => { const m = make[k](); S.add(m); return m; })]));
const ED = { cloud: { hp: 26, r: .75, sp: 2.6, d: 12, s: .72, y: 1.25, xp: 1 }, bad: { hp: 30, r: .65, sp: 2, d: 11, s: .72, y: 1.35, xp: 2 }, cracker: { hp: 17, r: .55, sp: 3.7, d: 18, s: .66, y: .85, xp: 1 } };

let G, E = [], B = [], K = [], Z = [], O = [], X = [], W = [], H = [], mode = 'menu', shake = 0, stop = 0, slow = 1;
const inp = { x: 0, z: 0, on: false };
for (const o of [hero, kingG]) o.rotation.order = 'YXZ';
const up2 = a => -.38 * Math.max(0, Math.cos(a)); // 面向鏡頭時抬頭，看得到臉
const cam = new T.Vector3, look = new T.Vector3;

/* ---------- 升級與寶物 ---------- */
const UP = {
  multi: ['刃', '風刃＋1', '每次多射一道風刃', 4], dmg: ['力', '強風', '攻擊力 ＋25%', 5], rate: ['快', '疾風', '攻擊速度 ＋18%', 5], big: ['大', '巨刃', '風刃變大，多穿過 1 隻', 3],
  torn: ['捲', '大龍捲', '龍捲風更大、更痛，冷卻更短', 4], dash: ['衝', '爆衝', '衝刺結束時炸開一圈風', 3], lan: ['燈', '護身天燈', '天燈繞著你轉，碰到就燒', 5], pal: ['伴', '夥伴強化', '夥伴更痛、更常出手，招式更大', 4],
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
const clear = () => { fx.clear(); E.forEach(e => EP[e.k].put(e.m)); B.forEach(b => shotP.put(b.m)); K.forEach(b => bladeP.put(b.m)); Z.forEach(z => { (z.line ? lineP : zoneP).put(z.m); if (z.fall) lanP.put(z.fall); }); O.forEach(o => orbP.put(o.m)); X.forEach(t => tornP.put(t.m)); rings.forEach(r => ringP.put(r.m)); E = []; B = []; K = []; Z = []; O = []; X = []; W.forEach(w => waveP.put(w.m)); W = []; H.forEach(f => fireP.put(f.m)); H = []; rings.length = nums.length = 0; };
const start = () => {
  clear(); G = { x: START[0], z: START[1], vx: 0, vz: 0, a: Math.PI, df: DIFF[P.diff], di: P.diff, hp: 100 + 3 * P.tr.hp, mhp: 100 + 3 * P.tr.hp, dMax: 2 * (1 - .025 * P.tr.dash), inv: 1, lv: 1, xp: 0, need: 5, up: {}, rare: {}, t: 0, kills: 0, atk: .3, cut: 0, dashT: 0, dx: 0, dz: 0, dCd: 0, dN: 1, tCd: 0, lit: 0, fight: -1, wave: 0, sp: 2, boss: null, late: [], sq: 0, bell: 8, palT: 2, taken: 0, tipK: 0, moved: 0, dashed: 0, torned: 0 };
  world.zones.forEach(z => z.set(false)); world.sky.forEach(s => s.visible = false); kingG.visible = false; G.bd = P.buddy; G.bl = blv(P.buddy) || 1; G.pal = { x: G.x - 1.2, z: G.z + .6, y: 0, a: Math.PI }; lans.forEach(m => m.visible = false); light(0); mode = 'play'; stop = 0; slow = 1; setMood(1);
  for (const i of ['start', 'end', 'pick', 'pause', 'boss', 'train', 'set', 'bud']) $(i).hidden = true; for (const i of ['hud', 'dash', 'torn']) $(i).hidden = false; cam.set(G.x, 0, G.z); hud(); msg(G.di ? `${G.df.name}：點亮三座燈塔` : '點亮三座燈塔', '跟著黃色箭頭走');
};
const light = n => { // 暗的時候是偏藍的月光，點亮越多越溫暖
  const k = Math.min(1, n / 3); hemi.color.set(0x8c9cff).lerp(COL.set(0xe0c0ff), k); hemi.intensity = 1.05 + k * .2; sun.color.set(0xc4ccff).lerp(COL.set(0xffc890), k); sun.intensity = 1.5 + k * .75; S.background.set(0x3c2c7c).lerp(COL.set(0x9c5490), n * .17); S.fog.color.copy(S.background); world.dome.material.uniforms.h.value.copy(S.background); world.dome.material.uniforms.u.value.set(0x120e38).lerp(COL.set(0x3c2468), n * .25); };
const later = (t, f) => G.late.push({ t, f });
let msgT = 0; const msg = (a, b = '', t = 2.2) => { $('msg').innerHTML = a + (b ? `<small>${b}</small>` : ''); $('msg').style.opacity = 1; msgT = t; };

/* ---------- 戰鬥 ---------- */
const wob = (x, y, z, s) => { const [a, b] = toScr(x, y, z); post.ripple(a / VW, 1 - b / VH, s); };
const heal = n => { const h = Math.min(n, G.mhp - G.hp); G.hp += h; if (h > 1) num(G.x, 2.6, G.z, '+' + Math.round(h), '#8dff9a', 1); };
const spawn = (k, x, z, tag) => { const d = ED[k], n = G.lit, hp = d.hp * (1 + n * .95 + G.t / 300) * G.df.hp; const r = Math.hypot(x, z); if (r > RAD - 1) { x *= (RAD - 1) / r; z *= (RAD - 1) / r; } const e = { k, x, z, r: d.r, hp, mhp: hp, m: EP[k].get(), kx: 0, kz: 0, t: rnd(.6, 1.6), st: 0, fl: 0, born: .45, tag, a: 0, ph: Math.random() * 9, slow: 0, sp: d.sp * (1 + n * .08) }; E.push(e); fx.burst(x, z, 1.9, .55, 0x7a30ff, .9); fx.pillar(x, z, .6, 3.4, .5, 0x7a38ff, .9); puff(x, .5, z, 5, 0x8a6ad8, 3, 2); return e; };
const nova = (x, z, r, d) => { fx.burst(x, z, r * 1.12, .5, 0x2888ff); fx.sparks(x, .8, z, 16, 0x58c0ff, r * 3.4, 3); fx.flash(x, 1, z, r * 1.3, .22, 0x3898ff, .7); for (const e of [...E]) { const q = Math.hypot(e.x - x, e.z - z); if (q < r + e.r) hurt(e, d, (e.x - x) / (q || 1) * 11, (e.z - z) / (q || 1) * 11); } const b = G.boss; if (b && b.hit && Math.hypot(b.x - x, b.z - z) < r + 2) hurtBoss(d); };
const pow = () => 10 * (1 + .25 * u('dmg') + .025 * P.tr.atk);
const hurt = (e, d, kx = 0, kz = 0) => {
  if (e.hp <= 0) return; const cr = Math.random() < .12; if (cr) d *= 1.8; e.hp -= d; e.fl = 1; const h = e.k === 'cracker' && e.st ? 1.3 : 1; e.kx += kx * h; e.kz += kz * h; num(e.x, 2.2, e.z, Math.round(d), cr ? '#ffd24a' : '#fff', cr); sfx('hit'); { const a = Math.atan2(e.x - G.x, e.z - G.z); fx.sparks(e.x, 1.1, e.z, cr ? 9 : 4, cr ? 0xffc040 : 0x58b8ff, cr ? 13 : 9, 3, a, 1.8); if (cr) fx.flash(e.x, 1.3, e.z, 3.4, .16, 0xffc050); }
  if (e.hp <= 0) die(e);
};
const die = e => { const i = E.indexOf(e); if (i < 0) return; E.splice(i, 1); EP[e.k].put(e.m); G.kills++; const c = { cloud: 0xb8a0ff, bad: 0xff9a50, cracker: 0xff5a4a }[e.k]; puff(e.x, 1, e.z, 12, c, 6, 4); fx.burst(e.x, e.z, 2.1, .38, c, .8); fx.sparks(e.x, 1, e.z, 7, c, 10, 6); fx.flash(e.x, 1.1, e.z, 3, .2, c, .7); sfx('kill'); stop = Math.max(stop, .02); const n = ED[e.k].xp; for (let j = 0; j < n; j++) orb(e.x + rnd(-.4, .4), e.z + rnd(-.4, .4), 0); if (Math.random() < .05) orb(e.x, e.z, 1); if (G.rare.tea && Math.random() < .14) heal(5); if (e.k === 'cracker' && e.st) boom(e); };
const orb = (x, z, k) => { const m = orbP.get(); m.children[0].material.color.set(k ? 0xff7a90 : 0x8ae0ff); m.children[1].material.color.set(k ? 0xff4060 : 0x50b0ff); m.scale.setScalar(k ? 1.7 : 1); O.push({ x, z, k, m, t: 0, g: 0 }); };
const boom = e => { puff(e.x, .8, e.z, 22, 0xffb040, 9, 5, 1.4); fx.burst(e.x, e.z, 3, .45, 0xff8a30); fx.flash(e.x, 1, e.z, 6, .25, 0xffa040); fx.sparks(e.x, .8, e.z, 16, 0xffc060, 13, 8); sfx('boom'); shake = Math.max(shake, .35); if (Math.hypot(G.x - e.x, G.z - e.z) < 2.5) harm(18 + G.lit * 2); for (const o of [...E]) if (o !== e && Math.hypot(o.x - e.x, o.z - e.z) < 2.9) hurt(o, 32, (o.x - e.x) * 4, (o.z - e.z) * 4); const b = G.boss; if (b && b.hit && Math.hypot(b.x - e.x, b.z - e.z) < 4.6) hurtBoss(90, 1); };
const harm = d => {
  if (G.inv > 0 || G.dashT > 0 || mode !== 'play') return; d *= G.df.dmg; G.hp -= d; G.taken += d; G.inv = .7; shake = Math.max(shake, .4); stop = Math.max(stop, .06); num(G.x, 2.6, G.z, '-' + Math.round(d), '#ff7a6a', 1); sfx('hurt'); puff(G.x, 1, G.z, 8, 0xffffff, 5, 3);
  if (G.hp <= 0) { if (G.rare.purse && !G.rev) { G.rev = 1; G.hp = G.mhp / 2; G.inv = 2.5; nova(G.x, G.z, 6, 60); msg('福氣荷包救了你！'); sfx('lamp'); } else { G.hp = 0; finish(false); } } hud();
};
const bossAt = () => G.boss && G.boss.hit ? G.boss : null;
const near = (x, z, r, not) => { let b = null, q = r; for (const e of E) { if (e.born > 0 || not?.has(e)) continue; const d = Math.hypot(e.x - x, e.z - z) - e.r; if (d < q) { q = d; b = e; } } const k = bossAt(); if (k && !not?.has(k)) { const d = Math.hypot(k.x - x, k.z - z) - 2; if (d < q) b = k; } return b; };
const slash = t => {
  const a = Math.atan2(t.x - G.x, t.z - G.z), n = 1 + u('multi'), big = 1 + .28 * u('big'); G.sq = 1; G.cut++; G.face = a; G.faceT = .3; sfx('slash');
  for (let i = 0; i < n; i++) { const o = (i - (n - 1) / 2) * .24, m = bladeP.get(); m.material.uniforms.c.value.set(G.rare.ice ? 0x10d8ff : u('dmg') > 3 ? 0xff5a18 : u('dmg') > 1 ? 0xffa828 : 0x2080ff).multiplyScalar(1.25); K.push({ v: G.cut % 3 ? 1 : 1.32, x: G.x + Math.sin(a + o) * .7, z: G.z + Math.cos(a + o) * .7, a: a + o, s: 15, l: .46, r: .75 * big, p: 1 + u('big'), d: pow() * (n > 1 ? .82 : 1), m, h: new Set }); }
  if (u('bolt') && G.cut % 5 === 0) { let c = t; const seen = new Set; for (let i = 0; i < 2 + u('bolt') && c; i++) { seen.add(c); strike(c); c = near(c.x, c.z, 4.5, seen); } }
};
const strike = e => { const m = bladeP.get(); bladeP.put(m); fx.burst(e.x, e.z, 2, .35, 0xffe060); fx.flash(e.x, 1.2, e.z, 5, .22, 0xffe890); fx.pillar(e.x, e.z, .45, 9, .24, 0xffe880, 1.4); fx.sparks(e.x, .5, e.z, 10, 0xfff0a0, 9, 8); G.bolts = (G.bolts || []).filter(b => b.t > 0); G.bolts.push({ x: e.x, z: e.z, t: .24, s: [...Array(8)].map(() => rnd(-16, 16)) }); e === G.boss ? hurtBoss(pow() * 1.5) : hurt(e, pow() * 1.5); };
const dash = (x, z) => {
  if (mode !== 'play' || G.dashT > 0) return; if (G.dCd > 0 && G.dN < 1) { if (G.dCd < .45) { G.qD = .5; G.qx = x; G.qz = z; } else deny('dash'); return; } G.qD = 0; let l = Math.hypot(x, z); if (l < .1) { x = Math.sin(G.a); z = Math.cos(G.a); l = 1; } G.dx = x / l; G.dz = z / l; G.dashT = .2; G.dN--; if (G.dCd <= 0) G.dCd = G.dMax; G.dh = new Set; G.dashed++; sfx('dash'); puff(G.x, .5, G.z, 8, 0xdfeeff, 4, 1.5); fx.burst(G.x, G.z, 2.2, .35, 0x3898ff); fx.sparks(G.x, .7, G.z, 14, 0x60c0ff, 12, 2, Math.atan2(-G.dx, -G.dz), 1.3); };
// 怪最多的那一團
const crowd = () => { let b = null, m = -1e9; const L = E.filter(e => e.born <= .2 && Math.hypot(e.x - G.x, e.z - G.z) < 11), k = bossAt(); for (const e of k ? [...L, k] : L) { let s = -Math.hypot(e.x - G.x, e.z - G.z) * .22 + (e === k ? 2 : 0); for (const o of L) if (Math.hypot(o.x - e.x, o.z - e.z) < 3) s++; if (s > m) { m = s; b = e; } } return b; };
const deny = i => { const c = $(i).classList; c.remove('no'); void $(i).offsetWidth; c.add('no'); };
const torn = () => { if (mode !== 'play') return; if (G.tCd > 0) { if (G.tCd < .6) G.qT = .65; else deny('torn'); return; } G.qT = 0; G.up2 = 1; const l = u('torn'), t = crowd(), a = t ? Math.atan2(t.x - G.x, t.z - G.z) : G.a, far = t ? clamp(Math.hypot(t.x - G.x, t.z - G.z) - 1.5, 1, 3) : 1.5; G.sq = 1; { const c = fx.tornCol(l); fx.burst(G.x, G.z, 2.6, .45, c[0]); fx.flash(G.x + Math.sin(a) * far, 1.2, G.z + Math.cos(a) * far, 7, .35, c[1]); fx.sparks(G.x + Math.sin(a) * far, .3, G.z + Math.cos(a) * far, 22, c[1], 8, 10); } G.tMax = G.tCd = 8 * (1 - .025 * P.tr.torn) - l * .9; G.torned++; X.push({ lv: l, x: G.x + Math.sin(a) * far, z: G.z + Math.cos(a) * far, a, r: 2.9 + .5 * l, l: 2.6 + .25 * l, tk: 0, d: pow() * (.55 + .16 * l), m: tornP.get(), g: 0 }); sfx('torn'); shake = Math.max(shake, .15); };
const shot = (x, z, a, s, d, c, r = .3) => { const m = shotP.get(); m.children[0].material.color.set(c); m.children[1].material.color.set(c); m.scale.setScalar(r / .3); B.push({ x, z, vx: Math.sin(a) * s, vz: Math.cos(a) * s, d, r, l: 3.6, m }); };
const zone = (x, z, r, t, d, fn) => { const m = zoneP.get(); m.position.x = x; m.position.z = z; m.scale.setScalar(1); m.children[0].scale.setScalar(r); m.children[2].scale.setScalar(r); const o = { x, z, r, t, T: t, d, fn, m }; Z.push(o); return o; };
const line = (x, z, a, len, t) => { const m = lineP.get(); m.position.x = x; m.position.z = z; m.rotation.y = a; m.children[0].scale.set(.9, 1, len); Z.push({ x, z, len, t, T: t, m, line: 1 }); };

/* ---------- 燈籠王 ---------- */
const bossIn = () => { E.slice().forEach(e => { puff(e.x, 1, e.z, 6, 0x8a6ad8); EP[e.k].put(e.m); }); E = []; const a = Math.atan2(-G.x, -G.z), x = clamp(G.x + Math.sin(a) * 6, -12, 12), z = clamp(G.z + Math.cos(a) * 6 - 1, -12, 12); G.boss = { x, z, y: 22, hp: 7200 * G.df.boss, mhp: 7200 * G.df.boss, st: 'in', t: 1.5, hit: false, a: 0, last: '', fl: 0, n: 0, dizzy: 0 }; kingG.visible = true; kingA.visible = true; kingB.visible = false; zone(x, z, 3, 1.5, 15); msg('燈籠王來了！', '紅色地方快閃開', 2.6); sfx('king'); setMood(2); $('boss').hidden = false; hud(); };
const hurtBoss = (d, big) => { const b = G.boss; if (!b || !b.hit || b.hp <= 0) return; if (b.dizzy > 0) d *= 1.5; if (G.rare.drum) d *= 1.3; const cr = Math.random() < .12; if (cr) d *= 1.8; b.hp -= d; b.fl = 1; num(b.x + rnd(-1, 1), 4.4, b.z, Math.round(d), b.dizzy > 0 ? '#ffb040' : cr ? '#ffd24a' : '#fff', cr || big); sfx('hit'); { const a = Math.atan2(G.x - b.x, G.z - b.z); fx.sparks(b.x + Math.sin(a) * 1.9, 1.6, b.z + Math.cos(a) * 1.9, cr ? 8 : 3, cr ? 0xffd050 : 0xffb070, 9, 5, a, 2.4); if (cr) fx.flash(b.x + Math.sin(a) * 2, 2, b.z + Math.cos(a) * 2, 3.4, .16, 0xffc050); } if (b.hp <= 0) { b.hp = 0; b.hit = false; finish(true); } $('boss').querySelector('i').style.transform = `scaleX(${b.hp / b.mhp})`; };
const bossStep = dt => {
  const b = G.boss; if (!b) return; b.t -= dt; b.fl = Math.max(0, b.fl - dt * 9); if (b.dizzy > 0) b.dizzy -= dt; const dx = G.x - b.x, dz = G.z - b.z, d = Math.hypot(dx, dz) || 1, rage = b.hp < b.mhp * .5, w = rage ? .8 : 1;
  if (b.st !== 'spin' && !(b.dizzy > 0)) { let q = Math.atan2(dx, dz) - b.a; q = Math.atan2(Math.sin(q), Math.cos(q)); b.a += q * Math.min(1, dt * 4); }
  if (rage && !b.rage) { b.rage = 1; msg('燈籠王生氣了！', '', 1.6); sfx('king'); shake = .6; ring(b.x, b.z, 1, 9, .6, 0xff5020); for (const q of [-2.5, 0, 2.5]) orb(b.x + q, b.z + 3, 1); }
  if (b.st === 'in') { b.y = Math.max(0, 22 * Math.pow(Math.max(0, b.t) / 1.5, 2)); if (b.t <= 0) { b.y = 0; b.hit = true; land(b, 0); b.st = 'walk'; b.t = 1.4; } return; }
  if (b.st === 'walk') { if (d > 3.4) { b.x += dx / d * dt * (rage ? 2.4 : 1.8); b.z += dz / d * dt * (rage ? 2.4 : 1.8); } if (d < 2.5) harm(10); if (b.t <= 0) { const o = ['fan', 'slam', 'spin', 'crack', ...['rain', 'wave'].slice(0, G.di)].filter(k => k !== b.last); b.st = b.last = b.n < 1 ? 'fan' : b.n < 2 ? 'slam' : b.n === 2 && G.di ? 'rain' : b.n === 3 && G.di > 1 ? 'wave' : pickR(o); b.n++; b.ph = 0; b.t = { fan: .85, slam: 1.15, spin: .7, crack: .6, rain: .8, wave: .2 }[b.st] * w; if (b.st === 'rain') { b.sh = 0; msg('天燈雨！', '別停在紅圈裡', 1.4); sfx('king'); } if (b.st === 'wave' && !b.sawW) { b.sawW = 1; msg('火環！', '從缺口走出去，或衝刺穿過', 2); } if (b.st === 'fan') aimFan(b, rage); if (b.st === 'slam') { b.sx = b.x; b.sz = b.z; b.tx = G.x; b.tz = G.z; b.T = b.t; zone(b.tx, b.tz, 3.1, b.t, 0); sfx('warn'); } if (b.st === 'spin') { sfx('warn'); zone(b.x, b.z, 2.6, b.t, 12); } if (b.st === 'crack') sfx('king'); } return; }
  if (b.st === 'fan') { if (b.t <= 0) { for (const a of b.fan) shot(b.x + Math.sin(a) * 1.8, b.z + Math.cos(a) * 1.8, a, 9, 19, 0xff7a20, .45); sfx('boom'); if (rage && b.ph++ < 1) { b.t = .65; aimFan(b, rage, .5); } else rest(b, 1.3 * w); } return; }
  if (b.st === 'slam') { const q = 1 - b.t / b.T; b.x = b.sx + (b.tx - b.sx) * Math.min(1, q * 1.25); b.z = b.sz + (b.tz - b.sz) * Math.min(1, q * 1.25); b.y = Math.sin(Math.min(1, q) * Math.PI) * 8; b.hit = b.y < 3; if (b.t <= 0) { b.y = 0; b.hit = true; land(b, 28); if (rage && b.ph++ < 1) { b.t = b.T = .85; b.sx = b.x; b.sz = b.z; b.tx = G.x; b.tz = G.z; zone(b.tx, b.tz, 3.1, b.t, 0); } else { b.dizzy = 2; msg('他頭昏了，快打！', '', 1.3); rest(b, 2.1); } } return; }
  if (b.st === 'spin') { if (b.ph === 0) { if (b.t <= 0) { b.ph = 1; b.t = 2.6; b.sh = 0; b.dir = Math.random() < .5 ? 1 : -1; } } else { b.a += dt * 7; b.sh -= dt; if (b.sh <= 0) { b.sh = rage ? .17 : .21; const n = rage ? 4 : 3; b.aa = (b.aa || 0) + .27 * b.dir; for (let i = 0; i < n; i++) shot(b.x, b.z, b.aa + i / n * TAU, 5.4, 15, 0xffa030, .36); } if (b.t <= 0) rest(b, 1.4 * w); } return; }
  // 天燈雨（困難）：一半瞄準小風，一半落在附近
  if (b.st === 'rain') { if (b.t <= 0) { if (b.sh >= (rage ? 13 : 9)) rest(b, 1.6 * w); else { const aim = b.sh++ % 2 === 0, a = Math.random() * TAU, r = aim ? 0 : rnd(2, 5); let x = G.x + G.vx * (aim ? .35 : 0) + Math.sin(a) * r, z = G.z + G.vz * (aim ? .35 : 0) + Math.cos(a) * r; const q = Math.hypot(x, z); if (q > RAD - 1) { x *= (RAD - 1) / q; z *= (RAD - 1) / q; } zone(x, z, 1.8, 1, 16).fall = lanP.get(); b.t = .24; } } return; }
  // 火環（噩夢）：往外擴散，有一個缺口
  if (b.st === 'wave') { if (b.t <= 0) { if (b.ph++ >= (rage ? 3 : 2)) rest(b, 1.8 * w); else { const m = waveP.get(); W.push({ x: b.x, z: b.z, r: 2.6, w: 1, a: Math.atan2(G.x - b.x, G.z - b.z) + rnd(.5, 1) * (Math.random() < .5 ? 1 : -1), m }); sfx('warn'); b.t = 1.9; } } return; }
  if (b.st === 'crack') { if (b.t <= 0) { const n = rage ? 4 : 3; for (let i = 0; i < n; i++) { const a = b.a + (i - (n - 1) / 2) * 1; spawn('cracker', b.x + Math.sin(a) * 3.4, b.z + Math.cos(a) * 3.4); } rest(b, 1.7 * w); } }
};
const aimFan = (b, rage, o = 0) => { const n = rage ? 7 : 5, a = Math.atan2(G.x - b.x, G.z - b.z); b.fan = []; for (let i = 0; i < n; i++) { const q = a + (i - (n - 1) / 2 + o) * .34; b.fan.push(q); line(b.x, b.z, q, 11, b.t); } sfx('warn'); };
const rest = (b, t) => { b.st = 'walk'; b.t = t; };
const land = (b, d) => { shake = .8; sfx('boom'); puff(b.x, .4, b.z, 26, 0xffb870, 11, 4, 1.5); fx.burst(b.x, b.z, 7.5, .7, 0xff8a40); fx.mark(b.x, b.z, 3.2, 0xff5a10); wob(b.x, .5, b.z, 1.3); fx.sparks(b.x, .4, b.z, 26, 0xffc070, 17, 6); if (d && Math.hypot(G.x - b.x, G.z - b.z) < 3.1) harm(d); };

/* ---------- 流程 ---------- */
const COMP = [[['cloud', 5]], [['cloud', 3], ['bad', 2]], [['cloud', 3], ['cracker', 3]], [['bad', 3], ['cracker', 2]], [['cloud', 5], ['bad', 2]], [['cloud', 3], ['bad', 2], ['cracker', 3]]];
const waveIn = () => { const i = G.fight, L = LAMPS[i], c = G.wave === 0 && G.lit === 0 ? COMP[0] : G.wave === 0 ? pickR(COMP.slice(1, 4)) : pickR(COMP.slice(2)); for (const [k, n] of c) for (let j = 0; j < n + (k === c[0][0] ? G.df.n : 0) + (G.lit > 0 ? 1 : 0) + (G.lit > 1 && k === 'cloud' ? 1 : 0); j++) { const a = Math.random() * TAU, r = rnd(5, 8); later(j * .12, () => spawn(k, L[0] + Math.cos(a) * r, L[1] + Math.sin(a) * r, 1)); } G.wave++; G.grace = 1.4; };
const lampOn = () => { const i = G.fight, L = LAMPS[i]; G.fight = -1; G.wave = 0; G.lit++; world.zones[i].set(true); light(G.lit); puff(L[0], 2.5, L[1], 40, 0xffc850, 9, 6, 1.5); fx.burst(L[0], L[1], 13, 1.3, 0xff7a10, .8); wob(L[0], 2, L[1], 1.4); fx.pillar(L[0], L[1], 2.2, 16, 1.8, 0xff8a20, 1.1); fx.flash(L[0], 2.5, L[1], 16, .6, 0xffb050); fx.sparks(L[0], 3, L[1], 40, 0xffd070, 13, 10); shake = .4; sfx('lamp'); msg('燈塔亮了！', G.lit < 3 ? `還有 ${3 - G.lit} 座` : '有什麼東西要來了…'); heal(35); O.forEach(o => o.g = 1); B.forEach(b => b.l = 0); hud(); later(1.1, () => showPick(true)); if (G.lit === 3) later(3.2, bossIn); };
const finish = win => {
  if (mode === 'end') return; mode = 'end'; G.win = win; for (const i of ['dash', 'torn', 'tip']) $(i).hidden = true; $('boss').hidden = true; inp.x = inp.z = 0; joy = null; setMood(win ? 1 : 0); Z.forEach(z => z.t = 0); B.forEach(b => b.l = 0);
  if (win) { sfx('win'); slow = .35; shake = .8; kingA.visible = false; kingB.visible = true; G.boss.y = 0; G.boss.a = 0; const b = G.boss; puff(b.x, 2.5, b.z, 60, 0xffd060, 12, 8, 1.6); fx.burst(b.x, b.z, 14, 1.6, 0xffc040); fx.pillar(b.x, b.z, 3.4, 20, 2.4, 0xffc860, 1.2); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; fx.flash(b.x + Math.sin(a) * 5, 5, b.z + Math.cos(a) * 5, 6, 1 + i * .2, [0xff6a9a, 0xffd050, 0x60c0ff][i % 3]); fx.sparks(b.x + Math.sin(a) * 5, 5, b.z + Math.cos(a) * 5, 26, [0xff6a9a, 0xffd050, 0x60c0ff][i % 3], 9, 8); } E.slice().forEach(die); light(3.6); world.sky.forEach(s => { s.visible = true; s.position.y = -2 - s.dl * 2; }); msg('平溪村亮起來了！', '燈籠王變回好朋友', 3); } else { sfx('lose'); slow = .5; msg('小風累倒了…', '', 1.6); }
  const tm = `${G.t / 60 | 0}:${String(G.t % 60 | 0).padStart(2, '0')}`; $('et').textContent = win ? '平溪村亮起來了！' : '差一點點！'; $('ew').textContent = win ? '燈籠王恢復笑容，村民都回來了。' : G.boss ? `燈籠王還剩 ${Math.ceil(G.boss.hp / G.boss.mhp * 100)}% 生命` : `點亮了 ${G.lit} 座燈塔，再試一次`; $('es').innerHTML = `<div><b>${tm}</b>時間</div><div><b>${G.kills}</b>打倒</div><div><b>Lv ${G.lv}</b>等級</div>`;
  // 福氣與紀錄
  const r = reward(G.lit, win, G.kills, G.di), s = Math.max(1, Math.round(G.t)), neu = []; P.plays++; P.luck += r.all; const first = win && !P.win[G.di], newK = win && !own('king'), bg = G.lit + 1 + (win ? 3 : 0), l0 = blv(G.bd || 'rabbit'); if (G.bd) P.bx[G.bd] = Math.min(999, P.bx[G.bd] + bg); const l1 = blv(G.bd || 'rabbit');  if (win) { P.win[G.di]++; if (!P.best[G.di] || s < P.best[G.di]) { if (P.best[G.di]) neu.push('最快通關'); P.best[G.di] = s; } } if (G.lv > P.top[G.di]) { if (P.top[G.di]) neu.push('最高等級'); P.top[G.di] = G.lv; } if (G.moved > 3) P.tips = 1; save();
  $('luck').innerHTML = `<b>福氣 ＋${r.all}</b><span>燈塔 ${r.a}${win ? `・燈籠王 ${r.b}` : ''}・小怪 ${r.c}${G.df.luck > 1 ? `・${G.df.name} ×${G.df.luck}` : ''}</span>${G.bd ? `<span class="bl">${BUDDY[G.bd][0]} ${l1 > l0 ? `升到 <b>${l1} 級</b>了！` : l1 > 4 ? '已滿級' : `熟練度 ＋${bg}`}</span>` : ''}`; const nw = newK ? '燈籠王加入夥伴了！也開放「困難」' : first && G.di < 2 ? `開放「${DIFF[G.di + 1].name}」難度了！` : neu.length ? `新紀錄：${neu.join('、')}` : ''; $('neu').hidden = !nw; $('neu').textContent = nw; $('etr').classList.toggle('hot', canBuy());
  G.endT = win ? 3.4 : 1.7;
};
const hud = () => { $('hp').children[0].style.transform = `scaleX(${G.hp / G.mhp})`; $('hp').children[1].textContent = `${Math.ceil(G.hp)} / ${G.mhp}`; $('xp').children[0].style.transform = `scaleX(${G.xp / G.need})`; $('lvt').textContent = 'Lv ' + G.lv; const s = [0, 1, 2].map(i => `<span class="${i < G.lit ? 'on' : ''}">●</span>`).join(''); if (G.hs !== s) $('lamps').innerHTML = G.hs = s; const q = G.boss ? '打倒燈籠王' : G.fight >= 0 ? `守衛 剩 ${E.filter(e => e.tag).length + G.late.length}` : G.lit < 3 ? '找到燈塔' : ''; if ($('left').textContent !== q) $('left').textContent = q; };
const tip = t => { $('tip').hidden = !t; if (t) $('tip').textContent = t; };

/* ---------- 每一步 ---------- */
const block = (o, r) => { for (const [x, z, q] of solids) { const dx = o.x - x, dz = o.z - z, d = Math.hypot(dx, dz), m = q + r; if (d < m) { o.x = x + dx / (d || 1) * m; o.z = z + dz / (d || 1) * m; } } const d = Math.hypot(o.x, o.z), m = RAD - r; if (d > m) { o.x *= m / d; o.z *= m / d; } };
function step(dt) {
  if (mode === 'play') {
    G.t += dt; G.inv -= dt; G.atk -= dt; G.tCd = Math.max(0, G.tCd - dt); const mx = G.rare.scarf ? 2 : 1; if (G.dCd > 0) { G.dCd -= dt; if (G.dCd <= 0) { G.dN = Math.min(mx, G.dN + 1); if (G.dN < mx) G.dCd = G.dMax; } } else if (G.dN < mx) G.dCd = G.dMax;
    for (const l of [...G.late]) { l.t -= dt; if (l.t <= 0) { if (mode !== 'play') { l.t = .05; continue; } G.late.splice(G.late.indexOf(l), 1); l.f(); } }
    if (mode !== 'play') return;
    // 冷卻快好時先按，好了自動放
    if (G.qT > 0) { G.qT -= dt; if (G.tCd <= 0) torn(); } if (G.qD > 0) { G.qD -= dt; if (G.dN > 0) dash(G.qx, G.qz); }
    // 走路與衝刺
    const sp = 5 * (1 + .1 * u('move') + .01 * P.tr.move); if (G.dashT > 0) { G.dashT -= dt; G.x += G.dx * 21 * dt; G.z += G.dz * 21 * dt; G.a = Math.atan2(G.dx, G.dz); for (const e of [...E]) if (!G.dh.has(e) && Math.hypot(e.x - G.x, e.z - G.z) < e.r + 1) { G.dh.add(e); hurt(e, pow() * 1.2, G.dx * 9, G.dz * 9); } puff(G.x, .7, G.z, 1, 0xcfe4ff, 1.5, 1); if (G.dashT <= 0) { G.inv = Math.max(G.inv, .12); if (u('dash')) nova(G.x, G.z, 2.4 + .5 * u('dash'), pow() * (1 + .7 * u('dash'))); } } else { G.vx += (inp.x * sp - G.vx) * Math.min(1, dt * 14); G.vz += (inp.z * sp - G.vz) * Math.min(1, dt * 14); G.x += G.vx * dt; G.z += G.vz * dt; G.moved += Math.hypot(G.vx, G.vz) * dt; }
    block(G, .55); G.faceT = (G.faceT || 0) - dt; const mv = Math.hypot(inp.x, inp.z), ta = G.faceT > 0 ? G.face : mv > .1 ? Math.atan2(inp.x, inp.z) : G.a; let q = Math.atan2(Math.sin(ta - G.a), Math.cos(ta - G.a)); G.a += q * Math.min(1, dt * 16);
    // 自動攻擊
    if (G.atk <= 0 && G.dashT <= 0) { const t = near(G.x, G.z, 5.6); if (t) { slash(t); G.atk = .46 / (1 + .18 * u('rate')); } }
    // 能力：天燈、月兔、鈴鐺
    const n = u('lan'); for (let i = 0; i < lans.length; i++) { const m = lans[i]; m.visible = i < n; if (i < n) { const a = G.t * 2.6 + i / n * TAU, x = G.x + Math.cos(a) * 2.3, z = G.z + Math.sin(a) * 2.3; m.position.set(x, 1.1 + Math.sin(G.t * 4 + i) * .1, z); for (const e of [...E]) if (!(e.lc > G.t) && Math.hypot(e.x - x, e.z - z) < e.r + .5) { e.lc = G.t + .45; hurt(e, pow() * .75, (e.x - G.x) * 2, (e.z - G.z) * 2); } const b = bossAt(); if (b && !(b.lc > G.t) && Math.hypot(b.x - x, b.z - z) < 2.4) { b.lc = G.t + .4; hurtBoss(pow() * .75); } } }
    // 夥伴：月兔踩、小燈籠王噴火
    if (G.bd) { const p = G.pal, k = u('pal'), up = .1 * (G.bl - 1); p.hop = Math.max(0, (p.hop || 0) - dt * 3);
      if (p.j > 0) { p.j -= dt; const q = 1 - p.j / .5; p.x = p.sx + (p.tx - p.sx) * q; p.z = p.sz + (p.tz - p.sz) * q; p.y = Math.sin(q * Math.PI) * 2.6; if (p.j <= 0) { p.y = 0; p.hop = 1; fx.burst(p.x, p.z, 2.6 + .2 * k, .45, 0xffb040); fx.flash(p.x, .8, p.z, 4, .2, 0xffc060, .7); fx.sparks(p.x, .4, p.z, 12, 0xffe0a0, 9, 5); puff(p.x, .3, p.z, 8, 0xffe0a0, 5, 2); sfx('boom'); const d = pow() * (.8 + .5 * k + up); for (const e of [...E]) if (Math.hypot(e.x - p.x, e.z - p.z) < 2 + e.r) hurt(e, d, (e.x - p.x) * 3, (e.z - p.z) * 3); const b = bossAt(); if (b && Math.hypot(b.x - p.x, b.z - p.z) < 4) hurtBoss(d); } }
      else if (p.w > 0) { p.w -= dt; if (p.w <= 0) { p.hop = 1; const n = 3 + k; for (let i = 0; i < n; i++) { const a = p.a + (i - (n - 1) / 2) * .2; H.push({ x: p.x + Math.sin(a) * .6, z: p.z + Math.cos(a) * .6, a, l: .7, d: pow() * (.62 + .13 * k + up * .7), h: new Set, m: fireP.get() }); } fx.flash(p.x + Math.sin(p.a), 1, p.z + Math.cos(p.a), 4, .22, 0x40b0ff, .8); fx.sparks(p.x, .9, p.z, 12, 0x70c8ff, 11, 3, p.a, 1.2); sfx('torn'); } }
      else { const d = Math.hypot(G.x - p.x, G.z - p.z); if (d > 1.7) { p.x += (G.x - p.x) * dt * 3; p.z += (G.z - p.z) * dt * 3; p.a = Math.atan2(G.x - p.x, G.z - p.z); } if (d > 9) { p.x = G.x - 1; p.z = G.z + 1; } G.palT -= dt; if (G.palT <= 0) { const kg = G.bd === 'king', t = near(p.x, p.z, kg ? 5.5 : 7); if (t) { p.a = Math.atan2(t.x - p.x, t.z - p.z); if (kg) { p.w = .35; G.palT = 3 - .4 * k; } else { p.j = .5; p.sx = p.x; p.sz = p.z; p.tx = t.x; p.tz = t.z; G.palT = 2.6 - .3 * k; } } } } }
    for (const f of H) { f.l -= dt; f.x += Math.sin(f.a) * 8.5 * dt; f.z += Math.cos(f.a) * 8.5 * dt; for (const e of [...E]) if (e.born <= 0 && !f.h.has(e) && Math.hypot(e.x - f.x, e.z - f.z) < e.r + .5) { f.h.add(e); hurt(e, f.d, Math.sin(f.a) * 4, Math.cos(f.a) * 4); } const b = bossAt(); if (b && !f.h.has(b) && Math.hypot(b.x - f.x, b.z - f.z) < 2.3) { f.h.add(b); f.l = Math.min(f.l, .08); hurtBoss(f.d); } }
    if (G.rare.bell) { G.bell -= dt; if (G.bell <= 0) { G.bell = 8; nova(G.x, G.z, 4, pow() * 1.6); } }
    // 燈塔
    if (!G.boss && G.lit < 3) { if (G.fight < 0) { for (let i = 0; i < 3; i++) if (!world.zones[i].lit.visible && Math.hypot(LAMPS[i][0] - G.x, LAMPS[i][1] - G.z) < 6.2) { G.fight = i; G.wave = 0; msg('守衛出現！', '全部打倒就能點亮'); sfx('warn'); waveIn(); hud(); break; } } else { G.grace -= dt; if (G.grace <= 0 && !G.late.length) { const c = E.filter(e => e.tag).length; if (G.wave < (G.lit ? 4 : 3) && c <= 1) waveIn(); else if (!c) lampOn(); } } }
    // 路上的小怪
    if (!G.boss && G.lit < 3) { G.sp -= dt; if (G.sp <= 0) { G.sp = 2.4; if (E.length < (G.fight >= 0 ? 4 : 5 + G.lit * 2) + G.df.n) { const a = Math.random() * TAU, k = G.lit < 1 && G.t < 25 ? 'cloud' : pickR(['cloud', 'cloud', 'bad', 'cracker']); for (let i = 0; i < 2; i++) spawn(k, G.x + Math.cos(a + i * .3) * 8.5, G.z + Math.sin(a + i * .3) * 8.5); } } }
    // 提示
    const tk = P.tips ? '' : G.moved < 3 ? '按住畫面拖動，小風就會走' : G.t > 9 && !G.torned && E.length > 1 ? '點一下畫面：放龍捲風' : G.t > 18 && G.torned && !G.dashed && E.length ? '快速滑一下：衝刺閃躲' : ''; if (tk !== G.tk) { G.tk = tk; tip(tk); }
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
    for (const t of X) { t.l -= dt; t.g = Math.min(1, t.g + dt * 6); const q = near(t.x, t.z, 9); if (q) { const a = Math.atan2(q.x - t.x, q.z - t.z), z = Math.atan2(Math.sin(a - t.a), Math.cos(a - t.a)); t.a += z * Math.min(1, dt * 3); } t.x += Math.sin(t.a) * 2.6 * dt; t.z += Math.cos(t.a) * 2.6 * dt; t.tk -= dt; const hit = t.tk <= 0; if (hit) t.tk = .28; for (const e of [...E]) { const dx = t.x - e.x, dz = t.z - e.z, d = Math.hypot(dx, dz) || 1; if (d < t.r + 1.4) { e.x += (dx / d * 5 - dz / d * 3) * dt; e.z += (dz / d * 5 + dx / d * 3) * dt; if (e.k !== 'cracker' && e.st) e.st = 0; if (hit && d < t.r) hurt(e, t.d); } } for (const b of B) if (Math.hypot(b.x - t.x, b.z - t.z) < t.r * .8) b.l = 0; const b = bossAt(); if (b && hit && Math.hypot(b.x - t.x, b.z - t.z) < t.r + 1.6) hurtBoss(t.d * 1.3); if (t.l <= 0) { nova(t.x, t.z, t.r + .6, pow() * 2); { const c = fx.tornCol(t.lv); puff(t.x, 1.4, t.z, 26, 0xffc0d8, 10, 7, 1.2); fx.burst(t.x, t.z, t.r * 1.9, .7, c[1]); fx.pillar(t.x, t.z, t.r * .55, 8, .6, c[0]); fx.flash(t.x, 1.5, t.z, t.r * 3, .35, c[1]); fx.sparks(t.x, 1, t.z, 34, c[1], 15, 9); fx.mark(t.x, t.z, t.r * 1.2, c[0]); wob(t.x, 1, t.z, 1); sfx('boom'); stop = Math.max(stop, .05); } shake = Math.max(shake, .25); } }
    // 敵人的彈
    for (const b of B) { b.l -= dt; b.x += b.vx * dt; b.z += b.vz * dt; if (Math.hypot(b.x - G.x, b.z - G.z) < b.r + .42) { if (G.inv <= 0 && G.dashT <= 0) { harm(b.d); b.l = 0; } } if (Math.hypot(b.x, b.z) > RAD + 1) b.l = 0; }
    // 火環
    for (const w of W) { if (w.w > 0) { w.w -= dt; if (w.w <= 0) { sfx('boom'); shake = Math.max(shake, .3); } continue; } w.r += 6.2 * dt; if (w.r > 13) w.dead = 1; const dx = G.x - w.x, dz = G.z - w.z; if (!w.h && Math.abs(Math.hypot(dx, dz) - w.r) < .45) { const q = Math.atan2(dx, dz) - w.a; if (Math.abs(Math.atan2(Math.sin(q), Math.cos(q))) > GAP - .06) { if (G.inv <= 0 && G.dashT <= 0) { w.h = 1; harm(17); } } } }
    // 撿東西
    const mr = 2.2 + .9 * u('move'); for (const o of O) { o.t += dt; const dx = G.x - o.x, dz = G.z - o.z, d = Math.hypot(dx, dz); if (o.t > .3 && (d < mr || o.g)) o.g = Math.max(1, o.g + dt * 9); if (o.g) { const s = Math.min(1, (6 + o.g * 3) * dt / (d || 1)); o.x += dx * s; o.z += dz * s; } if (d < .6 && o.t > .3) { o.dead = 1; sfx('orb'); if (o.k) heal(18); else if (++G.xp >= G.need) { G.xp -= G.need; G.lv++; G.need = 5 + G.lv * 2.5 | 0; later(.05, () => { sfx('lv'); fx.pillar(G.x, G.z, 1.3, 7, .9, 0x2098ff); fx.burst(G.x, G.z, 3.4, .6, 0x2098ff); fx.sparks(G.x, .6, G.z, 18, 0x60d0ff, 5, 11); showPick(false); }); } } }
    hud();
  }
  // 清掉用完的
  const sweep = (a, dead, put) => { let n = 0; for (const o of a) if (dead(o)) put(o); else a[n++] = o; a.length = n; };
  for (const z of Z) z.t -= dt; sweep(Z, z => z.t <= 0, z => { if (z.d && mode === 'play' && Math.hypot(G.x - z.x, G.z - z.z) < z.r) harm(z.d); if (z.fall) { lanP.put(z.fall); if (mode === 'play') { puff(z.x, .4, z.z, 12, 0xffa040, 7, 4, 1.2); ring(z.x, z.z, .4, 2, .3, 0xffa040); sfx('boom'); } } (z.line ? lineP : zoneP).put(z.m); });
  sweep(B, b => b.l <= 0, b => shotP.put(b.m)); sweep(K, b => b.l <= 0, b => bladeP.put(b.m)); sweep(W, w => w.dead || mode === 'end', w => waveP.put(w.m)); sweep(H, f => f.l <= 0 || mode === 'end', f => { fx.flash(f.x, .8, f.z, 1.8, .2, 0x40b0ff, .6); fireP.put(f.m); }); sweep(X, t => t.l <= 0 || mode === 'end', t => tornP.put(t.m)); sweep(O, o => o.dead, o => orbP.put(o.m)); if (mode === 'end' && G.endT > 0) { G.endT -= dt / slow; if (G.endT <= 0) { $('end').classList.toggle('win', G.win); $('end').hidden = false; $('hud').hidden = true; if (G.win) { const b = G.boss, w = VW / VH < .8 ? 3.6 : 4.6; G.x = b.x - w; G.z = b.z - .6; G.vx = G.vz = 0; G.a = .15; G.pal = { x: b.x + w, z: b.z - .6, y: 0, a: -.15 }; for (const s of [-w, w]) { fx.burst(b.x + s, b.z - .6, 2.4, .5, 0xffb040); fx.sparks(b.x + s, 1, b.z - .6, 14, 0xffd070, 6, 9); } } $('msg').style.opacity = 0; } }
}

/* ---------- 畫 ---------- */
const V3 = new T.Vector3, toScr = (x, y, z) => { V3.set(x, y, z).project(C); return [(V3.x + 1) / 2 * VW, (1 - V3.y) / 2 * VH, V3.z]; };
let gt = 0, drawN = 0;
function draw(dt) {
  rn.info.reset(); const menu = mode === 'menu'; gt += dt; uT.value = gt; uP.value.set(G.x, 0, G.z); const run = Math.min(1, Math.hypot(G.vx, G.vz) / 5), dsh = G.dashT > 0; G.sq = Math.max(0, G.sq - dt * 7); const lose = mode === 'end' && !G.win; hero.position.set(G.x, 0, G.z); hero.rotation.y = G.a; hb.position.y = .58 + Math.sin(gt * 5) * .07; hb.rotation.x = dsh ? .7 : run * .22 + G.sq * .25 + (menu ? 0 : up2(G.a) * .7); hb.rotation.z = lose ? .9 : Math.sin(gt * 9) * .06 * run; const k = 1 + G.sq * .1; hb.scale.set(.62 * k, .62 * (2 - k), .62 * k); skirt.rotation.y = -gt * 11; skirt.visible = !lose; hb.visible = !(mode === 'play' && G.inv > 0 && G.t > 1.2 && Math.sin(gt * 40) > .3);
  // 手：走路擺動、出招往前揮、衝刺往後、放龍捲風舉高
  uW.value = gt * (dsh ? 2.4 : 1 + run * .7); G.up2 = Math.max(0, (G.up2 || 0) - dt * 2.2); arms.forEach((a, i) => { const s = i ? 1 : -1, w = Math.sin(gt * 11 + i * Math.PI) * run, c = i === G.cut % 2 ? Math.sin(Math.min(1, G.sq) * Math.PI) : 0, up = mode === 'end' && G.win ? .7 + .3 * Math.sin(gt * 8) : Math.min(1, G.up2 * 1.6), wv = menu && i ? Math.max(0, Math.sin(gt * .9)) : 0; a.position.set(s * (.8 + wv * .18 - c * .35), .66 + w * .1 + up * .85 + wv * (.55 + .12 * Math.sin(gt * 12)) + Math.sin(gt * 3 + i) * .04, .5 + w * .28 + c * .75 - (dsh ? .8 : 0)); });
  for (const m of hb.mats) { m.emissive.set(0x9ac8ff); m.emissiveIntensity = dsh ? .7 : 0; }
  for (const e of E) { const m = e.m, D = ED[e.k], b = e.born > 0 ? 1 - e.born / .45 : 1; let s = D.s * b, sy = s; if (e.k === 'cracker') { const j = Math.abs(Math.sin(gt * 9 + e.ph)); m.position.set(e.x, D.y + j * .25, e.z); if (e.st) { s *= 1 + .18 * Math.sin(gt * 40); sy = s; } } else { m.position.set(e.x, D.y + Math.sin(gt * 4 + e.ph) * .14, e.z); if (e.st === 1) { s *= 1.16; sy *= .86; } } m.scale.set(s, sy, s); m.rotation.order = 'YXZ'; m.rotation.y = e.a; m.rotation.x = (e.st === 2 ? .4 : 0) + up2(e.a); const w = e.fl > 0 ? e.fl : e.st === 1 ? .35 + .3 * Math.sin(gt * 30) : 0; for (const q of m.mats) { q.emissive.set(e.fl > 0 ? 0xffffff : e.slow > 0 ? 0x4090ff : 0xff3020); q.emissiveIntensity = Math.max(w, e.slow > 0 ? .35 : 0); } }
  const b = G.boss; if (b) { const hz = b.dizzy > 0; kingG.position.set(b.x, 2.95 + b.y + Math.sin(gt * 2.6) * .16 - (hz ? .35 : 0), b.z); kingG.rotation.set((hz ? .1 : 0) + up2(b.a), b.a, hz ? Math.sin(gt * 9) * .22 : Math.sin(gt * 2) * .04); const w = b.fl * .5; for (const q of kingA.mats) { q.emissive.set(b.fl > .3 ? 0xffffff : 0xff3a10); q.emissiveIntensity = Math.max(w, b.rage ? .22 + .1 * Math.sin(gt * 8) : 0); } kGlow.material.opacity = b.rage ? .75 : .45; if (mode === 'end' && G.win) { kingG.rotation.y = Math.sin(gt * 2) * .3; kingG.position.y += Math.abs(Math.sin(gt * 4)) * .5; } }
  for (const b of K) { b.m.position.set(b.x, .95, b.z); b.m.rotation.y = b.a - Math.PI / 2; b.m.scale.setScalar(b.r * 1.75 * b.v); b.m.rotation.y += (.46 - b.l) * (b.v > 1 ? 1.2 : 0); b.m.material.uniforms.o.value = Math.min(1, b.l * 7); }
  for (const k in pals) { const m = pals[k]; m.visible = G.bd === k; if (!m.visible) continue; const p = G.pal, kg = k === 'king', b = kg ? .4 : .45, w = p.w > 0 ? 1.22 : 1, q = p.hop || 0; m.position.set(p.x, (kg ? 1.12 : .85) + p.y + Math.abs(Math.sin(gt * (menu ? 2.4 : 5))) * .13, p.z); m.rotation.order = 'YXZ'; m.rotation.set(up2(p.a) * (menu ? 0 : .8) - (p.w > 0 ? .3 : 0), p.a + (menu ? Math.sin(gt * 1.3) * .15 : 0), Math.sin(gt * 3) * .06); m.scale.set(b * w * (1 + q * .2), b * w * (1 - q * .25), b * w * (1 + q * .2)); }
  for (const f of H) { f.m.position.set(f.x, .85, f.z); f.m.rotation.y = gt * 9 + f.a; f.m.scale.setScalar(1.15 * Math.min(1, f.l * 7) * (1 + .15 * Math.sin(gt * 40 + f.a * 9))); }
  for (const t of X) { const s = t.r / 1.75 * t.g * Math.min(1, t.l * 5); t.m.position.set(t.x, 0, t.z); t.m.scale.set(s, s * 1.05, s); t.m.rotation.y = -gt * 13; }
  fx.trail(G.x, G.z, dsh, dt, u('dash') ? 0xff8a20 : 0x2888ff); fx.update(dt, gt, X, C);
  for (const b of B) b.m.position.set(b.x, .95, b.z); for (const o of O) { o.m.position.set(o.x, .5 + Math.sin(gt * 5 + o.x) * .1 + Math.max(0, .3 - o.t) * 3, o.z); o.m.rotation.y = gt * 3; }
  for (const w of W) { w.m.position.set(w.x, 0, w.z); w.m.rotation.y = w.a; w.m.scale.set(w.r, 1, w.r); const o = w.w > 0 ? .45 + .35 * Math.sin(gt * 22) : Math.min(1, (13 - w.r) * .5); w.m.children[0].material.opacity = o; w.m.children[1].material.opacity = o * .5; }
  { let n = 0; const bl = (x, z, r) => { if (n < NB) blob.setMatrixAt(n++, M4.makeScale(r, 1, r).setPosition(x, .035, z)); }; bl(G.x, G.z, 1.15); if (G.bd) bl(G.pal.x, G.pal.z, .85); for (const e of E) bl(e.x, e.z, e.r * 1.75 * (e.born > 0 ? 1 - e.born / .45 : 1)); if (b) bl(b.x, b.z, 3 * (1 - Math.min(.7, b.y / 14))); blob.count = n; blob.instanceMatrix.needsUpdate = true; }
  for (const z of Z) { const q = 1 - z.t / z.T; if (z.fall) { z.fall.position.set(z.x, .5 + z.t * z.t * 15, z.z); z.fall.rotation.y = gt * 5; } if (z.line) z.m.children[1].scale.set(.9, 1, z.len * q + .01); else z.m.children[1].scale.setScalar(Math.max(.01, z.r * q)); }
  for (let i = rings.length; i--;) { const r = rings[i]; r.t -= dt; if (r.t <= 0) { ringP.put(r.m); rings.splice(i, 1); continue; } const q = 1 - r.t / r.T; r.m.scale.setScalar(r.r0 + (r.r1 - r.r0) * (1 - (1 - q) ** 2)); r.m.material.opacity = r.o * (1 - q); }
  for (let i = 0; i < NP; i++) { const p = PT[i]; if (p.l > 0) { p.l -= dt * p.d; p.vy -= dt * 11; p.x += p.vx * dt; p.y = Math.max(.08, p.y + p.vy * dt); p.z += p.vz * dt; const s = Math.max(0, p.l) * p.s; M4.makeScale(s, s, s).setPosition(p.x, p.y, p.z); } else M4.makeScale(0, 0, 0); pm.setMatrixAt(i, M4); } pm.instanceMatrix.needsUpdate = true;
  for (const s of world.sky) if (s.visible) { s.position.y += s.sp * dt; s.rotation.y += dt * .4; if (s.position.y > 24) s.position.y = -2; }
  // 箭頭指向最近的暗燈塔
  let tx = null; if (mode === 'play' && !G.boss && G.fight < 0 && G.lit < 3) { let q = 99; LAMPS.forEach((l, i) => { if (!world.zones[i].lit.visible) { const d = Math.hypot(l[0] - G.x, l[1] - G.z); if (d < q) { q = d; tx = l; } } }); } arrow.visible = !!tx; if (tx) { const a = Math.atan2(tx[0] - G.x, tx[1] - G.z), r = 2.1 + Math.sin(gt * 6) * .18; arrow.position.set(G.x + Math.sin(a) * r, .35, G.z + Math.cos(a) * r); arrow.rotation.set(Math.PI / 2, 0, -a, 'XYZ'); }
  // 鏡頭
  shake = Math.max(0, shake - dt * 1.8); let camX = G.x + G.vx * .12, camZ = G.z + G.vz * .12; if (b && mode === 'play') { camX = camX * .68 + b.x * .32; camZ = camZ * .68 + b.z * .32; } if (mode === 'end' && G.win) { camX = b.x; camZ = b.z; } cam.x += (camX - cam.x) * Math.min(1, dt * 6); cam.z += (camZ - cam.z) * Math.min(1, dt * 6); const sx = (Math.random() - .5) * shake * .7, sz = (Math.random() - .5) * shake * .7, D = camD * (b && mode === 'play' ? 1.1 : mode === 'end' && G.win ? 1.12 : 1), an = mode === 'end' && G.win ? .55 : .83; C.position.set(cam.x + sx, D * Math.sin(an), cam.z + D * Math.cos(an) + sz); look.set(cam.x + sx, mode === 'end' && G.win ? (VW / VH < .8 ? -1.2 : 2.4) : .8, cam.z + .8); if (menu) { const wide = VW / VH > .95, w = wide ? 3 : .5; C.position.set(Math.sin(gt * .22) * .9 + w, 2.3, G.z + (wide ? 7.5 : 9)); look.set(w, wide ? 1.5 : .85, G.z); }
  C.lookAt(look); world.dome.position.set(C.position.x, 0, C.position.z); { const q = 24 / 1024, X = Math.round(cam.x / q) * q, Y = Math.round(cam.z / q) * q; sun.target.position.set(X, 0, Y); sun.position.set(X - 11, 24, Y + 9); }
  post.tick(dt); if (P.fine > 1 || menu || drawN++ % 2 === 0) rn.shadowMap.needsUpdate = true;
  if (usePost) post.render(S, C); else rn.render(S, C); overlay(dt);
  // 按鈕冷卻
  const dc = G.dN > 0 ? 0 : G.dCd / G.dMax, tc = G.tCd / (G.tMax || 8); $('dash').children[0].style.setProperty('--c', dc * 360 + 'deg'); $('torn').children[0].style.setProperty('--c', tc * 360 + 'deg'); for (const [i, c, s] of [['dash', dc, G.dCd], ['torn', tc, G.tCd]]) { const e = $(i), off = c > 0; if (e.off && !off && mode === 'play') { e.classList.remove('rdy'); void e.offsetWidth; e.classList.add('rdy'); } e.off = off; e.classList.toggle('off', off); const n = off && s > .9 ? String(Math.ceil(s)) : ''; if (e.n !== n) e.children[2].textContent = e.n = n; }
  if (msgT > 0) { msgT -= dt; if (msgT <= 0) $('msg').style.opacity = 0; }
}
function overlay(dt) {
  ov.clearRect(0, 0, VW, VH); ov.textAlign = 'center'; ov.lineJoin = 'round';
  for (const e of E) if (e.hp < e.mhp && e.born <= 0) { const [x, y] = toScr(e.x, 2.5, e.z); ov.fillStyle = '#1a0f38cc'; ov.fillRect(x - 17, y, 34, 5); ov.fillStyle = '#ff7a5a'; ov.fillRect(x - 16, y + 1, 32 * Math.max(0, e.hp / e.mhp), 3); }
  if (G.bolts) for (const b of G.bolts) { b.t -= dt; if (b.t <= 0) continue; let [x, y] = toScr(b.x, .3, b.z); ov.globalAlpha = Math.min(1, b.t * 9); for (const [w, c] of [[15, '#ffd04040'], [7, '#ffe880b0'], [2.5, '#ffffff']]) { ov.strokeStyle = c; ov.lineWidth = w; ov.beginPath(); ov.moveTo(x, y); b.s.forEach((q, i) => ov.lineTo(x + q, y - (i + 1) * 32)); ov.moveTo(x + b.s[2], y - 96); ov.lineTo(x + b.s[2] + 26, y - 70); ov.lineTo(x + b.s[2] + 34, y - 46); ov.stroke(); } ov.globalAlpha = 1; }
  for (let i = nums.length; i--;) { const n = nums[i]; n.t += dt; if (n.t > .75) { nums.splice(i, 1); continue; } const [x, y] = toScr(n.x, n.y + n.t * 1.8, n.z), s = (n.big ? 25 : 17) * (n.t < .1 ? 1.4 - n.t * 4 : 1); ov.globalAlpha = Math.min(1, (0.75 - n.t) * 4); ov.font = `900 ${s}px system-ui,sans-serif`; ov.lineWidth = 4; ov.strokeStyle = '#2a1040'; ov.strokeText(n.s, x, y); ov.fillStyle = n.c; ov.fillText(n.s, x, y); } ov.globalAlpha = 1;
  if (joy && joy.mv) { ov.strokeStyle = '#ffffff66'; ov.lineWidth = 3; ov.beginPath(); ov.arc(joy.ox, joy.oy, 46, 0, TAU); ov.stroke(); ov.fillStyle = '#ffffff99'; ov.beginPath(); ov.arc(joy.ox + inp.x * 40, joy.oy + inp.z * 40, 19, 0, TAU); ov.fill(); }
}

/* ---------- 手指 ---------- */
let joy = null; const kb = {}, aux = new Map;
const press = i => { const c = $(i).classList; c.add('on'); setTimeout(() => c.remove('on'), 110); i === 'dash' ? dash(inp.x, inp.z) : torn(); };
const nearBtn = e => { for (const i of ['torn', 'dash']) { const r = $(i).getBoundingClientRect(); if (r.width && Math.hypot(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2) < r.width / 2 + 14) return i; } };
const cv = $('gl');
cv.addEventListener('pointerdown', e => { unlock(); if (mode !== 'play') return; const nb = nearBtn(e); if (nb) return press(nb); if (joy) { aux.set(e.pointerId, { x: e.clientX, y: e.clientY, t: e.timeStamp }); return; } joy = { h: [], id: e.pointerId, ox: e.clientX, oy: e.clientY, sx: e.clientX, sy: e.clientY, t: e.timeStamp }; try { cv.setPointerCapture(e.pointerId); } catch { } });
cv.addEventListener('pointermove', e => { const q = aux.get(e.pointerId); if (q) { const x = e.clientX - q.x, y = e.clientY - q.y; if (!q.u && Math.hypot(x, y) > 30) { q.u = 1; if (e.timeStamp - q.t < 350) dash(x, y); } return; } if (joy && e.pointerId === joy.id) { joy.h.push([e.timeStamp, e.clientX, e.clientY]); while (joy.h.length > 1 && e.timeStamp - joy.h[0][0] > 110) joy.h.shift(); } if (!joy || e.pointerId !== joy.id) return; let dx = e.clientX - joy.ox, dy = e.clientY - joy.oy; const d = Math.hypot(dx, dy); if (d > 9) joy.mv = 1; if (!joy.mv) return; if (d > 60) { joy.ox += dx * (1 - 60 / d); joy.oy += dy * (1 - 60 / d); } const m = Math.min(1, d / 34); inp.x = dx / (d || 1) * m; inp.z = dy / (d || 1) * m; });
const up = e => { const q = aux.get(e.pointerId); if (q) { aux.delete(e.pointerId); if (!q.u && e.type === 'pointerup' && e.timeStamp - q.t < 350) torn(); return; } if (!joy || e.pointerId !== joy.id) return; const dt = e.timeStamp - joy.t, dx = e.clientX - joy.sx, dy = e.clientY - joy.sy, d = Math.hypot(dx, dy), h0 = joy.h.find(p => e.timeStamp - p[0] <= 110), fx1 = h0 ? e.clientX - h0[1] : 0, fy1 = h0 ? e.clientY - h0[2] : 0; joy = null; inp.x = inp.z = 0; if (e.type === 'pointercancel') return; if (dt < 280 && d > 34) dash(dx, dy); else if (dt < 300 && d < 16) torn(); else if (dt >= 280 && Math.hypot(fx1, fy1) > 48) dash(fx1, fy1); };
cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
for (const i of ['dash', 'torn']) $(i).addEventListener('pointerdown', e => { e.preventDefault(); press(i); });
document.addEventListener('touchmove', e => { if (!e.target.closest?.('.pop')) e.preventDefault(); }, { passive: false });
const keys = () => { if (joy) return; const x = (kb.d || kb.arrowright ? 1 : 0) - (kb.a || kb.arrowleft ? 1 : 0), z = (kb.s || kb.arrowdown ? 1 : 0) - (kb.w || kb.arrowup ? 1 : 0), l = Math.hypot(x, z) || 1; inp.x = x / l; inp.z = z / l; };
addEventListener('keydown', e => { const k = e.key.toLowerCase(); if (mode === 'pick' && '123'.includes(k)) return choose(+k - 1); if (mode !== 'play') return; if (k === ' ') { e.preventDefault(); dash(inp.x, inp.z); } else if (k === 'j' || k === 'e') torn(); else if (k === 'escape') pause(); else { kb[k] = 1; keys(); } }); addEventListener('keyup', e => { kb[e.key.toLowerCase()] = 0; if (mode === 'play') keys(); });
const pause = () => { if (mode !== 'play') return; mode = 'pause'; joy = null; aux.clear(); inp.x = inp.z = 0; setUI(); $('pause').hidden = false; };
$('pz').onclick = pause; $('res').onclick = () => { $('pause').hidden = true; mode = 'play'; unlock(); }; 
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });

/* ---------- 首頁、修行、設定 ---------- */
const mmss = t => `${t / 60 | 0}:${String(t % 60 | 0).padStart(2, '0')}`;
const home = () => { start(); mode = 'menu'; G.a = .16; Object.assign(G.pal, { x: G.x + 1.38, z: G.z + .55, a: -.12 }); const w = P.win.some(Boolean); world.zones.forEach(z => z.set(w)); light(w ? 2.4 : 0); world.sky.forEach(s => { s.visible = w; s.position.y = s.dl * 6 - 2; }); for (const i of ['hud', 'dash', 'torn', 'tip']) $(i).hidden = true; $('start').hidden = false; $('msg').style.opacity = 0; msgT = 0; setMood(0); homeUI(); };
const homeUI = () => {
  $('how').hidden = !!P.tips; $('lk').textContent = P.luck; $('trb').classList.toggle('hot', canBuy()); $('bdb').classList.toggle('hot', own('king') && !P.met); $('diffs').hidden = !P.plays;
  $('diffs').innerHTML = DIFF.map((d, i) => `<button data-i="${i}" class="${i === P.diff ? 'on' : ''}" aria-pressed="${i === P.diff}"${open(i) ? '' : ' disabled'}>${d.name}${open(i) ? '' : '<small>未開放</small>'}</button>`).join('');
  const b = P.best[P.diff], n = P.diff < 2 && !open(P.diff + 1); $('rec').innerHTML = !P.plays ? '點亮三座燈塔，把燈籠王引出來' : `${DIFF[P.diff].note}<br>${b ? `最快 <b>${mmss(b)}</b>　` : ''}${P.top[P.diff] ? `最高 <b>Lv ${P.top[P.diff]}</b>` : '還沒有紀錄'}${n ? `<br>打贏就開放「${DIFF[P.diff + 1].name}」` : ''}`;
};
const trainUI = () => {
  $('tlk').textContent = P.luck; $('trl').innerHTML = Object.entries(TRAIN).map(([k, [n, d, per, un, g]]) => { const l = P.tr[k], c = cost(l), f = v => `${per < 0 ? '－' : '＋'}${Math.abs(v * per)}${un}`, mx = l >= MAXLV; return `<div class="tr"><em>${g}</em><div><b>${n}<small>${l} / ${MAXLV}</small></b><span>${d} ${l ? f(l) : ''}${mx ? '' : `${l ? ' → ' : ''}<i>${f(l + 1)}</i>`}</span><div class="dots">${Array.from({ length: MAXLV }, (_, i) => `<i class="${i < l ? 'on' : ''}"></i>`).join('')}</div></div><button data-k="${k}"${mx || P.luck < c ? ' disabled' : ''} aria-label="修行${n}">${mx ? '滿級' : `福氣<b>${c}</b>`}</button></div>`; }).join('');
};
// 夥伴的照片：用真的模型拍一張
const shots = {}, photo = k => { if (shots[k]) return shots[k]; const s = new T.Scene, c = new T.PerspectiveCamera(30, 1, .1, 50), m = make[k === 'king' ? 'kingHappy' : k](), l = new T.DirectionalLight(0xfff0dc, 2.4), t = S.environment; s.background = new T.Color(0x4a2f8a); s.environment = t; l.position.set(-3, 5, 6); m.rotation.y = -.18; s.add(m, l, new T.HemisphereLight(0xffffff, 0x806090, 1.2)); c.position.set(0, .3, k === 'king' ? 10.2 : 8.6); c.lookAt(0, k === 'king' ? -.1 : .25, 0); rn.setRenderTarget(null); rn.setPixelRatio(1); rn.setSize(320, 320, false); rn.render(s, c); shots[k] = rn.domElement.toDataURL('image/jpeg', .9); size(); draw(0); return shots[k]; };
const budUI = () => { $('bdl').innerHTML = Object.entries(BUDDY).map(([k, [n, d, how]]) => { const has = own(k), l = blv(k), x = P.bx[k], on = P.buddy === k, lo = BLV[l - 1], hi = BLV[l]; return `<button class="bd${on ? ' on' : ''}" data-k="${k}"${has ? '' : ' disabled'} aria-pressed="${on}"><img alt="" src="${photo(k)}"><div><b>${has ? n : '？？？'}${has ? `<small>${l} 級</small>` : ''}</b><span>${has ? d : how}</span>${has ? `<div class="pg"><i style="width:${hi ? (x - lo) / (hi - lo) * 100 : 100}%"></i></div><span class="sm">${hi ? `再 ${hi - x} 點熟練度升級` : '滿級'}${on ? '・出戰中' : ''}</span>` : ''}</div></button>`; }).join(''); };
$('bdb').onclick = () => { unlock(); if (own('king')) { P.met = 1; save(); } budUI(); homeUI(); $('bud').hidden = false; }; $('bdx').onclick = () => { $('bud').hidden = true; };
$('bdl').onclick = e => { const b = e.target.closest('button'); if (!b || b.disabled) return; P.buddy = b.dataset.k; G.bd = P.buddy; G.bl = blv(P.buddy); save(); sfx('orb'); budUI(); };
const setUI = () => { for (const i of ['snd', 'snd2']) $(i).textContent = '聲音：' + (P.snd ? '開' : '關'); $('fine').textContent = '畫質：' + ['省電', '均衡', '精緻'][P.fine]; $('hand').textContent = '按鈕：' + (P.left ? '左邊' : '右邊'); document.body.classList.toggle('left', !!P.left); $('wipe').textContent = '清除進度'; wipeN = 0; $('quit').textContent = '結束這局'; quitN = 0; };
let wipeN = 0, quitN = 0;
const snd = () => { unlock(); P.snd = toggle() ? 1 : 0; save(); setUI(); }; $('snd').onclick = $('snd2').onclick = snd; setOn(P.snd);
$('diffs').onclick = e => { const b = e.target.closest('button'); if (!b || b.disabled) return; P.diff = +b.dataset.i; save(); homeUI(); };
const openTrain = () => { unlock(); trainUI(); $('train').hidden = false; }; $('trb').onclick = openTrain; $('etr').onclick = () => { home(); $('end').hidden = true; openTrain(); };
$('trl').onclick = e => { const b = e.target.closest('button'); if (!b || b.disabled) return; if (buy(b.dataset.k)) { sfx('lv'); trainUI(); homeUI(); } };
$('trx').onclick = () => { $('train').hidden = true; }; $('stb').onclick = () => { unlock(); setUI(); $('set').hidden = false; }; $('stx').onclick = () => { $('set').hidden = true; };
$('hand').onclick = () => { P.left = P.left ? 0 : 1; save(); setUI(); }; document.body.classList.toggle('left', !!P.left);
$('fine').onclick = () => { P.fine = [1, 2, 0][P.fine]; fx.lite = !P.fine; usePost = !!P.fine; sun.castShadow = true; DPR = Math.min(devicePixelRatio || 1, CAP[P.fine]); size(); save(); setUI(); };
$('wipe').onclick = () => { if (!wipeN++) { $('wipe').textContent = '再按一次，全部清掉'; return; } wipe(); home(); setUI(); $('wipe').textContent = '已清除'; };
$('quit').onclick = () => { if (!quitN++) { $('quit').textContent = '再按一次就結束'; return; } $('pause').hidden = true; mode = 'play'; finish(false); };
$('hm').onclick = home; $('play').onclick = $('again').onclick = () => { unlock(); start(); };

/* ---------- 迴圈 ---------- */
let last = performance.now(), slowN = 0, frames = 0;
function loop(now) {
  requestAnimationFrame(loop); if (self.__stop) return;
  // 省熱：高更新率螢幕最多約 60 張；首頁和省電 30 張；暫停、選卡、結算更少
  const gap = document.hidden ? 500 : mode === 'pause' || mode === 'pick' ? 95 : mode === 'end' && G.endT <= 0 ? 42 : mode === 'menu' || !P.fine ? 28 : 10.5; if (now - last < gap) return; const raw = (now - last) / 1000; last = now; const dt = Math.min(.05, raw);
  // 手機跑不順就自動降畫質
  if (mode === 'play' && raw < .3) { frames++; if (raw > (P.fine ? .024 : .045)) slowN++; if (frames >= 90) { if (slowN > 50) { if (DPR > 1.25) { DPR = Math.max(1.2, DPR * .84); size(); } else if (usePost) usePost = false; else if (sun.castShadow) sun.castShadow = false; else if (DPR > 1) { DPR = 1; size(); } } frames = slowN = 0; } }
  let g = dt; if (stop > 0) { stop -= dt; g = 0; } if (mode === 'end') { if (slow < 1) slow = Math.min(1, slow + dt * .5); g *= slow; }
  if (mode === 'play' || mode === 'end') step(g); music(); draw(mode === 'pick' || mode === 'pause' ? 0 : g);
}
home();
draw(.016); $('play').disabled = false; $('play').textContent = '出發！'; requestAnimationFrame(loop);
if (location.hash === '#test') self.__t = { get G() { return G; }, get E() { return E; }, get B() { return B; }, get Z() { return Z; }, get O() { return O; }, S, C, make, T, get mode() { return mode; }, get W() { return W; }, P, DIFF, home, GAP, fx, get X() { return X; }, get H() { return H; }, post(v) { usePost = v; }, inp, step, draw, start, dash, torn, choose, spawn, bossIn, LAMPS, solids, world, rn, showPick, finish, lampOn };
