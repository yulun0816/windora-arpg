// 平溪村：地面、房子（暗／亮兩份）、燈塔、天空
import * as T from 'three';
import { add, ball, bake, mat, tap, make } from './chars.js';

let sd = 5; const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
export const RAD = 21; // 可以走動的半徑
export const LAMPS = [[-12.5, 2.5], [12.5, -1.5], [-.5, -14.5]];
export const START = [0, 13];
export const solids = []; // [x, z, 半徑]
const glowT = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), q = g.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(.35, 'rgba(255,255,255,.4)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); return new T.CanvasTexture(c); })();
export const glowMat = (c, o = .6) => new T.SpriteMaterial({ map: glowT, color: c, opacity: o, blending: T.AdditiveBlending, depthWrite: false, fog: false });
export const glow = (p, x, y, z, s, c, o) => { const m = new T.Sprite(glowMat(c, o)); m.position.set(x, y, z); m.scale.setScalar(s); p.add(m); return m; };
export const decal = (p, x, z, s, c, o = .5) => { const m = new T.Mesh(new T.PlaneGeometry(s, s), new T.MeshBasicMaterial({ map: glowT, color: c, transparent: true, opacity: o, blending: T.AdditiveBlending, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(x, .04, z); p.add(m); return m; };

const FLAT = c => new T.MeshBasicMaterial({ color: c }), box = (G, w, h, d, m, x, y, z) => add(new T.BoxGeometry(w, h, d), m, G, x, y, z);
const WALL = [0xffe0bc, 0xf6c4a8, 0xe8d8f4, 0xffdc98], ROOF = [0xe2483a, 0xc23a56, 0x4a8ab4, 0xe07038];
const dim = (c, k = .7) => new T.Color(c).lerp(new T.Color(0x3c3c78), k);
const house = (G, x, z, ry, s, i, lit) => {
  const H = new T.Group, C = c => mat(lit ? c : dim(c)); H.position.set(x, 0, z); H.rotation.y = ry; H.scale.setScalar(s); G.add(H);
  box(H, 2.2, 1.6, 1.9, C(WALL[i]), 0, .8, 0);
  const sh = new T.Shape; sh.moveTo(-1.65, 0); sh.quadraticCurveTo(-.6, .35, 0, 1.15); sh.quadraticCurveTo(.6, .35, 1.65, 0); const e = new T.ExtrudeGeometry(sh, { depth: 2.5, bevelEnabled: false, curveSegments: 6 }); e.translate(0, 1.5, -1.25); add(e, C(ROOF[i]), H);
  box(H, .2, .2, 2.7, C(0xf0b848), 0, 2.68, 0); const wm = lit ? FLAT(0xffdc80) : mat(0x2a2450);
  for (const q of [-.62, .62]) box(H, .48, .52, .06, wm, q, .95, .96); box(H, .5, .95, .06, C(0x9a4424), 0, .48, .96); for (const q of [-1.11, 1.11]) box(H, .06, .52, .8, wm, q, .95, 0);
  if (lit) { ball(H, FLAT(0xff6a30), -1.2, 1.25, 1.2, .2, .18, .2, 10); ball(H, FLAT(0xffc040), 1.2, 1.25, 1.2, .2, .18, .2, 10); }
};
const tower = (G, x, z, lit) => { // 燈塔：石座、紅柱、大燈籠
  const H = new T.Group; H.position.set(x, 0, z); G.add(H); const C = c => mat(lit ? c : dim(c, .6)), g = lit ? mat(0xf2ab2c, { metalness: .8 }) : C(0xc09a50);
  add(new T.CylinderGeometry(1.35, 1.55, .5, 8), C(0xc8b8b0), H, 0, .25, 0); add(new T.CylinderGeometry(1.0, 1.15, .4, 8), C(0xe0d0c4), H, 0, .7, 0);
  for (const [a, b] of [[-.7, -.7], [.7, -.7], [-.7, .7], [.7, .7]]) add(new T.CylinderGeometry(.1, .12, 2.7, 8), C(0xd23a30), H, a, 2.2, b);
  const roof = add(new T.ConeGeometry(1.75, 1.0, 4, 1), C(0xe2583a), H, 0, 4.0, 0); roof.rotation.y = Math.PI / 4; ball(H, g, 0, 4.6, 0, .22, .22, .22, 10); for (const [a, b] of [[-1.15, -1.15], [1.15, -1.15], [-1.15, 1.15], [1.15, 1.15]]) tap(H, [[a * .75, 3.68, b * .75], [a, 3.55, b], [a * 1.25, 3.85, b * 1.25]], u => .1 * (1 - u * .5), g, 1, null, 6, 5);
  ball(H, lit ? FLAT(0xffb838) : mat(0x57457a), 0, 2.15, 0, .82, .74, .82, 20); for (const y of [1.42, 2.88]) add(new T.CylinderGeometry(.36, .36, .14, 14), g, H, 0, y, 0);
};
const tree = (G, x, z, s, i, lit) => { const C = c => mat(lit ? c : dim(c, .5)); add(new T.CylinderGeometry(.12 * s, .17 * s, .8 * s, 6), C(0x8a5a44), G, x, .4 * s, z); const c = C([0x5aa468, 0x74b05a, 0xf4a4c0][i]); for (const [a, b, q] of [[0, 1.3, .75], [.4, 1.8, .5], [-.35, 1.7, .42]]) ball(G, c, x + a * s, b * s, z, q * s, q * s * .9, q * s, 9); };

export function buildWorld(S) {
  // 每個東西屬於離它最近的燈塔，那座點亮時整區換成亮的
  const plan = [], zone = (x, z) => LAMPS.map((l, i) => [Math.hypot(l[0] - x, l[1] - z), i]).sort((a, b) => a[0] - b[0])[0][1];
  for (let i = 0; i < 30; i++) { const a = i / 30 * 6.283 + .1, south = Math.sin(a) > .45, r = RAD + (south ? 4.4 : 3) + (i % 2) * 1.6, x = Math.cos(a) * r, z = Math.sin(a) * r; if (south) plan.push(['t', x, z, 1 + R() * .5, 2]); else plan.push(['h', x, z, Math.atan2(-x, -z), 1.35 + R() * .3, R() * 4 | 0]); }
  for (let i = 0; i < 24; i++) { const a = -(i / 23) * 3.3 + .08, r = RAD + 8 + R() * 3; plan.push(['h', Math.cos(a) * r, Math.sin(a) * r, Math.atan2(-Math.cos(a), -Math.sin(a)), 1.6 + R() * .4, R() * 4 | 0]); }
  for (let i = 0; i < 60; i++) { const a = R() * 6.283, r = RAD + 1.8 + R() * 12; plan.push(['t', Math.cos(a) * r, Math.sin(a) * r, .9 + R() * .8, R() * 3 | 0]); }
  for (const [x, z, k, ry, i] of [[-7, -16, 'h', .35, 0], [6.5, -16, 'h', -.35, 2], [-15.5, -5, 'h', .9, 3], [15.5, -8.5, 'h', -.9, 1], [-17, 9, 'h', 1.4, 1], [17, 6.5, 'h', -1.4, 0], [-7, -6.5, 't', 1.3, 2], [7, -7.5, 't', 1.2, 0], [-6.5, 7.5, 't', 1.2, 2], [6.5, 7, 't', 1.2, 1], [5, 16, 't', 1.1, 2]]) { plan.push(k === 'h' ? [k, x, z, ry, 1.35, i] : [k, x, z, ry, i]); solids.push([x, z, k === 'h' ? 1.95 : .5]); }
  for (const l of LAMPS) solids.push([l[0], l[1], 1.6]);
  const zones = LAMPS.map((l, zi) => {
    const mk = lit => { const G = new T.Group; tower(G, l[0], l[1], lit); for (const p of plan) if (zone(p[1], p[2]) === zi) p[0] === 'h' ? house(G, ...p.slice(1), lit) : tree(G, ...p.slice(1), lit); const m = bake(G, { rough: .85, env: .3 })(); m.children.forEach(c => c.receiveShadow = true); S.add(m); return m; };
    const dark = mk(false), lit = mk(true), fx = new T.Group; S.add(fx); decal(fx, l[0], l[1], 19, 0xff9a40, .62); glow(fx, l[0], 2.2, l[1] + .6, 7, 0xffa840, .8);
    for (const p of plan) if (p[0] === 'h' && zone(p[1], p[2]) === zi) decal(fx, p[1] * .93, p[2] * .93, 7, 0xff9a40, .45);
    lit.visible = fx.visible = false; return { x: l[0], z: l[1], dark, lit, fx, set(v) { dark.visible = !v; lit.visible = fx.visible = v; } };
  });
  // 地面
  { const N = 900, W = 72, cv = document.createElement('canvas'); cv.width = cv.height = N; const g = cv.getContext('2d'), im = g.createImageData(N, N), D = im.data, ss = (v, a, b) => { v = Math.max(0, Math.min(1, (v - a) / (b - a))); return v * v * (3 - 2 * v); }, mix = (a, b, t) => a + (b - a) * t;
    const segs = LAMPS.map(l => [0, 0, l[0], l[1]]).concat([[0, 0, START[0], START[1] + 3]]), dist = (x, z) => { let m = Math.hypot(x, z) - 3.4; x += Math.sin(z * .55) * .6; z += Math.sin(x * .5) * .6; for (const [a, b, c, d] of segs) { const X = c - a, Z = d - b, t = Math.max(0, Math.min(1, ((x - a) * X + (z - b) * Z) / (X * X + Z * Z))); m = Math.min(m, Math.hypot(x - a - X * t, z - b - Z * t)); } for (const l of LAMPS) m = Math.min(m, Math.hypot(x - l[0], z - l[1]) - 1.9); return m; };
    for (let i = 0; i < N * N; i++) { const x = (i % N / N - .5) * W, z = ((i / N | 0) / N - .5) * W, r = Math.hypot(x, z), n = .5 + .5 * Math.sin(x * .7 + Math.sin(z * .5) * 2) * Math.cos(z * .6), e = Math.sin(x * 7.3 + Math.sin(z * 5) * 2) * Math.sin(z * 8.1 + x) * 5, d = dist(x, z), t = 1 - ss(d, 1.25, 1.5), k = ss(d, 1.15, 1.3) * (1 - ss(d, 1.5, 1.75)); let c = [mix(70, 92, n) + e, mix(150, 172, n) + e, mix(132, 108, n) + e]; const p = [214 + e, 160 + e, 142 + e]; for (let q = 0; q < 3; q++) { c[q] = mix(c[q], p[q], t); c[q] *= 1 - k * .22; if (r > RAD + .6) c[q] *= .74; D[i * 4 + q] = c[q]; } D[i * 4 + 3] = 255; }
    g.putImageData(im, 0, 0); const px = v => (v / W + .5) * N;
    for (let i = 0; i < 520; i++) { const x = (R() - .5) * 46, z = (R() - .5) * 46, d = dist(x, z); if (d > 1.9) { g.strokeStyle = R() < .5 ? '#8fd08a' : '#3f8a78'; g.lineWidth = 1.4; for (const q of [-3, 0, 3]) { g.beginPath(); g.moveTo(px(x) + q * .5, px(z)); g.lineTo(px(x) + q, px(z) - 5 - R() * 3); g.stroke(); } } else if (d < .9) { g.fillStyle = R() < .5 ? '#e8bca4' : '#b98478'; g.beginPath(); g.ellipse(px(x), px(z), 2 + R() * 4, 1.6 + R() * 2.4, R() * 3, 0, 7); g.fill(); } }
    const tx = new T.CanvasTexture(cv); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 4; tx.flipY = false; const pg = new T.PlaneGeometry(W, W); pg.rotateX(-Math.PI / 2); const uv = pg.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setY(i, 1 - uv.getY(i)); const m = add(pg, new T.MeshStandardMaterial({ map: tx, roughness: 1, envMapIntensity: .25 }), S); m.receiveShadow = true;
    const far = add(new T.PlaneGeometry(220, 220).rotateX(-Math.PI / 2), mat(0x3a6a72, { roughness: 1, envMapIntensity: .2 }), S, 0, -.05, 0); far.receiveShadow = false;
    // 花、草叢、小石燈
    const G = new T.Group; for (let i = 0; i < 210; i++) { const a = R() * 6.283, r = 4.5 + Math.sqrt(R()) * (RAD - 4), x = Math.cos(a) * r, z = Math.sin(a) * r; if (dist(x, z) < 2 || solids.some(s => Math.hypot(s[0] - x, s[1] - z) < s[2] + .3)) continue; const k = R(); if (k < .5) for (let q = 0; q < 3; q++) { const b = add(new T.ConeGeometry(.07, .42 + R() * .2, 4), mat(q ? 0x86cc78 : 0x4fa08a), G, x + (q - 1) * .13, .2, z + R() * .1); b.rotation.z = (1 - q) * .3; } else if (k < .85) for (let q = 0; q < 3; q++) { const u = x + (R() - .5) * .8, v = z + (R() - .5) * .8; ball(G, mat([0xffb0cc, 0xfff0b0, 0xc8b8ff][i % 3]), u, .24, v, .13, .09, .13, 6); add(new T.CylinderGeometry(.025, .025, .24, 4), mat(0x4f9a60), G, u, .12, v); } else ball(G, mat(0xa89cc0), x, .08, z, .3, .2, .26, 7); }
    const m2 = bake(G, { rough: .9, env: .3 })(); m2.children.forEach(c => { c.castShadow = false; c.receiveShadow = true; }); S.add(m2); }
  // 廣場石板圈和邊界的小石頭
  { const G = new T.Group; for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283, o = box(G, .75, .1, .42, mat(i % 2 ? 0xe4b89c : 0xb98a90), Math.cos(a) * 3.7, .03, Math.sin(a) * 3.7); o.rotation.y = -a + Math.PI / 2; } for (let i = 0; i < 90; i++) { const a = i / 90 * 6.283, q = .28 + R() * .24; ball(G, mat(0x8a7aa8), Math.cos(a) * (RAD + .9), .1, Math.sin(a) * (RAD + .9), q, q * .7, q, 6); } const m = bake(G, { env: .25 })(); m.children.forEach(c => c.receiveShadow = true); S.add(m); }
  // 天空與升起的天燈（勝利時）
  const sky = [...Array(26)].map((_, i) => { const m = make.sky(); m.visible = false; m.position.set((R() - .5) * 30, 0, -R() * 26 + 8); m.scale.setScalar(.45 + R() * .3); m.sp = 1.3 + R() * 1.6; m.dl = R() * 4; S.add(m); return m; });
  return { zones, sky };
}
