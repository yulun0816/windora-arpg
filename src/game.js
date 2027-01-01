import * as T from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { make, uW, stylePortrait } from './chars.js';
import { FORTS, RAILS, DOCKS, uTide, wet, buildWorld, LAMPS, RAD, START, solids, glow, glowMat, uT, uP, uZ, uFz, uStorm, onIce, ICE, DRUMS, uBolt, STALLS } from './world.js';
import { sfx, preload, setMood, setKey, unlock, toggle, setOn, running, volumes } from './sound.js';
import { makePost } from './post.js';
import { makeFx, bladeMat, bladeGeo, kingFire } from './fx.js';
import { MEL, WTYPE, WNAME, ELEM, ULT, ultT, heroT, SETP, LEGP, SLOT, GEAR, RAR, BAG, MAXP, slot, mainT, mainV, specT, specV, upCost, worth, score, roll, total, every, MAXJ, JN, SETS, setOf, AF, NAF, AFW, WASH, WIN_ST, stoneOf, afT } from './gear.js';
import { HERO, hasHero, prize, canClaim, claim, LOCK, toCode, fromCode, readCode, worn, gearSum, isOn, addItem, equip, sell, enhance, wash, washEnd, winStone, mates, ascend, HLMAX, HLUP, MAPS, rec, mapOpen, BUDDY, BLV, blv, PALDMG, PERK, perkV, perkT, pk, palUp, PALX, palSkill, palLook, own, P, save, wipe, buy, canBuy, cost, open, reward, TRAIN, MAXLV, DIFF, tv, tornUp, deepLuck, KEEP, RULES, DAYLUCK, dayKey, daily, dayDiff, dayNow, hells, HELL } from './save.js';

import { setApi, canPlaza, enter, poke, leave, useId, claimName, sendScore, getTop } from './online.js';
// 玩家編號存進進度，換手機才認得出是同一個人
const syncId = () => { const i = useId(P.pid); if (P.pid !== i) { P.pid = i; save(); } }; syncId();

const $ = i => document.getElementById(i), TAU = Math.PI * 2, clamp = (v, a, b) => v < a ? a : v > b ? b : v, rnd = (a, b) => a + Math.random() * (b - a), pickR = a => a[Math.random() * a.length | 0];

/* ---------- 畫面 ---------- */
const rn = new T.WebGLRenderer({ canvas: $('gl'), antialias: P.fine < 1, powerPreference: P.fine > 1 ? 'high-performance' : 'default' });
rn.toneMapping = T.ACESFilmicToneMapping; rn.shadowMap.enabled = true; rn.shadowMap.type = T.PCFShadowMap; rn.shadowMap.autoUpdate = false;
const S = new T.Scene, C = new T.PerspectiveCamera(42, 1, 1, 130); S.background = new T.Color(0x4a3384); S.fog = new T.Fog(0x4a3384, 32, 62);
{ const p = new T.PMREMGenerator(rn); S.environment = p.fromScene(new RoomEnvironment, .04).texture; }
const hemi = new T.HemisphereLight(0xa8b0ff, 0x4a4068, 1.0); S.add(hemi);
const sun = new T.DirectionalLight(0xffd0a8, 2.3); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -15, right: 15, top: 17, bottom: -17, near: 1, far: 60 }); sun.shadow.bias = -.001; sun.shadow.normalBias = .08; S.add(sun, sun.target);
const post = makePost(rn); let usePost = !!P.fine; rn.info.autoReset = false;
let world = buildWorld(S, P.map); // 換地圖時舊的會整個丟掉
const ov = $('ov').getContext('2d');
let VW, VH, CAP = [1.3, 1.5, 2], DPR = Math.min(devicePixelRatio || 1, CAP[P.fine]), camD = 22;
const size = () => { VW = innerWidth; VH = innerHeight; rn.setPixelRatio(DPR); rn.setSize(VW, VH, false); const d = Math.min(devicePixelRatio || 1, 1.6); $('ov').width = VW * d; $('ov').height = VH * d; ov.setTransform(d, 0, 0, d, 0, 0); post.size(VW * DPR | 0, VH * DPR | 0); uZ.value = VH * DPR; const sc = sun.shadow.camera, sw = VW / VH < .8 ? 13 : 19; sc.left = -sw; sc.right = sw; sc.updateProjectionMatrix(); C.aspect = VW / VH; camD = VW / VH < .8 ? 27 : 21; C.updateProjectionMatrix(); };
// 自動畫質：[解析度倍率, 影子隔幾格更新, 省掉光暈]。只調這三樣，戰鬥中切換不用重編著色器，不會再頓一下
const QS = [[1, 3, 0], [.88, 3, 0], [.78, 3, 0], [.7, 3, 1], [.62, 4, 1]]; let Q = 0, qFull = DPR, qBad = 0, qGood = 0, qFail = 0, qRose = 0, qRef = null, qCap = false, qMode = ''; const qT = [];
const setQ = q => { Q = q; const d = Math.max(Math.min(qFull, 1), qFull * QS[q][0]); if (d === DPR) return; DPR = d; rn.setDrawingBufferSize(VW, VH, DPR); post.size(VW * DPR | 0, VH * DPR | 0); uZ.value = VH * DPR; };
const watchQ = raw => {
  if (raw > .12) return; qT.push(raw); if (qT.length < 90) return; // 偶爾頓一下不算，看一秒半的整體
  const n = qT.filter(v => v > (P.fine ? .024 : .045)).length, m = qT.sort((a, b) => a - b)[45]; qT.length = 0;
  if (n <= 50) { qBad = 0; qGood++; if (qGood > 2) qRose = 0; if (n < 20) qRef = null; return; }
  qGood = 0; if (++qBad < 2 || qCap) return;
  // 降了兩段張數還是一樣，表示是手機限制（例如低耗電模式只給 30 張），降畫質沒用，下次停下來就調回去
  if (qRef && Q - qRef.q > 1 && m > qRef.m * .92) { qCap = true; return; }
  if (Q > 3) return; qRef ||= { q: Q, m }; if (qRose) { qFail = Math.min(4, qFail + 1); qRose = 0; } qBad = 1; setQ(Q + 1);
};
// 選卡、暫停、回首頁時才調回來，換的那一下看不到。調回來又不順的話，下次要等更久才試
const riseQ = () => { if (qCap) { if (qRef) setQ(qRef.q); qRef = null; } else if (Q && qGood >= 4 << qFail) { setQ(Q - 1); qRose = 1; qGood = 0; qRef = null; } };
// 手機轉向時，通知常常比新的寬高先到，所以每一格再對一次（loop 裡），不能只靠 resize
const fit = () => { if (innerWidth !== VW || innerHeight !== VH) { size(); if (!/INPUT|TEXTAREA/.test(document.activeElement?.tagName)) scrollTo(0, 0); } };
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
const lineP = pool(() => { const g = new T.Group, m = o => new T.MeshBasicMaterial({ color: 0xff4038, transparent: true, opacity: o, depthWrite: false, toneMapped: false }); g.add(new T.Mesh(barG, m(.38)), new T.Mesh(barG, m(.6))); g.children.forEach(c => c.renderOrder = 4); g.position.y = .07; S.add(g); return g; });
const NP = 260, pm = new T.InstancedMesh(new T.IcosahedronGeometry(.13, 0), new T.MeshBasicMaterial({ toneMapped: false }), NP), PT = [...Array(NP)].map(() => ({ l: 0 })), M4 = new T.Matrix4, COL = new T.Color; pm.frustumCulled = false; for (let i = 0; i < NP; i++) pm.setColorAt(i, COL.set(0xffffff)); S.add(pm); let pi = 0;
const puff = (x, y, z, n, c, sp = 5, up = 3, s = 1) => { for (let i = 0; i < n; i++) { const p = PT[pi], a = Math.random() * TAU, v = sp * (.4 + Math.random() * .6); Object.assign(p, { x, y, z, vx: Math.cos(a) * v, vz: Math.sin(a) * v, vy: up * (.5 + Math.random()), l: 1, d: rnd(1.4, 2.6), s: s * rnd(.7, 1.5) }); pm.setColorAt(pi, COL.set(c)); pi = (pi + 1) % NP; } pm.instanceColor.needsUpdate = true; };
// 每個角色腳下的柔和影子
const NB = 48, blob = new T.InstancedMesh(new T.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), new T.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: 'varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 v;void main(){float a=max(0.,1.-length(v));gl_FragColor=vec4(.05,.03,.14,a*a*(3.-2.*a)*.72);}' }), NB); blob.frustumCulled = false; S.add(blob);
const rings = []; const ring = (x, z, r0, r1, t, c, y = .12, o = r1 > 6 ? .2 : .75) => { const m = ringP.get(); m.material.color.set(c); m.position.set(x, y, z); rings.push({ m, r0, r1, t, T: t, o }); };
// 只改顯示。新數字先選一個空位，之後沿同一條軌跡上浮。
const nums = [], finishStars = [];
// 只畫短暫的金色星芒，不占用戰鬥物件或改變隨機序列。
function drawFinishStars(dt) {
  if (!finishStars.length) return;
  ov.save();
  ov.fillStyle='#ffe48b';
  ov.strokeStyle='#813324';
  ov.lineWidth=1.3;
  for(let i=finishStars.length-1;i>=0;i--){
    const f=finishStars[i], t=(f.t+=dt)/.34;
    if(t>=1){finishStars.splice(i,1);continue;}
    const [x,y,z]=toScr(f.x,1.45,f.z);
    if(z>1 || z< -1) continue;
    ov.globalAlpha=1-t*t;
    for(let j=0;j<4;j++){
      const a=j*TAU/4+.55, r=10+23*t;
      ov.save();
      ov.translate(x+Math.cos(a)*r,y+Math.sin(a)*r-12*t);
      ov.scale(1-t*.6,1-t*.6);
      ov.beginPath();
      ov.moveTo(0,-8);ov.lineTo(2,-2);ov.lineTo(6,0);ov.lineTo(2,2);
      ov.lineTo(0,8);ov.lineTo(-2,2);ov.lineTo(-6,0);ov.lineTo(-2,-2);
      ov.closePath();ov.stroke();ov.fill();ov.restore();
    }
  }
  ov.restore();
}
const num = (x,y,z,s,c,big,critical=false) => {
  const jitter = rnd(-.3,.3);
  const label = String(s);
  const life = big ? .82 : .68;
  const cap = fx.lite ? 17 : 32;
  if (nums.length >= cap) {
    const old = nums.findIndex(n=>!n.big);
    if (old < 0 && !big) return;
    nums.splice(Math.max(0,old),1);
  }
  const [sx,sy] = toScr(x,y,z);
  const width = critical ? 22+label.length*15 : label.length*12+14;
  const offsets = [[0,0],[-34,-25],[34,-25],[0,-52],[-59,0],[59,0],[-44,-74],[44,-74]];
  let best = offsets[0], score = Infinity;
  for (const off of offsets) {
    const a = sx+off[0], b = sy+off[1];
    let penalty = a<width/2 || a>VW-width/2 || b<42 ? 3 : 0;
    for (const n of nums) {
      if (Math.abs(a-n.sx)<(width+n.width)/2 && Math.abs(b-n.sy)<25) penalty += n.big ? 2 : 1;
    }
    if (penalty<score) { score=penalty; best=off; }
    if (!score) break;
  }
  const [dx,dy]=best;
  nums.push({x:x+jitter,y,z,label,c,big,critical,life,t:0,width,dx,dy,sx:sx+dx,sy:sy+dy});
};
function drawNumbers(dt) {
  ov.save();
  ov.textBaseline='middle';
  const small=VW<380 || VH<360;
  for (let i=nums.length-1;i>=0;i--) {
    const n=nums[i];
    n.t+=dt;
    if(n.t>=n.life){nums.splice(i,1);continue;}
    const t=n.t/n.life, [x,y,depth]=toScr(n.x,n.y,n.z);
    if(depth>1 || depth<-1 || x<0 || x>VW || y>VH+20 || y<0) continue;
    const pop=calm ? 1 : 1+(n.critical ? .1 : .22)*Math.max(0,1-t*5);
    const size=Math.round((n.critical?22:n.big?20:16)*(small ? .89 : 1)*pop);
    const rise=(calm?11:36)*(1-(1-t)**2);
    const side=calm?0:Math.sign(n.dx)*9*t;
    ov.font=`900 ${size}px system-ui,sans-serif`;
    const half=n.width*.5+3;
    n.sx=clamp(x+n.dx+side,half,VW-half);
    const compact=VH<=500 && VW/VH>=.95;
    const roof=G.boss && !compact ? (G.boss.st==='in'?161:140) : (G.boss?.st==='in'?91:78);
    n.sy=clamp(y-18+n.dy-rise,roof,VH-15);
    ov.globalAlpha=Math.min(1,(1-t)*3.7);
    if(n.critical){
      // 金色數字旁的一點星光，與一般傷害共用原有的飄字軌跡。
      ov.save();
      ov.translate(n.sx-ov.measureText(n.label).width/2-6,n.sy-size*.17);
      ov.beginPath();
      ov.moveTo(0,-6);ov.quadraticCurveTo(0,-1,4,0);ov.quadraticCurveTo(0,1,0,6);
      ov.quadraticCurveTo(0,1,-4,0);ov.quadraticCurveTo(0,-1,0,-6);
      ov.lineWidth=2;ov.strokeStyle='#593131';ov.stroke();ov.fillStyle='#fff3aa';ov.fill();
      ov.restore();
    }
    ov.lineWidth=n.critical?4:n.big?5:3.5;
    ov.strokeStyle=n.critical?'#512633':'#231036';
    ov.strokeText(n.label,n.sx,n.sy);
    ov.fillStyle=n.critical?'#ffdc78':n.c;
    ov.fillText(n.label,n.sx,n.sy);
  }
  ov.restore();
}


// 龍捲風模型：會轉的風帶
const tornGeo = (() => { const p = [], ix = [], cl = []; let o = 0; for (let k = 0; k < 7; k++) { const N = 40, ph = k * .9, st = k * .09; for (let i = 0; i <= N; i++) { const u = i / N, t = Math.min(1, st + u * .5), a = ph + u * 9, r = .22 + 1.25 * Math.pow(t, 1.2), w = .3 * Math.sin(u * Math.PI) * (.4 + t); for (const q of [-1, 1]) { p.push(Math.cos(a) * r, t * 3 + q * w * .5, Math.sin(a) * r); const c = k % 2 ? 1 : .7; cl.push(c * .5, c * .72, .95); } if (i < N) { const b = o + i * 2; ix.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); } } o += (N + 1) * 2; } const g = new T.BufferGeometry; g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('color', new T.Float32BufferAttribute(cl, 3)); g.setIndex(ix); return g; })();
const tornM = o => { const m = new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: o, side: T.DoubleSide, depthWrite: false, toneMapped: false }); return new T.Mesh(tornGeo, m); };
const lanP = pool(() => { const m = make.sky(); m.scale.setScalar(.7); S.add(m); return m; });
const GAP = .62, waveG = new T.RingGeometry(.9, 1.02, 72, 1, Math.PI * 1.5 + GAP, TAU - GAP * 2).rotateX(-Math.PI / 2), waveP = pool(() => { const g = new T.Group, m = new T.Mesh(waveG, new T.MeshBasicMaterial({ color: 0xff4a20, transparent: true, depthWrite: false, side: T.DoubleSide, toneMapped: false })), n = new T.Mesh(waveG, ADD(0xff7a20, .5)); m.position.y = .1; n.position.y = .5; m.renderOrder = n.renderOrder = 4; g.add(m, n); S.add(g); return g; });
const fireP = pool(() => { const m = make.fire(); S.add(m); return m; });
const tornP = pool(() => { const m = new T.Group, r = tornM(.26); m.add(r, fx.shell()); S.add(m); return m; });

/* ---------- 主角與狀態 ---------- */
const hero = new T.Group, hb = make.feng(); hb.scale.setScalar(.62); const arms = [-1, 1].map(s => { const w = new T.Group, a = make.arm(); w.add(a); w.kit = { feng: a }; w.position.set(s * .8, .66, .5); hb.add(w); hb.mats.push(...a.mats); return w; }), scarf = make.scarf(); hb.add(scarf); hb.mats.push(...scarf.mats); 
// 穿裝備：每種第一次用到才捏，之後只切換顯示。戴帽子時換成沒有頭髮撮的身體
const PLACE = { hat: m => { m.position.set(0, 2.13, -.12); m.rotation.x = -.14; m.scale.setScalar(1.08); }, cape: m => { m.position.set(0, 0, 0); }, charm: m => { m.position.set(-.62, .42, .84); m.scale.setScalar(.72); }, fan: m => { m.position.set(1.05, .85, .72); m.rotation.set(.1, -.25, -.75); m.scale.setScalar(.92); } };
const plain = [...hb.children].filter(o => o !== scarf && !arms.includes(o)), bodyH = make.fengHat(), dressed = {}; bodyH.f.a.value = hb.f.a.value; bodyH.f.b.value = hb.f.b.value; hb.add(bodyH); hb.mats.push(...bodyH.mats);
// 換主角：身體、戴帽子的身體、手各一套，第一次用到才捏。表情共用同一組數值
const bodies = { feng: { a: plain, b: bodyH } }, HATY = { feng: 0, tan: .1, yu: .12, dong: .3, yan: .06, mo: .1, ou: .12 }, ARMP = { ou: [.1, .12, .04, 0], yan: [.2, .04, .08, -.3], mo: [.12, .04, .08, 0], tan: [.1, .02, .08, 0], yu: [.08, 0, .05, 0], dong: [.5, .06, .3, -.3] }; let heroK = 'feng';
// 兩手各拿一支的主角：[空手時的模型, 前傾, 往外張開]
const DUAL = { dong: ['dongStick', 0, .3, 0, 0], yan: ['featherK', .5, .8, .14, .2], ou: ['pup0', 0, .1, .26, .2, .24] }, dualOf = (k, f, i) => DUAL[k] && (k === 'ou' ? f ? `ouS${i}_${f}` : 'pup' + i : f ? k + 'S_' + f : DUAL[k][0]);
const dualM = (k, q, s) => { const d = DUAL[k], p = ARMP[k], m = make[q](); m.position.set(s * (p[0] + d[3]), p[1] + (d[5] || 0), p[2] + d[4]); m.rotation.set(d[1], 0, -s * d[2]); return m; };
// 武器的名字和模型跟著主角走
const wk = k => slot(k) === 'fan' && heroK !== 'feng' ? heroK + '_' + k : k, gname = k => slot(k) === 'fan' && P.hero !== 'feng' ? WNAME[k] + WTYPE[P.hero] : GEAR[k][0];
const heroKit = k => bodies[k] ||= (() => { const a = make[k](), b = make[k + 'Hat'](); for (const m of [a, b]) { m.f.a.value = hb.f.a.value; m.f.b.value = hb.f.b.value; m.visible = false; hb.add(m); hb.mats.push(...m.mats); } arms.forEach((w, i) => { const s = i ? 1 : -1, m = w.kit[k] = make[k + 'Arm'](), p = ARMP[k]; m.position.set(s * p[0], p[1], p[2]); m.rotation.z = s * p[3]; m.visible = false; w.add(m); hb.mats.push(...m.mats); }); return { a: [a], b }; })();
const dress = () => {
  heroK = P.hero; heroKit(heroK); const L = worn().map(i => i.k), fan = L.find(k => slot(k) === 'fan'), hat = L.some(k => slot(k) === 'hat'), on = new Set;
  for (const k of L) { if (k === fan && DUAL[heroK]) continue; const q = wk(k); on.add(q); if (!dressed[q]) { const m = dressed[q] = make[q](); PLACE[slot(k)](m); m.at = m.position.clone(); hb.add(m); hb.mats.push(...m.mats); } }
  for (const k in dressed) { dressed[k].visible = on.has(k); if (slot(k) === 'hat') dressed[k].position.y = dressed[k].at.y + HATY[heroK]; }
  for (const k in bodies) { bodies[k].a.forEach(o => o.visible = k === heroK && !hat); bodies[k].b.visible = k === heroK && hat; }
  arms.forEach((w, i) => { for (const k in w.kit) w.kit[k].visible = k === heroK;
    // 咚咚：鼓棒就是武器，兩手各一支
    if (DUAL[heroK]) { const q = dualOf(heroK, fan, i); if (!(w.st ||= {})[q]) { const m = w.st[q] = dualM(heroK, q, i ? 1 : -1); w.add(m); hb.mats.push(...m.mats); } }
    for (const k in w.st) w.st[k].visible = k === dualOf(heroK, fan, i); w.cur = dualOf(heroK, fan, i); });
  // 墨墨：沒有武器時也拿著筆
  if (heroK === 'mo' && !hb.pen) { hb.pen = make.brushW(); PLACE.fan(hb.pen); hb.add(hb.pen); hb.mats.push(...hb.pen.mats); } if (hb.pen) hb.pen.visible = heroK === 'mo' && !fan;
  // 雨雨：拿著傘就不背傘
  if (heroK === 'yu' && !hb.back) { hb.back = make.yuBack(); hb.add(hb.back); hb.mats.push(...hb.back.mats); } if (hb.back) hb.back.visible = heroK === 'yu' && !fan;
  scarf.visible = heroK === 'feng' && !L.some(k => slot(k) === 'cape'); hero.fan = fan && dressed[wk(fan)]?.visible ? dressed[wk(fan)] : heroK === 'mo' && !fan ? hb.pen : null;
};
const bub = new T.Mesh(new T.IcosahedronGeometry(1.25, 1), null), skirt = tornM(.75); skirt.scale.set(.42, .28, .42); hero.add(hb, skirt); S.add(hero);
const palModels = {rabbit:'rabbit',king:'kingBud',ice:'queenBud',thunder:'thunderBud',lion:'lionBud',dragon:'dragonBud',cedar:'cedarBud',fort:'fortBud'};
const reducePal = matchMedia('(prefers-reduced-motion: reduce)');
// 呼吸速度、浮動高度、左右擺幅、蓄力秒數。只動模型，不移動命中位置。
const palMotion = {
  rabbit:[4.6,.28,.1,0], king:[2.8,.16,.09,.35], ice:[2,.21,.05,.4], thunder:[6,.12,.14,.4],
  lion:[5,.22,.17,.3], dragon:[3.8,.24,.19,.35], cedar:[1.9,.09,.045,.4], fort:[3,.1,.065,.35]
};
function posePal(m,k,p,menu,run) {
  const [speed,height,tilt,wait] = palMotion[k], b = k==='rabbit'?.45:k==='ice'||k==='thunder'?.42:.4;
  const motion = reducePal.matches ? 0 : 1, t = gt*speed, wave = Math.sin(t)*motion;
  const hop = k==='rabbit'||k==='lion', lift = hop ? Math.max(0,wave)**2 : .5+.5*wave;
  const charge = p.w>0 && wait ? 1-clamp(p.w/wait,0,1) : 0;
  const kick = p.hop||0, rush = p.r>0, jump = p.j>0;
  const squash = .19*kick + .14*charge + motion*(hop?.08:.035)*Math.cos(2*t);
  const lean = jump ? .52*Math.cos(p.j*TAU) : rush ? .45 : -.3*charge + .22*kick;
  const bank = k==='dragon' ? Math.sin(t+.8)*motion : wave;
  m.position.set(p.x,(k==='rabbit'?.85:1.12)+p.y+height*lift*(1+run*.42)-.13*charge,p.z);
  m.rotation.set((menu?0:up2(p.a)*.8)+lean,p.a+(menu?wave*.23:0),bank*tilt*(rush?1.8:1),'YXZ');
  const size = b*(1+.16*charge);
  m.scale.set(size*(1+squash*.65),size*(1-squash),size*(1+squash*.65));
}
const pals = { rabbit: make.rabbit(), king: make.kingBud(), ice: make.queenBud(), thunder: make.thunderBud(), lion: make.lionBud(), dragon: make.dragonBud(), cedar: make.cedarBud(), fort: make.fortBud() }; for (const k in pals) S.add(pals[k]); // 出戰的夥伴
// 5 級換新造型。用到才捏，開遊戲不會變慢
const palWear = {}; const dressPal = k => { const w = palLook(k); if ((palWear[k] || 0) === w) return; S.remove(pals[k]); S.add(pals[k] = make[w ? k + '5' : palModels[k]]()); palWear[k] = w; };
const lans = [...Array(5)].map(() => { const m = make.sky(); m.scale.setScalar(.34); S.add(m); return m; });
const arrow = new T.Mesh(new T.ConeGeometry(.28, .7, 4), new T.MeshBasicMaterial({ color: 0xffd040, toneMapped: false })); const rim = new T.Mesh(arrow.geometry, new T.MeshBasicMaterial({color:0x48202c,side:T.BackSide}));
rim.scale.set(1.35,1.27,1.35);
arrow.add(rim);
S.add(arrow);
const kingA = make.king(), kingB = make.kingHappy(), kingG = new T.Group; const queenA = make.queen(), queenB = make.queenHappy(), thunA = make.thunder(), thunB = make.thunderHappy(), lionA = make.lion(), lionB = make.lionHappy(), dragA = make.dragon(), dragB = make.dragonHappy(), cedA = make.cedar(), cedB = make.cedarHappy(), forA = make.fort(), forB = make.fortHappy(); let bA = kingA, bB = kingB; kingG.add(kingA, kingB, queenA, queenB, thunA, thunB, lionA, lionB, dragA, dragB, cedA, cedB, forA, forB); /* bA 生氣、bB 開心，依地圖換 */ kingG.scale.setScalar(1.35); S.add(kingG); const kFire = kingFire(), qFire = kingFire(1); kingA.add(kFire); queenA.add(qFire); qFire.position.y = .25;
// 冰盾、凍住的冰塊、寒氣圈、冰柱
const iceMat = (o, c = 0x7ad0ff) => { const m = new T.MeshStandardMaterial({ color: c, transparent: true, opacity: o, roughness: .08, envMapIntensity: 1.6, depthWrite: false, flatShading: true }); m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'float fr=pow(1.-abs(dot(normalize(vViewPosition),normal)),1.6);outgoingLight+=vec3(.35,.8,1.3)*fr;diffuseColor.a=min(1.,diffuseColor.a+fr*.55);\n#include <opaque_fragment>'); }; return m; };
const shield = new T.Mesh(new T.IcosahedronGeometry(2.3, 1), iceMat(.22)), cube = new T.Mesh(new T.IcosahedronGeometry(1.15, 0), iceMat(.5)); shield.renderOrder = cube.renderOrder = 3; shield.visible = cube.visible = false; S.add(shield, cube);
bub.material = iceMat(.06, 0x9ae0ff); bub.renderOrder = 3; bub.visible = false; S.add(bub);
// 掉在地上的裝備（光柱顏色看稀有度）和菁英怪的金光
const beamP = pool(() => { const m = new T.Mesh(new T.CylinderGeometry(.34, .5, 5.5, 12, 1, true).translate(0, 2.75, 0), new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { c: { value: new T.Color } }, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 v;uniform vec3 c;void main(){gl_FragColor=vec4(c,1.)*pow(max(0.,1.-v.y),1.8)*.8;\n#include <colorspace_fragment>\n}' })), s = new T.Sprite(glowMat(0xffffff, .7)); s.position.y = .8; s.scale.setScalar(2.6); m.add(s); S.add(m); return m; });
const dropM = {}, dropP = k => dropM[k] ||= pool(() => { const w = new T.Group, m = make[k](), b = new T.Box3().setFromObject(m).getBoundingSphere(new T.Sphere); m.position.sub(b.center); w.add(m); w.k = .78 / b.radius; S.add(w); return w; });
const eliteP = pool(() => { const s = new T.Sprite(glowMat(0xffb020, .55)); s.scale.setScalar(5.4); S.add(s); return s; });
// 鼓聲的範圍預告：內外兩圈之間都危險
const annG = {}, annP = {}; const annul = (x, z, ri, ro, t, d) => { const k = ri + '|' + ro; annG[k] ||= new T.RingGeometry(ri, ro, 56, 1).rotateX(-Math.PI / 2); annP[k] ||= pool(() => { const m = new T.Mesh(annG[k], new T.MeshBasicMaterial({ color: 0xff2a2a, transparent: true, depthWrite: false, toneMapped: false })); m.renderOrder = 4; S.add(m); return m; }); const m = annP[k].get(); m.position.set(x, .08, z); Z.push({ x, z, ri, r: ro, t, T: t, d, m, ann: annP[k] }); };
const spkP = pool(() => { const m = make.spike(); S.add(m); return m; }), SP = []; const spike = (x, z, r, t = .8) => { if (SP.length > 40) spkP.put(SP.shift().m); const m = spkP.get(); m.position.set(x, 0, z); m.rotation.y = Math.random() * 6; m.scale.setScalar(.01); SP.push({ m, a: 0, t, r }); fx.burst(x, z, r * 1.5, .4, 0x40b0ff); fx.sparks(x, .5, z, 8, 0xa0e0ff, 7, 9); sfx('ice'); };
const chP = pool(() => { const g = new T.Group, m = (o, c) => new T.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, toneMapped: false }); g.add(new T.Mesh(discG, m(.4, 0x3a90ff)), new T.Mesh(ringG, m(.95, 0xd8f4ff))); for (let i = 0; i < 3; i++) { const b = new T.Mesh(barG, m(.65, 0xe8f8ff)); b.position.y = .01; b.rotation.y = i * Math.PI / 3; const q = new T.Mesh(barG, b.material); q.rotation.y = b.rotation.y + Math.PI; q.position.y = .01; b.scale.set(.05, 1, .8); q.scale.set(.05, 1, .8); g.add(b, q); } g.children.forEach(c => c.renderOrder = 4); g.position.y = .08; S.add(g); return g; });
const kGlow = glow(kingG, 0, 0, -.6, 7, 0xff6a20, .5);
const EP = Object.fromEntries(['cloud', 'bad', 'cracker', 'snow', 'frost', 'drum', 'spark', 'marble', 'steam', 'crab', 'puff', 'glider', 'shroom', 'helm', 'bee'].map(k => [k, pool(() => { const m = make[k](); S.add(m); return m; })]));
const ED = { cloud: { hp: 26, r: .75, sp: 2.6, d: 12, s: .72, y: 1.25, xp: 1 }, bad: { hp: 30, r: .65, sp: 2, d: 11, s: .72, y: 1.35, xp: 2 }, cracker: { hp: 17, r: .55, sp: 3.7, d: 18, s: .66, y: .85, xp: 1 }, snow: { hp: 32, r: .62, sp: 2.3, d: 14, s: .74, y: .66, xp: 2 }, frost: { hp: 30, r: .65, sp: 1.9, d: 5, s: .72, y: 1.35, xp: 2 }, drum: { hp: 44, r: .75, sp: 2.2, d: 14, s: .7, y: .8, xp: 2 }, spark: { hp: 24, r: .55, sp: 2.4, d: 9, s: .72, y: 1.2, xp: 2 }, marble: { hp: 34, r: .62, sp: 2.4, d: 14, s: .74, y: .66, xp: 2 }, steam: { hp: 46, r: .7, sp: 1.8, d: 13, s: .68, y: .84, xp: 2 }, crab: { hp: 38, r: .7, sp: 2.4, d: 10, s: .78, y: .52, xp: 2 }, puff: { hp: 30, r: .62, sp: 1.9, d: 8, s: .7, y: 1.05, xp: 2 }, glider: { hp: 28, r: .6, sp: 2.7, d: 9, s: .76, y: .72, xp: 2 }, shroom: { hp: 40, r: .7, sp: 1.5, d: 8, s: .76, y: .78, xp: 3 }, helm: { hp: 38, r: .68, sp: 2.1, d: 9, s: .78, y: .74, xp: 2 }, bee: { hp: 26, r: .6, sp: 2.1, d: 5, s: .76, y: 1.35, xp: 2 } };

let G, E = [], B = [], K = [], Z = [], O = [], X = [], W = [], H = [], F = [], DR = [], R = [], FL = [], mode = 'menu', shake = 0, stop = 0, slow = 1;
const inp = { x: 0, z: 0, on: false };
for (const o of [hero, kingG]) o.rotation.order = 'YXZ';
const up2 = a => -.38 * Math.max(0, Math.cos(a)); // 面向鏡頭時抬頭，看得到臉
const cam = new T.Vector3, look = new T.Vector3;

/* ---------- 升級與寶物 ---------- */
const UP = {
  multi: ['刃', '風刃＋1', '每次多射一道風刃', 4], dmg: ['力', '強風', '攻擊力 ＋25%', 5], rate: ['快', '疾風', '攻擊速度 ＋18%', 5], big: ['大', '巨刃', '風刃變大，多穿過 1 隻', 3],
  torn: ['捲', '大龍捲', '龍捲風更大、更痛，冷卻更短', 4], dash: ['衝', '爆衝', '衝刺結束時炸開一圈風', 3], lan: ['燈', '護身天燈', '天燈繞著你轉，碰到就燒', 5], pal: ['伴', '夥伴強化', '夥伴更痛、更常出手，招式更大', 4],
  bolt: ['雷', '連鎖雷', '每 5 次攻擊劈下一道雷，會連到旁邊', 4], heal: ['福', '福氣護體', '最大生命 ＋20，補血 30', 4], move: ['跑', '順風', '走得更快，撿東西範圍變大', 3],
  split: ['裂', '分裂刃', '風刃打中後，往兩旁分出小風刃', 4], pop: ['炮', '鞭炮串', '每隔幾秒丟出鞭炮，炸傷一群敵人', 4], trail: ['痕', '風之足跡', '走過的地方留下風痕，敵人踩到會受傷', 4],
  cold: ['寒', '寒氣圈', '靠近你的敵人會變慢，也會受點傷', 3], still: ['定', '定心', '站著不動一下，下一刀變得特別大', 3], ward: ['盾', '福氣護盾', '每隔一段時間，幫你擋一次傷害', 3]
};
// 合體技：兩種能力都到 FN 級就合體，一局最多一個。傷害都用加的，對王只算 FB
let FN = 2; const FB = .75, FUSE = {
  storm: ['torn', 'bolt', '雷暴龍捲', '龍捲風會一路劈雷'], fire: ['lan', 'pop', '煙火天燈', '天燈碰到敵人會炸開'],
  whirl: ['dash', 'trail', '旋風步', '衝刺會留下一排小旋風'], moon: ['big', 'split', '滿月斬', '每 5 次攻擊打出一整圈']
};
const banned = k => !!G.md.ban?.includes(k);
const fuseOf = k => Object.keys(FUSE).find(f => (FUSE[f][0] === k || FUSE[f][1] === k) && !banned(FUSE[f][0]) && !banned(FUSE[f][1]));
// 選了這張之後還差幾級合體。兩邊都還沒有就不提示
const fuseLeft = k => { const f = fuseOf(k); if (!f || G.fus) return null; const [a, b] = FUSE[f], o = k === a ? b : a; if (!u(k) && !u(o)) return null; return [f, Math.max(0, FN - u(k) - 1) + Math.max(0, FN - u(o)), o]; };
const RARE = { scarf: ['巾', '紅圍巾', '衝刺可以連用兩次'], bell: ['鈴', '金鈴鐺', '每次升級、每 8 秒震開身邊的敵人'], purse: ['袋', '福氣荷包', '倒下時復活一次，補一半生命'], ice: ['冰', '冰晶', '普通攻擊會讓敵人變慢'], drum: ['鼓', '雷公鼓', '對王的傷害 ＋30%'], tea: ['茶', '熱奶茶', '打倒敵人有機會補血'] };
// 每個主角自己的升級卡文字：[名稱, 說明]
const UPH = {
  tan: { multi: ['火苗＋1', '揮拳時多噴一道火苗，打得比較遠'], dmg: ['旺火', ''], rate: ['快拳', ''], big: ['大火扇', '火焰變寬、變遠'], split: ['火花四濺', '燒到敵人後，往旁邊噴出火花'], torn: ['大重砸', '重砸範圍更大、更痛，火燒更久'], still: ['', '站著不動一下，下一拳變得特別大'] },
  yu: { multi: ['水珠＋1', '每次多丟一顆水珠'], dmg: ['水壓', ''], rate: ['急雨', ''], big: ['大水珠', '水珠變大，多彈 1 次'], split: ['濺水', '水珠打中後，往旁邊濺出小水花'], torn: ['大雨傘', '雨下得更大、更痛、更久'], still: ['', '站著不動一下，下一顆水珠變得特別大'] },
  dong: { multi: ['回音＋1', '每次敲鼓後，多一圈回音（傷害約四成）'], dmg: ['重槌', ''], rate: ['快板', ''], big: ['大鼓面', '震波範圍變大'], split: ['震碎', '震到敵人後，往旁邊彈出碎片'], torn: ['大三連鼓', '三連鼓範圍更大、更痛'], still: ['', '站著不動一下，下一拍變得特別重'] },
  yan: { multi: ['飛羽＋1', '每次砍下去，多射出一支羽毛'], dmg: ['利刃', ''], rate: ['快刀', ''], big: ['長刀', '刀變長，一次砍到更多敵人'], split: ['落羽', '砍到敵人後，往旁邊彈出羽毛'], torn: ['大穿梭', '多穿梭一次，也更痛'], still: ['', '站著不動一下，下一刀變得特別大'] },
  mo: { multi: ['墨點＋1', '每次揮筆，旁邊多甩出一灘墨'], dmg: ['濃墨', ''], rate: ['快筆', ''], big: ['大筆鋒', '揮得更遠，墨跡也變大'], split: ['濺墨', '打到敵人後，往旁邊濺出墨花'], torn: ['大字印', '字更大、更痛，墨留得更久'], still: ['', '站著不動一下，下一筆變得特別大'] },
  ou: { multi: ['連打＋1', '戲偶打完一隻，馬上跳去打下一隻'], dmg: ['新戲碼', ''], rate: ['快板戲', ''], big: ['大動作', '戲偶每一下打到的範圍變大'], split: ['彩帶', '打到敵人後，往旁邊飛出彩帶'], torn: ['大戲登台', '戲台範圍更大、更痛，多踩幾下'], still: ['', '站著不動一下，戲偶下一擊變得特別重'] }
};
const rareT = k => k === 'scarf' && G.he === 'yan' ? [RARE[k][0], RARE[k][1], '衝刺可以連用三次'] : RARE[k];
const upT = k => { const q = UPH[G.he]?.[k], o = UP[k]; return q ? [o[0], q[0] || o[1], q[1] || o[2], o[3]] : o; };
const fuT = f => f === 'storm' && G.he !== 'feng' ? [...FUSE[f].slice(0, 2), '雷暴' + HERO[G.he].sk, HERO[G.he].sk + '的範圍裡會一直劈雷'] : FUSE[f];
const u = k => G.up[k] || 0;
const showPick = (rare, skip = []) => {
  if (mode !== 'play') return; let L = rare ? Object.keys(RARE).filter(k => !G.rare[k]) : Object.keys(UP).filter(k => u(k) < UP[k][3] && !banned(k)); if (L.length >= 3 + skip.length) L = L.filter(k => !skip.includes(k)); const c = []; while (c.length < 3 && L.length) c.push(L.splice(Math.random() * L.length | 0, 1)[0]);
  if (!c.length) return; mode = 'pick'; msgT = 0; $('msg').style.opacity = 0; G.offer = c; G.offRare = rare; inp.on = false; inp.x = inp.z = 0; joy = null;
  aux.clear();
  renderPick(rare, c);
  G.pickAt = performance.now();
};
// 沿用裝備與技能列的 40 × 40 圖示座標。只在選卡時建立畫面。
const choiceArt = {
  multi: '<path fill="#66eaff" d="M6 8Q38 18 6 32Q25 18 6 8"/><path fill="#efffff" d="M17 3Q54 20 17 37Q40 20 17 3"/>',
  rate: '<path fill="#82f2cf" d="m4 8 14 12L4 32l6-12Z"/><path fill="#e0ffff" d="M14 4 36 20 14 36l10-16Z"/><path stroke="#ffe8a3" stroke-width="2" d="M2 16h3m-4 7h4"/>',
  big: '<path fill="#80cfff" d="M4 2Q62 19 4 38Q36 19 4 2"/><path fill="#ffffec" d="M4 2Q62 19 4 38Q51 19 4 2"/>',
  bolt: '<path fill="#ffac39" d="M18 4 5 24h13l-4 15 22-24H23L31 4Z"/><path fill="#fff7a0" d="M17 2 6 21h15l-6 15 18-20H21L29 2Z"/>',
  split: '<path fill="none" stroke="#81f9ff" stroke-width="4" d="M20 36V23L8 11m12 12 12-12"/><path fill="#fffdd0" d="M3 5h13L3 18ZM37 5H24l13 13Z"/>',
  pop: '<path stroke="#ffd373" stroke-width="2" d="M20 4v28M20 9l-9 7m9-3 9 6"/><g fill="#ff6249" stroke="#ffd474" stroke-width="2"><rect x="6" y="12" width="8" height="15" rx="2" transform="rotate(23 10 18)"/><rect x="25" y="15" width="8" height="15" rx="2" transform="rotate(-20 29 20)"/><rect x="15" y="22" width="9" height="15" rx="2"/></g><path fill="#ffefa0" d="m20 0 2 4 5 1-5 2-2 5-2-5-5-2 5-1z"/>',
  trail: '<path fill="none" stroke="#8dffe2" stroke-width="3" d="M4 31Q5 22 19 23T31 9M8 37Q12 30 24 30T37 16"/><path fill="#fff9bd" d="m17 2 2 6 6 2-6 2-2 6-2-6-6-2 6-2Z"/>',
  cold: '<g fill="none" stroke="#a4faff" stroke-width="2.6">'+[0,60,120].map(a=>`<path transform="rotate(${a} 20 20)" d="M20 3v34M15 6l5 5 5-5M15 34l5-5 5 5"/>`).join('')+'</g><circle cx="20" cy="20" r="4" fill="white"/>',
  still: '<circle cx="20" cy="20" r="14" fill="none" stroke="#ffe290" stroke-width="2"/><path fill="#fff2a9" d="m20 4 4 12 12 4-12 4-4 12-4-12-12-4 12-4Z"/>',
  ward: '<path fill="#46cad6" stroke="#fff0a3" stroke-width="2.5" d="M5 9 20 3l15 6q0 20-15 28Q5 29 5 9Z"/><path fill="#2675b5" d="M20 6v28q12-8 12-23Z"/><path fill="#fff4bd" d="m20 10 3 7 6 2-6 2-3 8-3-8-6-2 6-2Z"/>',
  scarf: '<path fill="#f14150" d="M6 8q14 8 28 0v10l-10 4 12 9-9 1-3 6-9-17-9-3Z"/><path stroke="#ffa378" stroke-width="3" fill="none" d="M8 11q10 6 24 0M21 30l7-4"/><circle fill="#ffe68c" cx="17" cy="19" r="4"/>',
  bell: '<circle cx="20" cy="32" r="5" fill="#ff9630"/><path stroke="#fff0a5" stroke-width="3" fill="none" d="M16 10Q20-2 24 10"/><path fill="#ffbb31" d="M4 31Q11 23 10 16a10 10 0 0 1 20 0q0 9 6 15Z"/><path stroke="#fff4a6" fill="none" stroke-width="3" d="M19 11q-5 2-5 10M6 29h28"/>',
  purse: '<path fill="#ff6755" stroke="#ffc667" stroke-width="2" d="m12 5 8 3 8-3-4 9q22 21-4 22-26-1-4-22Z"/><path stroke="#ffe59c" stroke-width="3" d="M12 14h16"/><path fill="#fff0b7" d="M20 31C5 20 16 17 20 21 24 17 35 20 20 31"/>',
  ice: '<path fill="#50c1ff" stroke="#bdfaff" stroke-width="2" d="M20 2 34 15 20 38 6 15Z"/><path fill="#f1ffff" d="m20 2-6 14 6 22 6-22Z"/><path fill="#94ecff" d="M6 15h28l-14 7Z"/>',
  drum: '<circle cx="20" cy="20" r="17" fill="#ec5942" stroke="#ffe786" stroke-width="2"/><circle cx="20" cy="20" r="12" fill="#76203c"/><path fill="#ffdb72" d="m19 10-6 12h6l-2 9 11-14h-7l4-7Z"/>',
  tea: '<path stroke="#ffe6a6" stroke-width="4" fill="none" d="M28 17q15 1 0 12"/><path fill="#ffeecd" d="M5 14h25q0 21-12 21T5 14"/><ellipse cx="17.5" cy="15" rx="12" ry="4" fill="#c57647" stroke="#fff0c2" stroke-width="2"/><path fill="none" stroke="#fff6de" stroke-width="2" d="M14 9q-4-4 0-7m7 7q-4-4 0-7"/>'
};
// 新主角的圖示：火焰、水滴、鼓
const HART = {
  tan: '<path fill="#ff6a24" d="M20 1Q23 11 31 15 39 24 32 33 27 39 20 39 12 39 8 33 2 24 10 16 12 20 15 20 13 9 20 1Z"/><path fill="#ffd65c" d="M20 16Q22 22 26 25 29 31 25 35 20 38 15 35 11 30 16 25 17 27 19 26 18 21 20 16Z"/>',
  yu: '<path fill="#48c4ff" d="M20 1Q36 20 34 28 31 39 20 39 9 39 6 28 4 20 20 1Z"/><path fill="#e4fbff" d="M14 18Q9 26 13 32 16 26 14 18Z"/>',
  dong: '<path fill="#d8322c" d="M4 13v14q0 10 16 10t16-10V13Z"/><ellipse cx="20" cy="13" rx="16" ry="8" fill="#ffe9c0" stroke="#ffc24a" stroke-width="2"/><path stroke="#ffc24a" stroke-width="3" d="M8 24v8m8-5v8m8-8v8m8-11v8"/><path stroke="#a8622c" stroke-width="3" d="m22 12 12-10M17 12 6 3"/>',
  yan: '<path fill="#3f6af0" d="M34 2Q38 20 24 30L12 35 9 31 15 18Q22 7 34 2Z"/><path fill="#dce8ff" d="M34 2Q28 18 12 33L9 31 15 18Q22 7 34 2Z"/><path stroke="#a8322c" stroke-width="4" stroke-linecap="round" d="m10 32-6 6"/><path stroke="#ffc24a" stroke-width="3" stroke-linecap="round" d="m7 27 8 8"/>',
  mo: '<path stroke="#a8322c" stroke-width="5" stroke-linecap="round" d="M36 4 22 18"/><path fill="#ffc24a" d="m19 15 6 6-4 4-7-6Z"/><path fill="#fff3dc" d="m15 18 7 7Q20 32 12 34 5 35 2 38 4 33 6 28 8 20 15 18Z"/><path fill="#3a2468" d="M7 25Q13 28 15 33 9 35 2 38 4 33 7 25Z"/>',
  ou: '<path fill="#d8302c" d="M9 22h10l4 16H4Z"/><path fill="#ff86b0" d="M24 22h9l4 16H21Z"/><circle cx="13" cy="15" r="8" fill="#ffeada"/><circle cx="28" cy="16" r="7" fill="#ffeada"/><path fill="#28367e" d="M5 13Q6 4 13 4t8 9Z"/><path fill="#2c1c3c" d="M21 15Q21 8 28 8t7 7Q28 10 21 15Z"/><path stroke="#ffc24a" stroke-width="2" d="M5 13h16"/><circle cx="10.5" cy="16.5" r="1.3" fill="#24100a"/><circle cx="15.5" cy="16.5" r="1.3" fill="#24100a"/><circle cx="26" cy="17" r="1.2" fill="#24100a"/><circle cx="30.5" cy="17" r="1.2" fill="#24100a"/>'
};
// 40px 共用圖示。大輪廓代表主角的招式，右下小章代表武器屬性。
const sigils = {
  f:'M0-6Q1-3 4 0Q6 5 0 6Q-7 5-4-3L-2 0Z',
  i:'M0-6V6M-5-3L5 3M-5 3L5-3',
  t:'M2-6L-5 1H0L-2 6L5-2H1Z',
  b:'M-5 0Q-4-5 5-5Q5 6-4 4L1-1Z',
  n:'M-2-5Q-3 3 5 2A5.5 5.5 0 1 1-2-5',
  p:'M-5-4L-2 0L-5 4M1-4L4 0L1 4',
  m:'M0-6L2-2L6 0L2 2L0 6L-2 2L-6 0L-2-2Z',
  k:'M-5-3L-2-1Q0-5 2-1L5-3V3L2 1Q0 5-2 1L-5 3Z',
  s:'M-5 0Q-4-2-2-1T2-1T5-2M-5 4Q-4 2-2 3T2 3T5 2',
  y:'M-4 4L4-4H-2M4-4V2',
  h:'M0-5V-3M0 3V5M-5 0H-3M3 0H5M-4-4L4 4M-4 4L4-4'
};
const hexColor = c => '#' + c.toString(16).padStart(6,'0');
function skillArt(k, e) {
  const [a,b] = (EC[e] || {feng:[0x36dafe,0xb5ffff],tan:[0xff6424,0xffda57],yu:[0xf44462,0xffcf90],dong:[0xf5742e,0xffdf60],yan:[0x3f6af0,0xd4e6ff],mo:[0xd8342c,0xffe6c0],ou:[0x159a94,0xffe08a]}[k]).map(hexColor);
  const shape = {
    feng:'<path d="M2 9Q19-2 38 7L33 15Q23 17 10 23Z M10 25L32 17Q29 26 16 30L10 37L14 29Z"/><path fill="B" d="M3 12Q24 6 34 10Q26 17 3 16ZM9 23Q24 22 34 14Q32 24 9 26Z"/><path fill="#fff" d="M2 9Q19-2 38 7Q23 5 2 12ZM6 19Q25 15 38 9Q31 18 6 21ZM15 29L25 26L11 38Z"/>',
    tan:'<path d="M5 2L17 9L16 2L25 11L31 5L32 20L19 32L8 22Z"/><path fill="B" d="M9 16L21 9L30 18L20 28Z"/><path fill="#fff" d="M10 16L21 9L29 17L20 14L14 20ZM1 22L15 30L3 30L19 36L37 29L25 30L38 21L30 34L19 39L5 34Z"/>',
    yu:'<path d="M1 22Q2 6 18 5L20 1L22 5Q38 6 39 22Q34 18 30 23Q25 18 20 23Q15 18 10 23Q5 18 1 22Z"/><path fill="B" d="M10 21Q11 10 20 5Q15 12 16 19ZM20 5Q31 11 30 22L25 19Z"/><path fill="none" stroke="#fff3cc" stroke-width="3" d="M20 6V33Q20 39 15 35M7 26L5 31M13 25L12 28M33 25L31 30"/>',
    dong:'<path fill="none" stroke="B" stroke-width="2.7" d="M5 12Q-2 22 6 32M35 12Q42 22 34 32"/><rect x="7" y="17" width="26" height="18" rx="7"/><ellipse fill="B" cx="20" cy="17" rx="14" ry="7"/><ellipse fill="#fff3d2" cx="20" cy="16" rx="10" ry="4"/><path stroke="#622141" stroke-width="5" d="M9 3L18 16M31 3L23 15"/><path stroke="#ffe697" stroke-width="3" d="M9 3L18 16M31 3L23 15M12 26L16 32L20 27L24 32L28 26"/>',
    yan:'<path d="M2 35Q4 14 37 3Q30 24 2 35Z"/><path d="M38 35Q36 14 3 3Q10 24 38 35Z"/><path fill="B" d="M2 35Q12 18 37 3Q24 24 2 35ZM38 35Q28 18 3 3Q16 24 38 35Z"/><path fill="#fff" d="M2 35Q16 21 37 3Q20 24 2 35ZM38 35Q24 21 3 3Q20 24 38 35Z"/>',
    mo:'<rect x="3" y="3" width="34" height="34" rx="7"/><rect x="6.5" y="6.5" width="27" height="27" rx="4" fill="none" stroke="B" stroke-width="2"/><path fill="none" stroke="#fff3dc" stroke-width="2.8" d="M13 10l2 3M10 16h7l-7 9M14 21v10M17 22l2 2M21 11h11M23 15h7v5h-7ZM21 23h11v8H21ZM21 27h11M26.500 23v8"/>',
    ou:'<path d="M1 11Q20-3 39 11L36 15H4Z"/><path fill="B" d="M4 15h32v3H4Z"/><path d="M4 18h5q0 12-5 17ZM36 18h-5q0 12 5 17Z"/><path fill="B" d="M2 35h36v3H2Z"/><path fill="#fff3dc" d="M20 18l2.6 5.4 6 .8-4.4 4.1 1.1 5.9-5.3-2.9-5.3 2.9 1.1-5.9-4.4-4.1 6-.8Z"/><path fill="#fff" d="M4 11Q20 0 36 11 20 5 4 11Z"/>'
  }[k].replaceAll('"B"', '"'+b+'"');
  const badge = e ? `<g transform="translate(31 31)"><circle r="8.2" fill="#241435" stroke="${b}" stroke-width="1.6"/><path d="${sigils[e]}" fill="${'ipsyh'.includes(e)?'none':b}" stroke="${b}" stroke-width="${'ipsyh'.includes(e)?2:.7}"/></g>` : '';
  return `<g stroke="none" stroke-linejoin="round" stroke-linecap="round" fill="${a}">${shape}${badge}</g>`;
}
const heroIcon = k => { if (k === 'torn') return skillArt(G.he, el()); const a = HART[G.he]; if (!a || !['multi', 'big', 'split'].includes(k)) return ''; const at = (x, y, z) => `<g transform="translate(${x} ${y}) scale(${z})">${a}</g>`; return k === 'big' ? a : k === 'multi' ? at(0, 12, .62) + at(17, 1, .56) : at(11, 0, .5) + at(0, 21, .44) + at(22, 21, .44); };
function choiceIcon(k) {
  const art = heroIcon(k) || choiceArt[k] || (k === 'lan' ? $('lamps').querySelector('svg').innerHTML :
    k === 'pal' ? $('bdb').querySelector('svg').innerHTML : motifs[{dmg:'fan',heal:'hp'}[k] || k]);
  return `<svg class="art" aria-hidden="true" viewBox="0 0 40 40">${art}</svg>`;
}
function fusionHint(k) {
  const q = fuseLeft(k);
  if (!q) return '';
  const [f, n, other] = q;
  const need = [[k, u(k)+1],[other,u(other)]].filter(([,v])=>v<FN)
    .map(([id,v])=>!v ? `需${upT(id)[1]} Lv.${FN}` : `${upT(id)[1]}再升 ${FN-v} 級`).join('、');
  return n ? `<span class="fu">${fuT(f)[2]} · ${need}</span>`
    : `<span class="fu ok">✦ 選取即合體 · ${fuT(f)[2]}</span>`;
}
const treasureType = {scarf:'衝刺',bell:'震退',purse:'復活',ice:'緩速',drum:'破敵',tea:'回血'};
function renderPick(rare, choices) {
  const screen = $('pick');
  screen.classList.toggle('treasure', !!rare);
  $('pickStage').textContent = !rare ? `等級提升  Lv. ${G.lv}` :
    G.en ? `無盡燈塔 · 第 ${G.dc} 波過關` : `燈塔已點亮  ${G.lit} / 3`;
  $('pt').textContent = rare ? '選一件寶物' : '選一項能力';
  if (rare && !G.en) {
    const track = document.createElement('span');
    track.className = 'litTrack';
    track.setAttribute('aria-hidden','true');
    for (let n = 1; n <= 3; n++) {
      const lamp = $('lamps').querySelector('svg').cloneNode(true);
      lamp.classList.toggle('unlit', n > G.lit);
      track.append(lamp);
    }
    $('pickStage').prepend(track);
  }
  $('cards').style.setProperty('--offers', choices.length);
  $('cards').innerHTML = choices.map((k,i) => {
    const [,name,desc,max] = rare ? rareT(k) : upT(k);
    const rank = rare ? treasureType[k] : u(k) ? `Lv. ${u(k)} → ${u(k)+1}` : '新能力';
    const meter = rare ? '' : `<span class="rankBar" aria-label="選取後 ${u(k)+1} 級，上限 ${max} 級">${Array.from({length:max},(_,j)=>`<i class="${j<u(k)?'owned':j===u(k)?'next':''}"></i>`).join('')}</span>`;
    return `<button type="button" class="card" data-i="${i}" aria-keyshortcuts="${i+1}">
      <kbd aria-hidden="true">${i+1}</kbd><span class="seal">${choiceIcon(k)}</span>
      <span class="choiceText"><span class="choiceName"><b>${name}</b><small>${rank}</small></span>
      ${meter}<span class="effect">${desc}</span>${k==='torn'?cooldownHint():''}</span>${rare?'':fusionHint(k)}</button>`;
  }).join('');
  $('rr').hidden = !!rare || G.rr < 1;
  screen.hidden = false;
  screen.scrollTop = 0;
  screen.focus({preventScroll:true});
}

$('pick').addEventListener('keydown', e => {
  if (e.key !== 'Tab') return;
  const first = $('cards').firstElementChild;
  const last = $('rr').hidden ? $('cards').lastElementChild : $('rr');
  if (e.target === $('pick') || e.target === (e.shiftKey ? first : last)) {
    e.preventDefault();
    (e.shiftKey ? last : first).focus();
  }
});
// 換一批：一局一次，不會再出現剛剛那三張
const reroll = () => { if (mode !== 'pick' || G.offRare || G.rr < 1) return; G.rr--; const old = G.offer; mode = 'play'; showPick(false, old); sfx('orb'); };
$('rr').onclick = () => { if (performance.now() - G.pickAt > 350) reroll(); };
const fuse = f => { G.fus = f; const [, , n, d] = fuT(f); msg(`合體！${n}`, d, 3); G.joy = 2.2; sfx('lamp'); sfx('lv'); fx.pillar(G.x, G.z, 2, 13, 1.3, 0xffb030, 1.2); fx.pillar(G.x, G.z, 1.2, 10, 1, 0x40c0ff, 1.2); fx.burst(G.x, G.z, 6.5, .9, 0xffc040); fx.burst(G.x, G.z, 4, .7, 0x50b0ff); fx.sparks(G.x, 1, G.z, 44, 0xffe080, 12, 10); wob(G.x, 1, G.z, 1); };
const choose = i => { if (mode !== 'pick') return; const k = G.offer[i]; if (!k) return; if (G.offRare) G.rare[k] = 1; else { G.up[k] = u(k) + 1; if (k === 'heal') { G.mhp += 20; heal(30); } if (k === 'ward') G.wd = 0; if (!G.fus) { const f = fuseOf(k); if (f && u(FUSE[f][0]) >= FN && u(FUSE[f][1]) >= FN) fuse(f); } } $('pick').hidden = true; mode = 'play'; if (G.rare.bell) nova(G.x, G.z, 4, 14); G.inv = Math.max(G.inv, .8); hud(); };
$('cards').onclick = e => { const b = e.target.closest('.card'); if (b && performance.now() - G.pickAt > 350) choose(+b.dataset.i); };

/* ---------- 開局 ---------- */
const free = e => { EP[e.k].put(e.m); if (e.gl) { eliteP.put(e.gl); e.gl = 0; } };
const dropOff = d => { beamP.put(d.b); dropP(wk(d.it.k)).put(d.m); };
const clear = () => { fx.clear(); trainOff(); rkOff(); offUps(); FL.forEach(flyOff); FL = []; DR.forEach(dropOff); DR = []; R.forEach(f => fireP.put(f.m)); R = []; bub.visible = false; E.forEach(free); B.forEach(b => shotP.put(b.m)); K.forEach(b => bladeP.put(b.m)); offHero(); Z.forEach(z => { (z.ann || (z.line ? lineP : zoneP)).put(z.m); if (z.fall) (z.fp || lanP).put(z.fall); }); O.forEach(o => orbP.put(o.m)); X.forEach(t => tornP.put(t.m)); rings.forEach(r => ringP.put(r.m)); E = []; B = []; K = []; Z = []; O = []; X = []; W.forEach(w => waveP.put(w.m)); W = []; H.forEach(f => (f.pl || fireP).put(f.m)); H = []; F.forEach(f => chP.put(f.m)); F = []; SP.forEach(p => spkP.put(p.m)); SP.length = 0; shield.visible = cube.visible = false; uFz.value.z = -9; uStorm.value = 0; $('storm').style.opacity = 0; rings.length = nums.length = finishStars.length = 0; };
// 每日挑戰進行中的題目：{ k 哪一天, rule, map, di }，平常是 null
let DAY = null;
let oldMats = null; const swapWorld = i => { if (world.id === i) return; clear(); propsOff(); oldMats?.(); oldMats = world.dispose(); rn.renderLists.dispose(); world = buildWorld(S, i); drawN = 0; warmFor(i); };
const start = (homeScreen = false) => {
  clear(); const md = DAY ? RULES[DAY.rule] : {}, di = DAY ? DAY.di : P.diff, gr = gearSum(), hp0 = Math.round((100 + tv('hp') + gr.hat + pk('cedar')) * HERO[P.hero].hp * (md.hp || 1)); FN = DAY?.rule === 'fuse' ? 1 : 2; dress(); G = { he: P.hero, hot: 0, hotT: 0, hits: 0, day: DAY, md, g: gr, hl: !DAY && di === 4 ? P.hs[P.map] : 1, loot: [], el: 0, icT: 0, map: DAY ? DAY.map : P.map, fz: 0, chill: 0, x: START[0], z: START[1], vx: 0, vz: 0, a: Math.PI, df: DAY ? { ...DIFF[di], name: md.name } : di === 4 ? { ...DIFF[4], name: `煉獄第 ${P.hs[P.map]} 層`, luck: DIFF[4].luck * (1 + .1 * (P.hs[P.map] - 1)) } : DIFF[di], di, en: di === 3, dw: 0, dc: 0, dst: 'rest', dt: 1.6, hp: hp0, mhp: hp0, dMax: dashCd(gr) * (DAY?.rule === 'dash' ? .35 : 1), inv: 1, lv: 1, xp: 0, need: gr.sp.charm9 > 9 ? 4 : 5, up: {}, rare: {}, fus: '', rr: 1, wd: 0, pt: 2, sm: 0, td: 0, t: 0, kills: 0, atk: .3, cut: 0, dashT: 0, dx: 0, dz: 0, dCd: 0, dN: P.hero === 'yan' ? 2 : 1, cb: 0, cbT: 0, tCd: 0, lit: 0, fight: -1, wave: 0, sp: 2, boss: null, late: [], sq: 0, bell: 8, palT: 2, taken: 0, tipK: 0, moved: 0, dashed: 0, torned: 0 };
  world.zones.forEach(z => z.set(false)); world.sky.forEach(s => s.visible = false); kingG.visible = false; G.bd = P.buddy; G.bl = blv(P.buddy) || 1; dressPal(P.buddy); G.pal = { x: G.x - 1.2, z: G.z + .6, y: 0, a: Math.PI, r: 0 }; lans.forEach(m => m.visible = false); heroHud(); propsOn(); fortsOn(); cineOff(); mode = 'play'; light(0, 1); stop = 0; slow = 1; setMood(homeScreen ? 3 : 1); $('bn').textContent = MAPS[G.map].boss;
  for (const i of ['start', 'end', 'pick', 'camp', 'pause', 'boss', 'heros', 'train', 'set', 'bud', 'gear', 'daily', 'rank', 'nick']) $(i).hidden = true; gearOn = false; $('toast').textContent = ''; for (const i of ['hud', 'dash', 'torn']) $(i).hidden = false; cam.set(G.x, 0, G.z); hud(); if (G.day) msg(`每日挑戰：${md.name}`, md.desc, 3.4); else if (G.en) msg('無盡燈塔', '每 5 波來一隻王，看你能撐多久', 2.6); else msg(G.di ? `${G.df.name}：點亮三座燈塔` : '點亮三座燈塔', '跟著黃色箭頭走');
};
/* ---------- 天色：黃昏 0 → 入夜 1 → 夜晚 2 → 深夜 3 → 天亮 4 → 又是黃昏 5（無盡會一直循環） ---------- */
// 每格：[環境光, 強度, 主光, 強度, 天邊, 天頂, 星星, 月亮, 主光方向 x,y,z, 太陽 x,y,亮度]。深夜燈都亮了，所以主光是暖的
const SKY = [
  [[0xd0a8ff, 1.14, 0xffb27c, 2.1, 0xd8786c, 0x47286e, .15, .3, -17, 17, 6, -.5, .07, .9],
   [0x9aa0ff, 1.08, 0xc9c4ff, 1.62, 0x6d4a96, 0x1f1650, .75, .85, -13, 22, 9, -.5, -.05, .3],
   [0xa8a4ff, 1.1, 0xe0ccff, 1.68, 0x563f92, 0x1c1348, 1, 1, -9, 24, 9, 0, 0, 0],
   [0xc4b0ff, 1.18, 0xffd2a4, 1.95, 0x7c4a8c, 0x241650, 1, 1, -11, 24, 9, 0, 0, 0],
   [0xf4dcf0, 1.34, 0xffdcb0, 2.55, 0xffb288, 0x6f8ed8, 0, .12, 13, 19, 9, .3, .1, 1.25]],
  [[0xb0a8ff, 1, 0xffb490, 1.75, 0xb0749c, 0x2c2c70, .2, .4, -17, 17, 6, -.5, .07, .8],
   [0x88a0f4, .9, 0xb8c4ff, 1.35, 0x3c4a90, 0x0e1a48, .8, .9, -13, 22, 9, -.5, -.05, .25],
   [0x86a0f6, .9, 0xc4ccff, 1.4, 0x2a4286, 0x0a1438, 1, 1, -9, 24, 9, 0, 0, 0],
   [0xa4b4ff, .96, 0xffd0a8, 1.6, 0x5a5698, 0x141e4c, 1, 1, -11, 24, 9, 0, 0, 0],
   [0xdce4ff, 1.05, 0xffd8b8, 2, 0xf4b4a4, 0x5c8ad4, 0, .12, 13, 19, 9, .3, .1, 1.1]],
  [[0xc0a0ff, 1.08, 0xffac84, 1.85, 0xa85a92, 0x2e1a60, .2, .2, -17, 17, 6, -.5, .07, .7],
   [0xa090ff, 1, 0xc4b4ff, 1.48, 0x4a3084, 0x120a38, .7, .6, -13, 22, 9, -.5, -.05, .2],
   [0xa494ff, 1, 0xccb8ff, 1.5, 0x382672, 0x0e0830, 1, .8, -9, 24, 9, 0, 0, 0],
   [0xc8a8ff, 1.08, 0xffd09c, 1.8, 0x643880, 0x1a0e44, 1, .8, -11, 24, 9, 0, 0, 0],
   [0xf0d4ff, 1.24, 0xffd8a4, 2.3, 0xf8a49c, 0x6a74cc, 0, .1, 13, 19, 9, .3, .1, 1.2]],
  [[0xe0b0f0, 1.12, 0xffb47c, 2.05, 0xe0765c, 0x5a2a68, .1, .25, -17, 17, 6, -.5, .07, 1],
   [0xb49cf0, 1.04, 0xe0bce8, 1.6, 0x8c4488, 0x2a1450, .6, .8, -13, 22, 9, -.5, -.05, .3],
   [0xb090f0, 1.02, 0xe8c0e0, 1.58, 0x5c3084, 0x1a0c40, .9, 1, -9, 24, 9, 0, 0, 0],
   [0xd0a8f0, 1.1, 0xffcc98, 1.85, 0x8a4078, 0x240e48, .9, 1, -11, 24, 9, 0, 0, 0],
   [0xf8dcec, 1.3, 0xffdcac, 2.45, 0xffb07c, 0x7a88d4, 0, .12, 13, 19, 9, .3, .1, 1.25]],
  [[0xc8b8ff, 1.14, 0xffb880, 2.1, 0xf0906c, 0x3a4a8c, .1, .25, -17, 17, 6, -.5, .07, 1.1],
   [0x90acf4, 1.04, 0xc0ccff, 1.6, 0x4c6cac, 0x122454, .7, .85, -13, 22, 9, -.5, -.05, .3],
   [0x8cb0f4, 1.04, 0xccd8ff, 1.62, 0x2c5c98, 0x0c1c48, 1, 1, -9, 24, 9, 0, 0, 0],
   [0xacc0ff, 1.12, 0xffd4a4, 1.9, 0x5a6ca8, 0x142650, 1, 1, -11, 24, 9, 0, 0, 0],
   [0xe8ecff, 1.32, 0xffe0b4, 2.5, 0xffc49c, 0x58a0dc, 0, .12, 13, 19, 9, .3, .1, 1.25]],
  [[0xd8c8f0, 1.14, 0xffbc84, 2.1, 0xe89a80, 0x3c4e78, .1, .25, -17, 17, 6, -.5, .07, 1],
   [0x98b4e8, 1.02, 0xc4d8f4, 1.55, 0x4e7090, 0x142a48, .7, .85, -13, 22, 9, -.5, -.05, .3],
   [0x90b8e0, 1.02, 0xcce4f0, 1.58, 0x34606e, 0x0c2238, 1, 1, -9, 24, 9, 0, 0, 0],
   [0xb0c8f0, 1.1, 0xffd8a4, 1.88, 0x5c7c84, 0x162c44, 1, 1, -11, 24, 9, 0, 0, 0],
   [0xf0f0f4, 1.34, 0xffe2ac, 2.6, 0xffcc98, 0x68a8c8, 0, .12, 13, 19, 9, .3, .1, 1.5]],
  [[0xf0b8d8, 1.14, 0xffac70, 2.15, 0xe86a4c, 0x5a2450, .1, .25, -17, 17, 6, -.5, .07, 1],
   [0xc4a0e4, 1.04, 0xf0bcd0, 1.65, 0x983c60, 0x2c1040, .6, .8, -13, 22, 9, -.5, -.05, .35],
   [0xc09ae8, 1.04, 0xf4c4c8, 1.66, 0x742c5c, 0x1e0a36, .9, 1, -9, 24, 9, 0, 0, 0],
   [0xe0b0e4, 1.12, 0xffc88c, 1.95, 0xa84458, 0x2c0e3c, .9, 1, -11, 24, 9, 0, 0, 0],
   [0xfce0e4, 1.32, 0xffd8a0, 2.5, 0xffa468, 0x8a84cc, 0, .12, 13, 19, 9, .3, .1, 1.35]]
], ISC = [0, 2, 4, 5]; // 哪幾格是顏色
let tod = 0, todT = 0; const sunD = new T.Vector3(-11, 24, 9), CO2 = new T.Color, mixC = (o, a, b, k) => o.set(a).lerp(CO2.set(b), k);
const setSky = () => { const L = SKY[world.id] || SKY[0], q = ((tod % 5) + 5) % 5, i = q | 0, a = L[i], b = L[(i + 1) % 5], k = q - i, n = j => a[j] + (b[j] - a[j]) * k, U = world.dome.material.uniforms;
  mixC(hemi.color, a[0], b[0], k); hemi.intensity = n(1); mixC(sun.color, a[2], b[2], k); sun.intensity = n(3); mixC(S.background, a[4], b[4], k); if (G?.di === 4 && !G.plaza && mode !== 'menu') { S.background.lerp(CO2.set(0xb8202c), .34); hemi.color.lerp(CO2.set(0xff7a6a), .45); sun.color.lerp(CO2.set(0xff7a48), .4); } S.fog.color.copy(S.background); U.h.value.copy(S.background); mixC(U.u.value, a[5], b[5], k); if (G?.di === 4 && !G.plaza && mode !== 'menu') U.u.value.lerp(CO2.set(0x4a0818), .5); U.sm.value.set(n(6), n(7)); sunD.set(n(8), n(9), n(10)); U.so.value.set(n(11), n(12), -1, n(13)); };
// v 是目標天色；now=1 直接換，不然會在幾秒內慢慢變過去
const light = (v, now) => { todT = v; if (now) { tod = v; setSky(); } };
const stepSky = dt => { const d = todT - tod; if (!d || dt <= 0) return; tod = Math.abs(d) < .004 ? todT : tod + Math.sign(d) * Math.min(Math.abs(d), clamp(Math.abs(d) * .55, .12, .9) * dt); setSky(); };
/* ---------- 運鏡：王落地時定格繞一圈，打贏時拉近再升起 ---------- */
const ease = k => k * k * (3 - 2 * k);
const LINES = ['滿街的燈，都不准亮！', '這裡的春天，由我凍住！', '聽見鼓聲了嗎？雷來了！', '咚咚鏘！彩球都是我的！'], cine = { t: 0, T: 0, k: 0, a: 0, d: 12, on: 0 };
// 找一個鏡頭看得到王、又不會被房子或樹擋住的角度，優先從正面
const gapTo = (b, a, d, x, z) => { const X = Math.sin(a), Z = Math.cos(a), u = clamp((x - b.x) * X + (z - b.z) * Z, 0, d + 1); return u < 1 ? 9 : Math.hypot(b.x + X * u - x, b.z + Z * u - z); };
const cineAng = (b, d) => { let best = 0, top = -99; for (const a of [0, .3, -.3, .6, -.6, .9, -.9, 1.3, -1.3, 1.8, -1.8, 2.4, -2.4]) { let g = 1.6; for (const q of solids) if (!BK.some(o => o.s === q)) g = Math.min(g, gapTo(b, a, d, q[0], q[1]) - q[2]); g = Math.min(g, gapTo(b, a, d, G.x, G.z) - .8) - Math.max(0, Math.hypot(b.x + Math.sin(a) * d, b.z + Math.cos(a) * d) - RAD - 1) * .5 - Math.abs(a) * .25; if (g > top) { top = g; best = a; } } return best; };
const cineGo = b => { if (calm) return; b.fl = 0; cine.T = cine.t = G.en ? 1.7 : 2.5; cine.d = VW / VH < .8 ? 15 : 10.5; cine.a = cineAng(b, cine.d); const k = b.bk; if (b.li) sfx('gong'); $('cineN').textContent = MAPS[k].boss; $('cineL').textContent = LINES[k]; msgT = 0; $('msg').style.opacity = 0; };
const cineOff = () => { cine.t = 0; };
// 運鏡中點畫面是跳過，不會放招
const cineSkip = () => { if (cine.t <= 0) return false; cine.t = Math.min(cine.t, .45); return true; };
const dashCd = g => 2 * (1 + tv('dash') / 100 - ((g.sp.cape1 || 0) + pk('lion')) / 100 - (g.st.star > 1 ? .08 : 0));
const st = (k, n = 4) => (G.g.st[k] || 0) >= n; // 套裝湊到 n 件
const gs = k => G.g.sp[k] || 0; // 身上裝備的特殊能力，沒穿就是 0
/* ---------- 0.16 新能力與合體技 ---------- */
// 風痕（TR）、丟出去的鞭炮（PO）、小旋風（WH）
let TR = [], PO = [], WH = [];
const trP = pool(() => { const m = new T.Mesh(bladeGeo, new T.MeshBasicMaterial({ map: trTex(), color: 0x58e8c8, transparent: true, opacity: .8, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false })); m.renderOrder = 1; S.add(m); return m; });
const trTex = (() => { let t; return () => t ||= (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.lineCap = 'round'; for (const a0 of [0, 2.1, 4.2]) for (let i = 0; i < 16; i++) { const p = i / 16, a = a0 + p * 3.2, r = 4 + p * 25; g.strokeStyle = `rgba(255,255,255,${Math.sin(p * Math.PI) * .9})`; g.lineWidth = 1.5 + 4 * Math.sin(p * Math.PI); g.beginPath(); g.arc(32, 32, r, a, a + .3); g.stroke(); } return new T.CanvasTexture(c); })(); })();
const poP = pool(() => { const g = new T.Group, red = new T.MeshStandardMaterial({ color: 0xe0282c, roughness: .5 }), gold = new T.MeshBasicMaterial({ color: 0xffc850, toneMapped: false }), c = new T.CylinderGeometry(.13, .13, .36, 8), k = new T.CylinderGeometry(.14, .14, .07, 8); for (let i = 0; i < 6; i++) { const q = i % 2 ? 1 : -1, y = (i >> 1) * .3 - .3, m = new T.Mesh(c, red), n = new T.Mesh(k, gold); m.position.set(q * .17, y, 0); m.rotation.z = q * 1; n.position.set(q * .3, y - .08, 0); n.rotation.z = q * 1; g.add(m, n); } const s = new T.Sprite(glowMat(0xffc040, .8)); s.position.y = .7; s.scale.setScalar(1.1); g.add(s); S.add(g); return g; });
const whP = pool(() => { const m = tornM(.55); S.add(m); return m; });
const coldM = new T.Mesh(ringG, ADD(0x60d8ff, .4)); coldM.renderOrder = 1; coldM.visible = false; S.add(coldM);
const wardM = new T.Mesh(new T.IcosahedronGeometry(1.32, 2), new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, vertexShader: 'varying float f;void main(){vec4 m=modelViewMatrix*vec4(position,1.);f=1.-abs(dot(normalize(normalMatrix*normal),normalize(-m.xyz)));gl_Position=projectionMatrix*m;}', fragmentShader: 'varying float f;void main(){gl_FragColor=vec4(vec3(1.,.72,.25)*pow(f,2.4)*.95,1.);}' })); wardM.renderOrder = 3; wardM.visible = false; S.add(wardM);
const offUps = () => { TR.forEach(o => trP.put(o.m)); PO.forEach(o => poP.put(o.m)); WH.forEach(o => whP.put(o.m)); TR = []; PO = []; WH = []; coldM.visible = wardM.visible = false; };
const wardMax = () => 26 - 5 * u('ward'), coldR = () => 2.6 + .35 * u('cold');
// 範圍傷害：不會傷到自己，對王只算一部分
const blast = (x, z, r, d, c = 0xffa030, kb = 5) => { fx.burst(x, z, r * 1.2, .42, c); for (const e of [...E]) { const q = Math.hypot(e.x - x, e.z - z); if (e.born <= 0 && q < r + e.r) hurt(e, d, (e.x - x) / (q || 1) * kb, (e.z - z) / (q || 1) * kb); } const b = bossAt(); if (b && Math.hypot(b.x - x, b.z - z) < r + 2) hurtBoss(d * FB); };
const splitAt = (b, e) => { if (b.mini || b.sp || !u('split') || K.length > 26) return; b.sp = 1; for (const q of [-1, 1]) { const m = bladeP.get(), a = b.a + q * .95; m.material.uniforms.c.value.set(0x30e0b8).multiplyScalar(1.25); const on = e === G.boss ? b : e; K.push({ mini: 1, v: 1, x: on.x, z: on.z, a, s: 13, l: .34, r: .48, p: 1, d: pow() * (.34 + .16 * u('split')), m, h: new Set(e === G.boss ? [] : [e]) }); } };
const fullMoon = () => { for (let i = 0; i < 9; i++) { const m = bladeP.get(), a = i / 9 * TAU; m.material.uniforms.c.value.set(0xffd050).multiplyScalar(1.3); K.push({ vis: 1, v: 1, x: G.x + Math.sin(a) * 1.1, z: G.z + Math.cos(a) * 1.1, a, s: 8, l: .34, r: 1.05, p: 9, d: 0, m, h: new Set }); } blast(G.x, G.z, 3.8, pow() * 2, 0xffc040, 8); fx.flash(G.x, 1, G.z, 8, .25, 0xffe090, .8); fx.sparks(G.x, 1, G.z, 20, 0xffe8a0, 14, 3); sfx('torn'); };
const stepUps = dt => {
  // 鞭炮串：丟到最近的一群，落地啪啪炸兩下
  if (u('pop') && (G.pt -= dt) <= 0) { const t = near(G.x, G.z, 7.5); if (t) { G.pt = 4.2 - .4 * u('pop'); PO.push({ x0: G.x, z0: G.z, x: t.x, z: t.z, t: 0, n: 0, m: poP.get() }); sfx('dash'); } else G.pt = .3; }
  for (const p of PO) { p.t += dt; if (p.t > .5 + p.n * .16) { const o = p.n ? .7 : 0, x = p.x + rnd(-o, o), z = p.z + rnd(-o, o); p.n++; blast(x, z, p.pw ? 2.1 : 1.9 + .1 * u('pop'), pow() * (p.pw ? p.pw : .62 + .24 * u('pop')), 0xffb040); fx.sparks(x, .7, z, 12, 0xffd860, 10, 7); fx.flash(x, .8, z, 3.4, .16, 0xffc050, .8); sfx('boom'); if (mode !== 'play') return; } }
  // 風之足跡
  if (u('trail')) { if (G.tx == null) { G.tx = G.x; G.tz = G.z; } if (Math.hypot(G.x - G.tx, G.z - G.tz) > 1.25) { G.tx = G.x; G.tz = G.z; if (TR.length < 14) TR.push({ x: G.x, z: G.z, t: 1.7 + .2 * u('trail'), T: 1.7 + .2 * u('trail'), tk: 0, m: trP.get() }); } }
  for (const f of TR) { f.t -= dt; f.tk -= dt; if (f.tk > 0) continue; f.tk = .2; const d = pow() * (.4 + .18 * u('trail')); for (const e of [...E]) if (e.born <= 0 && !(e.wt > G.t) && Math.hypot(e.x - f.x, e.z - f.z) < e.r + .85) { e.wt = G.t + .45; hurt(e, d); } const b = bossAt(); if (b && !(b.wt > G.t) && Math.hypot(b.x - f.x, b.z - f.z) < 2.7) { b.wt = G.t + .45; hurtBoss(d * FB); if (mode !== 'play') return; } }
  // 寒氣圈
  if (u('cold')) { G.ct = (G.ct || 0) - dt; const hit = G.ct <= 0, R = coldR(); if (hit) G.ct = .5; for (const e of [...E]) if (e.born <= 0 && Math.hypot(e.x - G.x, e.z - G.z) < R + e.r) { e.slow = Math.max(e.slow, .6); if (hit) hurt(e, pow() * .2 * u('cold')); } }
  // 定心：停著不動 0.7 秒就準備好
  if (u('still')) { const go = Math.hypot(G.vx, G.vz) > .9 || G.dashT > 0, was = G.sm; G.sm = go ? 0 : G.sm + dt; if (was < .7 && G.sm >= .7) { fx.burst(G.x, G.z, 2, .4, 0xffe080); sfx('orb'); } }
  if (u('ward') && G.wd > 0 && (G.wd -= dt) <= 0) { fx.burst(G.x, G.z, 2.6, .5, 0xffc040); sfx('orb'); }
  // 煙火天燈
  if (G.fus === 'fire') { const n = u('lan'); for (let i = 0; i < n; i++) { const a = G.t * 2.6 + i / n * TAU, x = G.x + Math.cos(a) * 2.3, z = G.z + Math.sin(a) * 2.3; if ((G.fc ||= [])[i] > G.t) continue; const e = near(x, z, .7); if (e) { G.fc[i] = G.t + 1.2; blast(x, z, 1.9, pow() * 1.3, [0xff6a90, 0xffc040, 0x60c8ff][i % 3], 7); fx.sparks(x, 1.2, z, 16, [0xff80a8, 0xffe070, 0x90e0ff][i % 3], 9, 9); fx.flash(x, 1.2, z, 3.6, .2, 0xffd080, .8); sfx('boom'); if (mode !== 'play') return; } } }
  // 旋風步
  if (G.fus === 'whirl' && G.dashT > 0 && !(G.wt > G.t)) { G.wt = G.t + .07; WH.push({ x: G.x, z: G.z, t: 2, tk: .1, m: whP.get(), h: Math.random() * 6 }); }
  for (const w of WH) { w.t -= dt; w.tk -= dt; const hit = w.tk <= 0; if (hit) w.tk = .3; for (const e of [...E]) { if (e.born > 0) continue; const dx = w.x - e.x, dz = w.z - e.z, q = Math.hypot(dx, dz) || 1; if (q < 2.1) { e.x += dx / q * 1.6 * dt; e.z += dz / q * 1.6 * dt; } if (hit && q < 1.2 + e.r) hurt(e, pow()); } const b = bossAt(); if (hit && b && !(b.hw > G.t) && Math.hypot(b.x - w.x, b.z - w.z) < 3.1) { b.hw = G.t + .25; hurtBoss(pow() * FB); if (mode !== 'play') return; } }
};
const drawUps = dt => {
  for (const f of TR) { f.m.position.set(f.x, .1, f.z); f.m.rotation.y = -gt * 4 + f.x; f.m.scale.setScalar(1.05 + .1 * Math.sin(gt * 5 + f.z)); f.m.material.opacity = .75 * Math.min(1, f.t * 2, (f.T - f.t) * 7); }
  for (const p of PO) { const q = clamp(p.t / .5, 0, 1); p.m.position.set(p.x0 + (p.x - p.x0) * q, .6 + Math.sin(q * Math.PI) * 2.4, p.z0 + (p.z - p.z0) * q); p.m.rotation.set(0, 0, p.t * 9); p.m.visible = p.n < 2; }
  for (const w of WH) { const k = Math.min(1, w.t * 4, (2 - w.t) * 9) * .62; w.m.position.set(w.x, 0, w.z); w.m.scale.set(k, k * .85, k); w.m.rotation.y = -gt * 15 + w.h; }
  const on = mode === 'play' && !G.plaza; coldM.visible = on && u('cold') > 0; if (coldM.visible) { coldM.position.set(G.x, .09, G.z); coldM.scale.setScalar(coldR()); coldM.material.opacity = .2 + .08 * Math.sin(gt * 3); if (dt > 0 && Math.random() < dt * 9) { const a = Math.random() * TAU, q = coldR() * .9; fx.sparks(G.x + Math.sin(a) * q, .2, G.z + Math.cos(a) * q, 1, 0xb0ecff, .4, 4); } }
  wardM.visible = on && u('ward') > 0 && G.wd <= 0; if (wardM.visible) { wardM.position.set(G.x, 1.1, G.z); wardM.scale.setScalar(1 + .03 * Math.sin(gt * 4)); }
};
/* ---------- 掉寶 ---------- */
// 一場約 3 件：兩隻菁英怪各一件、王一件，都是精良以上。小怪很少掉
const dropLuck = () => .5 * (G.di === 4 ? 3.2 + .7 * (G.hl - 1) : Math.min(2, G.di)) + .35 * G.map;
const drop = (x, z, min = 0) => { const it = roll(G.map, dropLuck() + (min ? .3 : 0), min, false, P.dex, G.di), m = dropP(wk(it.k)).get(), b = beamP.get(), r = Math.hypot(x, z); if (r > RAD - 1) { x *= (RAD - 1) / r; z *= (RAD - 1) / r; } b.material.uniforms.c.value.set(RAR[it.r][2]); b.children[0].material.color.set(RAR[it.r][2]); b.position.set(x, 0, z); DR.push({ x, z, it, m, b, t: 0 }); fx.burst(x, z, 2.4, .6, RAR[it.r][2]); fx.sparks(x, .6, z, 14, RAR[it.r][2], 5, 11); sfx('lamp'); };
const loot = it => { const r = loot0(it); if (r && slot(it.k) === 'fan') heroHud(); return r; }, loot0 = it => { const { i, on, first } = addItem(it); G.loot.push(i); if (first) (G.fst ||= new Set).add(i.id); if (on) { const h0 = G.g.hat; G.g = gearSum(); { const q = Math.round((G.g.hat - h0) * HERO[G.he].hp); G.mhp += q; G.hp += q; } G.dMax = dashCd(G.g) * (G.day?.rule === 'dash' ? .35 : 1); dress(); G.joy = 1.2; } return on; };
const pickUp = d => { const c = RAR[d.it.r], first = !P.gid, on = loot(d.it); fx.burst(G.x, G.z, 2.6, .5, c[2]); fx.sparks(G.x, 1, G.z, 20, c[2], 6, 10); sfx('lv'); toast(`<b style="color:${c[1]}">${c[0]}・${gname(d.it.k)}</b>${on ? '　穿上了！' : ''}`); if (first) msg('撿到裝備了！', '首頁的「裝備」可以換穿、強化', 2.6); };
const toast = s => { const e = document.createElement('div'); e.innerHTML = s; $('toast').append(e); while ($('toast').children.length > 3) $('toast').firstChild.remove(); setTimeout(() => e.remove(), 2600); };
const later = (t, f) => G.late.push({ t, f });
let msgT = 0; const msg = (a, b = '', t = 2.2) => { $('msg').innerHTML = a + (b ? `<small>${b}</small>` : ''); $('msg').style.opacity = 1; msgT = t; };

/* ---------- 戰鬥 ---------- */
const wob = (x, y, z, s) => { const [a, b] = toScr(x, y, z); post.ripple(a / VW, 1 - b / VH, s); };
const heal = n => { n *= 1 + (gs('hat1') + pk('dragon')) / 100 + (st('market', 2) ? .15 : 0); const h = Math.min(n, G.mhp - G.hp); G.hp += h; if (h > 1) num(G.x, 2.6, G.z, '+' + Math.round(h), '#8dff9a', 1); };
const hell = i => G.di === 4 ? HELL[G.map][i] * (1 + HLUP[i] * (G.hl - 1)) : 1;
// 怪走路時前面有燈柱、燈塔擋著就從旁邊繞；旁邊是窄縫就換另一邊
const steer = (e, ax, az, d) => {
  let hit = null, near = Math.min(d, 2.6 + e.r); for (const q of solids) { const X = q[0] - e.x, Z = q[1] - e.z, f = X * ax + Z * az, R = q[2] + e.r + .12; if (f > -.1 && f - q[2] < near && Math.abs(X * az - Z * ax) < R) { near = f - q[2]; hit = q; } }
  if (!hit) { if ((e.avT || 0) < G.t) e.av = 0; return [ax, az]; }
  // 還是繞不出去（0.7 秒幾乎沒前進）就改走另一邊
  if (!(e.ckT > G.t - 1.2)) { e.ckT = G.t; e.ckx = e.x; e.ckz = e.z; } else if (G.t - e.ckT > .7) { if (Math.hypot(e.x - e.ckx, e.z - e.ckz) < .7 && e.av) { e.av = -e.av; e.avF = G.t + 1.1; } e.ckT = G.t; e.ckx = e.x; e.ckz = e.z; }
  const X = hit[0] - e.x, Z = hit[1] - e.z, R = hit[2] + e.r + .35, free = s => { const x = hit[0] + az * s * R, z = hit[1] - ax * s * R; return Math.hypot(x, z) < RAD - e.r && !solids.some(q => q !== hit && Math.hypot(q[0] - x, q[1] - z) < q[2] + e.r); };
  if (!e.av || e.avQ !== hit && !(e.avF > G.t) && !free(e.av)) { e.av = X * az - Z * ax > 0 ? -1 : 1; if (!free(e.av)) e.av = -e.av; } e.avQ = hit; e.avT = G.t + .5;
  const L = Math.hypot(X, Z) || 1; if (L < R + .25) { const tx = Z / L * e.av, tz = -X / L * e.av, k = Math.max(0, R - L) * .8; return [tx - X / L * k, tz - Z / L * k]; }
  const x = X + az * e.av * R, z = Z - ax * e.av * R, l = Math.hypot(x, z) || 1; return [x / l, z / l];
};
const spawn = (k, x, z, tag, el) => { const d = ED[k], n = G.lit, hp = d.hp * (G.en ? deepHp() : 1 + n * .95 + G.t / 300) * (G.df.hp + MAPS[G.map].hp - 1) * (G.md.ehp || 1) * hell(0); const r = Math.hypot(x, z); if (r > RAD - 1) { x *= (RAD - 1) / r; z *= (RAD - 1) / r; } const e = { k, x, z, r: d.r, hp, mhp: hp, m: EP[k].get(), kx: 0, kz: 0, t: rnd(.6, 1.6), st: 0, fl: 0, born: .45, tag, a: 0, ph: Math.random() * 9, slow: 0, sp: d.sp * (1 + n * .08) * (G.md.sp || 1) }; if (el) { e.el = 1; e.sc = 1.45; e.r *= 1.35; e.hp = e.mhp *= 5; e.gl = eliteP.get(); } E.push(e); fx.burst(x, z, 1.9, .55, 0x7a30ff, .9); fx.pillar(x, z, .6, 3.4, .5, 0x7a38ff, .9); puff(x, .5, z, 5, 0x8a6ad8, 3, 2); return e; };
const nova = (x, z, r, d) => { fx.burst(x, z, r * 1.12, .5, 0x2888ff); fx.sparks(x, .8, z, 16, 0x58c0ff, r * 3.4, 3); fx.flash(x, 1, z, r * 1.3, .22, 0x3898ff, .7); for (const e of [...E]) { const q = Math.hypot(e.x - x, e.z - z); if (q < r + e.r) hurt(e, d, (e.x - x) / (q || 1) * 11, (e.z - z) / (q || 1) * 11); } const b = G.boss; if (b && b.hit && Math.hypot(b.x - x, b.z - z) < r + 2) hurtBoss(d); };
const pow = () => (G.md.pow || 1) * 10 * (G.gn > G.t ? 1.3 : 1) * (1 + gs('charma') * (G.lv - 1) / 100 + .25 * u('dmg') + tv('atk') / 100 + G.g.fan / 100 + (st('vet') ? Math.min(36, (G.kills / 10 | 0) * 3) / 100 : 0));
const HSND = { feng: 'hit', tan: 'hitF', yu: 'hitW', dong: 'hitD', yan: 'hitY', mo: 'hitM', ou: 'hitO' };
let sure = false; // 夜行套：這一下一定爆擊
const crit = () => sure || Math.random() < .12 + (G.g.charm + pk('thunder')) / 100 + (G.g.w === 'fan1' ? .12 : 0), critX = () => 1.8 + gs('fan1') / 100 + (st('boom', 2) ? .12 : 0);
// 武器的屬性：f 火、i 冰、t 雷；EC 是攻擊和絕招的顏色，EK 是地上範圍的樣子
const el = () => gs('fan2') ? 'f' : gs('fan3') ? 'i' : gs('fan4') ? 't' : ELEM[G.g.w] || '', EC = { f: [0xff5218, 0xffd050], i: [0x2ea0ff, 0xd8f6ff], t: [0x9440ff, 0xffe460], b: [0x58c828, 0xf0ffa8], n: [0x5a38ff, 0xe0b8ff], p: [0x18c070, 0xc8ffc0], m: [0x4a78ff, 0xfff0a8], k: [0xff2850, 0xffd0e0], s: [0x08b8c8, 0xc8fff4], y: [0x88a830, 0xffe8a0], h: [0xff40a0, 0xffe070] }, EK = { f: 0, i: 2, t: 3 };
// 絕招威力：帶效果的武器把基本傷害壓低一點，加上效果後大家差不多（tools/ult.py 量的）
const UX = { f: .72, i: .9, t: .85, b: 1, n: .72, p: .85, m: .95, k: 1, s: .9, y: .85, h: .85 }, UXH = { yuf: .55, dongf: .6, yanf: .6 }, ultX = () => (UXH[G.he + el()] ?? UX[el()] ?? 1) * (G.he === 'yu' ? 1.15 : 1);
// 夜行：絕招一定爆擊
const ultDo = f => { const q = sure; if (el() === 'n') sure = true; f(); sure = q; };
// 燃燒：v 是每秒幾 % 攻擊力，燒 3 秒，重複打中只會更新時間
const burn = (e, v) => { if (e.bu > G.t) v = Math.max(v, e.bv); else e.bq = .5; e.bv = v; e.bu = G.t + 3; };
const stepBurn = dt => { for (const e of G.boss ? [...E, G.boss] : [...E]) { if (!(e.bu > G.t) || (e.bq -= dt) > 0) continue; e.bq = .5; const b = e === G.boss; if (b && !e.hit) continue; const d = pow() * e.bv / 200; if (Math.random() < .8) fx.sparks(e.x + rnd(-.5, .5), b ? 2.5 : .9, e.z + rnd(-.4, .4), 3, 0xff8a28, 2, 8); b ? e.shd > 0 || hurtBoss(d) : hurt(e, d); if (mode !== 'play') return; } };
// 冰：小怪凍住，菁英減半，王變慢 3 秒
const chillHit = (e, t) => { if (e === G.boss) { e.cold = G.t + 2 + t; fx.sparks(e.x, 2.4, e.z, 14, 0xc0f0ff, 7, 5); fx.burst(e.x, e.z, 3.4, .4, 0x50b8ff); sfx('ice'); return; } e.frz = Math.max(e.frz || 0, e.el ? t * .5 : t); fx.burst(e.x, e.z, 1.8, .35, 0x50b8ff); fx.sparks(e.x, 1, e.z, 6, 0xc0f0ff, 6, 6); sfx('ice'); };
// 絕招打中時，照武器多一個效果。big 是收尾那一下
const ultHit = (x, z, r, big) => { const k = el(); if (!k || mode !== 'play') return; const L = E.filter(e => e.born <= 0 && Math.hypot(e.x - x, e.z - z) < r + e.r), b = bossAt(), hb = b && Math.hypot(b.x - x, b.z - z) < r + 2;
  if (k === 'f') { for (const e of L) burn(e, 60); if (hb) burn(b, 60); if (big) later(.42, () => { blast(x, z, r * .95, pow() * 1.4 * ultX(), 0xff6a18, 10); if (mode !== 'play') return; fx.pillar(x, z, r * .35, 7, .5, 0xff6a18); fx.sparks(x, .8, z, 30, 0xffb040, 14, 9); arc(x, z, 0, r * 1.2, 9, .5, 0xff5218, 0xffe070, 1); sfx('boom'); shake = Math.max(shake, .3); }); }
  if (k === 'i') { for (const e of L) chillHit(e, big ? G.he === 'dong' ? 2.6 : 1.6 : .4); if (hb) chillHit(b, big ? 2 : 0); if (big) { arc(x, z, 0, r * 1.2, 9, .55, 0x2ea0ff, 0xe8fbff, 1); fx.mark(x, z, r, 0x50b8ff, 1.8); fx.sparks(x, 1, z, 26, 0xd8f6ff, 12, 6); } }
  if (k === 't') { const T0 = (hb ? [b, ...L] : L).slice(0, big ? 5 : G.he === 'dong' ? 2 : 1); T0.forEach((e, i) => later(.05 * i, () => { if (e !== G.boss && e.hp <= 0) return; if (e === G.boss && !e.hit) return; strikeFx(e); e === G.boss ? hurtBoss(pow() * 1.1 * ultX()) : hurt(e, pow() * 1.1 * ultX()); })); if (T0.length) { sfx('thun'); if (big) uBolt.value = Math.max(uBolt.value, calm ? .1 : .4); } }
  if (k === 's') for (const e of L) e.slow = Math.max(e.slow, .8);
  if (big && UB[k]) UB[k](x, z, r, L, hb && b); };
const push = (L, x, z, d, kb) => { for (const e of L) { const q = Math.hypot(e.x - x, e.z - z) || 1; if (e.hp > 0) hurt(e, d, (e.x - x) / q * kb, (e.z - z) / q * kb); } }, inR = (x, z, r) => E.filter(e => e.born <= 0 && Math.hypot(e.x - x, e.z - z) < r + e.r);
// 其他八把武器：絕招收尾那一下多的東西
const UB = {
  b: (x, z, r) => { for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; fx.pillar(x + Math.sin(a) * r * .75, z + Math.cos(a) * r * .75, .3, 4.5, .5, 0x78e040, 1.1); } fx.sparks(x, .8, z, 22, 0xe8ffa0, 10, 9); },
  n: (x, z, r) => { arc(x, z, G.t * 3 % TAU, r * 1.25, 1.1, .4, 0x6a40ff, 0xf0d0ff, 0, 1); arc(x, z, G.t * 3 % TAU + Math.PI, r * 1.25, 1.1, .4, 0x6a40ff, 0xf0d0ff, 0, 1); fx.sparks(x, 1, z, 20, 0xc8a0ff, 13, 7); fx.flash(x, 1.4, z, r * 1.6, .2, 0x7a50ff, .6); },
  p: (x, z, r) => { push(inR(x, z, r + 1.2), x, z, pow() * .3, 19); arc(x, z, 0, r * 1.45, 9, .55, 0x18c070, 0xe0ffd0, 1); fx.sparks(x, .7, z, 26, 0x90f0a0, 17, 5); puff(x, .5, z, 14, 0xd8ffe0, 11, 4, 1.2); },
  m: (x, z, r) => { arc(x, z, 0, r * 1.2, 9, .55, 0x4a78ff, 0xfff0a8, 1); fx.sparks(x, 1, z, 20, 0xfff0a8, 9, 9); },
  k: (x, z, r, L, b) => { const n = Math.min(6, L.length + (b ? 3 : 0) + (G.kills - (G.uk ?? G.kills))); G.uk = G.kills; for (const e of L.slice(0, 6)) fx.sparks(e.x, 1.2, e.z, 5, 0xffb0c8, 5, 8); if (n > 0) { heal(n); fx.pillar(G.x, G.z, .8, 4, .5, 0xff6a90, .8); fx.sparks(G.x, 1, G.z, 14, 0xffb0c8, 5, 9); sfx('orb'); } },
  s: (x, z, r, L, b) => { const R = r + 1.6; push(inR(x, z, R), x, z, pow() * .8, 17); if (mode !== 'play') return; if (b) hurtBoss(pow() * .8); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; spout(x + Math.sin(a) * R * .8, z + Math.cos(a) * R * .8, 1.1, 0x20c8d8); } arc(x, z, 0, R * 1.15, 9, .6, 0x08b8c8, 0xe0fffa, 1); sfx('wave'); },
  y: (x, z, r) => { for (let i = 0; i < 9; i++) later(.1 + i * .09, () => { const L = inR(x, z, r + 1.8), b = bossAt(), o = b && Math.hypot(b.x - x, b.z - z) < r + 3.5 && (!L.length || i % 3 === 0) ? b : L[Math.random() * L.length | 0], a = Math.random() * TAU, q = Math.random() * r, X = o ? o.x + rnd(-.3, .3) : x + Math.sin(a) * q, Z = o ? o.z + rnd(-.3, .3) : z + Math.cos(a) * q; AR.push({ x: X, z: Z, t: .2, o, m: arP.get() }); }); sfx('slash'); },
  h: (x, z, r) => { for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + x; rocket(x + Math.sin(a) * (r + .6), z + Math.cos(a) * (r + .6), a, 9, pow() * .55, 1, 1); } const C = [0xffe070, 0xff5a9a, 0x70d8ff, 0x90f080]; for (let i = 0; i < 4; i++) later(.08 + i * .13, () => { const a = i * 1.9 + x, X = x + Math.sin(a) * r * .7, Z = z + Math.cos(a) * r * .7; fx.flash(X, 3.4, Z, 5, .28, C[i], .8); fx.sparks(X, 3.4, Z, 20, C[i], 9, 3); fx.burst(X, Z, 2.4, .4, C[i], .6); sfx(i % 2 ? 'dash' : 'boom'); }); }
};
// 箭雨的箭
let AR = []; const arP = pool(() => { const g = new T.Group, w = new T.Mesh(new T.CylinderGeometry(.05, .05, 1.5, 6), new T.MeshBasicMaterial({ color: 0xfff0c0, toneMapped: false })), h = new T.Mesh(new T.ConeGeometry(.15, .42, 5).rotateX(Math.PI), new T.MeshBasicMaterial({ color: 0xffc040, toneMapped: false })), f = new T.Mesh(new T.ConeGeometry(.2, .5, 4), new T.MeshBasicMaterial({ color: 0x90e050, toneMapped: false })); h.position.y = -.9; f.position.y = .75; g.add(w, h, f); S.add(g); return g; });
const stepArrow = dt => { for (const a of [...AR]) { a.t -= dt; if (a.t > 0) continue; arP.put(a.m); AR.splice(AR.indexOf(a), 1); fx.burst(a.x, a.z, 1.3, .3, 0xb8d850); fx.sparks(a.x, .5, a.z, 6, 0xffe8a0, 7, 5); tapAt(a.x, a.z, .6); const d = pow() * .62; if (a.o === G.boss) hurtBoss(d); else if (a.o?.hp > 0) hurt(a.o, d); if (mode !== 'play') return; } };
// 月輪：平常兩顆繞著轉，放絕招後 4 秒變四顆
const MN = [], moonP = pool(() => { const g = new T.Group, m = new T.Mesh(new T.RingGeometry(.5, 1, 30, 1).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: 0xfff0b0, side: T.DoubleSide, toneMapped: false })), s = new T.Sprite(glowMat(0xffd070, .55)); s.scale.setScalar(3.6); g.add(m, s); S.add(g); return g; });
const stepMoon = dt => { const on = gs('fan6') > 0, big = G.mo > G.t, n = on ? big ? 4 : 2 : 0; while (MN.length < n) MN.push(moonP.get()); while (MN.length > n) moonP.put(MN.pop()); if (!n) return; G.ma = (G.ma || 0) + dt * (big ? 5.2 : 3.2); const R0 = MEL[G.he] ? 2.3 : 3.1, R = G.mr = (G.mr ?? R0) + ((big ? R0 + .5 : R0) - (G.mr ?? R0)) * Math.min(1, dt * 6), d = pow() * gs('fan6') / 100, w = big ? .95 : .62;
  for (let i = 0; i < n; i++) { const a = G.ma + i / n * TAU, x = G.x + Math.sin(a) * R, z = G.z + Math.cos(a) * R, m = MN[i]; m.position.set(x, .95, z); m.scale.setScalar(w); m.rotation.y = -G.ma * 4; for (const e of [...E]) if (e.born <= 0 && !(e.mn > G.t) && Math.hypot(e.x - x, e.z - z) < e.r + w) { e.mn = G.t + .45; hurt(e, d, (e.x - G.x) * 1.2, (e.z - G.z) * 1.2); } const b = bossAt(); if (b && !(b.mn > G.t) && Math.hypot(b.x - x, b.z - z) < 1.9 + w) { b.mn = G.t + .45; hurtBoss(d); } if (mode !== 'play') return; } };
// 檜木：小風、雨雨離越遠越痛；炭炭、咚咚連續打同一隻越痛（疊 5 下，3.5 秒沒打到就歸零）
const bowX = e => { const v = gs('fan9'); if (!v) return 1; return 1 + v / 100 * (MEL[G.he] ? e.bnT > G.t ? e.bn / 5 : 0 : clamp((Math.hypot(e.x - G.x, e.z - G.z) - 2) / 3, 0, 1)); };
// 海神叉的水浪：穿過一整排
const waveOut = e => { const a = Math.atan2(e.x - G.x, e.z - G.z), m = bladeP.get(); m.material.uniforms.c.value.set(0x20d0e0).multiplyScalar(1.5); K.push({ mini: 1, v: 1.15, x: G.x + Math.sin(a) * .8, z: G.z + Math.cos(a) * .8, a, s: 13, l: .62, r: 1.15, p: 99, kb: MEL[G.he] ? 0 : 5, d: pow() * .85, m, h: new Set }); fx.sparks(G.x + Math.sin(a), .6, G.z + Math.cos(a), 12, 0xb8fff4, 12, 5, a, .7); fx.burst(G.x + Math.sin(a) * 1.5, G.z + Math.cos(a) * 1.5, 1.8, .35, 0x20d0e0); sfx('wave'); };
// 芭蕉扇的大風：往前面吹開
const gust = a => { const R = 5.2, H = .75; arc(G.x, G.z, a, R, H, .42, 0x18c070, 0xe8ffe0, 0, 1); fx.sparks(G.x + Math.sin(a), .8, G.z + Math.cos(a), 16, 0xb0ffc0, 17, 3, a, .9); sfx('dash'); const on = (o, r) => { const d = Math.hypot(o.x - G.x, o.z - G.z), q = Math.atan2(o.x - G.x, o.z - G.z) - a; return d < R + r && (d < 1.5 || Math.abs(Math.atan2(Math.sin(q), Math.cos(q))) < H); }; for (const e of [...E]) if (e.born <= 0 && on(e, e.r)) hurt(e, pow() * .55, Math.sin(a) * 17, Math.cos(a) * 17); for (const b of B) if (on(b, 0)) b.l = 0; const b = bossAt(); if (b && on(b, 2)) hurtBoss(pow() * .55); };
const offWp = () => { while (MN.length) moonP.put(MN.pop()); AR.forEach(a => arP.put(a.m)); AR = []; };
// 武器的特殊能力
const fanHit = e => { if (gs('fana') && Math.random() * 100 < gs('fana')) rocket(G.x, G.z, G.a + rnd(-.6, .6), 13, pow() * .9, 1, 1); if (gs('fan2')) burn(e, gs('fan2')); if (gs('fan9')) { e.bn = e.bnT > G.t ? Math.min(5, e.bn + 1) : 1; e.bnT = G.t + 3.5; }
  if (gs('fan7') && every(G.n7 = (G.n7 || 0) + 1, gs('fan7')) && G.hp < G.mhp) { G.hp = Math.min(G.mhp, G.hp + 1 + (gs('hat1') + pk('dragon')) / 100); fx.sparks(G.x, 1, G.z, 4, 0xffb0c8, 3, 7); }
  if (gs('fan8') && every(G.n8 = (G.n8 || 0) + 1, gs('fan8'))) waveOut(e);
  if (gs('fan3') && every(e.cn = (e.cn || 0) + 1, gs('fan3'))) chillHit(e, .9);
  if (gs('fan4') && every(G.n4 = (G.n4 || 0) + 1, gs('fan4'))) { const seen = new Set; let c = e; for (let i = 0; i < 3 && c; i++) { seen.add(c); const q = c; strikeFx(q); q === G.boss ? hurtBoss(pow() * 1.15) : hurt(q, pow() * 1.15); if (mode !== 'play') return; c = near(q.x, q.z, 4.2, seen); } sfx('thun'); } };
const hurt = (e, d, kx = 0, kz = 0) => { if (e.k === 'helm' && e.st !== 3 && !(e.frz > 0) && kx * kx + kz * kz > 1 && Math.sin(e.a) * kx + Math.cos(e.a) * kz < -.35 * Math.hypot(kx, kz)) { d *= .35; fx.sparks(e.x + Math.sin(e.a) * .7, .9, e.z + Math.cos(e.a) * .7, 5, 0xc0e0ff, 7, 4); } d *= bowX(e);
  if (e.hp <= 0) return; const cr = crit(); e.lastCr = cr; if (cr) d *= critX(); if (e.el) { kx *= .35; kz *= .35; } e.hp -= d; e.fl = 1;
  e.recoil = Math.atan2(kx || kz ? kx : e.x-G.x, kx || kz ? kz : e.z-G.z);
  e.impact = .21; const h = e.k === 'cracker' && e.st ? 1.3 : 1; e.kx += kx * h; e.kz += kz * h; if ((e.k === 'snow' || e.k === 'crab') && e.st === 3) { e.hp -= d * .5; d *= 1.5; } num(e.x, 2.2, e.z, Math.round(d), cr ? '#ffd24a' : '#fff', cr, cr); sfx(cr ? 'cr' : HSND[G.he]); { const a = Math.atan2(e.x - G.x, e.z - G.z); fx.sparks(e.x, 1.1, e.z, cr ? 9 : 4, cr ? 0xffc040 : 0x58b8ff, cr ? 13 : 9, 3, a, 1.8); if (cr) fx.flash(e.x, 1.3, e.z, 3.4, .16, 0xffc050); }
  if (e.hp <= 0) die(e);
};
const die = e => { const i = E.indexOf(e); if (i < 0) return; E.splice(i, 1); free(e); G.kills++;
  if (!calm && !fx.lite && finishStars.length<6) finishStars.push({x:e.x,z:e.z,t:0});
  if (e.bu > G.t && mode === 'play' && st('king')) { const x = e.x, z = e.z; later(.08, () => { blast(x, z, 2.4, pow() * .9, 0xff7a20); for (const o of E) if (Math.hypot(o.x - x, o.z - z) < 2.6 + o.r) burn(o, 40); fx.sparks(x, .8, z, 14, 0xffa040, 9, 7); sfx('boom'); }); }
  if (e.frz > 0 && mode === 'play' && st('ice')) { const x = e.x, z = e.z; later(.06, () => { blast(x, z, 2.6, pow() * 1.1, 0x60c8ff); fx.sparks(x, 1, z, 20, 0xd8f6ff, 12, 7); sfx('ice'); }); } if (gs('hat5') && mode === 'play' && every(G.kills, gs('hat5'))) later(.05, () => { nova(G.x, G.z, 4.4, pow() * 1.3); fx.burst(G.x, G.z, 5, .6, 0xff5a30); fx.sparks(G.x, 1, G.z, 24, 0xffd060, 13, 6); G.joy = 1; sfx('drum'); }); if (mode === 'play') { if (e.el) { if (!e.nd) drop(e.x, e.z, 1); stop = Math.max(stop, .08); shake = Math.max(shake, .4); fx.pillar(e.x, e.z, 1.4, 9, .9, 0xffb020); fx.burst(e.x, e.z, 5, .7, 0xffa020); for (let j = 0; j < 5; j++) orb(e.x + rnd(-1, 1), e.z + rnd(-1, 1), j > 3 ? 1 : 0); } else if (Math.random() < .0015) drop(e.x, e.z); } const c = { cloud: 0xb8a0ff, bad: 0xff9a50, cracker: 0xff5a4a, snow: 0xc8e4ff, frost: 0x50b8ff, drum: 0xff7a50, spark: 0xc080ff, marble: 0x60d0ff, steam: 0xffd8a0 }[e.k]; puff(e.x, 1, e.z, 12, c, 6, 4); fx.burst(e.x, e.z, 2.1, .38, c, .8); fx.sparks(e.x, 1, e.z, 7, c, 10, 6); fx.flash(e.x, 1.1, e.z, 3, .2, c, .7); sfx('kill'); stop = Math.max(stop, .02); const n = (ED[e.k].xp + (G.en ? 1 : 0)) * (G.md.xp || 1); for (let j = 0; j < n; j++) orb(e.x + rnd(-.4, .4), e.z + rnd(-.4, .4), 0); if (Math.random() < .05) orb(e.x, e.z, 1); if (G.rare.tea && Math.random() < .14) heal(5); if (e.k === 'cracker' && e.st) boom(e); };
const orb = (x, z, k) => { const m = orbP.get(); m.children[0].material.color.set(k ? 0xff7a90 : 0x8ae0ff); m.children[1].material.color.set(k ? 0xff4060 : 0x50b0ff); m.scale.setScalar(k ? 1.7 : 1); O.push({ x, z, k, m, t: 0, g: 0 }); };
const boom = e => { puff(e.x, .8, e.z, 22, 0xffb040, 9, 5, 1.4); fx.burst(e.x, e.z, 3, .45, 0xff8a30); fx.flash(e.x, 1, e.z, 6, .25, 0xffa040); fx.sparks(e.x, .8, e.z, 16, 0xffc060, 13, 8); sfx('boom'); shake = Math.max(shake, .35); if (Math.hypot(G.x - e.x, G.z - e.z) < 2.5) harm(18 + G.lit * 2); for (const o of [...E]) if (o !== e && Math.hypot(o.x - e.x, o.z - e.z) < 2.9) hurt(o, 32, (o.x - e.x) * 4, (o.z - e.z) * 4); const b = G.boss; if (b && b.hit && Math.hypot(b.x - e.x, b.z - e.z) < 4.6) hurtBoss(90, 1); };
const harm = d => {
  if (G.inv > 0 || G.dashT > 0 || mode !== 'play') return; if (gs('hat3') && G.icT <= 0) { G.icT = gs('hat3'); G.inv = .8; fx.burst(G.x, G.z, 3, .45, 0x60c8ff); fx.sparks(G.x, 1.2, G.z, 26, 0xc8f2ff, 10, 7); num(G.x, 2.6, G.z, '擋下', '#a8e8ff', 1); sfx('ice'); return; } if (u('ward') && G.wd <= 0) { G.wd = wardMax(); G.inv = .8; fx.burst(G.x, G.z, 3.2, .45, 0xffc040); fx.sparks(G.x, 1.2, G.z, 26, 0xffe080, 10, 7); num(G.x, 2.6, G.z, '擋下', '#ffe08a', 1); sfx('lamp'); return; } if (gs('hat9') && G.hp < G.mhp / 2) d *= 1 - gs('hat9') / 100; d *= HERO[G.he].df * (1 - gs('hat0') / 100) * (st('ice', 2) ? .92 : 1) * (1 - pk('ice') / 100); d *= G.map ? MAPS[G.map].dmg + (G.df.dmg - 1) * .7 : G.df.dmg; d *= hell(2); if (G.en) d *= deepDmg(); G.hp -= d; G.taken += d; if (gs('hata')) G.gn = G.t + gs('hata'); G.inv = .7 * (1 + gs('cape4') / 100); if (gs('hat4')) { const L = E.filter(e => e.born <= 0 && Math.hypot(e.x - G.x, e.z - G.z) < 6).slice(0, 3), b = bossAt(); if (b && Math.hypot(b.x - G.x, b.z - G.z) < 8) L.push(b); for (const e of L) { strikeFx(e); e === b ? hurtBoss(pow() * gs('hat4') / 100) : hurt(e, pow() * gs('hat4') / 100); } if (mode !== 'play') return; } shake = Math.max(shake, .4); stop = Math.max(stop, .06); num(G.x, 2.6, G.z, '-' + Math.round(d), '#ff7a6a', 1); sfx('hurt'); puff(G.x, 1, G.z, 8, 0xffffff, 5, 3); if (gs('cape7')) pomRing();
  if (G.hp <= 0) { if (G.rare.purse && !G.rev) { G.rev = 1; G.hp = G.mhp / 2; G.inv = 2.5; nova(G.x, G.z, 6, 60); msg('福氣荷包救了你！'); sfx('lamp'); } else if (gs('hat6') && !G.phx) { G.phx = 1; G.hp = G.mhp * gs('hat6') / 100; G.inv = 2.5; nova(G.x, G.z, 6, pow() * 3); fx.pillar(G.x, G.z, 2, 14, 1.4, 0xff7a20, 1.3); fx.burst(G.x, G.z, 7, .9, 0xffa030); fx.sparks(G.x, 1, G.z, 50, 0xffc050, 12, 12); G.joy = 2; msg('浴火重生！'); sfx('lamp'); } else { G.hp = 0; finish(false); } } hud();
};
const bossAt = () => G.boss && G.boss.hit ? G.boss : null;
const near = (x, z, r, not) => { let b = null, q = r; for (const e of E) { if (e.born > 0 || not?.has(e)) continue; const d = Math.hypot(e.x - x, e.z - z) - e.r; if (d < q) { q = d; b = e; } } const k = bossAt(); if (k && !not?.has(k)) { const d = Math.hypot(k.x - x, k.z - z) - 2; if (d < q) b = k; } return b; };
// 冰盾：雪球撞、龍捲風捲才會裂，三下破掉
const crack = n => { const b = G.boss; if (!b || !(b.shd > 0)) return; b.shd -= n; fx.sparks(b.x, 2, b.z, 22, 0xb0e8ff, 13, 7); fx.burst(b.x, b.z, 3.6, .4, 0x50b8ff); sfx('ice'); shake = Math.max(shake, .3); if (b.shd <= 0) { b.shd = 0; b.dizzy = 3; b.st = 'walk'; b.t = 3; fx.flash(b.x, 2.5, b.z, 12, .5, 0x90d8ff); fx.burst(b.x, b.z, 7, .8, 0x60c0ff); wob(b.x, 2, b.z, 1.3); fx.sparks(b.x, 2.5, b.z, 40, 0xd0f4ff, 16, 9); sfx('boom'); msg(b.th ? '雷盾破了，快打！' : b.li ? '護體破了，快打！' : '冰盾破了，快打！', '', 1.6); } else msg(`${b.li ? '護體' : b.th ? '雷盾' : '冰盾'}裂了！還差 ${Math.ceil(b.shd)} 下`, '', .9); };
/* 落雷：先有紅圈，再劈下來。小風、敵人都會被劈；落在水窪整灘都有電；敲到大鼓會反擊 */
const bolt = (x, z, r = 1.7, t = 1, d = 18) => { const q = Math.hypot(x, z); if (q > RAD - 1) { x *= (RAD - 1) / q; z *= (RAD - 1) / q; } const w = G.map === 2 && ICE.find(o => Math.hypot(o[0] - x, o[1] - z) < o[2]); const o = w ? zone(w[0], w[1], w[2], t + .15, d) : zone(x, z, r, t, d); o.bolt = 1; o.bx = x; o.bz = z; return o; };
const thunderFx = (x, z, big = 1) => { G.bolts = (G.bolts || []).filter(b => b.t > 0); G.bolts.push({ x, z, t: .3, s: [...Array(16)].map(() => rnd(-20, 20)), big: 1 }); fx.pillar(x, z, .8 * big, 14, .3, 0xb090ff, 1.4); fx.burst(x, z, 3 * big, .45, 0xa070ff); fx.flash(x, 1, z, 7 * big, .25, 0xd8c8ff); fx.sparks(x, .4, z, 18, 0xe8d8ff, 12, 9); fx.mark(x, z, 1.6 * big, 0x8050ff, 1.4); uBolt.value = Math.max(uBolt.value, calm ? .15 : .7); shake = Math.max(shake, .22); sfx('thun'); };
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const strikeAt = o => { thunderFx(o.bx, o.bz); if (o.r > 2) fx.burst(o.x, o.z, o.r * 1.1, .6, 0x70a0ff); for (const e of [...E]) if (e.born <= 0 && Math.hypot(e.x - o.x, e.z - o.z) < o.r + e.r) { e.frz = Math.max(e.frz || 0, .6); hurt(e, 38 + 14 * G.lit); } const i = DRUMS.findIndex(q => Math.hypot(q[0] - o.bx, q[1] - o.bz) < 2.9); if (i >= 0) drumHit(i); };
const drumHit = i => { const [x, z] = DRUMS[i]; G.dr = { i, t: 1 }; fx.burst(x, z, 7.5, .8, 0xffb030); fx.burst(x, z, 4.5, .55, 0xffe080); fx.pillar(x, z, 1.6, 9, .8, 0xffc040); fx.sparks(x, 1.6, z, 30, 0xffd060, 14, 7); wob(x, 1.5, z, 1.3); shake = Math.max(shake, .4); sfx('drum'); for (const e of [...E]) { const d = Math.hypot(e.x - x, e.z - z); if (d < 7 + e.r) { e.frz = Math.max(e.frz || 0, 1.2); hurt(e, 55 + 20 * G.lit, (e.x - x) / (d || 1) * 9, (e.z - z) / (d || 1) * 9); } } const b = G.boss; if (b && b.hit) { if (b.shd > 0) crack(2); else if (Math.hypot(b.x - x, b.z - z) < 9) { hurtBoss(150, 1); if (mode === 'play') { b.dizzy = Math.max(b.dizzy, 1.2); } } } if (!G.drT) { G.drT = 1; msg('大鼓響了！', '引落雷敲鼓，震倒周圍的敵人', 1.8); } };
const chillAt = (x, z, r) => { const m = chP.get(); m.position.x = x; m.position.z = z; m.scale.set(r, 1, r); F.push({ x, z, r, t: 3.6, m }); fx.burst(x, z, r * 1.1, .5, 0x40a8ff); sfx('ice'); };
// 打一片範圍：in(x, z, r) 判斷打不打得到。火花、凍住這類扇子效果一次最多觸發兩隻，不然範圍攻擊會太強
const swipe = (inside, d, kb, x0, z0, sr = false, spl = 0) => {
  let fh = 0, sp = 0; const go = e => Math.atan2(e.x - x0, e.z - z0);
  for (const e of [...E]) { if (e.born > 0 || e.hp <= 0 || !inside(e.x, e.z, e.r)) continue; const a = go(e); if (G.rare.ice) e.slow = 1.6; G.hits++; sure = sr; hurt(e, d, Math.sin(a) * kb, Math.cos(a) * kb); sure = false; if (spl && u('split') && sp++ < 2) splitAt({ x: e.x, z: e.z, a, l: 0 }, e); if (e.hp > 0 && fh++ < 2) fanHit(e); if (mode !== 'play') return; }
  const b = bossAt(); if (b && inside(b.x, b.z, 2)) { const a = go(b); G.hits++; sure = sr; hurtBoss(d); sure = false; if (mode !== 'play') return; if (spl && u('split')) splitAt({ x: b.x - Math.sin(a) * 1.6, z: b.z - Math.cos(a) * 1.6, a, l: 0 }, b); if (mode === 'play') fanHit(b); }
};
// 攤車、炮城只認風刃：在打到的地方放一片看不見、沒傷害的
const tapAt = (x, z, r) => { const m = bladeP.get(); m.visible = false; K.push({ gh: 1, v: 1, x, z, a: 0, s: 0, l: .06, r: r / .8, p: 0, d: 0, m, h: new Set }); };
const HK = {
  feng: (t, a, zen, sr) => {
    const n = 1 + u('multi'), big = 1 + .28 * u('big') + (zen ? .55 : 0); sfx('slash');
    for (let i = 0; i < n; i++) { const o = (i - (n - 1) / 2) * .24, m = bladeP.get(); m.material.uniforms.c.value.set(zen ? 0xffc030 : el() ? EC[el()][0] : G.rare.ice ? 0x10d8ff : u('dmg') > 3 ? 0xff5a18 : u('dmg') > 1 ? 0xffa828 : 0x2080ff).multiplyScalar(1.25); K.push({ v: G.cut % 3 ? 1 : 1.32, x: G.x + Math.sin(a + o) * .7, z: G.z + Math.cos(a + o) * .7, a: a + o, s: 15, l: .46, r: .75 * big, p: 1 + u('big') + (zen ? 2 : 0), d: pow() * ((n > 1 ? .94 : 1.15) + (zen ? (.8 + .5 * zen) / n : 0)), m, h: new Set }); }
    if (sr) for (const b of K.slice(-n)) { b.sure = 1; b.d *= 2; b.r *= 1.25; b.m.material.uniforms.c.value.set(0xb050ff).multiplyScalar(1.5); }
  },
  tan: (t, a, zen, sr) => {
    const R = (2.95 + .26 * u('big') + (zen ? .8 : 0)) * (sr ? 1.15 : 1), H = Math.min(1.9, .92 + .13 * u('big') + (zen ? .3 : 0)), side = G.cut % 2 ? 1 : -1; sfx('fire');
    arc(G.x, G.z, a, R + .35, H, .26, zen ? 0xffe070 : sr ? 0xc070ff : el() ? EC[el()][0] : G.rare.ice ? 0x60d8ff : 0xff6a18, el() ? EC[el()][1] : 0xffd860, 0, side); fx.sparks(G.x + Math.sin(a) * R * .6, .9, G.z + Math.cos(a) * R * .6, 7, el() ? EC[el()][1] : 0xffa040, 9, 4, a, 1.5); tapAt(G.x + Math.sin(a) * R * .55, G.z + Math.cos(a) * R * .55, R * .6);
    swipe((x, z, r) => { const d = Math.hypot(x - G.x, z - G.z), q = Math.atan2(x - G.x, z - G.z) - a; return d < R + r && (d < r + .8 || Math.abs(Math.atan2(Math.sin(q), Math.cos(q))) < H + r / Math.max(1, d) * .6); }, pow() * (1.5 + (zen ? .8 + .5 * zen : 0)) * (sr ? 2 : 1), 6, G.x, G.z, sr, 1); if (mode !== 'play') return;
    const n = u('multi'); for (let i = 0; i < n; i++) { const o = (i - (n - 1) / 2) * .3, m = bladeP.get(); m.material.uniforms.c.value.set(0xff7a20).multiplyScalar(1.4); K.push({ v: 1, x: G.x + Math.sin(a + o) * 1.4, z: G.z + Math.cos(a + o) * 1.4, a: a + o, s: 14, l: .3, r: .5, p: 2, mini: 1, d: pow() * .5, m, h: new Set }); }
  },
  yu: (t, a, zen, sr) => {
    const n = 1 + u('multi'), used = new Set; sfx('drop');
    for (let i = 0; i < n; i++) { const o = (i - (n - 1) / 2) * .5, q = i && near(t.x, t.z, 4.5, used) || t; used.add(q); const m = wdP.get(), r = (.34 + .07 * u('big') + (zen ? .25 : 0)) * (sr ? 1.3 : 1); m.children[0].material.color.set(zen ? 0xffd860 : sr ? 0xc080ff : el() === 'i' ? 0xb8ecff : el() ? EC[el()][0] : 0x58c8ff); WD.push({ x: G.x + Math.sin(a + o) * .8, z: G.z + Math.cos(a + o) * .8, a: a + o, e: q, n: 2 + u('big') + (zen ? 2 : 0), h: new Set, r, l: 1.5, d: pow() * ((n > 1 ? .93 : 1.2) + (zen ? (.8 + .5 * zen) / n : 0)) * (sr ? 2 : 1), sr, m, y: 1 }); }
  },
  dong: (t, a, zen, sr) => {
    const four = G.cut % 4 === 0, full = four && G.hot >= 4, R = (3.4 + .27 * u('big') + (four ? .8 : 0) + (zen ? .9 : 0)) * (sr ? 1.15 : 1) * (1 + .03 * G.hot) * (full ? 1.45 : 1), d = pow() * ((full ? 4.3 : four ? 2.55 : 1.18) + (zen ? .8 + .5 * zen : 0)) * (sr ? 2 : 1), k0 = G.kills, h0 = G.hits;
    sfx(four ? 'tap4' : 'tap'); beat(G.x, G.z, R, d, full ? 15 : four ? 11 : 4, four, sr, 1); if (mode !== 'play') return;
    if (four) { shake = Math.max(shake, .14);
      if (full) { G.hot = 0; arc(G.x, G.z, 0, R * 1.1, 9, .6, 0xff5a20, 0xfff0a0, 1); fx.burst(G.x, G.z, R * 1.15, .6, 0xffb030); fx.pillar(G.x, G.z, 1.3, 8, .5, 0xffa030, .8); fx.mark(G.x, G.z, R, 0xffa030, 1.2); wob(G.x, 1, G.z, 1.2); stop = Math.max(stop, .06); shake = Math.max(shake, .35); sfx('drum'); num(G.x, 3.1, G.z, '大震波！', '#ffd24a', 1, 1); for (const e of E) if (Math.hypot(e.x - G.x, e.z - G.z) < R + e.r) e.frz = Math.max(e.frz || 0, e.el ? .5 : 1); }
      else if (G.hits > h0 || G.kills > k0) { G.hot++; G.hotT = G.t + 6; num(G.x, 3, G.z, '熱鼓 ' + G.hot, '#ffb060', 0); } }
    for (let i = 1; i <= u('multi'); i++) later(.15 * i, () => beat(G.x, G.z, R * (1 - .06 * i), pow() * .55, 2, 0, false, 0));
  },
  // 燕燕：左右刀輪流，打中就累積，最多快三成六
  yan: (t, a, zen, sr) => {
    const R = (2.6 + .26 * u('big') + (zen ? .8 : 0)) * (sr ? 1.15 : 1), H = Math.min(1.7, .82 + .12 * u('big') + (zen ? .4 : 0)), side = G.cut % 2 ? 1 : -1, h0 = G.hits, hot = G.cb > 5, c = zen ? 0xffe070 : sr ? 0xc070ff : el() ? EC[el()][0] : G.rare.ice ? 0x60d8ff : hot ? 0x60b0ff : 0x3a6cff; sfx('slash');
    arc(G.x, G.z, a + side * .12, R + .4, H, .17, c, el() ? EC[el()][1] : 0xe8f4ff, 0, side); fx.sparks(G.x + Math.sin(a) * R * .7, .9, G.z + Math.cos(a) * R * .7, hot ? 6 : 3, el() ? EC[el()][1] : 0xc8e0ff, 11, 3, a, 1.2); tapAt(G.x + Math.sin(a) * R * .5, G.z + Math.cos(a) * R * .5, R * .55);
    swipe((x, z, r) => { const d = Math.hypot(x - G.x, z - G.z), q = Math.atan2(x - G.x, z - G.z) - a; return d < R + r && (d < r + .8 || Math.abs(Math.atan2(Math.sin(q), Math.cos(q))) < H + r / Math.max(1, d) * .6); }, pow() * (1 + (zen ? .8 + .5 * zen : 0)) * (sr ? 2 : 1), 2.5, G.x, G.z, sr, 1); if (mode !== 'play') return;
    if (G.hits > h0) { G.cb = Math.min(6, G.cb + 1); G.cbT = G.t + 1.3; if (G.cb === 6 && !hot) num(G.x, 3, G.z, '連斬！', '#9ad0ff', 0); }
    const n = u('multi'); for (let i = 0; i < n; i++) { const o = (i - (n - 1) / 2) * .26, m = bladeP.get(); m.material.uniforms.c.value.set(c).multiplyScalar(1.4); K.push({ v: 1, x: G.x + Math.sin(a + o) * 1.2, z: G.z + Math.cos(a + o) * 1.2, a: a + o, s: 17, l: .3, r: .42, p: 2, mini: 1, d: pow() * .34, m, h: new Set }); }
  },
  // 偶偶：派一個戲偶去打，兩個輪流
  ou: (t, a, zen, sr) => { const L = puAll(), p = L[G.cut % 2].st === 'idle' ? L[G.cut % 2] : L.find(q => q.st === 'idle') || L[G.cut % 2]; Object.assign(p, { st: 'go', e: t, n: u('multi'), h: new Set, d: pow() * (2.35 + (zen ? .8 + .5 * zen : 0)) * (sr ? 2 : 1), sr, zen, l: 1.4 }); G.up2 = .5; fx.sparks(p.x, .8, p.z, 4, p.i ? 0xffb0d0 : 0xffc060, 5, 4); sfx('clack'); },
  // 墨墨：往前揮一筆，落筆的地方留一灘墨
  mo: (t, a, zen, sr) => {
    const R = (4.3 + .3 * u('big') + (zen ? .7 : 0)) * (sr ? 1.1 : 1), H = .46 + .05 * u('big') + (zen ? .15 : 0), side = G.cut % 2 ? 1 : -1, q = clamp(Math.hypot(t.x - G.x, t.z - G.z), 1.2, R * .9), r = 1.25 + .16 * u('big') + (zen ? .5 : 0), X = G.x + Math.sin(a) * q, Z = G.z + Math.cos(a) * q; sfx('brush');
    arc(G.x, G.z, a, R + .5, H + .12, .3, zen ? 0xffd860 : sr ? 0xc070ff : el() ? EC[el()][0] : 0x6a3cff, el() ? EC[el()][1] : 0xf0e6ff, 0, side); fx.sparks(X, .6, Z, 8, el() ? EC[el()][1] : 0xb89aff, 7, 5); tapAt(G.x + Math.sin(a) * R * .55, G.z + Math.cos(a) * R * .55, R * .5); inkAt(X, Z, r, 2.8, pow() * .36);
    swipe((x, z, w) => { const d = Math.hypot(x - G.x, z - G.z), p = Math.atan2(x - G.x, z - G.z) - a; return d < R + w && (d < w + .8 || Math.abs(Math.atan2(Math.sin(p), Math.cos(p))) < H + w / Math.max(1, d)); }, pow() * (1.45 + (zen ? .8 + .5 * zen : 0)) * (sr ? 2 : 1), 4, G.x, G.z, sr, 1); if (mode !== 'play') return;
    for (let i = 0; i < u('multi'); i++) { const e = E.filter(e => e.born <= 0 && e !== t && Math.hypot(e.x - G.x, e.z - G.z) < R + 1.5)[i], b = a + (i % 2 ? -1 : 1) * (.7 + .25 * i), x = e ? e.x : G.x + Math.sin(b) * q, z = e ? e.z : G.z + Math.cos(b) * q; later(.06 + .05 * i, () => { inkAt(x, z, r * .85, 2.2, pow() * .24); blast(x, z, r * .8, pow() * .42, 0x7a4cff, 2); }); }
  }
};
const beat = (x, z, R, d, kb, big, sr, spl) => { arc(x, z, 0, R + .3, 9, big ? .42 : .3, sr ? 0xb060ff : el() ? EC[el()][0] : big ? 0xffa020 : 0xff6a40, el() ? EC[el()][1] : big ? 0xffee90 : 0xffc060, 1); if (big) fx.sparks(x, .5, z, 14, 0xffd060, R * 3, 3); tapAt(x, z, R * .85); swipe((X, Z, r) => Math.hypot(X - x, Z - z) < R + r, d, kb, x, z, sr, spl); };
const slash = t => {
  const a = Math.atan2(t.x - G.x, t.z - G.z), zen = u('still') && G.sm >= .7 ? u('still') : 0, sr = !!G.nx && !t.brk; G.sq = 1; if (zen) { G.sm = 0; fx.flash(G.x, 1.2, G.z, 5, .2, 0xffe090, .7); } G.cut++; G.face = a; G.faceT = .3;
  if (sr) { G.nx = 0; fx.flash(G.x, 1.2, G.z, 4.5, .2, 0xc080ff, .7); }
  HK[G.he](t, a, zen, sr); if (mode !== 'play') return;
  if (G.fus === 'moon' && G.cut % 5 === 0) { fullMoon(); if (mode !== 'play') return; }
  if (gs('charm2') && every(G.cut, gs('charm2'))) strike(t); if (mode !== 'play') return; if (gs('fan5') && G.cut % 5 === 0) { gust(a); if (mode !== 'play') return; }
  if (u('bolt') && G.cut % 5 === 0) { let c = t; const seen = new Set; for (let i = 0; i < 2 + u('bolt') && c; i++) { seen.add(c); strike(c); c = near(c.x, c.z, 4.5, seen); } }
};
/* ---------- 新主角的東西 ---------- */
// FD 地上的範圍（火海、雨、水窪、三連鼓的雷區），WD 水珠，SW 揮出去的火焰和震波（只有畫面）
let FD = [], WD = [], SW = [], ST = [], SL = [];
const wipeG = new T.PlaneGeometry(2, 2).rotateX(-Math.PI / 2);
const wipeP = pool(() => { const m = new T.Mesh(wipeG, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { t: { value: 0 }, h: { value: 1 }, k: { value: 0 }, c: { value: new T.Color }, d: { value: new T.Color }, s: { value: 1 } }, vertexShader: 'varying vec2 v;void main(){v=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 v;uniform float t,h,k,s;uniform vec3 c,d;void main(){float r=length(v),a=atan(v.x,v.y);if(r>1.||abs(a)>h)discard;
float n=.5+.5*sin(a*13.*s+r*8.-t*15.),q=.5+.5*sin(a*29.-r*17.+t*9.);float f=mix(.35+t*.8,.12+t*.95,k);float w=mix(.62,.3,k);float b=smoothstep(f-w,f-.04,r)*(1.-smoothstep(f,f+.1,r));b+=k*.3*smoothstep(.2,1.,r)*(1.-t);
float e=k>.5?1.:1.-smoothstep(h-.3,h,abs(a));float o=b*e*mix(.45+.55*n*q+.25*n,.85,k)*(1.-t*t)*(1.-smoothstep(.93,1.,r));gl_FragColor=vec4(mix(c,d,clamp(b*b*(.4+n*.6),0.,1.))*o*mix(1.35,.62*smoothstep(.05,.55,r),k),1.);}` })); m.renderOrder = 2; S.add(m); return m; });
const arc = (x, z, a, R, h, T0, c, d, k, s = 1) => { const m = wipeP.get(), q = m.material.uniforms; m.position.set(x, k ? .16 : .75, z); m.rotation.y = a; m.scale.setScalar(R); q.h.value = h; q.k.value = k; q.c.value.set(c); q.d.value.set(d); q.s.value = s; q.t.value = 0; SW.push({ m, t: 0, T: T0 }); };
const wdP = pool(() => { const g = new T.Group, a = new T.Mesh(new T.SphereGeometry(1, 14, 10), new T.MeshBasicMaterial({ color: 0x58c8ff, toneMapped: false })), b = new T.Mesh(new T.SphereGeometry(.4, 8, 6), new T.MeshBasicMaterial({ color: 0xf0fdff, toneMapped: false })), q = new T.Sprite(glowMat(0x40a8ff, .7)); b.position.set(-.3, .5, .45); q.scale.setScalar(4.2); g.add(a, b, q); S.add(g); return g; });
const fieldP = pool(() => { const m = new T.Mesh(wipeG, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { t: uT, o: { value: 1 }, k: { value: 0 }, c: { value: new T.Color }, d: { value: new T.Color } }, vertexShader: 'varying vec2 v;void main(){v=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 v;uniform float t,o,k;uniform vec3 c,d;void main(){float r=length(v);if(r>1.)discard;vec2 p=v*5.;float n=sin(p.x*2.1+t*3.+sin(p.y*2.7-t*2.))*sin(p.y*2.3-t*3.4+sin(p.x*1.9+t));float n2=sin(p.x*5.-t*5.)*sin(p.y*4.7+t*4.);float e=1.-smoothstep(.82,1.,r+.05*n);float rim=smoothstep(.8,.93,r)*(1.-smoothstep(.95,1.,r));
vec3 f=mix(vec3(.75,.1,.02),vec3(1.,.62,.12),clamp(n*.6+.45+n2*.25,0.,1.))*(.35+.5*max(0.,n+.3*n2))*e+vec3(1.,.45,.1)*rim*.6;
float a1=fract(length(v-vec2(.35,.2))*4.-t*1.3),a2=fract(length(v+vec2(.3,.35))*4.6-t*1.1);vec3 w=(vec3(.08,.32,.6)*.5+vec3(.4,.85,1.)*(smoothstep(.86,1.,a1)+smoothstep(.86,1.,a2))*.35)*e+vec3(.4,.85,1.)*rim*.55;float ang=atan(v.x,v.y);float cr=smoothstep(.9,1.,abs(sin(ang*4.+sin(r*9.)*.7)))*smoothstep(.1,.5,r)+smoothstep(.93,1.,sin(r*22.+n*1.5));vec3 q=(vec3(.10,.34,.62)*.75+vec3(.7,.95,1.)*cr*.45+vec3(.8,1.,1.)*max(0.,n2-.75)*1.4)*e+vec3(.6,.9,1.)*rim*.7;float fl=step(.86,fract(sin(floor(t*9.))*437.5));vec3 y=(vec3(.24,.08,.5)*(.8+.4*n)+vec3(.8,.65,1.)*smoothstep(.93,1.,abs(sin(p.x*1.6+n*2.2+t*5.)*sin(p.y*1.5+n*1.8-t*4.)))*.9)*e*(1.+fl*.9)+vec3(.9,.8,.35)*rim*.7;float sw=smoothstep(.55,1.,sin(ang*3.+r*9.-t*5.+n*.8));vec3 g=(c*(.42+.16*n)+mix(c,d,.45)*sw*.34*smoothstep(.08,.4,r))*e+mix(c,d,.5)*rim*.7;gl_FragColor=vec4((k<.5?f:k<1.5?w:k<2.5?q:k<3.5?y:g)*o,1.);}` })); m.renderOrder = 1; S.add(m); return m; });
// 偶偶的戲偶。st：idle 跟在旁邊、go 衝過去、rest 打完停一下。登台時由 G.show 指揮
let PU = [], STG = null; const puM = {}, stageP = pool(() => { const m = make.stage(); m.traverse(o => o.castShadow = false); S.add(m); return m; });
const puAll = () => { while (PU.length < 2) PU.push({ i: PU.length, x: G.x + (PU.length ? 1.2 : -1.2), z: G.z, y: 0, a: G.a, st: 'idle', s: .85 }); return PU; };
const puMesh = p => { const k = dualOf('ou', worn().find(i => slot(i.k) === 'fan')?.k, p.i); return puM[k] ||= (() => { const m = make[k](); S.add(m); return m; })(); };
const offPu = () => { PU = []; for (const k in puM) puM[k].visible = false; if (STG) stageP.put(STG.m); STG = null; if (G) G.show = null; };
const puCol = p => { const c = EC[el()]; return c ? c : p.i ? [0xff5a9a, 0xffd8e8] : [0xff4a28, 0xffd070]; };
const puHit = p => { const R = 1.65 + .22 * u('big') + (p.zen ? .6 : 0), x = p.x, z = p.z, [c1, c2] = puCol(p), L = p.i ? E.filter(e => e.born <= 0 && Math.hypot(e.x - x, e.z - z) < R + e.r) : []; for (const e of L) e.slow = Math.max(e.slow, 1.1);
  arc(x, z, 0, R * 1.25, 9, .28, p.zen ? 0xffe070 : p.sr ? 0xc070ff : c1, c2, 1); fx.sparks(x, .8, z, 8, c2, 9, 6); tapAt(x, z, R * .8); swipe((X, Z, r) => Math.hypot(X - x, Z - z) < R + r, p.d * (p.i ? .92 : 1.08), p.i ? 2 : 7, x, z, p.sr, 1); };
const stepPu = dt => { const s = G.show; for (const p of puAll()) {
    if (p.j > 0) { p.j -= dt; const q = clamp(1 - p.j / p.J, 0, 1); p.x = p.x0 + (p.x1 - p.x0) * q; p.z = p.z0 + (p.z1 - p.z0) * q; p.y = Math.sin(q * Math.PI) * p.hy; if (p.j <= 0) { p.y = 0; const f = p.land; p.land = null; f?.(); if (mode !== 'play') return; } continue; }
    if (s) continue;
    if (p.st === 'rest') { p.w -= dt; if (p.w > 0) continue; const nx = p.n > 0 && near(p.x, p.z, 4.8, p.h); if (nx) { p.n--; p.d *= .72; p.e = nx; p.st = 'go'; p.l = .8; } else p.st = 'idle'; }
    if (p.st === 'go') { p.l -= dt; const e = p.e, ok = e && (e.brk || e === bossAt() || E.includes(e)); if (!ok) { p.e = near(p.x, p.z, 5, p.h); if (!p.e) { p.st = 'idle'; continue; } } const o = p.e, d = Math.hypot(o.x - p.x, o.z - p.z), v = 19 * dt, m = o === G.boss ? 2.2 : o.brk ? .5 : o.r + .35; p.a = Math.atan2(o.x - p.x, o.z - p.z); p.y = Math.abs(Math.sin(G.t * 16)) * .35; if (d > m + v && p.l > 0) { p.x += Math.sin(p.a) * v; p.z += Math.cos(p.a) * v; continue; } p.h.add(o); p.st = 'rest'; p.w = .16; p.y = 0; p.k = 1; if (p.l > 0 || d < m + 1) { puHit(p); if (mode !== 'play') return; } continue; }
    const q = p.i ? 1 : -1, X = G.x + Math.cos(G.a) * q * 1.25 - Math.sin(G.a) * .1, Z = G.z - Math.sin(G.a) * q * 1.25 - Math.cos(G.a) * .1, d = Math.hypot(X - p.x, Z - p.z); if (d > 13) { p.x = X; p.z = Z; } const k = Math.min(1, dt * (d > 2 ? 9 : 7)); p.x += (X - p.x) * k; p.z += (Z - p.z) * k; p.a = d > 1.2 ? Math.atan2(X - p.x, Z - p.z) : G.a; p.y = 0; }
  if (!s) return; s.nx -= dt; if (s.nx > 0) return;
  const jump = (p, x, z, T0, hy, land) => Object.assign(p, { st: 'rest', w: .1, n: 0, x0: p.x, z0: p.z, x1: x, z1: z, J: T0, j: T0, hy, land, a: Math.atan2(x - p.x, z - p.z) || 0 });
  if (s.k < s.n) { const p = PU[s.k++ % 2], L = E.filter(e => e.born <= 0 && Math.hypot(e.x - s.x, e.z - s.z) < s.r + 1), b = bossAt(), tb = b && Math.hypot(b.x - s.x, b.z - s.z) < s.r + 2.5; let t = tb && (s.k % 2 || !L.length) ? b : null; if (!t) { let m = -1; for (const e of L) { const c = L.filter(q => Math.hypot(q.x - e.x, q.z - e.z) < 2.4).length + Math.random() * 1.5; if (c > m) { m = c; t = e; } } } const a = s.k * 2.2, x = t ? t.x : s.x + Math.sin(a) * s.r * .5, z = t ? t.z : s.z + Math.cos(a) * s.r * .5; s.nx = .29;
    jump(p, x, z, .34, 3, () => { const r = 2.1 + .12 * s.l, [c1, c2] = puCol(p); ultDo(() => skillHit(x, z, r, pow() * (1 + .26 * s.l) * skillX(), 1, 3, .3)); if (mode !== 'play') return; if (p.i) for (const e of E) if (Math.hypot(e.x - x, e.z - z) < r + e.r) e.slow = Math.max(e.slow, 1.2); tapAt(x, z, r * .8); ultHit(x, z, r, 0); if (mode !== 'play') return; p.k = 1; arc(x, z, 0, r * 1.2, 9, .36, c1, c2, 1); fx.burst(x, z, r, .35, c1); fx.sparks(x, .5, z, 14, c2, 11, 6); puff(x, .3, z, 7, 0xffe0c0, 6, 2); sfx('tap4'); shake = Math.max(shake, .2); }); return; }
  if (!s.end) { s.end = 1; s.nx = 9; PU.forEach((p, i) => jump(p, s.x + (i ? .9 : -.9), s.z, .46, 5, i ? () => { const go = w => { const r = (skillR(s.l) + .5) * (w < 1 ? .85 : 1), c = EC[el()] || [0xff4a28, 0xffe08a]; ultDo(() => skillHit(s.x, s.z, r, pow() * (2 + .55 * s.l) * skillX() * w, 1, 10, .5)); if (mode !== 'play') return; tapAt(s.x, s.z, r * .8); ultHit(s.x, s.z, r, 1); arc(s.x, s.z, 0, r * 1.25, 9, .5, c[0], c[1], 1); fx.burst(s.x, s.z, r * 1.25, .55, c[0]); fx.flash(s.x, 1.2, s.z, r * 1.3, .2, c[1], .5); for (const q of [0xffd24a, 0xff6a9a, 0x6ae0d8]) fx.sparks(s.x, 1, s.z, 14, q, 12, 10); wob(s.x, 1, s.z, 1.1); sfx('gong'); sfx('boom'); stop = Math.max(stop, .06); shake = Math.max(shake, .38); PU.forEach(p => p.k = 1); }; go(1); if (mode !== 'play') return; if (gs('fan5')) { s.nx = .34; s.more = 1; PU.forEach((p, q) => jump(p, p.x, p.z, .3, 2.4, q ? () => { go(gs('fan5') / 100); s.nx = .12; } : null)); } else s.nx = .22; } : null)); return; }
  G.show = null; for (const p of PU) { p.st = 'idle'; p.j = 0; p.y = 0; } };
const drawPu = dt => { const on = heroK === 'ou' && mode !== 'menu' && !G.plaza && PU.length > 0, seen = new Set; if (heroK === 'ou') arms.forEach(w => { if (w.st?.[w.cur]) w.st[w.cur].visible = !on; });
  if (on) for (const p of PU) { const m = puMesh(p), big = G.show ? 2.1 : p.st === 'go' ? 1.08 : .88; seen.add(m); p.s += (big - p.s) * Math.min(1, dt * 11); p.k = Math.max(0, (p.k || 0) - dt * 4.5); const q = .24 * Math.sin(p.k * Math.PI), s = p.s; m.visible = true; m.position.set(p.x, .3 + .2 * s + p.y + (p.y ? 0 : Math.abs(Math.sin(gt * 5 + p.i * 1.4)) * .1), p.z); m.rotation.set(p.st === 'go' || p.j > 0 ? .28 : up2(p.a) * .5, p.a, Math.sin(gt * (G.show ? 15 : 7) + p.i * 2) * .1, 'YXZ'); m.scale.set(s * (1 + q), s * (1 - q), s * (1 + q)); }
  for (const k in puM) if (!seen.has(puM[k])) puM[k].visible = false;
  if (STG) { const g = STG; g.k = clamp(g.k + dt * (G.show ? 4.5 : -4), 0, 1); if (!G.show && g.k <= 0) { stageP.put(g.m); STG = null; } else { const e = g.k < 1 && G.show ? 1 + Math.sin(g.k * Math.PI) * .12 : 1; g.m.visible = true; g.m.position.set(g.x, -.1, g.z); g.m.scale.set(g.w, g.w * g.k * e + .001, g.w); } } };
// 墨：一般疊色（不是發光），邊緣有一圈亮，草地和石板上都看得清楚
const inkP = pool(() => { const m = new T.Mesh(wipeG, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: uT, o: { value: 1 }, s: { value: 0 }, c: { value: new T.Color(0x7a4cff) } }, vertexShader: 'varying vec2 v;void main(){v=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 v;uniform float t,o,s;uniform vec3 c;void main(){float r=length(v),a=atan(v.x,v.y);float e=.86+.055*sin(a*3.+s)+.04*sin(a*7.-s*2.)+.03*sin(a*13.+s*5.);float k=r/e;if(k>1.)discard;float n=sin(v.x*7.+s+t*.9)*sin(v.y*6.-s-t*.7);vec3 b=mix(vec3(.035,.022,.085),c*.16,smoothstep(.2,.95,k)*.7+.12*n);b+=c*smoothstep(.86,.95,k)*(1.-smoothstep(.97,1.,k))*.6;b+=vec3(.5,.48,.62)*smoothstep(.78,.98,n)*.16;gl_FragColor=vec4(b,o*.86*(1.-smoothstep(.97,1.,k)));}` })); m.renderOrder = 1; S.add(m); return m; });
const inkAt = (x, z, r, t, d, o = {}) => { const L = FD.filter(f => f.ink && !f.ck); if (L.length > 8) { const q = L[0]; q.t = Math.min(q.t, .12); q.ink = 0; } const m = inkP.get(), q = m.material.uniforms; q.s.value = Math.random() * 9; q.c.value.set(el() ? EC[el()][0] : 0x7a4cff); const f = { x, z, r, t, T: t, tk: .25, every: .5, d, k: 8, m, mp: inkP, ink: 1, ...o }; FD.push(f); return f; };
// 燕燕飛過去的光痕
const slG = (() => { const g = new T.BufferGeometry; g.setAttribute('position', new T.Float32BufferAttribute([0, 0, -.5, .5, 0, .2, 0, 0, .5, -.5, 0, .2], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); return g; })(), slP = pool(() => { const g = new T.Group, a = new T.Mesh(slG, ADD(0x4080ff, .9)), b = new T.Mesh(slG, ADD(0xffffff, .9)); b.scale.set(.35, 1, .96); b.position.y = .02; a.renderOrder = b.renderOrder = 4; g.add(a, b); S.add(g); return g; });
const streak = (x0, z0, x1, z1, w, c, T0 = .34) => { const m = slP.get(), L = Math.hypot(x1 - x0, z1 - z0); m.position.set((x0 + x1) / 2, .95, (z0 + z1) / 2); m.rotation.y = Math.atan2(x1 - x0, z1 - z0); m.scale.set(w, 1, Math.max(.6, L + .8)); m.children[0].material.color.set(c); SL.push({ m, t: T0, T: T0, w }); };
// 墨墨的大印章：一個字一張圖，第一次用到才畫
const CHAR = { '': '福', f: '炎', i: '冰', t: '雷', b: '風', n: '夜', p: '雙', m: '月', k: '甜', s: '海', y: '木', h: '春' }, sealT = {};
const sealTex = k => sealT[k] ||= (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), col = hexColor(k ? EC[k][0] : 0xd8281e), rr = (q, r) => { x.beginPath(); x.roundRect(q, q, 256 - q * 2, 256 - q * 2, r); }; x.fillStyle = col; rr(6, 40); x.fill(); x.fillStyle = '#1a0c2c55'; rr(6, 40); x.fill(); x.strokeStyle = '#fff4dc'; x.lineWidth = 9; rr(24, 26); x.stroke(); x.fillStyle = '#fff8e6'; x.font = '900 172px "Noto Serif TC","Noto Serif CJK TC","Songti TC",PMingLiU,serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(CHAR[k], 128, 136); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; })();
const sealP = pool(() => { const m = new T.Mesh(new T.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false })); m.renderOrder = 3; S.add(m); return m; });
const umbP = pool(() => { const m = make.umb(); m.traverse(o => o.castShadow = false); S.add(m); return m; });
const umbs = {}, umbOf = k => k ? umbs[k] ||= pool(() => { const m = make['umb' + Object.keys(ELEM).find(q => ELEM[q] === k).slice(3)](); m.traverse(o => o.castShadow = false); S.add(m); return m; }) : umbP;
const field = (x, z, r, t, d, k, o = {}) => { const m = k < 9 ? fieldP.get() : null; if (m) { const q = m.material.uniforms, c = EC[el()]; q.k.value = k; if (k > 3 && c) { q.c.value.set(c[0]); q.d.value.set(c[1]); } } const f = { x, z, r, t, T: t, tk: 0, every: .4, d, k, m, ...o }; FD.push(f); return f; };
const offHero = () => { FD.forEach(offField); WD.forEach(w => wdP.put(w.m)); SW.forEach(w => wipeP.put(w.m)); ST.forEach(w => sealP.put(w.m)); SL.forEach(w => slP.put(w.m)); FD = []; WD = []; SW = []; ST = []; SL = []; offWp(); offPu(); };
const offField = f => { if (f.m) (f.mp || fieldP).put(f.m); if (f.um) f.up.put(f.um); };
const skillR = l => (2.9 + .5 * l) * (1 + gs('charm4') / 100 + (st('thun', 2) ? .1 : 0)), skillX = () => (1 + tornUp() / 100) * ultX();
// 絕招打王的盾：n 下（盾有三下）。沒盾就照算傷害
const skillHit = (x, z, r, d, n, kb = 5, frz = 0) => { for (const e of [...E]) { const q = Math.hypot(e.x - x, e.z - z); if (e.born <= 0 && q < r + e.r) { if (frz) e.frz = Math.max(e.frz || 0, frz * (e.el ? .5 : 1)); hurt(e, d, (e.x - x) / (q || 1) * kb, (e.z - z) / (q || 1) * kb); } } for (const b of B) if (Math.hypot(b.x - x, b.z - z) < r) b.l = 0; const b = bossAt(); if (b && Math.hypot(b.x - x, b.z - z) < r + 1.6) { if (b.shd > 0) crack(n); else hurtBoss(d * 1.3); } };
const slam = (x, z, l, w) => { const r = (skillR(l) + .2) * (w < 1 ? .72 : 1); ultDo(() => skillHit(x, z, r, pow() * (3 + .85 * l) * skillX() * w, 3, 12)); if (mode !== 'play') return; tapAt(x, z, r * .8); ultHit(x, z, r, 1); const k = el(), [c1, c2] = EC[k] || [0xff7a20, 0xffb040]; arc(x, z, 0, r * 1.25, 9, .5, k ? c1 : 0xff5a10, k ? c2 : 0xffe070, 1); fx.burst(x, z, r * 1.3, .6, c1); fx.pillar(x, z, r * .34, 6, .45, c1, .7); fx.flash(x, 1, z, r * 1.3, .18, c1, .5); fx.sparks(x, .5, z, 34, c2, 14, 9); fx.mark(x, z, r, c1, 2); puff(x, .5, z, 18, 0x6a4a48, 9, 5, 1.3); wob(x, 1, z, 1.1); sfx('boom'); stop = Math.max(stop, .06); shake = Math.max(shake, .4); field(x, z, r * .92, (2.8 + .35 * l) * (w < 1 ? .6 : 1), pow() * (.36 + .11 * l) * skillX() * w, EK[k] ?? (k ? 4 : 0), { zap: w === 1, ck: 1, slow: k === 'i' ? 1 : 0 }); };
const CAST = {
  feng: (l, a, far) => {
    X.push({ lv: l, x: G.x + Math.sin(a) * far, z: G.z + Math.cos(a) * far, a, r: skillR(l), l: tornLife(l), tk: 0, d: pow() * (.55 + .2 * l) * skillX(), m: tornP.get(), g: 0, el: el(), ec: EC[el()] });
    if (gs('fan5')) { const o = X[X.length - 1], a2 = a + 2.2, f2 = Math.max(far, 1.8); X.push({ ...o, x: G.x + Math.sin(a2) * f2, z: G.z + Math.cos(a2) * f2, a: a2, r: o.r * .7, l: o.l * .6, d: o.d * gs('fan5') / 100, w: gs('fan5') / 100, m: tornP.get() }); fx.burst(G.x + Math.sin(a2) * f2, G.z + Math.cos(a2) * f2, 2.6, .45, 0x60e080); } sfx('torn');
  },
  tan: (l, a, far, t) => { const d = t ? clamp(Math.hypot(t.x - G.x, t.z - G.z) - (t === G.boss ? 2.4 : .3), 0, 5.6) : 2.6; G.jmp = { t: .42, x0: G.x, z0: G.z, x1: G.x + Math.sin(a) * d, z1: G.z + Math.cos(a) * d, l }; G.face = a; G.faceT = .5; G.inv = Math.max(G.inv, .5); sfx('dash'); fx.burst(G.x, G.z, 2.4, .35, 0xff8a30); },
  yu: (l, a, far) => { const go = (x, z, w) => { const r = (skillR(l) + .75) * (w < 1 ? .66 : 1), f = field(x, z, r, (3.1 + .25 * l) * (w < 1 ? .7 : 1), pow() * (.46 + .15 * l) * skillX() * w, EK[el()] ?? (el() ? 4 : 1), { ult: el(), zap: w === 1, ck: 1, slow: .8, heal: w === 1 ? .7 + .15 * l : 0, rain: 1, um: umbOf(el()).get(), up: umbOf(el()), w }); { const c = EC[el()]?.[0] || 0x50b8ff; fx.burst(x, z, r * 1.1, .6, c); fx.pillar(x, z, r * .4, 7, .5, c); } return f; }; go(G.x + Math.sin(a) * far * .8, G.z + Math.cos(a) * far * .8, 1); if (gs('fan5')) { const a2 = a + 2.2; go(G.x + Math.sin(a2) * 3, G.z + Math.cos(a2) * 3, gs('fan5') / 100); } sfx('wave'); },
  dong: l => { const n = 3 + (gs('fan5') ? 1 : 0); field(G.x, G.z, skillR(l) + 1, 1.5, 0, 9, { zap: 1, me: 1 }); for (let i = 0; i < n; i++) later(.02 + i * .34, () => { const w = i > 2 ? gs('fan5') / 100 : 1, r = skillR(l) + (i > 2 ? .6 : .2 + i * .6), big = i === 2; G.sq = 1; G.up2 = .6; G.cut++; ultDo(() => skillHit(G.x, G.z, r, pow() * (1.45 + .42 * l) * (big ? 1.35 : 1) * skillX() * w, 1, big ? 9 : -2, big ? 1.5 + .12 * l : .6)); if (mode !== 'play') return; tapAt(G.x, G.z, r * .8); ultHit(G.x, G.z, r, big); const E2 = EC[el()]; arc(G.x, G.z, 0, r * 1.1, 9, .5, E2 ? E2[0] : big ? 0xffa020 : 0xff5a40, E2 ? E2[1] : 0xffee90, 1); if (el() === 'f') for (let q = 0; q < 8; q++) { const a = q / 8 * TAU + i * .4, m = bladeP.get(); m.material.uniforms.c.value.set(0xff6a18).multiplyScalar(1.4); K.push({ v: 1, x: G.x + Math.sin(a) * 1.4, z: G.z + Math.cos(a) * 1.4, a, s: 13, l: .42, r: .6, p: 3, mini: 1, d: pow() * .45 * ultX(), m, h: new Set }); } fx.burst(G.x, G.z, r * 1.1, .45, E2 ? E2[0] : big ? 0xffa020 : 0xff6a40, .7); fx.sparks(G.x, .5, G.z, big ? 34 : 18, 0xffd860, r * 3.4, 5); if (big) { wob(G.x, 1, G.z, 1.2); stop = Math.max(stop, .05); fx.mark(G.x, G.z, r, 0xffa030, 1.4); } sfx('drum'); shake = Math.max(shake, big ? .35 : .2); }); },
  yan: (l, a, far, t) => { const n = 5 + Math.min(3, l) + (gs('fan5') ? 3 : 0); G.jmp = { sw: 1, t: 0, n, base: 5 + Math.min(3, l), l, i: 0, x0: G.x, z0: G.z, x1: G.x, z1: G.z, ox: G.x, oz: G.z, a, seen: new Set, tx: G.x + Math.sin(a) * far, tz: G.z + Math.cos(a) * far, go: 0 }; G.inv = Math.max(G.inv, .5); field(G.x, G.z, skillR(l) + .6, n * .11 + .3, 0, 9, { zap: 1, me: 1 }); fx.burst(G.x, G.z, 2.6, .4, EC[el()]?.[0] || 0x4080ff); sfx('dash'); },
  mo: (l, a, far) => { stampAt(G.x + Math.sin(a) * Math.min(far + .6, 4), G.z + Math.cos(a) * Math.min(far + .6, 4), l, 1); if (gs('fan5')) { const x = G.x, z = G.z, k = gs('fan5') / 100; later(.34, () => { const e = near(x, z, 7); stampAt(e ? e.x : x + Math.sin(a + 1.8) * 3, e ? e.z : z + Math.cos(a + 1.8) * 3, l, k); }); } sfx('brush'); },
  ou: (l, a, far) => { const d = Math.min(far + .5, 4.2), x = G.x + Math.sin(a) * d, z = G.z + Math.cos(a) * d, r = skillR(l) + .9, k = el(), n = 6 + Math.min(2, l >> 1), f = field(x, z, r, n * .29 + .9, 0, EK[k] ?? 4, { zap: 1 }); if (!k) { const q = f.m.material.uniforms; q.c.value.set(0xd83020); q.d.value.set(0xffd060); } puAll(); G.show = { x, z, r, l, k: 0, n, nx: .2 }; if (STG) stageP.put(STG.m); STG = { m: stageP.get(), x, z: Math.min(z - r * .95, G.z - 1.5), k: 0, w: r / 3.7 }; fx.burst(x, z, r * 1.1, .6, EC[k]?.[0] || 0xffa040); fx.sparks(x, .6, z, 20, 0xffe08a, 9, 8); sfx('gong'); }
};
// 蓋章：字從天上掉下來，落地才算傷害
const stampAt = (x, z, l, w) => { const k = el(), r = (skillR(l) + .35) * (w < 1 ? .7 : 1), m = sealP.get(), [c1, c2] = EC[k] || [0xff3a28, 0xffe0b0]; m.material.map = sealTex(k); m.material.needsUpdate = true; m.visible = false; ST.push({ m, x, z, r, t: 0, T: 1.5 }); fx.burst(x, z, r, .36, c2);
  later(.36, () => { ultDo(() => skillHit(x, z, r, pow() * (3.2 + .9 * l) * skillX() * w, 3, 5, .8)); if (mode !== 'play') return; tapAt(x, z, r * .8); ultHit(x, z, r, 1); arc(x, z, 0, r * 1.3, 9, .5, c1, c2, 1); fx.burst(x, z, r * 1.3, .55, c1); fx.flash(x, 1, z, r * 1.3, .18, c2, .5); fx.sparks(x, .4, z, 30, c2, 15, 7); puff(x, .4, z, 16, 0x3a2c5c, 10, 4, 1.3); wob(x, 1, z, 1.1); sfx('boom'); stop = Math.max(stop, .06); shake = Math.max(shake, .4);
    const t = (3 + .35 * l) * (w < 1 ? .6 : 1), d = pow() * (.4 + .12 * l) * skillX() * w, O = { zap: w === 1, ck: 1, slow: k === 'i' ? 1 : .6, every: .4 }; if (EK[k] != null) field(x, z, r * .95, t, d, EK[k], O); else inkAt(x, z, r * 1.12, t, d, O); }); };
// 穿梭：一次飛過一個敵人，都斬完再回到原地收尾
const swHop = j => { const w = j.i > j.base ? gs('fan5') / 100 : 1, k = el(), c = EC[k]?.[0] || 0x4a86ff;
  if (j.go) { const x = j.tx, z = j.tz, r = 1.75 + .12 * j.l; ultDo(() => skillHit(x, z, r, pow() * (.95 + .25 * j.l) * skillX() * w, 1, 2.5, .25)); if (mode !== 'play') return; tapAt(x, z, 1.4); ultHit(x, z, r, 0); if (mode !== 'play') return; fx.sparks(x, 1, z, 9, EC[k]?.[1] || 0xe0f0ff, 13, 5); }
  if (j.i >= j.n) { const x = j.tx, z = j.tz, r = skillR(j.l) + .3, d = EC[k]?.[1] || 0xf0f8ff; G.jmp = null; streak(G.x, G.z, j.ox, j.oz, .9, c); G.x = j.ox; G.z = j.oz; G.vx = G.vz = 0; G.inv = Math.max(G.inv, .5); G.sq = 1; G.up2 = 1; G.face = Math.atan2(x - G.x, z - G.z); G.faceT = .5; G.cb = 6; G.cbT = G.t + 2;
    later(.12, () => { ultDo(() => skillHit(x, z, r, pow() * (1.5 + .45 * j.l) * skillX(), 1, 9)); if (mode !== 'play') return; ultHit(x, z, r, 1); for (const q of [.8, -.8]) streak(x - Math.sin(q) * r, z - Math.cos(q) * r, x + Math.sin(q) * r, z + Math.cos(q) * r, 1.5, c, .45); arc(x, z, 0, r * 1.2, 9, .45, c, d, 1); fx.flash(x, 1.2, z, r * 1.4, .2, c, .6); fx.sparks(x, .8, z, 28, d, 15, 7); wob(x, 1, z, 1); sfx('kill'); stop = Math.max(stop, .05); shake = Math.max(shake, .3); }); return; }
  let t = near(j.tx, j.tz, 5.2, j.seen); if (!t && j.seen.size) { j.seen.clear(); t = near(j.ox, j.oz, 8); } const q = j.a + j.i * 2.4; if (t && Math.hypot(t.x - j.ox, t.z - j.oz) > 10) t = null; if (t) j.seen.add(t);
  j.tx = t ? t.x : j.ox + Math.sin(q) * 2.6; j.tz = t ? t.z : j.oz + Math.cos(q) * 2.6; const a = Math.atan2(j.tx - G.x, j.tz - G.z) + (j.i % 2 ? .35 : -.35), e = { x: j.tx + Math.sin(a) * (t === G.boss && t ? 2.9 : 1.7), z: j.tz + Math.cos(a) * (t === G.boss && t ? 2.9 : 1.7) }; block(e, .55); j.x0 = G.x; j.z0 = G.z; j.x1 = e.x; j.z1 = e.z; j.t = .105; j.go = 1; j.i++; G.face = G.a = a; G.faceT = .3; G.sq = 1; G.cut++; streak(j.x0, j.z0, e.x, e.z, 1.5, c, .42); sfx('slash'); };
const stepHero = dt => {
  if (G.hot && G.t > G.hotT) G.hot = 0; if (AR.length) stepArrow(dt); if (mode !== 'play') return; stepMoon(dt); if (mode !== 'play') return; if (G.he === 'ou') { stepPu(dt); if (mode !== 'play') return; }
  if (G.cb && G.t > G.cbT) G.cb = 0;
  if (G.jmp?.sw) { const j = G.jmp; j.t -= dt; const q = clamp(1 - j.t / .105, 0, 1); G.x = j.x0 + (j.x1 - j.x0) * q; G.z = j.z0 + (j.z1 - j.z0) * q; G.vx = G.vz = 0; G.inv = Math.max(G.inv, .2); if (j.t <= 0) { swHop(j); if (mode !== 'play') return; } }
  else if (G.jmp) { const j = G.jmp; j.t -= dt; const q = clamp(1 - j.t / .42, 0, 1); G.x = j.x0 + (j.x1 - j.x0) * q; G.z = j.z0 + (j.z1 - j.z0) * q; G.vx = G.vz = 0; G.inv = Math.max(G.inv, .12); if (j.t <= 0) { G.jmp = null; G.inv = Math.max(G.inv, .35); block(G, .55); slam(G.x, G.z, j.l, 1); if (mode !== 'play') return; if (gs('fan5')) { const x = G.x, z = G.z; later(.32, () => { const e = near(x, z, 7), k = gs('fan5') / 100; slam(e ? e.x : x + 2, e ? e.z : z, j.l, k); }); } } }
  // 地上的範圍
  for (const f of [...FD]) { f.t -= dt; if (f.me) { f.x = G.x; f.z = G.z; }
    if (f.zap && f.r > 1.5) for (const [on, k, gap, c1, c2] of [[st('thun'), 'zp', .6, 2, 1.7], [G.fus === 'storm', 'zs', .5, 1.6, 1.6 * FB]]) { if (!on || (f[k] = (f[k] ?? .25) - dt) > 0) continue; f[k] = gap; const e = near(f.x, f.z, f.r + .8, k === 'zs' ? f.hs : undefined); if (e) { if (k === 'zs') (f.hs = new Set).add(e); strikeFx(e); e === G.boss ? hurtBoss(pow() * c2) : hurt(e, pow() * c1); sfx('thun'); if (mode !== 'play') return; } }
    if (f.d <= 0) continue; f.tk -= dt; const hit = f.tk <= 0; if (hit) f.tk = f.every; if (f.slow) for (const e of E) if (Math.hypot(e.x - f.x, e.z - f.z) < f.r + e.r * .5) e.slow = Math.max(e.slow, f.slow);
    if (hit && f.ult) { f.un = (f.un || 0) + 1; if (f.ult !== 'i' || f.un % 3 === 0) ultHit(f.x, f.z, f.r, 0); if (mode !== 'play') return;
      if (f.ult === 'f' || f.ult === 'i') { const L = E.filter(e => e.born <= 0 && Math.hypot(e.x - f.x, e.z - f.z) < f.r + e.r), b = bossAt(), q = L[Math.random() * L.length | 0] || (b && Math.hypot(b.x - f.x, b.z - f.z) < f.r + 2 ? b : null), a = Math.random() * TAU, x = q ? q.x : f.x + Math.sin(a) * f.r * .6, z = q ? q.z : f.z + Math.cos(a) * f.r * .6, c = EC[f.ult]; fx.pillar(x, z, .35, 6, .22, c[0], 1.2); later(.08, () => { blast(x, z, 1.5, pow() * .42 * (f.w || 1) * ultX(), c[0], 3); fx.sparks(x, .5, z, 9, c[1], 8, 6); }); } }
    if (f.rain) for (const b of B) if (Math.hypot(b.x - f.x, b.z - f.z) < f.r * .8) b.l = 0;
    if (!hit) continue; if (f.heal && Math.hypot(G.x - f.x, G.z - f.z) < f.r) { G.hp = Math.min(G.mhp, G.hp + f.heal * (1 + (gs('hat1') + pk('dragon')) / 100)); if (Math.random() < .6) fx.sparks(G.x, .6, G.z, 3, 0x90ffc0, 2, 6); }
    for (const e of [...E]) if (e.born <= 0 && !(e.fdT > G.t) && Math.hypot(e.x - f.x, e.z - f.z) < f.r + e.r * .4) { e.fdT = G.t + .2; f.ck ? ultDo(() => hurt(e, f.d)) : hurt(e, f.d); } const b = bossAt(); if (b && !(b.fdT > G.t) && Math.hypot(b.x - f.x, b.z - f.z) < f.r + 1.6) { b.fdT = G.t + .2; if (b.shd > 0) { if (f.ck) crack(1); } else f.ck ? ultDo(() => hurtBoss(f.d * 1.2)) : hurtBoss(f.d * 1.2); } if (mode !== 'play') return;
    if (f.rain && f.t < f.every) { ultDo(() => skillHit(f.x, f.z, f.r, pow() * 1.4 * (f.w || 1) * ultX(), 1, 6)); if (mode !== 'play') return; if (UB[f.ult]) ultHit(f.x, f.z, f.r, 1); fx.burst(f.x, f.z, f.r * 1.2, .5, 0x70d0ff); fx.sparks(f.x, .6, f.z, 24, 0xb0ecff, 11, 7); sfx('wave'); f.t = 0; if (mode !== 'play') return; } }
  // 水珠：追著目標，打中就彈到旁邊下一隻
  for (const w of WD) { w.l -= dt; const e = w.e, ok = e && (e.brk || e === bossAt() || E.includes(e)); if (!ok) { w.e = near(w.x, w.z, 5, w.h); if (!w.e) w.l = Math.min(w.l, .12); }
    if (w.e) { const q = Math.atan2(w.e.x - w.x, w.e.z - w.z) - w.a; w.a += Math.atan2(Math.sin(q), Math.cos(q)) * Math.min(1, dt * 16); } w.x += Math.sin(w.a) * 14 * dt; w.z += Math.cos(w.a) * 14 * dt; if (!w.e) continue; const o = w.e, d = Math.hypot(o.x - w.x, o.z - w.z); if (d > (o === G.boss ? 2 : o.brk ? .8 : o.r) + w.r + .15) continue;
    tapAt(w.x, w.z, .7); fx.burst(w.x, w.z, 1.5, .28, 0x50c0ff); fx.sparks(w.x, .9, w.z, 5, 0xa0e8ff, 6, 5); if (o.brk) { w.l = 0; continue; } w.h.add(o); sure = !!w.sr; if (G.rare.ice && o !== G.boss) o.slow = 1.6; if (o === G.boss) hurtBoss(w.d); else hurt(o, w.d, Math.sin(w.a) * 4, Math.cos(w.a) * 4); sure = false; if (mode !== 'play') return; if (u('split') && !w.sp) { w.sp = 1; splitAt({ x: w.x, z: w.z, a: w.a, l: 0 }, o); } if (o === G.boss || o.hp > 0) { if (!w.fh) { w.fh = 1; fanHit(o); } if (mode !== 'play') return; }
    if (--w.n < 0) { w.l = 0; continue; } w.d *= .8; let nx = near(w.x, w.z, 4.6, w.h); if (!nx && o !== G.boss) { w.h = new Set([o]); nx = near(w.x, w.z, 4.6, w.h); } if (!nx) { w.l = 0; continue; } w.e = nx; w.a = Math.atan2(nx.x - w.x, nx.z - w.z); w.l = Math.max(w.l, .6); w.h.delete(nx); sfx('drop'); }
};
// 衝刺：炭炭留火星、雨雨留水窪、墨墨畫墨線、咚咚停下時震開、燕燕可以連兩次、偶偶跟戲偶換位
const dashHero = () => { if (G.he === 'ou' && !G.sw0) G.sw0 = { x: G.x, z: G.z }; if (G.he === 'yu' && !(G.pud > G.t)) { G.pud = G.t + .065; if (FD.filter(f => f.pud).length < 9) field(G.x, G.z, 1.25, 2.6, pow() * .22, 1, { pud: 1, slow: .7, every: .5 }); } if (G.he === 'mo' && !(G.pud > G.t)) { G.pud = G.t + .05; inkAt(G.x, G.z, 1.15, 2.6, pow() * .36); } if (G.he === 'tan') fx.sparks(G.x, .5, G.z, 3, 0xff9a30, 5, 5); };
const dashEnd = () => { if (G.he === 'ou') { const o = G.sw0; G.sw0 = null; if (!o || G.show) return; puAll().forEach((p, i) => Object.assign(p, { x: o.x + (i ? .55 : -.55), z: o.z, y: 0, st: 'rest', w: .45, n: 0, k: 1, j: 0 })); arc(o.x, o.z, 0, 2.9, 9, .36, 0xff5a40, 0xffe08a, 1); fx.sparks(o.x, .6, o.z, 16, 0xffd070, 10, 6); tapAt(o.x, o.z, 1.8); sfx('tap4'); for (const e of [...E]) { const q = Math.hypot(e.x - o.x, e.z - o.z); if (e.born <= 0 && q < 2.5 + e.r) { e.frz = Math.max(e.frz || 0, .4); hurt(e, pow() * 1.1, (e.x - o.x) / (q || 1) * 6, (e.z - o.z) / (q || 1) * 6); } } return; } if (G.he !== 'dong') return; const x = G.x, z = G.z; arc(x, z, 0, 3, 9, .35, 0xff8a30, 0xffe080, 1); sfx('tap4'); for (const e of [...E]) { const q = Math.hypot(e.x - x, e.z - z); if (e.born <= 0 && q < 2.6 + e.r) { e.frz = Math.max(e.frz || 0, .35); hurt(e, pow() * .9, (e.x - x) / (q || 1) * 10, (e.z - z) / (q || 1) * 10); } } };
const drawHero = dt => {
  drawPu(dt);
  for (const a of AR) { a.m.position.set(a.x, 1 + Math.max(0, a.t) * 34, a.z); a.m.rotation.z = .12; }
  if (G.hot && mode === 'play' && dt > 0 && Math.random() < dt * 9 * G.hot) { const a = Math.random() * TAU; fx.sparks(G.x + Math.sin(a) * .9, .4, G.z + Math.cos(a) * .9, 1, G.hot > 3 ? 0xffe070 : 0xff8a40, .8, 7); }
  for (let i = SW.length; i--;) { const w = SW[i]; w.t += dt; if (w.t >= w.T) { wipeP.put(w.m); SW.splice(i, 1); continue; } w.m.material.uniforms.t.value = w.t / w.T; }
  for (let i = SL.length; i--;) { const w = SL[i]; w.t -= dt; if (w.t <= 0) { slP.put(w.m); SL.splice(i, 1); continue; } const k = w.t / w.T; w.m.scale.x = w.w * k; w.m.children[0].material.opacity = w.m.children[1].material.opacity = Math.min(1, k * 1.6); }
  for (let i = ST.length; i--;) { const w = ST[i]; w.t += dt; if (w.t >= w.T) { sealP.put(w.m); ST.splice(i, 1); continue; } const q = Math.min(1, w.t / .36), y = (1 - q * q) * 9, k = q < 1 ? 1.25 - .25 * q : 1 + .1 * Math.max(0, .5 - w.t) * 2; w.m.visible = true; w.m.position.set(w.x, .2 + y, w.z); w.m.scale.setScalar(w.r * .82 * k); w.m.material.opacity = Math.min(1, q * 3, (w.T - w.t) * 2.2); }
  for (const w of WD) { w.m.position.set(w.x, .95 + Math.abs(Math.sin(w.l * 9)) * .35, w.z); w.m.scale.setScalar(w.r); if (dt > 0 && Math.random() < dt * 22) fx.sparks(w.x, 1, w.z, 1, 0x90e0ff, 1.2, 2); }
  for (const f of FD) { const k = Math.min(1, (f.T - f.t) * 7, f.t * 3); if (f.m) { f.m.position.set(f.x, f.pud ? .07 : .09, f.z); f.m.scale.setScalar(f.r * (.7 + .3 * k)); f.m.material.uniforms.o.value = k * (f.pud ? .75 : 1); }
    if (f.um) { f.um.visible = true; f.um.position.set(f.x, 4.1 + Math.sin(gt * 3) * .12 + (1 - k) * 1.6, f.z); f.um.rotation.set(.12, gt * 1.6, .06); f.um.scale.setScalar(1.05 * k * (f.w < 1 ? .65 : 1) + .01); }
    if (dt > 0 && f.k === 0 && !f.rain && Math.random() < dt * 26) { const a = Math.random() * TAU, q = Math.sqrt(Math.random()) * f.r; fx.sparks(f.x + Math.sin(a) * q, .2, f.z + Math.cos(a) * q, 1, Math.random() < .5 ? 0xff7a20 : 0xffc040, 1, 8); }
    if (dt > 0 && f.rain) for (let i = 0; i < 2; i++) if (Math.random() < dt * 40) { const a = Math.random() * TAU, q = Math.sqrt(Math.random()) * f.r; fx.sparks(f.x + Math.sin(a) * q, 3.4, f.z + Math.cos(a) * q, 1, f.ult ? EC[f.ult][1] : 0x90dcff, .3, -9); } }
};
const strikeFx = e => { fx.burst(e.x, e.z, 2, .35, 0xffe060); fx.flash(e.x, 1.2, e.z, 5, .22, 0xffe890); fx.pillar(e.x, e.z, .45, 9, .24, 0xffe880, 1.4); fx.sparks(e.x, .5, e.z, 10, 0xfff0a0, 9, 8); G.bolts = (G.bolts || []).filter(b => b.t > 0); G.bolts.push({ x: e.x, z: e.z, t: .24, s: [...Array(8)].map(() => rnd(-16, 16)) }); };
const strike = e => { strikeFx(e); if (e.brk) return; e === G.boss ? hurtBoss(pow() * 1.5) : hurt(e, pow() * 1.5); };
const shakeOff = () => { if (!(G.fz > 0)) return false; G.fz -= .22; fx.sparks(G.x, 1, G.z, 6, 0xc0ecff, 7, 4); sfx('hit'); return true; };
// 殘影披風：原地留一個影子，半秒後爆開
const ghost = (x, z) => { fx.pillar(x, z, .7, 2.6, .5, 0xc040ff, 1.2); fx.mark(x, z, 1.6, 0x9030e0); later(.5, () => { nova(x, z, 2.8, pow() * gs('cape5') / 100); fx.burst(x, z, 3.6, .5, 0xc050ff); fx.sparks(x, 1, z, 22, 0xe090ff, 11, 6); sfx('boom'); }); };
// 星河披風：一次衝刺只回一次
// 夜市裝備：獅王冠撞飛、彩球披風反擊
const lionHit = e => { e.frz = Math.max(e.frz || 0, gs('hat7') * (e.el ? .5 : 1)); e.yl = G.t + gs('hat7'); fx.burst(e.x, e.z, 2.4, .35, 0xffb030); fx.sparks(e.x, 1.2, e.z, 12, 0xffe070, 10, 7); if (!(G.lg > G.t)) { G.lg = G.t + .3; sfx('gong'); } };
const pomRing = () => { const o = Math.random() * TAU; for (let i = 0; i < 8; i++) { const m = pomP.get(), a = o + i / 8 * TAU; H.push({ x: G.x + Math.sin(a) * .8, z: G.z + Math.cos(a) * .8, a, l: .75, d: pow() * gs('cape7') / 100, h: new Set, m, pl: pomP }); } fx.burst(G.x, G.z, 3.4, .5, 0xff70b0); fx.sparks(G.x, 1, G.z, 20, 0xffd23a, 10, 7); };
const starHeal = () => { if (!gs('cape6') || G.cured) return; G.cured = 1; heal(gs('cape6')); fx.sparks(G.x, 1.2, G.z, 16, 0x80f0ff, 5, 8); };
// 小天燈：會飛的東西
const flyOff = q => lanP.put(q.m);
const lamp1 = t => { FL.push({ m: lanP.get(), x: G.x, z: G.z, t: 0, e: t }); sfx('orb'); };
const stepFly = dt => {
  if (gs('charm5') && (G.lt = (G.lt ?? 2) - dt) <= 0) { const t = near(G.x, G.z, 9); if (t) { lamp1(t); G.lt = gs('charm5'); } else G.lt = .3; }
  for (const q of FL) { q.t += dt; if (mode !== 'play') return;
    { if (q.t < .45) continue; const b = bossAt(); if (!(E.includes(q.e) || q.e === b)) q.e = near(q.x, q.z, 12); if (!q.e || q.t > 5) { q.dead = 1; continue; } const dx = q.e.x - q.x, dz = q.e.z - q.z, d = Math.hypot(dx, dz) || 1; q.x += dx / d * 8 * dt; q.z += dz / d * 8 * dt; if (d < q.e.r + .6 || q.e === b && d < 2.4) { q.dead = 1; nova(q.x, q.z, 2.6, pow() * 2); fx.burst(q.x, q.z, 3.4, .5, 0xff9a30); fx.sparks(q.x, 1, q.z, 20, 0xffc060, 10, 7); sfx('boom'); } } }
  for (const q of FL) if (q.dead) flyOff(q); FL = FL.filter(q => !q.dead);
};
const dash = (x, z) => { if (cineSkip()) return;
  if (mode !== 'play' || G.dashT > 0 || G.jmp || shakeOff()) return; if (G.dCd > 0 && G.dN < 1) { if (G.dCd < .22) { G.qD = .25; G.qx = x; G.qz = z; } else deny('dash'); return; } G.qD = 0; let l = Math.hypot(x, z); if (l < .1) { x = Math.sin(G.a); z = Math.cos(G.a); l = 1; } G.dx = x / l; G.dz = z / l; G.dashT = .2; G.dN--; if (G.dCd <= 0) G.dCd = G.dMax; G.dh = new Set; G.dashed++; G.nx = st('night') ? 1 : 0; G.fcd = 0; G.cured = 0; if (G.day?.rule === 'dash') { blast(G.x, G.z, 2.5, pow() * 1.6, 0x50b0ff, 7); if (mode !== 'play') return; } if (gs('cape5')) ghost(G.x, G.z); sfx('dash'); puff(G.x, .5, G.z, 8, 0xdfeeff, 4, 1.5); fx.burst(G.x, G.z, 2.2, .35, 0x3898ff); fx.sparks(G.x, .7, G.z, 14, 0x60c0ff, 12, 2, Math.atan2(-G.dx, -G.dz), 1.3); };
// 怪最多的那一團
const crowd = () => { let b = null, m = -1e9; const L = E.filter(e => e.born <= .2 && Math.hypot(e.x - G.x, e.z - G.z) < 11), k = bossAt(); for (const e of k ? [...L, k] : L) { let s = -Math.hypot(e.x - G.x, e.z - G.z) * .22 + (e === k ? 2 : 0); for (const o of L) if (Math.hypot(o.x - e.x, o.z - e.z) < 3) s++; if (s > m) { m = s; b = e; } } return b; };
const deny = i => { const c = $(i).classList; c.remove('no'); void $(i).offsetWidth; c.add('no'); };
// 冷卻：修行和銅鈴鐺先算，大龍捲每級再少 7%。最短 5.5 秒（0.44 從 8 秒改 9 秒、最短 4.6 改 5.5：絕招帶屬性後太強）
const TCD = 9, TCMIN = 5.5, tornLife = l => 2.6 + .25 * l, tornCd = l => Math.max(TCMIN, TCD * (1 + tv('torn') / 100 - (gs('charm0') + pk('fort')) / 100 - (st('sea', 2) ? .06 : 0) - (G.g.w === 'fan0' ? .1 : 0)) * (1 - .07 * l));
const castCooldown = l => tornCd(l) * (G.day?.rule === 'torn' ? .42 : 1);
function cooldownHint() {
  const l = u('torn'), a = castCooldown(l).toFixed(1), b = castCooldown(l+1).toFixed(1);
  return `<small class="coolHint">冷卻 ${a===b ? b+' 秒（已達下限）' : a+' → '+b+' 秒'}</small>`;
}
const torn = () => { if (cineSkip()) return; if (G.plaza) return emote(0); if (mode !== 'play' || G.jmp || shakeOff()) return; if (G.tCd > 0) { if (G.tCd < .6) G.qT = .65; else deny('torn'); return; } G.qT = 0; G.up2 = 1; const l = u('torn'), t = crowd(), a = t ? Math.atan2(t.x - G.x, t.z - G.z) : G.a, far = t ? clamp(Math.hypot(t.x - G.x, t.z - G.z) - 1.5, 1, 3) : 1.5; G.sq = 1; if (G.he === 'feng') { const c = EC[el()] || fx.tornCol(l); fx.burst(G.x, G.z, 2.6, .45, c[0]); fx.flash(G.x + Math.sin(a) * far, 1.2, G.z + Math.cos(a) * far, 7, .35, c[1]); fx.sparks(G.x + Math.sin(a) * far, .3, G.z + Math.cos(a) * far, 22, c[1], 8, 10); } G.tMax = G.tCd = castCooldown(l); G.torned++; G.uk = G.kills; if (G.g.w === 'fan0') { G.wnd = G.t + 4; fx.sparks(G.x, 1, G.z, 16, 0xd8ff90, 7, 8); } if (gs('fan6')) G.mo = G.t + 4; if (gs('cape9')) G.cl = G.t + gs('cape9'); if (st('boom')) volley8(G.x, G.z, 8, pow() * .9); if (st('rail')) { trainGo(G.x, G.z, a, 0, 1); sfx('train'); } if (st('sea')) { nova(G.x, G.z, 5, pow() * 1.5); spout(G.x, G.z, 3); sfx('wave'); if (mode !== 'play') return; } CAST[G.he](l, a, far, t); if (mode !== 'play') return; if (gs('charm7')) { const q = near(G.x, G.z, 9) || { x: G.x + Math.sin(a) * 4, z: G.z + Math.cos(a) * 4 }; for (const o of [0, 1]) PO.push({ x0: G.x, z0: G.z, x: q.x + o * rnd(-1.8, 1.8), z: q.z + o * rnd(-1.8, 1.8), t: -o * .15, n: 0, m: poP.get(), pw: gs('charm7') / 200 }); } if (gs('charm6')) { for (const e of E) if (Math.hypot(e.x - G.x, e.z - G.z) < 14) e.slow = Math.max(e.slow, gs('charm6')); fx.burst(G.x, G.z, 12, .9, 0xffd070); } shake = Math.max(shake, .15); };
const shot = (x, z, a, s, d, c, r = .3) => { const m = shotP.get(); m.children[0].material.color.set(c); m.children[1].material.color.set(c); m.scale.setScalar(r / .3); B.push({ x, z, vx: Math.sin(a) * s, vz: Math.cos(a) * s, d, r, l: 3.6, m }); };
const zone = (x, z, r, t, d, fn) => { const m = zoneP.get(); m.position.x = x; m.position.z = z; m.scale.setScalar(1); m.children[0].scale.setScalar(r); m.children[2].scale.setScalar(r); const o = { x, z, r, t, T: t, d, fn, m }; Z.push(o); return o; };
const line = (x, z, a, len, t) => { const zz = { }; const m = lineP.get(); m.position.x = x; m.position.z = z; m.rotation.y = a; m.children[0].scale.set(.9, 1, len); Object.assign(zz, { x, z, a, len, t, T: t, m, line: 1 }); Z.push(zz); return zz; };

/* ---------- 夜市：打得壞的東西 ---------- */
// 風刃、龍捲風、衝刺、彈珠怪、舞獅燈都能打壞。鞭炮桶破了會炸，過一陣子補一桶
let BK = []; const BKK = { cart: { r: 1.15, hp: 4, c: 0xffc878 }, crate: { r: .6, hp: 2, c: 0xd89a58 }, lampB: { r: .4, hp: 1, c: 0xff9a40 }, boomB: { r: .55, hp: 1, c: 0xff5030 } };
const pomP = pool(() => { const m = make.pom(); S.add(m); return m; }), bkP = {}, bkPool = k => bkP[k] ||= pool(() => { const m = make[k](); m.children.forEach(c => { c.receiveShadow = true; if (k === 'lampB') c.castShadow = false; }); S.add(m); return m; });
const offSolid = s => { const i = solids.indexOf(s); if (i >= 0) solids.splice(i, 1); };
const propsOff = () => { for (const o of BK) { if (!o.dead) bkPool(o.k).put(o.m); offSolid(o.s); } BK = []; };
const putProp = o => { o.dead = 0; o.hp = BKK[o.kk].hp; o.fl = 0; o.up = 0; o.m = bkPool(o.k).get(); o.m.position.set(o.x, 0, o.z); o.m.rotation.set(0, o.a, 0); solids.push(o.s); };
const propsOn = () => { propsOff(); if (world.id !== 3) return; for (const [x, z, k, a] of STALLS) { const kk = k.startsWith('cart') ? 'cart' : k, r = BKK[kk].r, o = { x, z, k, kk, a, r, s: [x, z, r] }; putProp(o); o.up = 1; BK.push(o); } };
const refill = () => { for (const o of BK) if (o.dead && Math.hypot(G.x - o.x, G.z - o.z) > o.r + 1) putProp(o); };
const hitProp = (o, n = 1) => { if (o.dead) return; o.hp -= n; o.fl = 1; const D = BKK[o.kk]; if (o.hp > 0) { sfx('wood'); puff(o.x, 1, o.z, 5, D.c, 4, 4); return; }
  o.dead = 1; bkPool(o.k).put(o.m); offSolid(o.s); G.broke = (G.broke || 0) + 1;
  if (o.kk === 'boomB') { o.rt = G.t + 14; zone(o.x, o.z, 3, .65, 14).bang = 1; sfx('warn'); fx.sparks(o.x, 1, o.z, 14, 0xffe080, 6, 8); return; }
  const big = o.kk === 'cart'; sfx('wood'); puff(o.x, .9, o.z, big ? 26 : 12, D.c, big ? 8 : 5, big ? 7 : 5, big ? 1.5 : 1); if (big) { puff(o.x, 1.8, o.z, 14, [0xff5040, 0x30c0b8, 0xffb030, 0xff70b0][+o.k[4]], 8, 7, 1.4); shake = Math.max(shake, .15); } fx.burst(o.x, o.z, big ? 3 : 1.8, .4, D.c, .8); fx.sparks(o.x, 1, o.z, big ? 16 : 7, D.c, 8, 7);
  const q = Math.random(); if (q < (big ? .5 : .14)) orb(o.x, o.z, 1); if (big) for (let i = 0; i < 3; i++) orb(o.x + rnd(-.7, .7), o.z + rnd(-.7, .7), 0); else if (q > .7) orb(o.x, o.z, 0); };
const bang = z => { fx.burst(z.x, z.z, 5.4, .55, 0xff7a30); fx.flash(z.x, 1.2, z.z, 9, .3, 0xffb050); fx.pillar(z.x, z.z, 1.3, 8, .5, 0xffa040); fx.sparks(z.x, .8, z.z, 34, 0xffd060, 15, 10); puff(z.x, .6, z.z, 24, 0xff5a40, 10, 7, 1.3); fx.mark(z.x, z.z, 2.6, 0xff7030); wob(z.x, 1, z.z, 1.2); shake = Math.max(shake, .4); sfx('boom');
  for (const e of [...E]) { const d = Math.hypot(e.x - z.x, e.z - z.z); if (e.born <= 0 && d < 4 + e.r) hurt(e, 60 + 22 * G.lit, (e.x - z.x) / (d || 1) * 10, (e.z - z.z) / (d || 1) * 10); } for (const o of [...BK]) if (!o.dead && Math.hypot(o.x - z.x, o.z - z.z) < 3 + o.r) hitProp(o, 9);
  const b = G.boss; if (b && b.hit && Math.hypot(b.x - z.x, b.z - z.z) < 5.6) { if (b.shd > 0) crack(b.li ? 3 : 2); else { hurtBoss(170, 1); if (mode === 'play' && b.li && b.st !== 'charge') b.dizzy = Math.max(b.dizzy, 1.2); } } };
const nearProp = () => { let q = 2.4, b = null; for (const o of BK) if (!o.dead && o.kk !== 'boomB') { const d = Math.hypot(o.x - G.x, o.z - G.z) - o.r; if (d < q) { q = d; b = o; } } return b && { x: b.x, z: b.z, brk: 1 }; };
const stepProps = dt => { for (const o of BK) { if (o.dead) { if (o.kk === 'boomB' && G.t > o.rt && Math.hypot(G.x - o.x, G.z - o.z) > 2.4) { putProp(o); fx.burst(o.x, o.z, 1.8, .4, 0xffb040); } continue; }
    if (G.dashT > 0 && !G.dh.has(o) && Math.hypot(o.x - G.x, o.z - G.z) < o.r + 1) { G.dh.add(o); hitProp(o, 2); if (o.dead) continue; }
    for (const b of K) if (!b.vis && !b.h.has(o) && Math.hypot(o.x - b.x, o.z - b.z) < o.r + b.r * .8) { b.h.add(o); hitProp(o); if (o.dead) break; } if (o.dead) continue;
    for (const t of X) if (!(o.tk > G.t) && Math.hypot(o.x - t.x, o.z - t.z) < o.r + t.r * .8) { o.tk = G.t + .3; hitProp(o); if (o.dead) break; } } };
const drawProps = dt => { for (const o of BK) { if (o.dead) continue; o.up = Math.min(1, o.up + dt * 3); o.fl = Math.max(0, o.fl - dt * 3.5); o.m.visible = true; o.m.scale.setScalar(o.up < 1 ? .2 + .8 * ease(o.up) : 1); o.m.rotation.z = Math.sin(o.fl * 16) * .13 * o.fl; } };
/* ---------- 蜂炮：炮城和沖天炮 ---------- */
// RK 是沖天炮：own=1 是自己人（炮城被打轉頭、裝備、夥伴），會撞怪；hm=1 會自己追敵人
let RK = [], FO = []; const rkP = pool(() => { const m = make.rocketM(); S.add(m); return m; }), foP = pool(() => { const m = make.fortb(); S.add(m); return m; });
const rocket = (x, z, a, s, d, own = 0, hm = 0, l = 1.9) => { if (RK.length > 110) return; RK.push({ x, z, a, s, d, own, hm, l, m: rkP.get() }); };
const rkOff = () => { RK.forEach(k => rkP.put(k.m)); RK = []; for (const o of FO) foP.put(o.m); FO = []; };
const fortsOn = () => { rkOff(); if (world.id !== 6) return; FORTS.forEach(([x, z], i) => { const o = { x, z, a: Math.atan2(-x, -z), i, st: 0, t: 0, fl: 0, m: foP.get() }; o.ta = o.a; o.m.position.set(x, 0, z); FO.push(o); }); };
// 點火：先冒煙 1.5 秒，畫出三條線。這時打它一下就轉頭
const lightFort = o => { if (o.st) return; o.st = 1; o.t = 1.5; o.own = 0; o.ta = Math.atan2(G.x - o.x, G.z - o.z); o.ln = [-.3, 0, .3].map(q => line(o.x, o.z, o.ta + q, 15, 1.5)); sfx('fuse'); };
const turnFort = o => { if (o.st !== 1 || o.own) return; o.own = 1; o.t = .45; for (const l of o.ln) l.t = 0; const b = bossAt() || G.boss?.hit && G.boss, c = b || crowdAt(o); o.ta = c ? Math.atan2(c.x - o.x, c.z - o.z) : Math.atan2(o.x - G.x, o.z - G.z); fx.burst(o.x, o.z, 2.6, .4, 0x60c8ff); fx.sparks(o.x, 1.5, o.z, 14, 0x90e0ff, 8, 7); num(o.x, 3.2, o.z, '轉頭！', '#90e8ff', 1); sfx('gong'); };
const crowdAt = o => { let b = null, m = 0; for (const e of E) { if (e.born > 0 || Math.hypot(e.x - o.x, e.z - o.z) > 16) continue; const n = E.filter(q => Math.hypot(q.x - e.x, q.z - e.z) < 3).length; if (n > m) { m = n; b = e; } } return b; };
const nearFort = () => { let q = 3.4, b = null; for (const o of FO) if (o.st === 1 && !o.own) { const d = Math.hypot(o.x - G.x, o.z - G.z) - 1; if (d < q) { q = d; b = o; } } return b && { x: b.x, z: b.z, brk: 1 }; };
const stepForts = dt => {
  if (G.map === 6 && FO.length) { G.foT = (G.foT ?? 6) - dt; if (G.foT <= 0) { G.foT = (G.boss ? G.boss.shd > 0 ? 4 : 6.5 : rnd(8, 10) - G.lit * .5); const L = FO.filter(o => !o.st && Math.hypot(o.x - G.x, o.z - G.z) < 16).sort((a, b) => Math.hypot(a.x - G.x, a.z - G.z) - Math.hypot(b.x - G.x, b.z - G.z)); if (L.length) lightFort(L[Math.random() * Math.min(2, L.length) | 0]); G.foN = (G.foN || 0) + 1; if (G.foN < 3) msg('炮城點火了！', '打它一下，會轉頭射怪', 2.4); } }
  for (const o of FO) { o.fl = Math.max(0, o.fl - dt * 4); let q = Math.atan2(Math.sin(o.ta - o.a), Math.cos(o.ta - o.a)); o.a += q * Math.min(1, dt * (o.own ? 14 : 6)); if (!o.st) continue; o.t -= dt;
    if (o.st === 1) { if (Math.random() < dt * 30) { fx.sparks(o.x - .8, 2.8, o.z, 1, 0xffe080, 3, 4); puff(o.x, 2.4, o.z, 1, 0xd8d0e0, 1.5, 3); }
      if (!o.own) { let hit = G.dashT > 0 && Math.hypot(o.x - G.x, o.z - G.z) < 2.2; for (const b of K) if (!b.vis && Math.hypot(o.x - b.x, o.z - b.z) < 1.2 + b.r * .8) hit = 1; for (const t of X) if (Math.hypot(o.x - t.x, o.z - t.z) < 1 + t.r * .8) hit = 1; if (hit) { o.fl = 1; turnFort(o); } }
      if (o.t <= 0) { if (o.own) { const c = bossAt() || G.boss?.hit && G.boss || crowdAt(o); if (c) o.ta = Math.atan2(c.x - o.x, c.z - o.z); } o.st = 2; o.n = 0; o.t = 0; sfx('boom'); shake = Math.max(shake, .15); } }
    else if (o.st === 2 && o.t <= 0) { const n = o.own ? 14 : 8; for (let i = 0; i < 2 && o.n < n; i++, o.n++) rocket(o.x + Math.sin(o.ta) * 1.1, o.z + Math.cos(o.ta) * 1.1, o.ta + rnd(-.36, .36), rnd(13, 16), o.own ? 30 + 12 * G.lit : 6, o.own); sfx('dash'); o.t = .11; if (o.n >= n) { o.st = 0; o.own = 0; } } }
  for (const k of [...RK]) { k.l -= dt; if (k.hm) { const e = k.l < 1.75 && near(k.x, k.z, 12); if (e) { const q = Math.atan2(e.x - k.x, e.z - k.z) - k.a; k.a += Math.atan2(Math.sin(q), Math.cos(q)) * Math.min(1, dt * 9); } } k.x += Math.sin(k.a) * k.s * dt; k.z += Math.cos(k.a) * k.s * dt; let hit = k.l <= 0 || Math.hypot(k.x, k.z) > RAD + 2;
    if (!hit && k.own) { for (const e of E) if (e.born <= 0 && e.hp > 0 && Math.hypot(e.x - k.x, e.z - k.z) < e.r + .45) { hurt(e, k.d, Math.sin(k.a) * 5, Math.cos(k.a) * 5); hit = 1; break; } const b = G.boss; if (!hit && b && b.hit && Math.hypot(b.x - k.x, b.z - k.z) < 2.2) { hit = 1; if (b.shd > 0) { if (!k.hm && (b.rkn = (b.rkn || 0) + 1) % 4 === 0) crack(1); } else hurtBoss(k.d * (k.hm ? 1 : 1.2)); if (mode !== 'play') return; } }
    else if (!hit) { if (Math.hypot(k.x - G.x, k.z - G.z) < .75 && G.inv <= 0 && G.dashT <= 0) { harm(k.d * (1 - gs('capea') / 100)); hit = 1; if (mode !== 'play') return; } else for (const e of E) if (e.born <= 0 && e.k !== 'bee' && e.k !== 'helm' && Math.hypot(e.x - k.x, e.z - k.z) < e.r + .3) { hurt(e, 14, Math.sin(k.a) * 4, Math.cos(k.a) * 4); hit = 1; break; } }
    if (hit) { fx.burst(k.x, k.z, 1.5, .3, k.own ? 0x70d0ff : 0xffb040, .8); fx.sparks(k.x, .9, k.z, 6, [0xffe070, 0xff7a5a, 0x80e0ff, 0xff80c0][Math.random() * 4 | 0], 8, 6); rkP.put(k.m); RK.splice(RK.indexOf(k), 1); } } };
const drawForts = () => { for (const o of FO) { const q = o.st === 1 ? 1 : 0; o.m.visible = true; o.m.rotation.y = o.a; o.m.rotation.z = Math.sin(gt * 45) * .025 * q + Math.sin(o.fl * 14) * .12 * o.fl; o.m.scale.setScalar(1 + .04 * q * Math.sin(gt * 22)); } for (const k of RK) { k.m.visible = true; k.m.position.set(k.x, .95, k.z); k.m.rotation.y = k.a; k.m.scale.setScalar(k.own ? 1.15 : 1.05); if (Math.random() < .25) fx.sparks(k.x - Math.sin(k.a) * .5, .95, k.z - Math.cos(k.a) * .5, 1, k.own ? 0x80d8ff : 0xffb850, 1.5, 2); } };
const volley8 = (x, z, n, d) => { for (let i = 0; i < n; i++) rocket(x, z, i / n * TAU + rnd(-.1, .1), 12, d, 1, 1); sfx('dash'); };
/* ---------- 林鐵：小火車 ---------- */
// TRN：x,z,a 是軌道中點和方向（和 line() 一樣，sin 是 x、cos 是 z），p 是車頭位置，w 是出發前的預告。own=1 是自己人（套裝叫來的），不撞小風
let TRN = []; const TL = 9.8, trnP = pool(() => { const m = make.train(); S.add(m); return m; });
const trainGo = (x, z, a, w = 1.8, own = 0) => { const t = { x, z, a, w, own, p: own ? -7 : -46, v: own ? 22 : 34, h: new Set, m: trnP.get(), end: own ? 20 : 44 }; t.m.visible = false; TRN.push(t); if (!own) { const l = line(x - Math.sin(a) * 23, z - Math.cos(a) * 23, a, 46, w + .55); l.wd = 2.7; l.m.children[0].scale.x = 2.7; sfx('train'); } return t; };
const trainOff = () => { for (const t of TRN) trnP.put(t.m); TRN = []; };
const railGo = i => { const q = RAILS[i]; if (q) trainGo(q[0], q[1], Math.PI / 2 * (Math.random() < .5 ? 1 : -1)); };
const stepTrain = dt => {
  if (G.map === 5) { G.trT = (G.trT ?? 7) - dt; if (G.trT <= 0 && !G.boss) { G.trT = rnd(8.5, 11) - G.lit * .7; railGo(G.trI = 1 - (G.trI ?? (Math.random() < .5 ? 1 : 0))); G.trN = (G.trN || 0) + 1; if (G.trN < 3) msg('小火車來了！', '離開軌道，引怪去給它撞', 2.2); } }
  for (const t of [...TRN]) {
    if (t.w > 0) { t.w -= dt; continue; } t.p += t.v * dt; const X = Math.sin(t.a), Y = Math.cos(t.a);
    const on = (o, r) => { const k = (o.x - t.x) * X + (o.z - t.z) * Y; return k < t.p + .6 && k > t.p - TL && Math.abs((o.x - t.x) * Y - (o.z - t.z) * X) < 1 + r; };
    const side = o => ((o.x - t.x) * Y - (o.z - t.z) * X) >= 0 ? 1 : -1;
    if (Math.random() < dt * 18) puff(t.x + X * (t.p - .7), 2.6, t.z + Y * (t.p - .7), 1, 0xf0f4ff, 1.5, 3, 1.4);
    if (!t.own && !t.h.has(G) && G.inv <= 0 && G.dashT <= 0 && on(G, .4)) { t.h.add(G); harm(17); if (mode !== 'play') return; const q = side(G); G.x += Y * q * 1.6; G.z -= X * q * 1.6; }
    for (const e of [...E]) if (e.born <= 0 && !t.h.has(e) && on(e, e.r)) { t.h.add(e); const q = side(e); fx.burst(e.x, e.z, 2.6, .35, 0xffb050); hurt(e, t.own ? pow() * 2.6 : 70 + 26 * G.lit, X * 12 + Y * q * 9, Y * 12 - X * q * 9); }
    const b = G.boss; if (b && b.hit && !t.h.has(b) && on(b, 1.9)) { t.h.add(b); fx.burst(b.x, b.z, 5, .5, 0xffb050); fx.sparks(b.x, 1.5, b.z, 30, 0xffe080, 14, 8); sfx('boom'); shake = Math.max(shake, .4); if (b.shd > 0) crack(t.own ? 1 : 3); else { hurtBoss(t.own ? pow() * 2.6 : 190, 1); if (mode === 'play' && !t.own && b.wd) b.dizzy = Math.max(b.dizzy, 1.4); } if (mode !== 'play') return; }
    if (t.p > t.end + TL) { trnP.put(t.m); TRN.splice(TRN.indexOf(t), 1); }
  } };
const drawTrain = () => { for (const t of TRN) { t.m.visible = t.w <= 0; if (!t.m.visible) continue; const X = Math.sin(t.a), Y = Math.cos(t.a), s = t.own ? Math.min(1, (t.p + 7) / 3, Math.max(.01, (t.end + TL - t.p) / 4)) : 1; t.m.position.set(t.x + X * t.p, Math.abs(Math.sin(t.p * 1.3)) * .05, t.z + Y * t.p); t.m.rotation.y = t.a; t.m.scale.setScalar(Math.max(.01, s)); } };
/* ---------- 海港：潮水 ---------- */
// 一輪 25 秒：乾 12、漲 3、滿 7、退 3。水位 uTide，泡在水裡會變慢（木棧台和衝刺不受影響）
const TD_ = [12, 15, 22, 25], tideAt = t => { t %= 25; return t < 12 ? 0 : t < 15 ? ease((t - 12) / 3) : t < 22 ? 1 : 1 - ease((t - 22) / 3); };
const stepTide = dt => { if (G.map !== 4) return; const a = (G.tdT ??= 2), b = G.tdT = a + dt, was = a % 25, now = b % 25; uTide.value = tideAt(b);
  if (was < 10.5 && now >= 10.5) { G.tdN = (G.tdN || 0) + 1; if (G.tdN < 4) msg('要漲潮了！', '站到木棧台上，泡水會變慢', 2.2); sfx('wave'); }
  if (was < 22 && now >= 22 && G.tdN < 3) msg('退潮了', '', 1); };
const spout = (x, z, r, c = 0x40d0e0) => { fx.pillar(x, z, r * .55, 5.5, .55, c); fx.burst(x, z, r * 1.15, .45, c); fx.sparks(x, .5, z, 9, 0xc8f8ff, 6, 9); puff(x, .5, z, 6, 0xd8fbff, 5, 7, 1.1); };
const cnP = pool(() => { const m = make.cone(); S.add(m); return m; }), root = (x, z, r, t) => { if (Math.hypot(x, z) < RAD) zone(x, z, r, t, 15).root = 1; };
const rootUp = (x, z, r) => { for (let i = 0; i < 3; i++) { const a = i * 2.1 + x; fx.pillar(x + Math.sin(a) * r * .4, z + Math.cos(a) * r * .4, .32, 2.6, .5, 0xa8743c, 1.2); } fx.burst(x, z, r * 1.2, .4, 0x90d050, .8); puff(x, .4, z, 6, 0x9a6a40, 5, 6, 1.1); fx.sparks(x, .6, z, 5, 0xa0e060, 6, 7); };
/* ---------- 燈籠王 ---------- */
const bossName = () => MAPS[G.bk ?? G.map].boss;
const bossIn = () => { E.slice().forEach(e => { puff(e.x, 1, e.z, 6, 0x8a6ad8); free(e); }); E = []; const bk = G.bk ?? G.map, q = bk === 1, th = bk === 2, li = bk === 3, dr = bk === 4, wd = bk === 5, fo = bk === 6; bA = [kingA, queenA, thunA, lionA, dragA, cedA, forA][bk]; bB = [kingB, queenB, thunB, lionB, dragB, cedB, forB][bk]; for (const m of [kingA, kingB, queenA, queenB, thunA, thunB, lionA, lionB, dragA, dragB, cedA, cedB, forA, forB]) m.visible = m === bA; kGlow.material.color.set([0xff6a20, 0x2a90ff, 0x9a50ff, 0xff5030, 0x20c8c0, 0x60c840, 0xff7a30][bk]); const a = Math.atan2(-G.x, -G.z), x = clamp(G.x + Math.sin(a) * 6, -12, 12), z = clamp(G.z + Math.cos(a) * 6 - 1, -12, 12); const bh = (G.en ? deepBossHp() : G.map ? [0, 9000, 12800, 13500, 14200, 15000, 15600][G.map] * (1 + (G.df.boss - 1) * .5) : 7200 * G.df.boss) * hell(1); G.boss = { bk, q, th, li, dr, wd, fo, sn: 0, x, z, y: 22, hp: bh, mhp: bh, st: 'in', t: 1.5, hit: false, a: 0, last: '', fl: 0, n: 0, dizzy: 0 }; kingG.visible = true; zone(x, z, 3, 1.5, 15); msgT = 0; $('msg').style.opacity = 0;
  const panel = $('boss');
  panel.dataset.map = bk;
  panel.style.setProperty('--landing','1');
  panel.style.setProperty('--strip', (bk / (MAPS.length-1) * 100) + '%');
  panel.classList.add('arrival');
  panel.querySelector('i').style.transform = 'scaleX(1)';
  $('bossPct').textContent = '100%';
  $('incoming').textContent = '即將落地，快離開紅圈';
  $('bn').textContent = bossName(); sfx('king'); setMood(2); $('boss').hidden = false; hud(); };
const hurtBoss = (d, big) => { const b = G.boss; if (!b || !b.hit || b.hp <= 0) return; if (b.shd > 0) { if (!(b.png > G.t)) { b.png = G.t + .5; num(b.x, 4.6, b.z, '盾', '#a8e4ff', 1); sfx('hit'); fx.sparks(b.x, 2, b.z + 1.6, 4, 0xb0e8ff, 7, 4); } return; } if (b.dizzy > 0) d *= 1.5; if (G.rare.drum) d *= 1.3; d *= 1 + (gs('hat2') + pk('king')) / 100 + (st('king', 2) ? .08 : 0); d *= bowX(b); const cr = crit(); b.lastCr = cr; if (cr) d *= critX(); b.hp -= d; b.fl = 1; num(b.x + rnd(-1, 1), 4.4, b.z, Math.round(d), b.dizzy > 0 ? '#ffb040' : cr ? '#ffd24a' : '#fff', cr || big, cr); sfx(cr ? 'cr' : HSND[G.he]); { const a = Math.atan2(G.x - b.x, G.z - b.z); fx.sparks(b.x + Math.sin(a) * 1.9, 1.6, b.z + Math.cos(a) * 1.9, cr ? 8 : 3, cr ? 0xffd050 : 0xffb070, 9, 5, a, 2.4); if (cr) fx.flash(b.x + Math.sin(a) * 2, 2, b.z + Math.cos(a) * 2, 3.4, .16, 0xffc050); } const percent = Math.ceil(Math.max(0,b.hp)/b.mhp*100)+'%';
  if ($('bossPct').textContent !== percent) $('bossPct').textContent = percent;
  if (b.hp <= 0) { b.hp = 0; b.hit = false; if (G.en) bossDown(b); else finish(true); } $('boss').querySelector('i').style.transform = `scaleX(${b.hp / b.mhp})`; };
const bossStep = dt => {
  const b = G.boss; if (!b) return; b.t -= dt; b.fl = Math.max(0, b.fl - dt * 9); if (b.dizzy > 0) b.dizzy -= dt; const dx = G.x - b.x, dz = G.z - b.z, d = Math.hypot(dx, dz) || 1, rage = b.hp < b.mhp * .5, w = rage ? .8 : 1;
  if (b.st !== 'spin' && !(b.st === 'wheel' && b.ph) && !(b.st === 'charge' && b.ph % 2) && !(b.dizzy > 0)) { let q = Math.atan2(dx, dz) - b.a; q = Math.atan2(Math.sin(q), Math.cos(q)); b.a += q * Math.min(1, dt * 4); }
  if (rage && !b.rage) { b.rage = 1; msg(`${bossName()}生氣了！`, b.q ? '暴風雪來了，跟緊她' : b.th ? '落雷變快了，別停下來' : b.li ? '他衝得更多次了，看準再閃' : b.dr ? '他潛水更多次了，水花在哪就躲開' : b.wd ? '樹根冒得更快了，別站著不動' : b.fo ? '炮火更密了，找空隙鑽' : '', 1.8); if (b.q) b.storm = 1; sfx('king'); shake = .6; ring(b.x, b.z, 1, 9, .6, b.q ? 0x3090ff : b.th ? 0x9a50ff : b.dr ? 0x20c0c8 : b.wd ? 0x70d040 : b.fo ? 0xffa030 : 0xff5020); for (const q of [-2.5, 0, 2.5]) orb(b.x + q, b.z + 3, 1); }
  if (b.q) { // 冰盾：剩 75% 和 35% 時各一次；地面結冰會慢慢退
    if (b.hit && b.st === 'walk' && !(b.dizzy > 0) && b.sn < 2 && b.hp < b.mhp * [.75, .35][b.sn]) { b.sn++; b.shd = 3; msg('冰盾！', '引雪球撞她，或用龍捲風捲', 2.6); sfx('king'); fx.burst(b.x, b.z, 5, .7, 0x40a8ff); for (const q of [-.8, .8]) spawn('snow', b.x + Math.sin(b.a + q) * 3.6, b.z + Math.cos(b.a + q) * 3.6); b.sc = 6; }
    if (b.shd > 0) { b.sc -= dt; if (b.sc <= 0) { b.sc = 6; if (E.filter(e => e.k === 'snow').length < 2) spawn('snow', b.x + Math.sin(b.a) * 3.6, b.z + Math.cos(b.a) * 3.6); } }
    if (b.frz > 0) { b.frz -= dt; uFz.value.set(b.fx, b.fzz, b.frz > 1 ? Math.min(26, uFz.value.z + dt * 22) : 26 * Math.max(0, b.frz) - 9 * (b.frz <= 0)); if (b.frz <= 0) uFz.value.z = -9; }
  }
  if (b.th) { // 雷盾：剩 70% 和 35% 時各一次；落雷一直追著小風，引去大鼓
    if (b.hit && b.st === 'walk' && !(b.dizzy > 0) && b.sn < 2 && b.hp < b.mhp * [.7, .35][b.sn]) { b.sn++; b.shd = 3; b.sc = 1.2; msg('雷盾！', G.map === 2 ? '站到大鼓旁引落雷，或用龍捲風' : '用龍捲風把盾打破', 2.8); sfx('king'); fx.burst(b.x, b.z, 5, .7, 0xa060ff); }
    b.sc = (b.sc ?? 3) - dt; if (b.hit && b.sc <= 0) { b.sc = b.shd > 0 ? 2.1 : rage ? 3.2 : 4.6; bolt(G.x + G.vx * .25, G.z + G.vz * .25, 1.7, 1.05, 17); }
  }
  if (b.li && b.hit && b.st === 'walk' && !(b.dizzy > 0) && b.sn < 2 && b.hp < b.mhp * [.72, .35][b.sn]) { b.sn++; b.shd = 3; msg('金鱗護體！', G.map === 3 ? '打破鞭炮桶炸他，或用龍捲風' : '用龍捲風把護體打破', 2.8); sfx('gong'); fx.burst(b.x, b.z, 5, .7, 0xffb030); for (const o of BK) if (o.k === 'boomB' && o.dead) o.rt = Math.min(o.rt, G.t + .5); }
  if (b.wd && b.hit && b.st === 'walk' && !(b.dizzy > 0) && b.sn < 2 && b.hp < b.mhp * [.72, .35][b.sn]) { b.sn++; b.shd = 3; b.sc = 1; msg('樹皮護體！', G.map === 5 ? '引他站到軌道上給火車撞，或用龍捲風' : '用龍捲風把護體打破', 2.8); sfx('wood'); fx.burst(b.x, b.z, 5, .7, 0x90e050); }
  if (b.wd && G.map === 5 && b.hit) { b.sc = (b.sc ?? 6) - dt; if (b.sc <= 0) { b.sc = b.shd > 0 ? 4.5 : 10; const i = Math.abs(b.z - RAILS[0][1]) < Math.abs(b.z - RAILS[1][1]) ? 0 : 1; railGo(b.shd > 0 ? i : Math.random() < .6 ? i : 1 - i); } }
  if (b.fo && b.hit && b.st === 'walk' && !(b.dizzy > 0) && b.sn < 2 && b.hp < b.mhp * [.72, .35][b.sn]) { b.sn++; b.shd = 3; b.rkn = 0; G.foT = .4; msg('鐵甲護體！', G.map === 6 ? '打冒煙的炮城，讓它轉頭轟他' : '用龍捲風把護體打破', 2.8); sfx('gong'); fx.burst(b.x, b.z, 5, .7, 0xffc050); }
  if (b.dr) { // 水泡護體：剩 72%、35% 各一次；河豚炸開或龍捲風能破
    if (b.hit && b.st === 'walk' && !(b.dizzy > 0) && b.sn < 2 && b.hp < b.mhp * [.72, .35][b.sn]) { b.sn++; b.shd = 3; b.sc = 7; msg('水泡護體！', '引河豚在他旁邊炸開，或用龍捲風', 2.8); sfx('wave'); fx.burst(b.x, b.z, 5, .7, 0x40d8e0); for (const q of [-.9, .9]) spawn('puff', b.x + Math.sin(b.a + q) * 3.6, b.z + Math.cos(b.a + q) * 3.6); }
    if (b.shd > 0) { b.sc -= dt; if (b.sc <= 0) { b.sc = 7; if (E.filter(e => e.k === 'puff').length < 2) spawn('puff', b.x + Math.sin(b.a) * 3.6, b.z + Math.cos(b.a) * 3.6); } }
  }
  if (b.st === 'in') {
    if (!calm) $('boss').style.setProperty('--landing', clamp(b.t/1.5,0,1));
    b.y = Math.max(0, 22 * Math.pow(Math.max(0, b.t) / 1.5, 2)); if (b.t <= 0) { b.y = 0; b.hit = true; $('boss').classList.remove('arrival'); land(b, 0); b.st = 'walk'; b.t = 1.4; if (mode === 'play' && !self.__stop) cineGo(b); } return; }
  if (b.st === 'walk') { if (d > 3.4) { b.x += dx / d * dt * (rage ? 2.4 : 1.8); b.z += dz / d * dt * (rage ? 2.4 : 1.8); } if (d < 2.5) harm(10); if (b.t <= 0) { const o = [...(b.q ? ['spike', 'ice8', 'fan', 'crack', ...(b.frz > 0 || G.map !== 1 ? [] : ['freeze'])] : b.th ? ['chase', 'net', 'beat', 'slam', 'crack'] : b.li ? ['charge', 'toss', 'sway', 'slam', 'crack'] : b.dr ? ['dive', 'surf', 'spout', 'bub', 'crack'] : b.wd ? ['cage', 'leaf', 'cones', 'call', 'slam', 'crack'] : b.fo ? ['rows', 'mortar', 'chain', 'wheel', 'crack'] : ['fan', 'slam', 'spin', 'crack']), ...['rain', 'wave'].slice(0, G.di)].filter(k => k !== b.last); b.st = b.last = b.n < 1 ? (b.q ? 'spike' : b.th ? 'beat' : b.li ? 'charge' : b.dr ? 'dive' : b.wd ? 'cage' : b.fo ? 'rows' : 'fan') : b.n < 2 ? (b.q ? G.map === 1 ? 'freeze' : 'ice8' : b.th ? 'net' : b.li ? 'toss' : b.dr ? 'surf' : b.wd ? 'call' : b.fo ? 'mortar' : 'slam') : b.n === 2 && G.di ? 'rain' : b.n === 3 && G.di > 1 ? 'wave' : pickR(o); b.n++; b.cb = 0; move(b, rage, w); } return; }
  if (b.st === 'fan') { if (b.t <= 0) { for (const a of b.fan) shot(b.x + Math.sin(a) * 1.8, b.z + Math.cos(a) * 1.8, a, 9, b.q ? 17 : 19, b.q ? 0xff4a9a : 0xff7a20, .45); sfx('boom'); if (rage && b.ph++ < 1) { b.t = .65; aimFan(b, rage, .5); } else rest(b, 1.3 * w); } return; }
  if (b.st === 'slam') { const q = 1 - b.t / b.T; b.x = b.sx + (b.tx - b.sx) * Math.min(1, q * 1.25); b.z = b.sz + (b.tz - b.sz) * Math.min(1, q * 1.25); b.y = Math.sin(Math.min(1, q) * Math.PI) * 8; b.hit = b.y < 3; if (b.t <= 0) { b.y = 0; b.hit = true; land(b, 28); if (rage && b.ph++ < 1) { b.t = b.T = .85; b.sx = b.x; b.sz = b.z; b.tx = G.x; b.tz = G.z; zone(b.tx, b.tz, 3.1, b.t, 0); } else { b.dizzy = 2; msg('他頭昏了，快打！', '', 1.3); rest(b, 2.1); } } return; }
  if (b.st === 'spin') { if (b.ph === 0) { if (b.t <= 0) { b.ph = 1; b.t = 2.6; b.sh = 0; b.dir = Math.random() < .5 ? 1 : -1; } } else { b.a += dt * 7; b.sh -= dt; if (b.sh <= 0) { b.sh = rage ? .17 : .21; const n = rage ? 4 : 3; b.aa = (b.aa || 0) + .27 * b.dir; for (let i = 0; i < n; i++) shot(b.x, b.z, b.aa + i / n * TAU, 5.4, 15, 0xffa030, .36); } if (b.t <= 0) rest(b, 1.4 * w); } return; }
  // 撲：瞄準一條線直衝，一路撞翻攤子；拋彩球：落地炸開成六顆；甩頭：左右甩出彩球
  if (b.st === 'charge') {
    if (b.ph % 2) { const v = 23 * dt; b.x += Math.sin(b.ca) * v; b.z += Math.cos(b.ca) * v; b.a = b.ca; const q = Math.hypot(b.x, b.z); let end = b.t <= 0; if (q > RAD - 2) { b.x *= (RAD - 2) / q; b.z *= (RAD - 2) / q; end = true; } for (const o of [...BK]) if (!o.dead && Math.hypot(o.x - b.x, o.z - b.z) < 2.2 + o.r) hitProp(o, 9); if (Math.hypot(G.x - b.x, G.z - b.z) < 2.4) harm(20); if (dt > 0 && Math.random() < .6) puff(b.x, .5, b.z, 2, 0xffd8a0, 3, 2); if (end) { shake = Math.max(shake, .3); b.ph++; if (b.ph >= (rage ? 6 : 4)) { b.dizzy = 1.7; msg('他撲空了，快打！', '', 1.2); rest(b, 1.9); } else b.t = .12; } }
    else if (b.t <= 0) { if (!b.aim) { b.aim = 1; b.ca = Math.atan2(G.x + G.vx * .2 - b.x, G.z + G.vz * .2 - b.z); b.t = rage ? .6 : .75; const z = line(b.x, b.z, b.ca, 13.5, b.t); z.wd = 3.4; z.m.children[0].scale.x = 3.4; sfx('warn'); } else { b.aim = 0; b.ph++; b.t = .55; sfx('dash'); fx.burst(b.x, b.z, 3.4, .4, 0xffa040); } } return; }
  if (b.st === 'toss') { if (b.t <= 0) { if (b.ph >= (rage ? 6 : 4)) rest(b, 1.7 * w); else { const a = Math.random() * TAU, R = b.ph % 2 ? rnd(2.4, 4) : 0; let x = G.x + G.vx * .3 + Math.sin(a) * R, z = G.z + G.vz * .3 + Math.cos(a) * R; const q = Math.hypot(x, z); if (q > RAD - 1) { x *= (RAD - 1) / q; z *= (RAD - 1) / q; } const o = zone(x, z, 1.9, 1.05, 17); o.fall = pomP.get(); o.fp = pomP; o.pop = rage ? 8 : 6; b.ph++; b.sqz = .8; sfx('warn'); b.t = rage ? .5 : .62; } } return; }
  if (b.st === 'sway') { if (b.t <= 0) { const n = rage ? 26 : 18; if (b.ph >= n) rest(b, 1.5 * w); else { if (!b.ph) b.ca = Math.atan2(G.x - b.x, G.z - b.z); const q = b.ca + Math.sin(b.ph * .52) * 1.05, c = [0xff4a4a, 0xffc22e, 0x20d0b0, 0xff70b0][b.ph % 4]; b.sw = Math.sin(b.ph * .52); shot(b.x + Math.sin(q) * 1.9, b.z + Math.cos(q) * 1.9, q, 7.4, 12, c, .4); if (rage && b.ph % 3 === 0) { const q2 = b.ca - Math.sin(b.ph * .52) * 1.05; shot(b.x + Math.sin(q2) * 1.9, b.z + Math.cos(q2) * 1.9, q2, 6.2, 12, 0xffe8b0, .4); } b.ph++; b.t = .1; if (b.ph % 6 === 1) sfx('slash'); } } return; }
  // 炮城將軍——齊射：一整排沖天炮，中間留一個洞；煙火彈：落地開花；連環炮：三條爆炸線一路炸過去；風火輪：邊轉邊放
  if (b.st === 'rows') { if (b.t <= 0) { const n = rage ? 4 : 3; if (b.ph >= n) rest(b, 1.6 * w); else { const a = Math.atan2(G.x - b.x, G.z - b.z), g = rnd(-3, 3) | 0, X = Math.cos(a), Y = -Math.sin(a); for (let i = -7; i <= 7; i++) if (Math.abs(i - g) > 1) rocket(b.x + Math.sin(a) * 1.8 + X * i * 1.15, b.z + Math.cos(a) * 1.8 + Y * i * 1.15, a, 7.6, 11, 0, 0, 2.6); b.ph++; b.sqz = .8; sfx('boom'); b.t = rage ? .85 : 1.05; } } return; }
  if (b.st === 'mortar') { if (b.t <= 0) { if (b.ph >= (rage ? 6 : 4)) rest(b, 1.6 * w); else { const a = Math.random() * TAU, R = b.ph % 2 ? rnd(2.2, 4) : 0; let x = G.x + G.vx * .3 + Math.sin(a) * R, z = G.z + G.vz * .3 + Math.cos(a) * R; const q = Math.hypot(x, z); if (q > RAD - 1) { x *= (RAD - 1) / q; z *= (RAD - 1) / q; } zone(x, z, 2.1, 1.05, 16).fw = rage ? 6 : 5; b.ph++; b.sqz = .7; sfx('warn'); b.t = rage ? .5 : .62; } } return; }
  if (b.st === 'chain') { if (b.t <= 0) { if (b.ph++ >= (rage ? 3 : 2)) rest(b, 1.6 * w); else { const a = Math.atan2(G.x + G.vx * .3 - b.x, G.z + G.vz * .3 - b.z) + (b.ph > 1 ? .28 : 0); for (const o of [-.56, 0, .56]) for (let i = 0; i < 8; i++) { const R = 2.6 + i * 1.75, x = b.x + Math.sin(a + o) * R, z = b.z + Math.cos(a + o) * R; if (Math.hypot(x, z) < RAD) zone(x, z, 1.1, .7 + i * .1, 16).fw = -1; } sfx('fuse'); b.t = rage ? 1 : 1.3; } } return; }
  if (b.st === 'wheel') { if (b.ph === 0) { if (b.t <= 0) { b.ph = 1; b.t = rage ? 2.8 : 2.4; b.sh = 0; b.dir = Math.random() < .5 ? 1 : -1; } } else { b.a += dt * 6 * b.dir; b.sh -= dt; if (b.sh <= 0) { b.sh = rage ? .2 : .25; b.aa = (b.aa || 0) + .3 * b.dir; for (let i = 0; i < 3; i++) rocket(b.x + Math.sin(b.aa + i * 2.094) * 1.8, b.z + Math.cos(b.aa + i * 2.094) * 1.8, b.aa + i * 2.094, 6, 11, 0, 0, 2.6); if (Math.random() < .4) sfx('dash'); } if (b.t <= 0) rest(b, 1.5 * w); } return; }
  // 神木爺——樹根牢籠：先圍一圈，再往中間縮，有兩個缺口要趁早走出去；飄葉：會轉彎的葉子；松果：落地炸開；叫火車：一台直接衝你站的地方
  if (b.st === 'cage') { if (b.t <= 0) { if (b.ph >= (rage ? 2 : 1)) rest(b, 1.7 * w); else { b.ph++; const x = G.x + G.vx * .2, z = G.z + G.vz * .2, o = Math.random() * TAU; for (let i = 0; i < 12; i++) if (i % 6 !== 0) { const q = o + i / 12 * TAU; root(x + Math.sin(q) * 4, z + Math.cos(q) * 4, 1.05, .7); if (i % 2) root(x + Math.sin(q) * 2.2, z + Math.cos(q) * 2.2, 1.1, 1.35); } root(x, z, 1.5, 1.85); sfx('warn'); b.t = rage ? 1.9 : 2; } } return; }
  if (b.st === 'leaf') { if (b.t <= 0) { const n = rage ? 15 : 11; if (b.ph >= n) rest(b, 1.5 * w); else { b.aa = (b.aa || 0) + .62; for (const c of [-1, 1]) { shot(b.x + Math.sin(b.aa * c) * 1.9, b.z + Math.cos(b.aa * c) * 1.9, b.aa * c, 6, 13, c > 0 ? 0x90f060 : 0xffc040, .4); B[B.length - 1].cv = c * (rage ? 1.05 : .8); } b.ph++; b.t = .16; if (b.ph % 4 === 1) sfx('slash'); } } return; }
  if (b.st === 'cones') { if (b.t <= 0) { if (b.ph >= (rage ? 6 : 4)) rest(b, 1.6 * w); else { const a = Math.random() * TAU, R = b.ph % 2 ? rnd(2.2, 4) : 0; let x = G.x + G.vx * .3 + Math.sin(a) * R, z = G.z + G.vz * .3 + Math.cos(a) * R; const q = Math.hypot(x, z); if (q > RAD - 1) { x *= (RAD - 1) / q; z *= (RAD - 1) / q; } const o = zone(x, z, 1.9, 1.05, 16); o.fall = cnP.get(); o.fp = cnP; o.pop = rage ? 6 : 5; b.ph++; b.sqz = .7; sfx('warn'); b.t = rage ? .5 : .62; } } return; }
  if (b.st === 'call') { if (b.t <= 0) { if (b.ph++ >= (rage ? 2 : 1)) rest(b, 2 * w); else { sfx('gong'); if (G.map === 5 && b.ph === 1) { railGo(0); railGo(1); } trainGo(G.x + G.vx * .3, G.z + G.vz * .3, b.ph > 1 ? rnd(-.5, .5) : Math.atan2(G.x - b.x, G.z - b.z) + rnd(.7, 1.4) * (Math.random() < .5 ? 1 : -1), 1.35); b.t = 1.7; } } return; }
  // 海龍燈——潛水：鑽進地裡追著你，水花停住的地方就是他要冒出來的地方；海浪：一排排水牆推過來；水柱：先炸腳下再炸一圈；泡泡：慢慢飄的大泡泡
  if (b.st === 'dive') {
    if (b.ph % 3 === 0) { if (b.t <= 0) { b.ph++; b.hit = false; b.t = rage ? .95 : 1.2; spout(b.x, b.z, 2.6); sfx('wave'); } }
    else if (b.ph % 3 === 1) { b.y = Math.max(-9, b.y - dt * 26); const v = Math.min(d, 9.5 * dt); b.x += dx / d * v; b.z += dz / d * v; if (dt > 0 && Math.random() < dt * 26) { puff(b.x + rnd(-1, 1), .2, b.z + rnd(-1, 1), 2, 0xd8fbff, 3, 3); if (Math.random() < .3) fx.burst(b.x, b.z, 2, .4, 0x40c8d8, .6); } if (b.t <= 0) { b.ph++; b.t = b.T = rage ? .72 : .85; zone(b.x, b.z, 3.2, b.t, 0); sfx('warn'); } }
    else { b.y = b.t < .16 ? -9 * b.t / .16 : -9; if (b.t <= 0) { b.y = 0; b.hit = true; land(b, 27); spout(b.x, b.z, 3); b.dv = (b.dv || 0) + 1; if (b.dv < (rage ? 3 : 2)) { b.ph++; b.t = .4; } else { b.dv = 0; b.dizzy = 1.8; msg('他喘不過氣，快打！', '', 1.2); rest(b, 2); } } }
    return; }
  if (b.st === 'surf') { if (b.t <= 0) { if (b.ph++ >= (rage ? 3 : 2)) rest(b, 1.6 * w); else { const a = Math.atan2(G.x - b.x, G.z - b.z) + (b.ph > 1 ? rnd(-.5, .5) : 0), X = Math.sin(a), Y = Math.cos(a); for (let i = 0; i < 5; i++) { const q = 2.8 + i * 3, l = line(b.x + X * q - Y * 13, b.z + Y * q + X * 13, a + Math.PI / 2, 26, .75 + i * .24); l.sea = 13; } sfx('warn'); b.t = rage ? 1.35 : 1.75; } } return; }
  if (b.st === 'spout') { if (b.t <= 0) { const n = rage ? 4 : 3; if (b.ph >= n) rest(b, 1.7 * w); else { const x = G.x + G.vx * .25, z = G.z + G.vz * .25, o = Math.random() * TAU; zone(x, z, 1.7, .8, 17).spt = 1; for (let i = 0; i < 6; i++) { const q = o + i / 6 * TAU; if (i !== b.ph) zone(x + Math.sin(q) * 3.7, z + Math.cos(q) * 3.7, 1.35, 1.25, 15).spt = 1; } b.ph++; sfx('warn'); b.t = rage ? 1.05 : 1.3; } } return; }
  if (b.st === 'bub') { if (b.t <= 0) { const n = rage ? 16 : 11; if (b.ph >= n) rest(b, 1.5 * w); else { b.aa = (b.aa || 0) + .55; const m = 2; for (let i = 0; i < m; i++) { const q = b.aa + i / m * TAU; shot(b.x + Math.sin(q) * 1.9, b.z + Math.cos(q) * 1.9, q, 4.4, 13, [0x60e0ff, 0xa0f4e0, 0xc0d0ff][b.ph % 3], .58); } b.ph++; b.t = .19; if (b.ph % 4 === 1) sfx('orb'); } } return; }
  // 追雷：一道接一道追著跑；雷網：平行的雷線掃兩輪；雷鼓：一圈安全一圈危險，跟著節拍進出
  if (b.st === 'chase') { if (b.t <= 0) { const n = rage ? 7 : 5; if (b.ph++ >= n) rest(b, 1.5 * w); else { bolt(G.x + G.vx * .45, G.z + G.vz * .45, 1.65, .85, 18); b.t = rage ? .36 : .46; } } return; }
  if (b.st === 'net') { if (b.t <= 0) { if (b.ph === 0) b.na = Math.random() * Math.PI; if (b.ph++ >= (rage ? 3 : 2)) rest(b, 1.5 * w); else { const a = b.na + (b.ph > 2 ? Math.PI / 2 : 0), o = b.ph % 2 ? 0 : 2.1, X = Math.cos(a), Y = -Math.sin(a); for (let i = -2; i <= 2; i++) { const q = i * 4.2 + o, l = line(G.x + X * q - Math.sin(a) * 15, G.z + Y * q - Math.cos(a) * 15, a, 30, 1.1); l.zap = 17; } sfx('warn'); b.t = 1.25; } } return; }
  if (b.st === 'beat') { if (b.t <= 0) { const R3 = [[0, 3.6], [3.6, 7.2], [7.2, 11]]; if (b.ph >= (rage ? 5 : 3)) rest(b, 1.6 * w); else { const seq = rage ? [0, 1, 0, 2, 1] : [0, 1, 2], k = seq[b.ph++]; if (b.ph === 1) { b.bx = b.x; b.bz = b.z; } annul(b.bx, b.bz, R3[k][0], R3[k][1], .95, 19); if (rage && k !== 1) annul(b.bx, b.bz, ...R3[k ? 0 : 2], .95, 19); sfx('warn'); b.t = .8; } } return; }
  // 冰柱：從她腳下一路冒到小風那邊；或圍著小風一圈，再補中間
  if (b.st === 'spike') { if (b.t <= 0) { const n = rage ? 3 : 2, a = Math.atan2(G.x + G.vx * .5 - b.x, G.z + G.vz * .5 - b.z); for (let j = 0; j < n; j++) for (let i = 0; i < 8; i++) { const q = a + (j - (n - 1) / 2) * .5, R = 2.4 + i * 1.5, x = b.x + Math.sin(q) * R, z = b.z + Math.cos(q) * R; if (Math.hypot(x, z) < RAD) zone(x, z, 1.05, .75 + i * .09, 18).ice = 1; } sfx('warn'); if (b.ph++ < (rage ? 1 : 2)) b.t = rage ? 1.1 : .8; else rest(b, 1.5 * w); } return; }
  if (b.st === 'ice8') { if (b.t <= 0) { const x = G.x, z = G.z, o = Math.random(); for (let i = 0; i < 8; i++) { const q = (i + o) / 8 * TAU; zone(x + Math.sin(q) * 2.9, z + Math.cos(q) * 2.9, 1.0, .95, 16).ice = 1; } zone(x, z, 1.7, 1.75, 18).ice = 1; sfx('warn'); if (rage && b.ph++ < 1) b.t = 2; else rest(b, 2 * w); } return; }
  if (b.st === 'freeze') { if (b.t <= 0) { b.frz = 10; b.fx = b.x; b.fzz = b.z; uFz.value.set(b.x, b.z, 0); sfx('ice'); shake = .4; wob(b.x, .5, b.z, 1.1); fx.burst(b.x, b.z, 12, 1.1, 0x50b8ff); rest(b, .9); } return; }
  // 天燈雨（困難）：一半瞄準小風，一半落在附近
  if (b.st === 'rain') { if (b.t <= 0) { if (b.sh >= (rage ? 13 : 9)) rest(b, 1.6 * w); else { const aim = b.sh++ % 2 === 0, a = Math.random() * TAU, r = aim ? 0 : rnd(2, 5); let x = G.x + G.vx * (aim ? .35 : 0) + Math.sin(a) * r, z = G.z + G.vz * (aim ? .35 : 0) + Math.cos(a) * r; const q = Math.hypot(x, z); if (q > RAD - 1) { x *= (RAD - 1) / q; z *= (RAD - 1) / q; } if (b.th) { bolt(x, z, 1.7, 1, 16); b.t = .26; return; } const o = zone(x, z, 1.8, 1, 16); if (b.q) o.ice = 1; else if (b.li) { o.fall = pomP.get(); o.fp = pomP; } else if (b.dr) o.spt = 1; else if (b.wd) { o.fall = cnP.get(); o.fp = cnP; } else if (b.fo) o.fw = -1; else o.fall = lanP.get(); b.t = .24; } } return; }
  // 火環（噩夢）：往外擴散，有一個缺口
  if (b.st === 'wave') { if (b.t <= 0) { if (b.ph++ >= (rage ? 3 : 2)) rest(b, 1.8 * w); else { const m = waveP.get(); W.push({ x: b.x, z: b.z, r: 2.6, w: 1, a: Math.atan2(G.x - b.x, G.z - b.z) + rnd(.5, 1) * (Math.random() < .5 ? 1 : -1), m }); sfx('warn'); b.t = 1.9; } } return; }
  if (b.st === 'crack') { if (b.t <= 0) { const n = rage ? 4 : 3; for (let i = 0; i < n; i++) { const a = b.a + (i - (n - 1) / 2) * 1; if (b.q && i > 1) continue; if (b.th) { if (i > 1) continue; if (!i) pair(b.x + Math.sin(b.a) * 4, b.z + Math.cos(b.a) * 4); continue; } spawn(b.q ? 'snow' : b.li ? i % 2 ? 'steam' : 'marble' : b.dr ? i % 2 ? 'puff' : 'crab' : b.wd ? i === 1 ? 'shroom' : 'glider' : b.fo ? i % 2 ? 'bee' : 'helm' : 'cracker', b.x + Math.sin(a) * 3.4, b.z + Math.cos(a) * 3.4); } rest(b, 1.7 * w); } }
};
const aimFan = (b, rage, o = 0) => { const n = rage ? 7 : 5, a = Math.atan2(G.x - b.x, G.z - b.z); b.fan = []; for (let i = 0; i < n; i++) { const q = a + (i - (n - 1) / 2 + o) * .34; b.fan.push(q); line(b.x, b.z, q, 11, b.t); } sfx('warn'); };
// 出招前的準備
const move = (b, rage, w) => { b.ph = 0; b.t = { fan: .85, slam: 1.15, spin: .7, crack: .6, rain: .8, wave: .2, spike: .35, ice8: .35, freeze: 1, chase: .4, net: .5, beat: .4, charge: .3, toss: .5, sway: .7, dive: .55, surf: .4, spout: .4, bub: .6, cage: .4, leaf: .6, cones: .5, call: .7, rows: .8, mortar: .5, chain: .5, wheel: .8 }[b.st] * w; if (b.st === 'freeze') { msg('地面要結冰了！', '會滑，提早轉彎', 1.8); sfx('king'); fx.burst(b.x, b.z, 4, .9, 0x40a8ff); } if (b.st === 'rain') { b.sh = 0; msg(b.q ? '冰錐雨！' : b.th ? '雷雨！' : b.li ? '彩球雨！' : b.dr ? '暴雨！' : b.wd ? '松果雨！' : b.fo ? '煙火雨！' : '天燈雨！', '別停在紅圈裡', 1.4); sfx('king'); } if (b.st === 'wave' && !b.sawW) { b.sawW = 1; msg(b.q ? '寒冰環！' : b.th ? '雷環！' : b.li ? '彩帶環！' : b.dr ? '浪環！' : b.wd ? '落葉環！' : b.fo ? '炮火環！' : '火環！', '從缺口走出去，或衝刺穿過', 2); } if (b.st === 'fan') aimFan(b, rage); if (b.st === 'slam') { b.sx = b.x; b.sz = b.z; b.tx = G.x; b.tz = G.z; b.T = b.t; zone(b.tx, b.tz, 3.1, b.t, 0); sfx('warn'); } if (b.st === 'spin') { sfx('warn'); zone(b.x, b.z, 2.6, b.t, 12); } if (b.st === 'crack') sfx('king'); };
// 煉獄：一招打完馬上接下一招，接完才休息
const COMBO = [{ fan: 'spin', slam: 'fan', spin: 'slam', crack: 'slam', rain: 'fan', wave: 'slam' }, { spike: 'ice8', ice8: 'fan', fan: 'spike', crack: 'ice8', rain: 'spike', wave: 'spike', freeze: 'spike' }, { chase: 'beat', beat: 'net', net: 'chase', slam: 'beat', crack: 'chase', rain: 'net', wave: 'chase' }, { charge: 'toss', toss: 'charge', sway: 'charge', slam: 'sway', crack: 'toss', rain: 'charge', wave: 'sway' }, { surf: 'spout', spout: 'surf', bub: 'spout', crack: 'surf', rain: 'bub', wave: 'surf' }, { cage: 'leaf', leaf: 'cones', cones: 'cage', call: 'leaf', slam: 'cage', crack: 'cones', rain: 'cage', wave: 'cage' }, { rows: 'chain', mortar: 'rows', chain: 'mortar', wheel: 'chain', crack: 'rows', rain: 'rows', wave: 'chain' }];
const rest = (b, t) => { if (G.di === 4 && !b.cb && !(b.shd > 0)) { const k = COMBO[b.bk][b.st]; if (k) { b.cb = 1; b.dizzy = 0; b.aim = 0; b.y = 0; b.st = b.last = k; const rage = b.hp < b.mhp * .5; move(b, rage, rage ? .8 : 1); if ((G.cbn = (G.cbn || 0) + 1) < 4) msg('連續招！', '接完才會休息', 1); fx.burst(b.x, b.z, 4.5, .5, 0xff3040); fx.sparks(b.x, 2, b.z, 18, 0xff7050, 11, 8); return; } } b.st = 'walk'; b.t = b.q ? t * .7 : b.th ? t * .75 : b.li || b.dr || b.wd || b.fo ? t * .8 : t; };
const land = (b, d) => {
  if (b.li) for (const o of [...BK]) if (!o.dead && Math.hypot(o.x - b.x, o.z - b.z) < 3.2 + o.r) hitProp(o, 9);
  const hue = b.q ? 0x5edaff : b.th ? 0xbb7aff : b.dr ? 0x40d0d8 : b.wd ? 0x80d850 : b.fo ? 0xffa040 : 0xff8a40;
  const shine = b.q ? 0xc0faff : b.th ? 0xe6c3ff : b.dr ? 0xc8fbff : b.wd ? 0xe0f8b0 : 0xffc070;
  b.sqz = 1; shake = calm ? 0 : .8; sfx('boom');
  puff(b.x, .4, b.z, 26, shine, 11, 4, 1.5);
  fx.burst(b.x, b.z, 7.5, .7, hue);
  fx.mark(b.x, b.z, 3.2, hue);
  wob(b.x, .5, b.z, 1.3);
  fx.sparks(b.x, .4, b.z, 26, shine, 17, 6); if (d && Math.hypot(G.x - b.x, G.z - b.z) < 3.1) harm(d); };

/* ---------- 流程 ---------- */
const COMP1 = [[['cloud', 5]], [['snow', 3], ['cloud', 2]], [['cloud', 3], ['frost', 2]], [['snow', 2], ['frost', 2]], [['cloud', 4], ['snow', 2]], [['snow', 3], ['frost', 2]], [['frost', 2], ['cloud', 3], ['cracker', 2]]], COMP2 = [[['cloud', 5]], [['drum', 2], ['cloud', 3]], [['spark', 2], ['cloud', 3]], [['drum', 3], ['cloud', 2]], [['spark', 2], ['drum', 2]], [['cloud', 4], ['drum', 2]], [['spark', 4], ['cloud', 2]], [['drum', 3], ['bad', 2]]], COMP0 = [[['cloud', 5]], [['cloud', 3], ['bad', 2]], [['cloud', 3], ['cracker', 3]], [['bad', 3], ['cracker', 2]], [['cloud', 5], ['bad', 2]], [['cloud', 3], ['bad', 2], ['cracker', 3]]];
const pair = (x, z) => { spawn('spark', x - 1.6, z); spawn('spark', x + 1.6, z); };
const COMP6 = [[['cloud', 5]], [['helm', 2], ['cloud', 3]], [['bee', 2], ['cloud', 3]], [['helm', 2], ['cracker', 2], ['cloud', 1]], [['bee', 2], ['helm', 2]], [['cloud', 4], ['bee', 2]], [['helm', 3], ['bad', 2]], [['bee', 3], ['cracker', 2]]];
const COMP5 = [[['cloud', 5]], [['glider', 2], ['cloud', 3]], [['shroom', 1], ['cloud', 4]], [['glider', 3], ['cloud', 2]], [['glider', 2], ['shroom', 1], ['cloud', 2]], [['cloud', 5], ['shroom', 1]], [['glider', 3], ['cracker', 2]], [['glider', 2], ['bad', 2], ['shroom', 1]]];
const COMP4 = [[['cloud', 5]], [['crab', 2], ['cloud', 3]], [['puff', 2], ['cloud', 3]], [['crab', 3], ['cloud', 2]], [['puff', 2], ['crab', 2]], [['cloud', 4], ['puff', 2]], [['crab', 3], ['bad', 2]], [['puff', 3], ['cloud', 3]]];
const COMP3 = [[['cloud', 5]], [['marble', 2], ['cloud', 3]], [['steam', 2], ['cloud', 3]], [['marble', 3], ['cloud', 2]], [['steam', 2], ['marble', 2]], [['cloud', 4], ['steam', 2]], [['marble', 3], ['cracker', 2]], [['steam', 3], ['cloud', 3]]];
const waveIn = () => { const COMP = [COMP0, COMP1, COMP2, COMP3, COMP4, COMP5, COMP6][G.map], i = G.fight, L = LAMPS[i], c = G.wave === 0 && G.lit === 0 ? COMP[0] : G.wave === 0 ? pickR(COMP.slice(1, 4)) : pickR(COMP.slice(2)); for (const [k, n] of c) for (let j = 0; j < n + (k === c[0][0] ? G.df.n : 0) + (G.lit > 0 ? 1 : 0) + (G.lit > 1 && k === 'cloud' ? 1 : 0); j++) { const a = Math.random() * TAU, r = rnd(5, 8); later(j * .12, () => spawn(k, L[0] + Math.cos(a) * r, L[1] + Math.sin(a) * r, 1)); } if (G.lit > G.el && G.wave === 1) { G.el++; const a = Math.random() * TAU, k = pickR([['cloud', 'bad'], ['cloud', 'snow', 'frost'], ['cloud', 'drum'], ['cloud', 'steam', 'marble'], ['cloud', 'crab', 'puff'], ['cloud', 'glider'], ['cloud', 'helm', 'bee']][G.map]); later(.7, () => { for (let q = 0; q < (G.di === 4 ? 2 : 1); q++) spawn(k, L[0] + Math.cos(a + q * 2.6) * 6.5, L[1] + Math.sin(a + q * 2.6) * 6.5, 1, 1); msg('菁英怪出現！', '打倒一定掉裝備', 1.8); sfx('king'); }); } if (G.day?.rule === 'elite') { const a = Math.random() * TAU; later(.9, () => { const e = spawn(pickR([['cloud', 'bad'], ['cloud', 'snow'], ['cloud', 'drum'], ['cloud', 'steam'], ['cloud', 'crab'], ['cloud', 'glider'], ['cloud', 'bee']][G.map]), L[0] + Math.cos(a) * 6.5, L[1] + Math.sin(a) * 6.5, 1, 1); e.nd = 1; e.hp = e.mhp *= .6; }); } G.wave++; G.grace = 1.4; };
const lampOn = () => { G.joy = 2; const i = G.fight, L = LAMPS[i]; G.fight = -1; G.wave = 0; G.lit++; world.zones[i].set(true); light(G.lit); puff(L[0], 2.5, L[1], 40, 0xffc850, 9, 6, 1.5); fx.burst(L[0], L[1], 13, 1.3, 0xff7a10, .8); wob(L[0], 2, L[1], 1.4); fx.pillar(L[0], L[1], 2.2, 16, 1.8, 0xff8a20, 1.1); fx.flash(L[0], 2.5, L[1], 16, .6, 0xffb050); fx.sparks(L[0], 3, L[1], 40, 0xffd070, 13, 10); shake = .4; sfx('lamp'); msg('燈塔亮了！', G.lit < 3 ? `還有 ${3 - G.lit} 座` : '有什麼東西要來了…'); heal(35 + (st('trav') ? G.mhp * .3 : 0)); O.forEach(o => o.g = 1); B.forEach(b => b.l = 0); hud(); if (!P.gid) drop(L[0] + (G.x - L[0]) * .5, L[1] + (G.z - L[1]) * .5); later(1.1, () => showPick(true)); if (G.lit === 3) later(3.2, bossIn); };
/* ---------- 無盡燈塔 ---------- */
// 一波一波來，每 5 波一隻王（三隻輪流）。打倒王點亮一座燈塔，選繼續或回家
const POOL = [['cloud', 'bad', 'cracker'], ['cloud', 'snow', 'frost'], ['cloud', 'drum', 'spark'], ['cloud', 'marble', 'steam'], ['cloud', 'crab', 'puff'], ['cloud', 'glider', 'shroom'], ['cloud', 'helm', 'bee']];
const deepHp = () => 1.5 + .34 * G.dw + .036 * G.dw * G.dw;
const deepDmg = () => 1 + .05 * Math.max(0, G.dw - 5) + .004 * Math.max(0, G.dw - 5) ** 2;
const deepBossHp = () => 7000 * (.25 + .07 * G.dw + .014 * G.dw * G.dw);
const kinds4 = () => mapOpen(6) ? 7 : mapOpen(5) ? 6 : mapOpen(4) ? 5 : mapOpen(3) ? 4 : 3, deepBossIndex = w => (G.map + w / 5 - 1) % kinds4(); // 夜市還沒開放時，先不讓舞獅燈出場
const deepWave = () => {
  const w = ++G.dw; G.dst = 'fight'; hud(); light((w - 1) / 5 * 5 % 5 * .75 + ((w - 1) / 5 | 0) * 5);
  if (w % 5 === 0) { G.dst = 'boss'; G.bk = deepBossIndex(w); msg(`第 ${w} 波`, `${bossName()}來了！`, 1.8); sfx('warn'); later(1, () => { bossIn(); if (w >= 15) later(4, () => { if (G.boss) guard(Math.min(2, w / 15 | 0)); }); }); return; }
  // 前 5 波是這張地圖的怪，之後三張地圖的怪混著來
  const L = w < 6 ? POOL[G.map] : POOL.slice(0, kinds4()).flat(), n = Math.min(16, 5 + Math.floor(w * .7)), kinds = w < 2 ? ['cloud'] : ['cloud', pickR(L.slice(1)), pickR(L.slice(1))];
  msg(`第 ${w} 波`, w === 6 ? '各地圖的怪都來了' : '', 1.3); sfx('warn');
  const a0 = Math.random() * TAU; for (let i = 0; i < n; i++) { const k = kinds[i % kinds.length], a = a0 + i / n * TAU + rnd(-.2, .2), R = rnd(6.5, 9); later(.3 + i * .11, () => k === 'spark' ? pair(...deepAt(a, R)) : spawn(k, ...deepAt(a, R), 1)); if (k === 'spark') i++; }
  if (w % 5 === 3) later(1.2, () => { guard(1); msg('菁英怪出現！', '打倒一定掉裝備', 1.6); sfx('king'); });
};
const deepAt = (a, R) => [G.x + Math.cos(a) * R, G.z + Math.sin(a) * R];
const guard = n => { for (let i = 0; i < n; i++) spawn(pickR(['cloud', 'bad', 'snow', 'drum']), ...deepAt(Math.random() * TAU, 7.5), 1, 1); };
const stepDeep = dt => {
  if (G.dst === 'rest') { if ((G.dt -= dt) <= 0) deepWave(); return; }
  if (G.dst === 'fight' && !G.late.length && !E.length) { G.dc = G.dw; G.dcT = G.t; G.dst = 'rest'; G.dt = 1.1; O.forEach(o => o.g = 1); heal(4); hud(); }
};
const bossDown = b => {
  G.boss = null; G.dc = G.dw; G.dcT = G.t; G.dst = 'camp'; G.inv = 3; kingG.visible = shield.visible = cube.visible = false; uFz.value.z = -9; uStorm.value = 0; $('storm').style.opacity = 0; $('boss').hidden = true; setMood(1); B.forEach(q => q.l = 0); W.forEach(q => q.dead = 1); Z.forEach(z => { z.d = 0; z.t = Math.min(z.t, .05); }); G.late.length = 0; for (const e of [...E]) { die(e); }
  sfx('win'); slow = .5; later(.5, () => slow = 1); shake = .6; puff(b.x, 2.5, b.z, 40, 0xffd060, 11, 7, 1.5); fx.burst(b.x, b.z, 12, 1.4, 0xffc040); fx.pillar(b.x, b.z, 3, 18, 2, 0xffc860, 1.2); fx.sparks(b.x, 3, b.z, 40, 0xffd070, 12, 9); G.joy = 2.4; heal(G.mhp * (st('trav') ? .6 : .3)); O.forEach(o => o.g = 1);
  light((G.dw / 5 - 1) * 5 + 4); if (G.lit < 3) { const i = G.lit++, L = LAMPS[i]; world.zones[i].set(true); fx.burst(L[0], L[1], 13, 1.3, 0xff7a10, .8); fx.pillar(L[0], L[1], 2.2, 16, 1.8, 0xff8a20, 1.1); } else world.sky.forEach(s => { s.visible = true; });
  drop(G.x + 1.6, G.z - .6, G.dw % 10 ? 1 : 2); msg(`${bossName()}恢復笑容！`, `撐過 ${G.dw} 波了`, 2.4); hud(); later(2.6, camp);
};
// 休息站預估使用目前裝備。真正結算仍在拾取地上的裝備後執行。
const keepLuck = full => Math.round(full * KEEP / 10);
const deepPayout = wave => deepLuck(wave, G.map, gs('charm3'));
function showCampInfo() {
  const wave = G.dc, next = wave + 5, full = deepPayout(wave);
  const best = P.deep[G.map];
  $('cpMap').innerHTML = choiceIcon('lan') + MAPS[G.map].name + ' · 無盡休息站';
  $('cpt').textContent = `第 ${wave} 波通關！`;
  $('cpBest').textContent = wave > best ? '✦ 新紀錄' : `最佳 ${best} 波`;
  $('cpFull').textContent = '＋' + full + ' 福氣';
  $('cpLoss').textContent = '＋' + keepLuck(full) + ' 福氣';
  $('cpKeep').textContent = `保留 ${KEEP} 成`;
  const nextBoss = MAPS[deepBossIndex(next)].boss;
  $('routeNext').innerHTML = `<span>第 ${next} 波 · ${nextBoss}</span><strong>通關回家 ＋${deepPayout(next)} 福氣</strong>`;
  $('cpTip').textContent = (Object.keys(RARE).some(k => !G.rare[k]) ? '繼續可先選一件寶物。' : '寶物已集滿。') + '福氣依目前裝備估算。';
  $('cpn').textContent = `挑戰第 ${wave+1} 波`;
  $('camp').hidden = false;
  $('cpi').scrollTop = 0;
  $('cpn').focus({preventScroll:true});
}
const camp = () => {
  if (mode !== 'play') return; mode = 'camp'; joy = null; aux.clear(); inp.on = false; inp.x = inp.z = 0; msgT = 0; $('msg').style.opacity = 0; G.pickAt = performance.now();
  showCampInfo();
};
const campGo = on => { if (mode !== 'camp' || performance.now() - G.pickAt < 350) return; $('camp').hidden = true; if (!on) return finish(true); mode = 'play'; G.dst = 'rest'; G.dt = 1.5; G.inv = Math.max(G.inv, 1); showPick(true); };
$('cpn').onclick = () => campGo(true); $('cph').onclick = () => campGo(false);
function showReport(visible) {
  $('end').classList.toggle('photo', !visible);
  $('viewScene').textContent = visible ? '看合照' : '回結算';
  $('viewScene').setAttribute('aria-expanded', String(visible));
}
$('viewScene').onclick = () => showReport($('end').classList.contains('photo'));
const finish = (win, retired = false) => {
  if (mode === 'end') return; mode = 'end'; $('toRank').hidden = true; G.win = win; for (const i of ['dash', 'torn', 'tip']) $(i).hidden = true; $('boss').hidden = true; inp.x = inp.z = 0; joy = null; setMood(win ? 1 : 0); Z.forEach(z => z.t = 0); B.forEach(b => b.l = 0);
  if (win && G.en) { sfx('win'); fx.pillar(G.x, G.z, 2.4, 16, 1.8, 0xffc860, 1.2); fx.burst(G.x, G.z, 9, 1.1, 0xffc040); G.joy = 3; msg('平安回家！', '', 2); }
  else if (win) { sfx('win'); slow = .35; shake = .8; bA.visible = false; bB.visible = true; shield.visible = false; uStorm.value = 0; $('storm').style.opacity = 0; G.boss.y = 0; G.boss.a = 0; const b = G.boss; puff(b.x, 2.5, b.z, 60, 0xffd060, 12, 8, 1.6); fx.burst(b.x, b.z, 14, 1.6, 0xffc040); if (calm) fx.pillar(b.x, b.z, 3.4, 20, 2.4, 0xffc860, 1.2); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; fx.flash(b.x + Math.sin(a) * 5, 5, b.z + Math.cos(a) * 5, 6, 1 + i * .2, [0xff6a9a, 0xffd050, 0x60c0ff][i % 3]); fx.sparks(b.x + Math.sin(a) * 5, 5, b.z + Math.cos(a) * 5, 26, [0xff6a9a, 0xffd050, 0x60c0ff][i % 3], 9, 8); } E.slice().forEach(die); light(4); cine.d = VW / VH < .8 ? 15 : 11; cine.a = cineAng(b, cine.d); world.sky.forEach(s => { s.visible = true; s.position.y = -2 - s.dl * 2; }); msg(`${MAPS[G.map].name}亮起來了！`, `${MAPS[G.map].boss}變回好朋友`, 3); } else { sfx('lose'); slow = .5; msg(retired ? '本次冒險結束' : `${HERO[G.he].n}累倒了…`, '', 1.6); }
  const tm = `${G.t / 60 | 0}:${String(G.t % 60 | 0).padStart(2, '0')}`;
  $('end').style.setProperty('--strip', (G.map / (MAPS.length-1) * 100) + '%');
  showReport(true);
  $('viewScene').hidden = !win || G.en;
  $('trip').innerHTML = `<span>${MAPS[G.map].name} ・ ${G.df.name}</span><span id="tripLamps" role="img" aria-label="點亮 ${G.lit} 座燈塔">${$('lamps').innerHTML}</span>`;
  [...$('tripLamps').children].forEach((lamp,i) => lamp.className = i < G.lit ? 'on' : '');
  $('et').textContent = win ? '燈火重燃！' : retired ? '冒險結束' : G.boss ? '再戰一次！' : `${HERO[G.he].n}累了，歇一歇`;
  $('ew').textContent = win ? `${MAPS[G.map].boss}恢復笑容，村民都回來了。` : G.boss ? `${MAPS[G.map].boss}還剩 ${Math.ceil(G.boss.hp / G.boss.mhp * 100)}% 生命` : `已點亮 ${G.lit} / 3 座燈塔`;
  if (G.en) { $('et').textContent = win ? '滿載而歸！' : retired ? '冒險結束' : '再戰一次！'; $('ew').textContent = `撐過 ${G.dc} 波${G.dc < G.dw ? `，在第 ${G.dw} 波${retired ? '離開' : '倒下'}` : ''}。`; }
  $('es').innerHTML = `<div><b>${tm}</b>時間</div><div><b>${G.kills}</b>打倒</div><div><b>Lv ${G.lv}</b>等級</div>`;
  // 地上沒撿的一起帶走，打贏王再多一件好的
  const s0 = P.stone; DR.forEach(d => { loot(d.it); dropOff(d); }); DR = []; const dayFirst = G.day && win && G.day.k === dayKey() && !dayNow().w; if (win && !G.en) { loot(roll(G.map, dropLuck() + .8, dayFirst || G.di === 4 ? 2 : 1, true, P.dex, G.di)); }
  winStone(G.en ? Math.floor(G.dc / 5) : win ? 1 + Math.floor((G.hl - 1) / 3) : 0); G.stn = P.stone - s0;
  lootUI();
  // 福氣與紀錄
  if (G.en) { deepEnd(win); G.endT = 1.7; return; }
  if (G.day) return dayEnd(win, dayFirst);
  const r = reward(G.lit, win, G.kills, G.di, G.map, gs('charm3'), G.hl), h0 = P.hl[G.map], up = win && G.di === 4 && G.hl > h0, RC = rec(G.map), mult = Math.round((G.df.luck * MAPS[G.map].luck + gs('charm3') / 100) * 100) / 100, s = Math.max(1, Math.round(G.t)), neu = []; P.plays++; P.luck += r.all; const first = win && !RC.win[G.di], newB = win && !own(['king', 'ice', 'thunder', 'lion', 'dragon', 'cedar', 'fort'][G.map]), bg = G.lit + 1 + (win ? 3 : 0), l0 = blv(G.bd || 'rabbit'); if (G.bd) P.bx[G.bd] = Math.min(999, P.bx[G.bd] + bg); const l1 = blv(G.bd || 'rabbit');  if (up) { P.hl[G.map] = G.hl; if (h0) RC.best[4] = 0; } if (win) { RC.win[G.di] = (RC.win[G.di] || 0) + 1; if (G.di === 4 && G.hl < h0) ; else if (!RC.best[G.di] || s < RC.best[G.di]) { if (RC.best[G.di]) neu.push('最快通關'); RC.best[G.di] = s; } } if (G.lv > RC.top[G.di]) { if (RC.top[G.di]) neu.push('最高等級'); RC.top[G.di] = G.lv; } if (G.moved > 3) P.tips = 1; save();
  $('luck').innerHTML = `<b>福氣 ＋${r.all}</b><span>燈塔 ${r.a}${win ? `・${MAPS[G.map].boss} ${r.b}` : ''}・小怪 ${r.c}${mult > 1 ? `・加成 ×${mult}` : ''}</span>${G.bd ? `<span class="bl">${BUDDY[G.bd][0]} ${palGain(G.bd, l0, l1, bg)}</span>` : ''}`; if (up && canPlaza()) $('toRank').hidden = false; const nw = newB ? ['燈籠王加入夥伴！新主角炭炭登場，開放冰雪村莊', '冰燈后加入夥伴！開放雲上雷廟', '雷公燈加入夥伴！開放燈火夜市', '舞獅燈加入夥伴！新主角咚咚登場，開放海港燈塔', '海龍燈加入夥伴！新主角雨雨登場，開放阿里山林鐵', '神木爺加入夥伴！開放鹽水蜂炮', '炮城將軍加入夥伴了！'][G.map] : first && G.di === 4 ? `破了煉獄！拿到火焰標記 ${hells()} / ${MAPS.length}，開放第 2 層` : up ? `破了煉獄第 ${G.hl} 層！${G.hl < HLMAX ? `開放第 ${G.hl + 1} 層` : '這裡是最高層'}` : first && G.di < 3 ? `開放「${DIFF[[1, 2, 4][G.di]].name}」難度了！` : neu.length ? `新紀錄：${neu.join('、')}` : ''; $('neu').hidden = !nw; $('neu').textContent = nw; $('etr').classList.toggle('hot', canBuy()); $('egr').hidden = !P.bag.length; $('egr').classList.toggle('hot', G.loot.length > 0);
  G.endT = win ? 3.4 : 1.7;
};
// 每日挑戰：平常的福氣照給，今天第一次過關再加獎勵；不影響地圖的紀錄和開放
const dayEnd = (win, first) => {
  const r = reward(G.lit, win, G.kills, G.di, G.map, gs('charm3')).all, bonus = first ? DAYLUCK[G.di] : 0, bg = G.lit + 1 + (win ? 3 : 0), k = G.bd || 'rabbit', l0 = blv(k), t = Math.max(1, Math.round(G.t)), today = G.day.k === dayKey(), d = dayNow(), fast = win && today && (!d.t || t < d.t);
  P.plays++; P.luck += r + bonus; if (G.bd) P.bx[k] = Math.min(999, P.bx[k] + bg); if (win && today) P.day = { k: d.k, t: fast ? t : d.t, w: 1, n: d.n + (d.w ? 0 : 1) }; const l1 = blv(k); save();
  if (win) $('et').textContent = '挑戰成功！';
  $('luck').innerHTML = `<b>福氣 ＋${r + bonus}</b><span>${bonus ? `過關 ${r}　每日首勝 ${bonus}` : win ? '今天的首勝獎勵已領過' : '過關可以多領每日獎勵，再試一次！'}</span>${G.bd ? `<span class="bl">${BUDDY[k][0]} ${palGain(G.bd, l0, l1, bg)}</span>` : ''}`;
  const nw = first ? `完成每日挑戰！累計 ${P.day.n} 天` : fast ? `今日最快：${mmss(t)}` : ''; $('neu').hidden = !nw; $('neu').textContent = nw; $('etr').classList.toggle('hot', canBuy()); $('egr').hidden = !P.bag.length; $('egr').classList.toggle('hot', G.loot.length > 0); G.endT = win ? 3.4 : 1.7;
};
// 結算的夥伴那一行：升級時順便說多了什麼
function palGain(k, l0, l1, n) { return l1 > l0 ? `升到 <b>${l1} 級</b>！${l1 > PALDMG ? perkT(k, l1) : `招式傷害 ＋${palUp(k, l1)}%`}${PALX[k] && l0 < 3 && l1 > 2 ? `，學會「${PALX[k][0]}」` : ''}${PALX[k] && l0 < 5 && l1 > 4 ? `，換上「${PALX[k][2]}」` : ''}` : l1 >= BLV.length ? '已滿級' : `熟練度 ＋${n}`; }
const deepEnd = win => {
  const all = deepPayout(G.dc), got = win ? all : keepLuck(all), old = P.deep[G.map], rec1 = G.dc > old, bg = Math.floor(G.dc / 2), k = G.bd || 'rabbit', l0 = blv(k); P.plays++; P.luck += got; if (G.bd) P.bx[k] = Math.min(999, P.bx[k] + bg); const l1 = blv(k); { const sec = Math.max(1, Math.round(G.dcT || G.t)); if (rec1 || G.dc && G.dc === old && P.dsec[G.map] && sec < P.dsec[G.map]) { P.deep[G.map] = G.dc; P.dsec[G.map] = sec; } } save(); $('toRank').hidden = !(rec1 && canPlaza());
  $('luck').innerHTML = `<b>福氣 ＋${got}</b><span>${win ? `撐過 ${G.dc} 波，全部帶回家` : `撐過 ${G.dc} 波值 ${all}，帶走 ${KEEP} 成`}</span>${G.bd ? `<span class="bl">${BUDDY[k][0]} ${palGain(G.bd, l0, l1, bg)}</span>` : ''}`;
  $('neu').hidden = !rec1; $('neu').textContent = `新紀錄：${G.dc} 波！`; $('etr').classList.toggle('hot', canBuy()); $('egr').hidden = !P.bag.length; $('egr').classList.toggle('hot', G.loot.length > 0);
};
const hud = () => { $('hp').children[0].style.transform = `scaleX(${G.hp / G.mhp})`; $('hp').children[1].textContent = `${Math.min(Math.ceil(G.hp), Math.round(G.mhp))} / ${Math.round(G.mhp)}`; $('xp').children[0].style.transform = `scaleX(${G.xp / G.need})`; $('lvt').textContent = 'Lv ' + G.lv; const state = G.lit * 2 + Number(G.fight >= 0);
  if (G.hs !== state) {
    G.hs = state;
    $('lamps').setAttribute('aria-label', '已點亮 ' + G.lit + ' 座燈塔');
    for (const [i, lamp] of [...$('lamps').children].entries())
      lamp.className = i < G.lit ? 'on' : i === G.lit && G.fight >= 0 ? 'lighting' : '';
  }
  $('portrait').classList.toggle('hurt', G.hp <= G.mhp * .3); const q = G.en && !G.boss ? G.dw ? `第 ${G.dw} 波${G.dst === 'fight' ? ` 剩 ${E.length + G.late.length}` : ''}` : '準備' : G.boss ? '打倒' + bossName() : G.fight >= 0 ? `守衛 剩 ${E.filter(e => e.tag).length + G.late.length}` : G.lit < 3 ? '找到燈塔' : ''; if ($('left').textContent !== q) $('left').textContent = q; };
const tip = t => { $('tip').hidden = !t; if (t) $('tip').textContent = t; };

/* ---------- 每一步 ---------- */
const block = (o, r) => { let hit = 0; for (const [x, z, q] of solids) { const dx = o.x - x, dz = o.z - z, d = Math.hypot(dx, dz), m = q + r; if (d < m) { hit = 1; o.x = x + dx / (d || 1) * m; o.z = z + dz / (d || 1) * m; } } const d = Math.hypot(o.x, o.z), m = RAD - r; if (d > m) { hit = 1; o.x *= m / d; o.z *= m / d; } return hit; };
/* ---------- 燈籠廣場：看得到其他玩家 ---------- */
// 別人的小風：一樣的模型，衣服照他穿的
const AV = new Map, FLY = [];
const avatar = () => {
  const r = new T.Group, h = make.feng(); h.scale.setScalar(.62); const body = [...h.children], bh = make.fengHat(); bh.f.a.value = h.f.a.value; bh.f.b.value = h.f.b.value; const ar = [-1, 1].map(s => { const a = make.arm(); a.position.set(s * .8, .66, .5); h.add(a); return a; }), sc = make.scarf(), sk = tornM(.75), kit = {}, bud = {}; sk.scale.set(.3, .24, .3); h.add(bh, sc); r.add(h, sk); S.add(r);
  const v = { r, x: 0, z: 0, a: 0, tx: 0, tz: 0, ta: 0, run: 0, n: '', k: -1, up: 0, joy: 0, wv: 0, hop: 0, ph: Math.random() * 9, sig: null, live: true };
  v.wear = (g, b) => { const sig = g.join() + b; if (sig === v.sig) return; v.sig = sig; for (const k of g) if (!kit[k] && make[k]) { const m = kit[k] = make[k](); PLACE[slot(k)](m); h.add(m); } for (const k in kit) kit[k].visible = g.includes(k); const hat = g.some(k => slot(k) === 'hat'); body.forEach(o => o.visible = !hat); bh.visible = hat; sc.visible = !g.some(k => slot(k) === 'cape'); v.fan = kit[g.find(k => slot(k) === 'fan')] || null; if (b && !bud[b]) { bud[b] = make[palKeys.includes(b) ? palModels[b] : 'rabbit'](); S.add(bud[b]); } for (const k in bud) bud[k].visible = k === b; v.b = bud[b] || null; v.bk = b; if (v.bx == null) { v.bx = v.x - 1.3; v.bz = v.z + .5; } r.traverse(o => { if (o.isMesh) o.castShadow = false; }); if (v.b) v.b.traverse(o => { if (o.isMesh) o.castShadow = false; }); };
  v.off = () => { S.remove(r); for (const k in bud) S.remove(bud[k]); r.traverse(o => { if (o.isMesh) o.material.dispose(); }); for (const k in bud) bud[k].traverse(o => { if (o.isMesh) o.material.dispose(); }); };
  v.draw = dt => { const dx = v.tx - v.x, dz = v.tz - v.z, d = Math.hypot(dx, dz); if (d > 14) { v.x = v.tx; v.z = v.tz; } const go = d > .12 ? Math.min(d, clamp(d * .75, 2.2, 7) * dt) : 0; if (go) { v.x += dx / d * go; v.z += dz / d * go; } v.run += ((d > .2 ? 1 : 0) - v.run) * Math.min(1, dt * 8); const wa = d > .2 ? Math.atan2(dx, dz) : v.ta, q = Math.atan2(Math.sin(wa - v.a), Math.cos(wa - v.a)); v.a += q * Math.min(1, dt * 9);
    v.up = Math.max(0, v.up - dt * .7); v.joy = Math.max(0, v.joy - dt); v.wv = Math.max(0, v.wv - dt); v.hop = Math.max(0, v.hop - dt * 1.4); r.position.set(v.x, 0, v.z); r.rotation.y = v.a; h.position.y = .58 + Math.abs(Math.sin(gt * 9 + v.ph)) * .16 * v.run + Math.sin(gt * 2.4 + v.ph) * .05 + Math.sin(v.hop * Math.PI) * .9; h.rotation.set(v.run * .16 + up2(v.a) * .7, 0, 0); sk.rotation.y = gt * 6 + v.ph;
    ar.forEach((a, i) => { const s = i ? 1 : -1, w = Math.sin(gt * 11 + v.ph + i * Math.PI) * v.run, u = Math.min(1, v.up * 1.6), y = i && v.wv > 0 ? 1 : 0; a.position.set(s * (.8 + y * .2 + y * .14 * Math.sin(gt * 13)), .66 + w * .1 + u * .85 + y * .75 + Math.sin(gt * 3 + i + v.ph) * .04, .5 + w * .28); }); if (v.fan) { const a = ar[1].position; v.fan.position.set(a.x + .22, a.y + .16, a.z + .2); }
    v.joy > 0 || v.wv > 0 ? face(h, dt, .32, 1.3, 0, 1) : face(h, dt, blink(v.ph), .9);
    if (v.b) { const D = Math.hypot(v.x - v.bx, v.z - v.bz); if (D > 1.7) { v.bx += (v.x - v.bx) * dt * 3; v.bz += (v.z - v.bz) * dt * 3; } const kg = v.bk !== 'rabbit', ba = D > 1.8 ? Math.atan2(v.x - v.bx, v.z - v.bz) : v.a; v.b.position.set(v.bx, (kg ? 1.12 : .85) + Math.abs(Math.sin(gt * 3 + v.ph)) * .13, v.bz); v.b.rotation.order = 'YXZ'; v.b.rotation.set(up2(ba) * .8, ba, 0); v.b.scale.setScalar(kg ? .41 : .45); face(v.b, dt, blink(v.ph + .3), 1, 0, 0, 0, 0, Math.sin(gt * 5) * .06); } };
  return v;
};
// 動作：揮手、放天燈、放煙火、開心轉圈
const show = (v, e) => { if (e === 0) { v.wv = 2.6; v.hop = 1; } else if (e === 1) { v.up = 1.4; v.joy = 2.4; const m = lanP.get(); FLY.push({ m, x: v.x, z: v.z - .3, y: 1.8, t: 0 }); sfx('lamp'); } else if (e === 2) { v.up = 1.2; v.joy = 2.4; const c = [0xff5a90, 0xffc040, 0x50b8ff, 0xa070ff]; for (let i = 0; i < 4; i++) FLY.push({ fw: c[i], x: v.x + rnd(-2.4, 2.4), z: v.z + rnd(-2, .6), y: rnd(4, 6), t: -i * .28 }); } else { v.joy = 2.6; v.hop = 1; v.spin = 1; fx.burst(v.x, v.z, 2.6, .6, 0xffb030); fx.sparks(v.x, 1, v.z, 26, 0xffd060, 6, 10); sfx('lv'); } };
let emT = 0, emK = 0, emE = 0, net = 0; // net：0 連線中 1 連上 -1 連不上
const hot = n => n ? `🔥${n > 1 ? n : ''} ` : ''; // 破了幾張煉獄
const emote = e => { if (!G.plaza || gt < emT) return; emT = gt + 1.1; emE = e; emK = emK % 65535 + 1; const v = { x: G.x, z: G.z }; show(v, e); G.up2 = v.up || 0; G.joy = v.joy || v.wv || 0; if (v.wv) G.wv = v.wv; if (v.spin) spinA = -TAU; poke(); };
const people = o => {
  if (!G.plaza) return; net = o ? 1 : -1; if (!o) { peopleUI(); return; }
  const list = (Array.isArray(o.list) ? o.list : []).slice(0, 9), seen = new Set; const ok = q => q && typeof q.p === 'string' && typeof q.n === 'string', kinds = q => (Array.isArray(q.g) ? q.g : []).filter(k => Object.hasOwn(GEAR, k)).slice(0, 4), bd = q => Object.hasOwn(BUDDY, q.b) ? q.b : '';
  for (const q of list) { if (!ok(q)) continue; seen.add(q.p); let v = AV.get(q.p); const x = clamp(+q.x || 0, -RAD, RAD), z = clamp(+q.z || 0, -RAD, RAD); if (!v || !v.live) { if (v) v.off(); v = avatar(); v.x = v.tx = x; v.z = v.tz = z; v.a = +q.a || 0; v.k = q.k; AV.set(q.p, v); fx.burst(x, z, 2.4, .6, 0x70b8ff); fx.pillar(x, z, 1, 6, .7, 0x70b8ff); } v.n = q.n.slice(0, 16); v.hl = clamp(q.h | 0, 0, MAPS.length); v.tx = x; v.tz = z; v.ta = +q.a || 0; v.wear(kinds(q), bd(q)); if (q.k !== v.k) { v.k = q.k; show(v, q.e | 0); } }
  // 人少的時候，請最近來過的人站在旁邊
  const past = (Array.isArray(o.past) ? o.past : []).filter(ok).slice(0, Math.max(0, 4 - seen.size)); past.forEach((q, i) => { if (seen.has(q.p)) return; seen.add(q.p); let v = AV.get(q.p); if (!v) { v = avatar(); v.live = false; const a = -2.3 + i * 1.5; v.x = v.tx = Math.sin(a) * 6.4; v.z = v.tz = 2 + Math.cos(a) * 5; v.a = v.ta = Math.atan2(-v.x, 9 - v.z); AV.set(q.p, v); } else if (v.live) { v.live = false; } v.n = q.n.slice(0, 16); v.wear(kinds(q), bd(q)); });
  for (const [k, v] of AV) if (!seen.has(k)) { fx.burst(v.x, v.z, 2, .5, 0x9ab0ff); v.off(); AV.delete(k); } peopleUI();
};
const peopleUI = () => { const n = [...AV.values()].filter(v => v.live).length + 1; $('pzn').textContent = net < 0 ? '連不上，自己先逛逛' : !net ? '連線中…' : n > 1 ? `現在有 ${n} 個人` : '目前只有你'; };
let dupSeen = 0;
const plaza = () => { dupSeen = 0; start(); G.plaza = 1; G.x = rnd(-3, 3); G.z = rnd(6, 9); G.vx = G.vz = 0; Object.assign(G.pal, { x: G.x - 1.3, z: G.z + .6 }); cam.x = G.x; cam.z = G.z; world.zones.forEach(z => z.set(true)); light(.25, 1); world.sky.forEach(s => { s.visible = true; s.position.y = s.dl * 6 - 2; }); for (const i of ['hud', 'dash', 'torn', 'tip', 'start']) $(i).hidden = true; $('msg').style.opacity = 0; msgT = 0; $('plz').hidden = false; net = 0; emT = 0; peopleUI(); setMood(0); enter(() => ({ n: P.nick, x: Math.round(G.x * 100) / 100, z: Math.round(G.z * 100) / 100, a: Math.round(G.a * 100) / 100, g: worn().map(i => i.k), b: G.bd || '', e: emE, k: emK, h: hells() }), o => { if (o?.dup && !dupSeen) { dupSeen = 1; askNick(`「${P.nick}」已經有人用了，換一個吧。`); } people(o); }); };
const plazaOff = () => { leave(); for (const v of AV.values()) v.off(); AV.clear(); FLY.forEach(f => f.m && lanP.put(f.m)); FLY.length = 0; $('plz').hidden = true; };
const stepPlaza = dt => { G.t += dt; G.inv = 0; if (G.dN < 1 && (G.dCd -= dt) <= 0) { G.dN = 1; G.dCd = 0; } G.wv = Math.max(0, (G.wv || 0) - dt); const slip = G.map === 1 && onIce(G.x, G.z); if (G.dashT > 0) { G.dashT -= dt; G.x += G.dx * 21 * dt; G.z += G.dz * 21 * dt; G.a = Math.atan2(G.dx, G.dz); } else { const k = Math.min(1, dt * (slip ? 2.6 : 14)); G.vx += (inp.x * 5 - G.vx) * k; G.vz += (inp.z * 5 - G.vz) * k; G.x += G.vx * dt; G.z += G.vz * dt; } block(G, .55); if (Math.hypot(inp.x, inp.z) > .1) { const q = Math.atan2(inp.x, inp.z) - G.a; G.a += Math.atan2(Math.sin(q), Math.cos(q)) * Math.min(1, dt * 16); } const p = G.pal, d = Math.hypot(G.x - p.x, G.z - p.z); if (d > 1.7) { p.x += (G.x - p.x) * dt * 3; p.z += (G.z - p.z) * dt * 3; p.a = Math.atan2(G.x - p.x, G.z - p.z); } world.sky.forEach(s => { s.position.y += s.sp * dt; if (s.position.y > 26) s.position.y = -1; });
  for (let i = FLY.length; i--;) { const f = FLY[i]; f.t += dt; if (f.fw) { if (f.t < 0) continue; fx.flash(f.x, f.y, f.z, 7, .5, f.fw); fx.sparks(f.x, f.y, f.z, 34, f.fw, 9, 6); fx.sparks(f.x, f.y, f.z, 10, 0xfff0c0, 5, 5); sfx('boom'); FLY.splice(i, 1); } else { f.y += dt * (1 + f.t * .5); f.m.position.set(f.x + Math.sin(f.t * 1.3) * .4, f.y, f.z); f.m.rotation.y = f.t; if (f.y > 16) { lanP.put(f.m); FLY.splice(i, 1); } } } };
// 名字：只用畫的，不當成網頁內容
const nameTag = (s, x, z, c) => { const [a, b] = toScr(x, 3.1, z); if (a < -60 || a > VW + 60 || b < -20 || b > VH) return; ov.font = '800 15px system-ui,"PingFang TC","Noto Sans TC",sans-serif'; const w = Math.min(150, ov.measureText(s).width) + 18; ov.fillStyle = '#1a0f38b8'; ov.beginPath(); ov.roundRect ? ov.roundRect(a - w / 2, b - 24, w, 24, 12) : ov.rect(a - w / 2, b - 24, w, 24); ov.fill(); ov.fillStyle = c; ov.fillText(s, a, b - 7, 150); };

const REACH = { feng: 5.6, tan: 2.9, yu: 6.4, dong: 3.2, yan: 2.7, mo: 4.5, ou: 6.6 }, ATK = { feng: .46, tan: .5, yu: .5, dong: .6, yan: .32, mo: .56, ou: .6 };
function step(dt) {
  if (G.plaza) return stepPlaza(dt);
  if (mode === 'play') {
    G.t += dt; G.icT -= dt; G.inv -= dt; G.atk -= dt; G.tCd = Math.max(0, G.tCd - dt); const mx = (G.rare.scarf ? 2 : 1) + (G.he === 'yan' ? 1 : 0); if (G.dCd > 0) { G.dCd -= dt; if (G.dCd <= 0) { G.dN = Math.min(mx, G.dN + 1); if (G.dN < mx) G.dCd = G.dMax; } } else if (G.dN < mx) G.dCd = G.dMax;
    for (const l of [...G.late]) { l.t -= dt; if (l.t <= 0) { if (mode !== 'play') { l.t = .05; continue; } G.late.splice(G.late.indexOf(l), 1); l.f(); } }
    if (mode !== 'play') return;
    // 冷卻快好時先按，好了自動放
    if (G.qT > 0) { G.qT -= dt; if (G.tCd <= 0) torn(); } if (G.qD > 0) { G.qD -= dt; if (G.dN > 0) { const w = Math.hypot(inp.x, inp.z) > .3; dash(w ? inp.x : G.qx, w ? inp.z : G.qz); } }
    // 寒氣：在圈裡待 0.9 秒會被凍住 1 秒，連點可以提早掙脫
    { let inC = 0; for (const f of F) { f.t -= dt; if (Math.hypot(G.x - f.x, G.z - f.z) < f.r) inC = 1; } if (G.fz > 0) { G.fz -= dt; G.vx = G.vz = 0; if (G.fz <= 0) { G.chill = -2.2; G.inv = Math.max(G.inv, .5); fx.burst(G.x, G.z, 2.4, .4, 0x70d0ff); fx.sparks(G.x, 1, G.z, 20, 0xd0f4ff, 9, 6); sfx('ice'); } } else { G.chill = G.chill < 0 ? Math.min(0, G.chill + dt) : inC && G.dashT <= 0 ? G.chill + dt * (1 - gs('cape2') / 200) : Math.max(0, G.chill - dt * 1.5); if (G.chill > .9) { harm(6); if (mode !== 'play') return; G.fz = 1; msg('凍住了！', '快速連點掙脫', 1); sfx('ice'); } } }
    const fzn = G.fz > 0, slip = G.map === 1 && onIce(G.x, G.z), wade = G.map === 4 && G.dashT <= 0 && wet(G.x, G.z); if (wade && Math.hypot(G.vx, G.vz) > 1 && Math.random() < dt * 9) puff(G.x, .15, G.z, 1, 0xd8fbff, 2, 3, .7);
    // 走路與衝刺
    const sp = 5 * (1 + .1 * u('move') + tv('move') / 100 + (G.g.cape + pk('rabbit')) / 100) * (wade ? .62 : 1) * (G.cl > G.t ? 1.3 : 1), grip = 2.6 + 11.4 * gs('cape2') / 100; if (G.dashT > 0) { G.dashT -= dt; G.x += G.dx * 21 * dt; G.z += G.dz * 21 * dt; G.a = Math.atan2(G.dx, G.dz); for (const e of [...E]) if (!G.dh.has(e) && Math.hypot(e.x - G.x, e.z - G.z) < e.r + 1) { G.dh.add(e); if (st('market') && !G.fcd) { G.fcd = 1; for (let q = -1; q < 2; q++) PO.push({ x0: G.x, z0: G.z, x: e.x + G.dx * 2.4 + G.dz * q * 2.2, z: e.z + G.dz * 2.4 - G.dx * q * 2.2, t: 0, n: 0, m: poP.get(), pw: 1.1 }); } if (gs('cape8')) e.slow = Math.max(e.slow, gs('cape8')); if (gs('hat7')) lionHit(e); hurt(e, pow() * (G.he === 'tan' ? 1.9 : 1.2), G.dx * (gs('hat7') ? 32 : G.he === 'tan' ? 19 : 9), G.dz * (gs('hat7') ? 32 : G.he === 'tan' ? 19 : 9)); starHeal(); } dashHero(); puff(G.x, .7, G.z, 1, 0xcfe4ff, 1.5, 1); if (gs('cape3') && !(G.ft > G.t)) { G.ft = G.t + .045; R.push({ x: G.x, z: G.z, t: 1.8, tk: 0, m: fireP.get(), ph: Math.random() * 9 }); } if (G.dashT <= 0) { if (slip) { G.vx = G.dx * 8; G.vz = G.dz * 8; } G.inv = Math.max(G.inv, .12); dashEnd(); if (mode !== 'play') return; if (u('dash')) nova(G.x, G.z, 2.4 + .5 * u('dash'), pow() * (1 + .7 * u('dash'))); } } else if (!fzn && !G.jmp) { const gr = Math.min(1, dt * (slip ? grip : 14)), sq = slip ? 1.12 : 1; G.vx += (inp.x * sp * sq - G.vx) * gr; G.vz += (inp.z * sp * sq - G.vz) * gr; G.x += G.vx * dt; G.z += G.vz * dt; G.moved += Math.hypot(G.vx, G.vz) * dt; }
    if (BK.length) { stepProps(dt); if (mode !== 'play') return; }
    block(G, .55); G.faceT = (G.faceT || 0) - dt; const mv = Math.hypot(inp.x, inp.z), ta = G.faceT > 0 ? G.face : mv > .1 ? Math.atan2(inp.x, inp.z) : G.a; let q = Math.atan2(Math.sin(ta - G.a), Math.cos(ta - G.a)); G.a += q * Math.min(1, dt * 16);
    stepHero(dt); if (mode !== 'play') return;
    // 自動攻擊
    if (G.atk <= 0 && G.dashT <= 0 && !fzn && !G.jmp && !G.show) { const t = G.day?.rule === 'torn' ? null : near(G.x, G.z, REACH[G.he] + (MEL[G.he] ? .26 * u('big') : G.he === 'mo' ? .3 * u('big') : 0)) || BK.length > 0 && nearProp() || FO.length > 0 && nearFort(); if (t) { slash(t); if (mode !== 'play') return; G.atk = ATK[G.he] / (1 + .05 * G.hot + .06 * (G.cb || 0) + .18 * u('rate') + gs('fan0') / 100 + (G.wnd > G.t ? .4 : 0) + (st('vet', 2) ? .06 : 0) + (st('star') && G.hp < G.mhp / 2 ? .25 : 0)); } }
    // 能力：天燈、月兔、鈴鐺
    const n = u('lan'); for (let i = 0; i < lans.length; i++) { const m = lans[i]; m.visible = i < n; if (i < n) { const a = G.t * 2.6 + i / n * TAU, x = G.x + Math.cos(a) * 2.3, z = G.z + Math.sin(a) * 2.3; m.position.set(x, 1.1 + Math.sin(G.t * 4 + i) * .1, z); for (const e of [...E]) if (!(e.lc > G.t) && Math.hypot(e.x - x, e.z - z) < e.r + .5) { e.lc = G.t + .45; hurt(e, pow() * .75, (e.x - G.x) * 2, (e.z - G.z) * 2); } const b = bossAt(); if (b && !(b.lc > G.t) && Math.hypot(b.x - x, b.z - z) < 2.4) { b.lc = G.t + .4; hurtBoss(pow() * .75); } } }
    if (gs('hat8') && (G.wv = (G.wv ?? 5) - dt) <= 0) { if (near(G.x, G.z, 4.4)) { G.wv = gs('hat8'); nova(G.x, G.z, 4.4, pow() * 1.5); spout(G.x, G.z, 2.4); sfx('wave'); if (mode !== 'play') return; } else G.wv = .3; } if (gs('charm8') && (G.sh8 = (G.sh8 ?? 10) - dt) <= 0) { G.sh8 = 10; heal(gs('charm8')); }
    // 夥伴：月兔踩、小燈籠王噴火
    if (G.bd) { const p = G.pal, k = u('pal'), up = .1 * (Math.min(G.bl, PALDMG) - 1) + gs('charm1') / 100; p.hop = Math.max(0, (p.hop || 0) - dt * 3);
      if (p.r > 0) { p.r -= dt; p.x += Math.sin(p.a) * 17 * dt; p.z += Math.cos(p.a) * 17 * dt; p.y = Math.abs(Math.sin(p.r * 16)) * .5; const d = pow() * (.95 + .42 * k + up) * (p.rb ? .6 : 1); if (Math.random() < .5) fx.sparks(p.x, .5, p.z, 2, 0xffc040, 5, 4); for (const e of [...E]) if (e.born <= 0 && !p.h.has(e) && Math.hypot(e.x - p.x, e.z - p.z) < 1.5 + e.r) { p.h.add(e); fx.burst(e.x, e.z, 1.8, .3, 0xffa040); hurt(e, d, Math.sin(p.a) * 12, Math.cos(p.a) * 12); } const b = bossAt(); if (b && !p.h.has(b) && Math.hypot(b.x - p.x, b.z - p.z) < 3) { p.h.add(b); fx.burst(p.x, p.z, 2.6, .35, 0xffa040); hurtBoss(d * 1.5); } if (p.r <= 0) { p.y = 0; p.hop = 1; if (p.rb) p.rb = 0; else if (G.bl > 2) { const t = near(p.x, p.z, 7) || G; p.a = Math.atan2(t.x - p.x, t.z - p.z); p.r = .34; p.rb = 1; p.h = new Set; fx.burst(p.x, p.z, 2, .35, 0xffd040); fx.sparks(p.x, .6, p.z, 14, 0xffe070, 8, 6); sfx('gong'); } } }
      else if (p.j > 0) { p.j -= dt; const q = 1 - p.j / (p.j2 ? .4 : .5); p.x = p.sx + (p.tx - p.sx) * q; p.z = p.sz + (p.tz - p.sz) * q; p.y = Math.sin(q * Math.PI) * 2.6; if (p.j <= 0) { p.y = 0; p.hop = 1; const two = p.j2; p.j2 = 0; fx.burst(p.x, p.z, 2.6 + .2 * k, .45, two ? 0x80a8ff : 0xffb040); if (two) { fx.pillar(p.x, p.z, .8, 5, .5, 0xfff0a0, 1.1); fx.mark(p.x, p.z, 2.3, 0xffe890, .5); fx.sparks(p.x, .6, p.z, 14, 0xfff4b0, 7, 8); } fx.flash(p.x, .8, p.z, 4, .2, 0xffc060, .7); fx.sparks(p.x, .4, p.z, 12, 0xffe0a0, 9, 5); puff(p.x, .3, p.z, 8, 0xffe0a0, 5, 2); sfx('boom'); const d = pow() * (.8 + .5 * k + up) * (two ? .6 : 1), was = new Set; for (const e of [...E]) if (Math.hypot(e.x - p.x, e.z - p.z) < 2 + e.r) { was.add(e); hurt(e, d, (e.x - p.x) * 3, (e.z - p.z) * 3); } const b = bossAt(); if (b && Math.hypot(b.x - p.x, b.z - p.z) < 4) hurtBoss(d); if (mode !== 'play') return; if (!two && G.bl > 2) { const t = near(p.x, p.z, 6, was) || near(p.x, p.z, 6); if (t) { p.j = .4; p.j2 = 1; p.sx = p.x; p.sz = p.z; p.tx = t.x; p.tz = t.z; p.a = Math.atan2(t.x - p.x, t.z - p.z); } } } }
      else if (p.w > 0) { p.w -= dt; if (p.w <= 0 && G.bd === 'fort') { p.hop = 1; const n = 4 + k, d = pow() * (.42 + .12 * k + up * .5); for (let i = 0; i < n; i++) rocket(p.x, p.z, p.a + (i - (n - 1) / 2) * .4, 12, d, 1, 1); sfx('boom'); fx.flash(p.x, 1, p.z, 4, .2, 0xffc060, .8); if (G.bl > 2) later(.4, () => { const t = near(p.x, p.z, 9); if (!t) return; p.hop = 1; const x = t.x, z = t.z, r = 2.8, d = pow() * (.9 + .3 * k + up); fx.pillar(p.x, p.z, .5, 9, .35, 0xffc860, 1.2); fx.sparks(p.x, 1.4, p.z, 10, 0xffe070, 4, 14); fx.mark(x, z, r, 0x60c8ff, .4); later(.34, () => { [0xff6a8a, 0xffd850, 0x70e0ff].forEach((c, i) => { fx.burst(x, z, r * (1.25 - i * .28), .5 + i * .08, c); fx.sparks(x, 1.6, z, 14, c, 10 - i * 2, 9); }); fx.flash(x, 2, z, 7, .25, 0xffe0a0, .8); sfx('boom'); blast(x, z, r, d, 0xffd060); }); }); } else if (p.w <= 0 && G.bd === 'cedar') { p.hop = 1; const R = 4.2 + .3 * k, d = pow() * (.95 + .45 * k + up); sfx('wood'); fx.burst(p.x, p.z, R * 1.1, .6, 0x80d850); fx.mark(p.x, p.z, R, 0x60b040, 1.4); for (const e of [...E]) { const q = Math.hypot(e.x - p.x, e.z - p.z); if (e.born <= 0 && q < R + e.r) { rootUp(e.x, e.z, .8); e.slow = Math.max(e.slow, 2.2 + .2 * k); hurt(e, d, (p.x - e.x) * 2.2, (p.z - e.z) * 2.2); } } const b = bossAt(); if (b && Math.hypot(b.x - p.x, b.z - p.z) < R + 2) { rootUp(b.x, b.z + 1.5, 1.4); hurtBoss(d * 1.3); } if (G.bl > 2) { const x = p.x, z = p.z; later(.65, () => { p.hop = 1; fx.burst(x, z, R * 1.15, .6, 0xff90b8); fx.mark(x, z, R, 0xff9ac0, .8); fx.sparks(x, 2.2, z, 26, 0xffb8d0, 7, 3); sfx('wood'); for (const e of [...E]) { const q = Math.hypot(e.x - x, e.z - z); if (e.born <= 0 && q < R + e.r) { e.slow = Math.max(e.slow, 2); hurt(e, d * .5, (x - e.x) * 2.2, (z - e.z) * 2.2); } } const b = bossAt(); if (b && Math.hypot(b.x - x, b.z - z) < R + 2) hurtBoss(d * .6); }); } } else if (p.w <= 0 && G.bd === 'dragon') { p.hop = 1; const X = Math.sin(p.a), Y = Math.cos(p.a), L = 7.5, d = pow() * (1.05 + .45 * k + up), on = o => { const q = (o.x - p.x) * X + (o.z - p.z) * Y; return q > -.5 && q < L && Math.abs((o.x - p.x) * Y - (o.z - p.z) * X) < 1 + (o === G.boss ? 1.6 : o.r); }; for (let i = 1; i < 6; i++) spout(p.x + X * i * 1.4, p.z + Y * i * 1.4, 1.2); sfx('wave'); heal(1 + .5 * k); for (const e of [...E]) if (e.born <= 0 && on(e)) hurt(e, d, X * 15, Y * 15); const b = bossAt(); if (b && on(b)) hurtBoss(d * 1.4); if (G.bl > 2) for (const s of [-1, 1]) { const A = p.a + s * .62, X2 = Math.sin(A), Y2 = Math.cos(A), ok = o => { const q = (o.x - p.x) * X2 + (o.z - p.z) * Y2; return q > .5 && q < 6 && Math.abs((o.x - p.x) * Y2 - (o.z - p.z) * X2) < .9 + (o === G.boss ? 1.6 : o.r); }; for (let i = 1; i < 5; i++) spout(p.x + X2 * i * 1.4, p.z + Y2 * i * 1.4, .95); for (const e of [...E]) if (e.born <= 0 && ok(e)) hurt(e, d * .5, X2 * 12, Y2 * 12); } } else if (p.w <= 0 && G.bd === 'lion') { p.r = .38; p.rb = 0; p.h = new Set; fx.burst(p.x, p.z, 1.8, .35, 0xff7040); sfx('gong'); } else if (p.w <= 0 && G.bd === 'thunder') { p.hop = 1; const L = E.filter(e => e.born <= 0 && Math.hypot(e.x - p.x, e.z - p.z) < 8).sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z)).slice(0, 3 + k), b = bossAt(), d = pow() * (1.15 + .35 * k + up); sfx('thun'); fx.burst(p.x, p.z, 2.4, .5, 0xa070ff); if (b && Math.hypot(b.x - p.x, b.z - p.z) < 9) { strikeFx(b); hurtBoss(d * 1.15); } for (const e of L) if (e.hp > 0) { strikeFx(e); hurt(e, d); } if (G.bl > 2) later(.38, () => { p.hop = 1; const seen = new Set; for (let i = 0; i < 2 && mode === 'play'; i++) { const e = near(p.x, p.z, 8, seen); if (!e) break; seen.add(e); strikeFx(e); fx.sparks(e.x, 1, e.z, 12, 0xc080ff, 9, 8); e === G.boss ? hurtBoss(d * .6) : hurt(e, d * .6); } if (seen.size) sfx('thun'); }); } else if (p.w <= 0 && G.bd === 'ice') { p.hop = 1; const R = 3.8 + .3 * k, d = pow() * (1.05 + .5 * k + up); fx.burst(p.x, p.z, R * 1.1, .6, 0x40b0ff); fx.mark(p.x, p.z, R, 0x3090ff, 1.4); fx.flash(p.x, 1, p.z, R * 1.6, .3, 0x80d0ff); fx.sparks(p.x, .8, p.z, 22, 0xc0f0ff, R * 3, 4); sfx('ice'); for (const e of [...E]) if (e.born <= 0 && Math.hypot(e.x - p.x, e.z - p.z) < R + e.r) { e.frz = 1.3 + .12 * k; hurt(e, d); } const b = bossAt(); if (b && Math.hypot(b.x - p.x, b.z - p.z) < R + 2) hurtBoss(d * 1.25); if (G.bl > 2) { const x = p.x, z = p.z, Q = R + 1.3; later(.5, () => { p.hop = 1; fx.burst(x, z, Q * 1.1, .6, 0xa0e0ff); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; fx.pillar(x + Math.sin(a) * Q * .72, z + Math.cos(a) * Q * .72, .4, 2.6, .5, 0x90dcff, 1.1); } fx.sparks(x, .8, z, 24, 0xe0f8ff, Q * 3, 5); sfx('ice'); for (const e of [...E]) if (e.born <= 0 && Math.hypot(e.x - x, e.z - z) < Q + e.r) { e.slow = Math.max(e.slow, 1.8); hurt(e, d * .45); } const b = bossAt(); if (b && Math.hypot(b.x - x, b.z - z) < Q + 2) hurtBoss(d * .55); }); } } else if (p.w <= 0) { p.hop = 1; const n = 3 + k; for (let i = 0; i < n; i++) { const a = p.a + (i - (n - 1) / 2) * .2; H.push({ x: p.x + Math.sin(a) * .6, z: p.z + Math.cos(a) * .6, a, l: .7, d: pow() * (.62 + .13 * k + up * .7), h: new Set, m: fireP.get() }); } fx.flash(p.x + Math.sin(p.a), 1, p.z + Math.cos(p.a), 4, .22, 0x40b0ff, .8); fx.sparks(p.x, .9, p.z, 12, 0x70c8ff, 11, 3, p.a, 1.2); sfx('torn'); if (G.bl > 2) later(.32, () => { p.hop = 1; const n = 4 + k; for (let i = 0; i < n; i++) { const a = p.a + (i - (n - 1) / 2) * .36; H.push({ x: p.x + Math.sin(a) * .6, z: p.z + Math.cos(a) * .6, a, l: .62, d: pow() * (.62 + .13 * k + up * .7) * .55, h: new Set, m: fireP.get() }); } fx.flash(p.x + Math.sin(p.a), 1, p.z + Math.cos(p.a), 5, .24, 0x60d0ff, .9); fx.sparks(p.x, .9, p.z, 16, 0x90e0ff, 12, 3, p.a, 2.2); sfx('torn'); }); } }
      else { const d = Math.hypot(G.x - p.x, G.z - p.z); if (d > 1.7) { p.x += (G.x - p.x) * dt * 3; p.z += (G.z - p.z) * dt * 3; p.a = Math.atan2(G.x - p.x, G.z - p.z); } if (d > 9) { p.x = G.x - 1; p.z = G.z + 1; } G.palT -= dt; if (G.palT <= 0) { const kg = G.bd === 'king', t = near(p.x, p.z, kg ? 5.5 : G.bd === 'ice' || G.bd === 'cedar' ? 3.8 : G.bd === 'lion' || G.bd === 'dragon' ? 6 : 7), tb = G.bd === 'thunder'; if (t) { p.a = Math.atan2(t.x - p.x, t.z - p.z); if (kg) { p.w = .35; G.palT = 3 - .4 * k; } else if (G.bd === 'ice') { p.w = .4; G.palT = 4.2 - .45 * k; } else if (tb) { p.w = .4; G.palT = 3.4 - .4 * k; } else if (G.bd === 'lion') { p.w = .3; G.palT = 2.9 - .35 * k; } else if (G.bd === 'dragon') { p.w = .35; G.palT = 3.2 - .36 * k; } else if (G.bd === 'cedar') { p.w = .4; G.palT = 3.6 - .4 * k; } else if (G.bd === 'fort') { p.w = .35; G.palT = 3.2 - .36 * k; } else { p.j = .5; p.sx = p.x; p.sz = p.z; p.tx = t.x; p.tz = t.z; G.palT = 2.6 - .3 * k; } } } } }
    for (const f of H) { f.l -= dt; f.x += Math.sin(f.a) * 8.5 * dt; f.z += Math.cos(f.a) * 8.5 * dt; for (const e of [...E]) if (e.born <= 0 && !f.h.has(e) && Math.hypot(e.x - f.x, e.z - f.z) < e.r + .5) { f.h.add(e); hurt(e, f.d, Math.sin(f.a) * 4, Math.cos(f.a) * 4); } const b = bossAt(); if (b && !f.h.has(b) && Math.hypot(b.x - f.x, b.z - f.z) < 2.3) { f.h.add(b); f.l = Math.min(f.l, .08); hurtBoss(f.d); } }
    if (gs('charm5') || FL.length) { stepFly(dt); if (mode !== 'play') return; }
    stepUps(dt); if (mode !== 'play') return;
    // 藍焰披風的火路
    for (const f of R) { f.t -= dt; f.tk -= dt; if (f.tk <= 0) { f.tk = .4; const d = pow() * gs('cape3') / 100; for (const e of [...E]) if (e.born <= 0 && !(e.bt > G.t) && Math.hypot(e.x - f.x, e.z - f.z) < e.r + .7) { e.bt = G.t + .3; hurt(e, d); } const b = bossAt(); if (b && !(b.bt > G.t) && Math.hypot(b.x - f.x, b.z - f.z) < 2.6) { b.bt = G.t + .35; hurtBoss(d); } } }
    if (G.rare.bell) { G.bell -= dt; if (G.bell <= 0) { G.bell = 8; nova(G.x, G.z, 4, pow() * 1.6); } }
    // 燈塔
    if (G.en) { stepDeep(dt); if (mode !== 'play') return; } else if (!G.boss && G.lit < 3) { if (G.fight < 0) { for (let i = 0; i < 3; i++) if (!world.zones[i].lit.visible && Math.hypot(LAMPS[i][0] - G.x, LAMPS[i][1] - G.z) < 6.2) { G.fight = i; G.wave = 0; msg('守衛出現！', '全部打倒就能點亮'); sfx('warn'); waveIn(); hud(); break; } } else { G.grace -= dt; if (G.grace <= 0 && !G.late.length) { const c = E.filter(e => e.tag).length; if (G.wave < (G.lit ? 4 : 3) && c <= 1) waveIn(); else if (!c) lampOn(); } } }
    stepTide(dt); stepTrain(dt); if (mode !== 'play') return; if (FO.length || RK.length) { stepForts(dt); if (mode !== 'play') return; }
    // 雷廟：路上不時有落雷追著小風
    if (G.map === 2 && !G.boss && G.t > 6) { G.bt = (G.bt ?? 4) - dt; if (G.bt <= 0) { G.bt = rnd(4.2, 6) - G.lit * .5; bolt(G.x + G.vx * .3, G.z + G.vz * .3, 1.7, 1.15, 13); if (!G.btN) { G.btN = 1; msg('落雷來了！', '看到紅圈快閃，可以引去劈怪物', 2.4); } } } uBolt.value *= Math.exp(-dt * 5); if (G.dr) { G.dr.t -= dt; if (G.dr.t <= 0) G.dr = null; }
    // 路上的小怪
    if (!G.en && !G.boss && G.lit < 3) { G.sp -= dt; if (G.sp <= 0) { G.sp = 2.4; if (E.length < (G.fight >= 0 ? 4 : 5 + G.lit * 2) + G.df.n) { const a = Math.random() * TAU, k = G.lit < 1 && G.t < 25 ? 'cloud' : pickR([['cloud', 'cloud', 'bad', 'cracker'], ['cloud', 'cloud', 'snow', 'frost'], ['cloud', 'cloud', 'drum', 'spark'], ['cloud', 'cloud', 'marble', 'steam'], ['cloud', 'cloud', 'crab', 'puff'], ['cloud', 'cloud', 'glider', 'glider'], ['cloud', 'cloud', 'helm', 'bee']][G.map]); for (let i = 0; i < 2; i++) spawn(k, G.x + Math.cos(a + i * .3) * 8.5, G.z + Math.sin(a + i * .3) * 8.5); } } }
    // 提示
    const tk = P.tips ? '' : G.moved < 3 ? '按住畫面拖動，主角就會走' : G.t > 9 && !G.torned && E.length > 1 ? `點一下畫面：放${ULT[el()]?.[G.he] || HERO[G.he].sk}` : G.t > 18 && G.torned && !G.dashed && E.length ? '快速滑一下：衝刺閃躲' : ''; if (tk !== G.tk) { G.tk = tk; tip(tk); }
    // 小怪
    for (const e of [...E]) {
      if (e.hp <= 0) continue; if (e.born > 0) { e.born -= dt; continue; } const dx = G.x - e.x, dz = G.z - e.z, d = Math.hypot(dx, dz) || 1, D = ED[e.k]; e.t -= dt; e.fl = Math.max(0, e.fl - dt * 9); e.impact = Math.max(0,(e.impact || 0)-dt); e.slow = Math.max(0, e.slow - dt); if (e.frz > 0) { e.frz -= dt; if (e.yl > G.t) { e.x += e.kx * dt; e.z += e.kz * dt; block(e, e.r); const q = Math.exp(-dt * 6); e.kx *= q; e.kz *= q; } else { e.kx *= .9; e.kz *= .9; } if (e.st && e.k !== 'cracker') { e.st = 0; e.t = 1; e.gr = 1; } if (e.k !== 'cracker' || !e.st) continue; } let s = e.sp * (e.slow > 0 ? .5 : 1) * (G.map === 4 && e.k !== 'crab' && e.k !== 'puff' && wet(e.x, e.z) ? .7 : 1), ax = dx / d, az = dz / d; if (e.st < 2) e.a = Math.atan2(dx, dz);
      if (e.k === 'cloud') { if (e.st === 0) { if (d < 3 && e.t <= 0) { e.st = 1; e.t = .5; e.ax = ax; e.az = az; } } else if (e.st === 1) { s = -.6; if (e.t <= 0) { e.st = 2; e.t = .32; e.ax = ax; e.az = az; } } else { s = 10; ax = e.ax; az = e.az; if (e.t <= 0) { e.st = 0; e.t = rnd(1, 2); } } if (d < e.r + .5 && e.st === 2) harm(D.d + G.lit * 2); else if (d < e.r + .4) harm(5 + G.lit); }
      if (e.k === 'bad') { if (e.st === 0) { s *= d > 6 ? 1 : d < 3.6 ? -.8 : 0; if (d < 7.5 && e.t <= 0) { e.st = 1; e.t = .65; } } else { s = 0; if (e.t <= 0) { shot(e.x, e.z, e.a, 5.2, D.d + G.lit * 2, 0xd070ff); if (G.lit > 1) shot(e.x, e.z, e.a + .3, 5.2, D.d, 0xd070ff); e.st = 0; e.t = rnd(1.7, 2.8); } } }
      if (e.k === 'snow') { // 雪球：預告一條線，越滾越大直衝，撞到東西就碎開頭昏
        if (e.st === 0) { e.gr = 1; if (d < 8 && e.t <= 0) { e.st = 1; e.t = .75; e.ax = ax; e.az = az; line(e.x, e.z, e.a, 10, .75); sfx('warn'); } if (d < e.r + .45) harm(6 + G.lit); }
        else if (e.st === 1) { s = -.5; e.a = Math.atan2(e.ax, e.az); if (e.t <= 0) { e.st = 2; e.t = 1.7; e.v = 4; e.hs = new Set; } }
        else if (e.st === 2) { e.v = Math.min(12, e.v + dt * 9); e.gr = Math.min(1.75, e.gr + dt * .62); s = e.v; ax = e.ax; az = e.az; e.a = Math.atan2(ax, az); if (d < e.r * e.gr + .4 && G.inv <= 0 && G.dashT <= 0) harm(D.d + G.lit * 2); for (const o of [...E]) if (o !== e && !e.hs.has(o) && Math.hypot(o.x - e.x, o.z - e.z) < o.r + e.r * e.gr) { e.hs.add(o); hurt(o, 24, ax * 9, az * 9); } const b = G.boss; if (b && b.hit && Math.hypot(b.x - e.x, b.z - e.z) < 2 + e.r * e.gr && e.gr > 1.12) { if (b.shd > 0) crack(3); else hurtBoss(80, 1); e.bust = 1; } if (e.t <= 0) { e.st = 0; e.t = rnd(1.4, 2.4); } }
        else { s = 0; if (e.t <= 0) { e.st = 0; e.t = rnd(1, 1.8); } } }
      if (e.k === 'drum') { // 雷鼓怪：靠近就舉手敲地，圈內震傷，敲完會喘
        if (e.st === 0) { if (d < 3 && e.t <= 0) { e.st = 1; e.t = .95; const o = zone(e.x, e.z, 3, .95, D.d + G.lit * 2); o.own = e; o.beat = 1; } if (d < e.r + .4) harm(6 + G.lit); }
        else if (e.st === 1) { s = 0; if (e.t <= 0) { e.st = 3; e.t = 1.1; } } else { s = 0; if (e.t <= 0) { e.st = 0; e.t = rnd(.9, 1.7); } } }
      if (e.k === 'marble') { // 彈珠怪：看準就滾，撞到牆和攤子會反彈，彈三次就頭昏
        if (e.st === 0) { if (d < 8.5 && e.t <= 0) { e.st = 1; e.t = .65; e.ax = ax; e.az = az; line(e.x, e.z, e.a, 10, .65); sfx('warn'); } if (d < e.r + .45) harm(6 + G.lit); }
        else if (e.st === 1) { s = -.4; e.a = Math.atan2(e.ax, e.az); if (e.t <= 0) { e.st = 2; e.t = 2.6; e.v = 10; e.bn = 0; } }
        else if (e.st === 2) { e.v = Math.max(6.5, e.v - dt * 1.4); s = e.v; ax = e.ax; az = e.az; e.a = Math.atan2(ax, az); if (d < e.r + .45) harm(D.d + G.lit * 2); for (const o of [...BK]) if (!o.dead && Math.hypot(o.x - e.x, o.z - e.z) < o.r + e.r + .12) hitProp(o, 2); if (e.t <= 0) { e.st = 3; e.t = 1.3; } }
        else { s = 0; if (e.t <= 0) { e.st = 0; e.t = rnd(1, 2); } } }
      if (e.k === 'helm') { // 安全帽怪：正面拿盾擋掉大半傷害，衝撞完盾放下來喘
        if (e.st === 0) { if (d < 6 && e.t <= 0) { e.st = 1; e.t = .7; e.ax = dx / d; e.az = dz / d; line(e.x, e.z, e.a, 7, .7); sfx('warn'); } if (d < e.r + .35) harm(5 + G.lit); }
        else if (e.st === 1) { s = -.3; e.a = Math.atan2(e.ax, e.az); if (e.t <= 0) { e.st = 2; e.t = .55; } }
        else if (e.st === 2) { s = 12; ax = e.ax; az = e.az; e.a = Math.atan2(ax, az); if (d < e.r + .5) harm(D.d + G.lit * 2); if (e.t <= 0) { e.st = 3; e.t = 1.9; } }
        else { s = 0; if (e.t <= 0) { e.st = 0; e.t = rnd(1.6, 2.8); } } }
      if (e.k === 'bee') { // 蜂炮怪：保持距離，一次射三支沖天炮
        if (e.st === 0) { const q = e.ph > 4.5 ? 1 : -1, w = d > 7 ? 1 : d < 4.5 ? -.9 : 0; ax = dx / d * w - dz / d * q * .7; az = dz / d * w + dx / d * q * .7; if (d < 9 && e.t <= 0) { e.st = 1; e.t = .75; e.ba = e.a; line(e.x, e.z, e.a, 8, .75); sfx('warn'); } if (d < e.r + .35) harm(4 + G.lit); }
        else { s = 0; if (e.t <= 0) { for (const q of [-.22, 0, .22]) rocket(e.x, e.z, e.ba + q, 10, D.d + G.lit * .5, 0, 0, 1.2); sfx('dash'); e.st = 0; e.t = rnd(3, 4.4); } } }
      if (e.k === 'glider') { // 飛鼠怪：蹲一下，跳到你站的地方，落地震一下
        if (e.st === 0) { if (d < 7.5 && e.t <= 0) { e.st = 1; e.t = .55; e.sx = e.x; e.sz = e.z; } if (d < e.r + .4) harm(4 + G.lit); }
        else if (e.st === 1) { s = 0; if (e.t <= 0) { e.st = 2; e.t = e.T = .75; e.sx = e.x; e.sz = e.z; const L = Math.min(d, 7); e.tx = e.x + dx / d * L; e.tz = e.z + dz / d * L; const o = zone(e.tx, e.tz, 1.7, .75, D.d + G.lit * 2); o.own = e; o.beat = 1; } }
        else if (e.st === 2) { s = 0; const q = 1 - Math.max(0, e.t) / e.T; e.x = e.sx + (e.tx - e.sx) * q; e.z = e.sz + (e.tz - e.sz) * q; e.kx = e.kz = 0; e.a = Math.atan2(e.tx - e.sx, e.tz - e.sz); if (e.t <= 0) { e.st = 3; e.t = 1.2; } }
        else { s = 0; if (e.t <= 0) { e.st = 0; e.t = rnd(1.8, 3); } } }
      if (e.k === 'shroom') { // 香菇怪：躲遠一點，一直幫旁邊的怪補血，先打它
        if (e.st === 0) { s *= d < 5 ? -1 : d > 8 ? 1 : 0; if (e.t <= 0 && E.some(o => o !== e && o.k !== 'shroom' && o.hp < o.mhp && Math.hypot(o.x - e.x, o.z - e.z) < 5.5)) { e.st = 1; e.t = .8; } if (d < e.r + .4) harm(4 + G.lit); }
        else { s = 0; if (e.t <= 0) { e.st = 0; e.t = rnd(2.6, 3.6); fx.burst(e.x, e.z, 5.5, .6, 0x70f0a0, .8); sfx('orb'); for (const o of E) if (o !== e && o.k !== 'shroom' && o.hp > 0 && Math.hypot(o.x - e.x, o.z - e.z) < 5.5 && o.hp < o.mhp) { const h = Math.min(o.mhp - o.hp, o.mhp * (o.el ? .06 : .3)); o.hp += h; num(o.x, 2.2, o.z, '+' + Math.round(h), '#8dff9a', 0); fx.sparks(o.x, .8, o.z, 6, 0x90ffb0, 4, 6); } } } }
      if (e.k === 'crab') { // 螃蟹怪：繞著你橫著走，看準就鉗過來；撲空會翻肚，這時打比較痛
        if (e.st === 0) { const q = e.ph > 4.5 ? 1 : -1, w = d > 5 ? 1 : d < 3.4 ? -.5 : 0; ax = dx / d * w - dz / d * q * .9; az = dz / d * w + dx / d * q * .9; if (d < 6 && e.t <= 0) { e.st = 1; e.t = .75; e.ax = dx / d; e.az = dz / d; line(e.x, e.z, e.a, 6, .75); sfx('warn'); } if (d < e.r + .3) harm(4 + G.lit); }
        else if (e.st === 1) { s = 0; e.a = Math.atan2(e.ax, e.az); if (e.t <= 0) { e.st = 2; e.t = .5; } }
        else if (e.st === 2) { s = 12; ax = e.ax; az = e.az; e.a = Math.atan2(ax, az); if (d < e.r + .5) harm(D.d + G.lit * 2); if (e.t <= 0) { e.st = 3; e.t = 1.7; } }
        else { s = 0; if (e.t <= 0) { e.st = 0; e.t = rnd(1.8, 3); } } }
      if (e.k === 'puff') { // 河豚怪：靠近就鼓起來，炸開射出六根刺。也會炸到別的怪、炸破海龍燈的水泡
        const bo = G.boss?.shd > 0 && G.boss.dr ? G.boss : null, bd = bo ? Math.hypot(bo.x - e.x, bo.z - e.z) : 99;
        if (e.st === 0) { e.gr = Math.max(1, (e.gr || 1) - dt * 2); if ((d < 4 || bd < 4.4) && e.t <= 0) { e.st = 1; e.t = 1; const o = zone(e.x, e.z, 2.7, 1, 0); o.own = e; sfx('warn'); } if (d < e.r + .4) harm(5 + G.lit); }
        else if (e.st === 1) { s = 0; e.gr = Math.min(1.75, (e.gr || 1) + dt * .9); if (e.t <= 0) { e.st = 3; e.t = 1.6; if (d < 2.7) harm(D.d + G.lit * 2); for (let i = 0; i < 6; i++) shot(e.x, e.z, e.a + i * TAU / 6 + .5, 5, D.d, 0xffe08a, .26); fx.burst(e.x, e.z, 3.4, .45, 0xffd050); fx.sparks(e.x, 1, e.z, 16, 0xfff0a0, 11, 6); sfx('boom'); for (const o of [...E]) if (o !== e && Math.hypot(o.x - e.x, o.z - e.z) < 2.7 + o.r) hurt(o, 26, o.x - e.x, o.z - e.z); if (bo && bd < 5) crack(2); if (mode !== 'play') return; } }
        else { s = 0; e.gr = Math.max(.85, e.gr - dt * 3); if (e.t <= 0) { e.st = 0; e.t = rnd(1.4, 2.4); } } }
      if (e.k === 'steam') { // 蒸籠怪：地上連噴三道熱氣，一道比一道遠
        if (e.st === 0) { s *= d > 6 ? 1 : d < 3.4 ? -.7 : 0; if (d < 8 && e.t <= 0) { e.st = 1; e.t = 1.05; for (let i = 0; i < 3; i++) { const R = 2 + i * 2.3, o = zone(e.x + ax * R, e.z + az * R, 1.25, .75 + i * .17, D.d + G.lit * 2); o.steam = 1; o.own = e; } sfx('warn'); } if (d < e.r + .4) harm(5 + G.lit); }
        else { s = 0; if (e.t <= 0) { e.st = 0; e.t = rnd(2, 3.2); } } }
      if (e.k === 'spark') { // 電球：兩顆之間會通電，先閃紅線再放電
        if (!e.mate || e.mate.hp <= 0) e.mate = E.find(o => o !== e && o.k === 'spark' && o.hp > 0 && (!o.mate || o.mate === e || o.mate.hp <= 0) && Math.hypot(o.x - e.x, o.z - e.z) < 9) || null; const m = e.mate; if (m) { m.mate = e; const side = e.ph > m.ph ? 1 : -1, tx = G.x - az * side * 2.6 - ax * 1.2, tz = G.z + ax * side * 2.6 - az * 1.2, l = Math.hypot(tx - e.x, tz - e.z) || 1; ax = (tx - e.x) / l; az = (tz - e.z) / l; if (l < .4) s = 0;
          if (side > 0) { e.bm = ((e.bm ?? 1) + dt) % 3.4; const L = Math.hypot(m.x - e.x, m.z - e.z); if (e.bm > 2.2 && L < 8) { const q = clamp(((G.x - e.x) * (m.x - e.x) + (G.z - e.z) * (m.z - e.z)) / (L * L || 1), 0, 1); if (Math.hypot(G.x - e.x - (m.x - e.x) * q, G.z - e.z - (m.z - e.z) * q) < .6) harm(D.d + G.lit * 2); } } }
        if (d < e.r + .4) harm(6 + G.lit); }
      if (e.k === 'frost') { if (e.st === 0) { s *= d > 6.5 ? 1 : d < 4 ? -.8 : 0; if (d < 8 && e.t <= 0) { e.st = 1; e.t = .9; zone(G.x + G.vx * .3, G.z + G.vz * .3, 2.1, .9, 0).chill = 1; } } else { s = 0; if (e.t <= 0) { e.st = 0; e.t = rnd(2.8, 4); } } if (d < e.r + .4) harm(5 + G.lit); }
      if (e.k === 'cracker') { if (e.st === 0) { if (d < 1.9) { e.st = 1; e.t = .8; e.z0 = zone(e.x, e.z, 2.5, .8, 0); sfx('warn'); } } else { s = 0; e.z0.x = e.m.position.x = e.x; e.z0.m.position.x = e.x; e.z0.m.position.z = e.z0.z = e.z; if (e.t <= 0) { boom(e); e.hp = 0; const i = E.indexOf(e); if (i >= 0) { E.splice(i, 1); EP.cracker.put(e.m); G.kills++; orb(e.x, e.z, 0); } continue; } } }
      if (e.st === 0 && s) { const w = s < 0 ? -1 : 1, l = Math.hypot(ax, az); if (l > .05) { const q = steer(e, ax / l * w, az / l * w, w > 0 ? d : 9); ax = q[0] * l * w; az = q[1] * l * w; } }
      const ic = G.map === 1 && e.k !== 'snow' && onIce(e.x, e.z), gr = ic ? Math.min(1, dt * 2.4) : 1; e.vx = (e.vx || 0) + (ax * s - (e.vx || 0)) * gr; e.vz = (e.vz || 0) + (az * s - (e.vz || 0)) * gr; e.x += (e.vx + e.kx) * dt; e.z += (e.vz + e.kz) * dt; const f = Math.exp(-dt * (ic ? 2.6 : 7)); e.kx *= f; e.kz *= f; for (const o of E) if (o !== e) { const qx = e.x - o.x, qz = e.z - o.z, m = e.r + o.r, qq = qx * qx + qz * qz; if (qq < m * m && qq > 0) { const l = Math.sqrt(qq), p = (m - l) * .25; e.x += qx / l * p; e.z += qz / l * p; o.x -= qx / l * p; o.z -= qz / l * p; } } const ox = e.x, oz = e.z, bk = block(e, e.r); if (bk && e.k === 'marble' && e.st === 2) { let nx = e.x - ox, nz = e.z - oz; const l = Math.hypot(nx, nz) || 1; nx /= l; nz /= l; const q = e.ax * nx + e.az * nz; if (q < 0) { e.ax -= 2 * q * nx; e.az -= 2 * q * nz; e.vx = e.vz = 0; fx.sparks(e.x, .7, e.z, 8, 0x90e8ff, 8, 5); sfx('hit'); if (++e.bn > 2) { e.st = 3; e.t = 1.6; } } } if ((bk || e.bust) && e.k === 'snow' && e.st === 2) { e.bust = 0; e.st = 3; e.t = 2.2; e.gr = 1; fx.burst(e.x, e.z, 3, .45, 0x90d0ff); puff(e.x, .8, e.z, 20, 0xf0f8ff, 8, 5, 1.5); sfx('boom'); shake = Math.max(shake, .25); }
    }
    stepBurn(dt); if (mode !== 'play') return; bossStep(dt * (G.boss?.cold > G.t ? .8 : 1));
    // 風刃
    for (const b of K) { b.l -= dt; if (b.gh) continue; b.x += Math.sin(b.a) * b.s * dt; b.z += Math.cos(b.a) * b.s * dt; if (b.vis) continue; for (const e of [...E]) if (b.p > 0 && e.born <= 0 && !b.h.has(e) && Math.hypot(e.x - b.x, e.z - b.z) < e.r + b.r) { b.h.add(e); b.p--; if (G.rare.ice) e.slow = 1.6; sure = !!b.sure; hurt(e, b.d, Math.sin(b.a) * (b.kb ?? 5), Math.cos(b.a) * (b.kb ?? 5)); sure = false; splitAt(b, e); if (e.hp > 0 && !b.mini) fanHit(e); } const k = bossAt(); if (k && b.p > 0 && !b.h.has(k) && Math.hypot(k.x - b.x, k.z - b.z) < 2 + b.r) { b.h.add(k); b.p = 0; sure = !!b.sure; hurtBoss(b.d * (b.mini ? FB : 1)); sure = false; if (mode === 'play' && !b.mini) { splitAt(b, k); if (mode !== 'play') return; fanHit(k); } } if (b.p <= 0) b.l = Math.min(b.l, .06); }
    // 龍捲風
    for (const t of X) { t.l -= dt; if (t.el && (t.eq = (t.eq ?? .3) - dt) <= 0) { t.eq = .5; if (t.el === 'f') field(t.x, t.z, 1.5, 1.9, pow() * .25, 0, { every: .4 }); ultHit(t.x, t.z, t.r, 0); if (mode !== 'play') return; } if (!t.w && st('thun') && (t.zp = (t.zp ?? .3) - dt) <= 0) { t.zp = .6; const e = near(t.x, t.z, t.r + 2); if (e) { strikeFx(e); e === G.boss ? hurtBoss(pow() * 1.7) : hurt(e, pow() * 2); if (mode !== 'play') return; } } if (G.fus === 'storm' && !t.w && (t.st = (t.st ?? .35) - dt) <= 0) { t.st = .5; const e = near(t.x, t.z, t.r + 2.2, t.hs); if (e) { (t.hs = new Set).add(e); strikeFx(e); e === G.boss ? hurtBoss(pow() * 1.6 * FB) : hurt(e, pow() * 1.6); sfx('thun'); if (mode !== 'play') return; } } t.g = Math.min(1, t.g + dt * 6); const q = near(t.x, t.z, 9); if (q) { const a = Math.atan2(q.x - t.x, q.z - t.z), z = Math.atan2(Math.sin(a - t.a), Math.cos(a - t.a)); t.a += z * Math.min(1, dt * 3); } t.x += Math.sin(t.a) * 2.6 * dt; t.z += Math.cos(t.a) * 2.6 * dt; t.tk -= dt; const hit = t.tk <= 0; if (hit) t.tk = .28; for (const e of [...E]) { const dx = t.x - e.x, dz = t.z - e.z, d = Math.hypot(dx, dz) || 1; if (d < t.r + 1.4) { e.x += (dx / d * 5 - dz / d * 3) * dt; e.z += (dz / d * 5 + dx / d * 3) * dt; if (e.k !== 'cracker' && e.st) { e.st = 0; e.gr = 1; } if (hit && d < t.r) ultDo(() => hurt(e, t.d)); } } for (const b of B) if (Math.hypot(b.x - t.x, b.z - t.z) < t.r * .8) b.l = 0; const b = bossAt(); if (b && hit && Math.hypot(b.x - t.x, b.z - t.z) < t.r + 1.6) { if (b.shd > 0) crack(1); else ultDo(() => hurtBoss(t.d * 1.3)); } if (t.l <= 0) { ultDo(() => nova(t.x, t.z, t.r + .6, pow() * 2 * (t.w || 1) * ultX())); ultHit(t.x, t.z, t.r + .6, 1); { const c = t.ec || fx.tornCol(t.lv); puff(t.x, 1.4, t.z, 26, 0xffc0d8, 10, 7, 1.2); fx.burst(t.x, t.z, t.r * 1.9, .7, c[1]); fx.pillar(t.x, t.z, t.r * .55, 8, .6, c[0]); fx.flash(t.x, 1.5, t.z, t.r * 3, .35, c[1]); fx.sparks(t.x, 1, t.z, 34, c[1], 15, 9); fx.mark(t.x, t.z, t.r * 1.2, c[0]); wob(t.x, 1, t.z, 1); sfx('boom'); stop = Math.max(stop, .05); } shake = Math.max(shake, .25); } }
    // 敵人的彈
    for (const b of B) { b.l -= dt; if (b.cv) { const c = Math.cos(b.cv * dt), n = Math.sin(b.cv * dt), x = b.vx; b.vx = x * c + b.vz * n; b.vz = b.vz * c - x * n; } b.x += b.vx * dt; b.z += b.vz * dt; if (Math.hypot(b.x - G.x, b.z - G.z) < b.r + .42) { if (G.inv <= 0 && G.dashT <= 0) { harm(b.d * (1 - gs('capea') / 100)); b.l = 0; } } if (Math.hypot(b.x, b.z) > RAD + 1) b.l = 0; }
    // 火環
    for (const w of W) { if (w.w > 0) { w.w -= dt; if (w.w <= 0) { sfx('boom'); shake = Math.max(shake, .3); } continue; } w.r += 6.2 * dt; if (w.r > 13) w.dead = 1; const dx = G.x - w.x, dz = G.z - w.z; if (!w.h && Math.abs(Math.hypot(dx, dz) - w.r) < .45) { const q = Math.atan2(dx, dz) - w.a; if (Math.abs(Math.atan2(Math.sin(q), Math.cos(q))) > GAP - .06) { if (G.inv <= 0 && G.dashT <= 0) { w.h = 1; harm(17); } } } }
    // 撿東西
    const mr = (2.2 + .9 * u('move')) * (1 + gs('cape0') / 100); for (const d of DR) { d.t += dt; if (d.t > .6 && Math.hypot(G.x - d.x, G.z - d.z) < 1.5 * (1 + gs('cape0') / 100)) { d.dead = 1; pickUp(d); } } for (const o of O) { o.t += dt; const dx = G.x - o.x, dz = G.z - o.z, d = Math.hypot(dx, dz); if (o.t > .3 && (d < mr || o.g)) o.g = Math.max(1, o.g + dt * 9); if (o.g) { const s = Math.min(1, (6 + o.g * 3) * dt / (d || 1)); o.x += dx * s; o.z += dz * s; } if (d < .6 && o.t > .3) { o.dead = 1; sfx('orb'); if (o.k) heal(18); else if (++G.xp >= G.need) { G.xp -= G.need; G.lv++; G.need = Math.max(3, Math.round((5 + G.lv * 2.5 | 0) * (1 - gs('charm9') / 100))); later(.05, () => { G.joy = 1.4; sfx('lv'); fx.pillar(G.x, G.z, 1.3, 7, .9, 0x2098ff); fx.burst(G.x, G.z, 3.4, .6, 0x2098ff); fx.sparks(G.x, .6, G.z, 18, 0x60d0ff, 5, 11); showPick(false); }); } } }
    hud();
  }
  // 清掉用完的
  const sweep = (a, dead, put) => { let n = 0; for (const o of a) if (dead(o)) put(o); else a[n++] = o; a.length = n; };
  for (const z of Z) z.t -= dt; sweep(Z, z => z.t <= 0, z => { { const q = Math.hypot(G.x - z.x, G.z - z.z), dead = z.own && (z.own.hp <= 0 || z.own.frz > 0); if (z.d && !dead && mode === 'play' && q < z.r && !(z.ri && q < z.ri)) harm(z.d); if (mode === 'play') { if (z.bolt) strikeAt(z); if (z.beat && !dead) { fx.burst(z.x, z.z, z.r, .5, 0xff7a40); sfx('drum'); shake = Math.max(shake, .2); } if (z.ann) { fx.burst(z.x, z.z, z.r, .5, 0xa060ff); shake = Math.max(shake, .3); sfx('drum'); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU, k = (z.ri + z.r) / 2; fx.pillar(z.x + Math.sin(a) * k, z.z + Math.cos(a) * k, .5, 4, .4, 0xb080ff); } } if (z.zap) { const X = Math.sin(z.a), Y = Math.cos(z.a), k = (G.x - z.x) * X + (G.z - z.z) * Y; if (k > 0 && k < z.len && Math.abs((G.x - z.x) * Y - (G.z - z.z) * X) < .75) harm(z.zap); for (const e of [...E]) if (e.born <= 0 && Math.abs((e.x - z.x) * Y - (e.z - z.z) * X) < .75 + e.r) hurt(e, 30); G.beams = (G.beams || []).filter(b => b.t > 0); G.beams.push({ x0: z.x, z0: z.z, x1: z.x + X * z.len, z1: z.z + Y * z.len, t: .26 }); if (!(G.zs > G.t)) { G.zs = G.t + .2; sfx('thun'); uBolt.value = calm ? .15 : .6; shake = Math.max(shake, .3); } } } if (mode !== 'play') { z.bolt = z.chill = 0; } } if (z.ice && mode === 'play') spike(z.x, z.z, z.r); if (z.chill && mode === 'play') chillAt(z.x, z.z, z.r); if (z.bang && mode === 'play') bang(z); if (z.fw && mode === 'play') { const c = [0xffd84a, 0xff5a6a, 0x60d0ff, 0x90f070, 0xff80d0][Math.random() * 5 | 0]; fx.burst(z.x, z.z, z.r * 1.5, .45, c); fx.flash(z.x, 1.4, z.z, z.r * 2.2, .22, c, .8); fx.sparks(z.x, 1.2, z.z, z.fw > 0 ? 26 : 9, c, 12, 9); sfx(z.fw > 0 ? 'boom' : 'dash'); if (z.fw > 0) { const o = Math.random() * TAU; for (let i = 0; i < z.fw; i++) rocket(z.x, z.z, o + i / z.fw * TAU, 6.5, 11, 0, 0, 1.1); } } if (z.root && mode === 'play') { rootUp(z.x, z.z, z.r); sfx('wood'); } if (z.spt && mode === 'play') { spout(z.x, z.z, z.r); sfx('wave'); } if (z.sea && mode === 'play') { const X = Math.sin(z.a), Y = Math.cos(z.a), k = (G.x - z.x) * X + (G.z - z.z) * Y; if (k > 0 && k < z.len && Math.abs((G.x - z.x) * Y - (G.z - z.z) * X) < .8) harm(z.sea); for (let i = 0; i < 9; i++) { const q = (i + .5) / 9 * z.len, x = z.x + X * q, y = z.z + Y * q; if (Math.hypot(x, y) < RAD) { fx.pillar(x, y, .8, 3.2, .4, 0x40c8d8); puff(x, .5, y, 2, 0xd8fbff, 4, 5); } } sfx('wave'); } if (z.steam && mode === 'play' && !(z.own && (z.own.hp <= 0 || z.own.frz > 0))) { fx.pillar(z.x, z.z, .75, 4.6, .55, 0xf0e8ff, .9); puff(z.x, .5, z.z, 9, 0xffffff, 3, 8, 1.5); sfx('dash'); } if (z.fall) { (z.fp || lanP).put(z.fall); if (mode === 'play') { if (z.pop) { const o = Math.random() * TAU; for (let i = 0; i < z.pop; i++) shot(z.x, z.z, o + i / z.pop * TAU, 4.8, 14, [0xff4a4a, 0xffc22e, 0x20d0b0, 0xff70b0][i % 4], .36); } puff(z.x, .4, z.z, 12, 0xffa040, 7, 4, 1.2); ring(z.x, z.z, .4, 2, .3, 0xffa040); sfx('boom'); } } (z.ann || (z.line ? lineP : zoneP)).put(z.m); });
  const fin = mode === 'end'; sweep(TR, o => o.t <= 0 || fin, o => trP.put(o.m)); sweep(PO, o => o.n > 1 || fin, o => poP.put(o.m)); sweep(WH, o => o.t <= 0 || fin, o => whP.put(o.m));
  sweep(FD, f => f.t <= 0 || fin, offField); sweep(WD, w => w.l <= 0 || fin, w => wdP.put(w.m));
  sweep(B, b => b.l <= 0, b => shotP.put(b.m)); sweep(K, b => b.l <= 0 || fin, b => bladeP.put(b.m)); sweep(W, w => w.dead || mode === 'end', w => waveP.put(w.m)); sweep(DR, d => d.dead, dropOff); sweep(R, f => f.t <= 0 || mode === 'end', f => fireP.put(f.m)); sweep(F, f => f.t <= 0 || mode === 'end', f => chP.put(f.m)); sweep(H, f => f.l <= 0 || mode === 'end', f => { fx.flash(f.x, .8, f.z, 1.8, .2, f.pl ? 0xffb040 : 0x40b0ff, .6); (f.pl || fireP).put(f.m); }); sweep(X, t => t.l <= 0 || mode === 'end', t => tornP.put(t.m)); sweep(O, o => o.dead, o => orbP.put(o.m)); if (mode === 'end' && G.endT > 0) { G.endT -= dt / slow; if (G.endT <= 0) { $('end').classList.toggle('win', G.win); $('end').hidden = false; $('summary').scrollTop = 0; $('hud').hidden = true; if (G.win && G.boss) { const b = G.boss, w = VW / VH < .8 ? 3.6 : 4.6; G.x = b.x - w; G.z = b.z - .6; G.vx = G.vz = 0; G.a = .15; G.pal = { x: b.x + w, z: b.z - .6, y: 0, a: -.15 }; for (const s of [-w, w]) { fx.burst(b.x + s, b.z - .6, 2.4, .5, 0xffb040); fx.sparks(b.x + s, 1, b.z - .6, 14, 0xffd070, 6, 9); } } $('msg').style.opacity = 0; } }
}

/* ---------- 畫 ---------- */
const V3 = new T.Vector3, toScr = (x, y, z) => { V3.set(x, y, z).project(C); return [(V3.x + 1) / 2 * VW, (1 - V3.y) / 2 * VH, V3.z]; };
let gt = 0, drawN = 0, gearOn = false, spinA = 0;
// 表情：眼睛開合、嘴巴開合、眉毛（負的是兇）、笑眼、眼珠左右上下、流蘇甩動。慢慢變過去，不會跳
const face = (m, dt, eye, mouth, brow = 0, happy = 0, lx = 0, ly = 0, sway = 0, sp = 16) => { const a = m.f.a.value, b = m.f.b.value, k = Math.min(1, dt * sp); a.x += (eye - a.x) * Math.min(1, dt * 30); a.y += (mouth - a.y) * k; a.z += (brow - a.z) * k; a.w += (happy - a.w) * k; b.x += (lx - b.x) * k; b.y += (ly - b.y) * k; b.z += (sway - b.z) * k; };
const blink = ph => { const q = (gt * .31 + ph) % 1; return q < .035 || q > .07 && q < .1 && ph % 1 > .5 ? .06 : 1; };
function draw(dt) {
  rn.info.reset(); const menu = mode === 'menu'; gt += dt; uT.value = gt; stepSky(dt); uP.value.set(G.x, 0, G.z); const run = Math.min(1, Math.hypot(G.vx, G.vz) / 5), dsh = G.dashT > 0; hero.visible = true; G.sq = Math.max(0, G.sq - dt * 7); const lose = mode === 'end' && !G.win; hero.position.set(G.x, 0, G.z); if (G.plaza) { spinA *= Math.exp(-dt * 4); for (const v of AV.values()) v.draw(dt); } hero.rotation.y = G.a + (G.plaza ? spinA : 0); const foot = heroK !== 'feng'; hb.position.y = (foot ? .36 + Math.abs(Math.sin(gt * 11)) * .13 * run : .58) + Math.sin(gt * 5) * (foot ? .025 : .07) + (G.jmp ? G.jmp.sw ? .25 : Math.sin(clamp(1 - G.jmp.t / .42, 0, 1) * Math.PI) * 2.3 : 0); hb.rotation.x = dsh ? .7 : run * .22 + G.sq * .25 + (menu ? 0 : up2(G.a) * .7); hb.rotation.z = lose ? .9 : Math.sin(gt * 9) * .06 * run; const k = 1 + G.sq * .1; hb.scale.set(.62 * k, .62 * (2 - k), .62 * k); skirt.rotation.y = -gt * 11; skirt.visible = !lose && !foot; hb.visible = !(mode === 'play' && !G.jmp && !G.plaza && G.inv > 0 && G.t > 1.2 && Math.sin(gt * 40) > .3);
  // 手：走路擺動、出招往前揮、衝刺往後、放龍捲風舉高
  uW.value += dt * (dsh ? 2.4 : 1 + run * .5); G.up2 = Math.max(0, (G.up2 || 0) - dt * 2.2); arms.forEach((a, i) => { const s = i ? 1 : -1, w = Math.sin(gt * 11 + i * Math.PI) * run, c = i === G.cut % 2 ? Math.sin(Math.min(1, G.sq) * Math.PI) : 0, up = mode === 'end' && G.win ? .7 + .3 * Math.sin(gt * 8) : Math.min(1, G.up2 * 1.6), wv = menu && i ? Math.max(0, Math.sin(gt * .9)) : i && G.wv > 0 ? 1 : 0; a.position.set(s * (.8 + wv * .18 - c * .35), .66 + w * .1 + up * .85 + wv * (.55 + .12 * Math.sin(gt * 12)) + Math.sin(gt * 3 + i) * .04, .5 + w * .28 + c * .75 - (dsh ? .8 : 0)); });
  { const c = clamp(G.chill, 0, .9) / .9, z = G.fz > 0; for (const m of hb.mats) { m.emissive.set(dsh ? 0x9ac8ff : 0x2a80ff); m.emissiveIntensity = dsh ? .7 : z ? .55 : c * .5; } cube.visible = z; if (z) { cube.position.set(G.x + Math.sin(gt * 50) * .04, 1.15, G.z); cube.rotation.y = 1; } }
  { const hurtT = G.inv > .35 && G.t > 1.5 && mode === 'play', low = G.hp < G.mhp * .3, won = mode === 'end' && G.win, gl = Math.sin(gt * .6) * .045; G.joy = Math.max(0, (G.joy || 0) - dt);
    if (won || G.joy > 0) face(hb, dt, .32, 1.25 + .2 * Math.sin(gt * 9), 0, 1); else if (lose) face(hb, dt, .07, .35); else if (hurtT) face(hb, dt, .1, 1.5); else if (dsh) face(hb, dt, .6, .55, 0, 0, 0, 0, 0, 30); else face(hb, dt, blink(.7) * (low ? .7 : 1), G.sq > .2 || G.up2 > .3 ? 1.6 : menu ? 1 + .3 * Math.max(0, Math.sin(gt * 2.2)) : low ? .5 : .9, 0, menu && Math.sin(gt * .9) > .45 ? 1 : 0, gl, menu ? .02 : 0);
    if (G.bd) {
      const p = G.pal, m = pals[G.bd], act = p.w>0 || p.j>0 || p.r>0;
      const cheer = won || G.joy>0 || p.hop>.1 || (menu && !reducePal.matches && gt%6.5>5.45);
      const sway = reducePal.matches ? 0 : Math.sin(gt*5)*(act ? .34 : .1+run*.15);
      if (cheer) face(m,dt,.26,1.45+.16*Math.sin(gt*10),.55,1,0,0,sway);
      else if (hurtT || lose) face(m,dt,lose ? .28 : 1.3,.48,.92,0,0,0,sway);
      else if (act) face(m,dt,1.18,1.7,-.85,0,0,0,sway,24);
      else face(m,dt,blink(.64),1+.24*Math.sin(gt*2.7),.3*Math.sin(gt*1.7),0,-gl,0,sway);
    }
  }

  for (const e of E) { { const ang = Math.atan2(G.x - e.x, G.z - e.z) - e.a, lx = Math.sin(ang) * .07 + Math.sin(gt * 1.3 + e.ph) * .015, sw = -Math.sin(e.a) * .1; if (e.fl > .25) face(e.m, dt, .15, .5, 1.6, 0, 0, 0, .3, 40); else if (e.st === 1) face(e.m, dt, e.k === 'cracker' ? 1.5 : .62, 1.9 + .3 * Math.sin(gt * 30), -1.1, 0, lx, 0, 0); else if (e.st === 2) face(e.m, dt, 1.35, 2.5, -1.3, 0, 0, 0, .35, 30); else face(e.m, dt, blink(e.ph), .9 + .3 * Math.sin(gt * 3 + e.ph), -.25 + .3 * Math.sin(gt * 1.9 + e.ph), 0, lx, 0, sw); }
    const m = e.m, D = { s: ED[e.k].s, y: ED[e.k].y * (e.sc ? 1.3 : 1) }, b = e.born > 0 ? 1 - e.born / .45 : 1; let s = D.s * b * (e.gr || 1) * (e.sc || 1), sy = s; if (e.gl) { e.gl.position.set(e.x, 1.5, e.z); e.gl.material.opacity = (.42 + .12 * Math.sin(gt * 5)) * b; if (Math.random() < dt * 9) fx.sparks(e.x + rnd(-.9, .9), rnd(.3, 2), e.z + rnd(-.9, .9), 1, 0xffc040, .6, 6); } if (e.k === 'snow' || e.k === 'marble') { m.position.set(e.x, D.y * (e.gr || 1) + (e.st === 0 ? Math.abs(Math.sin(gt * 7 + e.ph)) * .22 : 0), e.z); } else if (e.k === 'drum') { const j = Math.abs(Math.sin(gt * 6 + e.ph)), u = e.st === 1 ? 1 - e.t / .95 : 0; m.position.set(e.x, D.y + (e.st === 0 ? j * .3 : e.st === 1 ? Math.sin(u * Math.PI) * 1.1 : 0), e.z); if (e.st === 1) { sy *= 1 + .15 * u; } if (e.st === 3) { sy *= .84; s *= 1.1; } } else if (e.k === 'cracker') { const j = Math.abs(Math.sin(gt * 9 + e.ph)); m.position.set(e.x, D.y + j * .25, e.z); if (e.st) { s *= 1 + .18 * Math.sin(gt * 40); sy = s; } } else { m.position.set(e.x, D.y + Math.sin(gt * 4 + e.ph) * .14, e.z); if (e.st === 1) { s *= 1.16; sy *= .86; } } { const q = Math.sin(gt * 5.5 + e.ph) * .035 + e.fl * .16; s *= 1 + q; sy *= 1 - q; } m.scale.set(s, sy, s); m.rotation.order = 'YXZ'; m.rotation.z = Math.sin(gt * 3.2 + e.ph) * .09 + e.fl * .2 * Math.sin(e.ph * 9); m.rotation.y = e.a; m.rotation.x = (e.k === 'snow' || e.k === 'marble') && e.st === 2 ? (e.rl = (e.rl || 0) + dt * e.v * 1.3) : (e.st === 2 ? .4 : 0) + up2(e.a); if (e.st !== 2) e.rl = 0; if (e.k === 'helm' && e.st === 3) { m.rotation.x = -.35; m.position.y -= .08; } if (e.k === 'glider' && e.st === 2) { m.position.y += Math.sin((1 - Math.max(0, e.t) / e.T) * Math.PI) * 2.6; m.rotation.x = .5 + up2(e.a); } if (e.k === 'crab' && e.st === 3) { m.rotation.z += Math.PI + Math.sin(gt * 14) * .16; m.position.y += .25; } if (e.k === 'snow' && e.st === 3) m.rotation.z += Math.sin(gt * 12) * .25; // 受擊只偏移模型，不移動判定位置或取消怪物的蓄力。
    if (e.impact > 0 && !calm) {
      const t = 1-e.impact/.21;
      const kick = Math.sin(t*TAU)*Math.pow(1-t,2)*(e.lastCr ? .37 : .23)*(e.el ? .55 : 1);
      m.position.x += Math.sin(e.recoil)*kick;
      m.position.z += Math.cos(e.recoil)*kick;
      m.rotation.z -= Math.sin(e.recoil-e.a)*kick;
    }
    const w = e.fl > 0 ? e.fl : e.st === 1 ? .35 + .3 * Math.sin(gt * 30) : 0; for (const q of m.mats) { q.emissive.set(e.fl > 0 ? (e.lastCr ? 0xffbb46 : 0x98dcff) : e.yl > G.t && e.frz > 0 ? 0xffa820 : e.frz > 0 || e.slow > 0 ? 0x3090ff : 0xff3020); q.emissiveIntensity = Math.max(w, e.frz > 0 ? .8 : e.slow > 0 ? .35 : 0); } }
  const b = G.boss; if (b) { const hz = b.dizzy > 0; kingG.position.set(b.x, 2.95 + b.y + Math.sin(gt * 2.6) * .16 - (hz ? .35 : 0), b.z); kingG.rotation.set((hz ? .1 : 0) + up2(b.a), b.a, hz ? Math.sin(gt * 9) * .22 : Math.sin(gt * 2) * .04); const w = b.fl * .5; for (const q of bA.mats) { q.emissive.set(b.fl > .3 ? 0xffffff : b.q ? 0x1060ff : b.th ? 0x7a20ff : 0xff3a10); q.emissiveIntensity = Math.max(w, b.rage ? (.22 + .1 * Math.sin(gt * 8)) * (b.li ? .5 : 1) : 0); } kGlow.material.opacity = (b.rage ? .75 : .45) * (b.li ? .55 : 1); if (mode === 'end' && G.win) { kingG.rotation.y = Math.sin(gt * 2) * .3; kingG.position.y += Math.abs(Math.sin(gt * 4)) * .5; } }
  if (b) { // 王的表情和身體：蓄力吸氣、起跳壓扁、落地彈、頭昏轉眼珠
    const won = mode === 'end' && G.win, hz = b.dizzy > 0, r = b.rage ? 1 : 0, q = b.T ? clamp(1 - b.t / b.T, 0, 1) : 0, br = Math.sin(gt * 2.6) * .022; b.sqz = Math.max(0, (b.sqz || 0) - dt * 2.4); let sx = 1 - br, sy = 1 + br; shield.material.color.set(b.li ? 0xffc040 : b.th ? 0xb070ff : b.dr ? 0x60f0e8 : b.wd ? 0xa0e060 : b.fo ? 0xffc868 : 0x7ad0ff); if (b.shd > 0 && b.th && dt > 0 && Math.random() < dt * 14) fx.sparks(b.x + rnd(-2.5, 2.5), rnd(1, 5), b.z + rnd(-2, 2), 2, 0xffe060, 5, 3); (b.q ? qFire : kFire).tick(gt, r + (b.st === 'spin' || b.st === 'rain' ? .5 : 0)); qFire.visible = !!b.rage; shield.visible = b.shd > 0; if (b.shd > 0) { shield.position.set(b.x, 2.9 + b.y, b.z); shield.rotation.y = gt * .7; shield.scale.setScalar(1.35 + .04 * Math.sin(gt * 6)); } uStorm.value += ((b.storm && !won ? 1 : 0) - uStorm.value) * Math.min(1, dt * 1.5); $('storm').style.opacity = (uStorm.value * .9).toFixed(2); if (bA.visible && dt > 0 && Math.random() < dt * (r ? 26 : 12)) fx.sparks(b.x + rnd(-1.8, 1.8), 4.6 + b.y + rnd(0, 1), b.z - .6, 1, b.q ? 0x80d8ff : b.th ? (r ? 0xffe060 : 0xc090ff) : b.dr ? 0x80f0f0 : b.wd ? 0xa0f070 : r ? 0xff5a18 : 0xffa030, 1.6, 9);
    const at = Math.atan2(G.x - b.x, G.z - b.z) - b.a, lx = clamp(Math.sin(at), -1, 1) * .09;
    if (won) face(bB, dt, 1 + .12 * Math.sin(gt * 5), 1.15 + .4 * Math.abs(Math.sin(gt * 6)), .6 + .5 * Math.sin(gt * 3), 0, 0, 0, Math.sin(gt * 4) * .15);
    else if (hz) { face(bA, dt, .75 + .2 * Math.sin(gt * 6), .55 + .2 * Math.sin(gt * 8), 1.9, 0, Math.cos(gt * 9) * .08, Math.sin(gt * 9) * .055, Math.sin(gt * 9) * .3); sx *= 1.05; sy *= .95; }
    else if (b.st === 'fan') { face(bA, dt, 1.2, 1.2 + (.85 - b.t) * 1.6, -1.4, 0, lx); const k = clamp(.85 - b.t, 0, .85) * .14; sx *= 1 + k; sy *= 1 + k; }
    else if (b.st === 'slam') { const k = q < .16 ? -.2 * Math.sin(q / .16 * Math.PI) : .12 * Math.sin(q * Math.PI); sy *= 1 + k; sx *= 1 - k * .7; face(bA, dt, 1.45, q > .7 ? 2.1 : .5, -1.5, 0, lx, q > .4 ? -.05 : .04, .3, 24); }
    else if (['spike', 'ice8', 'freeze', 'chase', 'net', 'beat', 'dive', 'surf', 'spout', 'bub', 'cage', 'leaf', 'cones', 'call', 'rows', 'mortar', 'chain', 'wheel'].includes(b.st) || b.st === 'spin' || b.st === 'rain' || b.st === 'crack' || b.st === 'wave') face(bA, dt, .8, 1.8 + .35 * Math.sin(gt * 18), -1.7, 0, lx, .02, .35);
    else face(bA, dt, b.fl > .6 ? .35 : blink(.4), .85 + .25 * Math.sin(gt * 2.3) + r * .35, (r ? -1.2 : -.35) + .35 * Math.sin(gt * 1.4), 0, lx, 0, Math.sin(gt * 2) * .08);
    const z = b.sqz * Math.cos((1 - b.sqz) * 11) * .26; kingG.scale.set(1.35 * sx * (1 + z), 1.35 * sy * (1 - z), 1.35 * sx * (1 + z)); }
  for (const q of FL) { q.m.position.set(q.x, q.moon ? 1 : 1.2 + Math.min(1, q.t * 2.2) * 1.3, q.z); q.m.rotation.y = q.moon ? gt * 14 : gt * 2; if (q.moon) q.m.rotation.z = .25; }
  drawHero(dt);
  for (const b of K) { if (b.gh) continue; b.m.position.set(b.x, .95, b.z); b.m.rotation.y = b.a - Math.PI / 2; b.m.scale.setScalar(b.r * 1.75 * b.v); b.m.rotation.y += (.46 - b.l) * (b.v > 1 ? 1.2 : 0); b.m.material.uniforms.t.value = calm ? 0 : .46 - b.l; b.m.material.uniforms.o.value = Math.min(1, b.l * 7); }
  for (const k in pals) {
    const m = pals[k];
    m.visible = G.bd === k && !gearOn;
    if (m.visible) posePal(m, k, G.pal, menu, run);
  }
  for (const f of R) { const k = Math.min(1, f.t * 1.6, (1.8 - f.t) * 9); f.m.position.set(f.x, .42 * k, f.z); f.m.rotation.y = f.ph; f.m.scale.setScalar(.85 * k * (1 + .12 * Math.sin(gt * 30 + f.ph))); }
  for (const d of DR) { const k = Math.min(1, d.t * 3), w = d.m.k * k; d.m.position.set(d.x, 1.15 + Math.sin(gt * 3) * .13 + Math.sin(k * Math.PI) * 1.4, d.z); d.m.rotation.set(.25, gt * 1.8, 0); d.m.scale.setScalar(w); d.b.scale.set(k, k * (1 + d.it.r * .25), k); }
  bub.visible = mode === 'play' && !!gs('hat3') && G.icT <= 0; if (bub.visible) { bub.position.set(G.x, 1.15, G.z); bub.rotation.y = gt; } if (G.g.leg && dt > 0 && (mode === 'play' || menu) && Math.random() < dt * 7) fx.sparks(G.x + rnd(-.8, .8), rnd(.2, 1.4), G.z + rnd(-.8, .8), 1, 0xffc850, .5, 5);
  // 武器：平常拿右手；首頁換到左手，才不會被夥伴擋住
  if (hero.fan) { const f = hero.fan, s = Math.sin(Math.min(1, G.sq) * Math.PI), h = menu && !gearOn ? -1 : 1, a = arms[h < 0 ? 0 : 1].position, p = ARMP[heroK] || [0, 0, 0]; f.position.set(a.x + h * (.2 + p[0] + (heroK === 'yu' && menu ? .3 : 0)), a.y + .16 + p[1], a.z + .2 + p[2]); if (heroK === 'yu') f.rotation.set((menu ? .95 : .5) + s * .9, gt * .5 % TAU, 0, 'ZXY'), f.rotation.z = h * -(menu ? .42 : .3) + Math.sin(gt * 3) * .04; else f.rotation.order = "XYZ", f.rotation.set(.1 + s * .9, h * (-.25 - s * .7), h * (-(menu ? .5 : .75) + s * 1.5) + Math.sin(gt * 3) * .06); }
  drawUps(dt);
  for (const f of H) { f.m.position.set(f.x, .85, f.z); f.m.rotation.y = gt * 9 + f.a; f.m.scale.setScalar((f.pl ? .62 : 1.15) * Math.min(1, f.l * 7) * (1 + .15 * Math.sin(gt * 40 + f.a * 9))); }
  for (const t of X) { const s = t.r / 1.75 * t.g * Math.min(1, t.l * 5); t.m.position.set(t.x, 0, t.z); t.m.scale.set(s, s * 1.05, s); t.m.rotation.y = -gt * 13; }
  fx.trail(G.x, G.z, dsh, dt, u('dash') ? 0xff8a20 : 0x2888ff); fx.update(dt, gt, X, C);
  for (const b of B) b.m.position.set(b.x, .95, b.z); for (const o of O) { o.m.position.set(o.x, .5 + Math.sin(gt * 5 + o.x) * .1 + Math.max(0, .3 - o.t) * 3, o.z); o.m.rotation.y = gt * 3; }
  for (const w of W) { w.m.position.set(w.x, 0, w.z); w.m.rotation.y = w.a; w.m.scale.set(w.r, 1, w.r); const o = w.w > 0 ? .45 + .35 * Math.sin(gt * 22) : Math.min(1, (13 - w.r) * .5); w.m.children[0].material.opacity = o; w.m.children[1].material.opacity = o * .5; }
  { let n = 0; const bl = (x, z, r) => { if (n < NB) blob.setMatrixAt(n++, M4.makeScale(r, 1, r).setPosition(x, .035, z)); }; bl(G.x, G.z, 1.15); if (heroK === 'ou' && mode !== 'menu' && !G.plaza) for (const p of PU) bl(p.x, p.z, p.s * .75); if (G.bd) bl(G.pal.x, G.pal.z, .85); for (const v of AV.values()) { bl(v.x, v.z, 1.15); if (v.b) bl(v.bx, v.bz, .85); } for (const e of E) bl(e.x, e.z, e.r * 1.75 * (e.born > 0 ? 1 - e.born / .45 : 1)); if (b) bl(b.x, b.z, 3 * (1 - Math.min(.7, b.y / 14))); blob.count = n; blob.instanceMatrix.needsUpdate = true; }
  for (let i = SP.length; i--;) { const p = SP[i]; p.a += dt; const k = p.a / p.t; if (k >= 1) { spkP.put(p.m); SP.splice(i, 1); continue; } const u = Math.min(1, p.a * 14), e = k > .7 ? 1 - (k - .7) / .3 : 1; p.m.scale.set(p.r * .95, p.r * .95 * u * e * (1 + .15 * Math.sin(Math.min(1, p.a * 5) * Math.PI)), p.r * .95); }
  for (const f of F) { const o = Math.min(1, f.t * 2, (3.6 - f.t) * 5); f.m.rotation.y = gt * .5; f.m.children[0].material.opacity = (.34 + .08 * Math.sin(gt * 6)) * o; f.m.children[1].material.opacity = .9 * o; f.m.children[2].material.opacity = .6 * o; }
  drawTrain(); drawForts();
  for (const z of Z) { const q = 1 - z.t / z.T; if (z.fall) { z.fall.position.set(z.x, .5 + z.t * z.t * 15, z.z); z.fall.rotation.y = gt * 5; } if (z.ann) { z.m.material.opacity = .3 + .35 * q + (q > .75 ? .15 * Math.sin(gt * 50) : 0); continue; } if (z.line) z.m.children[1].scale.set(z.wd || .9, 1, z.len * q + .01); else z.m.children[1].scale.setScalar(Math.max(.01, z.r * q)); }
  drawProps(dt);
  for (let i = rings.length; i--;) { const r = rings[i]; r.t -= dt; if (r.t <= 0) { ringP.put(r.m); rings.splice(i, 1); continue; } const q = 1 - r.t / r.T; r.m.scale.setScalar(r.r0 + (r.r1 - r.r0) * (1 - (1 - q) ** 2)); r.m.material.opacity = r.o * (1 - q); }
  for (let i = 0; i < NP; i++) { const p = PT[i]; if (p.l > 0) { p.l -= dt * p.d; p.vy -= dt * 11; p.x += p.vx * dt; p.y = Math.max(.08, p.y + p.vy * dt); p.z += p.vz * dt; const s = Math.max(0, p.l) * p.s; M4.makeScale(s, s, s).setPosition(p.x, p.y, p.z); } else M4.makeScale(0, 0, 0); pm.setMatrixAt(i, M4); } pm.instanceMatrix.needsUpdate = true;
  for (const s of world.sky) if (s.visible) { s.position.y += s.sp * dt; s.rotation.y += dt * .4; if (s.position.y > 24) s.position.y = -2; }
  // 箭頭指向最近的暗燈塔
  let tx = null; if (mode === 'play' && !G.plaza && !G.en && !G.boss && G.fight < 0 && G.lit < 3) { let q = 99; LAMPS.forEach((l, i) => { if (!world.zones[i].lit.visible) { const d = Math.hypot(l[0] - G.x, l[1] - G.z); if (d < q) { q = d; tx = l; } } }); } arrow.visible = !!tx; if (tx) { const a = Math.atan2(tx[0] - G.x, tx[1] - G.z), r = 2.95 + Math.sin(gt * 6) * .14; arrow.position.set(G.x + Math.sin(a) * r, .35, G.z + Math.cos(a) * r); arrow.rotation.set(Math.PI / 2, 0, -a, 'XYZ'); }
  // 鏡頭
  shake = Math.max(0, shake - dt * 1.8); let camX = G.jmp?.sw ? G.jmp.ox : G.x + G.vx * .12, camZ = G.jmp?.sw ? G.jmp.oz : G.z + G.vz * .12; if (b && mode === 'play') { const w = VW / VH < .8 ? .32 : .45; camX += (b.x - camX) * w; camZ += (b.z - (w > .4 ? 1.5 : 0) - camZ) * w; } if (mode === 'end' && G.win) { camX = (b || G).x; camZ = (b || G).z; } cam.x += (camX - cam.x) * Math.min(1, dt * 6); cam.z += (camZ - cam.z) * Math.min(1, dt * 6); const sx = (Math.random() - .5) * shake * .7, sz = (Math.random() - .5) * shake * .7, D = camD * (b && mode === 'play' ? VW / VH < .8 ? 1.1 : 1.16 : mode === 'end' && G.win ? 1.12 : 1), an = mode === 'end' && G.win ? .55 : .83; C.position.set(cam.x + sx, D * Math.sin(an), cam.z + D * Math.cos(an) + sz); look.set(cam.x + sx, mode === 'end' && G.win ? (VW / VH < .8 ? (G.loot.length ? -2.5 : -1.2) : 2.4) : .8, cam.z + .8); if (menu && gearOn) {
    const {width, height} = turn.getBoundingClientRect();
    const space = Math.max(100, Math.min(width, height - 38));
    // 避免直式畫面把鏡頭拉進村莊前景的樹叢
    const distance = 4.65 * VH / space;
    C.zoom = Math.min(1, 8 / distance);
    C.position.set(0, 2.2, G.z + Math.min(distance, 8));
    look.set(0, 1.36, G.z);
    C.setViewOffset(VW, VH, (VW-width)/2, (VH-height+38)/2, VW, VH);
    G.a = turnAngle + spinA;
    hero.rotation.y = G.a;
    spinA *= Math.exp(-dt * 4);
  } else if (menu) {
    const wide = VW / VH >= .95, w = wide ? 3 : .5;
    C.position.set(Math.sin(gt * .22) * .9 + w, 2.3, G.z + (wide ? 7.5 : 10.5));
    look.set(w, wide ? 1.5 : 1.36, G.z);
    if (!wide) {
      // 角色構圖只使用標題與操作區中間的空間，煉獄多一列時也保留月兔的臉。
      const gap = stageSpace.getBoundingClientRect();
      C.zoom = Math.max(.48, Math.min(1.12, gap.height * 2.42 / VH, VW * 2.18 / VH));
      C.setViewOffset(VW, VH, 0, (VH-gap.top-gap.bottom)/2, VW, VH);
    }
  }
  { // 運鏡：k 是電影鏡頭的比重，0 就是平常的鏡頭
    const won = mode === 'end' && G.win && !G.en && b && !calm, inn = cine.t > 0 && mode === 'play' && b; let k = 0, p = 0;
    if (inn) { p = 1 - cine.t / cine.T; k = ease(clamp((cine.T - cine.t) / .5, 0, 1)) * ease(clamp(cine.t / .45, 0, 1)); }
    else if (won && G.endT > 0) { p = 1 - G.endT / 3.4; k = ease(clamp(p * 5, 0, 1)) * ease(clamp(G.endT / 1.1, 0, 1)); }
    if (k > 0) { const a = cine.a + (p - .5) * (won ? .7 : .55), d = cine.d * (won ? 1.05 : 1.12 - .16 * p); V3.set(b.x + Math.sin(a) * d + sx * .5, won ? 2 + p * 1.6 : 1.5 + p * .5, b.z + Math.cos(a) * d); C.position.lerp(V3, k); V3.set(b.x, won ? 3.7 : 3.9, b.z); look.lerp(V3, k); kingG.rotation.y += Math.atan2(Math.sin(cine.a - kingG.rotation.y), Math.cos(cine.a - kingG.rotation.y)) * k; }
    // 還是擋在鏡頭前的小風和夥伴先不畫
    if (k > .45) { if (gapTo(b, cine.a, cine.d, G.x, G.z) < 2.6) hero.visible = false; if (G.bd && gapTo(b, cine.a, cine.d, G.pal.x, G.pal.z) < 2.4) pals[G.bd].visible = false; for (const o of BK) if (!o.dead && gapTo(b, cine.a, cine.d, o.x, o.z) < o.r + 1.9) o.m.visible = false; }
    const film = inn ? 1 : won && G.endT > .5 ? 2 : 0; if (film !== cine.on) { cine.on = film; document.body.classList.toggle('cine', film > 0); document.body.classList.toggle('cineW', film === 2); }
  }
  if (!gearOn && (!menu || VW / VH >= .95) && C.view?.enabled) { C.zoom = 1; C.clearViewOffset(); }
  C.lookAt(look); world.dome.position.set(C.position.x, 0, C.position.z); if (menu) uBolt.value *= .9; { const q = 24 / 1024, X = Math.round(cam.x / q) * q, Y = Math.round(cam.z / q) * q; sun.target.position.set(X, 0, Y); sun.position.set(X + sunD.x, sunD.y, Y + sunD.z); }
  post.tick(dt); if (P.fine > 1 && !Q || menu || drawN++ % QS[Q][1] === 0) rn.shadowMap.needsUpdate = true;
  world.fill(); if (usePost) post.render(S, C, QS[Q][2]); else rn.render(S, C); if (oldMats) { oldMats(); oldMats = null; } overlay(dt);
  // 按鈕冷卻
  const dc = G.dN > 0 ? 0 : G.dCd / G.dMax, tc = G.tCd / (G.tMax || 8); $('dash').children[0].style.setProperty('--c', dc * 360 + 'deg'); $('torn').children[0].style.setProperty('--c', tc * 360 + 'deg'); for (const [i, c, s] of [['dash', dc, G.dCd], ['torn', tc, G.tCd]]) { const e = $(i), off = c > 0; if (e.off && !off && mode === 'play') { e.classList.remove('rdy'); void e.offsetWidth; e.classList.add('rdy'); } e.off = off; e.classList.toggle('off', off); const n = off && s > .9 ? String(Math.ceil(s)) : ''; if (e.n !== n) e.children[2].textContent = e.n = n; }
  if (msgT > 0) { msgT -= dt; if (msgT <= 0) $('msg').style.opacity = 0; }
}
// 落點外側的符號跟著原本的紅圈計時。中央留空，讓玩家看見小風。
function drawArrival(b) {
  const phase=clamp(1-b.t/1.5,0,1);
  const count=fx.lite?6:10;
  ov.save();
  ov.fillStyle=b.q?'#b9f6ff':b.th?'#e8baff':'#ffd684';
  ov.strokeStyle='#291334';
  ov.lineWidth=1.5;
  for (let i=0;i<count;i++) {
    const a=TAU*i/count+(calm?0:phase*.6);
    const r=calm?3.4:3.32+1.22*(1-phase)**2;
    const [x,y,z]=toScr(b.x+r*Math.cos(a),.18,b.z+r*Math.sin(a));
    if (z>1 || z< -1) continue;
    ov.save();ov.translate(x,y);
    const scale=clamp(VH/500,.7,1.12);
    ov.scale(scale,scale);
    ov.beginPath();
    if(b.th) {
      ov.moveTo(1,-8);ov.lineTo(-5,1);ov.lineTo(-1,1);ov.lineTo(-2,8);ov.lineTo(5,-2);ov.lineTo(1,-2);
    } else if(b.q) {
      for(let k=0;k<12;k++){
        const angle=k*TAU/12, len=k%2?2.4:7;
        ov.lineTo(Math.cos(angle)*len,Math.sin(angle)*len);
      }
    } else {
      ov.moveTo(0,-8);ov.quadraticCurveTo(0,-2,6,0);ov.quadraticCurveTo(0,2,0,8);
      ov.quadraticCurveTo(0,2,-6,0);ov.quadraticCurveTo(0,-2,0,-8);
    }
    ov.closePath();ov.stroke();ov.fill();ov.restore();
  }
  ov.restore();
}
function overlay(dt) {
  ov.clearRect(0, 0, VW, VH); ov.textAlign = 'center'; ov.lineJoin = 'round';
  if (G.boss?.st === 'in' && mode === 'play') drawArrival(G.boss);
  for (const e of E) if (e.hp < e.mhp && e.born <= 0) { const [x, y] = toScr(e.x, 2.5, e.z); if (e.el) { ov.fillStyle = '#1a0f38cc'; ov.fillRect(x - 35, y - 9, 70, 8); ov.fillStyle = '#ffb52e'; ov.fillRect(x - 34, y - 8, 68 * Math.max(0, e.hp / e.mhp), 6); ov.font = '900 15px system-ui,sans-serif'; ov.lineWidth = 4; ov.strokeStyle = '#3a1c08'; ov.strokeText('菁英', x, y - 14); ov.fillStyle = '#ffd870'; ov.fillText('菁英', x, y - 14); continue; } ov.fillStyle = '#1a0f38cc'; ov.fillRect(x - 17, y, 34, 5); ov.fillStyle = '#ff7a5a'; ov.fillRect(x - 16, y + 1, 32 * Math.max(0, e.hp / e.mhp), 3); }
  if (G.bolts) for (const b of G.bolts) { b.t -= dt; if (b.t <= 0) continue; let [x, y] = toScr(b.x, .3, b.z); ov.globalAlpha = Math.min(1, b.t * 9); for (const [w, c] of [[15, '#ffd04040'], [7, '#ffe880b0'], [2.5, '#ffffff']]) { ov.strokeStyle = c; ov.lineWidth = w; ov.beginPath(); ov.moveTo(x, y); b.s.forEach((q, i) => ov.lineTo(x + q, y - (i + 1) * (b.big ? 46 : 32))); ov.moveTo(x + b.s[2], y - 96); ov.lineTo(x + b.s[2] + 26, y - 70); ov.lineTo(x + b.s[2] + 34, y - 46); ov.stroke(); } ov.globalAlpha = 1; }
  if (G.plaza) { for (const v of AV.values()) nameTag(v.live ? hot(v.hl) + v.n : v.n + '（來過）', v.x, v.z, v.live ? v.hl ? '#ffb27a' : '#fff' : '#b8acd8'); nameTag(hot(hells()) + (P.nick || '小風'), G.x, G.z, '#ffd878'); }
  // 電球之間的電線、雷網
  const zigzag = (x0, z0, x1, z1, y, A, W) => { const [a, b] = toScr(x0, y, z0), [c, d] = toScr(x1, y, z1), n = 12, P = []; for (let i = 0; i <= n; i++) { const u = i / n, j = i && i < n ? rnd(-A, A) : 0; P.push([a + (c - a) * u + j, b + (d - b) * u + (i && i < n ? rnd(-A, A) : 0)]); } for (const [w, q] of W) { ov.strokeStyle = q; ov.lineWidth = w; ov.beginPath(); P.forEach((p, i) => i ? ov.lineTo(...p) : ov.moveTo(...p)); ov.stroke(); } };
  for (const e of E) if (e.k === 'spark' && e.mate && e.bm > 1.3 && e.ph > e.mate.ph && E.includes(e.mate) && Math.hypot(e.x - e.mate.x, e.z - e.mate.z) < 8) { if (e.bm > 2.2) zigzag(e.x, e.z, e.mate.x, e.mate.z, 1, 7, [[14, '#ff3a7040'], [6, '#ff70c0d0'], [2.5, '#fff']]); else zigzag(e.x, e.z, e.mate.x, e.mate.z, .2, 0, [[5, `rgba(255,50,50,${.35 + .3 * Math.sin(gt * 26)})`]]); }
  if (G.beams) for (const b of G.beams) { b.t -= dt; if (b.t > 0) { ov.globalAlpha = Math.min(1, b.t * 7); zigzag(b.x0, b.z0, b.x1, b.z1, .6, 9, [[20, '#8a50ff50'], [9, '#c8a0ffc0'], [3, '#fff']]); ov.globalAlpha = 1; } }
  drawFinishStars(dt);
  drawNumbers(dt);
  if (joy && joy.mv) { ov.strokeStyle = '#ffffff66'; ov.lineWidth = 3; ov.beginPath(); ov.arc(joy.ox, joy.oy, 46, 0, TAU); ov.stroke(); ov.fillStyle = '#ffffff99'; ov.beginPath(); ov.arc(joy.ox + inp.x * 40, joy.oy + inp.z * 40, 19, 0, TAU); ov.fill(); }
}

/* ---------- 手指 ---------- */
let joy = null; const kb = {}, aux = new Map;
const press = i => { const c = $(i).classList; c.add('on'); setTimeout(() => c.remove('on'), 110); i === 'dash' ? dash(inp.x, inp.z) : torn(); };
const nearBtn = e => { for (const i of ['torn', 'dash']) { const r = $(i).getBoundingClientRect(); if (r.width && Math.hypot(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2) < r.width / 2 + 14) return i; } };
const cv = $('gl');
/* 手指：joy 是走路的那根；held 記住還按著畫面的每一根。
   換手指、選完卡、暫停回來時，還按著的那根會直接接手走路，不用放開重按 */
const held = new Map;
const walk = (x, y) => { let dx = x - joy.ox, dy = y - joy.oy; const d = Math.hypot(dx, dy); if (d > 9) joy.mv = 1; if (!joy.mv) return; if (d > 60) { joy.ox += dx * (1 - 60 / d); joy.oy += dy * (1 - 60 / d); } const m = Math.min(1, d / 34); inp.x = dx / (d || 1) * m; inp.z = dy / (d || 1) * m; };
const lift = () => { joy = null; aux.clear(); held.clear(); inp.x = inp.z = 0; };
const adopt = () => { if (joy || !held.size || mode !== 'play') return; const [id, h] = [...held].pop(); aux.delete(id); joy = { h: [], id, ox: h.ox, oy: h.oy, sx: h.sx, sy: h.sy, t: h.t }; walk(h.x, h.y); if (joy.mv) { h.ox = joy.ox; h.oy = joy.oy; } };
cv.addEventListener('pointerdown', e => { unlock(); if (e.isPrimary) lift(); cineSkip(); if (mode !== 'play') return; const nb = nearBtn(e); if (nb && !G.plaza) return press(nb); const q = { x: e.clientX, y: e.clientY, ox: e.clientX, oy: e.clientY, sx: e.clientX, sy: e.clientY, t: e.timeStamp }; held.set(e.pointerId, q); try { cv.setPointerCapture(e.pointerId); } catch { } if (joy) aux.set(e.pointerId, q); else joy = { h: [], id: e.pointerId, ox: q.x, oy: q.y, sx: q.x, sy: q.y, t: q.t }; });
cv.addEventListener('pointermove', e => { const q = held.get(e.pointerId); if (!q) return; q.x = e.clientX; q.y = e.clientY; if (!joy || e.pointerId !== joy.id) return; joy.h.push([e.timeStamp, e.clientX, e.clientY]); while (joy.h.length > 1 && e.timeStamp - joy.h[0][0] > 110) joy.h.shift(); walk(e.clientX, e.clientY); q.ox = joy.ox; q.oy = joy.oy; });
// 另一根手指要「快速滑完放開」才算衝刺，拖著不放不算
const up = e => { held.delete(e.pointerId); const q = aux.get(e.pointerId), quit = e.type !== 'pointerup'; if (q) { aux.delete(e.pointerId); if (quit || mode !== 'play') return; const dt = e.timeStamp - q.t, x = e.clientX - q.sx, y = e.clientY - q.sy, d = Math.hypot(x, y); if (dt < 350 && d > 30) dash(x, y); else if (dt < 350 && d < 20) torn(); return; } if (!joy || e.pointerId !== joy.id) return; const dt = e.timeStamp - joy.t, dx = e.clientX - joy.sx, dy = e.clientY - joy.sy, d = Math.hypot(dx, dy), h0 = joy.h.find(p => e.timeStamp - p[0] <= 110), fx1 = h0 ? e.clientX - h0[1] : 0, fy1 = h0 ? e.clientY - h0[2] : 0; joy = null; inp.x = inp.z = 0; if (quit) return adopt(); if (dt < 280 && d > 34) dash(dx, dy); else if (dt < 300 && d < 16) torn(); else if (dt >= 280 && !held.size && Math.hypot(fx1, fy1) > 58) dash(fx1, fy1); adopt(); };
cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
// 手機偶爾會漏掉「手指放開」：畫面上已經沒有手指時全部歸零，不然會一直走或亂衝刺
for (const k of ['touchend', 'touchcancel']) addEventListener(k, e => { if (!e.touches.length) lift(); }, { passive: true }); addEventListener('blur', lift);
// 一手還按著畫面時，另一手點按鈕手機不會送出 click，這裡補上
{ let hit = null, last = null, at = 0; addEventListener('pointerdown', e => { const pb = e.target.closest?.('#plz button'); hit?.pb?.classList.remove('dn'); hit = e.pointerType === 'touch' && (pb || !e.isPrimary) ? { id: e.pointerId, pb, b: pb || e.target.closest?.('.pop button, .card'), x: e.clientX, y: e.clientY } : null; pb?.classList.add('dn'); }, true);
  // 廣場的按鈕：放開時手指還在按鈕附近就算，滑一點也沒關係；原本的 click 擋掉，免得按到後面跳出來的畫面
  addEventListener('touchend', e => { if (e.target.closest?.('#plz button')) e.preventDefault(); }, { passive: false }); for (const k of ['pointerup', 'pointercancel']) addEventListener(k, () => document.querySelectorAll('#plz .dn').forEach(b => b.classList.remove('dn')));
  addEventListener('pointerup', e => { const h = hit; if (!h || !h.b || h.id !== e.pointerId) return; hit = null; const q = h.b.getBoundingClientRect(), m = 24; if (h.b.disabled || (h.pb ? e.clientX < q.left - m || e.clientX > q.right + m || e.clientY < q.top - m || e.clientY > q.bottom + m : Math.hypot(e.clientX - h.x, e.clientY - h.y) > 14)) return; last = null; h.b.click(); last = h.b; at = performance.now(); }, true);
  addEventListener('click', e => { if (e.isTrusted && last && performance.now() - at < 500 && last.contains(e.target)) { e.stopPropagation(); e.preventDefault(); last = null; } }, true); }
$('plz').addEventListener('click', e => { const b = e.target.closest('[data-e]'); if (b) emote(+b.dataset.e); }); $('pzx').onclick = () => home();
for (const i of ['dash', 'torn']) $(i).addEventListener('pointerdown', e => { e.preventDefault(); press(i); });
document.addEventListener('touchmove', e => { if (!e.target.closest?.('.pop, #inspect')) e.preventDefault(); }, { passive: false });
const keys = () => { if (joy) return; const x = (kb.d || kb.arrowright ? 1 : 0) - (kb.a || kb.arrowleft ? 1 : 0), z = (kb.s || kb.arrowdown ? 1 : 0) - (kb.w || kb.arrowup ? 1 : 0), l = Math.hypot(x, z) || 1; inp.x = x / l; inp.z = z / l; };
addEventListener('keydown', e => { if (/INPUT|TEXTAREA/.test(e.target.tagName)) return; const k = e.key.toLowerCase(); if (mode === 'pick' && '123'.includes(k)) return choose(+k - 1); if (mode !== 'play') return; if (k === ' ') { e.preventDefault(); dash(inp.x, inp.z); } else if (k === 'j' || k === 'e') torn(); else if (k === 'escape') pause(); else { kb[k] = 1; keys(); } }); addEventListener('keyup', e => { kb[e.key.toLowerCase()] = 0; if (mode === 'play') keys(); });
// 暫停時才讀取戰鬥狀態，切頁不觸發升級或抽選。
function runEntry(k, treasure) {
  const [, name, desc, cap] = (treasure ? RARE : UP)[k];
  const spent = treasure && k === 'purse' && G.rev;
  const tag = treasure ? (spent ? '已使用' : treasureType[k]) : `Lv. ${u(k)} / ${cap}`;
  return `<div class="runEntry${spent?' spent':''}"><span class="runIcon">${choiceIcon(k)}</span>
    <div><strong>${name}</strong><small>${tag}</small><div>${spent?'本局已復活過，無法再次使用。':desc}</div></div></div>`;
}
function runFusion(id) {
  const [a,b,name,desc] = FUSE[id];
  const active = id === G.fus;
  const part = k => `<span class="${u(k)>=FN?'ready':''}">${choiceIcon(k)}${upT(k)[1]} <b>${Math.min(FN,u(k))}/${FN}</b></span>`;
  return `<div class="runFuse${active?' active':''}"><strong>${name}</strong>${active?'<small>已合體</small>':''}
    <div>${desc}</div><div class="needs">${part(a)}${part(b)}</div></div>`;
}
function renderBook(page) {
  const tabs = $('runTabs').children, list = $('runList');
  const skills = Object.keys(UP).filter(k => u(k));
  const items = Object.keys(RARE).filter(k => G.rare[k]);
  tabs[0].textContent = '能力 ' + skills.length;
  tabs[1].textContent = '寶物 ' + items.length;
  tabs[2].textContent = G.fus ? '合體技 ✦' : '合體技';
  for (const tab of tabs) tab.setAttribute('aria-pressed', String(tab.dataset.book === page));
  list.dataset.page = page;
  if (page === 'fus') {
    const points = id => FUSE[id].slice(0,2).reduce((sum,k)=>sum+Math.min(u(k),FN),0);
    const ids = G.fus ? [G.fus] : Object.keys(FUSE).filter(id=>!FUSE[id].slice(0,2).some(banned)).sort((a,b)=>points(b)-points(a));
    const note = G.fus ? '本局已完成合體，無法再合成其他招式。' : `兩項能力各達 ${FN} 級即自動合體，每局限一招。`;
    list.innerHTML = `<div class="runNote">${note}</div>` + ids.map(runFusion).join('');
  } else {
    const isRare = page === 'rare', keys = isRare ? items : skills;
    const hint = !isRare ? '升級時可以選擇能力。' : G.en ? '打倒首領後選擇繼續，就能挑選寶物。' : '點亮燈塔後，就能挑選寶物。';
    list.innerHTML = keys.length ? keys.map(k=>runEntry(k,isRare)).join('') :
      `<div class="runEmpty">${choiceIcon(isRare?'lan':'move')}<strong>還沒有${isRare?'寶物':'能力'}</strong>${hint}</div>`;
  }
  list.scrollTop = 0;
}
function showPause() {
  const status = G.en ? `無盡 · 第 ${Math.max(1,G.dw)} 波` : `${G.df.name} · 燈塔 ${G.lit}/3`;
  $('runMap').textContent = `${MAPS[G.map].name} · ${status} · Lv. ${G.lv}`;
  renderBook('up');
  $('pause').hidden = false;
  $('res').focus({preventScroll:true});
}
$('runTabs').onclick = e => {
  const tab = e.target.closest('[data-book]');
  if (!tab) return;
  quitN = 0;
  $('quit').textContent = '結束這局';
  renderBook(tab.dataset.book);
};
for (const dialog of [$('pause'),$('camp')]) dialog.addEventListener('keydown', e => {
  if (e.key !== 'Tab') return;
  const stops = dialog.querySelectorAll('button,[tabindex="0"]');
  const first = stops[0], last = stops[stops.length - 1];
  if (e.target === (e.shiftKey ? first : last)) {
    e.preventDefault();
    (e.shiftKey ? last : first).focus();
  }
});
const pause = () => { if (mode !== 'play' || G.plaza) return; mode = 'pause'; G.qD = G.qT = 0; joy = null; aux.clear(); inp.x = inp.z = 0; setUI(); showPause(); };
$('pz').onclick = pause; $('pz').addEventListener('pointerdown', e => { e.preventDefault(); pause(); }); $('res').onclick = () => { $('pause').hidden = true; mode = 'play'; unlock(); }; 
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });

/* ---------- 首頁、修行、設定 ---------- */
const mmss = t => `${t / 60 | 0}:${String(t % 60 | 0).padStart(2, '0')}`;
const home = () => { if (G?.plaza) plazaOff(); if (DAY) { DAY = null; setKey(P.map); swapWorld(P.map); } start(true); mode = 'menu'; G.a = .16; Object.assign(G.pal, { x: G.x + 1.38, z: G.z + .55, a: -.12 }); const w = rec().win.some(Boolean); world.zones.forEach(z => z.set(w)); light(w ? .25 : 1.6, 1); world.sky.forEach(s => { s.visible = w; s.position.y = s.dl * 6 - 2; }); for (const i of ['hud', 'dash', 'torn', 'tip']) $(i).hidden = true; $('start').hidden = false; $('msg').style.opacity = 0; msgT = 0; homeUI(); };
// 換地圖：先蓋上淡入畫面，再換，手機才不會看起來當掉
const setMap = i => { if (!mapOpen(i)) return; P.map = i; if (!open(P.diff)) P.diff = 0; save(); setKey(i); swapWorld(i); home(); };
// 預覽鎖定關卡時，只換卡面，不更動 P、場景或出發目的地。
const stageSpace = document.querySelector('#start .sp');
let stageIndex = 0, changingStage = false;
const padStage = i => String(i+1).padStart(2,'0');
const lockIcon = '<svg aria-hidden="true" viewBox="0 0 16 18"><path d="M4 8V6a4 4 0 1 1 8 0v2" fill="none" stroke="currentColor" stroke-width="2"/><rect x="1" y="7" width="14" height="10" rx="3" fill="currentColor"/></svg>';
function stageArt(el,i) {
  el.style.setProperty('--strip', (i / (MAPS.length-1) * 100) + '%');
  el.classList.toggle('locked',!mapOpen(i));
}
function stageCard(i) {
  stageIndex = i; $('rec').inert = $('diffs').inert = false;
  const m = MAPS[i], locked = !mapOpen(i);
  stageArt($('maps'),i);
  $('stageNum').textContent = padStage(i)+' / '+padStage(MAPS.length-1);
  $('stageName').textContent = m.name;
  $('stageBoss').textContent = m.boss;
  $('stageMedal').innerHTML = locked ? lockIcon+'未解鎖' : rec(i).win[4] ? '◆ 煉獄通關' : rec(i).win.some(Boolean) ? '✓ 已通關' : '';
  $('stagePreview').hidden = !locked;
  $('stageNeed').textContent = LOCK[i]+'即可解鎖';
  for (const id of ['rec','diffs','play']) $(id).hidden = locked || (id==='diffs' && !P.plays);
  $('returnStage').hidden = !locked;
  $('returnStage').textContent = '回到'+MAPS[P.map].name;
}
// 讀取畫面的圖先解好，第一次換地圖就看得到，不會先空一下
const journeyArt = new Image; journeyArt.src = 'journey.webp';
// 等顯示卡真的把新地圖畫完（最多 1.5 秒），揭幕時才不會露出黑畫面
async function painted() {
  const gl = rn.getContext(), f = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0), end = performance.now() + 1500;
  if (!f) return;
  gl.flush();
  while (performance.now() < end && !gl.isContextLost() && gl.clientWaitSync(f, 0, 0) === gl.TIMEOUT_EXPIRED) await new Promise(requestAnimationFrame);
  gl.deleteSync(f);
}
// 讀取畫面最少停多久：太短會變成閃一下。地圖好了就開，不多等
const VEIL_MIN = 320;
async function travel(i, change) {
  if (changingStage) return;
  changingStage = true;
  const focused = document.activeElement, veil = $('veil');
  const panels = ['start','daily','end'].map($);
  panels.forEach(el => el.inert = true);
  $('journeyNo').textContent = '第 '+padStage(i)+' 站';
  $('journeyName').textContent = MAPS[i].name;
  $('journeyBoss').textContent = MAPS[i].boss;
  veil.style.setProperty('--strip', (i/(MAPS.length-1)*100)+'%');
  veil.setAttribute('aria-hidden','false');
  veil.classList.add('on');
  const frame = () => new Promise(resolve => requestAnimationFrame(resolve));
  try {
    // 第一幀顯示讀取卡，下一幀才同步建圖，避免主執行緒卡住淡入動畫。
    await Promise.race([journeyArt.decode().catch(() => {}), new Promise(r => setTimeout(r, 150))]);
    await frame();
    const revealAt = performance.now() + VEIL_MIN;
    await frame();
    change();
    fit();
    draw(0);
    await painted();
    const remaining = revealAt - performance.now();
    if (remaining > 0) await new Promise(resolve => setTimeout(resolve,remaining));
    await frame();
  } finally {
    veil.classList.remove('on');
    veil.setAttribute('aria-hidden','true');
    panels.forEach(el => el.inert = false);
    changingStage = false;
    if ($('maps').contains(focused) && mode==='menu') focused.focus({preventScroll:true});
  }
}
function visitStage(i) {
  clearTimeout(stageWait);
  if (changingStage || mode !== 'menu') return;
  if (!mapOpen(i) || i === P.map) return stageCard(i);
  travel(i, () => setMap(i));
}
// 左右翻：圖卡馬上換，停下來 0.35 秒才真的載入，連翻好幾張只載一次
let stageWait = 0;
const stagePending = () => stageIndex !== P.map && mapOpen(stageIndex);
function shiftStage(d) {
  if (changingStage || mode !== 'menu') return;
  clearTimeout(stageWait); const i = (stageIndex + MAPS.length + d) % MAPS.length; stageCard(i);
  if (!stagePending()) return;
  $('rec').inert = $('diffs').inert = true;
  stageWait = setTimeout(() => { if (mode !== 'menu') return; if (document.querySelector('.pop:not([hidden]):not(#start),dialog[open]')) return stageCard(P.map); visitStage(i); }, 350);
}
$('returnStage').onclick = () => stageCard(P.map);
$('prevStage').onclick = () => shiftStage(-1);
$('nextStage').onclick = () => shiftStage(1);
$('maps').onkeydown = e => {
  if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
  e.preventDefault();
  shiftStage(e.key === 'ArrowRight' ? 1 : -1);
};
let stageDrag, swipedAt = -Infinity;
$('maps').onpointerdown = e => {
  if (!e.isPrimary || e.button !== 0) return;
  stageDrag = [e.pointerId,e.clientX,e.clientY];
  e.target.setPointerCapture(e.pointerId);
};
$('maps').onpointercancel = () => { stageDrag = null; };
$('maps').onpointerup = e => {
  if (stageDrag?.[0] !== e.pointerId) return;
  const dx = e.clientX-stageDrag[1], dy = e.clientY-stageDrag[2];
  stageDrag = null;
  if (Math.abs(dx) < 36 || Math.abs(dx) < Math.abs(dy)*1.4) return;
  swipedAt = performance.now();
  shiftStage(dx < 0 ? 1 : -1);
};
$('maps').addEventListener('click',e=>{
  if (e.detail && performance.now()-swipedAt < 320) e.stopImmediatePropagation();
},true);
$('allStages').onclick = () => {
  const list = $('routeList');
  list.replaceChildren();
  MAPS.forEach((m,i)=>{
    const item = document.createElement('button');
    item.type='button';
    stageArt(item,i);
    item.setAttribute('aria-pressed',String(i===stageIndex));
    const R = rec(i);
    const status = !mapOpen(i) ? lockIcon+LOCK[i] : R.win[4] ? '◆ 煉獄通關' : R.win.some(Boolean) ? '✓ 已通關' : '尚未通關';
    item.innerHTML = '<b>'+padStage(i)+'　'+m.name+'</b><span>'+status+'</span><i aria-hidden="true"></i>';
    item.onclick = () => { $('routes').close(); visitStage(i); };
    list.append(item);
  });
  $('routes').showModal();
  list.children[stageIndex].scrollIntoView({block:'nearest'});
};
$('closeRoutes').onclick = () => $('routes').close();

// 分享的網址只有目的地，不帶暱稱、玩家編號或存檔。
const gameUrl = 'https://yulun0816.github.io/windora-arpg/';
function showLink(invite) {
  $('linkTitle').textContent = invite ? '邀朋友來廣場' : '分享風燈島';
  $('linkInfo').textContent = invite ? '把連結傳給朋友，約好同時進場，靠暱稱認出彼此。這是公開廣場，人多時會分流。' : '和小風一起點亮三座燈塔，收集裝備、挑戰首領，還能和朋友在廣場放天燈！';
  $('linkUrl').value = invite ? gameUrl + 'src/?plaza=1' : gameUrl;
  $('linkStatus').textContent = '';
  $('sendUrl').hidden = !navigator.share;
  $('sendLink').hidden = false;
}
$('shareGame').onclick = () => showLink(false);
$('invite').onclick = () => showLink(true);
$('closeLink').onclick = () => $('sendLink').hidden = true;
$('linkUrl').onclick = e => e.target.select();
$('copyUrl').onclick = async () => {
  try {
    await navigator.clipboard.writeText($('linkUrl').value);
    $('linkStatus').textContent = '已複製連結，可以貼給朋友了！';
  } catch {
    $('linkUrl').select();
    $('linkStatus').textContent = '請長按網址，選擇「複製」。';
  }
};
$('sendUrl').onclick = async () => {
  const url = $('linkUrl').value;
  try {
    await navigator.share({title:'風燈島 ARPG', text:url === gameUrl ? $('linkInfo').textContent : '我在風燈島的燈籠廣場等你，一起來放天燈吧！', url});
  } catch (e) {
    if (e.name !== 'AbortError') $('linkStatus').textContent = '請改用「複製連結」。';
  }
};
$('notNow').onclick = () => $('join').hidden = true;
$('joinNow').onclick = () => { $('join').hidden = true; goPlaza(); };

let editingNick = false;
const goPlaza = () => { editingNick = false; nickThen = null; unlock(); if (!P.nick) { $('nki').value = ''; $('nke').textContent = ''; $('nick').hidden = false; return; } plaza(); };
$('pzb').onclick = goPlaza; $('nkx').onclick = () => { $('nick').hidden = true; nickThen = null; }; 
// 暱稱先問過有沒有人用。nickThen：取好之後要做的事
let nickThen = null, nickBusy = false;
const askNick = (note = '', then = null) => { editingNick = true; nickThen = then; $('nki').value = P.nick; $('nke').textContent = note; $('nick').hidden = false; };
const NAMEWHY = { used: '這個暱稱已經有人用了，換一個吧。', bad: '這個暱稱不能用，換一個吧。', busy: '現在人比較多，等幾秒再按一次。', net: '連不上網路，等一下再試。', id: '出了點問題，重新打開遊戲再試。' };
$('nkb').onclick = async () => {
  if (nickBusy) return; const s = [...$('nki').value.replace(/[<>&"'`]/g, '').trim()].slice(0, 8).join(''); if (!s) { $('nke').textContent = '先幫自己取個暱稱。'; return; }
  nickBusy = true; $('nkb').disabled = true; $('nke').textContent = '正在看有沒有人用…'; const r = canPlaza() ? await claimName(s) : { ok: 1, n: s }; nickBusy = false; $('nkb').disabled = false; if ($('nick').hidden) return;
  if (!r.ok && r.why !== 'old') { $('nke').textContent = NAMEWHY[r.why] || NAMEWHY.net; return; }
  P.nick = r.n || s; save(); $('nick').hidden = true; const f = nickThen; nickThen = null; if (f) return f(); if (G.plaza) return poke(); if (editingNick) { setUI(); return; } if (canPlaza() && mode === 'menu') plaza();
};
$('nki').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing) $('nkb').click(); });
$('nkc').onclick = () => askNick();
/* ---------- 排行榜：無盡比波數、煉獄比層數 ---------- */
let rkMap = 0, rkKind = 'e', rkTop = null, rkHell = null, rkAt = 0, rkBusy = '';
const RKB = { e: { u: '波', w: m => P.deep[m], t: m => P.dsec[m], sent: () => P.sent, how: '打無盡燈塔就會記下來', L: () => rkTop }, h: { u: '層', w: m => P.hl[m], t: m => rec(m).best[4], sent: () => P.hsent, how: '破了煉獄就會記下來', L: () => rkHell } };
const rkRows = () => Array.isArray(rkTop) && RKB[rkKind].L()?.[rkMap] || null;
// 章節橫幅沿用首頁圖集。每日題與排行榜可顯示未開放的地圖。
function eventMap(el, index, subtitle) {
  el.style.setProperty('--strip', (index / (MAPS.length-1) * 100)+'%');
  el.innerHTML = `<div><b>${MAPS[index].name}</b><span>${subtitle}</span></div><i aria-hidden="true"></i>`;
}
function rankEntry(q, index, unit) {
  const row = document.createElement('div'), pos = index+1;
  row.className = 'rk'+(pos<=3?' g'+pos:'')+(q.me?' me':'');
  const badge = document.createElement('i');
  badge.setAttribute('aria-label','第 '+pos+' 名');
  if (pos<=3) badge.innerHTML = `<svg viewBox="0 0 40 44" aria-hidden="true">
    <path d="M9 19h22l5 23-10-4-6 5-6-5-10 4Z" fill="var(--ribbon)"/>
    <path d="m20 1 6 3 7 1 3 7 3 6-4 7-3 6-7 2-5 3-6-3-7-2-3-6-3-7 3-6 3-7 7-1Z" fill="var(--metal)" stroke="#fff5cf"/>
    <circle cx="20" cy="18" r="12" fill="var(--disc)" stroke="var(--edge)" stroke-width="2"/>
    <path d="M11 12Q17 4 26 9" fill="none" stroke="white" stroke-width="2" stroke-linecap="round"/>
    <text x="20" y="24" fill="#41243a" text-anchor="middle" font-size="17" font-weight="900">${pos}</text></svg>`;
  else badge.textContent = pos;
  const name = document.createElement('b'), score = document.createElement('span'), time = document.createElement('small');
  name.textContent = q.n;
  name.title = q.n;
  score.textContent = q.w+' '+unit;
  time.textContent = q.t ? mmss(q.t) : '—';
  row.append(badge,name,score,time);
  return row;
}
$('rkJump').onclick = () => {
  const list = $('rkList'), row = list.querySelector('.me');
  if (!row) return;
  list.scrollTop += row.getBoundingClientRect().top-list.getBoundingClientRect().top-(list.clientHeight-row.offsetHeight)/2;
};
const rankUI = () => {
  eventMap($('rkMapArt'),rkMap,rkKind==='e'?'無盡燈塔 · 最高波數':'煉獄挑戰 · 最高層數');
  const K = RKB[rkKind]; for (const b of $('rkKind').children) { const on = b.dataset.k === rkKind; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }
  $('rkMaps').innerHTML = MAPS.map((m, i) => `<button data-i="${i}" class="${i === rkMap ? 'on' : ''}" aria-pressed="${i === rkMap}" aria-label="${m.name}">${m.sh}</button>`).join('');
  const L = $('rkList'); L.replaceChildren(); const note = (t, again) => { const d = document.createElement('div'); d.className = 'rkNote'; d.textContent = t; if (again) { const b = document.createElement('button'); b.className = 'sub'; b.textContent = '再試一次'; b.onclick = () => loadTop(true); d.append(document.createElement('br'), b); } L.append(d); };
  const got = rkRows(), rows = got || [], ready = !!got;
  if (Array.isArray(rkTop)) { if (!ready) note('這個排行榜準備中，過一陣子再來看。'); else if (!rows.length) note('還沒有人上榜，來當第一個吧！');
    rows.forEach((q,i)=>L.append(rankEntry(q,i,K.u)));
  } else note(rkTop === null ? '排行榜載入中…' : rkTop === 'old' ? '排行榜準備中，過一陣子再來看。' : '連不上排行榜，請確認網路。', rkTop === 'net');
  const best = K.w(rkMap), sec = K.t(rkMap), sent = K.sent()[rkMap], at = rows.findIndex(q => q.me), mine = rows[at], up = ready && best > 0 && (!mine ? sent < best || rows.length < 50 : best > mine.w || best === mine.w && sec > 0 && (!mine.t || sec < mine.t));
  const jump = $('rkJump');
  jump.hidden = !mine;
  jump.textContent = mine ? '第 '+(at+1)+' 名' : '';
  jump.setAttribute('aria-label',jump.textContent+'，定位我的排名');
  const status = !ready ? '尚無排名資料' : mine ? '點名次找我' : sent>=best && rows.length>=50 ? '未進前 50 名' : '還沒上傳';
  $('rkMe').innerHTML = best ? `本機最佳 <b>${best} ${K.u}</b><br>${status}` :
    mine ? '我的榜上成績<br>'+Number(mine.w)+' '+K.u : `這張地圖還沒有紀錄<br>${K.how}`;
  $('rkUp').hidden = !best; $('rkUp').disabled = !up || !!rkBusy; $('rkUp').textContent = rkBusy || (up ? '上傳成績' : mine && mine.w>best ? '榜上較高' : mine ? '已是最新' : '上傳成績');
};
const gotTop = o => { rkTop = o.top; rkHell = o.hell || null; rkAt = Date.now(); };
const loadTop = async force => { if (!force && Array.isArray(rkTop) && Date.now() - rkAt < 20000) return rankUI(); if (!Array.isArray(rkTop)) rkTop = null; rankUI(); const o = await getTop(); if (o.ok) gotTop(o); else if (!Array.isArray(rkTop)) rkTop = o.why === 'old' ? 'old' : 'net'; rankUI(); };
const openRank = (m = P.map, k = rkKind) => { rkMap = m; rkKind = k; $('rank').hidden = false; $('rkList').scrollTop = 0; $('rkx').focus({ preventScroll: true }); loadTop(); };
$('rkKind').onclick = e => { const b = e.target.closest('button'); if (b) { rkKind = b.dataset.k; rankUI(); $('rkList').scrollTop = 0; } };
// 廣場程式還沒更新時，新地圖和煉獄不能傳，不然會記到別的榜
const upload = async () => {
  if (rkBusy) return; if (!P.nick) return askNick('上榜要先有一個暱稱。', upload); const m = rkMap, K = RKB[rkKind], k = rkKind, w = K.w(m), t = K.t(m); if (!w || !rkRows()) return; rkBusy = '上傳中…'; rankUI(); const o = await sendScore(P.nick, m, w, t, k); rkBusy = '';
  if (o.ok) { gotTop(o); K.sent()[m] = w; save(); rankUI(); $('rkList').querySelector('.me')?.scrollIntoView({ block: 'center' }); sfx('lv'); $('toRank').hidden = true; return; }
  rankUI(); if (o.why === 'used' || o.why === 'bad') return askNick(o.why === 'used' ? `「${P.nick}」已經有人用了，換一個再上傳。` : NAMEWHY.bad, upload); $('rkMe').textContent = o.why === 'busy' ? '剛剛才上傳過，等幾秒再按一次。' : o.why === 'score' ? '這筆成績沒辦法上傳。' : '沒有上傳成功，請確認網路再試。';
};
$('rkMaps').onclick = e => { const b = e.target.closest('button'); if (b) { rkMap = +b.dataset.i; rankUI(); $('rkList').scrollTop = 0; } }; $('rkx').onclick = () => { $('rank').hidden = true; }; $('rkUp').onclick = upload; $('toRank').onclick = () => openRank(G.map, G.en ? 'e' : 'h'); $('pzr').onclick = () => openRank(); $('rec').onclick = e => { const h = e.target.closest('[data-h]'); if (h && !h.disabled) { P.hs[P.map] = Math.max(1, Math.min(HLMAX, P.hl[P.map] + 1, P.hs[P.map] + +h.dataset.h)); save(); sfx('orb'); return homeUI(); } if (e.target.closest('.lk')) { unlock(); openRank(P.map, P.diff === 4 ? 'h' : 'e'); } };
$('rank').addEventListener('keydown', e => { if (e.key === 'Escape') $('rkx').click(); });
// 加到主畫面：安卓直接跳安裝，其他的說明怎麼按
let inst = null; const isApp = () => matchMedia('(display-mode:standalone),(display-mode:fullscreen)').matches || navigator.standalone; addEventListener('beforeinstallprompt', e => { e.preventDefault(); inst = e; });
$('apb').hidden = !self.__pwa || isApp(); $('apb').onclick = async () => { if (inst) { const i = inst; inst = null; i.prompt(); return; } $('apm').hidden = false; $('apm').textContent = /iPhone|iPad|Mac/.test(navigator.userAgent) ? '用 Safari 打開，按「分享」，再選「加入主畫面」。' : '按瀏覽器右上角的選單，再選「加到主畫面」或「安裝」。'; };
// 首頁的每日挑戰橫條和說明視窗。打贏過任何一次王就開放
const giftCoin = '<svg aria-hidden="true" viewBox="0 0 40 40"><path d="M7 11h26l-5 8q12 15-8 18Q0 34 12 19Z" fill="#dc3f42" stroke="#ffb653" stroke-width="2"/><path d="M10 5q10 5 20 0l-4 10H14Z" fill="#ffcb5e"/><rect x="10" y="13" width="20" height="4" rx="2" fill="#fff3a0"/><circle cx="20" cy="26" r="7" fill="#ffd361"/><path d="m20 22 4 4-4 4-4-4Z" fill="#ac4820"/></svg>';
const giftChest = '<svg aria-hidden="true" viewBox="0 0 40 40"><path d="M4 19Q4 7 11 7h18q7 0 7 12v15H4Z" fill="#884aea" stroke="#ffdc82" stroke-width="3"/><path d="M4 19h32M10 10v23m20-23v23" stroke="#ffbc55" stroke-width="3"/><path d="m20 13 7 7-7 8-7-8Z" stroke="#fff6a1" stroke-width="2" fill="#7af7ff"/></svg>';
let dailyTimer, shownDay;
function dayClock() {
  const now = Date.now();
  if (shownDay !== dayKey(now)) return dayUI();
  const left = Math.ceil(((shownDay+1)*864e5-288e5-now)/1000);
  $('dyClock').textContent = [Math.floor(left/3600), Math.floor(left/60)%60,left%60].map(x=>String(x).padStart(2,'0')).join(':')+' 後換題';
}
function dayPanel(q,d,di) {
  shownDay = q.k;
  dayClock();
  eventMap($('dyMap'),q.map,DIFF[di].name+' · '+MAPS[q.map].boss);
  $('dyInfo').innerHTML = `<div><span>今日最快</span><b>${d.t ? mmss(d.t) : '—'}</b></div><div><span>累計完成</span><b>${d.n} 天</b></div>`;
  $('dyGift').classList.toggle('claimed',!!d.w);
  $('dyGift').innerHTML = `<strong>${d.w ? '✓ 今日首勝已領取' : '今日首勝獎勵'}</strong>` + (d.w ?
    '<span>再挑戰，刷新最快時間</span>' :
    `<div>${giftCoin}福氣 <b>＋${DAYLUCK[di]}</b></div><div>${giftChest}稀有以上裝備 <b>× 1</b></div>`);
}
function stopDayClock() { clearInterval(dailyTimer); }
const dayUI = () => {
  const q = daily(), d = dayNow(), R = RULES[q.rule], di = dayDiff(q.map); $('dyb').hidden = !['king', 'ice', 'thunder', 'lion', 'dragon', 'cedar', 'fort'].some(k => own(k)); $('dyb').classList.toggle('done', !!d.w);
  $('dyb').innerHTML = `${choiceIcon(R.ico)}<span><b>每日挑戰</b>${R.name} · ${MAPS[q.map].name}</span><em>${d.w ? '✓ 完成' : `＋${DAYLUCK[di]}`}</em>`;
  $('dyIcon').innerHTML = choiceIcon(R.ico); $('dyName').textContent = R.name; $('dyDesc').textContent = R.desc;
  dayPanel(q,d,di);
  $('dyGo').textContent = d.w ? '再挑戰一次' : '開始挑戰';
};
const dayGo = (q = daily()) => { stopDayClock(); DAY = { ...q, di: dayDiff(q.map) }; unlock(); setKey(q.map); swapWorld(q.map); start(); };
$('dyb').onclick = () => { unlock(); stopDayClock(); dayUI(); dailyTimer = setInterval(dayClock,1000); $('daily').hidden = false; $('dyGo').focus({ preventScroll: true }); }; $('dyx').onclick = () => { stopDayClock(); $('daily').hidden = true; dayUI(); }; function startDaily() {
  const q = daily();
  if (q.map === world.id) dayGo(q);
  else travel(q.map, () => dayGo(q));
}
$('dyGo').onclick = startDaily;
$('daily').addEventListener('keydown', e => { if (e.key === 'Escape') return $('dyx').click(); if (e.key !== 'Tab') return; e.preventDefault(); (e.target === $('dyGo') ? $('dyx') : $('dyGo')).focus(); });
const hlBox = () => { const n = P.hs[P.map], m = Math.min(HLMAX, P.hl[P.map] + 1), pc = i => Math.round(HLUP[i] * (n - 1) * 100); return `<span class="hlb"><button data-h="-1" aria-label="低一層"${n < 2 ? ' disabled' : ''}>‹</button><span><b>第 ${n} 層</b><small>${n > 1 ? `怪生命 ＋${pc(0)}%・傷害 ＋${pc(2)}%` : '王會連續出招'}</small></span><button data-h="1" aria-label="高一層"${n >= m ? ' disabled' : ''}>›</button></span>${P.hl[P.map] ? `破到第 <b>${P.hl[P.map]}</b> 層　` : ''}`; };
const homeUI = () => { dayUI(); $('heb').hidden = !P.plays; $('heb').classList.toggle('hot', heroKeys.filter(q => hasHero(q)).length > P.hsn); const R = rec(); $('pzb').hidden = !canPlaza(); $('nkc').hidden = !canPlaza(); $('maps').hidden = false; stageCard(P.map);
  $('how').hidden = !!P.tips; $('lk').textContent = P.luck; $('trb').classList.toggle('hot', canBuy()); $('grb').classList.toggle('hot', P.bag.some(i => i.n) || canClaim()); $('bdb').classList.toggle('hot', own('king') && P.met < 1 || own('ice') && P.met < 2 || own('thunder') && P.met < 3 || own('lion') && P.met < 4 || own('dragon') && P.met < 5 || own('cedar') && P.met < 6 || own('fort') && P.met < 7); $('diffs').hidden = !P.plays;
  $('diffs').innerHTML = DIFF.map((d, i) => `<button data-i="${i}" class="${i === P.diff ? 'on' : ''}${i === 4 ? ' hell' : ''}" aria-pressed="${i === P.diff}"${open(i) ? '' : ' disabled'}>${open(i) ? '' : lockIcon}${d.name}</button>`).join('');
  if (P.diff === 3) { $('rec').innerHTML = `每 5 波一隻王，撐越久福氣越多<br>${P.deep[P.map] ? `最佳 <b>${P.deep[P.map]} 波</b>` : '還沒有紀錄'}${canPlaza() ? '<button class="lk">排行榜</button>' : ''}`; return; }
  const b = R.best[P.diff]; $('rec').innerHTML = !P.plays ? '點亮三座燈塔，把燈籠王引出來' : `${P.diff === 4 && P.hl[P.map] ? hlBox() : MAPS[P.map].note[P.diff] + '<br>'}${b ? `最快 <b>${mmss(b)}</b>　` : ''}${P.diff === 4 && P.hl[P.map] && canPlaza() ? '<button class="lk">排行榜</button>' : R.top[P.diff] ? `最高 <b>Lv ${R.top[P.diff]}</b>` : '還沒有紀錄'}`;
};
// 修行與裝備共用的徽章
const motifs = {
  hp: '<path fill="#ff6075" d="M20 35C-13 14 10-2 20 11 30-2 53 14 20 35Z"/><path stroke="#fff7ce" stroke-width="4" d="M20 14v12m-6-6h12"/>',
  fan: '<path fill="#ff8751" d="M3 13Q20-6 37 13L20 33Z"/><path stroke="#ffe29b" stroke-width="2.5" d="M5 14Q20-2 35 14M5 14l18 21m12-21L17 35m3-3L15 9m5 23 5-23"/>',
  move: '<path fill="#86f8ae" d="M5 31Q7 13 36 5Q35 13 25 16L33 15Q29 22 20 23L26 24Q20 31 5 31Z"/><path stroke="#fff7bf" stroke-width="3" d="M5 34Q14 21 26 14"/>',
  hat: '<path fill="#ffca54" d="M7 30 3 10l10 7 7-12 7 12 10-7-4 20Z"/><path stroke="#ff8960" stroke-width="4" d="M8 33h24"/><path fill="#ed4e47" d="m20 16 4 6-4 5-4-5z"/>',
  cape: '<path fill="#ff7360" d="m12 6 16 0 9 25-13 5-7-5-13 2Z"/><path fill="#b22751" d="m18 14 6 22-10-6Z"/><path stroke="#ffe797" stroke-width="4" d="m11 7 9 6 9-6"/>',
  charm: '<path stroke="#ffd174" stroke-width="3" fill="none" d="M20 13C1 4 19 1 20 9Q24-2 30 6L20 13ZM20 26v11"/><path fill="#55edcc" d="m20 9 12 11-12 12L8 20Z"/><path fill="#fff3ab" d="m20 14 6 6-6 6-6-6Z"/>'
};
motifs.atk = motifs.fan;
for (const id of ['dash','torn']) motifs[id] = $(id).querySelector('svg').innerHTML;
const fengFace = $('portrait').innerHTML;
const badge = k => `<svg aria-hidden="true" class="art" viewBox="0 0 40 40">${motifs[k]}</svg>`;
const trainUI = (upgraded = '') => {
  const now = (k, l) => { const v = tv(k, l), un = TRAIN[k][3]; return k === 'torn' && l > 10 ? `傷害 +${tornUp(l)}%` : (v ? v < 0 ? '−' : '+' : '') + Math.abs(v) + un; };
  $('tlk').textContent = P.luck;
  $('trl').innerHTML = Object.entries(TRAIN).map(([k, [name, stat]]) => {
    const level = P.tr[k], price = cost(level), max = level >= MAXLV, ready = !max && P.luck >= price;
    const label = max ? '滿級' : ready ? '升級' : '需福氣';
    return `<div class="tr ${upgraded === k ? 'raised' : ''}" data-stat="${k}">
      <em>${badge(k)}</em><div><b>${name}<small>Lv.${level}</small></b>
      <span>${stat.includes('冷卻') ? '冷卻' : k === 'hp' ? '生命加成' : stat} ${k === 'torn' && level > 10 ? `${now(k, 10)}・` : ''}${now(k, level)}${max ? '' : ` → <i>${k === 'torn' && level > 10 ? `+${tornUp(level + 1)}%` : now(k, level + 1)}</i>`}</span>
      <div class="dots">${Array.from({length:10},(_,idx)=>`<i class="${idx<level-10?'on up':idx<level?'on':''}"></i>`).join('')}</div></div>
      <button data-k="${k}" ${ready?'':'disabled'} aria-label="${name} ${max?'滿級':'升級需要 '+price+' 福氣'}">${label}${max?'':`<b>${price}</b>`}</button></div>`;
  }).join('') + `<div class="trainingTotal">${$('trb').querySelector('svg').outerHTML}修行總等級<b>${Object.keys(TRAIN).reduce((sum,k)=>sum+P.tr[k],0)} / ${MAXLV*Object.keys(TRAIN).length}</b></div>`;
};
/* ---------- 選主角 ---------- */
const heroKeys = Object.keys(HERO);
const heroStage = {
  feng: ['#93eaff',0], tan: ['#ff976b',1], yu: ['#75daff',5], dong: ['#ffd262',4],
  yan: ['#a9bcff',3], mo: ['#dfbaff',2], ou: ['#77f4d9',7]
};
const heroModels = new Map();
let heroSel = 'feng', heroSince = 0;
const stageIcon = k => k === 'feng' ? fengFace : `<svg aria-hidden="true" viewBox="0 0 40 40">${HART[k]}</svg>`;
// 展示模型和戰鬥角色分開，沿用夥伴的燈光與畫布。
function stageModel(k) {
  if (heroModels.has(k)) return heroModels.get(k);
  const g = new T.Group(), body = make[k](), arms = [];
  g.add(body);
  for (const q of [-1,1]) {
    const w = new T.Group(), m = make[k === 'feng' ? 'arm' : k+'Arm']();
    const p = ARMP[k] || [0,0,0,0];
    w.position.set(q*.8, q>0 && !DUAL[k] ? 1.15 : .66, .5);
    m.position.set(q*p[0],p[1],p[2]);
    m.rotation.z = q*p[3];
    w.add(m);
    if (DUAL[k]) w.add(dualM(k,dualOf(k,'',q>0?1:0),q));
    arms.push(w);
    g.add(w);
  }
  if (k==='feng') g.add(make.scarf());
  if (k==='yu') g.add(make.yuBack());
  if (k==='mo') {
    const m=make.brushW();
    m.position.set(1.28,1.1,.8);
    m.rotation.set(.1,0,-.42);
    m.scale.setScalar(.9);
    g.add(m);
  }
  const box = new T.Box3().setFromObject(g,true), size = box.getSize(new T.Vector3());
  const scale = 4.05/Math.max(size.x,size.y);
  g.scale.setScalar(scale);
  g.position.set(-(box.max.x+box.min.x)*scale/2,-1.94-box.min.y*scale,0);
  const model={g,body,arms};
  heroModels.set(k,model);
  return model;
}
function drawStageHero(s,k,now,photo) {
  const {g,body,arms}=stageModel(k), {root,scene,camera,renderer}=s;
  if (root.children[0]!==g) {root.clear();root.add(g);}
  const t=photo || reducePal.matches ? 0 : (now-heroSince)*.001;
  const beat=Math.sin(t*2.5), wave=Math.max(0,1-t*1.5)*Math.sin(t*10);
  const blink=Math.max(0,1-Math.abs(t%3.4-2.3)/.13);
  body.f.a.value.set(1-.95*blink,1+.1*beat+.4*wave,0,0);
  body.f.b.value.x=.024*Math.sin(t*1.6);
  arms.forEach((arm,i)=>arm.rotation.z=(i?1:-1)*(.08*beat+.42*wave));
  root.rotation.set(.045,-.22+.23*Math.sin(t*1.2),.03*beat-.08*wave);
  root.position.y=photo ? -.24 : .085*beat+.14*wave;
  root.scale.setScalar(photo ? 1.14 : 1);
  renderer.render(scene,camera);
}
function paintHeroes(now) {
  const s=studio, dest=$('heModel');
  if (!s || !dest || s.renderer.getContext().isContextLost()) return;
  const tile=$('heList').querySelector('[data-h] .heIcon:not(.ready)');
  if (tile) {
    const k=tile.parentElement.dataset.h;
    drawStageHero(s,k,now,true);
    const img=document.createElement('canvas');
    img.width=img.height=144;
    img.getContext('2d').drawImage(s.canvas,0,0,144,144);
    tile.replaceChildren(img);
    tile.classList.add('ready');
  } else if (reducePal.matches && s.canvas.parentNode===dest) return;
  if (s.canvas.parentNode!==dest) {dest.append(s.canvas);dest.classList.add('photo');}
  drawStageHero(s,heroSel,now,false);
}
const heroHud = () => { const k = G.he, H = HERO[k], e = el();
  $('torn').style.setProperty('--core', e ? hexColor(EC[e][0]) : '#5061cd');
  $('torn').querySelector('span').innerHTML = `<svg aria-hidden="true" viewBox="0 0 40 40" class="art">${skillArt(k,e)}</svg>${ULT[el()]?.[k] || H.sk}`; $('portrait').innerHTML = k === 'feng' ? fengFace : `<svg aria-hidden="true" viewBox="0 0 40 40" class="art">${HART[k]}</svg>`; $('hebN').textContent = H.n; };
const heroUI = () => {
  const k=heroSel, H=HERO[k], has=hasHero(k), on=P.hero===k;
  const [color,map]=heroStage[k];
  $('heros').style.setProperty('--tint',color);
  $('heN').textContent = `已解鎖 ${heroKeys.filter(q=>hasHero(q)).length} / ${heroKeys.length}`;
  $('heView').innerHTML = `<div class="heArt" style="background-position:${map%2*100}% ${Math.floor(map/2)*100/3}%"></div>
    <div class="heName"><small>◆　${String(heroKeys.indexOf(k)+1).padStart(2,'0')}　◆</small>
    <strong>${H.n}</strong><span>${H.role}</span></div>
    <div id="heModel" aria-hidden="true">${stageIcon(k)}</div>`;
  heroSince=performance.now();
  const weapon=gearSum().w, element=ELEM[weapon], ult=ULT[element]?.[k] || H.sk;
  const dash='<svg aria-hidden="true" viewBox="0 0 40 40"><path fill="#bc94ff" d="M2 9h10l9 11-9 11H2l9-11Z"/><path fill="#fceaff" d="M15 5h10l13 15-13 15H15l12-15Z"/></svg>';
  const icons=[stageIcon(k),`<svg aria-hidden="true" viewBox="0 0 40 40">${skillArt(k,element)}</svg>`,dash];
  $('heInfo').innerHTML=[['普攻',H.atk],['絕招',H.skd],['衝刺',H.ds]].map(([a,b],i)=>
    `<li>${icons[i]}<div><b>${a}</b>${i===1?`<strong>${ult}</strong>`:''}<span>${b}</span>
     ${i===1 && element?`<em>武器效果・${ultT(weapon,k)}</em>`:''}</div></li>`).join('');
  $('heBody').scrollTop=0;
  if (!$('heList').children.length) {
    $('heList').innerHTML=heroKeys.map(q=>`<button data-h="${q}" style="--tone:${heroStage[q][0]}">
      <span class="heIcon">${stageIcon(q)}</span><b>${HERO[q].n}</b><i></i></button>`).join('');
  }
  for (const button of $('heList').children) {
    const q=button.dataset.h, me=P.hero===q, open=hasHero(q);
    button.setAttribute('aria-label',HERO[q].n+'，'+(me?'使用中':open?'可使用':'未解鎖'));
    button.setAttribute('aria-pressed',String(q===k));
    button.classList.toggle('active',q===k);
    button.querySelector('i').innerHTML=me?'✓':open?'':lockIcon;
  }
  const b=$('heGo');
  b.disabled=!has || on;
  b.innerHTML=on?'✓　使用中':has?`換成${H.n}`:`${lockIcon} ${H.how}後解鎖`;
  b.classList.toggle('locked',!has);
};
const setHero = k => { if (!hasHero(k)) return false; P.hero = k; save(); home(); warmFor(world.id); return true; };
const heroClose = () => { $('heros').hidden = true; homeUI(); $('heb').focus({ preventScroll: true }); };
$('heb').onclick = () => { unlock(); initStudio(); heroSel = P.hero; P.hsn = heroKeys.filter(q => hasHero(q)).length; save(); heroUI(); $('heros').hidden = false; $('hex').focus({ preventScroll: true }); };
$('hex').onclick = heroClose; $('heList').onclick = e => { const b = e.target.closest('[data-h]'); if (b) { heroSel = b.dataset.h; heroUI(); $('heList').querySelector('.active').focus({ preventScroll: true }); } };
$('heGo').onclick = () => { if (P.hero !== heroSel && setHero(heroSel)) { sfx('lv'); $('heros').hidden = true; G.joy = 1.6; } };
$('heros').addEventListener('keydown', e => { if (e.key === 'Escape') heroClose(); });
// 背景與角色圖集均為兩欄四列，獨立指定座標，不依賴解鎖順序。
const palKeys = ['rabbit','king','ice','thunder','lion','dragon','cedar','fort'];
const inspectDialog = $('inspect');
let checkingPal;
// pal-cast 每格 384 × 384。左右眼各自定位，保留眼框、鬍鬚及原圖的高光。
const palFeatures = {
  rabbit: [[135,196,16,25],[214,196,19,26], '#faeace', [113,221,245,222]],
  king: [[131,154,16,11],[212,154,18,11], '#fae2d1', [110,167,231,167]],
  ice: [[141,176,14,20],[211,176,16,20], '#f2edea', [125,193,233,193]],
  thunder: [[132,170,18,27],[216,170,21,28], '#cd73f1', [108,192,247,192]],
  lion: [[129,151,16,23],[223,151,18,23], '#fff3db', [110,207,255,207]],
  dragon: [[123,177,13,19],[212,177,15,19], '#ffefd5', [105,221,241,221]],
  cedar: [[136,230,11,20],[216,230,14,20], '#fff4e2', [124,257,239,258]],
  fort: [[136,214,11,20],[217,214,14,20], '#fff2d8', [120,239,242,239]]
};
function palFace(k) {
  const [left,right,skin,[x,y,u,v]] = palFeatures[k];
  const lid = ([cx,cy,rx,ry],side) => `<g class="lid ${side}" transform="translate(${cx} ${cy})">
    <ellipse rx="${rx+2}" ry="${ry+2}" fill="${skin}"/>
    ${k==='king' ? '<ellipse rx="12" ry="15" fill="#391829"/><circle cx="4" cy="-6" r="5" fill="#fff"/><ellipse cy="8" rx="7" ry="4" fill="#ed9137"/>' :
    `<path d="M${-rx*.8} 5 Q0 -13 ${rx*.8} 5" stroke="#431929" stroke-width="7" fill="none" stroke-linecap="round"/>`}</g>`;
  const cheek = (cx,cy) => `<g transform="translate(${cx} ${cy})"><ellipse rx="15" ry="9" fill="#fc6075" opacity=".7"/><path d="M-8 3l4-7M0 3l4-7M8 3l4-7" stroke="#ffe0d5" stroke-width="3" stroke-linecap="round"/></g>`;
  return `<svg class="palFace" viewBox="0 0 384 384" aria-hidden="true">
    ${lid(left,'west')}${lid(right,'east')}
    <g class="palJoy">${cheek(x,y)}${cheek(u,v)}
      <path class="palHeart" fill="#ff5175" stroke="#fff0d7" stroke-width="5" d="M296 76C245 46 277 17 296 39C318 15 345 49 296 76Z"/>
    </g></svg>`;
}
// 共用一個透明展示畫布。小圖只拍一次，大圖和出戰位共用即時模型。
let studio, palSwipe, palTurn=0, palPitch=0, greeting=0, palWink=false;
function initStudio() {
  if (studio) return studio;
  const canvas=document.createElement('canvas');
  const context=canvas.getContext('webgl2',{alpha:true,antialias:true,premultipliedAlpha:true});
  canvas.addEventListener('webglcontextlost',()=>{canvas.parentElement?.classList.remove('photo');canvas.remove();});
  if (!context) return null;
  const renderer=new T.WebGLRenderer({canvas,context,alpha:true,antialias:true});
  renderer.setSize(540,540,false);
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFSoftShadowMap;
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(28,1,.1,40);
  camera.position.set(0,.16,10);
  camera.lookAt(0,0,0);
  const light=(color,power,x,y,z)=>{
    const l=new T.DirectionalLight(color,power);
    l.position.set(x,y,z);scene.add(l);return l;
  };
  const key=light(0xffedd5,2.45,-4,6,5);
  key.castShadow=true;
  key.shadow.mapSize.set(1024,1024);
  Object.assign(key.shadow.camera,{left:-3,right:3,top:3,bottom:-3,near:1,far:17});
  key.shadow.camera.updateProjectionMatrix();
  key.shadow.normalBias=.087;
  key.shadow.bias=-.0015;
  light(0xffd695,3.2,2,3,-4);
  light(0xa6baff,1.25,4,1,1);
  scene.add(new T.HemisphereLight(0xfff6f4,0xffc2cd,1.65));
  const root=new T.Group();
  scene.add(root);
  studio={canvas,renderer,scene,camera,root,models:{},thumbs:{},last:0};
  return studio;
}
function studioModel(s,k) {
  const id=k+palLook(k);
  if (s.models[id]) return s.models[id];
  const m=make[palLook(k)?k+'5':palModels[k]]();
  m.f.b.value.w=palKeys.indexOf(k)*.7;
  const bounds=new T.Box3().setFromObject(m,true), size=bounds.getSize(new T.Vector3());
  const scale=4.02/Math.max(size.x,size.y);
  m.position.y=-(bounds.max.y+bounds.min.y)*.5*scale;
  m.scale.setScalar(scale);
  stylePortrait(m);
  return s.models[id]=m;
}
function drawPal(s,k,time,photo=false) {
  const m=studioModel(s,k),{root,renderer,camera,scene}=s;
  if (root.children[0]!==m) {root.clear();root.add(m);}
  const t=photo||reducePal.matches ? 0 : time*.001;
  const mood=photo ? 0 : clamp((greeting-time)/1150,0,1);
  const joy=Math.min(1,mood*6,(1-mood)*10);
  const beat=Math.sin(t*palMotion[k][0]*.7), blinkT=(t+palKeys.indexOf(k)*.33)%3.7;
  const lid=1-.94*Math.max(0,1-Math.abs(blinkT-2.1)/.115);
  m.f.a.value.set(lid,1+.09*beat+joy*.42,joy*.6,joy);
  m.f.b.value.x=.022*Math.sin(t*1.15);
  m.f.b.value.z=.09*beat;
  m.f.wink.value=palWink&&!photo ? 1 : 0;
  m.f.clock.value=t;
  const yaw=photo?-.32:palTurn-.17+.28*Math.sin(t*.88);
  root.rotation.set(.08+(photo?0:palPitch)+.035*beat,yaw,photo?-.045:.045*beat+joy*.12,'YXZ');
  root.position.y=(photo?0:.09*beat)+(reducePal.matches?0:.12*joy);
  root.scale.setScalar(photo?1.04:1);
  renderer.render(scene,camera);
}
function paintPals(now) {
  if ($('bud').hidden && !inspectDialog.open) return;
  const s=studio;
  if (!s || s.renderer.getContext().isContextLost() || now-s.last<32) return;
  s.last=now;
  const inspecting=inspectDialog.open;
  const k=inspecting?checkingPal:P.buddy;
  const dest=$(inspecting?'palScene':'palLead').querySelector('.palActor');
  if (!dest) return;
  if (!inspecting) {
    const tile=$('bdl').querySelector('.palActor:not(.photo)');
    if (tile) {
      const id=tile.parentElement.dataset.pal;
      const key=id+palLook(id);
      if (!s.thumbs[key]) {
        drawPal(s,id,now,true);
        const img=document.createElement('canvas');
        img.width=img.height=180;
        img.getContext('2d').drawImage(s.canvas,0,0,180,180);
        s.thumbs[key]=img;
      }
      tile.append(s.thumbs[key]);
      tile.classList.add('photo');
    }
  }
  if (s.canvas.parentNode!==dest) {dest.append(s.canvas);dest.classList.add('photo');}
  drawPal(s,k,now);
}
function petPal() {
  const actor=$('palScene').querySelector('.palActor');
  palWink=actor.dataset.last==='smile';
  actor.dataset.last=actor.dataset.mood=palWink?'wink':'smile';
  greeting=performance.now()+1150;
  palTurn=palPitch=0;
  clearTimeout(actor.resetMood);
  actor.resetMood=setTimeout(()=>delete actor.dataset.mood,1150);
}
function palArt(k, live = false) {
  const i = palKeys.indexOf(k);
  return `<span data-pal="${k}" class="palArt${live?' alive':''}" aria-hidden="true" style="--px:${i%2*100}%;--py:${Math.floor(i/2)*100/3}%"><span class="palActor">${live?palFace(k):''}</span>${live?'<i></i><i></i><i></i>':''}</span>`;
}
// 每一級會得到什麼：前半招式傷害、後半陪伴加成
function palSteps(k, lv) {
  const cell = (l, t) => `<li class="${l === lv ? 'now' : l < lv ? 'got' : ''}"${l === lv ? ' aria-current="true"' : ''}><small>${l} 級</small>${t}</li>`;
  const row = (a, f) => Array.from({ length: 5 }, (_, i) => cell(a + i, f(a + i))).join(''), [n, sign, unit] = PERK[k];
  const X = PALX[k], gift = (l, t, s) => `<li class="${lv >= l ? 'got' : ''}"><b>${l} 級</b><span><strong>${t}</strong>${s}</span></li>`;
  return `<div class="palSteps">${X ? `<ul>${gift(3, `新招：${X[0]}`, X[1])}${gift(5, `新造型：${X[2]}`, '')}</ul>` : ''}<h3>招式傷害</h3><ol>${row(1, l => l < 2 ? '基本' : `＋${palUp(k, l)}%`)}</ol>
    <h3>陪伴加成・${n}</h3><ol>${row(PALDMG + 1, l => sign + perkV(k, l) + unit)}</ol><p>陪伴加成只有帶出戰的夥伴才有效。</p></div>`;
}
function palStats(k, full) {
  const [,skill,how] = BUDDY[k];
  if (!own(k)) return `<p>${skill}</p><div class="palHint">${lockIcon} ${how}</div>`;
  const lv = blv(k), x = P.bx[k], lo = BLV[lv-1], hi = BLV[lv];
  const progress = hi ? (x-lo)/(hi-lo)*100 : 100;
  return `<p>${skill}</p>
    <div class="palMeter"><b>Lv.${lv}</b><span>${hi ? '熟練度 '+x+' / '+hi : '熟練度已滿'}</span></div>
    <div class="palLine" role="progressbar" aria-label="本級熟練度" aria-valuenow="${Math.round(progress)}"><div style="width:${progress}%"></div></div>
    ${full ? palSteps(k, lv) : lv > PALDMG ? `<div class="palPerk"><b>陪伴加成</b><span>${perkT(k, lv)}</span></div>` : `<div class="palPerk off">${PALDMG + 1} 級開啟陪伴加成</div>`}`;
}
function budUI() {
  initStudio();
  const lead = P.buddy, name = BUDDY[lead][0];
  $('palCount').textContent = '已加入 '+palKeys.filter(k=>own(k)).length+' / '+palKeys.length;
  $('palLead').innerHTML = `<button aria-label="放大${name}" aria-haspopup="dialog" data-photo="${lead}">${palArt(lead,true)}
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="10" cy="10" r="7"/><path d="M15 15l7 7M6 10h8M10 6v8"/></svg></button>
    <div><strong>${name}</strong> <small>出戰中</small>${palStats(lead)}</div>`;
  $('bdl').innerHTML = palKeys.map(k=>{
    const has = own(k), active = k===lead, title = BUDDY[k][0];
    return `<button data-photo="${k}" class="palTile${active?' active':has?'':' waiting'}" aria-haspopup="dialog" aria-label="${title}，${active?'出戰中':has?'已加入':'未解鎖'}，查看詳情">
      ${palArt(k)}<b>${title}</b><span class="palLabel">${active?'✓ 出戰中':has?'Lv.'+blv(k):lockIcon+'未解鎖'}</span></button>`;
  }).join('');
}
function inspectPal(k) {
  checkingPal = k;
  palTurn=palPitch=greeting=0;
  $('iname').textContent = BUDDY[k][0];
  $('palPage').textContent = (palKeys.indexOf(k)+1)+' / '+palKeys.length;
  $('palScene').innerHTML = palArt(k,true);
  $('iskill').innerHTML = palStats(k, true);
  $('palJoin').hidden = !own(k);
  $('palJoin').disabled = P.buddy===k;
  $('palJoin').textContent = P.buddy===k?'✓ 出戰中':'一起出戰';
  $('iskill').scrollTop = 0;
}
function nextPal(dir) {
  inspectPal(palKeys[(palKeys.indexOf(checkingPal)+dir+palKeys.length)%palKeys.length]);
}
$('palNext').onclick = () => nextPal(1);
$('palPrev').onclick = () => nextPal(-1);
$('closeInspect').onclick = () => inspectDialog.close();
inspectDialog.onclick = e => {
  if (e.target !== inspectDialog) return;
  const r = inspectDialog.getBoundingClientRect();
  if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) inspectDialog.close();
};
inspectDialog.onkeydown = e => {
  if (e.key==='ArrowLeft' || e.key==='ArrowRight') {
    e.preventDefault();
    nextPal(e.key==='ArrowRight'?1:-1);
  }
};
$('palLead').onclick = $('bdl').onclick = e => {
  const button = e.target.closest('[data-photo]');
  if (!button) return;
  inspectPal(button.dataset.photo);
  inspectDialog.showModal();
};
$('palJoin').onclick = () => {
  if (!inspectDialog.open || !own(checkingPal) || P.buddy===checkingPal) return;
  P.buddy = G.bd = checkingPal;
  G.bl = blv(checkingPal);
  dressPal(checkingPal);
  save();
  sfx('orb');
  inspectDialog.close();
  budUI();
  $('bdl').querySelector('.active').focus({preventScroll:true});
};
$('bdb').onclick = () => {
  unlock();
  P.met = Math.max(...palKeys.map((k,i)=>own(k)?i:0));
  save();
  budUI();
  homeUI();
  $('bud').hidden = false;
  $('bdl').scrollTop = 0;
  $('bdx').focus({preventScroll:true});
};
$('bdx').onclick = () => { $('bud').hidden = true; $('bdb').focus({preventScroll:true}); };
$('bud').onkeydown = e => { if (e.key==='Escape' && !inspectDialog.open) $('bdx').click(); };
inspectDialog.addEventListener('close',()=>{palTurn=palPitch=greeting=0;});
$('palScene').onpointerdown = e => {
  if (!e.isPrimary || e.button!==0) return;
  $('palScene').setPointerCapture(e.pointerId);
  palSwipe = {turn:palTurn,pitch:palPitch, id:e.pointerId, x:e.clientX, y:e.clientY };
};
$('palScene').onpointermove = e => {
  if (palSwipe?.id!==e.pointerId || !studio) return;
  palTurn=palSwipe.turn+(e.clientX-palSwipe.x)*TAU/$('palScene').clientWidth;
  palPitch=clamp(palSwipe.pitch+(e.clientY-palSwipe.y)*.009,-.48,.48);
};
$('palScene').onpointerup = e => {
  if (palSwipe?.id!==e.pointerId) return;
  const dx = e.clientX-palSwipe.x, dy = e.clientY-palSwipe.y;
  palSwipe = null;
  if (!studio && Math.abs(dx)>40 && Math.abs(dx)>1.5*Math.abs(dy)) nextPal(dx<0?1:-1);
  else if (Math.hypot(dx,dy)<10) petPal();
};
$('palScene').onkeydown = e => {
  if (e.key==='Enter' || e.key===' ') { e.preventDefault(); if (!e.repeat) petPal(); }
};
$('palScene').onlostpointercapture = () => { palSwipe = null; };
/* ---------- 裝備頁：下半部是背包，上半部是真的小風 ---------- */
// 物品照片，一次拍完再還原畫面大小
const SHADE = new T.MeshBasicMaterial({ color: 0x1c1040, side: T.DoubleSide, toneMapped: false }), pics = {}, picH = { h: 'feng' }, snap = L => { if (picH.h !== heroK) { picH.h = heroK; for (const q in pics) if (q.startsWith('fan')) delete pics[q]; } const need = [...new Set(L)].filter(k => !pics[k]); if (!need.length) return; const s = new T.Scene, c = new T.PerspectiveCamera(30, 1, .1, 50), l = new T.DirectionalLight(0xfff0dc, 2.6); s.background = new T.Color(0x3a2670); s.environment = S.environment; l.position.set(-3, 5, 6); s.add(l, new T.HemisphereLight(0xffffff, 0x806090, 1.3)); rn.setRenderTarget(null); rn.setPixelRatio(1); rn.setSize(144, 144, false); for (const q0 of need) { const k = q0.replace('?', ''), dark = q0 !== k; s.background.set(dark ? 0x7a66b8 : 0x3a2670); s.overrideMaterial = dark ? SHADE : null; const m = make[wk(k)](), w = new T.Group, q = new T.Box3().setFromObject(m).getBoundingSphere(new T.Sphere); m.position.sub(q.center); w.add(m); w.scale.setScalar(1 / q.radius); w.rotation.set(slot(k) === 'hat' ? .42 : slot(k) === 'fan' && heroK === 'yu' ? .95 : .1, slot(k) === 'cape' ? Math.PI - .5 : -.35, 0); s.add(w); c.position.set(0, 0, { cape: 3.6, fan: 3.4, hat: 3.1 }[slot(k)] || 3.7); c.lookAt(0, 0, 0); rn.render(s, c); pics[q0] = rn.domElement.toDataURL('image/jpeg', .88); s.remove(w); } size(); draw(0); };
const cell = (i, x = '') => `<button class="it${isOn(i) ? ' on' : ''}${sel === i.id ? ' sel' : ''}" data-id="${i.id}" data-tier="${i.r+1}" style="--r:${RAR[i.r][1]}" aria-label="${RAR[i.r][0]}${gname(i.k)}"><span class="frame"><img alt="" src="${pics[i.k]}"></span>${i.p ? `<u>＋${i.p}</u>` : ''}${i.n ? '<s></s>' : ''}${isOn(i) ? '<em>穿</em>' : ''}${i.j ? `<em class="jt">${JN[i.j]}階</em>` : ''}${x}</button>`;
// 拖曳只作用在預覽區，位置由面板外的可用空間決定
let turnAngle = 0, dragging = null;
const turn = $('turn');
turn.onpointerdown = e => {
  if (e.target !== turn || !e.isPrimary) return;
  turn.setPointerCapture(e.pointerId);
  dragging = {id:e.pointerId, start:e.clientX, angle:turnAngle};
};
turn.onpointermove = e => {
  if (dragging?.id === e.pointerId) turnAngle = dragging.angle + (e.clientX - dragging.start) * .018;
};
turn.onlostpointercapture = () => { dragging = null; };
$('front').onclick = () => { turnAngle = spinA = 0; };
let sel = 0, part = 'hat', sellN = 0, bulkN = 0;
const lootUI = () => {
  const items = G.loot;
  $('spoils').hidden = !items.length;
  $('lootl').replaceChildren();
  if (!items.length) return;
  snap(items.map(i => i.k));
  sel = 0;
  const kept = new Set(P.bag.map(i => i.id));
  $('lootCount').textContent = `戰利品 ・ ${items.length} 件${G.stn ? ` ・ 洗鍊石 ＋${G.stn}` : ''}`;
  $('lootl').innerHTML = items.map(i => {
    const state = !kept.has(i.id) ? '已售出' : isOn(i) ? '已穿戴' : RAR[i.r][0];
    return `<div style="--r:${RAR[i.r][1]}"><img alt="${RAR[i.r][0]}" src="${pics[i.k]}"><span>${gname(i.k)}</span><small>${state}</small>${G.fst?.has(i.id) ? '<u>新</u>' : ''}</div>`;
  }).join('');
};
// 只處理內建裝備文字，讓數值、正負號和單位一起換行。
const ultLine = k => ELEM[k] ? `<br><b class="ultLine"><svg aria-hidden="true" viewBox="0 0 40 40">${skillArt(P.hero,ELEM[k])}</svg>絕招・${ULT[ELEM[k]][P.hero]}</b>：${ultT(k, P.hero)}` : '';
const gearText = s => s.replace(/[＋－]?\d+(?:\.\d+)?(?:%| ?(?:秒|隻怪|刀|次|層))?/g, '<span class="gearUnit">$&</span>');
const setBox = i => { const id = setOf(i.k), [nm, L, a, b] = SETS[id], on = new Set(worn().map(q => q.k)), n = L.filter(k => on.has(k)).length, has = k => P.bag.some(q => q.k === k); snap(L.map(k => has(k) ? k : k + '?'));
  return `<div class="stb"><div class="sth"><b>${nm}套裝 ${n} / 4</b><div>${L.map(k => `<button data-g="${k}" class="${on.has(k) ? 'on' : ''}" aria-label="${has(k) || P.dex[k] ? gname(k) : '？？'}${on.has(k) ? '，穿著' : has(k) ? '，背包裡有' : '，還沒有'}"${has(k) ? '' : ' disabled'}><img alt="" src="${pics[has(k) ? k : k + '?']}"></button>`).join('')}</div></div><p class="${n > 1 ? 'on' : ''}"><i>2 件</i><span>${gearText(a)}</span></p><p class="${n > 3 ? 'on' : ''}"><i>4 件</i><span>${gearText(b)}</span></p></div>`; };
$('gdt').addEventListener('click', e => { const k = e.target.closest('[data-g]')?.dataset.g; if (!k) return; const q = P.bag.filter(i => i.k === k).sort((a, b) => isOn(b) - isOn(a) || score(b) - score(a))[0]; if (!q) return; part = slot(k); sel = q.id; sellN = bulkN = 0; gearUI(); seen(); });
const ascBtn = i => { const n = mates(i).length, j = i.j || 0; return `<button id="gas" class="${n && j < MAXJ ? 'can' : ''}">${JN[j]}階<small>${j >= MAXJ ? '最高' : n ? `可升 ${n}` : '升階'}</small></button>`; };
let gearPage = 'stats';
function gearPages(i) {
  const e = ELEM[i.k], pieces = SETS[setOf(i.k)][1];
  const count = worn().filter(q=>pieces.includes(q.k)).length;
  const pages = [
    ['stats','能力',`<div class="sp2">${gearText(heroT(i.k,specT(i),P.hero))}</div>
      ${i.a?.length ? `<div class="afx">${i.a.map(q=>`<span style="--r:${RAR[q[1]][1]}">${afT(q)}</span>`).join('')}</div>` : ''}`]
  ];
  if (e) pages.push(['ult','絕招',`<div class="gearUlt"><svg aria-hidden="true" viewBox="0 0 40 40">${skillArt(P.hero,e)}</svg>
    <div><b>${HERO[P.hero].n}・${ULT[e][P.hero]}</b><div>${gearText(ultT(i.k,P.hero))}</div></div></div>`]);
  pages.push(['set',`套裝 ${count}/4`,setBox(i)]);
  if (!pages.some(([id])=>id===gearPage)) gearPage='stats';
  return `<div class="gearPages" role="group" aria-label="裝備說明">${pages.map(([id,label])=>
    `<button type="button" data-page="${id}" aria-pressed="${id===gearPage}" aria-controls="gear-${id}">${label}</button>`).join('')}</div>
    <div class="gearDetails">${pages.map(([id,label,body])=>
    `<div id="gear-${id}" tabindex="0" role="region" aria-label="${label}" ${id===gearPage?'':'hidden'}>${body}</div>`).join('')}</div>`;
}
function switchGearPage(button) {
  gearPage = button.dataset.page;
  for (const b of $('gdt').querySelectorAll('[data-page]')) {
    b.setAttribute('aria-pressed',String(b===button));
    $('gear-'+b.dataset.page).hidden = b!==button;
  }
}
const gearUI = () => {
  const W = worn(), L = P.bag.filter(i => slot(i.k) === part).sort((a, b) => score(b) - score(a) || a.k.localeCompare(b.k)); snap(P.bag.map(i => i.k)); if (!L.some(i => i.id === sel)) sel = (L.find(isOn) || L[0])?.id || 0; const i = P.bag.find(q => q.id === sel), on = i && isOn(i), cur = W.find(q => slot(q.k) === part), g = gearSum();
  $('glk').textContent = P.luck; $('gsum').textContent = `生命＋${g.hat}　攻擊＋${g.fan}%　速度＋${g.cape}%　爆擊＋${g.charm}%`; { const L = Object.keys(SETS).filter(k => g.st[k] > 1); if (L.length) $('gsum').insertAdjacentHTML('beforeend', `<span class="stn">套裝生效：${L.map(k => `${SETS[k][0]} ${g.st[k]} 件`).join('、')}</span>`); }
  $('gsl').innerHTML = Object.entries(SLOT).map(([s, [n]]) => { const w = W.find(q => slot(q.k) === s), nw = P.bag.some(q => q.n && slot(q.k) === s); return `<button data-s="${s}" class="${s === part ? 'on' : ''}" style="--r:${w ? RAR[w.r][1] : '#8a7ab8'}" aria-pressed="${s === part}">${w ? `<img alt="" src="${pics[w.k]}">` : `<i>${badge(s)}</i>`}<span>${n}</span>${nw ? '<s></s>' : ''}</button>`; }).join('');
  $('gdt').innerHTML = !i ? `<div class="emptyGear">${badge(part)}<b>還沒有${SLOT[part][0]}</b><span>擊敗發光的菁英怪或首領，必定掉落裝備。</span></div>` : `<div class="gearText" aria-label="裝備能力"><div class="gn"><button id="enlarge" aria-haspopup="dialog" title="放大檢視" style="--r:${RAR[i.r][1]}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="M15 15l7 7M6 10h8M10 6v8"/></svg>${RAR[i.r][0]}・${gname(i.k)}${i.p ? ` ＋${i.p}` : ''}</button>${ascBtn(i)}</div>
    <div class="gearMain"><span class="mt">${mainT(i)}</span>${cur && !on ? (d => `<span class="${d > 0 ? 'up' : d < 0 ? 'dn' : ''}">${d > 0 ? '▲' : d < 0 ? '▼' : '相同'}${d ? Math.abs(Math.round(d * 10) / 10) : ''}</span>`)(mainV(i) - mainV(cur)) : ''}</div>
    ${gearPages(i)}</div>
    <div class="gb"><button id="gon" class="${on ? 'off' : ''}">${on ? '脫下' : '穿上'}</button><button id="gup"${i.p >= MAXP || P.luck < upCost(i) ? ' disabled' : ''}>${i.p >= MAXP ? '強化滿了' : `強化<small>福氣 ${upCost(i)}</small>`}</button><button id="gws"${i.a?.length ? '' : ' disabled'}>洗能力<small>${i.a?.length ? `石 ${P.stone}` : '精良以上'}</small></button><button id="gse"${on ? ' disabled' : ''}>${sellN === i.id ? '再按一次' : stoneOf(i) ? '拆掉' : '換福氣'}<small>${stoneOf(i) ? '福氣' : ''}＋${worth(i)}</small>${stoneOf(i) ? `<small>石＋${stoneOf(i)}</small>` : ''}</button></div>`;
  $('gbag').innerHTML = L.map(q => cell(q, cur && mainV(q) > mainV(cur) ? '<strong class="better" title="主屬性更高">↑</strong>' : '')).join(''); const junk = P.bag.filter(q => !q.r && !q.p && !q.j && !isOn(q)); $('gbk').hidden = !junk.length; $('gbk').textContent = bulkN ? '再按一次就換掉' : `普通換福氣（${junk.length}）`; $('gct').textContent = `背包 ${P.bag.length} / ${BAG}`; $('dxb').textContent = `圖鑑 ${Object.keys(P.dex).length}/${Object.keys(GEAR).length}`; $('dxb').classList.toggle('hot', canClaim());
};
const seen = () => { let c = 0; for (const i of P.bag) if (i.n && slot(i.k) === part) { i.n = 0; c = 1; } if (c) save(); };
const openGear = () => { gearPage = 'stats'; unlock(); turnAngle = spinA = 0; gearOn = true; $('start').hidden = true; $('gear').hidden = false; sellN = bulkN = 0; const n = P.bag.find(i => i.n); if (n) part = slot(n.k); sel = n?.id || 0; gearUI(); seen(); };
// 圖鑑只記錄最高品質。背包展示實際物件，兩邊共用同一套模型和光源。
const relic = $('relic'), modelCanvas = $('relicModel');
const gallery = new T.Scene(), lens = new T.OrthographicCamera(-1,1,1,-1,.1,12);
const relicLight = new T.DirectionalLight(0xfff0dc,2.6);
relicLight.position.set(-3,5,6);
gallery.add(relicLight,new T.HemisphereLight(0xffffff,0x806090,1.3));
gallery.environment = S.environment;
gallery.background = new T.Color(0x301e58);
lens.position.z = 5;
const mount = new T.Group();
gallery.add(mount);
let catalogue = [], atItem = 0, fromDex = false, spin = 0, grip, paintFrame = 0;
function paintRelic() {
  paintFrame = 0;
  if (!relic.open) return;
  // 沿用遊戲的 WebGL context，只在開啟、換件或拖曳時擷取一次。
  const view = rn.getViewport(new T.Vector4()), el = rn.domElement;
  const n = Math.min(el.width,el.height,modelCanvas.width);
  rn.setRenderTarget(null);
  rn.setViewport(0,0,n/rn.getPixelRatio(),n/rn.getPixelRatio());
  rn.render(gallery,lens);
  modelCanvas.getContext('2d').drawImage(el,0,el.height-n,n,n,0,0,modelCanvas.width,modelCanvas.height);
  rn.setViewport(view);
  draw(0);
}
function rotateRelic(angle) {
  mount.rotation.y = angle;
  if (!paintFrame) paintFrame = requestAnimationFrame(paintRelic);
}
function itemSource(k) {
  const rule = GEAR[k][3];
  if (!rule) return '所有地圖';
  if (rule.df) return '所有地圖 · '+where(k);
  const m = MAPS[rule.map];
  return m.name + (rule.boss ? ' · 擊敗'+m.boss : '');
}
function showItem(index) {
  atItem = (index+catalogue.length)%catalogue.length;
  const i = catalogue[atItem], k = i.k, s = slot(k), found = i.r >= 0;
  const [tier,tint] = found ? RAR[i.r] : ['未收錄','#ccbde8'];
  relic.style.setProperty('--r',tint);
  $('relicTitle').textContent = SLOT[s][0]+'　'+(atItem+1)+' / '+catalogue.length;
  $('prevItem').hidden = $('nextItem').hidden = catalogue.length < 2;
  $('resetModel').hidden = !found;
  modelCanvas.setAttribute('aria-label',found ? gname(k)+'，可拖曳旋轉' : '未收錄的裝備剪影');
  const title = found ? gname(k) : '神秘'+SLOT[s][0];
  let info = '<span class="quality">'+(found && fromDex ? '最高紀錄 · ' : '')+tier+'</span><h3>'+title+'</h3>';
  if (found) {
    const [name,keys] = SETS[setOf(k)];
    info += '<small>'+(fromDex ? '未強化的基礎數值' : '強化 ＋'+i.p+' · 第 '+JN[i.j||0]+' 階')+'</small>';
    info += '<p><b>'+mainT(i)+'</b><br>'+gearText(heroT(i.k, specT(i), P.hero))+ultLine(i.k)+'</p>';
    if (i.a?.length) info += '<p class="effects">'+i.a.map(q=>'<span>'+afT(q,true)+'</span>').join('')+'</p>';
    info += '<p><b>'+name+'套裝</b><br>'+keys.map(q=>P.dex[q]?gname(q):'？？').join('、')+'</p>';
  }
  $('relicInfo').innerHTML = info+'<p><b>掉落來源</b><br>'+itemSource(k)+'</p>';
  $('relicInfo').scrollTop = 0;
  mount.clear();
  const obj = make[k](), sphere = new T.Box3().setFromObject(obj).getBoundingSphere(new T.Sphere());
  obj.position.sub(sphere.center);
  mount.add(obj);
  mount.scale.setScalar(.94/sphere.radius);
  gallery.overrideMaterial = found ? null : SHADE;
  gallery.background.set(found ? 0x301e58 : 0x8470b9);
  mount.rotation.set(s==='hat' ? .42 : .1,0,0);
  spin = s==='cape' ? Math.PI-.5 : -.35;
  grip = null;
  rotateRelic(spin);
}
function inspectItem(items,index,dex) {
  catalogue = items;
  fromDex = dex;
  relic.showModal();
  showItem(index);
}
$('relicClose').onclick = () => relic.close();
$('prevItem').onclick = () => showItem(atItem-1);
$('nextItem').onclick = () => showItem(atItem+1);
$('resetModel').onclick = () => rotateRelic(spin);
relic.onkeydown = e => {
  if (e.key==='ArrowRight' || e.key==='ArrowLeft') {
    e.preventDefault();
    showItem(atItem+(e.key==='ArrowRight'?1:-1));
  }
};
relic.onclose = () => {
  cancelAnimationFrame(paintFrame);
  paintFrame = 0;
  grip = null;
  mount.clear();
  catalogue = [];
};
modelCanvas.onpointerdown = e => {
  if (!e.isPrimary || e.button!==0 || $('resetModel').hidden) return;
  modelCanvas.setPointerCapture(e.pointerId);
  grip = {id:e.pointerId,x:e.clientX,a:mount.rotation.y};
};
modelCanvas.onpointermove = e => {
  if (grip?.id===e.pointerId) rotateRelic(grip.a+(e.clientX-grip.x)*TAU/modelCanvas.clientWidth);
};
modelCanvas.onlostpointercapture = () => { grip = null; };

let dxPart = 'hat';
const where = k => {
  const rule = GEAR[k][3];
  if (!rule) return '所有地圖';
  if (rule.df) return ['困難以上','噩夢難度'][rule.df-1];
  return MAPS[rule.map].name;
};
const dexKeys = s => Object.keys(GEAR).filter(k=>slot(k)===s);
function dexUI() {
  const keys = dexKeys(dxPart), seen = keys.filter(k=>P.dex[k]).length;
  const gold = keys.filter(k=>P.dex[k]===4).length, reward = prize(dxPart);
  const level = P.set[dxPart] || 0;
  const count = level ? gold : seen;
  snap(keys.map(k=>P.dex[k] ? k : k+'?'));
  $('dxn').textContent = Object.keys(P.dex).length+' / '+Object.keys(GEAR).length;
  $('dexTabs').innerHTML = Object.entries(SLOT).map(([s,[name]]) =>
    `<button data-part="${s}" aria-pressed="${dxPart===s}" class="${prize(s)?'ready':''}">${name}</button>`).join('');
  const goal = reward ? `<button data-c="${dxPart}">領 ${reward} 福氣</button>` :
    level===2 ? '<span class="st5">★ 傳說獎勵已領</span>' : '<span>集滿送 '+(level?LEGP:SETP)+' 福氣</span>';
  const cards = keys.map(k=>{
    const r = P.dex[k] || 0, name = r ? gname(k) : where(k);
    const [tier,tint] = r ? RAR[r-1] : ['未收錄','#9584be'];
    return `<button data-k="${k}" data-tier="${r}" style="--r:${tint}" aria-haspopup="dialog" aria-label="${name}，${tier}，查看詳情"><span class="gem"><img alt="" src="${pics[r?k:k+'?']}">${r===4?'<u>★</u>':''}</span><i>${name}</i></button>`;
  });
  $('dxl').innerHTML = `<div class="dx"><div class="dh"><b>${level?'傳說':'收錄'}　${count} / ${keys.length}</b>${goal}</div><div class="collectBar"><div style="width:${100*count/keys.length}%"></div></div><div class="dg">${cards.join('')}</div></div>`;
  $('dxd').textContent = (seen===keys.length?'◆ 全部收錄　':'')+'點選裝備查看模型與掉落來源';
}
$('dexTabs').onclick = e => {
  const tab = e.target.closest('[data-part]');
  if (!tab || dxPart===tab.dataset.part) return;
  dxPart = tab.dataset.part;
  dexUI();
  $('dxl').scrollTop = 0;
  $('dexTabs').querySelector('[aria-pressed=true]').focus({preventScroll:true});
};
$('dxb').onclick = () => {
  dxPart = part;
  $('dex').hidden = false;
  $('dexTabs').replaceChildren();
  $('dxl').replaceChildren();
  $('dxn').textContent = '準備中…';
  $('dxd').textContent = '';
  requestAnimationFrame(()=>setTimeout(()=>{ if (!$('dex').hidden) dexUI(); }));
};
$('dxx').onclick = () => { $('dex').hidden = true; gearUI(); };
$('dxl').onclick = e => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.c) {
    if (claim(b.dataset.c)) { sfx('lv'); dexUI(); }
    return;
  }
  const keys = dexKeys(dxPart);
  sfx('orb');
  inspectItem(keys.map(k=>({k,r:(P.dex[k]||0)-1,p:0})),keys.indexOf(b.dataset.k),true);
};
const reDress = () => { const h0 = G.g.hat; G.g = gearSum(); G.mhp += G.g.hat - h0; G.hp = G.mhp; dress(); heroHud(); };
$('grb').onclick = openGear; $('egr').onclick = () => { home(); $('end').hidden = true; openGear(); }; $('gx').onclick = () => { gearOn = false; $('gear').hidden = true; home(); };
$('gsl').onclick = e => { const b = e.target.closest('button'); if (!b) return; gearPage = 'stats'; part = b.dataset.s; sel = sellN = bulkN = 0; gearUI(); seen(); sfx('orb'); };
$('gbag').onclick = e => { const b = e.target.closest('button'); if (!b) return; sel = +b.dataset.id; sellN = bulkN = 0; gearUI(); sfx('orb'); };
$('gdt').onclick = e => { const b = e.target.closest('button'), i = P.bag.find(q => q.id === sel); if (!b || b.disabled || !i) return; if (b.dataset.page) return switchGearPage(b); if (b.id === 'enlarge') {
    const items = [...$('gbag').querySelectorAll('[data-id]')].map(btn=>P.bag.find(q=>q.id===+btn.dataset.id));
    return inspectItem(items,items.indexOf(i),false);
  }
  if (b.id === 'gon') { equip(i); reDress(); if (isOn(i)) { spinA = -TAU; fx.burst(G.x, G.z, 2.6, .6, RAR[i.r][2]); fx.sparks(G.x, 1, G.z, 24, RAR[i.r][2], 5, 10); sfx('lv'); G.joy = 1.4; } else sfx('orb'); } else if (b.id === 'gup') { if (enhance(i)) { reDress(); fx.pillar(G.x, G.z, 1.3, 6, .8, 0xffb020); fx.sparks(G.x, .6, G.z, 20, 0xffd060, 5, 11); sfx('lamp'); G.joy = 1.4; } } else if (b.id === 'gws') openWash(i); else if (b.id === 'gas') openAsc(i); else if (b.id === 'gse') { if ((i.r > 1 || i.p) && sellN !== i.id) { sellN = i.id; gearUI(); return; } sell(i); sfx('orb'); sel = 0; } sellN = bulkN = 0; gearUI(); };
/* ---------- 升階 ---------- */
let asId = 0, asM = 0, asSure = 0;
const raised = q => q.p > 0 || q.j > 0 || (q.a || []).some(w => w[1] > 1);
const openAsc = i => { snap([i.k]); asId = i.id; asM = asSure = 0; $('asc').hidden = false; ascUI(); };
const ascUI = () => {
  const i = P.bag.find(q => q.id === asId); if (!i) return; const L = mates(i), j = i.j || 0, full = j >= MAXJ; if (!L.some(q => q.id === asM)) asM = L[0]?.id || 0; const m = L.find(q => q.id === asM), nm = `${RAR[i.r][0]}・${gname(i.k)}`;
  $('asn').textContent = L.length;
  $('asi').innerHTML = `<img alt="" src="${pics[i.k]}" style="--r:${RAR[i.r][1]}"><b style="color:${RAR[i.r][1]}">${nm}</b><span class="jb">${JN[j]}階${full ? '' : ` → ${JN[j + 1]}階`}</span>`;
  $('asr').innerHTML = `<div class="asv"><span>${gearText(heroT(i.k, specT(i), P.hero))}</span>${full ? '' : `<b>▼</b><span class="nw">${gearText(heroT(i.k, specT(i, j + 1), P.hero))}</span>`}</div>` + (full ? '<p>已經是最高階了</p>' : `<button class="go" id="asg"${m ? '' : ' disabled'}>${asSure ? '這件養過了，再按一次' : '升階'}</button><p>${m ? '下面選的那件會當材料，升完就消失' : `要再撿到一件「${nm}」才能升`}</p>`);
  $('asl').innerHTML = full ? '' : L.map(q => `<button data-m="${q.id}" class="${q.id === asM ? 'on' : ''}" aria-pressed="${q.id === asM}"><img alt="" src="${pics[q.k]}"><span>${JN[q.j || 0]}階${q.p ? ` ＋${q.p}` : ''}</span>${(q.a || []).map(w => `<i style="--r:${RAR[w[1]][1]}">${afT(w)}</i>`).join('')}</button>`).join('');
};
$('asx').onclick = () => { $('asc').hidden = true; gearUI(); };
$('asl').onclick = e => { const b = e.target.closest('button'); if (!b) return; asM = +b.dataset.m; asSure = 0; sfx('orb'); ascUI(); };
$('asr').onclick = e => {
  const b = e.target.closest('button'), i = P.bag.find(q => q.id === asId), m = P.bag.find(q => q.id === asM); if (!b || b.disabled || !i || !m) return;
  if (raised(m) && !asSure) { asSure = 1; return ascUI(); }
  if (!ascend(i, m)) return; asM = asSure = 0; if (isOn(i)) reDress(); sfx('lamp'); G.joy = 1.4; ascUI(); $('asi').classList.remove('pop1'); void $('asi').offsetWidth; $('asi').classList.add('pop1');
};
/* ---------- 洗能力 ---------- */
let wsId = 0, wsL = 0, wsAt = 0, wsSure = 0;
const wsItem = () => P.bag.find(i => i.id === wsId);
const afRow = (q, cls = '') => `<b style="--r:${RAR[q[1]][1]}">${RAR[q[1]][0]}</b><span>${afT(q, 1)}</span>${cls}`;
const washUI = () => {
  const i = wsItem(), w = P.wash; if (!i) return; if (w) wsL = w.l; if (!i.a[wsL]) wsL = 0;
  $('wsn').textContent = P.stone; $('wsi').innerHTML = `<img alt="" src="${pics[i.k]}" style="--r:${RAR[i.r][1]}"><b style="color:${RAR[i.r][1]}">${RAR[i.r][0]}・${gname(i.k)}</b>`;
  $('wsl').innerHTML = i.a.map((q, n) => `<button data-l="${n}" class="${n === wsL ? 'on' : ''}" aria-pressed="${n === wsL}"${w ? ' disabled' : ''}>${afRow(q)}</button>`).join('');
  $('wsr').innerHTML = w ? `<p>洗出來了，要留哪一個？</p><div class="wsv t${w.t}">${afRow([w.k, w.t])}</div><div class="wsc"><button class="sub" id="wsk">留原本的</button><button class="go" id="wst">${wsSure ? '再按一次' : '換成新的'}</button></div>` : `<p>${i.a.length > 1 ? '選一條來洗，其他條不會變' : '洗完可以選留原本的或新的'}</p><button class="go" id="wsg"${P.stone < WASH ? ' disabled' : ''}>洗這一條<small>洗鍊石 ${WASH} 顆</small></button>${P.stone < WASH ? '<p class="wsh">洗鍊石不夠。打贏王，或拆掉稀有、傳說裝備就有</p>' : ''}`;
};
const openWash = i => { snap(P.bag.map(q => q.k)); wsId = P.wash ? P.wash.id : i.id; wsL = wsSure = 0; $('wash').hidden = false; washUI(); };
$('wso').textContent = '機率：' + AFW.map((n, r) => `${RAR[r][0]} ${n}%`).join('、');
$('wsx').onclick = () => { $('wash').hidden = true; gearUI(); };
$('wsl').onclick = e => { const b = e.target.closest('button'); if (!b || b.disabled) return; wsL = +b.dataset.l; sfx('orb'); washUI(); };
// 剛洗出來的半秒內不收按鈕，免得連點不小心選掉。新的比較低級時要按兩次
$('wsr').onclick = e => {
  const b = e.target.closest('button'), i = wsItem(); if (!b || b.disabled || !i) return;
  if (b.id === 'wsg') { if (!wash(i, wsL)) return; wsAt = performance.now(); wsSure = 0; sfx(P.wash.t > 2 ? 'lamp' : P.wash.t > 1 ? 'lv' : 'orb'); return washUI(); }
  if (performance.now() - wsAt < 500 || !P.wash) return;
  const take = b.id === 'wst'; if (take && P.wash.t < i.a[P.wash.l][1] && !wsSure) { wsSure = 1; return washUI(); }
  washEnd(take); wsSure = 0; if (take) reDress(); sfx(take ? 'lv' : 'orb'); washUI();
};
$('gbk').onclick = () => { if (!bulkN) { bulkN = 1; gearUI(); return; } bulkN = 0; P.bag.filter(q => !q.r && !q.p && !isOn(q)).forEach(sell); sfx('lv'); gearUI(); };
function soundStatus() {
  const button = $('listen'), playing = !!P.snd;
  button.querySelector('span').textContent = playing ? '聲音開' : '已靜音';
  button.setAttribute('aria-label', playing ? '關閉遊戲聲音' : '開啟遊戲聲音');
  button.setAttribute('aria-pressed', String(playing));
}
function syncAudio() {
  setOn(P.snd); volumes(P.bgm,P.effects);
  for (const k of ['bgm','effects']) {
    $(k).value = P[k];
    $(k).disabled = !P.snd;
    $(k+'Value').textContent = P[k]+'%';
  }
  soundStatus();
}
for (const k of ['bgm','effects']) {
  $(k).oninput = () => {
    P[k] = Number($(k).value);
    $(k+'Value').textContent = P[k]+'%';
    volumes(P.bgm,P.effects);
  };
  $(k).onchange = () => { save(); if (k==='effects') sfx('orb'); };
}
document.addEventListener('windora-audio',soundStatus);
function wakeSound(e) {
  if (P.snd && !running() && !(e.type === 'click' && e.target.closest?.('#listen,#snd,#snd2'))) { unlock(); wokeAt = performance.now(); }
}
let wokeAt = -1e9;
document.addEventListener('click',wakeSound,true);
for (const k of ['pointerup','touchend','keydown']) document.addEventListener(k,wakeSound,true);
const setUI = () => {
  syncAudio();
  $('snd').textContent = '聲音：' + (P.snd ? '開' : '關');
  $('snd2').innerHTML = `遊戲聲音<b>${P.snd ? '開啟' : '關閉'}</b>`;
  $('snd2').setAttribute('aria-pressed', String(!!P.snd));
  $('fine').innerHTML = `畫質<b>${['省電', '均衡', '精緻'][P.fine]}</b>`;
  $('hand').innerHTML = `技能按鈕<b>${P.left ? '左側' : '右側'}</b>`;
  $('nkc').textContent = P.nick ? '更改暱稱 ・ ' + P.nick : '設定廣場暱稱';
  document.body.classList.toggle('left', !!P.left); $('wipe').textContent = '清除進度'; wipeN = 0; $('quit').textContent = '結束這局'; quitN = 0; };
let wipeN = 0, quitN = 0;
const snd = () => { P.snd = toggle() ? 1 : 0; save(); setUI(); };
$('snd').onclick = $('snd2').onclick = snd;
$('listen').onclick = () => {
  // 第一下是把聲音叫醒，不要同一下又關掉
  if (P.snd && (!running() || performance.now() - wokeAt < 700)) { unlock(); soundStatus(); }
  else snd();
};
syncAudio();
$('diffs').onclick = e => { const b = e.target.closest('button'); if (!b || b.disabled) return; P.diff = +b.dataset.i; save(); homeUI(); };
const openTrain = () => { unlock(); trainUI(); $('train').hidden = false; }; $('trb').onclick = openTrain; $('etr').onclick = () => { home(); $('end').hidden = true; openTrain(); };
$('trl').onclick = e => { const b = e.target.closest('button'); if (!b || b.disabled) return; if (buy(b.dataset.k)) { sfx('lv'); trainUI(b.dataset.k); homeUI(); } };
$('trx').onclick = () => { $('train').hidden = true; }; $('stb').onclick = () => { unlock(); setUI(); $('apm').hidden = true; $('set').hidden = false; $('prefs').scrollTop = 0; }; $('stx').onclick = () => { $('set').hidden = true; };
$('hand').onclick = () => { P.left = P.left ? 0 : 1; save(); setUI(); }; document.body.classList.toggle('left', !!P.left);
const edges = () => post.msaa(P.fine > 1 ? 4 : 2); edges(); // 邊緣平滑：均衡 2 倍就夠，手機比較不燙
function applyQuality() { edges(); fx.lite = !P.fine; usePost = !!P.fine; sun.castShadow = true; DPR = qFull = Math.min(devicePixelRatio || 1, CAP[P.fine]); Q = qBad = qGood = qFail = 0; qRef = null; qCap = false; size(); }
$('fine').onclick = () => { P.fine = [1, 2, 0][P.fine]; applyQuality(); save(); setUI(); };
$('wipe').onclick = () => { if (!wipeN++) { $('wipe').textContent = '再按一次，全部清掉'; return; } wipe(); syncId(); if (world.id) travel(0, () => { setMap(0); setUI(); }); else { setMap(0); setUI(); } $('wipe').textContent = '已清除'; };
$('quit').onclick = () => { if (!quitN++) { $('quit').textContent = G.en ? `再按結束・留${KEEP}成` : '再按一次結束'; return; } $('pause').hidden = true; mode = 'play'; finish(false, true); };
// 搬移進度：匯出與匯入分欄。檢查時不寫檔，確認只接受剛剛比對的那串碼。
let moveState = '', checkedCode = '', copyRun = 0;
function moveMessage(text = '', error = false) {
  $('mvm').textContent = text;
  $('mvm').hidden = !text;
  $('mvm').classList.toggle('error',error);
}
function moveStats(incoming) {
  const stats = s => [s.nick || '未設定', s.plays, s.luck, Object.values(s.tr).reduce((a,b)=>a+b,0), s.bag.length, Math.max(...s.deep)];
  const current = stats(P), other = incoming && stats(incoming);
  const labels = ['暱稱','冒險次數','福氣','修行總等級','背包件數','無盡最高波'];
  const container = $(other ? 'compareStats' : 'localStats');
  container.replaceChildren();
  if (other) {
    const table = document.createElement('table');
    const head = table.createTHead().insertRow();
    for (const title of ['項目','此裝置','即將匯入']) {
      const th = document.createElement('th');
      th.scope = 'col'; th.textContent = title; head.append(th);
    }
    const body = table.createTBody();
    labels.forEach((label,i) => {
      const row = body.insertRow(), th = document.createElement('th');
      th.scope = 'row'; th.textContent = label; row.append(th);
      row.insertCell().textContent = current[i];
      const cell = row.insertCell();
      cell.textContent = other[i];
      if (current[i] !== other[i]) cell.className = 'changed';
    });
    container.append(table);
  } else {
    const title = document.createElement('strong');
    title.textContent = '此裝置 · ' + current[0];
    container.append(title);
    for (const i of [1,2,3,4]) {
      const item = document.createElement('div'), value = document.createElement('b');
      value.textContent = current[i];
      item.append(value,labels[i]); container.append(item);
    }
  }
}
function fitMove() {
  if ($('move').hidden) return;
  const view = window.visualViewport;
  $('move').classList.toggle('compactInput', (view?.height || innerHeight) < 284);
  $('move').style.height = (view?.height || innerHeight) + 'px';
  $('move').style.top = (view?.offsetTop || 0) + 'px';
  $('move').classList.toggle('short', (view?.height || innerHeight) < 395);
}
window.visualViewport?.addEventListener('resize', fitMove);
window.visualViewport?.addEventListener('scroll', fitMove);
window.addEventListener('resize', fitMove);
function movePage(page) {
  document.activeElement?.blur();
  moveState = page;
  copyRun++;
  moveMessage();
  const out = page === 'out', edit = page === 'in', review = page === 'review';
  if (!review) checkedCode = '';
  $('mvOut').setAttribute('aria-pressed', String(out));
  $('mvIn').setAttribute('aria-pressed', String(!out));
  $('outPane').hidden = $('mvc').hidden = !out;
  $('inPane').hidden = $('mvi').hidden = !edit;
  $('comparePane').hidden = $('mvBack').hidden = $('mvConfirm').hidden = !review;
  $('outCode').hidden = true;
  $('outCode').value = '';
  $('reveal').textContent = '顯示進度碼';
  $('moveTitle').textContent = review ? '確認搬移' : '搬移進度';
  $('moveTabs').hidden = review;
  $('moveBody').scrollTop = 0;
  fitMove();
  $(review ? 'mvBack' : out ? 'mvOut' : 'mvIn').focus({preventScroll:true});
}
function closeMove() {
  copyRun++;
  $('mvt').value = $('outCode').value = checkedCode = moveState = '';
  $('compareStats').replaceChildren();
  $('move').hidden = true;
  $('mvb').focus({preventScroll:true});
}
$('mvb').onclick = () => {
  moveStats();
  $('move').hidden = false;
  movePage('out');
};
$('mvx').onclick = closeMove;
$('mvOut').onclick = () => movePage('out');
$('mvIn').onclick = $('mvBack').onclick = () => movePage('in');
$('mvt').oninput = () => { checkedCode = ''; moveMessage(); };
function exposeCode(code) {
  $('outCode').hidden = false;
  $('outCode').value = code;
  $('reveal').textContent = '隱藏進度碼';
  $('outCode').select();
  $('outCode').scrollIntoView({block:'nearest'});
}
$('reveal').onclick = () => {
  if ($('outCode').hidden) return exposeCode(toCode());
  $('outCode').hidden = true;
  $('outCode').value = '';
  $('reveal').textContent = '顯示進度碼';
  moveMessage();
};
$('mvc').onclick = async () => {
  const code = toCode(), run = ++copyRun;
  try {
    await navigator.clipboard.writeText(code);
  } catch {
    if (run !== copyRun) return;
    moveMessage('已選取進度碼，請長按文字並選擇「複製」。');
    exposeCode(code);
    return;
  }
  if (run === copyRun) moveMessage('已複製進度碼，請妥善保存。');
};
$('mvi').onclick = () => {
  const text = $('mvt').value.trim();
  if (!text) return moveMessage('請先貼上進度碼。', true);
  const candidate = readCode(text);
  if (!candidate) return moveMessage('無法辨識，請重新複製一份完整的 WD1 進度碼。', true);
  if (JSON.stringify(candidate) === JSON.stringify(P)) return moveMessage('這份進度與此裝置相同，不必匯入。');
  checkedCode = text;
  moveStats(candidate);
  movePage('review');
};
$('mvConfirm').onclick = () => {
  if (moveState !== 'review' || !checkedCode || $('mvt').value.trim() !== checkedCode) return movePage('in');
  if (!fromCode(checkedCode)) return moveMessage('無法儲存，原進度已保留。請檢查瀏覽器的儲存空間。', true);
  closeMove();
  $('set').hidden = true;
  syncId(); setOn(P.snd); applyQuality(); setUI(); if (world.id !== P.map) travel(P.map, () => setMap(P.map)); else setMap(P.map);
  toast('進度已匯入');
};
$('move').addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    e.preventDefault();
    if (moveState === 'review') movePage('in'); else closeMove();
  }
  if (e.key !== 'Tab') return;
  const first = $('mvx'), last = $(moveState === 'review' ? 'mvConfirm' : moveState === 'out' ? 'mvc' : 'mvi');
  if (e.target === (e.shiftKey ? first : last)) {
    e.preventDefault();
    (e.shiftKey ? last : first).focus();
  }
});
$('hm').onclick = () => {
  if (DAY && world.id !== P.map) travel(P.map,home);
  else home();
}; $('play').onclick = () => { unlock(); if (stagePending()) { clearTimeout(stageWait); const i = stageIndex; return travel(i, () => { setMap(i); start(); }); } start(); };
// 每日挑戰打到半夜換題，再玩一次就換成新的題目
$('again').onclick = () => { if (DAY) startDaily(); else { unlock(); start(); } };

/* ---------- 迴圈 ---------- */
let last = performance.now();
// 先準備好：這張地圖會用到的怪、王、特效，趁首頁空檔做好模型和著色器，打到一半才不會頓
let warmQ = [], warmed = new Set;
const ready = o => { rn.setRenderTarget(usePost ? post.full : null); rn.compile(o, C, S); rn.setRenderTarget(null); };
function warmFor(id) {
  const pre = (k, f) => { if (!warmed.has(k)) warmQ.push([k, f]); }, one = q => () => { const m = q.get(); ready(m); q.put(m); };
  warmQ = []; const C0 = [COMP0, COMP1, COMP2, COMP3, COMP4, COMP5, COMP6][id];
  for (const k of new Set(['cloud', 'bad', 'cracker', ...C0.flat().map(q => q[0])])) pre(k, one(EP[k]));
  Object.entries({ bladeP, ringP, shotP, orbP, zoneP, lineP, waveP, fireP, tornP, eliteP, lanP, chP }).forEach(([k, q]) => pre(k, one(q)));
  Object.entries([{}, { spkP }, { beamP }, { pomP }, {}, { trnP, cnP }, { rkP, foP }][id]).forEach(([k, q]) => pre(k, one(q)));
  const bs = [[kingA, kingB], [queenA, queenB], [thunA, thunB], [lionA, lionB], [dragA, dragB], [cedA, cedB], [forA, forB]][id];
  pre('b' + id, () => ready(bs[0])); pre('B' + id, () => ready(bs[1])); pre('sh', () => ready(shield));
  if (P.hero !== 'feng') pre('h' + P.hero, () => { ready(hero); one(wipeP)(); one(fieldP)(); if (P.hero === 'yu') { one(wdP)(); one(umbP)(); } if (P.hero === 'yan') one(slP)(); if (P.hero === 'ou') { one(stageP)(); for (const i of [0, 1]) one(() => puMesh({ i }))(); } if (P.hero === 'mo') { one(inkP)(); one(sealP)(); } });
  { const w = worn().find(i => slot(i.k) === 'fan')?.k, e = ELEM[w]; if (w) pre('w' + P.hero + w, () => { one(wipeP)(); one(fieldP)(); if (P.hero === 'yu') one(umbOf(e))(); if (P.hero === 'mo') sealTex(e); if (e === 'm') one(moonP)(); if (e === 'y') one(arP)(); if (e === 'h') one(rkP)(); }); }
  // 特效在鏡頭外放一次，連同場景裡藏著的東西一起準備
  pre('fx', () => { fx.burst(0, 400, 1, .1, 0xffffff); fx.pillar(0, 400, 1, 1, .1, 0xffffff); fx.flash(0, 1, 400, 1, .1, 0xffffff); fx.sparks(0, 1, 400, 1, 0xffffff, 1, 1); fx.mark(0, 400, 1, 0xffffff, .1); ready(S); });
}
const warmStep = ms => world.warm(ms);
function warmFx() { if (mode === 'play' || !warmQ.length) return; const [k, f] = warmQ.shift(); warmed.add(k); f(); }
function loop(now) {
  requestAnimationFrame(loop); if (self.__stop || changingStage) return; fit();
  // 省熱：高更新率螢幕最多約 60 張；首頁和省電 30 張；暫停、選卡、結算更少
  const gap = document.hidden ? 500 : mode === 'pause' || mode === 'pick' || mode === 'camp' ? 95 : mode === 'end' && G.endT <= 0 ? 42 : mode === 'menu' || !P.fine ? 28 : 10.5; if (now - last < gap) return; const raw = (now - last) / 1000; last = now; const dt = Math.min(.05, raw);
  // 手機跑不順就自動降畫質
if (mode !== qMode) { if (/menu|pick|pause|camp/.test(mode)) riseQ(); if (mode === 'menu') { qCap = false; qRef = null; } qMode = mode; qT.length = qBad = 0; } if (mode === 'play') watchQ(raw);
  if (!warmStep(mode === 'menu' ? 8 : mode === 'play' ? 3 : 14)) warmFx();
  if (studio && !$('heros').hidden) {paintHeroes(now);return;}
  if (studio && (!$('bud').hidden || inspectDialog.open)) {paintPals(now);return;}
  adopt(); let g = dt; if (stop > 0) { stop -= dt; g = 0; } if (mode === 'end') { if (slow < 1) slow = Math.min(1, slow + dt * .5); g *= slow; }
  if (cine.t > 0 && mode === 'play') cine.t -= dt; else if (mode === 'play' || mode === 'end') step(g); draw(mode === 'pick' || mode === 'pause' || mode === 'camp' ? 0 : g);
}
setKey(P.map); home(); warmFor(world.id);
if (canPlaza() && new URLSearchParams(location.search).get('plaza') === '1') $('join').hidden = false;
fit(); draw(.016); $('play').disabled = false; $('play').textContent = '出發！'; requestAnimationFrame(loop);
if (P.snd) unlock(); setTimeout(preload, 600);
if (location.hash === '#test') self.__t = { travel, pals, dressPal, palLook, later, BLV, blv, pk, perkV, perkT, palUp, dashCd, tornCd, crit, heal, palGain, get world() { return world; }, get G() { return G; }, get E() { return E; }, get B() { return B; }, get Z() { return Z; }, get O() { return O; }, hb, S, C, make, T, get FL() { return FL; }, gs, die, harm, uTide, wet, tideAt, deepBossIndex, trainGo, railGo, lightFort, rocket, get FO() { return FO; }, get RK() { return RK; }, get TRN() { return TRN; }, setApi, plaza, emote, people, AV, get net() { return net; }, PLACE, bolt, pair, drumHit, DRUMS, ICE, toCode, fromCode, get K() { return K; }, dress, drop, loot, openGear, addItem, gearSum, get D() { return DR; }, get R() { return R; }, get FD() { return FD; }, wk, gname, el, burn, pics, heroHud, showPick, cineSkip, get WD() { return WD; }, HERO, heroUI, setHero, get mode() { return mode; }, get Q() { return Q; }, get DPR() { return DPR; }, setQ, watchQ, riseQ, warmAll() { while (world.warm(99)); while (warmQ.length && mode !== 'play') warmFx(); }, block, get W() { return W; }, P, DIFF, home, GAP, setMap, crack, get F() { return F; }, get world() { return world; }, fx, st, hurt, pow, fanHit, near, move, rest, hitProp, get BK() { return BK; }, solids, light, cine, cineGo, get tod() { return tod; }, get todT() { return todT; }, get X() { return X; }, get H() { return H; }, post(v) { usePost = v; }, inp, step, draw, start, dash, torn, choose, spawn, bossIn, LAMPS, rn, showPick, finish, lampOn, reroll, FUSE, UP, openRank, rankUI, upload, syncId, set rkTop(v) { rkTop = v; rkHell = null; rkAt = Date.now(); }, dayGo, dayUI, daily, dayKey, RULES, get DAY() { return DAY; }, set DAY(v) { DAY = v; }, swapWorld, campGo, deepWave, bossDown, hurtBoss, bossAt, get TR() { return TR; }, get PO() { return PO; }, get WH() { return WH; } };
