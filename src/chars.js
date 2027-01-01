// 角色模型：全部用程式捏出來，最後烘成 1～3 個網格，手機才跑得動
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const v3 = (...a) => new T.Vector3(...a);
let sd = 11;
const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
export const mat = (c, o = {}) => new T.MeshStandardMaterial({ color: c, ...o });
const GOLD = () => mat(0xf2ab2c, { metalness: .8 });
const PAPER = (c, g = 1) => { const m = mat(c); m.userData.g = g; return m; }; // 燈籠紙：從裡面透出光
export const uW = { value: 0 };
// 會動的零件：1 眼睛 2 眼珠 3 嘴 4 眉毛 5 鬍子 6 流蘇 7 火 8 火花 9 耳朵。p 是轉動的支點
const mv = (o, k, p = [0, 0, 0]) => { o.userData.f = { k, p }; return o; };
const FACE = `{float K=fk.w;if(K>.5){vec3 q=transformed-fk.xyz;float T=uW+fB.w;
if(K<2.5){if(K>1.5){q*=1.-fA.w;q.xy+=fB.xy;}q.y*=fA.x;q.y+=fA.w*(.11-q.x*q.x*4.2);}
else if(K<3.5){q.y*=fA.y;q.x*=1.12-.12*fA.y;}
else if(K<4.5){q.y+=fA.z*(.07-sign(fk.x)*q.x*.32);}
else if(K<5.5){float a=abs(transformed.x);q.y+=(sin(T*4.6+a*2.6)*.075-(fA.y-1.)*.06)*a;q.z+=sin(T*3.1+a*2.)*.05*a;}
else if(K<6.5){float L=max(0.,-q.y);q.x+=(sin(T*3.1+fk.x*2.)*.2+fB.z)*L;q.z+=sin(T*2.3+fk.x)*.14*L;}
else if(K<7.5){float h=max(q.y,0.);q.x+=(sin(T*10.-q.y*6.+fk.x*4.)*.22+sin(T*17.+q.y*9.)*.09)*h;q.z+=cos(T*9.-q.y*5.)*.14*h;q.y*=1.+.22*sin(T*13.+fk.x*3.);}
else if(K<8.5){float c=cos(T*5.),n=sin(T*5.);q.xy=mat2(c,n,-n,c)*q.xy*(1.05+.4*sin(T*23.));}
else {float h=max(q.y+.7,0.);q.x+=(sin(T*2.7+fk.x*2.)*.09+fB.z*.6)*h;q.z-=(.08+.08*sin(T*3.3+fk.x*5.))*h*h;}
transformed=fk.xyz+q;}}`;
const animate = (s, f) => { s.uniforms.uW = uW; s.uniforms.fA = f.a; s.uniforms.fB = f.b; s.vertexShader = 'attribute vec4 fk;uniform vec4 fA,fB;uniform float uW;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n' + FACE); };
const FLAT = c => new T.MeshBasicMaterial({ color: c });
export const add = (g, m, p, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); p.add(o); return o; };
export const grp = p => { const g = new T.Group; p.add(g); return g; };
export const ball = (p, m, x, y, z, a, b = a, c = a, q = 18) => { const o = add(new T.SphereGeometry(1, q, Math.ceil(q * .7)), m, p, x, y, z); o.scale.set(a, b, c); return o; };

// 蓬蓬的雲：很多顆球融成一個表面
export const fluff = (p, balls, x, y, z, sc, k, hi, lo, q = 54) => {
  const f = d => { let s = 0; for (const [a, b, c, r] of balls) { const e = d.x * a + d.y * b + d.z * c, D = e * e - (a * a + b * b + c * c) + r * r; if (D >= 0) { const t = e + Math.sqrt(D); s += Math.exp(k * t); } } return Math.log(s || 1) / k; };
  const g = new T.SphereGeometry(1, q, Math.round(q * .7)), a = g.attributes.position, d = v3(), col = [], A = new T.Color(hi), B = new T.Color(lo), c = new T.Color;
  for (let i = 0; i < a.count; i++) { d.fromBufferAttribute(a, i).normalize(); const t = f(d); a.setXYZ(i, d.x * t, d.y * t, d.z * t); c.copy(A).lerp(B, T.MathUtils.clamp(.36 - d.y * .6 - d.z * .15, 0, .7)); col.push(c.r, c.g, c.b); }
  g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
  const o = add(g, mat(0xffffff, { vertexColors: true }), p, x, y, z); o.scale.setScalar(sc); o.f = f; return o;
};
export const puffs = (n, dist, r, core, sx = 1, sy = 1, sz = 1) => { const a = [[0, 0, 0, core]]; for (let i = 0; i < n; i++) { const y = 1 - 2 * (i + .5) / n, q = Math.sqrt(1 - y * y), t = i * 2.39996; a.push([Math.cos(t) * q * dist * sx, y * dist * sy, Math.sin(t) * q * dist * sz, r * (.88 + R() * .26)]); } return a; };

// 頭尾粗細不同的管子：瀏海、鬍子、圍巾、金色捲邊
export const tap = (p, pts, rad, m, flat = 1, col, N = 26, K = 8) => {
  const c = new T.CatmullRomCurve3(pts.map(a => v3(...a))), q = [], ix = [], cl = [], fr = c.computeFrenetFrames(N);
  for (let i = 0; i <= N; i++) {
    const u = i / N, o = c.getPointAt(u), r = rad(u), n = fr.normals[i], b = fr.binormals[i];
    for (let k = 0; k < K; k++) {
      const a = k / K * 6.2832, A = Math.cos(a) * r, B = Math.sin(a) * r * flat; q.push(o.x + n.x * A + b.x * B, o.y + n.y * A + b.y * B, o.z + n.z * A + b.z * B);
      if (col) { const z = col(u, a); cl.push(z.r, z.g, z.b); }
      if (i < N) { const x = i * K + k, y = i * K + (k + 1) % K; ix.push(x, x + K, y, y, x + K, y + K); }
    }
  }
  const g = new T.BufferGeometry; g.setAttribute('position', new T.Float32BufferAttribute(q, 3)); if (col) g.setAttribute('color', new T.Float32BufferAttribute(cl, 3)); g.setIndex(ix); g.computeVertexNormals();
  const ug = m.userData.g; m = m.clone(); if (ug) m.userData.g = ug; if (col) m.vertexColors = true; return add(g, m, p);
};
const spir = (x, y, r, turns, a0, dir, z = 0, shr = .8) => { const a = []; for (let i = 0; i <= 14; i++) { const u = i / 14, t = a0 + dir * u * turns * 6.2832, q = r * (1 - u * shr); a.push([x + Math.cos(t) * q, y + Math.sin(t) * q, z]); } return a; };
const tassel = (p, x, y, z, s, m) => { const g = new T.LatheGeometry([[0, .05], [.2, 0], [.24, -.18], [.3, -.5], [.42, -1.05], [0, -1.02]].map(a => new T.Vector2(...a)), 14), o = mv(add(g, m, p, x, y, z), 6); o.scale.setScalar(s); return o; };
const on = (g, f, ax, ay, off = 0) => { const d = v3(Math.sin(ax) * Math.cos(ay), Math.sin(ay), Math.cos(ax) * Math.cos(ay)); g.position.copy(d.clone().multiplyScalar(f(d) + off)); g.quaternion.setFromUnitVectors(v3(0, 0, 1), d); return g; };
const eye = (p, f, ax, ay, s, ir = 0x9a4e1c) => { const g = on(mv(grp(p), 1), f, ax, ay, -.02 * s), g2 = mv(grp(g), 2); ball(g, mat(0x24100a), 0, 0, 0, .17 * s, .225 * s, .07 * s); ball(g2, mat(ir), 0, -.09 * s, .045 * s, .105 * s, .085 * s, .035 * s, 12); ball(g2, FLAT(0xffffff), .055 * s, .085 * s, .066 * s, .055 * s, .066 * s, .02 * s, 10); };
const mouth = (p, f, ax, ay, s) => { const g = on(mv(grp(p), 3), f, ax, ay, -.015 * s), h = new T.Shape; h.moveTo(-.2, .06); h.quadraticCurveTo(0, 0, .2, .06); h.quadraticCurveTo(.2, -.24, 0, -.25); h.quadraticCurveTo(-.2, -.24, -.2, .06); const e = new T.ExtrudeGeometry(h, { depth: .04, bevelEnabled: false, curveSegments: 8 }); e.scale(s, s, s); add(e, mat(0x6e1f1f), g); ball(g, mat(0xff7f7c), 0, -.14 * s, .03 * s, .115 * s, .08 * s, .035 * s, 10); };
const blush = (p, f, ax, ay, s, c = 0xffa49c) => ball(on(grp(p), f, ax, ay, -.035 * s), mat(c), 0, 0, 0, .17 * s, .11 * s, .05 * s, 12);
const lerpc = (a, b, t) => new T.Color(a).lerp(new T.Color(b), T.MathUtils.clamp(t, 0, 1));
const curl = (u, a) => lerpc(0xffffff, 0x86aaf8, .3 + .5 * Math.sin(a * 2 + u * 7));
const angryEye = (p, f, ax, ay, s, c = 0xffd23a) => { const g = on(grp(p), f, ax, ay, -.01), sg = Math.sign(ax); ball(mv(grp(g), 1), FLAT(c), 0, 0, 0, .2 * s, .15 * s, .05 * s, 12); ball(mv(grp(g), 2), FLAT(0x5a1206), -sg * .03 * s, -.02 * s, .04 * s, .07 * s, .09 * s, .03 * s, 10); const b = mv(add(new T.BoxGeometry(.5 * s, .11 * s, .1 * s), mat(0x24142c), g, 0, .15 * s, .03 * s), 4); b.rotation.z = sg * .42; };

// 把一整組零件烘成少少幾個網格（一般、金屬、自發光）
export const bake = (G, o = {}) => {
  G.updateMatrixWorld(true); const by = {};
  G.traverse(m => {
    if (!m.isMesh) return; const g = m.geometry.clone(); g.deleteAttribute('uv'); const n = g.attributes.position.count;
    if (!g.index) g.setIndex([...Array(n).keys()]);
    if (!m.material.vertexColors) { const c = m.material.color, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; } g.setAttribute('color', new T.BufferAttribute(a, 3)); }
    g.applyMatrix4(m.matrixWorld);
    if (o.ao) { const P = g.attributes.position, N = g.attributes.normal, A = g.attributes.color; for (let i = 0; i < n; i++) { const y = T.MathUtils.smoothstep(P.getY(i), -.1, 1.7), k = m.material.isMeshBasicMaterial ? 1 : (.52 + .48 * y) * (.86 + .14 * N.getY(i)); A.setXYZ(i, A.getX(i) * k, A.getY(i) * k, A.getZ(i) * (k * .85 + .15)); } }
    if (!o.ao) { let q = m; while (q && !q.userData.f) q = q.parent; const a = new Float32Array(n * 4); if (q) { const c = v3(...q.userData.f.p).applyMatrix4(q.matrixWorld); for (let i = 0; i < n; i++) a.set([c.x, c.y, c.z, q.userData.f.k], i * 4); } g.setAttribute('fk', new T.BufferAttribute(a, 4)); }
    const k = m.material.isMeshBasicMaterial ? 'u' : m.material.userData.g ? 'g' : m.material.metalness > .5 ? 'm' : 'd'; (by[k] ||= []).push(g);
  });
  const out = {}; for (const k in by) out[k] = mergeGeometries(by[k]);
  const base = { rough: .62, env: .55, ...o };
  // 邊緣光：角色輪廓有一圈亮邊，從背景跳出來
  const rim = s => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'float rm = pow(1. - clamp(dot(normalize(vViewPosition), normal), 0., 1.), 2.6); outgoingLight += (diffuseColor.rgb * .6 + .4) * vec3(.55, .66, 1.) * rm * (.4 + .6 * clamp(normal.y + .3, 0., 1.)) * (.95 - .75 * min(1., dot(diffuseColor.rgb, vec3(.33))));\n#include <opaque_fragment>'); };
  const glowIn = s => { rim(s); s.fragmentShader = s.fragmentShader.replace('float rm =', 'float gi = max(0., dot(normalize(vViewPosition), normal)); outgoingLight += diffuseColor.rgb * (.12 + 1.15 * gi * gi) * vec3(1.15, .95, .8); float rm ='); };
  const wave = s => { rim(s); s.uniforms.uW = uW; s.vertexShader = 'uniform float uW;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nfloat wk = smoothstep(-.45, -1.4, position.z); transformed.y += sin(uW * 9. + position.z * 4.) * .2 * wk; transformed.x += sin(uW * 7. + position.z * 3.) * .16 * wk;'); };
  return () => {
    const H = new T.Group; H.mats = []; H.f = { a: { value: new T.Vector4(1, 1, 0, 0) }, b: { value: new T.Vector4(0, 0, 0, Math.random() * 20) } };
    for (const k in out) {
      const M = k === 'u' ? new T.MeshBasicMaterial({ color: new T.Color(1.7, 1.7, 1.7), vertexColors: true, toneMapped: false }) : k === 'm' ? new T.MeshStandardMaterial({ vertexColors: true, metalness: .75, roughness: .28, envMapIntensity: 1.4 }) : new T.MeshStandardMaterial({ vertexColors: true, roughness: base.rough, envMapIntensity: base.env, side: base.side ?? T.FrontSide });
      if (!o.ao) { const kind = k === 'u' ? null : k === 'g' ? glowIn : o.wave ? wave : rim; M.onBeforeCompile = s => { if (o.wave !== 1) animate(s, H.f); kind?.(s); }; M.customProgramCacheKey = () => 'char' + k + (o.wave || 0); } const m = new T.Mesh(out[k], M); m.castShadow = k !== 'u'; H.add(m); if (k !== 'u') H.mats.push(M);
    }
    return H;
  };
};

const feng = bare => { // bare：戴帽子時不要頭上那一大撮
  const G = new T.Group, W = 0xf4eef0, B = 0x7f98ea;
  const hb = puffs(26, .86, .36, .9, 1.14, .86, .86).filter(b => !(b[2] > .42 && Math.abs(b[0]) < .72 && b[1] < .5)); hb.push([.26, -.1, .26, .82], [-.26, -.1, .26, .82]);
  const h = fluff(G, hb, 0, 1.55, 0, 1, 30, W, B, 56);
  fluff(G, puffs(20, .56, .27, .58, 1, .95, .95), 0, .38, 0, 1, 30, W, B, 40);
  for (const s of [-1, 1]) { eye(h, h.f, s * .34, .03, 1.12); blush(h, h.f, s * .66, -.2, 1.1); ball(G, mat(0xdfe6ff), s * .27, -.36, .16, .17, .2, .22); }
  mouth(h, h.f, 0, -.17, .74);
  if (!bare) tap(G, [[.42, 2.1, .5], [.02, 2.26, .42], [-.34, 2.62, .16], [-.26, 3.0, 0], [.14, 3.2, 0], [.48, 3.06, 0], [.52, 2.8, 0], [.33, 2.72, 0]], u => .36 * Math.pow(1 - u, .62) * Math.min(1, .45 + u * 4) + .03, mat(0xffffff), 1, curl, 36, 14);
  tap(G, spir(.12, 2.02, .3, 1.15, 2.8, 1, .82, .78), u => .13 * (1 - u * .7), mat(0xffffff), 1, curl);
  const red = mat(0xe0332c), t = add(new T.TorusGeometry(.7, .15, 10, 30), red, G, 0, .8, .06); t.rotation.x = Math.PI / 2;
  const air = mat(0xc4dcff); tap(G, [[-.55, .55, -.5], [-1.15, .5, -.55], [-1.6, .78, -.35], [-1.5, 1.12, -.2], [-1.2, 1.02, -.2]], u => .11 * Math.sin(Math.PI * Math.min(1, u * .8 + .16)), air, .45); tap(G, [[.75, 1.5, -.5], [1.35, 1.75, -.5], [1.62, 2.2, -.35], [1.3, 2.42, -.25], [1.12, 2.2, -.25]], u => .1 * Math.sin(Math.PI * Math.min(1, u * .8 + .16)), air, .45);
  ball(G, GOLD(), 0, .7, .9, .17); ball(G, mat(0x3a1a08), 0, .63, 1.06, .035, .035, .035, 8);
  return G;
};
const arm = () => { const G = new T.Group; fluff(G, puffs(9, .2, .14, .22), 0, 0, 0, 1.05, 30, 0xf4eef0, 0x7f98ea, 22); return G; };
const scarf = () => { const G = new T.Group, red = mat(0xe0332c), hem = mat(0xffc040); for (const [a, b] of [[0, .2], [-.42, -.1]]) { const p = [[.3, .84, -.5], [.55, .88 + a * .3, -.9], [.75, .66 + a * .5, -1.3], [1.0, .84 + a + b * .3, -1.75]]; tap(G, p, u => .09 + .2 * u, red, .25); const e = p[3]; ball(G, hem, e[0], e[1], e[2] + .02, .3, .1, .05, 10); } return G; };
const lanBody = (G, c, rx, ry, seg = 48) => { const g = new T.SphereGeometry(1, seg, 24), q = g.attributes.position; for (let i = 0; i < q.count; i++) { const x = q.getX(i), z = q.getZ(i), k = 1 - .05 * Math.pow(Math.abs(Math.sin(Math.atan2(z, x) * 8)), 6); q.setX(i, x * k); q.setZ(i, z * k); } g.computeVertexNormals(); const o = add(g, PAPER(c), G); o.scale.set(rx, ry, rx); return o; };
const ribs = (G, rx, ry, n, r, m, a0 = 0) => { for (let i = 0; i < n; i++) { const a = a0 + i / n * 6.2832, p = []; for (let k = 0; k <= 6; k++) { const t = .32 + k / 6 * 2.5; p.push([Math.sin(a) * Math.sin(t) * rx, Math.cos(t) * ry, Math.cos(a) * Math.sin(t) * rx]); } tap(G, p, () => r, m, 1, null, 10, 4); } };
const flame = (G, x, y, z, s, a, b) => { for (const [c, k, o] of [[a, 1, 0], [b, .58, .06]]) tap(mv(grp(G), 7, [x, y, z]), [[x, y, z + o], [x + .12 * s, y + .4 * s * k, z + o], [x - .06 * s, y + .8 * s * k, z + o], [x + .1 * s, y + 1.25 * s * k, z + o]], u => .3 * s * k * Math.pow(1 - u, .8) * Math.min(1, .55 + u * 3) + .01, FLAT(c), 1, null, 12, 7); };
const ell = (a, b) => d => 1 / Math.sqrt((d.x * d.x + d.z * d.z) / (a * a) + d.y * d.y / (b * b));

const king = angry => {
  const G = new T.Group, g = GOLD(), dk = mat(0x3a1a12), red = mat(0xd8261f), f = ell(1.5, 1.32);
  lanBody(G, angry ? 0xff4a1c : 0xff5a28, 1.5, 1.32, 64);
  ball(G, mat(angry ? 0xffc090 : 0xffd4ac), 0, .2, .68, 1.1, .84, .9, 26);
  const ff = d => { for (let t = 2; t > 0; t -= .01) { const x = d.x * t, y = d.y * t - .2, z = d.z * t - .68; if (x * x / 1.21 + y * y / .7056 + z * z / .81 < 1) return Math.max(t, f(d)); } return f(d); };
  for (const s of [-1, 1]) {
    if (angry) angryEye(G, ff, s * .36, .24, 1.15); else { add(new T.TorusGeometry(.17, .042, 6, 14, Math.PI), dk, on(mv(grp(G), 1), ff, s * .34, .24, 0), 0, -.06, .01); tap(on(mv(grp(G), 4), ff, s * .34, .47, .02), [[-s * .27, -.02, .02], [0, .1, .05], [s * .3, -.03, 0]], u => .085 * Math.sin(Math.PI * (u * .8 + .12)) + .02, dk); }
    tap(mv(grp(G), 5), [[s * .02, .12, 1.6], [s * .3, -.02, 1.64], [s * .66, -.13, 1.55], [s * 1, -.03, 1.34], [s * 1.13, .17, 1.24], [s * 1, .29, 1.3], [s * .9, .19, 1.36]], u => .03 + .125 * Math.sin(Math.PI * Math.min(1, u * .75 + .2)), dk);
    tap(G, spir(s * 1.72, .36, .36, 1.35, s > 0 ? Math.PI * 1.3 : -Math.PI * .3, -s, .12, .78), u => .15 * (1 - u * .45), g);
    tap(G, spir(s * .98, 1.24, .27, 1.3, s > 0 ? Math.PI * 1.4 : -Math.PI * .4, -s, .62, .78), u => .115 * (1 - u * .4), g);
    tap(G, spir(s * .5, 1.62, .25, 1.3, s > 0 ? Math.PI * 1.45 : -Math.PI * .45, -s, .5, .78), u => .105 * (1 - u * .4), g);
    ball(G, mat(0x4aa02c), s * 1.72, -.28, .12, .17); tassel(G, s * 1.72, -.46, .12, .72, red);
    for (const [x, y, q] of [[.62, -1.5, .36], [1.05, -1.35, .42], [1.45, -1.2, .34]]) ball(G, mat(0xf4d8d0), s * x, y, .35, q, q, q, 14);
    tap(G, [[s * .95, .98, .78], [s * 1.32, .5, .72], [s * 1.4, -.1, .72], [s * 1.15, -.75, .72], [s * .6, -1.12, .72]], () => .07, g);
  }
  tap(G, [[-1.12, .98, .72], [-.6, 1.16, 1.08], [0, 1.22, 1.2], [.6, 1.16, 1.08], [1.12, .98, .72]], () => .15, g);
  ball(G, g, 0, 1.3, 1.17, .31, .31, .16); ball(G, mat(0xe0201c), 0, 1.3, 1.28, .2, .2, .13); ball(G, mat(0xe0201c), 0, 1.95, .5, .33); add(new T.CylinderGeometry(.3, .4, .3, 18), g, G, 0, 1.6, .5);
  ribs(G, 1.515, 1.335, 10, .028, g, 1.1); for (const s of [-1, 1]) { blush(G, ff, s * .56, .03, 1.5, angry ? 0xff7a50 : 0xff9a90); for (const [a, q] of [[.62, 1], [1.05, .8]]) { const e = on(grp(G), f, s * a, -.5, -.01); ball(e, FLAT(0xffb428), 0, 0, 0, .2 * q, .3 * q, .05, 12); ball(e, FLAT(0xffe890), 0, -.05, .03, .1 * q, .17 * q, .04, 10); } }
  mouth(G, ff, 0, -.1, 1.25); const r = add(new T.TorusGeometry(.72, .13, 8, 30), g, G, 0, -1.14, .12); r.rotation.x = Math.PI / 2; ball(G, g, 0, -1.42, .55, .2); tassel(G, 0, -1.6, .5, .85, red); return G;
};
const rabbit = () => {
  const G = new T.Group, cr = PAPER(0xffe5b8), f = ell(1.22, 1.08), red = mat(0xd9252a), ln = mat(0xffce90); ball(G, cr, 0, 0, 0, 1.22, 1.08, 1.22, 34);
  for (let i = 0; i < 6; i++) { const o = add(new T.TorusGeometry(1.212, .018, 4, 40), ln, G); o.scale.y = 1.08 / 1.22; o.rotation.y = i / 6 * Math.PI + .26; }
  for (const s of [-1, 1]) { const e = mv(grp(G), 9); e.position.set(s * .52, 1.45, 0); e.rotation.z = -s * .3; ball(e, cr, 0, 0, 0, .34, .78, .2); ball(e, mat(0xf58a84), 0, -.02, .13, .19, .55, .1); eye(G, f, s * .38, .1, 1.2); blush(G, f, s * .72, -.14, 1.1, 0xff9088); ball(G, cr, s * .78, -.82, .72, .25); const b = grp(G); b.position.set(s * .27, -.62, 1.12); b.rotation.set(.25, s * .25, s * .12); ball(b, red, 0, 0, 0, .27, .2, .13); }
  ball(G, red, 0, -.62, 1.2, .12); mouth(G, f, 0, -.1, 1); const fl = grp(G); fl.position.set(.62, .98, .66); fl.rotation.set(-.45, .5, 0); for (let i = 0; i < 5; i++) { const a = i * 1.2566 + .3; ball(fl, mat(0xff9cb8), Math.cos(a) * .19, Math.sin(a) * .19, 0, .165, .165, .07, 10); } ball(fl, GOLD(), 0, 0, .07, .085, .085, .085, 8);
  add(new T.CylinderGeometry(.42, .42, .16, 20), GOLD(), G, 0, -1.12, 0); tassel(G, 0, -1.3, 0, .6, red); return G;
};
const cloud = () => { // 烏雲怪
  const G = new T.Group, b = fluff(G, puffs(16, .62, .36, .7, 1.25, .75, .9), 0, 0, 0, 1, 20, 0xb49cf0, 0x2a1a5c, 40); angryEye(G, b.f, -.36, .1, 1.45); angryEye(G, b.f, .36, .1, 1.45);
  const hn = mat(0xffc84a), sw = mat(0xcdbcff), dk = mat(0x1a0f38); for (const s of [-1, 1]) { tap(G, [[s * .42, .55, .1], [s * .62, .92, .1], [s * .5, 1.22, .12]], u => .15 * (1 - u) + .015, hn, 1, null, 7, 6); tap(G, spir(s * .92, .12, .3, 1.2, s > 0 ? 2.4 : .7, -s, .42, .85), u => .085 * (1 - u * .6), sw, 1, null, 14, 5); }
  { const m = on(mv(grp(G), 3), b.f, 0, -.3, -.02); ball(m, dk, 0, 0, 0, .24, .1, .05, 12); for (const s of [-1, 1]) { const t = add(new T.ConeGeometry(.045, .12, 5), FLAT(0xffffff), m, s * .13, .01, .05); t.rotation.x = Math.PI; } }
  const h = new T.Shape;[[.12, 0], [-.22, -.5], [0, -.5], [-.12, -1], [.32, -.36], [.08, -.36], [.34, 0]].forEach((a, i) => i ? h.lineTo(...a) : h.moveTo(...a)); const e = new T.ExtrudeGeometry(h, { depth: .12, bevelEnabled: false }); for (const x of [-.6, .3]) mv(add(e, FLAT(0xffd23a), G, x, -.6, -.05), 6); return G;
};
const bad = () => { // 黑燈籠
  const G = new T.Group, f = ell(1, .92), g = GOLD(), red = mat(0xd8303a); lanBody(G, 0x4a2a8a, 1, .92, 32); ribs(G, 1.01, .93, 8, .025, mat(0x1c1036), .4); flame(G, 0, .95, 0, .62, 0x7a30ff, 0xe0a0ff);
  { const e = on(grp(G), f, .62, -.28, .02); e.rotateZ(.2); add(new T.BoxGeometry(.24, .5, .02), mat(0xffd860), e); for (const y of [-.12, 0, .12]) add(new T.BoxGeometry(.13, .035, .03), mat(0xd02a20), e, 0, y, .005); }
  for (const s of [-1, 1]) { const e = on(mv(grp(G), 4), f, s * .36, .12, 0); ball(e, mat(0x120a1c), 0, 0, 0, .3, .2, .09, 14); ball(e, FLAT(0xff5a8a), s * .06, .05, .08, .09, .045, .02, 8); const y = add(new T.CylinderGeometry(.42, .42, .16, 20), g, G, 0, s * .9, 0); }
  ball(on(grp(G), f, 0, .14, .03), mat(0x120a1c), 0, 0, 0, .14, .04, .05, 8);
  tap(on(mv(grp(G), 3), f, .08, -.32, 0), [[-.24, -.02, 0], [0, -.09, .03], [.26, .1, 0]], () => .035, FLAT(0xffffff));
  ball(G, red, .95, .2, -.35, .2); tap(G, [[.95, .2, -.35], [1.3, .3, -.6], [1.5, -.1, -.7]], u => .08 + .16 * u, red, .3); tassel(G, 0, -.98, 0, .55, mat(0x3a2a5a)); return G;
};
const cracker = () => { // 鞭炮怪
  const G = new T.Group, g = GOLD(), r = mat(0xf03a34), f = d => .6 / Math.hypot(d.x, d.z); add(new T.CylinderGeometry(.6, .6, 1.7, 24), r, G);
  for (const y of [-.72, .72]) add(new T.CylinderGeometry(.65, .65, .2, 24), g, G, 0, y, 0); angryEye(G, f, -.42, .12, .95, 0xffffff); angryEye(G, f, .42, .12, .95, 0xffffff); ball(on(mv(grp(G), 3), f, 0, -.42, 0), mat(0x4a0c10), 0, 0, 0, .2, .1, .05, 10);
  for (const s of [-1, 1]) { for (let i = 0; i < 3; i++) { const c = add(new T.CylinderGeometry(.11, .11, .34, 8), r, G, s * (.76 + i * .1), .2 - i * .26, .12); c.rotation.z = s * (.9 - i * .15); const q = add(new T.CylinderGeometry(.118, .118, .06, 8), g, G, s * (.76 + i * .1), .2 - i * .26, .12); q.rotation.z = c.rotation.z; } const t = add(new T.ConeGeometry(.05, .13, 5), FLAT(0xffffff), on(grp(G), f, s * .15, -.34, .04)); t.rotation.x = Math.PI; }
  for (const a of [2.2, 3.14, 4.1]) { const p = add(new T.BoxGeometry(.34, .34, .03), g, G, Math.sin(a) * .6, 0, Math.cos(a) * .6); p.rotation.order = 'YXZ'; p.rotation.y = a; p.rotation.z = Math.PI / 4; }
  for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283, k = add(new T.ConeGeometry(.055, i % 2 ? .3 : .42, 4), FLAT(i % 2 ? 0xff8a20 : 0xffe880), mv(grp(G), 8, [.32, 1.34, 0]), .32 + Math.sin(a) * .22, 1.34 + Math.cos(a) * .22, 0); k.rotation.z = -a; }
  for (const s of [-1, 1]) ball(G, mat(0x7a1c24), s * .3, -1.0, .1, .2, .16, .28, 10); tap(G, [[0, .85, 0], [.05, 1.15, 0], [.3, 1.3, 0]], () => .05, mat(0xe8d0a0)); ball(mv(grp(G), 8, [.32, 1.34, 0]), FLAT(0xffe060), .32, 1.34, 0, .17, .17, .17, 8); return G;
};
const fire = () => { const G = new T.Group; flame(G, 0, -.5, 0, 1.15, 0x1a9cff, 0xd8f6ff); return G; };
const skylan = () => { const G = new T.Group, g = new T.LatheGeometry([[0, .95], [.45, .93], [.72, .78], [.8, .5], [.72, .05], [.5, -.6], [.44, -.64]].map(a => new T.Vector2(...a)), 14), p = g.attributes.position, c = [], a = new T.Color(0xffd070), b = new T.Color(0xf0502a), k = new T.Color; for (let i = 0; i < p.count; i++) { k.copy(a).lerp(b, (p.getY(i) + .64) / 1.5); c.push(k.r, k.g, k.b); } g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); const m = FLAT(0xffffff); m.vertexColors = true; add(g, m, G); return G; };

// 雪花
const flake = (p, x, y, z, r, m) => { const g = grp(p); g.position.set(x, y, z); for (let i = 0; i < 3; i++) { const a = add(new T.BoxGeometry(r * .2, r * 2, r * .16), m, g); a.rotation.z = i * Math.PI / 3; } for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3, c = add(new T.BoxGeometry(r * .62, r * .15, r * .14), m, g, -Math.sin(a) * r * .66, Math.cos(a) * r * .66, 0); c.rotation.z = a; } return g; };
const gem = (p, x, y, z, w, h, m, rz = 0, ry = 0) => { const o = add(new T.OctahedronGeometry(1), m, p, x, y, z); o.scale.set(w, h, w * .8); o.rotation.set(0, ry, rz); return o; };
// 冰燈后：0 生氣、1 開心、2 夥伴（大眼睛）
const queen = md => {
  const G = new T.Group, g = GOLD(), ice = PAPER(0x2288f0), pale = PAPER(0x6cc4ff), blue = mat(0x3a78e8), deep = mat(0x2450b8), skin = mat(0xffeee8), sn = FLAT(0xe8f8ff), hair = mat(0xffffff), hc = (u, a) => lerpc(0xf0eeff, 0x9aa4f0, .28 + .32 * Math.sin(a * 2 + 1) + u * .4);
  const o = lanBody(G, 0x6cc8ff, 1.3, 1.12, 40); o.position.y = -.42; { const R = grp(G); R.position.y = -.42; ribs(R, 1.31, 1.13, 10, .022, mat(0xe8f4ff), .2); }
  ball(G, mat(0xb4b4f4), 0, .42, -.3, 1.42, 1.22, 1.12, 24); ball(G, skin, 0, .3, .42, 1.13, .93, .94, 26);
  const ff = d => { for (let t = 2.2; t > 0; t -= .01) { const x = d.x * t, y = d.y * t - .3, z = d.z * t - .42; if (x * x / 1.277 + y * y / .865 + z * z / .884 < 1) return t; } return 1; };
  for (const s of [-1, 1]) {
    if (md === 0) angryEye(G, ff, s * .36, .24, 1.3, 0x3cd0ff); else if (md === 1) add(new T.TorusGeometry(.18, .045, 6, 14, Math.PI), mat(0x2a2450), on(mv(grp(G), 1), ff, s * .36, .22, 0), 0, -.05, .01); else eye(G, ff, s * .37, .2, 1.25, 0x3a86ff);
    blush(G, ff, s * .62, .04, 1.4, 0xff9ab0);
    // 瀏海、兩側捲髮、後面的長髮
    tap(G, [[s * .04, 1.16, 1.0], [s * .5, 1.0, 1.3], [s * .95, .62, 1.12], [s * 1.2, .16, .86], [s * 1.12, -.1, .8]], u => .23 * Math.sin(Math.PI * Math.min(1, u * .72 + .24)) + .02, hair, .6, hc, 20, 8);
    tap(G, [[s * .5, 1.25, .7], [s * 1.12, .98, .72], [s * 1.42, .42, .5], [s * 1.36, -.16, .5]], u => .25 * Math.sin(Math.PI * Math.min(1, u * .7 + .25)) + .02, hair, .7, hc, 18, 8);
    { const q = mv(grp(G), 6, [s * 1.2, .5, -.2]); tap(q, [[s * 1.1, .7, -.1], [s * 1.75, .5, -.15], [s * 1.95, -.05, -.05], [s * 1.6, -.5, .1], [s * 1.95, -.95, .1], [s * 1.7, -1.3, .15]], u => .3 * (1 - u * .82), hair, .7, hc, 24, 8); tap(q, [[s * .9, .2, -.5], [s * 1.5, -.5, -.6], [s * 1.35, -1.2, -.5], [s * 1.75, -1.6, -.4]], u => .3 * (1 - u * .8), hair, .7, hc, 18, 8); tap(q, spir(s * 1.98, .72, .3, 1.2, s > 0 ? 3.4 : -.3, -s, -.1, .82), u => .13 * (1 - u * .6), hair, 1, hc, 16, 7); }
    // 耳墜、蝴蝶結、手、緞帶
    { const q = mv(grp(G), 6, [s * 1.3, .1, .75]); flake(q, s * 1.32, -.12, .82, .2, sn); tassel(q, s * 1.32, -.36, .8, .42, g); }
    { const b = grp(G); b.position.set(s * .4, -.56, 1.2); b.rotation.set(.1, s * .25, s * .2); ball(b, blue, 0, 0, 0, .38, .25, .14); ball(b, deep, s * .04, 0, .06, .2, .12, .11); }
    { const q = mv(grp(G), 6, [s * .3, -.7, 1.1]); tap(q, [[s * .2, -.7, 1.15], [s * .5, -1.05, 1.1], [s * .95, -1.35, .9], [s * 1.0, -1.75, .85]], u => .12 + .13 * u, blue, .22, null, 12, 7); flake(q, s * .93, -1.45, 1.02, .11, sn); }
    ball(G, skin, s * .86, -.5, 1.0, .2, .19, .2, 12);
  }
  tap(G, [[-1.22, 1.02, .6], [-.66, 1.3, 1.06], [0, 1.38, 1.22], [.66, 1.3, 1.06], [1.22, 1.02, .6]], () => .14, g);
  gem(G, 0, 1.85, .78, .3, .68, ice); gem(G, 0, 1.72, .98, .16, .36, pale); for (const s of [-1, 1]) { gem(G, s * .48, 1.7, .68, .23, .54, ice, -s * .22); gem(G, s * .88, 1.46, .5, .19, .44, pale, -s * .48); gem(G, s * 1.2, 1.18, .25, .15, .34, ice, -s * .75); }
  flake(G, 0, 1.17, 1.33, .23, sn); flake(G, 0, -.56, 1.4, .24, sn); mouth(G, ff, 0, -.02, md ? 1.15 : 1.05); add(new T.CylinderGeometry(.42, .36, .16, 18), g, G, 0, -1.56, 0); ball(G, g, 0, -1.7, 0, .13); tassel(G, 0, -1.76, 0, .72, blue); return G;
};
const snow = () => { // 雪球怪
  const G = new T.Group, b = fluff(G, puffs(14, .3, .62, .78), 0, 0, 0, .92, 12, 0xffffff, 0x86aef0, 30); const f = d => b.f(d) * .92; angryEye(G, f, -.34, .2, 1.25, 0xfff0a0); angryEye(G, f, .34, .2, 1.25, 0xfff0a0);
  const n = add(new T.ConeGeometry(.12, .5, 8), mat(0xff8a2a), G, 0, .02, 1.02); n.rotation.x = Math.PI / 2; { const m = on(mv(grp(G), 3), f, 0, -.3, -.01); ball(m, mat(0x24306a), 0, 0, 0, .26, .11, .05, 12); for (const s of [-1, 1]) { const t = add(new T.ConeGeometry(.05, .13, 5), FLAT(0xffffff), m, s * .13, .02, .05); t.rotation.x = Math.PI; } }
  const w = mat(0x7a4a34); for (const s of [-1, 1]) { tap(G, [[s * .8, .1, 0], [s * 1.12, .3, .1], [s * 1.36, .62, .1]], () => .045, w, 1, null, 6, 5); tap(G, [[s * 1.14, .34, .1], [s * 1.4, .36, .1]], () => .035, w, 1, null, 3, 4); } for (const [x, z] of [[-.3, -.1], [0, .1], [.3, -.05]]) gem(G, x, .92, z, .1, .3, PAPER(0x6cd0ff), -x); return G;
};
const frost = () => { // 冰燈籠
  const G = new T.Group, f = ell(1, .92), g = mat(0xdfeaff, { metalness: .8 }); lanBody(G, 0x2a8ae0, 1, .92, 32); ribs(G, 1.01, .93, 8, .028, mat(0xd8f0ff), .4);
  for (const s of [-1, 1]) { angryEye(G, f, s * .36, .14, 1.35, 0xc8f8ff); add(new T.CylinderGeometry(.42, .42, .16, 18), g, G, 0, s * .9, 0); gem(G, s * .46, 1.12, 0, .15, .42, PAPER(0x7adcff), -s * .4); gem(G, s * 1.02, -.1, 0, .13, .34, PAPER(0x7adcff), -s * 1.1); }
  gem(G, 0, 1.36, 0, .2, .56, PAPER(0x9ae8ff)); ball(on(mv(grp(G), 3), f, 0, -.28, 0), mat(0x0c1c50), 0, 0, 0, .2, .09, .05, 10); flake(on(grp(G), f, .62, -.3, .05), 0, 0, 0, .17, FLAT(0xffffff)); tassel(G, 0, -.98, 0, .55, mat(0x5a8ae8)); return G;
};
const spike = () => { const G = new T.Group, m = PAPER(0x66c8ff), n = PAPER(0xc0f0ff); const c = (x, z, r, h, tx, tz, k) => { const o = add(new T.ConeGeometry(r, h, 5), k ? n : m, G, x + tx * h * .4, h / 2 - .1, z + tz * h * .4); o.rotation.set(tz * .8, x * 9, -tx * .8); }; c(0, 0, .42, 2.5, 0, 0, 1); c(.5, .2, .27, 1.5, .4, .2); c(-.45, .25, .28, 1.65, -.35, .2); c(.05, -.45, .26, 1.4, .05, -.35); c(.1, .5, .22, 1.1, .1, .45, 1); return G; };

/* ---------- 雲上雷廟 ---------- */
const boltG = (() => { let g; return () => { if (!g) { const s = new T.Shape; [[.08, .5], [-.26, -.06], [-.03, -.06], [-.12, -.52], [.28, .1], [.05, .1], [.24, .5]].forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); g = new T.ExtrudeGeometry(s, { depth: .12, bevelEnabled: false }); g.translate(0, 0, -.06); } return g; }; })();
const zap = (p, x, y, z, s, m, rz = 0, ry = 0) => { const o = add(boltG(), m, p, x, y, z); o.scale.setScalar(s); o.rotation.set(0, ry, rz); return o; };
// 鼓：r 半徑、w 厚度，朝 +z
const taiko = (p, x, y, z, r, w, ry = 0, face = 1) => { const g = grp(p); g.position.set(x, y, z); g.rotation.y = ry; const red = mat(0xc8302c), gold = GOLD(), skin = mat(0xffeccc); const pr = [[r * .92, -w / 2], [r * 1.1, -w * .25], [r * 1.14, 0], [r * 1.1, w * .25], [r * .92, w / 2]].map(a => new T.Vector2(...a)); add(new T.LatheGeometry(pr, 22), red, g).rotation.x = Math.PI / 2; for (const s of [-1, 1]) { const d = add(new T.CylinderGeometry(r * .92, r * .92, .03, 22), skin, g, 0, 0, s * w / 2); d.rotation.x = Math.PI / 2; add(new T.TorusGeometry(r * .92, r * .09, 7, 24), gold, g, 0, 0, s * w / 2); } for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; ball(g, gold, Math.cos(a) * r * 1.13, Math.sin(a) * r * 1.13, 0, r * .1, r * .1, r * .1, 7); } if (face) zap(g, 0, 0, w / 2 + .04, r * 1.05, FLAT(0xffb428)); return g; };
// 雷公燈：0 生氣、1 開心、2 夥伴
const thunder = md => {
  const G = new T.Group, f = ell(1.35, 1.2), gold = GOLD(), pur = 0x7a40e4, wh = mat(0xffffff), wc = u => lerpc(0xffffff, 0xb4a4e8, u), red = mat(0xd83a3a);
  lanBody(G, pur, 1.35, 1.2); ribs(G, 1.36, 1.21, 10, .022, mat(0x7a4ad0), .3); ball(G, PAPER(0xffd0e4), 0, -.02, .3, 1.02, .82, 1.02, 24);
  const ff = d => { const F = f(d); for (let t = F + .3; t > F; t -= .01) { const x = d.x * t, y = d.y * t + .02, z = d.z * t - .3; if (x * x / 1.04 + y * y / .672 + z * z / 1.04 < 1) return t; } return F; };
  for (const s of [-1, 1]) {
    if (md === 0) angryEye(G, ff, s * .36, .2, 1.35, 0xff6a20); else if (md === 1) add(new T.TorusGeometry(.18, .045, 6, 14, Math.PI), mat(0x2a1440), on(mv(grp(G), 1), ff, s * .36, .18, 0), 0, -.05, .01); else eye(G, ff, s * .38, .14, 1.35);
    blush(G, ff, s * .68, -.06, 1.3, 0xff8ab0);
    if (md < 2) { // 雲朵眉、白鬍子
      const b = on(mv(grp(G), 4), ff, s * .4, md ? .56 : .5, .05); for (const [x, y, r] of [[-.2, -.02, .13], [0, .05, .16], [.2, .0, .13], [.36 * s, -.06, .09]]) ball(b, wh, x, y - (md ? 0 : x * s * -.28), 0, r, r * .8, r * .7, 10);
      { const q = mv(grp(G), 5); for (const [x, y, z, r] of [[.13, -.17, 1.38, .15], [.33, -.15, 1.36, .17], [.55, -.2, 1.27, .16], [.75, -.2, 1.13, .13], [.91, -.12, 1.0, .1], [1.0, 0, .92, .07]]) ball(q, wh, s * x, y, z, r, r * .82, r * .75, 11); }
    } else for (const [x, y, r] of [[1.05, -.5, .3], [1.32, -.34, .22], [.86, -.7, .22]]) ball(G, wh, s * x, y, .75, r, r * .85, r * .8, 12);
    // 頭冠捲邊、兩側雷鼓
    tap(G, spir(s * .95, 1.02, .27, 1.3, s > 0 ? 3.0 : .14, -s, .5, .82), u => .12 * (1 - u * .55), gold, 1, null, 16, 7);
    if (md < 2) { taiko(G, s * 1.52, -.05, .42, .46, .42, s * .72); const q = mv(grp(G), 6, [s * 1.55, -.5, .45]); tassel(q, s * 1.55, -.52, .5, .56, red); }
    else tap(G, [[s * .5, 1.12, .2], [s * .95, 1.35, .2], [s * 1.0, 1.75, .2], [s * .72, 2.0, .2]], u => .2 * (1 - u * .85) + .02, gold, 1, null, 14, 8);
  }
  mouth(G, ff, 0, md < 2 ? -.26 : -.12, md < 2 ? .95 : 1.2);
  tap(G, [[-1.0, .82, .72], [-.55, 1.02, 1.0], [0, 1.1, 1.1], [.55, 1.02, 1.0], [1.0, .82, .72]], () => .13, gold); ball(G, mat(0x6a34c0), 0, 1.12, .1, .82, .45, .8, 18); ball(G, FLAT(0xffd860), 0, 1.12, 1.2, .13, .13, .08, 10);
  zap(G, 0, md === 2 ? .84 : 1.82, md === 2 ? 1.24 : .3, md === 2 ? .5 : 1.3, FLAT(0xffd23a), -.12);
  if (md === 2) for (const [x, r] of [[0, .24], [-.24, .18], [.24, .18]]) ball(G, wh, x, 1.42, .7, r, r * .8, r * .7, 11);
  const base = add(new T.CylinderGeometry(.5, .4, .2, 18), gold, G, 0, -1.22, 0); if (md < 2) for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283, r = .34 + (i % 3) * .06; ball(G, mat(0xe4dcff), Math.sin(a) * .98, -1.22 + (i % 2) * .1, Math.cos(a) * .8, r, r * .78, r, 12); } ball(G, gold, 0, -1.4, 0, .14); tassel(G, 0, -1.48, 0, .72, md === 2 ? mat(0xa060f0) : red); return G;
};
const drumMon = () => { // 雷鼓怪
  const G = new T.Group, gold = GOLD(), f = d => Math.min(1.1, .5 / Math.max(.3, d.z)); taiko(G, 0, 0, 0, .86, .92, 0, 0); for (const s of [-1, 1]) { angryEye(G, f, s * .56, .26, 1.3, 0xffe040); ball(G, mat(0x5a2430), s * .4, -1.02, .1, .2, .16, .26, 10); const q = mv(grp(G), 9, [s * .95, .1, .2]); tap(q, [[s * .9, 0, .2], [s * 1.2, .3, .3], [s * 1.28, .78, .35]], () => .07, mat(0xb87a48), 1, null, 6, 6); ball(q, mat(0xffe0b0), s * 1.29, .88, .36, .17, .17, .17, 10); }
  { const m = on(mv(grp(G), 3), f, 0, -.5, 0); ball(m, mat(0x3a1020), 0, 0, 0, .28, .13, .05, 12); for (const s of [-1, 1]) { const t = add(new T.ConeGeometry(.055, .14, 5), FLAT(0xffffff), m, s * .14, .03, .05); t.rotation.x = Math.PI; } } zap(G, 0, 1.18, 0, .62, FLAT(0xffd23a), -.1); return G;
};
const spark = () => { // 電球
  const G = new T.Group, f = ell(.72, .72), y = PAPER(0xb050ff), g = GOLD(); ball(G, y, 0, 0, 0, .72, .72, .72, 24); for (const a of [.5, -.5]) { const t = add(new T.TorusGeometry(.8, .055, 6, 28), g, G); t.rotation.set(Math.PI / 2 + a, 0, 0); } for (const s of [-1, 1]) angryEye(G, f, s * .38, .16, 1.15, 0xfff070);
  ball(on(mv(grp(G), 3), f, 0, -.32, 0), mat(0x2a0c48), 0, 0, 0, .15, .08, .05, 10); for (let i = 0; i < 5; i++) { const a = (i - 2) * .62; zap(mv(grp(G), 6, [Math.sin(a) * .7, Math.cos(a) * .7, 0]), Math.sin(a) * 1.02, Math.cos(a) * 1.02, -.1, .48, FLAT(i % 2 ? 0xffd23a : 0xfff0a0), -a); } return G;
};
export const bigDrum = (G, x, z, ry, lit, dim) => { // 廟口大鼓架：引雷敲它會反擊
  const H = new T.Group, C = q => mat(lit ? q : dim(q, .45)); H.position.set(x, 0, z); H.rotation.y = ry; G.add(H); const wd = C(0x7a2a2a), gd = C(0xe8b040);
  for (const s of [-1, 1]) { add(new T.BoxGeometry(.2, 2.7, .2), wd, H, s * 1.05, 1.35, 0); add(new T.BoxGeometry(.34, .2, 1.3), wd, H, s * 1.05, .1, 0); tap(H, [[s * .9, 2.72, 0], [s * 1.35, 2.75, 0], [s * 1.6, 2.98, 0], [s * 1.45, 3.15, 0]], u => .14 * (1 - u * .5), gd, 1, null, 8, 6); tassel(H, s * 1.05, 2.45, .16, .3, C(0xd83a3a)); }
  add(new T.BoxGeometry(2.4, .22, .3), gd, H, 0, 2.72, 0); add(new T.BoxGeometry(2.2, .14, .16), wd, H, 0, .42, 0); const r = .82, pr = [[r * .92, -.42], [r * 1.12, 0], [r * .92, .42]].map(a => new T.Vector2(...a)); add(new T.LatheGeometry(pr, 20), C(0xc83434), H, 0, 1.55, 0).rotation.x = Math.PI / 2; for (const s of [-1, 1]) { const d = add(new T.CylinderGeometry(r * .9, r * .9, .04, 22), C(0xffe8c8), H, 0, 1.55, s * .42); d.rotation.x = Math.PI / 2; add(new T.TorusGeometry(r * .92, .07, 6, 24), gd, H, 0, 1.55, s * .42); zap(H, 0, 1.55, s * .47, .82, lit ? FLAT(0xffa820) : mat(0xd89838)); }
};

/* ---------- 燈火夜市 ---------- */
// 舞獅燈：0 生氣、1 開心、2 夥伴
const lion = md => {
  const G = new T.Group, f = ell(1.4, 1.2), gold = GOLD(), red = 0xe22a1e, wh = mat(0xfff4e2), yl = mat(0xffc22e), tq = mat(0x18b8a0), dk = mat(0x24101c);
  lanBody(G, red, 1.4, 1.2); ribs(G, 1.41, 1.21, 10, .022, mat(0xb01c1c), .3); ball(G, mat(0xf6cc94), 0, -.36, .62, .98, .6, .86, 24);
  const ff = d => { const F = f(d); for (let t = F + .5; t > F; t -= .01) { const x = d.x * t, y = d.y * t + .36, z = d.z * t - .62; if (x * x / .96 + y * y / .36 + z * z / .74 < 1) return t; } return F; };
  // 臉邊一圈蓬蓬的毛，白黃相間
  for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283, q = i % 2 ? .27 : .22; ball(G, i % 2 ? wh : yl, Math.cos(a) * 1.5, Math.sin(a) * 1.24 - .06, .02 + .1 * Math.sin(a), q, q, q * .85, 10); }
  for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283; ball(G, i % 2 ? tq : wh, Math.cos(a) * 1.3, Math.sin(a) * 1.05 - .06, -.5, .3, .3, .26, 9); }
  for (const s of [-1, 1]) {
    // 圓滾滾的大眼眶
    { const e = on(grp(G), ff, s * .4, .3, -.05); ball(e, gold, 0, 0, 0, .39, .36, .12, 18); ball(e, wh, 0, 0, .05, .33, .3, .12, 18); }
    if (md === 0) angryEye(G, d => ff(d) + .13, s * .4, .28, 1.35, 0xffe23a); else if (md === 1) add(new T.TorusGeometry(.18, .05, 6, 14, Math.PI), dk, on(mv(grp(G), 1), d => ff(d) + .12, s * .4, .28, 0), 0, -.05, .01); else eye(G, d => ff(d) + .1, s * .4, .28, 1.15, 0xb8541c);
    tap(mv(grp(G), 4), [[s * .12, .86, 1.12], [s * .42, 1.04, 1.02], [s * .82, .92, .86], [s * 1.02, .66, .8]], u => .13 * Math.sin(Math.PI * Math.min(1, u * .8 + .2)) + .02, tq, 1, null, 14, 7);
    blush(G, ff, s * .72, -.2, 1.4, 0xff8a6a); tap(G, spir(s * 1.12, .1, .27, 1.3, s > 0 ? 2.6 : .54, -s, 1.0, .82), u => .085 * (1 - u * .5), gold, 1, null, 14, 6);
    // 耳朵、彈簧絨球
    { const q = mv(grp(G), 9, [s * 1.12, .9, 0]); ball(q, mat(red), s * 1.24, 1.12, 0, .3, .4, .16, 14).rotation.z = -s * .6; ball(q, wh, s * 1.27, 1.12, .1, .17, .25, .1, 12).rotation.z = -s * .6; }
    { const q = mv(grp(G), 6, [s * .52, 1.75, .4]); tap(G, [[s * .4, 1.1, .5], [s * .5, 1.45, .45], [s * .62, 1.75, .4]], () => .035, gold, 1, null, 6, 5); ball(q, mat(s > 0 ? 0xffd23a : 0xff7ab0), s * .64, 1.88, .4, .2, .2, .2, 12); }
    // 白鬍子和兩側垂穗
    tap(mv(grp(G), 5), [[s * .1, -.62, 1.4], [s * .4, -.74, 1.34], [s * .78, -.7, 1.12], [s * 1.0, -.48, .95]], u => .14 * Math.sin(Math.PI * Math.min(1, u * .7 + .28)) + .02, wh, .8, null, 14, 7);
    { const q = mv(grp(G), 6, [s * 1.45, -.4, .2]); tassel(q, s * 1.46, -.42, .3, .6, mat(0xffc22e)); ball(q, tq, s * 1.46, -.36, .3, .13, .13, .13, 9); }
  }
  // 額頭的寶鏡、獨角、鼻子
  { const e = on(grp(G), ff, 0, .72, .02); add(new T.TorusGeometry(.2, .06, 8, 22), gold, e); ball(e, FLAT(0x8af4ff), 0, 0, 0, .18, .18, .05, 14); }
  tap(G, [[0, 1.12, .5], [0, 1.5, .62], [.02, 1.8, .52], [0, 2.0, .3]], u => .2 * (1 - u * .86) + .02, gold, 1, null, 14, 9);
  ball(on(grp(G), ff, 0, .02, .02), mat(0xff7a2a), 0, 0, 0, .2, .15, .14, 14); mouth(G, ff, 0, -.3, md ? 1.55 : 1.45);
  // 下巴的彩布和流蘇
  for (let i = 0; i < 11; i++) { const a = i / 11 * 6.283, r = .32 + (i % 3) * .04; ball(G, [wh, yl, tq, mat(0xff5a7a)][i % 4], Math.sin(a) * .95, -1.2 + (i % 2) * .1, Math.cos(a) * .78, r, r * .8, r, 11); }
  add(new T.CylinderGeometry(.46, .38, .18, 18), gold, G, 0, -1.38, 0); tassel(G, 0, -1.5, 0, .75, mat(red)); return G;
};
const marble = () => { // 彈珠怪：玻璃珠裡有彩色的旋渦
  const G = new T.Group, f = ell(.86, .86); ball(G, mat(0x1c86c4), 0, 0, 0, .86, .86, .86, 28);
  for (let i = 0; i < 3; i++) { const p = []; for (let k = 0; k <= 12; k++) { const u = k / 12, a = i * 2.094 + u * 3.6, y = 1 - 2 * u, q = Math.sqrt(Math.max(0, 1 - y * y)); p.push([Math.cos(a) * q * .8, y * .8, Math.sin(a) * q * .8]); } tap(G, p, u => .03 + .15 * Math.sin(u * Math.PI), mat([0xff7a1a, 0xff3a80, 0xffd030][i]), 1, null, 22, 5); }
  for (const s of [-1, 1]) angryEye(G, f, s * .4, .16, 1.35, 0xfff6c0); { const m = on(mv(grp(G), 3), f, 0, -.34, 0); ball(m, mat(0x0c1c40), 0, 0, 0, .22, .1, .05, 12); for (const s of [-1, 1]) { const t = add(new T.ConeGeometry(.045, .12, 5), FLAT(0xffffff), m, s * .11, .02, .05); t.rotation.x = Math.PI; } }
  ball(on(grp(G), f, -.75, .75, -.02), FLAT(0xffffff), 0, 0, 0, .16, .1, .04, 10); return G;
};
const steamer = () => { // 蒸籠怪：兩層竹籠，掀蓋噴熱氣
  const G = new T.Group, w = mat(0xe0a860), d = mat(0xa86a34), l = mat(0xf0c884), f = z => .92 / Math.hypot(z.x, z.z);
  for (const y of [-.52, .1]) { add(new T.CylinderGeometry(.9, .9, .56, 26), w, G, 0, y, 0); for (const q of [-.26, .26]) { const o = add(new T.TorusGeometry(.91, .06, 6, 28), d, G, 0, y + q, 0); o.rotation.x = Math.PI / 2; } for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283 + .22; if (Math.cos(a) > .55) continue; add(new T.BoxGeometry(.05, .5, .03), d, G, Math.sin(a) * .905, y, Math.cos(a) * .905).rotation.y = a; } }
  { const h = mv(grp(G), 6, [0, .5, 0]); const o = add(new T.SphereGeometry(.96, 24, 8, 0, 6.2832, 0, 1.5), l, h, 0, .5, 0); o.scale.y = .42; for (const q of [.35, .68]) { const t = add(new T.TorusGeometry(.96 * Math.sin(q * 1.5), .035, 5, 24), d, h, 0, .5 + .42 * .96 * Math.cos(q * 1.5), 0); t.rotation.x = Math.PI / 2; } tap(h, [[-.2, .86, 0], [0, 1.08, 0], [.2, .86, 0]], () => .06, d, 1, null, 8, 6); }
  for (const s of [-1, 1]) { angryEye(G, f, s * .42, .02, 1.35, 0xffffff); ball(G, mat(0xffffff), s * .98, .42, .1, .2, .17, .2, 10); ball(G, mat(0xfff0e0), s * .4, -.98, .12, .24, .16, .28, 10); }
  { const m = on(mv(grp(G), 3), f, 0, -.42, 0); ball(m, mat(0x5a1c14), 0, 0, 0, .26, .13, .06, 12); ball(m, mat(0xff7a6a), 0, -.05, .03, .14, .06, .04, 9); } for (const s of [-1, 1]) ball(on(grp(G), f, s * .78, -.3, .01), mat(0xff8a5a), 0, 0, 0, .14, .09, .03, 9); return G;
};
const pomBall = () => { // 彩球
  const G = new T.Group, c = [0xff3a3a, 0xffc22e, 0x18b8a0, 0xff6ab0]; for (let i = 0; i < 4; i++) { const g = new T.SphereGeometry(.8, 8, 12, i * Math.PI / 2, Math.PI / 2); add(g, PAPER(c[i]), G); } for (const y of [-1, 1]) ball(G, GOLD(), 0, y * .8, 0, .2, .14, .2, 10); for (let i = 0; i < 4; i++) { const t = add(new T.TorusGeometry(.81, .035, 5, 28, Math.PI), GOLD(), G); t.rotation.set(0, i * Math.PI / 2, Math.PI / 2); } return G;
};
/* ---------- 海港燈塔 ---------- */
// 海龍燈：0 生氣、1 開心、2 夥伴。龍頭是一顆燈籠，後面拖一條捲捲的身體
const dragon = md => {
  const G = new T.Group, f = ell(1.32, 1.16), gold = GOLD(), teal = 0x14a0a8, wh = mat(0xf2fff8), aq = mat(0x5ce0d0), co = mat(0xff7a5a), dp = mat(0x0c6a8a);
  lanBody(G, teal, 1.32, 1.16); ribs(G, 1.33, 1.17, 10, .022, mat(0x0c7484), .3);
  // 長長的嘴、鼻孔、下巴
  ball(G, mat(0x3cc8c0), 0, -.26, .82, .8, .46, .74, 22); ball(G, mat(0xffe8c0), 0, -.56, .74, .66, .3, .66, 18); for (const s of [-1, 1]) { ball(G, aq, s * .3, .02, 1.4, .2, .16, .17, 12); ball(G, dp, s * .3, .03, 1.55, .07, .06, .04, 8); }
  const ff = d => { const F = f(d); for (let t = F + .7; t > F; t -= .01) { const x = d.x * t, y = d.y * t + .26, z = d.z * t - .82; if (x * x / .64 + y * y / .21 + z * z / .55 < 1) return t; } return F; };
  for (const s of [-1, 1]) {
    { const e = on(grp(G), f, s * .46, .36, -.03); ball(e, gold, 0, 0, 0, .34, .33, .1, 18); ball(e, wh, 0, 0, .04, .28, .27, .1, 18); }
    if (md === 0) angryEye(G, d => f(d) + .09, s * .46, .34, 1.3, 0xfff07a); else if (md === 1) add(new T.TorusGeometry(.17, .05, 6, 14, Math.PI), mat(0x0a2430), on(mv(grp(G), 1), d => f(d) + .1, s * .46, .34, 0), 0, -.05, .01); else eye(G, d => f(d) + .08, s * .46, .34, 1.1, 0x1c7ab8);
    tap(mv(grp(G), 4), [[s * .14, .78, 1.02], [s * .42, .96, .94], [s * .78, .86, .78], [s * .98, .62, .66]], u => .12 * Math.sin(Math.PI * Math.min(1, u * .8 + .2)) + .02, wh, 1, null, 14, 7);
    // 珊瑚角、魚鰭耳朵、長鬍鬚
    tap(G, [[s * .46, 1.0, .1], [s * .66, 1.5, 0], [s * .62, 1.95, -.1], [s * .84, 2.3, -.12]], u => .13 * (1 - u * .62), co, 1, null, 14, 7); tap(G, [[s * .64, 1.5, 0], [s * .98, 1.74, .02], [s * 1.08, 2.02, 0]], u => .09 * (1 - u * .55), co, 1, null, 9, 6); ball(G, co, s * .84, 2.32, -.12, .075, .075, .075, 8); ball(G, co, s * 1.08, 2.04, 0, .06, .06, .06, 8);
    { const q = mv(grp(G), 9, [s * 1.15, .3, -.1]); for (let i = 0; i < 4; i++) { const a = .75 - i * .5, L = .85 - i * .1, e = ball(q, i % 2 ? aq : mat(0x2ab8c8), s * (1.24 + Math.cos(a) * L * .5), .22 + Math.sin(a) * L * .5, -.12, L * .52, .17, .07, 12); e.rotation.z = s * a; } }
    tap(mv(grp(G), 5), [[s * .4, -.12, 1.42], [s * .85, .06, 1.5], [s * 1.35, -.22, 1.36], [s * 1.75, .08, 1.2]], u => .065 * (1 - u * .75), gold, 1, null, 18, 6); blush(G, ff, s * .82, -.12, 1.25, 0xffa088);
    for (const [x, z] of [[.3, 1.28], [.5, 1.05]]) { const t = add(new T.ConeGeometry(.055, .15, 6), wh, G, s * x, -.44, z); t.rotation.x = Math.PI; }
  }
  // 額頭的夜明珠、背鰭、下巴毛
  { const e = on(grp(G), f, 0, .72, .04); add(new T.TorusGeometry(.2, .05, 8, 22), gold, e); ball(e, FLAT(0xb8fff0), 0, 0, 0, .18, .18, .12, 14); }
  for (let i = 0; i < 5; i++) { const a = .5 + i * .42; ball(G, i % 2 ? aq : co, 0, Math.sin(Math.PI / 2 + a * .55 - .2) * 1.3, -Math.sin(a * .8) * 1.2, .07, .3 - i * .02, .2, 10).rotation.x = -a * .7; }
  mouth(G, ff, 0, -.34, md ? 1.35 : 1.25); for (const [x, r] of [[-.34, .17], [0, .22], [.34, .17]]) ball(G, wh, x, -.88, .74, r, r * 1.05, r * .8, 11);
  // 捲起來的身體和尾鰭
  { const p = [[0, -.55, -.7], [.5, -1.15, -1.0], [1.35, -1.3, -.75], [1.75, -1.0, -.1], [1.5, -.75, .45], [1.9, -.35, .7]].map(a => md === 2 ? a.map((v, i) => i ? v * .92 : v * .86) : a); tap(G, p, u => .5 * (1 - u * .72), mat(teal), 1, (u, a) => lerpc(0x14a0a8, 0xf8f0c8, Math.sin(a) < -.55 ? 1 : .12 + .2 * Math.sin(u * 46)), 40, 12); const c = new T.CatmullRomCurve3(p.map(a => v3(...a))); for (let i = 0; i < 7; i++) { const q = c.getPointAt(.1 + i * .12); ball(G, co, q.x, q.y + .46 * (1 - i * .1), q.z, .05, .15, .12, 8); } const e = p[5]; for (const a of [-.7, 0, .7]) ball(G, aq, e[0] + Math.sin(a + .5) * .3, e[1] + Math.cos(a + .5) * .3, e[2], .1, .34, .05, 10).rotation.z = -a - .5; }
  add(new T.CylinderGeometry(.42, .34, .16, 18), gold, G, 0, -1.2, 0); tassel(G, 0, -1.3, 0, .6, mat(0xff7a5a)); return G;
};
const crab = () => { // 螃蟹怪：硬殼、兩支大鉗子
  const G = new T.Group, r = mat(0xe8482c), d = mat(0xb42a24), w = mat(0xffe4c4), f = ell(.95, .55); ball(G, r, 0, 0, 0, .95, .55, .74, 26); ball(G, w, 0, -.18, .06, .82, .4, .66, 20);
  for (const [x, y, z, q] of [[-.4, .44, -.1, .13], [.1, .52, -.22, .16], [.5, .38, -.05, .11]]) ball(G, mat(0xffa060), x, y, z, q, q * .5, q, 9);
  for (const s of [-1, 1]) {
    tap(G, [[s * .26, .4, .42], [s * .3, .68, .5], [s * .3, .8, .54]], () => .06, r, 1, null, 6, 6); { const e = grp(G); e.position.set(s * .3, .88, .5); ball(e, mat(0xffffff), 0, 0, 0, .17, .17, .15, 12); ball(mv(grp(e), 2), mat(0x20101a), -s * .02, -.01, .12, .075, .09, .05, 9); const b = mv(add(new T.BoxGeometry(.34, .07, .08), d, e, 0, .16, .08), 4); b.rotation.z = s * .4; }
    { const q = mv(grp(G), 9, [s * .8, 0, .3]); tap(q, [[s * .78, 0, .3], [s * 1.12, .12, .5], [s * 1.18, .3, .7]], () => .12, d, 1, null, 8, 7); ball(q, r, s * 1.2, .5, .82, .34, .32, .24, 16); for (const [a, L] of [[.35, .36], [-.42, .28]]) { const c = add(new T.ConeGeometry(.15, L * 1.5, 9), r, q, s * 1.2 + a * .42, .86, .84); c.rotation.z = a * .5; c.scale.z = .75; } ball(q, w, s * 1.2, .42, 1.0, .18, .15, .08, 9); }
    for (let i = 0; i < 3; i++) tap(G, [[s * .62, -.16, .2 - i * .28], [s * 1.05, .06, .22 - i * .36], [s * 1.26, -.46, .25 - i * .42]], u => .085 * (1 - u * .6), d, 1, null, 8, 6);
  }
  { const m = on(mv(grp(G), 3), f, 0, -.12, .06); ball(m, mat(0x4a1016), 0, 0, .05, .2, .09, .06, 12); for (const s of [-1, 1]) ball(m, mat(0xffffff), s * .1, .05, .09, .04, .06, .03, 7); } return G;
};
const puffer = () => { // 河豚怪：生氣就鼓起來，把刺射出去
  const G = new T.Group, f = ell(.8, .74), y = mat(0xffc83a), b = mat(0x3a7ac8), w = mat(0xfff6e0); ball(G, y, 0, 0, 0, .8, .74, .8, 26); ball(G, w, 0, -.2, .1, .68, .56, .68, 22); ball(G, b, 0, .26, -.2, .66, .52, .6, 20);
  for (let i = 0; i < 26; i++) { const k = 1 - 2 * (i + .5) / 26, q = Math.sqrt(1 - k * k), a = i * 2.39996, d = v3(Math.cos(a) * q, k, Math.sin(a) * q); if (d.z > .72 && Math.abs(d.y) < .55) continue; const c = add(new T.ConeGeometry(.06, .24, 6), mat(0xfff0c0), G, d.x * .86, d.y * .8, d.z * .86); c.quaternion.setFromUnitVectors(v3(0, 1, 0), d); }
  for (const s of [-1, 1]) { angryEye(G, f, s * .5, .22, 1.35, 0xffffff); const q = mv(grp(G), 9, [s * .8, 0, 0]); ball(q, mat(0xff8a4a), s * .94, -.02, 0, .24, .17, .06, 10).rotation.z = s * .5; blush(G, f, s * .72, -.12, 1.1, 0xff8a6a); }
  { const m = on(mv(grp(G), 3), f, 0, -.2, 0); add(new T.TorusGeometry(.13, .06, 8, 16), mat(0xff7a6a), m); ball(m, mat(0x5a1620), 0, 0, -.01, .11, .11, .04, 10); } for (const a of [-.6, .1]) ball(G, mat(0xff8a4a), 0, .1 - a * .4, -.95, .05, .2, .2, 9).rotation.x = a; return G;
};
/* ---------- 阿里山林鐵 ---------- */
// 神木爺：0 生氣、1 開心、2 夥伴。老神木的樹幹是臉，頭上一叢檜葉，肩膀掛著燈籠
const cedar = md => {
  const G = new T.Group, f = ell(1.24, 1.3), bk = mat(0x9a5a3a), dk = mat(0x6a3a2a), lt = mat(0xc88a5a), gn = mat(0x3f9a5a), g2 = mat(0x72c060), g3 = mat(0x237a5a), gold = GOLD();
  lanBody(G, 0xa8623c, 1.24, 1.3); for (let i = 0; i < 13; i++) { const a = i / 13 * 6.283 + .24, w = Math.sin(i * 5) * .1; if (Math.cos(a) > .62) continue; tap(G, [[Math.sin(a) * .7, 1.1, Math.cos(a) * .7], [Math.sin(a + w) * 1.24, .4, Math.cos(a + w) * 1.24], [Math.sin(a) * 1.25, -.4, Math.cos(a) * 1.25], [Math.sin(a - w) * 1.05, -1.1, Math.cos(a - w) * 1.05]], () => .1, i % 2 ? dk : lt, .8, null, 14, 6); }
  // 樹根腳
  if (md!==2) for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283 + .3, S = Math.sin(a), C = Math.cos(a); tap(G, [[S * .7, -.95, C * .7], [S * 1.15, -1.25, C * 1.1], [S * 1.6, -1.42, C * 1.5]], u => .27 * (1 - u * .75), i % 2 ? bk : dk, 1, null, 10, 7); }
  // 頭頂的檜葉
  for (const [x, y, z, q, m] of [[0, 1.62, -.1, .85, gn], [-.85, 1.35, 0, .6, g3], [.85, 1.35, 0, .6, g3], [-.45, 1.95, .1, .55, g2], [.5, 1.92, .05, .55, g2], [0, 2.4, -.05, .5, g2], [0, 1.35, .65, .42, gn], [-.6, 1.3, .55, .36, g2], [.6, 1.3, .55, .36, g2]]) { ball(G, m, x, y, z, q, q * .78, q, 14); for (let i = 0; i < 6; i++) { const a = i * 1.047 + x; const c = add(new T.ConeGeometry(q * .24, q * .7, 6), m, G, x + Math.sin(a) * q * .85, y - q * .15, z + Math.cos(a) * q * .85); c.rotation.set(Math.cos(a) * 2.1, 0, -Math.sin(a) * 2.1); } }
  for (const s of [-1, 1]) {
    { const e = on(grp(G), f, s * .4, .16, -.02); ball(e, dk, 0, 0, 0, .34, .33, .09, 16); ball(e, mat(0xfff4dc), 0, 0, .05, .27, .26, .1, 16); }
    if (md === 0) angryEye(G, d => f(d) + .1, s * .4, .14, 1.3, 0xb8ff6a); else if (md === 1) add(new T.TorusGeometry(.17, .05, 6, 14, Math.PI), dk, on(mv(grp(G), 1), d => f(d) + .11, s * .4, .14, 0), 0, -.05, .01); else eye(G, d => f(d) + .09, s * .4, .14, 1.1, 0x3a8a3a);
    tap(mv(grp(G), 4), [[s * .12, .56, 1.24], [s * .42, .76, 1.16], [s * .8, .62, .98], [s * 1.0, .4, .84]], u => .13 * Math.sin(Math.PI * Math.min(1, u * .8 + .2)) + .03, mat(0xe8f0d0), 1, null, 14, 7);
    blush(G, f, s * .72, -.16, 1.35, 0xff9a70); tap(mv(grp(G), 5), [[s * .08, -.3, 1.32], [s * .4, -.42, 1.28], [s * .74, -.62, 1.06], [s * .82, -.98, .92]], u => .15 * Math.sin(Math.PI * Math.min(1, u * .7 + .3)) + .02, mat(0xe8f0d0), .8, null, 14, 7);
    // 樹枝手臂和燈籠
    tap(mv(grp(G), 9, [s * 1.1, .1, 0]), [[s * 1.05, .1, 0], [s * 1.55, .3, .1], [s * 1.85, .72, .2], [s * 1.75, 1.05, .2]], u => .17 * (1 - u * .5), bk, 1, null, 14, 7); for (const [a, b] of [[1.98, .98], [1.62, 1.22]]) ball(G, g2, s * a, b, .2, .2, .17, .2, 9);
    { const q = mv(grp(G), 6, [s * 1.6, .3, .15]); add(new T.BoxGeometry(.03, .3, .03), gold, q, s * 1.6, .12, .15); ball(q, FLAT(0xffb040), s * 1.6, -.16, .15, .2, .22, .2, 12); for (const y of [.05, -.37]) add(new T.CylinderGeometry(.1, .1, .05, 10), gold, q, s * 1.6, y, .15); }
  }
  ball(on(grp(G), f, 0, -.04, .06), lt, 0, 0, 0, .2, .17, .2, 14); mouth(G, f, 0, -.42, md ? 1.35 : 1.25);
  // 注連繩
  { const c = add(new T.TorusGeometry(1.17, .12, 8, 34), mat(0xf4e4b8), G, 0, .78, 0); c.rotation.x = Math.PI / 2 - .06; for (let i = 0; i < 5; i++) { const a = (i - 2) * .5; add(new T.BoxGeometry(.16, .34, .03), mat(0xffffff), G, Math.sin(a) * 1.28, .56, Math.cos(a) * 1.28).rotation.set(.1, a, i % 2 ? .15 : -.15); } }
  return G;
};
const glider = () => { // 飛鼠怪：張開皮膜跳過來
  const G = new T.Group, f = ell(.72, .68), b = mat(0xa86a44), l = mat(0xffe4c4), d = mat(0x6e4030); ball(G, b, 0, 0, 0, .72, .68, .7, 24); ball(G, l, 0, -.16, .2, .56, .46, .54, 20);
  for (const s of [-1, 1]) { ball(G, b, s * .44, .62, 0, .2, .26, .12, 12); ball(G, mat(0xffb0a0), s * .44, .62, .07, .11, .16, .08, 10); eye(G, f, s * .42, .16, 1.35, 0x5a2a1a); { const w = mv(add(new T.BoxGeometry(.3, .06, .07), d, on(grp(G), f, s * .42, .5, .04)), 4); w.rotation.z = s * .4; }
    { const q = mv(grp(G), 9, [s * .6, 0, 0]); const g = new T.BufferGeometry; g.setAttribute('position', new T.Float32BufferAttribute([s * .5, .4, 0, s * 1.35, .3, .1, s * 1.15, -.5, 0, s * .45, -.45, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3, 2, 1, 0, 3, 2, 0]); g.computeVertexNormals(); add(g, mat(0xe0a070), q); ball(q, d, s * 1.35, .3, .1, .1, .1, .1, 8); ball(q, d, s * 1.15, -.5, 0, .1, .1, .1, 8); } }
  tap(mv(grp(G), 6, [0, -.1, -.6]), [[0, -.2, -.6], [0, .1, -1.1], [.05, .6, -1.25], [0, .95, -1.0]], u => .12 + .24 * Math.sin(Math.PI * Math.min(1, u * .9 + .1)), b, 1, (u, a) => lerpc(0xa86a44, 0xffe4c4, .5 + .5 * Math.sin(u * 20)), 18, 9);
  { const m = on(mv(grp(G), 3), f, 0, -.24, .02); ball(m, mat(0x5a1c1c), 0, 0, 0, .15, .09, .05, 10); for (const s of [-1, 1]) add(new T.BoxGeometry(.06, .09, .03), mat(0xffffff), m, s * .035, .04, .05); } ball(on(grp(G), f, 0, -.04, .03), d, 0, 0, 0, .08, .06, .06, 9); return G;
};
const shroom = () => { // 香菇怪：會幫旁邊的怪補血，要先打它
  const G = new T.Group, w = mat(0xfff0d8), f = ell(.56, .62); ball(G, w, 0, -.2, 0, .56, .62, .56, 22); const c = mv(grp(G), 6, [0, .2, 0]); add(new T.SphereGeometry(1, 28, 12, 0, 6.2832, 0, 1.75), mat(0xd8583a), c, 0, .2, 0).scale.set(1, .72, 1); const u = add(new T.CylinderGeometry(.97, .5, .22, 26), mat(0xffdcb0), c, 0, .06, 0);
  for (const [a, k, q] of [[0, .5, .2], [1.3, .75, .16], [2.5, .55, .19], [3.7, .8, .15], [5, .6, .18], [.6, 1.05, .11], [4.4, 1.1, .11], [0, 0, .17]]) { const x = Math.sin(a) * Math.sin(k), z = Math.cos(a) * Math.sin(k), y = Math.cos(k); const o = ball(c, FLAT(0xc8ffd8), x * .99, .2 + y * .72, z * .99, q, q, .05, 10); o.lookAt(x * 9, .2 + y * 9, z * 9); }
  for (const s of [-1, 1]) { eye(G, d => { const F = f(d); return F; }, s * .42, -.18, 1.15, 0x3a7a4a); blush(G, f, s * .8, -.45, .9, 0xff9a8a); ball(G, w, s * .3, -.84, .1, .2, .13, .24, 9); ball(G, w, s * .6, -.3, .1, .13, .13, .13, 8); } { const m = on(mv(grp(G), 3), f, 0, -.62, .0); ball(m, mat(0x8a2c2c), 0, 0, 0, .1, .07, .04, 9); } return G;
};
const pinecone = () => { const G = new T.Group; ball(G, mat(0x6a3c22), 0, 0, 0, .55, .75, .55, 14); for (let j = 0; j < 6; j++) for (let i = 0; i < 9; i++) { const a = (i + j % 2 * .5) / 9 * 6.283, y = .58 - j * .24, q = Math.sqrt(Math.max(.06, 1 - (y / .8) ** 2)) * .56; const o = ball(G, mat(j % 2 ? 0xc88a4a : 0xa86a38), Math.sin(a) * q, y, Math.cos(a) * q, .17, .1, .15, 7); o.rotation.set(.5 * Math.cos(a), 0, -.5 * Math.sin(a)); } return G; };
// 阿里山的紅色小火車：車頭加兩節車廂。車頭朝 +z，原點在車頭前緣
const train = () => {
  const G = new T.Group, rd = mat(0xd8342c), dk = mat(0x2a2230), cr = mat(0xfff0d0), gd = GOLD(), bx = (w, h, d, m, x, y, z) => add(new T.BoxGeometry(w, h, d), m, G, x, y, z), wheel = (x, z, q) => { const o = add(new T.CylinderGeometry(q, q, .14, 16), dk, G, x, q, z); o.rotation.z = Math.PI / 2; const c = add(new T.CylinderGeometry(q * .55, q * .55, .16, 12), rd, G, x, q, z); c.rotation.z = Math.PI / 2; };
  { const o = add(new T.CylinderGeometry(.72, .72, 2.3, 22), dk, G, 0, 1.3, -1.35); o.rotation.x = Math.PI / 2; for (const z of [-.25, -1.2, -2.2]) { const t = add(new T.TorusGeometry(.73, .05, 6, 24), gd, G, 0, 1.3, z); } ball(G, rd, 0, 1.3, -.2, .68, .68, .16, 20); ball(G, FLAT(0xffe890), 0, 1.72, -.02, .22, .22, .14, 14); ball(G, gd, 0, 1.72, -.08, .28, .28, .1, 14); for (const s of [-1, 1]) { ball(G, mat(0xffffff), s * .3, 1.32, -.06, .17, .2, .08, 12); ball(G, mat(0x20101a), s * .28, 1.3, .0, .08, .11, .06, 9); } tap(G, [[-.24, 1.0, -.04], [0, .9, 0], [.24, 1.0, -.04]], () => .04, mat(0x5a1414), 1, null, 8, 5); }
  add(new T.CylinderGeometry(.3, .2, .75, 14), dk, G, 0, 2.3, -.75); add(new T.TorusGeometry(.29, .06, 6, 18), gd, G, 0, 2.66, -.75).rotation.x = Math.PI / 2; ball(G, gd, 0, 2.08, -1.5, .24, .26, .24, 12); { const c = add(new T.CylinderGeometry(.1, .75, .55, 4), rd, G, 0, .38, .05); c.rotation.y = Math.PI / 4; c.scale.z = .7; }
  bx(1.7, 1.5, 1.3, rd, 0, 1.5, -3.0); bx(1.95, .14, 1.6, dk, 0, 2.34, -3.0); for (const s of [-1, 1]) bx(.05, .55, .6, FLAT(0xffd880), s * .86, 1.75, -3.0); bx(1.5, .25, 3.6, dk, 0, .55, -1.9); for (const z of [-.8, -1.7, -2.7]) for (const s of [-1, 1]) wheel(s * .68, z, .4);
  for (const z0 of [-5.4, -8.3]) { bx(1.75, 1.45, 2.6, rd, 0, 1.4, z0); bx(1.78, .3, 2.62, cr, 0, .92, z0); bx(1.9, .16, 2.75, cr, 0, 2.2, z0); for (const s of [-1, 1]) for (const q of [-.85, 0, .85]) bx(.05, .55, .6, FLAT(0xffd880), s * .88, 1.62, z0 + q); bx(.3, .15, .5, dk, 0, .6, z0 + 1.5); for (const q of [-.8, .8]) for (const s of [-1, 1]) wheel(s * .66, z0 + q, .34); }
  return G;
};
/* ---------- 鹽水蜂炮 ---------- */
// 蜂巢一樣的炮管：每一管插一支沖天炮
const tubes = (G, w, h, nx, ny, z, q, cols) => { for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const x = ((i + (j % 2 ? .5 : 0)) / (nx - .5) - .5) * w, y = (j / (ny - 1 || 1) - .5) * h; const t = add(new T.CylinderGeometry(q, q, .16, 10), mat(0x5a2418), G, x, y, z); t.rotation.x = Math.PI / 2; const c = add(new T.ConeGeometry(q * .72, .26, 8), FLAT(cols[(i + j) % cols.length]), G, x, y, z + .16); c.rotation.x = Math.PI / 2; } };
// 炮城：紅色的炮架，正面朝 +z
const fortb = () => { const G = new T.Group, rd = mat(0xd8342c), wd = mat(0x8a4a2c), gd = GOLD(), yl = mat(0xffc83a), bx = (w, h, d, m, x, y, z) => add(new T.BoxGeometry(w, h, d), m, G, x, y, z); bx(1.9, .3, 1.3, wd, 0, .15, 0); bx(1.7, 1.7, .8, rd, 0, 1.2, 0); for (const s of [-1, 1]) { bx(.16, 2.1, .95, yl, s * .9, 1.25, 0); ball(G, gd, s * .9, 2.42, 0, .15, .2, .15, 10); const w = add(new T.CylinderGeometry(.27, .27, .12, 14), wd, G, s * 1.02, .27, .4); w.rotation.z = Math.PI / 2; } bx(2.0, .18, 1.0, yl, 0, 2.1, 0); { const g = grp(G); g.position.set(0, 1.2, 0); tubes(g, 1.3, 1.25, 5, 5, .44, .125, [0xffe070, 0xff8a4a, 0xff5a7a]); } bx(1.2, .46, .1, rd, 0, 2.42, .1); bx(1.02, .3, .12, yl, 0, 2.42, .12); for (const x of [-.3, 0, .3]) bx(.17, .17, .14, rd, x, 2.42, .13); tap(G, [[-.7, 2.2, -.1], [-.9, 2.9, -.2], [-1.2, 3.1, -.2]], () => .035, wd, 1, null, 7, 4); return G; };
const rocketM = () => { const G = new T.Group; const o = add(new T.CylinderGeometry(.11, .11, .5, 9), mat(0xe8302a), G); o.rotation.x = Math.PI / 2; const c = add(new T.ConeGeometry(.15, .26, 9), FLAT(0xffd84a), G, 0, 0, .37); c.rotation.x = Math.PI / 2; ball(G, FLAT(0xffa030), 0, 0, -.34, .13, .13, .24, 8); ball(G, FLAT(0xfff0b0), 0, 0, -.3, .07, .07, .14, 7); add(new T.BoxGeometry(.03, .03, .9), mat(0xc89a5a), G, 0, -.13, -.25); return G; };
// 炮城將軍：0 生氣、1 開心、2 夥伴。燈籠臉、將軍盔，兩邊肩膀各扛一座蜂炮
const fortK = md => {
  const G = new T.Group, f = ell(1.26, 1.18), rd = mat(0xc82a34), gd = GOLD(), bl = mat(0x2a4a9a), dk = mat(0x24101c), wh = mat(0xfff4e2);
  lanBody(G, 0xe8402c, 1.26, 1.18); ribs(G, 1.27, 1.19, 10, .022, mat(0xa81c24), .3);
  // 將軍盔：寬簷、紅纓、兩支長翎
  add(new T.SphereGeometry(1.12, 28, 12, 0, 6.2832, 0, 1.25), bl, G, 0, .48, 0).scale.set(1.05, .98, 1.05); { const t = add(new T.TorusGeometry(1.14, .13, 8, 34), gd, G, 0, .82, 0); t.rotation.x = Math.PI / 2; } for (let i = 0; i < 7; i++) { const a = (i - 3) * .36; const c = add(new T.ConeGeometry(.15, i === 3 ? .72 : .46, 7), gd, G, Math.sin(a) * 1.16, 1.12 + (i === 3 ? .16 : 0), Math.cos(a) * 1.14); c.rotation.set(-.12, a, 0); } ball(G, FLAT(0xff5a3a), 0, 1.0, 1.22, .15, .15, .09, 12);
  add(new T.CylinderGeometry(.09, .13, .5, 9), gd, G, 0, 1.72, 0); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; tap(mv(grp(G), 9, [0, 1.9, 0]), [[0, 1.98, 0], [Math.sin(a) * .34, 2.06, Math.cos(a) * .34], [Math.sin(a) * .52, 1.72, Math.cos(a) * .52]], u => .11 * (1 - u * .6), rd, 1, null, 8, 6); }
  for (const s of [-1, 1]) {
    tap(mv(grp(G), 9, [s * .5, 1.3, -.2]), [[s * .5, 1.35, -.2], [s * .95, 2.3, -.3], [s * 1.7, 2.75, -.35], [s * 2.2, 2.45, -.3]], u => .075 * (1 - u * .4), mat(0xb8743a), 1, (u, a) => lerpc(0xc87a3a, 0xfff0c8, .5 + .5 * Math.sin(u * 40)), 24, 6);
    { const e = on(grp(G), f, s * .42, .1, -.03); ball(e, gd, 0, 0, 0, .33, .31, .09, 16); ball(e, wh, 0, 0, .045, .27, .25, .1, 16); }
    if (md === 0) angryEye(G, d => f(d) + .09, s * .42, .08, 1.3, 0xffe04a); else if (md === 1) add(new T.TorusGeometry(.17, .05, 6, 14, Math.PI), dk, on(mv(grp(G), 1), d => f(d) + .1, s * .42, .08, 0), 0, -.05, .01); else eye(G, d => f(d) + .08, s * .42, .08, 1.1, 0x9a3a1c);
    blush(G, f, s * .78, -.2, 1.3, 0xffa07a); tap(mv(grp(G), 5), [[s * .08, -.32, 1.24], [s * .42, -.36, 1.22], [s * .82, -.62, 1.02], [s * .98, -1.05, .9]], u => .12 * (1 - u * .75) + .015, dk, .9, null, 14, 7); tap(mv(grp(G), 4), [[s * .14, .42, 1.24], [s * .46, .6, 1.14], [s * .86, .58, .94]], u => .11 * Math.sin(Math.PI * Math.min(1, u * .8 + .2)) + .02, dk, 1, null, 12, 6);
    // 肩膀的蜂炮
    { const g = grp(G); g.position.set(s * 1.62, -.12, .1); g.rotation.y = s * .22; add(new T.BoxGeometry(.86, .95, .75), rd, g); for (const y of [-.52, .52]) add(new T.BoxGeometry(.98, .12, .86), gd, g, 0, y, 0); tubes(g, .62, .66, 4, 4, .39, .09, [0xffe070, 0xff8a4a, 0x7ae0ff]); tap(G, [[s * .95, -.5, .1], [s * 1.3, -.62, .1], [s * 1.55, -.6, .1]], () => .16, bl, 1, null, 6, 7); }
  }
  mouth(G, f, 0, -.44, md ? 1.4 : 1.3); for (const [x, r] of [[-.2, .16], [0, .22], [.2, .16]]) { const q = mv(grp(G), 5); tap(q, [[x, -.92, .92], [x * 1.2, -1.2, .95], [x * 1.1, -1.55, .8]], u => r * .7 * (1 - u * .8), dk, 1, null, 8, 6); }
  add(new T.CylinderGeometry(.44, .36, .18, 18), gd, G, 0, -1.24, 0); tassel(G, 0, -1.36, 0, .66, rd); return G;
};
const helmet = () => { // 安全帽怪：正面有盾擋風刃，衝完盾會放下來
  const G = new T.Group, f = ell(.7, .72), b = mat(0xffb03a), h = mat(0xe03a34), g = mat(0x3a4a78); ball(G, b, 0, -.1, 0, .7, .72, .66, 24); add(new T.SphereGeometry(.84, 26, 12, 0, 6.2832, 0, 1.5), h, G, 0, .24, 0); { const t = add(new T.TorusGeometry(.83, .07, 6, 28), mat(0xffffff), G, 0, .28, 0); t.rotation.x = Math.PI / 2; } add(new T.BoxGeometry(.2, .5, 1.2), mat(0xffffff), G, 0, .86, 0).scale.y = .6; 
  for (const s of [-1, 1]) { angryEye(G, f, s * .4, .06, 1.25, 0xffffff); ball(G, mat(0xd8803a), s * .3, -.82, .1, .2, .13, .26, 9); blush(G, f, s * .7, -.35, 1, 0xff7a5a); } { const m = on(mv(grp(G), 3), f, 0, -.42, 0); ball(m, mat(0x5a1c14), 0, 0, 0, .15, .08, .04, 10); }
  { const q = mv(grp(G), 9, [0, -.2, .5]); add(new T.CylinderGeometry(.5, .5, .1, 24), g, q, 0, -.62, .78).rotation.x = Math.PI / 2 - .1; const t = add(new T.TorusGeometry(.49, .06, 7, 26), GOLD(), q, 0, -.62, .82); t.rotation.x = -.1; ball(q, FLAT(0xffd04a), 0, -.62, .86, .15, .15, .1, 12); } return G;
};
const bee = () => { // 蜂炮怪：蜜蜂背著沖天炮
  const G = new T.Group, f = ell(.68, .62); ball(G, mat(0xffc82e), 0, 0, 0, .68, .62, .74, 24); for (const z of [-.12, -.42]) { const t = add(new T.TorusGeometry(Math.sqrt(Math.max(.05, 1 - (z / .76) ** 2)) * .645, .09, 7, 26), mat(0x3a1c1c), G, 0, 0, z); }
  for (const s of [-1, 1]) { angryEye(G, f, s * .42, .14, 1.35, 0xffffff); const q = mv(grp(G), 9, [s * .3, .4, -.1]); ball(q, mat(0xd8f0ff), s * .74, .62, -.15, .46, .24, .05, 12).rotation.z = s * .5; ball(q, mat(0xc0e4ff), s * .66, .34, -.25, .34, .17, .05, 11).rotation.z = s * .1; tap(mv(grp(G), 6, [s * .2, .55, .4]), [[s * .18, .52, .42], [s * .3, .86, .5], [s * .42, .98, .62]], () => .035, mat(0x3a1c1c), 1, null, 7, 5); ball(G, FLAT(0xff7a3a), s * .43, 1.0, .64, .08, .08, .08, 8); blush(G, f, s * .75, -.15, 1.1, 0xff8a5a); { const o = grp(G); o.position.set(s * .5, -.42, .05); const k = add(new T.CylinderGeometry(.13, .13, .75, 10), mat(0xe03028), o); k.rotation.x = Math.PI / 2; const c = add(new T.ConeGeometry(.16, .28, 9), FLAT(0xffe070), o, 0, 0, .5); c.rotation.x = Math.PI / 2; } }
  { const m = on(mv(grp(G), 3), f, 0, -.26, 0); ball(m, mat(0x5a1c14), 0, 0, 0, .15, .1, .05, 10); } const c = add(new T.ConeGeometry(.13, .38, 8), mat(0x3a1c1c), G, 0, -.02, -.86); c.rotation.x = -Math.PI / 2; return G;
};
// 可以打壞的東西：攤車（四種）、木箱、立燈、鞭炮桶。腳底在 y=0
const cart = i => () => {
  const G = new T.Group, bx = (w, h, d, m, x, y, z) => add(new T.BoxGeometry(w, h, d), m, G, x, y, z), wd = mat(0x9a5a34), dk = mat(0x5e3424), gold = mat(0xe8a83a), A = [[0xe8402e, 0xfff0d8], [0x1ea0a0, 0xfff0d8], [0xf0a020, 0xc83a2a], [0xd8508a, 0xfff0d8]][i];
  bx(2.1, .75, 1.1, wd, 0, .72, 0); bx(2.3, .12, 1.3, mat(0xe8b878), 0, 1.13, 0); for (const x of [-.7, 0, .7]) bx(.58, .5, .05, mat(A[0]), x, .72, .57); bx(2.12, .08, .06, gold, 0, 1.0, .58);
  for (const s of [-1, 1]) { const w = add(new T.CylinderGeometry(.3, .3, .12, 16), dk, G, s * .72, .3, .56); w.rotation.x = Math.PI / 2; const h = add(new T.CylinderGeometry(.1, .1, .15, 10), gold, G, s * .72, .3, .57); h.rotation.x = Math.PI / 2; for (const z of [-.5, .5]) bx(.09, 1.5, .09, dk, s * 1.0, 1.85, z); }
  for (let k = 0; k < 8; k++) { const o = bx(.33, .07, 1.75, mat(A[k % 2]), -1.155 + k * .33, 2.62, .12); o.rotation.x = .2; ball(G, mat(A[k % 2]), -1.155 + k * .33, 2.4, .98, .165, .15, .06, 9); }
  for (const x of [-.8, 0, .8]) { ball(G, FLAT(x ? 0xffb83a : 0xff6a2a), x, 2.06, .78, .17, .19, .17, 10); bx(.03, .2, .03, gold, x, 2.28, .78); }
  if (i === 0) for (let k = 0; k < 5; k++) { const x = -.8 + k * .4; tap(G, [[x, 1.2, .3], [x, 1.75, .3]], () => .025, mat(0xe8c890), 1, null, 3, 4); for (let j = 0; j < 3; j++) ball(G, mat(0xe0202a), x, 1.38 + j * .17, .3, .1, .1, .1, 9); } // 糖葫蘆
  if (i === 1) for (let k = 0; k < 4; k++) { const x = -.72 + k * .48, c = [0xc88a5a, 0xff9ab0, 0x8ad080, 0xf0c060][k]; add(new T.CylinderGeometry(.16, .12, .42, 12), mat(c), G, x, 1.4, .2); add(new T.CylinderGeometry(.17, .17, .05, 12), mat(0xffffff), G, x, 1.63, .2); bx(.04, .3, .04, mat(0xff4a6a), x + .04, 1.76, .2).rotation.z = -.2; } // 飲料
  if (i === 2) for (let k = 0; k < 3; k++) { const x = -.65 + k * .65; add(new T.CylinderGeometry(.27, .27, .2, 16), mat(0xe0a860), G, x, 1.29, .15); add(new T.CylinderGeometry(.27, .27, .2, 16), mat(0xc88a48), G, x, 1.5, .15); for (const [a, b] of [[-.1, 0], [.1, .05], [0, -.1]]) ball(G, mat(0xfffaf0), x + a, 1.62, .15 + b, .11, .09, .11, 9); } // 小籠包
  if (i === 3) for (let k = 0; k < 6; k++) { const x = -.8 + k * .32, y = 1.72 + (k % 2) * .16; tap(G, [[x, 1.19, -.1], [x, y, -.1]], () => .02, mat(0xffffff), 1, null, 3, 4); ball(G, mat([0xff8ac0, 0x8ad8ff, 0xffe070][k % 3]), x, y + .1, -.1, .2, .22, .18, 11); } // 棉花糖
  return G;
};
const crateB = () => { const G = new T.Group, w = mat(0xc08448), d = mat(0x7e4a2a), b = (s, x, y, z, a) => { const g = grp(G); g.position.set(x, y + s / 2, z); g.rotation.y = a; add(new T.BoxGeometry(s, s, s), w, g); for (const q of [-1, 1]) { add(new T.BoxGeometry(s * 1.06, s * .13, s * 1.06), d, g, 0, q * s * .44, 0); for (const u of [-1, 1]) add(new T.BoxGeometry(s * .13, s, s * .13), d, g, q * s * .47, 0, u * s * .47); } add(new T.BoxGeometry(s * .12, s * 1.1, .03), d, g, 0, 0, s * .51).rotation.z = .75; }; b(.8, 0, 0, 0, .25); b(.58, .08, .8, 0, .8); for (const [x, z, c] of [[-.05, .1, 0xff8a2a], [.18, -.08, 0xffb030], [.2, .14, 0xff6a2a]]) ball(G, mat(c), x, 1.46, z, .13, .12, .13, 9); return G; };
const lampB = () => { const G = new T.Group, d = mat(0x6a3a34), g = mat(0xe8a83a); add(new T.CylinderGeometry(.3, .36, .16, 10), d, G, 0, .08, 0); add(new T.CylinderGeometry(.06, .08, 2.1, 8), d, G, 0, 1.1, 0); tap(G, [[0, 2.1, 0], [.2, 2.3, 0], [.5, 2.22, 0]], () => .05, d, 1, null, 7, 5); add(new T.BoxGeometry(.03, .2, .03), g, G, .5, 2.12, 0); const o = add(new T.SphereGeometry(.36, 16, 12), FLAT(0xff7a26), G, .5, 1.72, 0); o.scale.y = .92; for (const y of [2.04, 1.4]) add(new T.CylinderGeometry(.17, .17, .08, 12), g, G, .5, y, 0); add(new T.ConeGeometry(.09, .32, 8), mat(0xe03028), G, .5, 1.2, 0); return G; };
const boomB = () => { const G = new T.Group, r = mat(0xe0281e), g = mat(0xe8a83a); add(new T.LatheGeometry([[0, 0], [.42, 0], [.52, .3], [.54, .5], [.52, .7], [.42, 1]].map(a => new T.Vector2(...a)), 20), r, G); for (const y of [.14, .86]) { const o = add(new T.TorusGeometry(.485, .055, 6, 24), g, G, 0, y, 0); o.rotation.x = Math.PI / 2; } add(new T.CylinderGeometry(.42, .42, .04, 18), mat(0x5a2a1c), G, 0, .99, 0); for (const [x, z, a] of [[-.16, .06, .2], [.14, .12, -.25], [.02, -.16, .05], [.22, -.1, -.4]]) { const c = add(new T.CylinderGeometry(.1, .1, .5, 9), r, G, x, 1.2, z); c.rotation.z = a; add(new T.CylinderGeometry(.106, .106, .07, 9), g, G, x - Math.sin(a) * .2, 1.4, z).rotation.z = a; } { const p = add(new T.BoxGeometry(.5, .5, .04), g, G, 0, .5, .53); p.rotation.z = Math.PI / 4; add(new T.BoxGeometry(.3, .3, .06), FLAT(0xffd23a), G, 0, .5, .535).rotation.z = Math.PI / 4; } ball(G, FLAT(0xffe88a), .05, 1.62, 0, .1, .1, .1, 8); tap(G, [[0, 1.3, 0], [.08, 1.5, 0], [.05, 1.62, 0]], () => .025, mat(0xe8d0a0), 1, null, 5, 4); return G; };

/* ---------- 裝備 ---------- */
// 帽子以頭頂為原點、扇子以握把為原點、護符以掛繩為原點、披風直接照小風的身體
const hats = [
  G => { const st = mat(0xe2b860), dk = mat(0xa87432); add(new T.LatheGeometry([[0, .95], [.16, .84], [.62, .42], [1.42, -.02], [1.46, -.08], [1.36, -.07], [.6, .3], [0, .5]].map(a => new T.Vector2(...a)), 30), st, G); for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283, s = Math.sin(a), c = Math.cos(a); tap(G, [[s * .14, .87, c * .14], [s * .62, .45, c * .62], [s * 1.43, 0, c * 1.43]], () => .022, dk, 1, null, 6, 4); } const r = add(new T.TorusGeometry(1.43, .05, 6, 34), dk, G, 0, -.04, 0); r.rotation.x = Math.PI / 2; const b = add(new T.TorusGeometry(.72, .07, 6, 26), mat(0xe0332c), G, 0, .39, 0); b.rotation.x = Math.PI / 2; ball(G, mat(0xe0332c), 0, .97, 0, .1, .1, .1, 9); },
  G => { const w = mat(0xe86a8a), l = mat(0xfff2ea), p = mat(0xffc0d0); add(new T.SphereGeometry(1.02, 26, 12, 0, 6.2832, 0, 1.6), w, G, 0, -.28, 0).scale.set(1.05, 1, 1); for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283; ball(G, l, Math.sin(a) * 1.06, -.26, Math.cos(a) * 1.02, .22, .2, .22, 9); } for (const s of [-1, 1]) { const e = add(new T.ConeGeometry(.34, .62, 12), w, G, s * .6, .68, .05); e.rotation.z = -s * .38; e.scale.z = .6; const q = add(new T.ConeGeometry(.2, .42, 10), p, G, s * .59, .64, .16); q.rotation.z = -s * .38; q.scale.z = .5; } for (const y of [.12, .38]) { const t = add(new T.TorusGeometry(Math.sqrt(1.02 ** 2 - (y + .28) ** 2) + .01, .05, 6, 26), l, G, 0, y, 0); t.rotation.x = Math.PI / 2; } },
  G => { const g = GOLD(), r = mat(0xc8242a); const t = add(new T.CylinderGeometry(.92, .84, .34, 26, 1, true), g, G, 0, 0, 0); t.material.side = T.DoubleSide; add(new T.SphereGeometry(.82, 20, 8, 0, 6.2832, 0, 1.6), r, G, 0, .02, 0).scale.y = .7; for (let i = 0; i < 7; i++) { const a = (i - 3) * .52, s = Math.sin(a), c = Math.cos(a), h = i === 3 ? .72 : i % 2 ? .4 : .55; const k = add(new T.ConeGeometry(.17, h, 7), g, G, s * .9, .17 + h / 2, c * .9); k.rotation.y = a; ball(G, FLAT(i % 2 ? 0xff5a28 : 0xffc040), s * .92, .2 + h, c * .92, .09, .09, .09, 8); } const q = ball(G, PAPER(0xff6a20), 0, .16, .96, .24, .2, .16, 14); add(new T.CylinderGeometry(.09, .09, .5, 8), g, G, 0, .16, .97); for (const s of [-1, 1]) { tap(G, spir(s * 1.0, .1, .28, 1.2, s > 0 ? 2.6 : .5, -s, .1, .84), u => .1 * (1 - u * .6), g, 1, null, 14, 6); tassel(G, s * 1.0, -.15, .15, .34, r); } },
  G => { const i1 = PAPER(0x2288f0), i2 = PAPER(0x8ad4ff), g = mat(0xdfeaff, { metalness: .8 }); const t = add(new T.TorusGeometry(.92, .09, 8, 30), g, G, 0, 0, 0); t.rotation.x = Math.PI / 2; for (let i = 0; i < 9; i++) { const a = (i - 4) * .5, h = [.8, .5, .62, .4, .34][Math.abs(i - 4)]; const o = gem(G, Math.sin(a) * .93, .1 + h * .75, Math.cos(a) * .9, .17, h, i % 2 ? i2 : i1, 0, a); } flake(G, 0, .12, 1.06, .2, FLAT(0xe8f8ff)); },
  G => { const g = GOLD(), w = mat(0xffffff); const t = add(new T.CylinderGeometry(.94, .88, .26, 26, 1, true), g, G); t.material.side = T.DoubleSide; add(new T.SphereGeometry(.86, 20, 8, 0, 6.2832, 0, 1.6), mat(0x7a3ed8), G, 0, .02, 0).scale.y = .8; for (const s of [-1, 1]) { tap(G, spir(s * .98, .12, .3, 1.3, s > 0 ? 3 : .14, -s, .15, .82), u => .12 * (1 - u * .55), g, 1, null, 16, 7); for (const [x, y, r] of [[.62, .02, .2], [.38, -.02, .17], [.84, .0, .15]]) ball(G, w, s * x, y, .74, r, r * .8, r * .7, 10); } zap(G, 0, .95, .1, 1.15, FLAT(0xffd23a), -.1); ball(G, FLAT(0xffe880), 0, .08, .98, .12, .12, .07, 10); },
  G => { const r = mat(0xe23028), w = mat(0xfff6ea), g = GOLD(), k = mat(0x20101a); add(new T.SphereGeometry(1.02, 26, 12, 0, 6.2832, 0, 1.6), r, G, 0, -.26, 0).scale.set(1.06, 1.02, 1); for (let i = 0; i < 20; i++) { const a = i / 20 * 6.283; ball(G, i % 2 ? w : mat(0xffc23a), Math.sin(a) * 1.08, -.27, Math.cos(a) * 1.04, .2, .19, .2, 9); } for (const s of [-1, 1]) { ball(G, w, s * .42, .3, .74, .27, .27, .2, 14); ball(G, k, s * .42, .28, .9, .14, .16, .09, 10); ball(G, FLAT(0xffffff), s * .38, .35, .98, .045, .05, .03, 7); const b = tap(G, [[s * .14, .56, .84], [s * .42, .7, .74], [s * .74, .54, .6]], u => .1, g, 1, null, 10, 6); ball(G, r, s * .92, .5, -.05, .26, .32, .14, 12).rotation.z = -s * .5; ball(G, w, s * .94, .5, .06, .14, .2, .08, 10).rotation.z = -s * .5; mv(ball(G, FLAT(0xffd84a), s * .72, .92, .25, .13, .13, .13, 10), 6); tap(G, [[s * .5, .62, .4], [s * .62, .8, .32], [s * .72, .92, .25]], () => .03, g, 1, null, 6, 5); } const h = add(new T.ConeGeometry(.17, .62, 10), g, G, 0, .98, .18); h.rotation.x = .2; ball(G, FLAT(0x60ffb0), 0, .56, .9, .11, .11, .06, 10); },
  G => { const g = GOLD(), r = mat(0xe0301c), o = PAPER(0xff7a18), y = FLAT(0xffd860); const t = add(new T.TorusGeometry(.9, .1, 8, 30), g, G); t.rotation.x = Math.PI / 2; for (let i = 0; i < 5; i++) ball(G, FLAT(i === 2 ? 0x60f0ff : 0xfff2d0), Math.sin((i - 2) * .42) * .98, .02, Math.cos((i - 2) * .42) * .96, .09, .09, .06, 9); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const f = grp(G); f.position.set(s * .72, .08, .35 - i * .12); f.rotation.z = -s * (.35 + i * .3); const L = 1.15 - i * .14; ball(f, i % 2 ? o : r, 0, L * .5, 0, .15, L * .5, .06, 12); ball(f, y, 0, L * .84, .04, .07, L * .15, .03, 8); } tap(G, [[0, .05, .85], [0, .4, .98], [0, .72, .82], [0, .98, .92]], u => .17 * (1 - u * .35), o, 1, null, 14, 8); ball(G, o, 0, 1.0, .94, .17, .16, .19, 12); const b = add(new T.ConeGeometry(.06, .2, 7), g, G, 0, .98, 1.17); b.rotation.x = 1.6; for (const s of [-1, 1]) ball(G, mat(0x20101a), s * .11, 1.04, 1.06, .03, .035, .03, 6); for (let i = 0; i < 5; i++) { const a = (i - 2) * .36, f = grp(G), L = 1.5 - Math.abs(i - 2) * .17; f.position.set(a * .5, .05, -.72); f.rotation.z = -a; ball(f, i % 2 ? o : r, 0, L * .5, 0, .17, L * .5, .06, 12); ball(f, y, 0, L * .82, .05, .09, L * .13, .03, 9); ball(f, FLAT(0x60f0ff), 0, L * .84, .08, .045, L * .06, .02, 7); } for (let i = 0; i < 3; i++) { const a = (i - 1) * .5; ball(G, y, Math.sin(a) * .16, 1.27, .86 - Math.abs(i - 1) * .04, .045, .15, .045, 7).rotation.z = -a; } },
  G => { const g = GOLD(), r = mat(0xe22a1e), w = mat(0xfff4e2), y = mat(0xffc22e), q = mat(0x18b8a0), k = mat(0x24101c); add(new T.SphereGeometry(1.0, 26, 12, 0, 6.2832, 0, 1.6), r, G, 0, -.22, 0).scale.set(1.05, 1, 1); for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283; ball(G, [w, y, q][i % 3], Math.sin(a) * 1.08, -.24, Math.cos(a) * 1.03, .22, .2, .22, 9); } for (let i = 0; i < 5; i++) { const a = (i - 2) * .5, h = [.5, .72, 1.0, .72, .5][i]; const c = add(new T.ConeGeometry(.17, h, 7), g, G, Math.sin(a) * .82, .2 + h / 2, Math.cos(a) * .72); c.rotation.set(-.1, a, -a * .25); ball(G, FLAT([0xff70b0, 0xffd23a, 0x8af4ff, 0xffd23a, 0xff70b0][i]), Math.sin(a) * .9, .28 + h, Math.cos(a) * .7, .1, .1, .1, 8); } const b = add(new T.TorusGeometry(.95, .08, 7, 30), g, G, 0, .16, 0); b.rotation.x = Math.PI / 2; for (const s of [-1, 1]) { ball(G, g, s * .36, .34, .9, .24, .22, .1, 14); ball(G, w, s * .36, .34, .94, .19, .17, .1, 14); ball(G, k, s * .34, .32, 1.02, .09, .11, .05, 9); tap(G, [[s * .1, .56, .98], [s * .38, .68, .9], [s * .72, .5, .76]], u => .09 * Math.sin(Math.PI * Math.min(1, u * .8 + .2)) + .02, q, 1, null, 10, 6); const e = ball(G, r, s * 1.02, .48, -.05, .25, .36, .14, 12); e.rotation.z = -s * .6; ball(G, w, s * 1.04, .48, .06, .14, .22, .08, 10).rotation.z = -s * .6; tassel(mv(grp(G), 6, [s * 1.08, -.3, .2]), s * 1.08, -.34, .2, .38, y); } },
  G => { const g = GOLD(), t = mat(0x14a0a8), a = mat(0x5ce0d0), c = mat(0xff7a5a); add(new T.SphereGeometry(1.0, 26, 12, 0, 6.2832, 0, 1.6), t, G, 0, -.22, 0).scale.set(1.05, 1, 1); const b = add(new T.TorusGeometry(1.03, .1, 8, 30), g, G, 0, -.16, 0); b.rotation.x = Math.PI / 2; for (const s of [-1, 1]) { tap(G, [[s * .42, .62, .1], [s * .62, 1.05, 0], [s * .58, 1.42, -.08], [s * .8, 1.74, -.1]], u => .13 * (1 - u * .6), c, 1, null, 12, 7); tap(G, [[s * .6, 1.05, 0], [s * .94, 1.26, 0], [s * 1.04, 1.5, 0]], u => .085 * (1 - u * .5), c, 1, null, 8, 6); for (let i = 0; i < 3; i++) { const q = .6 - i * .5, L = .62 - i * .08, e = ball(G, i % 2 ? a : mat(0x2ab8c8), s * (1.06 + Math.cos(q) * L * .5), .1 + Math.sin(q) * L * .5, -.05, L * .52, .14, .06, 11); e.rotation.z = s * q; } ball(G, mat(0xffffff), s * .36, .24, .86, .17, .17, .1, 12); ball(G, mat(0x20101a), s * .34, .22, .95, .08, .1, .05, 8); tap(G, [[s * .12, .44, .92], [s * .36, .54, .86], [s * .64, .42, .76]], u => .08 * Math.sin(Math.PI * Math.min(1, u * .8 + .2)) + .02, mat(0xf2fff8), 1, null, 10, 6); } ball(G, FLAT(0xb8fff0), 0, .56, .8, .15, .15, .1, 12); for (let i = 0; i < 4; i++) ball(G, i % 2 ? a : c, 0, .86 - i * .12, -.05 - i * .3, .06, .24, .16, 9); },
  G => { const b = mat(0xa8623c), d = mat(0x6a3a2a), g = [mat(0x3f9a5a), mat(0x72c060), mat(0x237a5a)]; add(new T.SphereGeometry(.98, 26, 12, 0, 6.2832, 0, 1.6), b, G, 0, -.24, 0).scale.set(1.05, .9, 1); for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; tap(G, [[Math.sin(a) * .35, .58, Math.cos(a) * .35], [Math.sin(a) * .85, .28, Math.cos(a) * .82], [Math.sin(a) * 1.04, -.24, Math.cos(a) * 1.0]], () => .055, d, 1, null, 8, 5); } const c = add(new T.TorusGeometry(1.05, .13, 8, 30), mat(0xf4e4b8), G, 0, -.16, 0); c.rotation.x = Math.PI / 2; for (let i = 0; i < 4; i++) { const a = (i - 1.5) * .5; add(new T.BoxGeometry(.15, .32, .03), mat(0xffffff), G, Math.sin(a) * 1.14, -.38, Math.cos(a) * 1.1).rotation.y = a; } for (const [x, y, z, q, k] of [[0, .85, -.05, .5, 0], [-.48, .68, 0, .36, 2], [.48, .68, 0, .36, 2], [-.24, 1.15, .05, .33, 1], [.26, 1.13, .05, .33, 1], [0, 1.45, 0, .28, 1], [0, .72, .42, .27, 1]]) { ball(G, g[k], x, y, z, q, q * .8, q, 12); for (let i = 0; i < 5; i++) { const a = i * 1.257 + x * 3, o = add(new T.ConeGeometry(q * .26, q * .7, 6), g[k], G, x + Math.sin(a) * q * .85, y - q * .1, z + Math.cos(a) * q * .85); o.rotation.set(Math.cos(a) * 2, 0, -Math.sin(a) * 2); } } ball(G, FLAT(0xffb040), .62, .28, .74, .14, .15, .14, 10); },
  G => { const b = mat(0x2a4a9a), g = GOLD(), rd = mat(0xd8342c); add(new T.SphereGeometry(1.02, 26, 12, 0, 6.2832, 0, 1.6), b, G, 0, -.24, 0).scale.set(1.05, .95, 1.02); const t = add(new T.TorusGeometry(1.06, .11, 8, 32), g, G, 0, -.18, 0); t.rotation.x = Math.PI / 2; for (let i = 0; i < 7; i++) { const a = (i - 3) * .38, h = i === 3 ? .7 : .44, c = add(new T.ConeGeometry(.14, h, 7), g, G, Math.sin(a) * 1.04, -.02 + h / 2, Math.cos(a) * 1.02); c.rotation.set(-.12, a, 0); } ball(G, FLAT(0xff6a3a), 0, .04, 1.12, .13, .13, .08, 10); add(new T.CylinderGeometry(.08, .12, .42, 9), g, G, 0, .85, 0); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; tap(G, [[0, 1.05, 0], [Math.sin(a) * .3, 1.14, Math.cos(a) * .3], [Math.sin(a) * .48, .84, Math.cos(a) * .48]], u => .1 * (1 - u * .6), rd, 1, null, 7, 6); } for (const s of [-1, 1]) tap(G, [[s * .5, .5, -.2], [s * .85, 1.25, -.3], [s * 1.4, 1.6, -.35], [s * 1.8, 1.4, -.3]], u => .065 * (1 - u * .4), mat(0xc87a3a), 1, (u, a) => lerpc(0xc87a3a, 0xfff0c8, .5 + .5 * Math.sin(u * 36)), 20, 6); }
];
const fanLeaf = (G, n, R, r0, m, m2, sp = 2.5) => { for (let i = 0; i < n; i++) { const a = (i / (n - 1) - .5) * sp, b = ((i + 1) / (n - 1) - .5) * sp, z = i % 2 ? .05 : -.05; if (i < n - 1) { const p = [[a, r0, z], [a, R, z], [b, r0, -z], [b, R, -z]].map(([q, d, y]) => [Math.sin(q) * d, Math.cos(q) * d, y]).flat(), g = new T.BufferGeometry; g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex([0, 1, 2, 1, 3, 2]); g.computeVertexNormals(); add(g, m, G); } tap(G, [[0, -.1, 0], [Math.sin(a) * R * .55, Math.cos(a) * R * .55, z * .6], [Math.sin(a) * R, Math.cos(a) * R, z]], () => .028, m2, 1, null, 4, 5); } };
const grip = (G, c, y0 = -.42, y1 = .12, r = .075) => { tap(G, [[0, y0, 0], [0, y1, 0]], () => r, mat(c), 1, null, 3, 9); for (let k = 0; k < 4; k++) { const t = add(new T.TorusGeometry(r * 1.08, .018, 5, 12), GOLD(), G, 0, y0 + .06 + (y1 - y0 - .1) * k / 3, 0); t.rotation.x = Math.PI / 2; } };
const pole = (G, c, y0, y1, r = .06) => tap(G, [[0, y0, 0], [0, (y0 + y1) / 2, 0], [0, y1, 0]], () => r, mat(c), 1, null, 6, 8);
const plate = (G, pts, m, d = .07, z = 0) => { const s = new T.Shape; pts.forEach((p, i) => i ? s.lineTo(...p) : s.moveTo(...p)); return add(new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: .025, bevelThickness: .03, bevelSegments: 2, curveSegments: 10 }), m, G, 0, 0, z - d / 2); };
const fans = [
  G => { const w = mat(0xb87a40); fanLeaf(G, 9, 1.15, .42, mat(0xf4ecd0), w); for (let i = 0; i < 4; i++) { const a = -.7 + i * .42; ball(G, mat(0x4a9a4a), Math.sin(a) * .85, Math.cos(a) * .85, .08, .06, .19, .025, 7).rotation.z = -a + .5; } ball(G, mat(0xe0332c), 0, -.1, 0, .09, .09, .09, 8); tassel(mv(grp(G), 6, [0, -.1, 0]), 0, -.16, 0, .3, mat(0xe0332c)); },
  // 夜行劍
  G => { const g = GOLD(), st = mat(0xb9c8ec, { metalness: .8 }); grip(G, 0x2a2458); plate(G, [[-.13, .2], [-.15, 1.35], [0, 1.72], [.15, 1.35], [.13, .2]], st, .05); plate(G, [[-.035, .25], [-.035, 1.3], [0, 1.45], [.035, 1.3], [.035, .25]], FLAT(0x8a7cff), .12); plate(G, [[-.42, .2], [-.3, .08], [.3, .08], [.42, .2], [.28, .24], [-.28, .24]], g, .12); gem(G, 0, .16, .12, .09, .11, PAPER(0xb060ff)); ball(G, g, 0, -.5, 0, .11, .11, .11, 10); tassel(mv(grp(G), 6, [0, -.56, 0]), 0, -.6, 0, .3, mat(0x7a5cff)); },
  // 燈籠鎚
  G => { const g = GOLD(), p = PAPER(0xff4a24), r = mat(0xc8201c); pole(G, 0x7a4226, -.62, .75, .075); const h = grp(G); h.position.set(0, 1.05, 0); h.rotation.z = Math.PI / 2; const b = add(new T.LatheGeometry([[0, -.56], [.34, -.56], [.47, -.3], [.52, 0], [.47, .3], [.34, .56], [0, .56]].map(a => new T.Vector2(...a)), 26), p, h); for (let k = 0; k < 10; k++) { const a = k / 10 * 6.283; tap(h, [[Math.sin(a) * .36, -.55, Math.cos(a) * .36], [Math.sin(a) * .535, 0, Math.cos(a) * .535], [Math.sin(a) * .36, .55, Math.cos(a) * .36]], () => .02, g, 1, null, 8, 4); } for (const y of [-.58, .58]) { add(new T.CylinderGeometry(.37, .37, .12, 22), g, h, 0, y, 0); ball(h, FLAT(0xffd860), 0, y * 1.11, 0, .22, .03, .22, 14); } ball(G, g, 0, 1.62, 0, .1, .13, .1, 9); ball(G, r, 0, -.66, 0, .12, .1, .12, 9); tassel(mv(grp(G), 6, [0, -.7, 0]), 0, -.74, 0, .34, r); },
  // 冰晶杖
  G => { const w = mat(0xe8f4ff), b = PAPER(0x3aa0f8), l = PAPER(0xaee8ff); pole(G, 0x5a7ab8, -.85, .85, .055); for (const y of [-.8, .1, .8]) ball(G, w, 0, y, 0, .1, .07, .1, 10); for (const s of [-1, 1]) tap(G, [[0, .82, 0], [s * .42, .98, 0], [s * .46, 1.4, 0], [s * .2, 1.62, 0]], u => .065 * (1 - u * .7), w, 1, null, 12, 7); gem(G, 0, 1.3, 0, .2, .42, b); gem(G, -.16, 1.12, .05, .09, .2, l, .4); gem(G, .16, 1.12, .05, .09, .2, l, -.4); flake(G, 0, 1.3, .22, .2, FLAT(0xf0fcff)); for (let k = 0; k < 5; k++) { const a = k * 1.257; gem(G, Math.sin(a) * .62, 1.3 + Math.cos(a) * .56, 0, .05, .1, l, -a); } },
  // 雷紋戟
  G => { const g = GOLD(), v = mat(0x6a34c8), y = FLAT(0xffdc40); pole(G, 0x4a2a80, -.95, .95, .06); plate(G, [[-.1, .85], [-.16, 1.2], [0, 1.78], [.16, 1.2], [.1, .85]], g, .08); for (const s of [1, -1]) plate(G, [[s * .06, .92], [s * .5, .62], [s * .66, 1.0], [s * .52, 1.42], [s * .4, 1.08], [s * .06, 1.12]], v, .07); for (const z of [.08, -.08]) for (const s of [-1, 1]) { const q = grp(G); q.position.set(s * .42, 1.0, z); zap(q, 0, 0, 0, .3, y); } ball(G, g, 0, .85, 0, .13, .1, .13, 10); ball(G, g, 0, -.95, 0, .1, .12, .1, 9); tassel(mv(grp(G), 6, [0, .74, 0]), .02, .72, .08, .3, mat(0xffc83a)); },
  G => { const l = mat(0x3fae4e), d = mat(0x2a7a3a), g = GOLD(); const s = new T.Shape; s.moveTo(0, .1); s.bezierCurveTo(.75, .25, .95, .95, .5, 1.35); s.bezierCurveTo(.32, 1.52, .12, 1.56, 0, 1.68); s.bezierCurveTo(-.12, 1.56, -.32, 1.52, -.5, 1.35); s.bezierCurveTo(-.95, .95, -.75, .25, 0, .1); add(new T.ExtrudeGeometry(s, { depth: .05, bevelEnabled: true, bevelSize: .03, bevelThickness: .02, bevelSegments: 2, curveSegments: 14 }), l, G, 0, 0, -.03); for (const z of [.07, -.07]) tap(G, [[0, -.25, z * .3], [0, .6, z], [0, 1.6, z * .7]], u => .055 * (1 - u * .6), g, 1, null, 8, 6); for (const q of [-1, 1]) for (let i = 0; i < 4; i++) for (const z of [.05, -.06]) tap(G, [[0, .35 + i * .28, z], [q * .3, .5 + i * .28, z], [q * (.62 - i * .07), .74 + i * .22, z]], () => .02, d, 1, null, 6, 4); ball(G, mat(0xe0332c), 0, -.02, .04, .1, .1, .1, 9); tassel(mv(grp(G), 6, [0, -.2, 0]), 0, -.24, 0, .3, mat(0xe0332c)); },
  // 月輪：一圈帶刃的彎月
  G => { const g = GOLD(), n = mat(0x2a3288), m = FLAT(0xfff2b8), e = PAPER(0x9ac8ff); const c = grp(G); c.position.y = .72; add(new T.TorusGeometry(.62, .085, 8, 40), n, c); add(new T.TorusGeometry(.5, .03, 6, 36), g, c); for (let k = 0; k < 6; k++) { const a = k / 6 * 6.283 + .5, q = grp(c); q.rotation.z = -a; plate(q, [[-.2, .66], [.02, 1.12], [.24, .92], [.2, .66]], e, .05); } const s = new T.Shape; s.absarc(0, 0, .38, .9, 5.38, false); s.absarc(.2, 0, .3, 4.82, 1.46, true); for (const z of [.03, -.03]) add(new T.ShapeGeometry(s, 16), m, c, -.03, 0, z); tap(G, [[-.5, .72, 0], [0, .66, 0], [.5, .72, 0]], () => .02, g, 1, null, 6, 5); grip(G, 0x3a48a8, -.2, .14, .08); tassel(mv(grp(G), 6, [0, -.22, 0]), 0, -.26, 0, .3, mat(0x5a78e8)); },
  // 糖葫蘆：一大串
  G => { const red = PAPER(0xf02432), hi = FLAT(0xffe0d8), g = GOLD(); pole(G, 0xe8c890, -.7, 1.72, .045); for (let k = 0; k < 5; k++) { const q = .29 - k * .022, y = .2 + k * .36; ball(G, red, 0, y, 0, q, q * .92, q, 18); for (const z of [1, -1]) ball(G, hi, -q * .38, y + q * .38, z * q * .8, q * .2, q * .14, q * .1, 7); } ball(G, mat(0x4a9a4a), 0, 1.86, 0, .07, .1, .07, 8); const b = mat(0x18b8a0); for (const s of [-1, 1]) ball(G, b, s * .17, -.12, .05, .17, .1, .06, 10).rotation.z = s * .5; ball(G, g, 0, -.12, .08, .07, .07, .06, 8); tassel(mv(grp(G), 6, [0, -.2, 0]), 0, -.22, .05, .32, mat(0xffc22e)); },
  // 海神叉
  G => { const g = GOLD(), t = mat(0x1f9aa8), sh = mat(0xffc8a8), p = FLAT(0xb8fff0); pole(G, 0x1a5a8a, -.95, .8, .06); tap(G, [[-.44, 1.45, 0], [-.46, 1.0, 0], [-.24, .78, 0], [0, .76, 0], [.24, .78, 0], [.46, 1.0, 0], [.44, 1.45, 0]], () => .065, t, 1, null, 26, 8); tap(G, [[0, .7, 0], [0, 1.5, 0]], () => .065, t, 1, null, 4, 8); for (const [x, y] of [[-.44, 1.42], [0, 1.52], [.44, 1.42]]) plate(G, [[x - .13, y], [x, y + .36], [x + .13, y], [x, y + .07]], g, .06); for (let k = 0; k < 5; k++) { const a = (k - 2) * .5; ball(G, sh, Math.sin(a) * .17, .72 + Math.cos(a) * .17, .1, .06, .17, .05, 9).rotation.z = -a; } ball(G, p, 0, .72, .17, .09, .09, .07, 10); for (const y of [-.9, .3]) ball(G, g, 0, y, 0, .1, .07, .1, 9); },
  // 檜木弓
  G => { const w = mat(0x9a5c34), g = GOLD(), c = [mat(0x3f9a5a), mat(0x72c060)]; const B = grp(G); B.position.y = .2; tap(B, [[-.28, 1.3, 0], [.02, 1.12, 0], [.3, .55, 0], [.2, 0, 0], [.3, -.55, 0], [.02, -1.12, 0], [-.28, -1.3, 0]], u => .05 + .06 * Math.sin(Math.PI * u), w, 1, null, 34, 8); tap(B, [[-.24, 1.26, 0], [-.24, 0, 0], [-.24, -1.26, 0]], () => .016, FLAT(0xfff4d0), 1, null, 4, 5); for (const s of [-1, 1]) { ball(B, g, -.26, s * 1.28, 0, .08, .08, .08, 9); for (let k = 0; k < 4; k++) { const o = ball(B, c[k % 2], .3 - k * .03, s * (.5 + k * .17), k % 2 ? .09 : -.07, .1, .19, .05, 8); o.rotation.z = -s * (.7 - k * .1); } } tap(B, [[.13, .16, 0], [.13, -.16, 0]], () => .115, mat(0x5a3424), 1, null, 3, 9); tap(B, [[-.24, 0, .04], [.95, 0, .04]], () => .025, mat(0xf0dcb0), 1, null, 3, 5); const h = add(new T.ConeGeometry(.09, .26, 4), g, B, 1.05, 0, .04); h.rotation.z = -Math.PI / 2; for (const s of [-1, 1]) ball(B, c[1], -.12, s * .06, .04, .13, .05, .02, 7); },
  G => { tap(G, [[0, -1.0, 0], [0, 0, 0], [0, .95, 0]], () => .05, mat(0x8a8a98), 1, null, 5, 6); ball(G, mat(0xd8342c), 0, -.75, 0, .11, .3, .11, 9); const c = [0xffe070, 0xff9a40, 0xffffff, 0xff70a0]; for (let i = 0; i < 26; i++) { const k = 1 - 2 * (i + .5) / 26, q = Math.sqrt(1 - k * k), a = i * 2.39996, L = .52 + (i % 4) * .13, x = Math.cos(a) * q, z = Math.sin(a) * q * .5; tap(G, [[0, 1.0, 0], [x * L, 1.0 + k * L, z * L]], u => .03 * (1 - u * .5), FLAT(c[i % 4]), 1, null, 2, 4); const o = add(new T.OctahedronGeometry(.075 + (i % 3) * .02), FLAT(c[(i + 1) % 4]), G, x * L * 1.05, 1.0 + k * L * 1.05, z * L); o.rotation.set(i, i * 2, 0); } ball(G, FLAT(0xfffbe0), 0, 1.0, 0, .17, .17, .17, 12); }
];
const charms = [
  G => { const g = GOLD(); ball(G, g, 0, -.42, 0, .34, .34, .34, 18); const t = add(new T.TorusGeometry(.35, .045, 6, 22), g, G, 0, -.42, 0); t.rotation.x = Math.PI / 2; ball(G, mat(0x3a1a08), 0, -.62, .22, .07, .1, .07, 8); add(new T.TorusGeometry(.09, .03, 6, 12), g, G, 0, -.05, 0); },
  G => { const p = PAPER(0xf6cf8c); ball(G, p, 0, -.42, 0, .36, .33, .32, 18); for (const s of [-1, 1]) { ball(G, p, s * .15, -.02, 0, .085, .26, .07, 10).rotation.z = -s * .2; ball(G, mat(0x24100a), s * .13, -.4, .3, .045, .06, .03, 7); ball(G, mat(0xff8a90), s * .22, -.5, .25, .05, .035, .03, 7); } ball(G, mat(0xe0332c), 0, -.72, .16, .15, .08, .08, 9); },
  G => { const m = mat(0x3a3470); gem(G, 0, -.42, 0, .32, .46, m, 0, .5); const s = new T.Shape; [[.06, .3], [-.16, -.04], [-.02, -.04], [-.08, -.32], [.17, .06], [.03, .06], [.14, .3]].forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); add(new T.ExtrudeGeometry(s, { depth: .05, bevelEnabled: false }), FLAT(0xffd840), G, 0, -.42, .22); add(new T.ExtrudeGeometry(s, { depth: .05, bevelEnabled: false }), FLAT(0xffd840), G, 0, -.42, -.27); },
  G => { const r = mat(0xd8282c), g = GOLD(); ball(G, r, 0, -.48, 0, .36, .34, .26, 18); ball(G, r, 0, -.12, 0, .2, .12, .16, 12); const t = add(new T.TorusGeometry(.15, .045, 6, 16), g, G, 0, -.2, 0); t.rotation.x = Math.PI / 2; const c = add(new T.CylinderGeometry(.15, .15, .04, 16), g, G, 0, -.48, .26); c.rotation.x = Math.PI / 2; add(new T.BoxGeometry(.08, .08, .06), r, G, 0, -.48, .27); },
  G => { const g = GOLD(); ball(G, PAPER(0x3ad0b0), 0, -.42, 0, .32, .32, .32, 18); for (let i = 0; i < 3; i++) tap(G, spir(0, -.42, .42, .5, i * 2.09, 1, .1, .35).map(([x, y, z], j) => [x, y, z + .12 * Math.sin(j)]), u => .05 * (1 - u * .6), mat(0xe8fff8), 1, null, 12, 5); const t = add(new T.TorusGeometry(.2, .05, 6, 16), g, G, 0, -.1, 0); t.rotation.x = Math.PI / 2; },
  G => { const p = PAPER(0xffa838), r = mat(0xc8242a); const b = add(new T.CylinderGeometry(.33, .24, .6, 14), p, G, 0, -.45, 0); add(new T.SphereGeometry(.33, 14, 6, 0, 6.2832, 0, 1.57), p, G, 0, -.15, 0).scale.y = .55; for (const [y, q] of [[-.15, .34], [-.75, .25]]) { const t = add(new T.TorusGeometry(q, .035, 6, 20), r, G, 0, y, 0); t.rotation.x = Math.PI / 2; } for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; tap(G, [[Math.sin(a) * .345, -.15, Math.cos(a) * .345], [Math.sin(a) * .255, -.75, Math.cos(a) * .255]], () => .018, r, 1, null, 3, 4); } ball(G, FLAT(0xfff0a0), 0, -.72, 0, .12, .1, .12, 9); add(new T.TorusGeometry(.07, .025, 6, 12), GOLD(), G, 0, .08, 0); },
  G => { const g = GOLD(), c = PAPER(0xbfe8ff), s = FLAT(0xffc850); for (const y of [-.06, -.86]) add(new T.CylinderGeometry(.32, .32, .08, 18), g, G, 0, y, 0); add(new T.LatheGeometry([[.25, 0], [.25, -.12], [.05, -.36], [.05, -.4], [.25, -.64], [.25, -.76]].map(a => new T.Vector2(...a)), 18), c, G, 0, -.08, 0); add(new T.ConeGeometry(.272, .22, 16), s, G, 0, -.71, 0); const t = add(new T.TorusGeometry(.1, .04, 6, 16), g, G, 0, -.46, 0); t.rotation.x = Math.PI / 2; for (let i = 0; i < 3; i++) { const a = i / 3 * 6.283 + .5; tap(G, [[Math.sin(a) * .29, -.08, Math.cos(a) * .29], [Math.sin(a) * .29, -.84, Math.cos(a) * .29]], () => .03, g, 1, null, 3, 6); } add(new T.TorusGeometry(.08, .028, 6, 12), g, G, 0, .06, 0); },
  G => { const r = mat(0xe8281e), g = GOLD(); add(new T.TorusGeometry(.08, .028, 6, 12), g, G, 0, .04, 0); tap(G, [[0, 0, 0], [0, -.95, 0]], () => .025, mat(0xe8d0a0), 1, null, 4, 4); for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { const y = -.14 - i * .21, c = add(new T.CylinderGeometry(.085, .085, .3, 10), r, G, s * .15, y, i % 2 ? .06 : -.04); c.rotation.z = s * .85; for (const q of [-1, 1]) { const o = add(new T.CylinderGeometry(.092, .092, .05, 10), g, G, s * .15 - Math.sin(s * .85) * q * .12, y + Math.cos(.85) * q * .12, i % 2 ? .06 : -.04); o.rotation.z = s * .85; } } ball(G, FLAT(0xffe070), 0, -1.0, 0, .11, .11, .11, 9); for (let i = 0; i < 5; i++) { const a = i * 1.257, k = add(new T.ConeGeometry(.035, .16, 4), FLAT(0xff9a30), mv(grp(G), 8, [0, -1, 0]), Math.sin(a) * .15, -1 + Math.cos(a) * .15, 0); k.rotation.z = -a; } },
  G => { const a = mat(0xf4dcff), b = mat(0xb48ae8), g = GOLD(); for (let i = 0; i < 7; i++) { const q = (i / 6 - .5) * 2.1, L = .82 - Math.abs(i - 3) * .05, e = ball(G, i % 2 ? b : a, Math.sin(q) * L * .5, -.92 + Math.cos(q) * L * .5, -.02, .13, L * .52, .1, 12); e.rotation.z = -q; } for (const s of [-1, 1]) ball(G, a, s * .16, -.95, 0, .16, .1, .1, 10); ball(G, mat(0xc8fff0), 0, -.62, .14, .17, .17, .15, 16); ball(G, FLAT(0xffffff), -.05, -.56, .27, .05, .05, .03, 8); const t = add(new T.TorusGeometry(.12, .04, 6, 16), g, G, 0, .04, 0); tap(G, [[0, .3, 0], [0, .15, 0]], () => .03, g, 1, null, 3, 5); },
  G => { const c = mat(0xfff0cc), k = mat(0xd8342c), g = GOLD(); const t = add(new T.TorusGeometry(.12, .04, 6, 16), g, G, 0, .04, 0); tap(G, [[0, .3, 0], [0, .15, 0]], () => .03, g, 1, null, 3, 5); const p = grp(G); p.position.set(0, -.62, 0); p.rotation.z = -.12; add(new T.BoxGeometry(.82, 1.1, .08), c, p); add(new T.BoxGeometry(.84, .24, .1), k, p, 0, .4, 0); for (const y of [-.38, -.5]) add(new T.BoxGeometry(.6, .05, .1), mat(0x8a5a4a), p, 0, y, 0); add(new T.BoxGeometry(.5, .2, .06), k, p, -.02, -.12, .05); add(new T.BoxGeometry(.18, .32, .06), k, p, .18, -.05, .05); add(new T.BoxGeometry(.08, .16, .06), mat(0x2a2230), p, -.17, .05, .05); for (const x of [-.17, .03, .2]) ball(p, mat(0x2a2230), x, -.25, .08, .065, .065, .03, 9); for (const s of [-1, 1]) ball(p, mat(0x7a5a8a), s * .42, .14, 0, .07, .07, .06, 8); ball(p, g, 0, .56, 0, .09, .09, .07, 9); },
  G => { const g = GOLD(), rd = mat(0xd8302c), y = mat(0xffd860); const t = add(new T.TorusGeometry(.12, .04, 6, 16), g, G, 0, .04, 0); tap(G, [[0, .3, 0], [0, .15, 0]], () => .03, g, 1, null, 3, 5); const p = grp(G); p.position.set(0, -.58, 0); ball(p, rd, 0, -.05, 0, .44, .54, .2, 18); add(new T.BoxGeometry(.5, .16, .24), rd, p, 0, .47, 0); add(new T.BoxGeometry(.36, .62, .06), y, p, 0, -.06, .19); for (const [x, yy, w, h] of [[0, .13, .24, .045], [0, -.02, .28, .045], [0, -.06, .05, .4], [-.08, .06, .045, .1], [.08, .06, .045, .1]]) add(new T.BoxGeometry(w, h, .03), rd, p, x, yy, .23); for (const s of [-1, 1]) { ball(p, g, s * .2, .5, .06, .08, .08, .08, 8); tassel(p, s * .24, -.52, 0, .28, y); } }
];
const cloth = (G, m, hem, L = 1.5, wd = 1) => { const A = 14, H = 9, p = [], ix = [], at = (u, w) => { const a = u * 1.12 * wd, R = .74 + .52 * w; return [Math.sin(a) * R, .92 - w * L + .06 * Math.cos(u * 9) * w, -Math.cos(a) * (.68 + .22 * w) - w * .85]; }; for (let j = 0; j <= H; j++) for (let i = 0; i <= A; i++) { p.push(...at(i / A * 2 - 1, j / H)); if (i < A && j < H) { const k = j * (A + 1) + i; ix.push(k, k + 1, k + A + 1, k + 1, k + A + 2, k + A + 1); } } const g = new T.BufferGeometry; g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); add(g, m, G); if (hem) tap(G, Array.from({ length: 9 }, (_, i) => at(i / 4 - 1, 1)), () => .055, hem, 1, null, 24, 5); return at; };
const capes = [
  G => { cloth(G, mat(0x3aa878), mat(0xf6e8b0), 1.0, 1.1); for (const s of [-1, 1]) tap(G, [[s * .3, .86, -.62], [s * .55, .7, -1.05], [s * .8, .5, -1.5], [s * 1.1, .62, -1.95]], u => .08 + .13 * u, mat(0x5ac898), .25, null, 14, 6); },
  G => { const at = cloth(G, mat(0x24307c), GOLD(), 1.6); const st = FLAT(0xffe890); for (const [u, w, s] of [[-.6, .4, .06], [.1, .3, .08], [.55, .55, .06], [-.25, .62, .09], [.3, .82, .07], [-.7, .8, .06], [.75, .85, .05], [0, .92, .05]]) { const p = at(u, w); ball(G, st, p[0] * 1.03, p[1], p[2] - .04, s, s, .03, 7); } const m = at(-.05, .47); const q = add(new T.TorusGeometry(.17, .05, 6, 16, 4.2), st, G, m[0], m[1], m[2] - .05); q.rotation.z = .8; },
  G => { cloth(G, mat(0xe8f2ff), null, 1.45); const at = (u, w) => { const a = u * 1.12, R = .74 + .52 * w; return [Math.sin(a) * R, .92 - w * 1.45, -Math.cos(a) * (.68 + .22 * w) - w * .85]; }; const f = mat(0xffffff); for (let i = 0; i <= 10; i++) { const p = at(i / 5 - 1, 1), q = at(i / 5 - 1, .03); ball(G, f, ...p, .17, .15, .15, 8); ball(G, f, ...q, .17, .15, .17, 8); } for (const [u, w] of [[-.45, .45], [.45, .45], [0, .72]]) { const p = at(u, w); flake(G, p[0], p[1], p[2] - .05, .17, mat(0x5aa8f0)); } },
  G => { const at = cloth(G, mat(0x1c2a6a), null, 1.45); for (let i = 0; i <= 8; i++) { const p = at(i / 4 - 1, .98), h = .3 + (i * 7 % 4) * .09; for (const [c, k] of [[0x1a80ff, 1], [0xa8ecff, .55]]) { const o = add(new T.ConeGeometry(.17 * k, h * 1.5 * k, 6), FLAT(c), G, p[0], p[1] - h * .35, p[2] - .03 - (1 - k) * .1); o.rotation.x = Math.PI + .3; } } for (const u of [-.5, 0, .5]) { const p = at(u, .5); ball(G, FLAT(0x40a8ff), p[0], p[1], p[2] - .03, .08, .16, .03, 7); } },
  G => { const at = cloth(G, mat(0x6a3cc8), null, 1.45), w = mat(0xf0eaff); for (let i = 0; i <= 9; i++) { const p = at(i / 4.5 - 1, 1), r = .17 + (i % 3) * .05; ball(G, w, p[0], p[1], p[2], r, r * .8, r * .8, 9); } for (const [u, v] of [[-.45, .42], [.45, .42], [0, .7]]) { const p = at(u, v); tap(G, spir(p[0], p[1], .2, 1.2, 0, u > 0 ? 1 : -1, p[2] - .05, .8), q => .04 * (1 - q * .5), GOLD(), 1, null, 14, 5); } },
  G => { const at = cloth(G, mat(0x2a1244), null, 1.5), m = FLAT(0xd050ff); for (let i = 0; i <= 8; i++) { const p = at(i / 4 - 1, 1), h = [.42, .26, .5, .3][i % 4], c = add(new T.ConeGeometry(.15, h, 5), i % 2 ? mat(0x4a1a78) : mat(0x2a1244), G, p[0], p[1] - h * .4, p[2] - .02); c.rotation.x = Math.PI + .3; ball(G, m, p[0], p[1] + .02, p[2] - .05, .05, .05, .04, 6); } for (const s of [-1, 1]) { const p = at(s * .3, .45); const e = ball(G, m, p[0], p[1], p[2] - .04, .2, .09, .03, 10); e.rotation.z = s * .45; } { const p = at(0, .68); tap(G, [-2, -1, 0, 1, 2].map(i => [p[0] + i * .12, p[1] + (i % 2 ? -.07 : .05), p[2] - .06]), () => .03, m, 1, null, 12, 4); } },
  G => { const at = cloth(G, mat(0x1c6aa8), mat(0xdff8ff), 1.65), y = FLAT(0xfff4c0), c = FLAT(0x80f0ff), k = FLAT(0xff9ae0); const o = at(0, .52); for (const q of [0, Math.PI]) tap(G, spir(o[0], o[1], .46, .85, q, 1, 0, .86).map(([x, y]) => [x, y, o[2] - .07 + (y - o[1]) * .66 + x * x * .22]), u => .055 * (1 - u * .5), q ? k : c, .5, null, 18, 5); ball(G, y, o[0], o[1], o[2] - .07, .1, .1, .04, 9); for (const [u, w, s, m] of [[-.7, .3, .06, y], [.65, .35, .07, c], [-.75, .72, .07, k], [.75, .72, .06, y], [-.35, .88, .06, c], [.35, .9, .07, y]]) { const p = at(u, w); gem(G, p[0] * 1.03, p[1], p[2] - .05, s, s * 1.7, m); } for (let i = 0; i <= 8; i++) { const p = at(i / 4 - 1, 1); gem(G, p[0], p[1] - .12, p[2], .07, .15, i % 2 ? y : c); } },
  G => { const at = cloth(G, mat(0xd8283a), GOLD(), 1.5), C = [0xffc22e, 0x18b8a0, 0xff6ab0, 0xfff0d8].map(c => mat(c)); for (let i = 0; i <= 9; i++) { const p = at(i / 4.5 - 1, 1); ball(G, C[i % 4], p[0], p[1] - .06, p[2], .16, .16, .16, 9); } for (const [u, w, q] of [[0, .5, .27], [-.55, .34, .17], [.55, .34, .17], [-.5, .74, .15], [.5, .74, .15]]) { const p = at(u, w); for (let k = 0; k < 6; k++) { const a = k / 6 * 6.283, y = Math.sin(a) * q * .62; ball(G, C[k % 3], p[0] * 1.03 + Math.cos(a) * q * .62, p[1] + y, p[2] - .05 + y * .66, q * .46, q * .46, q * .3, 10); } ball(G, GOLD(), p[0] * 1.03, p[1], p[2] - .1, q * .34, q * .34, q * .22, 9); } },
  G => { const at = cloth(G, mat(0x1a6a9a), mat(0xfff0d0), 1.55); const r = mat(0xf0e0b0); for (let k = 0; k < 6; k++) for (const s of [-1, 1]) tap(G, Array.from({ length: 6 }, (_, i) => { const w = i / 5, u = Math.max(-1, Math.min(1, (k / 5 * 2 - 1) + s * w * .55)), q = at(u, w * .96 + .02); return [q[0] * 1.02, q[1], q[2] - .05]; }), () => .024, r, 1, null, 10, 4); for (let i = 0; i < 5; i++) { const q = at(i / 2 - 1, 1); ball(G, mat(i % 2 ? 0xff7a3a : 0xffffff), q[0], q[1] - .06, q[2] - .05, .13, .13, .13, 10); } },
  G => { const at = cloth(G, mat(0x2a6a7a), null, 1.55); for (const [w, c, q] of [[.55, 0xffc8a0, .16], [.72, 0xf0e0f0, .19], [.88, 0xffffff, .22], [1, 0xffffff, .24]]) for (let i = 0; i < 9; i++) { const u = i / 4 - 1 + (w > .8 && w < 1 ? .1 : 0), p = at(Math.max(-1, Math.min(1, u)), w); ball(G, mat(c), p[0] * 1.03, p[1], p[2] - .05, q * 1.15, q * .7, q * .6, 9); } const s = at(0, .28); ball(G, FLAT(0xffd060), s[0], s[1], s[2] - .02, .2, .2, .05, 14); for (const x of [-.55, .5]) { const p = at(x, .42), m = add(new T.ConeGeometry(.16, .42, 6), mat(0x1f8a5a), G, p[0], p[1], p[2] - .04); m.scale.z = .4; } },
  G => { const at = cloth(G, mat(0x5a3a2c), mat(0xffb03a), 1.5, 1.05); for (const [w, c] of [[.3, 0xd8342c], [.62, 0xffc83a]]) tap(G, Array.from({ length: 9 }, (_, i) => { const p = at(i / 4 - 1, w); return [p[0] * 1.02, p[1], p[2] - .03]; }), () => .06, mat(c), .6, null, 20, 5); for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) { const p = at((i - 1.5) * .48 + (j % 2) * .2, .18 + j * .3); ball(G, FLAT([0xffe070, 0xff7a4a, 0xff5a8a][(i + j) % 3]), p[0] * 1.02, p[1], p[2] - .04, .07, .07, .04, 7); } const s = at(0, .46); { const o = add(new T.BoxGeometry(.5, .5, .05), mat(0xffd84a), G, s[0], s[1], s[2] - .05); o.rotation.set(.5, 0, Math.PI / 4); } ball(G, mat(0xd8302c), s[0], s[1], s[2] - .1, .17, .17, .04, 12); }
];
const gearG = (L, i) => () => { const G = new T.Group; L[i](G); return G; };

// 用到才捏，開遊戲比較快
const lazy = (f, o) => { let b; return () => (b ||= bake(f(), o))(); };
// 夥伴 5 級的專屬造型：加在原本的身上，不改臉
const palMoon = (r, d = .12, cut = .35, R1 = .93) => { // 月牙
  const s = new T.Shape, a = Math.acos((1 + cut * cut - R1 * R1) / (2 * cut)); s.absarc(0, 0, r, a, 6.2832 - a, false); const q = Math.atan2(r * Math.sin(a), r * Math.cos(a) - cut * r), R0 = Math.hypot(r * Math.sin(a), r * Math.cos(a) - cut * r); s.absarc(cut * r, 0, R0, -q, q, true);
  const g = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelThickness: d * .5, bevelSize: d * .5, bevelSegments: 3, curveSegments: 30 }); g.translate(0, 0, -d / 2); return g;
};
const palStar = (r, d = .05, n = 5) => { const s = new T.Shape; for (let i = 0; i <= n * 2; i++) { const a = i / n * Math.PI + Math.PI / 2, q = i % 2 ? r * .46 : r; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); } const g = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelThickness: d * .5, bevelSize: d * .5, bevelSegments: 1 }); g.translate(0, 0, -d / 2); return g; };
// 披在背後的短披風：裡外兩面、金邊
const mantle = (G, y, c, lin, r0 = .66, r1 = 1.28, h = 1.12) => {
  const g = mv(grp(G), 6, [0, y, 0]), P = (k = 0) => Array.from({ length: 9 }, (_, i) => { const u = i / 8; return new T.Vector2(r0 + (r1 - r0) * Math.pow(u, 1.35) + k, y - h * u); }), a0 = Math.PI - 1.72, L = 3.44;
  const out = new T.LatheGeometry(P(), 40, a0, L), q = out.attributes.position; for (let i = 0; i < q.count; i++) { const x = q.getX(i), z = q.getZ(i), u = (y - q.getY(i)) / h, k = 1 + .07 * u * Math.cos(Math.atan2(x, z) * 9); q.setX(i, x * k); q.setZ(i, z * k); } out.computeVertexNormals(); const inn = out.clone(); inn.index.array.reverse(); inn.computeVertexNormals(); const a = add(out, mat(c), g), b = add(inn, mat(lin), g); b.scale.set(.985, 1, .985);
  if (out.attributes.normal.getZ(Math.floor(q.count / 2)) > 0) { a.material = mat(lin); b.material = mat(c); a.scale.set(.985, 1, .985); b.scale.set(1, 1, 1); }
  const hem = []; for (let i = 0; i <= 40; i++) { const t = a0 + i / 40 * L, k = r1 * (1 + .07 * Math.cos(t * 9)); hem.push([Math.sin(t) * k, y - h, Math.cos(t) * k]); } tap(g, hem, () => .055, GOLD(), 1, null, 60, 7); return { g, at: (t, u, o = .05) => { const k = (r0 + (r1 - r0) * Math.pow(u, 1.35)) * (1 + .07 * u * Math.cos(t * 9)) + o; return [Math.sin(t) * k, y - h * u, Math.cos(t) * k]; } };
};
const LOOKS = {
  rabbit: G => { // 月光裝：月牙光環、月牙髮冠、夜空披風、耳環
    const gd = GOLD(), glow = FLAT(0xffdc82), pale = FLAT(0xfff8dc), night = 0x26348c;
    { const m = add(palMoon(1.86, .14), mat(0xf7bd45), G, 0, .22, -.92); m.rotation.z = .72; for (const [x, y, s] of [[1.62, 1.5, .24], [1.98, .78, .15], [1.16, 2.0, .13]]) add(palStar(s), pale, G, x, y, -.86); }
    { const B = []; for (let i = 0; i <= 20; i++) { const a = (i / 20 - .5) * 2.5, e = .74 + .16 * Math.cos(a * 1.25); B.push([Math.sin(a) * Math.cos(e) * 1.26, Math.sin(e) * 1.12, Math.cos(a) * Math.cos(e) * 1.26]); } tap(G, B, () => .05, gd, 1, null, 40, 7); const c = grp(G); c.position.set(0, 1.14, .78); c.rotation.x = -.35; const m = add(palMoon(.33, .09, .42, .9), gd, c); m.rotation.z = Math.PI / 2; ball(c, mat(0x4ab4ff), 0, .06, .05, .12, .14, .09, 14); for (const s of [-1, 1]) ball(G, glow, s * .42, .98, .78, .06, .06, .05, 8); }
    for (const s of [-1, 1]) { const e = mv(grp(G), 9); e.position.set(s * .52, 1.45, 0); e.rotation.z = -s * .3; const r = add(new T.TorusGeometry(.3, .05, 8, 24), gd, e, 0, .36, 0); r.rotation.x = Math.PI / 2; r.scale.y = .66; add(palStar(.13), glow, e, s * .3, .2, .1); }
    const { g, at } = mantle(G, -.84, night, 0x8fa8ff); for (const [t, u, s] of [[Math.PI, .5, .2], [Math.PI - .75, .7, .13], [Math.PI + .75, .7, .13], [Math.PI - .4, .84, .09], [Math.PI + .4, .84, .09], [Math.PI - 1.25, .55, .1], [Math.PI + 1.25, .55, .1]]) { const o = add(palStar(s), glow, g, ...at(t, u, .07)); o.rotation.y = t; }
  },
  fort: G => { // 凱旋戰袍：四面靠旗、煙火頂飾、金邊藍披風
    const gd = GOLD(), red = mat(0xd42a30), blue = mat(0x2448b0), glow = FLAT(0xffdc60), hot = FLAT(0xff7a3a);
    for (const [a, m, l] of [[-.98, blue, 2.5], [-.36, red, 3.0], [.36, red, 3.0], [.98, blue, 2.5]]) {
      const f = grp(G), s = Math.sign(a); f.position.set(s * .34, -.1, -1.02); f.rotation.z = -a; const p = add(new T.CylinderGeometry(.045, .055, l, 8), gd, f, 0, l / 2, 0); ball(f, glow, 0, l + .08, 0, .1, .17, .1, 10);
      const tri = (k, d) => { const q = new T.Shape; q.moveTo(0, -.66 * k); q.lineTo(s * 1.12 * k, .1 * k); q.lineTo(0, .66 * k); q.lineTo(0, -.66 * k); const g = new T.ExtrudeGeometry(q, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2); return g; }; const w = mv(grp(f), 0); add(tri(1, .05), gd, w, 0, l - .78, 0); add(tri(.8, .09), m, w, s * .035, l - .78, 0); add(palStar(.17, .03, 6), glow, w, s * .34, l - .78, .07); add(palStar(.17, .03, 6), glow, w, s * .34, l - .78, -.07);
    }
    { const t = grp(G); t.position.set(0, 2.3, 0); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.2832, d = [Math.cos(a), Math.sin(a)]; tap(t, [[d[0] * .14, d[1] * .14, 0], [d[0] * .5, d[1] * .5, .04]], u => .055 * (1 - u * .6), i % 2 ? hot : glow, 1, null, 5, 6); ball(t, i % 2 ? glow : hot, d[0] * .58, d[1] * .58, .04, .075, .075, .075, 8); } ball(t, FLAT(0xfff4c8), 0, 0, 0, .16, .16, .12, 12); }
    const { g, at } = mantle(G, -.92, 0x2448b0, 0xe2483c, .7, 1.34, 1.16); for (const t of [-1, 0, 1]) { const o = add(palStar(t ? .15 : .24, .05, 6), glow, g, ...at(Math.PI + t * .8, .56, .07)); o.rotation.y = Math.PI + t * .8; }
  }
};
Object.assign(LOOKS, {
  king: G => { // 燈王龍袍：背後一輪日輪、兩盞小燈籠、紅金龍袍
    const gd = GOLD(), red = mat(0xc81e26), or = mat(0xff9a2e), glow = FLAT(0xffc04a);
    { const h = grp(G); h.position.set(0, .22, -1.12); add(new T.TorusGeometry(1.86, .07, 8, 54), gd, h); add(new T.TorusGeometry(1.62, .035, 6, 48), gd, h); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.2832, l = i % 2 ? .46 : .68, c = add(new T.ConeGeometry(.17, l, 5), i % 2 ? red : or, h, Math.sin(a) * (1.9 + l / 2), Math.cos(a) * (1.9 + l / 2), 0); c.rotation.z = -a; c.scale.z = .4; } }
    for (const s of [-1, 1]) { const x = s * 1.5, y = 1.5; tap(G, [[s * .62, 1.72, -.25], [s * 1.15, 2.06, -.1], [x, y + .42, .1]], () => .035, gd, 1, null, 12, 5); const l = mv(grp(G), 6, [0, 0, 0]); l.position.set(x, y + .42, .1); ball(l, PAPER(0xff4a24), 0, -.36, 0, .3, .27, .3, 16); for (const q of [-.1, -.62]) add(new T.CylinderGeometry(.13, .13, .07, 12), gd, l, 0, q, 0); ball(l, glow, 0, -.36, .2, .12, .12, .12, 8); add(new T.ConeGeometry(.08, .3, 7), red, l, 0, -.78, 0); }
    const { g, at } = mantle(G, -1.12, 0xc81e26, 0xffb648, .72, 1.5, 1.05); for (const [t, u, s] of [[0, .5, .2], [-.8, .62, .13], [.8, .62, .13], [-1.35, .5, .1], [1.35, .5, .1]]) { const p = at(Math.PI + t, u, .05), c = add(new T.CylinderGeometry(s, s, .05, 16), gd, g, ...p); c.rotation.set(Math.PI / 2, 0, -(Math.PI + t), 'YXZ'); c.rotation.set(0, 0, 0); c.lookAt(p[0] * 2, p[1], p[2] * 2); c.rotateX(Math.PI / 2); }
  },
  ice: G => { // 冰晶之翼：兩片冰翼、雪白長披風
    const ic = mat(0x8fd4ff, { metalness: .1 }), pale = mat(0xdff5ff), tip = FLAT(0xbfeaff), gd = GOLD();
    for (const s of [-1, 1]) { const w = mv(grp(G), 9, [0, 0, 0]); w.position.set(s * .55, -.1, -1.16); for (let i = 0; i < 6; i++) { const a = (.18 + i * .31) , l = [2.5, 2.75, 2.5, 2.05, 1.6, 1.15][i], o = grp(w); o.rotation.z = -s * a; const c = add(new T.OctahedronGeometry(1), i % 2 ? pale : ic, o, 0, l * .56, -i * .03); c.scale.set(.25, l * .48, .11); const t = add(new T.OctahedronGeometry(1), tip, o, 0, l * 1.03, -i * .03); t.scale.set(.06, .13, .06); } ball(w, gd, 0, 0, .05, .2, .2, .12, 14); }
    const { g, at } = mantle(G, -1.28, 0xf2f8ff, 0x6fb6f4, .66, 1.36, 1.02); for (const [t, u, s] of [[0, .5, .24], [-.8, .7, .15], [.8, .7, .15], [-1.3, .45, .11], [1.3, .45, .11]]) { const o = grp(g); o.position.set(...at(Math.PI + t, u, .05)); o.rotation.y = Math.PI + t; for (let i = 0; i < 3; i++) { const b = add(new T.BoxGeometry(s * .18, s * 2, .03), mat(0x3f8fe8), o); b.rotation.z = i * Math.PI / 3; } }
  },
  thunder: G => { // 雷神鼓環：七面小鼓圍成一圈
    const gd = GOLD(), red = mat(0xd8342e), skin = mat(0xfff0d2), yl = FLAT(0xffe04a), h = grp(G); h.position.set(0, .2, -1.15); tap(h, Array.from({ length: 13 }, (_, i) => { const a = (i / 12 - .5) * 4.3; return [Math.sin(a) * 1.72, Math.cos(a) * 1.72, 0]; }), () => .07, gd, 1, null, 50, 7);
    for (let i = 0; i < 7; i++) { const a = (i / 6 - .5) * 4.3, o = grp(h); o.position.set(Math.sin(a) * 1.76, Math.cos(a) * 1.76, .05); const c = add(new T.CylinderGeometry(.36, .36, .32, 20), red, o); c.rotation.x = Math.PI / 2; for (const z of [-.165, .165]) { const d = add(new T.CylinderGeometry(.31, .31, .03, 20), skin, o, 0, 0, z); d.rotation.x = Math.PI / 2; add(new T.TorusGeometry(.345, .05, 6, 22), gd, o, 0, 0, z); for (let j = 0; j < 3; j++) ball(o, mat(0x7a3ae0), Math.cos(j * 2.094 + 1.57) * .1, Math.sin(j * 2.094 + 1.57) * .1, z * 1.1, .085, .085, .02, 9); } }
    const bolt = (p, x, y, z, s, ry) => { const q = new T.Shape; [[.12, .5], [-.24, -.06], [-.02, -.06], [-.14, -.56], [.26, .1], [.04, .1], [.28, .5]].forEach((a, i) => q[i ? 'lineTo' : 'moveTo'](a[0] * s, a[1] * s)); const e = new T.ExtrudeGeometry(q, { depth: .05, bevelEnabled: false }); const o = add(e, yl, p, x, y, z); o.rotation.y = ry; };
    const { g, at } = mantle(G, -.95, 0x45208f, 0xffc93a, .68, 1.34, 1.1); for (const [t, u, s] of [[0, .52, .5], [-.85, .6, .34], [.85, .6, .34]]) bolt(g, ...at(Math.PI + t, u, .06), s, Math.PI + t);
  },
  lion: G => { // 彩球錦衣：頭後大紅花、飄帶、抱一顆繡球
    const gd = GOLD(), red = mat(0xe02430), pk = mat(0xff7aa8), C = [0xffc22e, 0x18b8a0, 0xff6ab0, 0xfff4e2].map(c => mat(c));
    for (const s of [-1, 1]) { const o = grp(G); o.position.set(s * 1.28, 1.02, -.2); for (let k = 0; k < 2; k++) for (let i = 0; i < 7; i++) { const a = i / 7 * 6.2832 + k * .45, q = k ? .2 : .36; ball(o, k ? pk : red, Math.cos(a) * q, Math.sin(a) * q, k * .14, k ? .15 : .21, k ? .15 : .21, .12, 10); } ball(o, gd, 0, 0, .28, .13, .13, .1, 12);
      for (const [x, y, c] of [[.55, -1.0, red], [.95, -.55, C[0]]]) tap(mv(grp(G), 6, [s * 1.3, .9, -.35]), [[s * 1.3, .9, -.35], [s * (1.3 + x * .6), .9 + y * .4, -.6], [s * (1.25 + x), .9 + y, -.55], [s * (1.2 + x * 1.35), .9 + y * 1.5, -.75]], u => .06 + .12 * u, c, .25, null, 16, 7); }
    { const o = grp(G); o.position.set(.98, -1.42, 1.0); ball(o, red, 0, 0, 0, .46, .46, .46, 22); for (let i = 0; i < 3; i++) { const t = add(new T.TorusGeometry(.462, .04, 6, 30), gd, o); t.rotation.set(i === 2 ? Math.PI / 2 : 0, i * Math.PI / 2, 0); } [[1, 1, 1], [-1, 1, 1], [1, -1, 1], [-1, -1, 1], [1, 1, -1], [-1, 1, -1]].forEach((d, i) => ball(o, C[i % 4], ...d.map(v => v * .262), .15, .15, .15, 10)); }
    const { g, at } = mantle(G, -1.0, 0x0f9a8c, 0xffc22e, .7, 1.36, 1.04); for (let i = 0; i <= 10; i++) ball(g, C[i % 4], ...at(Math.PI - 1.66 + i * .332, 1, .02), .15, .15, .15, 10); for (const [t, u] of [[0, .45], [-.7, .62], [.7, .62]]) { const o = add(palStar(t ? .15 : .24, .05, 8), gd, g, ...at(Math.PI + t, u, .06)); o.rotation.y = Math.PI + t; }
  },
  dragon: G => { // 龍宮珠冠：頭頂龍珠、背後兩道浪、珍珠披風
    const gd = GOLD(), wh = mat(0xf4ffff), b1 = mat(0x1f7fd8), b2 = mat(0x5fd0f0), co = mat(0xff8068), pe = mat(0xfff2f6), glow = FLAT(0x9ff6ff);
    for (const s of [-1, 1]) for (const [r, m, z, w] of [[1, b1, -1.25, .3], [.78, b2, -1.12, .22]]) { const P = [[s * .3, -1.0, z], [s * 1.5 * r, -.72, z], [s * 2.15 * r, .35, z], [s * 1.95 * r, 1.45 * r + .1, z], [s * 1.3 * r, 1.75 * r + .05, z], [s * 1.02 * r, 1.35 * r, z], [s * 1.28 * r, 1.12 * r, z]]; tap(G, P, u => w * Math.sin(Math.PI * Math.min(1, u * .86 + .1)) + .02, m, .5, (u, a) => lerpc(m.color.getHex(), 0xffffff, u > .8 ? .75 : .2 * Math.max(0, Math.sin(a))), 34, 9); for (let i = 0; i < 3; i++) ball(G, wh, s * (1.0 + i * .32) * r, (1.9 - i * .12) * r + .12, z, .13 - i * .02, .13 - i * .02, .1, 9); }
    { const o = grp(G); o.position.set(0, 1.9, .1); ball(o, pe, 0, 0, 0, .3, .3, .3, 20); ball(o, glow, 0, 0, .06, .24, .24, .26, 16); for (let i = 0; i < 5; i++) { const a = (i / 4 - .5) * 2.6; tap(o, [[Math.sin(a) * .28, -Math.cos(a) * -.24, -.05], [Math.sin(a) * .5, Math.cos(a) * .5, -.08], [Math.sin(a + .25) * .66, Math.cos(a + .25) * .68, -.1]], u => .075 * (1 - u), i % 2 ? co : gd, .6, null, 7, 6); } const c = add(new T.CylinderGeometry(.26, .4, .22, 18), gd, o, 0, -.4, 0); c.scale.z = .8; for (let i = 0; i < 5; i++) { const a = (i / 4 - .5) * 2; ball(o, pe, Math.sin(a) * .38, -.4, Math.cos(a) * .32, .08, .08, .08, 8); } }
    const { g, at } = mantle(G, -.92, 0x1668b8, 0x8ff0e4, .68, 1.34, 1.1); for (let i = 0; i <= 10; i++) ball(g, pe, ...at(Math.PI - 1.66 + i * .332, 1, .03), .1, .1, .1, 9); for (let k = 0; k < 2; k++) for (let i = 0; i < 5 - k; i++) { const t = (i - (4 - k) / 2) * .58, p = at(Math.PI + t, .42 + k * .3, .04), o = add(new T.TorusGeometry(.17, .032, 5, 14, Math.PI), k ? wh : b2, g, ...p); o.rotation.y = Math.PI + t; }
  },
  cedar: G => { // 花開神木：滿樹櫻花、紅綵帶、蝴蝶、葉子披風
    const gd = GOLD(), red = mat(0xd82832), pk = [mat(0xffa8c4), mat(0xffd0de)], yl = mat(0xffd84a), leaf = mat(0x4f9f48);
    const flower = (p, x, y, z, s, k, q) => { const o = grp(p); o.position.set(x, y, z); if (q) o.lookAt(q); for (let i = 0; i < 5; i++) { const a = i * 1.2566; ball(o, pk[k], Math.cos(a) * s, Math.sin(a) * s, 0, s * .82, s * .82, s * .36, 8); } ball(o, yl, 0, 0, s * .3, s * .42, s * .42, s * .36, 7); };
    for (const [x, y, z, s, k] of [[-.95, 1.5, .95, .17, 0], [-.4, 1.95, .95, .15, 1], [.2, 1.42, 1.22, .18, 0], [.85, 1.75, .8, .17, 1], [.35, 2.35, .62, .15, 0], [-.3, 2.62, .35, .13, 1], [1.25, 1.35, .45, .15, 0], [-1.3, 1.28, .35, .14, 1], [-.7, 1.9, -.75, .17, 0], [.5, 2.1, -.75, .17, 1], [0, 1.5, -1.2, .18, 0], [1.0, 1.5, -.65, .15, 0]]) { const q = v3(x, y, z); flower(G, x, y, z, s, k, v3(x * 2, 1.5 + (y - 1.5) * 2, z * 2.2)); }
    { tap(G, Array.from({ length: 17 }, (_, i) => { const a = Math.PI + (i / 16 - .5) * 4.1; return [Math.sin(a) * 1.25, -.76, Math.cos(a) * 1.25]; }), () => .13, red, .8, null, 44, 8); for (const s of [-1, 1]) { ball(G, red, s * .3, -.72, -1.2, .32, .21, .13, 14).rotation.z = s * .3; tap(mv(grp(G), 6, [s * .1, -.8, -1.22]), [[s * .1, -.8, -1.24], [s * .32, -1.2, -1.42], [s * .42, -1.75, -1.5]], u => .09 + .1 * u, red, .25, null, 12, 7); } ball(G, gd, 0, -.74, -1.3, .15, .15, .12, 12); }
    for (const [x, y, z, r, c] of [[-1.95, 1.75, .35, .5, 0xffc94a], [1.9, 2.1, .1, -.5, 0x7ad4ff]]) { const o = grp(G); o.position.set(x, y, z); o.rotation.set(-.2, r, r * .4); for (const s of [-1, 1]) { ball(o, mat(c), s * .2, .1, 0, .2, .17, .03, 10).rotation.z = s * .5; ball(o, mat(c), s * .15, -.12, 0, .13, .12, .03, 9); } ball(o, mat(0x4a2a1a), 0, 0, .02, .04, .2, .04, 8); }
    const { g, at } = mantle(G, -1.02, 0x2f7d46, 0xa8d86a, .68, 1.32, 1.02); for (let k = 0; k < 2; k++) for (let i = 0; i < 7 - k; i++) { const t = (i - (6 - k) / 2) * .48, o = ball(g, k ? leaf : mat(0x86c85a), ...at(Math.PI + t, .5 + k * .36, .03), .17, .26, .05, 10); o.rotation.y = Math.PI + t; } flower(g, ...at(Math.PI, .24, .08), .13, 1, v3(0, -1.3, -9));
  }
});
const dressed = (G, k) => { LOOKS[k](G); return G; };
// 同行版使用獨立的眼睛與短手腳。首領沿用原造型。
function companion(G,k) {
  const [base,accent,iris,y] = {
    rabbit:[0xffefcd,0xe84149,0xbf5522,-1.20], king:[0xffdcb0,0xce232e,0xae3819,-1.48],
    ice:[0xd6f3ff,0x5892ec,0x2897ea,-1.64], thunder:[0xeadbff,0xa04df6,0xb761ff,-1.31],
    lion:[0xffecd0,0xe63725,0xc94813,-1.36], dragon:[0x80eade,0x1caaa7,0x188fc9,-1.28],
    cedar:[0xd98653,0x589442,0x4c9c4e,-1.33], fort:[0xffcc86,0xbe2330,0xbd381d,-1.31]
  }[k];
  const cream=mat(base),coat=mat(accent),gold=GOLD();
  const small=['lion','dragon','cedar','fort'].includes(k);
  for (const o of [...G.children]) {
    if (o.userData.f?.k===6 && o.geometry?.type==='LatheGeometry' && !o.position.x) G.remove(o);
    if (o.userData.f?.k===1) {
      o.clear();
      if (small) o.translateZ(.035);
      const s=small?1.06:k==='king'?1.01:1.25;
      const pupil=mv(grp(o),2);
      ball(o,mat(0x281127),0,0,0,.19*s,.223*s,.062*s,26);
      ball(pupil,mat(iris),0,-.076*s,.036*s,.147*s,.119*s,.031*s,20);
      ball(pupil,mat(0x311427),0,.028*s,.059*s,.139*s,.154*s,.022*s,20);
      ball(pupil,FLAT(0xffffff),-.064*s,.091*s,.085*s,.058*s,.063*s,.021*s,14);
      ball(pupil,FLAT(0xffe4af),.079*s,-.087*s,.083*s,.027*s,.028*s,.011*s,10);
    }
    if (o.userData.f?.k===3) {o.scale.setScalar(.85);o.position.z+=.022;}
    if (k==='rabbit' && o.isMesh && o.position.y===-.82) G.remove(o);
    if (k==='fort' && o.userData.f?.k===5) o.scale.y=.77;
  }
  // 圓肚、前襟和腳掌，讓轉身時仍有完整輪廓。
  ball(G,coat,0,y+.07,0,.67,.61,.59,24);
  ball(G,cream,0,y-.02,.25,.51,.5,.42,22);
  for (const a of [-1,1]) {
    const foot=grp(G);
    foot.position.set(a*.38,y-.35,.39);
    foot.rotation.set(-.23,a*.36,-a*.19);
    ball(foot,cream,0,0,0,.28,.29,.32);
    ball(foot,mat(0xff9894),0,-.035,.29,.12,.095,.036,14);
    for(const j of [-1,0,1]) ball(foot,mat(0xffa7a2),j*.102,.104-.028*Math.abs(j),.269,.039,.046,.035,10);
    if (k!=='thunder') {
      const arm=mv(grp(G),5);
      arm.position.set(a*.69,y+.25,.51);
      arm.rotation.z=a*.42;
      ball(arm,coat,0,0,0,.26,.35,.26);
      ball(arm,cream,0,-.13,.15,.26,.25,.24);
    }
  }
  const band=add(new T.TorusGeometry(.62,.098,10,38),coat,G,0,y+.265,0);
  band.rotation.x=Math.PI/2;
  const bell=mv(grp(G),6);
  bell.position.set(0,y+.2,.72);
  ball(bell,gold,0,0,0,.172,.177,.172,20);
  ball(bell,mat(0x743223),0,-.043,.166,.035,.035,.015,10);
  if(k==='rabbit') ball(G,cream,0,y,-.63,.27);
  return G;
}
export const make = {
  kingBud: lazy(() => companion(king(false),"king"), {rough:.43}),
  feng: lazy(() => feng(), { rough: .95, env: .42, side: T.DoubleSide }), arm: lazy(() => arm(), { rough: .95, env: .42 }), scarf: lazy(() => scarf(), { rough: .7, side: T.DoubleSide, wave: 1 }), king: lazy(() => king(true), { rough: .4 }), kingHappy: lazy(() => king(false), { rough: .4 }), rabbit: lazy(() => companion(rabbit(),"rabbit"), { rough: .55 }),
  cloud: lazy(() => cloud(), { rough: .9 }), bad: lazy(() => bad(), { rough: .4 }), cracker: lazy(() => cracker(), { rough: .45 }), sky: lazy(() => skylan()), fire: lazy(() => fire()), queen: lazy(() => queen(0), { rough: .5 }), queenHappy: lazy(() => queen(1), { rough: .5 }), queenBud: lazy(() => companion(queen(2),"ice"), { rough: .5 }), snow: lazy(snow, { rough: .85 }), frost: lazy(frost, { rough: .35 }), spike: lazy(spike, { rough: .2 }), thunder: lazy(() => thunder(0), { rough: .45 }), thunderHappy: lazy(() => thunder(1), { rough: .45 }), thunderBud: lazy(() => companion(thunder(2),"thunder"), { rough: .45 }), drum: lazy(drumMon, { rough: .6 }), spark: lazy(spark, { rough: .35 }),
  lion: lazy(() => lion(0), { rough: .55 }), lionHappy: lazy(() => lion(1), { rough: .55 }), lionBud: lazy(() => companion(lion(2),"lion"), { rough: .55 }), marble: lazy(marble, { rough: .2, env: .5 }), steam: lazy(steamer, { rough: .7 }), pom: lazy(pomBall, { rough: .5 }),
  fort: lazy(() => fortK(0), { rough: .5 }), fortHappy: lazy(() => fortK(1), { rough: .5 }), fortBud: lazy(() => companion(fortK(2),"fort"), { rough: .5 }), helm: lazy(helmet, { rough: .4 }), bee: lazy(bee, { rough: .5 }), fortb: lazy(fortb, { rough: .6 }), rocketM: lazy(rocketM, { rough: .5 }),
  cedar: lazy(() => cedar(0), { rough: .7 }), cedarHappy: lazy(() => cedar(1), { rough: .7 }), cedarBud: lazy(() => companion(cedar(2),"cedar"), { rough: .7 }), glider: lazy(glider, { rough: .75, side: T.DoubleSide }), shroom: lazy(shroom, { rough: .6 }), cone: lazy(pinecone, { rough: .8 }), train: lazy(train, { rough: .45 }),
  dragon: lazy(() => dragon(0), { rough: .4 }), dragonHappy: lazy(() => dragon(1), { rough: .4 }), dragonBud: lazy(() => companion(dragon(2),"dragon"), { rough: .4 }), crab: lazy(crab, { rough: .45 }), puff: lazy(puffer, { rough: .5 }),
  cart0: lazy(cart(0), { rough: .75 }), cart1: lazy(cart(1), { rough: .75 }), cart2: lazy(cart(2), { rough: .75 }), cart3: lazy(cart(3), { rough: .75 }), crate: lazy(crateB, { rough: .8 }), lampB: lazy(lampB, { rough: .7 }), boomB: lazy(boomB, { rough: .5 })
};
for (const [k, f, rough] of [['rabbit', () => rabbit(), .55], ['king', () => king(false), .43], ['ice', () => queen(2), .5], ['thunder', () => thunder(2), .45], ['lion', () => lion(2), .55], ['dragon', () => dragon(2), .4], ['cedar', () => cedar(2), .7], ['fort', () => fortK(2), .5]]) make[k + '5'] = lazy(() => dressed(companion(f(), k), k), { rough });
make.fengHat = lazy(() => feng(true), { rough: .95, env: .42, side: T.DoubleSide });
for (const [n, L, o] of [['hat', hats, { rough: .6 }], ['fan', fans, { rough: .5, side: T.DoubleSide }], ['charm', charms, { rough: .4 }], ['cape', capes, { rough: .75, side: T.DoubleSide, wave: 1 }]]) L.forEach((_, i) => { make[n + (i > 9 ? 'a' : i)] = lazy(gearG(L, i), o); });

/* ---------- 新主角：炭炭、雨雨、咚咚 ----------
   頭的中心和大小跟小風差不多，帽子、披風、扇子、吊飾才能共用。bare：戴帽子時拿掉頭頂的東西 */
const feet = (G, m, m2) => { for (const s of [-1, 1]) { ball(G, m, s * .32, -.36, .14, .25, .2, .33, 16); ball(G, m2, s * .32, -.47, .18, .26, .09, .34, 14); } };
const sash = (G, y, r, m, q = .13) => { const t = add(new T.TorusGeometry(r, q, 10, 30), m, G, 0, y, .04); t.rotation.x = Math.PI / 2; return t; };

// 炭炭：圓滾滾的木炭，裂縫透著火光，頭上一把火，綁頭巾
const tan = bare => {
  const G = new T.Group, HI = 0x5c4148, LO = 0x24182a, hot = FLAT(0xff8a24), hot2 = FLAT(0xffc848), red = mat(0xd8352a), wh = mat(0xfff0dc);
  const h = fluff(G, puffs(15, .66, .56, 1.02, 1.12, .84, .9), 0, 1.55, 0, 1, 16, HI, LO, 52);
  const bd = fluff(G, puffs(10, .36, .36, .6, 1.08, .92, .95), 0, .34, 0, 1, 16, HI, LO, 34);
  // 暖色的臉
  const fc = ball(G, mat(0xffd2a0), 0, 1.42, .62, .98, .72, .72, 30), ff = d => { for (let t = 2; t > 0; t -= .01) { const x = d.x * t, y = d.y * t + .13, z = d.z * t - .62; if (x * x / .9604 + y * y / .5184 + z * z / .5184 < 1) return Math.max(t, h.f(d)); } return h.f(d); };
  for (const s of [-1, 1]) {
    eye(h, ff, s * .32, .0, 1.1, 0xd8481c); blush(h, ff, s * .56, -.2, 1.05, 0xff8a5c);
    tap(on(mv(grp(h), 4), ff, s * .33, .235, .02), [[-.17, -s * .05, 0], [0, .015, .03], [.17, s * .05, 0]], u => .05 * Math.sin(Math.PI * (u * .8 + .1)) + .012, mat(0x4a1c14));
    // 裂縫：沿著表面走的亮線
    for (const L of [[[.98, .34], [1.16, .14], [1.02, -.1], [1.24, -.34], [1.1, -.6]], [[1.16, .14], [1.42, .2], [1.6, .02], [1.9, .1]], [[1.24, -.34], [1.5, -.42], [1.7, -.3]], [[2.1, .5], [2.35, .2], [2.2, -.1], [2.5, -.3]], [[.1, 1.0], [.5, .92], [.62, .72]]]) tap(h, L.map(([a, b]) => { const d = v3(Math.sin(s * a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)); return d.multiplyScalar(h.f(d) + .004).toArray(); }), u => .05 * Math.sin(Math.PI * (u * .86 + .07)) + .01, hot, 1, null, 14, 5);
    for (const L of [[[.3, .2], [.52, -.02], [.4, -.24], [.66, -.42]], [[.52, -.02], [.95, .06], [1.2, -.12]]]) tap(G, L.map(([a, b]) => { const d = v3(Math.sin(s * a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)); return d.multiplyScalar(bd.f(d) + .004).add(v3(0, .34, 0)).toArray(); }), u => .042 * Math.sin(Math.PI * (u * .86 + .07)) + .008, hot, 1, null, 12, 5);
  }
  mouth(h, ff, 0, -.19, .86); ball(on(grp(h), ff, .1, -.165, .035), wh, 0, 0, 0, .035, .055, .02, 8);
  // 頭巾：紅白相間，後面打結
  const band = []; for (let i = 0; i <= 24; i++) { const a = i / 24 * 6.2832, d = v3(Math.sin(a) * Math.cos(.52), Math.sin(.52), Math.cos(a) * Math.cos(.52)); band.push(d.multiplyScalar(h.f(d) + .015).toArray()); }
  tap(h, band, () => .125, red, .55, (u, a) => new T.Color(Math.floor(u * 16) % 4 === 0 ? 0xfff0dc : 0xd8352a), 80, 8);
  for (const [a, b] of [[.5, .25], [-.15, -.35]]) tap(G, [[.1, 2.12, -.98], [.42 * Math.sign(a), 2.16 + b * .3, -1.28], [.75 * Math.sign(a), 1.95 + b * .6, -1.42], [1.02 * Math.sign(a), 2.02 + b, -1.5]], u => .07 + .13 * u, red, .3); ball(G, red, 0, 2.12, -1.02, .17);
  if (!bare) { for (const [x, z, s, a] of [[0, .05, 1.15, .0], [-.42, -.02, .72, .25], [.42, -.04, .78, -.2], [.1, -.42, .8, 0]]) flame(G, x, 2.32 - Math.abs(x) * .42, z, s, 0xff6a1c, 0xffd25a); }
  sash(G, .74, .66, red, .13); ball(G, GOLD(), 0, .66, .78, .15); feet(G, mat(0x4a3038), hot); return G;
};
const tanArm = () => { const G = new T.Group; fluff(G, puffs(8, .2, .2, .25, 1, .9, 1), 0, 0, 0, 1.12, 18, 0x6b4a4c, 0x2a1a2c, 22); for (const x of [-.13, 0, .13]) ball(G, FLAT(0xff8a24), x, .1, .36, .055, .075, .06, 8); sash(G, 0, .25, mat(0xfff0dc), .055).position.set(0, -.02, -.12); return G; };

// 油紙傘：雨雨背著的，也是她的絕招
const umbrella = (U, [cA, cB, cC, cD] = [0xf0604e, 0xfff0d0, 0x7a2430, 0xa83a34], plain = 0) => {
  const wood = mat(0x8a5530), cream = PAPER(cB, 1), coral = PAPER(cA, 1);
 
  const cone = (r0, r1, y0, y1, m) => { const N = 48, a = []; const L = new T.LatheGeometry([[r0, y0], [r1, y1]].map(p => new T.Vector2(...p)), N); return add(L, m, U); };
  const Y = r => .62 - .3 * r * r / 2.4; let r0 = .001; for (const [r1, m] of [[.34, mat(cC)], [.82, coral], [1.0, cream], [1.5, coral], [1.62, mat(cC)]]) { cone(r1, r0, Y(r1), Y(r0), m); const N2 = 1; cone(r0, r1, Y(r0) - .025 * N2, Y(r1) - .025 * N2, m); r0 = r1; }
  for (let i = 0; i < 16; i++) { const a = i / 16 * 6.2832; tap(U, [[Math.sin(a) * .1, Y(.1) + .012, Math.cos(a) * .1], [Math.sin(a) * .85, Y(.85) + .012, Math.cos(a) * .85], [Math.sin(a) * 1.62, Y(1.62) + .012, Math.cos(a) * 1.62]], () => .016, mat(cD), 1, null, 6, 4); tap(U, [[Math.sin(a) * .08, .3, Math.cos(a) * .08], [Math.sin(a) * .8, Y(.8) - .06, Math.cos(a) * .8], [Math.sin(a) * 1.6, Y(1.6) - .04, Math.cos(a) * 1.6]], () => .02, wood, 1, null, 6, 4); }
  if (!plain) for (const [a, r] of [[.5, 1.24], [2.6, 1.24], [4.7, 1.24]]) { for (let i = 0; i < 5; i++) { const t = i / 5 * 6.2832; ball(U, cream, Math.sin(a) * r + Math.sin(t) * .11, Y(r) + .03, Math.cos(a) * r + Math.cos(t) * .11, .085, .02, .085, 8); } ball(U, mat(0xffc84a), Math.sin(a) * r, Y(r) + .05, Math.cos(a) * r, .05, .03, .05, 8); }
  add(new T.CylinderGeometry(.045, .045, 2.5, 10), wood, U, 0, -.55, 0); ball(U, GOLD(), 0, .72, 0, .09, .13, .09, 10);
};
// 雨雨：水滴精靈，背一把紅色油紙傘
const yu = bare => {
  const G = new T.Group, HI = 0xc4f1ff, LO = 0x2c8fd0, wood = mat(0x8a5530), cream = PAPER(0xfff0d0, 1), coral = PAPER(0xf0604e, 1);
  const wet = (u, a) => lerpc(0x9fe4ff, 0x1f86cc, .15 + .75 * u + .16 * Math.sin(a * 2));
  const h = fluff(G, puffs(22, .5, .72, 1.08, 1.06, .92, .94), 0, 1.55, 0, 1, 12, HI, LO, 56);
  for (const s of [-1, 1]) {
    eye(h, h.f, s * .34, .0, 1.14, 0x2f7fc4); blush(h, h.f, s * .62, -.22, 1.08, 0xffa8b4);
    // 垂在兩邊的水滴髮束
    tap(G, [[s * .62, 2.34, .5], [s * 1.12, 2.02, .5], [s * 1.34, 1.45, .36], [s * 1.2, .92, .3]], u => .24 * Math.pow(Math.sin(Math.PI * (u * .72 + .2)), .8) + .02, mat(0xffffff), .8, wet, 24, 12);
    ball(G, cream, s * 1.13, .98, .4, .12);
  }
  // 瀏海
  for (const [a, b, c] of [[-.55, -.62, .2], [-.08, -.3, .24], [.4, .52, .22]]) tap(G, [[a * .3, 2.5, .5], [a * .9, 2.42, .86], [b, 2.02, 1.06]], u => c * Math.pow(1 - u, .55) + .015, mat(0xffffff), .7, wet, 18, 12);
  mouth(h, h.f, 0, -.18, .6);
  if (!bare) tap(G, [[0, 2.38, .1], [-.04, 2.8, .04], [.1, 3.14, -.02], [.4, 3.28, -.06], [.54, 3.06, -.04]], u => .42 * Math.pow(1 - u, .75) + .03, mat(0xffffff), 1, wet, 30, 14);
  // 身體像一件小斗篷裙
  const g = new T.LatheGeometry([[0, .95], [.34, .92], [.52, .66], [.72, .2], [.92, -.2], [.84, -.3], [0, -.24]].map(a => new T.Vector2(...a)), 40), q = g.attributes.position; for (let i = 0; i < q.count; i++) { const x = q.getX(i), z = q.getZ(i), y = q.getY(i), k = 1 + .07 * Math.sin(Math.atan2(z, x) * 8) * Math.max(0, .7 - y); q.setX(i, x * k); q.setZ(i, z * k); } g.computeVertexNormals(); add(g, mat(0x57b8e4), G);
  sash(G, -.2, .88, cream, .05); sash(G, .82, .52, cream, .13); for (const s of [-1, 1]) { const b = ball(G, coral, s * .24, .74, .68, .22, .14, .08, 14); b.rotation.z = s * .35; } ball(G, GOLD(), 0, .74, .74, .1);
  // 油紙傘：斜背在後面，當成頭後面的一輪花
  return G;
};
const yuArm = () => { const G = new T.Group; fluff(G, puffs(8, .14, .18, .24), 0, 0, 0, 1.02, 14, 0xc4f1ff, 0x3f9fd8, 22); const c = add(new T.CylinderGeometry(.2, .3, .22, 18), mat(0x57b8e4), G, 0, -.02, -.2); c.rotation.x = Math.PI / 2; return G; };

// 咚咚：臉就是鼓面的小紅鼓，綁兩顆丸子
const dong = bare => {
  const G = new T.Group, red = mat(0xd42c2c), dk = mat(0x8e1a26), g = GOLD(), skin = mat(0xffe6bc), navy = mat(0x2f3f86), RX = 1.2, FZ = .82;
  const h = grp(G); h.position.set(0, 1.55, 0);
  const brl = new T.LatheGeometry([[.98, -.8], [1.16, -.62], [1.27, -.25], [1.29, .05], [1.24, .42], [1.13, .7]].map(a => new T.Vector2(...a)), 52); brl.rotateX(Math.PI / 2); add(brl, red, h);
  // 鼓面微微鼓起來
  const f = d => { const r = Math.hypot(d.x, d.y); for (let t = 2; t > 0; t -= .005) if (d.z * t < FZ + .1 * (1 - (r * t / 1.1) ** 2) && r * t < 1.27) return t; return 1; };
  const dome = z => { const p = []; for (let i = 0; i <= 10; i++) { const r = 1.1 * (1 - i / 10); p.push(new T.Vector2(Math.max(r, .0001), z + .1 * (1 - (r / 1.1) ** 2))); } const q = new T.LatheGeometry(p, 48); q.rotateX(Math.PI / 2); return q; };
  add(dome(FZ), skin, h); const bk = dome(.74); bk.rotateY(Math.PI); bk.scale(.9, .9, 1); add(bk, skin, h);
  for (const [z, r, q] of [[.76, 1.13, .095], [-.76, 1.0, .085]]) add(new T.TorusGeometry(r, q, 10, 48), dk, h, 0, 0, z);
  for (let i = 0; i < 20; i++) { const a = (i + .5) / 20 * 6.2832; ball(h, g, Math.sin(a) * 1.21, Math.cos(a) * 1.21, .6, .062, .062, .062, 8); ball(h, g, Math.sin(a) * 1.1, Math.cos(a) * 1.1, -.64, .055, .055, .055, 8); }
  for (const s of [-1, 1]) {
    eye(h, f, s * .4, .06, 1.16, 0x8a4a20); blush(h, f, s * .68, -.2, 1.15, 0xff8e80);
    tap(on(mv(grp(h), 4), f, s * .4, .4, .03), [[-.13, -.02, 0], [0, .04, .02], [.13, -.02, 0]], u => .055 * Math.sin(Math.PI * (u * .8 + .1)) + .01, mat(0x5a2418));
    // 側面的金環
    ball(h, g, s * 1.27, 0, 0, .09, .16, .16, 12); add(new T.TorusGeometry(.17, .045, 8, 20), g, h, s * 1.35, -.18, 0).rotation.y = Math.PI / 2; tassel(h, s * 1.36, -.34, 0, .5, mat(0xffb92e));
    if (!bare) { ball(G, mat(0x3a2438), s * .66, 2.78, -.08, .36, .33, .34, 18); sash(G, 2.6, .24, mat(0xffc040), .07).position.set(s * .6, 2.58, -.08); }
  }
  // 額頭的漩渦紋
  tap(h, spir(0, .72, .15, 1.5, 0, 1, FZ + .075, .85), () => .024, red, 1, null, 26, 5);
  mouth(h, f, 0, -.24, .95);
  fluff(G, puffs(10, .3, .34, .56, 1.05, .95, .95), 0, .36, 0, 1, 24, 0x5168bc, 0x26326e, 34); sash(G, .16, .67, mat(0xffc040), .085); sash(G, .74, .56, mat(0xfff0dc), .11);
  for (const s of [-1, 1]) tap(G, [[s * .1, .78, .6], [s * .2, .5, .7], [s * .12, .18, .72]], () => .035, mat(0xffc040), 1, null, 10, 5); ball(G, g, 0, .14, .72, .13, .13, .08, 12);
  feet(G, navy, mat(0xfff0dc)); return G;
};
const dongArm = () => { const G = new T.Group; ball(G, mat(0xffe0b8), 0, 0, 0, .25, .24, .25, 18); const c = add(new T.CylinderGeometry(.21, .3, .24, 18), mat(0x3a4c9c), G, 0, -.03, -.22); c.rotation.x = Math.PI / 2; return G; };
// 雨雨空手時背著的傘、咚咚空手時的鼓棒（拿武器時會換掉）
const yuBack = () => { const G = new T.Group;const U = grp(G); U.position.set(.42, 2.12, -1.02); U.rotation.set(-1.2, 0, -.34); U.scale.setScalar(1.12); umbrella(U); return G; };
const drumStick = (c = 0xe0332c, w = 0xd89a58) => { const G = new T.Group, st = grp(G); st.rotation.set(.35, 0, 0); add(new T.CylinderGeometry(.055, .07, 1.15, 10), mat(w), st, 0, .42, .06); if (c != null) ball(st, mat(c), 0, 1.02, .06, .17, .19, .17, 14); add(new T.TorusGeometry(.075, .03, 6, 14), GOLD(), st, 0, .8, .06).rotation.x = Math.PI / 2; G.st = st; return G; };
/* 同一件武器，每個主角拿起來不一樣：炭炭是鎚子、雨雨是傘、咚咚是鼓棒。
   色盤：[主色, 第二色, 邊, 線, 發光]。每把都有自己的裝飾 */
const WC = [[0x8fc060, 0xf4ecd0, 0x3f7a3a, 0x4a7a3a, 0xe8ffb0], [0x3a3478, 0xa89aff, 0x1c1844, 0x6a5cd0, 0xb8a0ff], [0xff5a24, 0xffd880, 0x8e1a16, 0xf2ab2c, 0xffd860], [0x3a9cec, 0xc8ecff, 0x1f5cb0, 0xd8f4ff, 0xe8fbff], [0x7a3ed8, 0xffdc50, 0x35186e, 0xffd23a, 0xffe860], [0x3fae4e, 0xc8f090, 0x1f6a34, 0x2a7a3a, 0xd8ff90], [0x2a3ea0, 0xfff0b0, 0x161c54, 0x9ac8ff, 0xfff2b8], [0xf02432, 0xffd8d0, 0x9a1420, 0xffb0a0, 0xffe0d8], [0x1f9aa8, 0xffd0b0, 0x12586e, 0xb8fff0, 0xb8fff0], [0x9a5c34, 0x8fd070, 0x5a3424, 0x72c060, 0xd8ffb0], [0xe0408a, 0xffe070, 0x6a1c50, 0xffb040, 0xfff0a0]];
const leafB = (p, x, y, z, s, m, rz = 0, rx = 0) => { const o = ball(p, m, x, y, z, s * .42, s, s * .14, 10); o.rotation.set(rx, 0, rz); return o; };
const starG = (() => { let g; return () => { if (!g) { const s = new T.Shape; for (let i = 0; i < 10; i++) { const a = i / 10 * 6.2832, r = i % 2 ? .42 : 1; i ? s.lineTo(Math.sin(a) * r, Math.cos(a) * r) : s.moveTo(0, 1); } g = new T.ExtrudeGeometry(s, { depth: .24, bevelEnabled: false }); g.translate(0, 0, -.12); } return g.clone(); }; })();
const star = (p, x, y, z, s, m, rx = 0) => { const o = add(starG(), m, p, x, y, z); o.scale.setScalar(s); o.rotation.x = rx; return o; };
const cresG = (r = 1) => { const s = new T.Shape; s.absarc(0, 0, r, .9, 5.38, false); s.absarc(r * .52, 0, r * .79, 4.82, 1.46, true); const g = new T.ExtrudeGeometry(s, { depth: r * .24, bevelEnabled: false, curveSegments: 18 }); g.translate(0, 0, -r * .12); return g; };
const cres = (p, x, y, z, s, m, rz = 0, rx = 0) => { const o = add(cresG(), m, p, x, y, z); o.scale.setScalar(s); o.rotation.set(rx, 0, rz); return o; };
// 煙火：一圈往外噴的亮線
const spray = (p, x, y, z, s, n = 18, C = [0xffe070, 0xff5a9a, 0x70d8ff, 0xffffff]) => { for (let i = 0; i < n; i++) { const k = 1 - 2 * (i + .5) / n, q = Math.sqrt(1 - k * k), a = i * 2.39996, L = s * (.8 + (i % 3) * .16), X = Math.cos(a) * q * L, Z = Math.sin(a) * q * L, Y = k * L; tap(p, [[x, y, z], [x + X, y + Y, z + Z]], u => s * .05 * (1 - u * .5), FLAT(C[i % C.length]), 1, null, 2, 4); const o = add(new T.OctahedronGeometry(s * .12), FLAT(C[(i + 1) % C.length]), p, x + X, y + Y, z + Z); o.rotation.set(i, i, 0); } ball(p, FLAT(0xfffbe0), x, y, z, s * .28, s * .28, s * .28, 10); };
const hammer = (G, i) => {
  const [a, b, c, d, e] = WC[i], g = GOLD(), h = grp(G); pole(G, i === 3 ? 0x5a7ab8 : i === 4 ? 0x3a2468 : 0x7a4a2a, -.62, .8, .085); ball(G, i === 4 ? mat(d) : g, 0, -.66, 0, .13, .11, .13, 10); for (const y of [-.35, .1]) add(new T.TorusGeometry(.095, .025, 6, 14), g, G, 0, y, 0).rotation.x = Math.PI / 2; h.position.set(0, 1.12, 0); h.rotation.z = Math.PI / 2;
  if (i === 2) { const L = [[0, -.62], [.4, -.62], [.55, -.34], [.61, 0], [.55, .34], [.4, .62], [0, .62]]; add(new T.LatheGeometry(L.map(q => new T.Vector2(...q)), 28), PAPER(a), h); for (let k = 0; k < 10; k++) { const q = k / 10 * 6.283, S = Math.sin(q), C = Math.cos(q); tap(h, [[S * .42, -.61, C * .42], [S * .625, 0, C * .625], [S * .42, .61, C * .42]], () => .024, g, 1, null, 8, 4); } for (const y of [-.65, .65]) { add(new T.CylinderGeometry(.44, .44, .13, 24), g, h, 0, y, 0); ball(h, FLAT(e), 0, y * 1.11, 0, .27, .03, .27, 14); } flame(G, 0, 1.68, 0, .42, 0xff6a1c, 0xffd25a); for (const s of [-1, 1]) tassel(mv(grp(G), 6, [s * .52, .6, 0]), s * .52, .56, 0, .3, mat(0xc8201c)); }
  else if (i === 3) { const A = PAPER(0x3aa4f8), B = PAPER(0xb8ecff), W = mat(0xf4fbff); gem(h, 0, 0, 0, .5, .74, A); gem(h, .1, .42, .12, .34, .5, B, .35); gem(h, -.12, -.42, .1, .34, .5, B, -.35); gem(h, .3, .1, -.18, .26, .44, B, -.7); gem(h, -.3, -.06, -.12, .24, .42, A, .8); for (let k = 0; k < 6; k++) { const q = k * 1.05; gem(h, Math.sin(q) * .42, (k % 2 ? .55 : -.55), Math.cos(q) * .3, .09, .24, B, k % 2 ? .3 : 2.8); } for (const z of [.44, -.44]) flake(G, 0, 1.12, z, .27, FLAT(0xf4fdff)); ball(G, W, 0, .74, 0, .2, .13, .2, 12); }
  else if (i === 4) { const M = mat(c, { metalness: .7 }), P = mat(a); add(new T.CylinderGeometry(.46, .46, .9, 8), P, h); for (const y of [-.52, .52]) { add(new T.CylinderGeometry(.56, .5, .2, 8), M, h, 0, y, 0).rotation.x = y > 0 ? Math.PI : 0; for (let k = 0; k < 6; k++) { const q = k * 1.047; const s = add(new T.ConeGeometry(.075, .22, 5), g, h, Math.sin(q) * .3, y * 1.36, Math.cos(q) * .3); if (y < 0) s.rotation.x = Math.PI; } } for (const z of [.5, -.5]) zap(G, 0, 1.12, z, .78, FLAT(b)); for (const s of [-1, 1]) zap(G, s * .1, 1.72, 0, .34, FLAT(e), s * .5); }
  else if (i === 7) { const R = PAPER(a), w = FLAT(e); for (const y of [-.5, 0, .5]) { const r = y ? .4 : .46; ball(h, R, 0, y, 0, r, r * .95, r, 20); ball(h, w, .16, y + .1, r * .82, .09, .07, .04, 8); } for (const y of [-.98, .98]) ball(h, g, 0, y * .98, 0, .1, .1, .1, 8); for (const y of [-.25, .25]) add(new T.TorusGeometry(.33, .04, 6, 22), mat(0xffe0a0), h, 0, y, 0).rotation.x = Math.PI / 2; for (const s of [-1, 1]) { const o = ball(G, mat(0x18b8a0), s * .2, .56, .08, .2, .12, .07, 10); o.rotation.z = s * .45; } ball(G, g, 0, .56, .12, .08, .08, .07, 8); leafB(G, .1, 1.72, 0, .2, mat(0x4a9a4a), -.5); }
  else if (i === 0) { const M = mat(a), D = mat(c), L = mat(0x4aa040); for (const [x, z] of [[0, .2], [.2, -.14], [-.2, -.14]]) { add(new T.CylinderGeometry(.235, .235, 1.3, 16), M, h, x, 0, z); for (const y of [-.62, -.2, .22, .62]) add(new T.TorusGeometry(.24, .035, 6, 18), D, h, x, y, z).rotation.x = Math.PI / 2; for (const y of [-.655, .655]) add(new T.CylinderGeometry(.17, .17, .02, 14), mat(b), h, x, y, z); } for (const y of [-.4, .4]) add(new T.TorusGeometry(.45, .045, 6, 26), mat(0xd8342c), h, 0, y, 0).rotation.x = Math.PI / 2; for (const [x, y, q] of [[.2, 1.72, -.6], [-.08, 1.8, .25], [-.36, 1.66, .9]]) leafB(G, x, y, 0, .3, L, q); tassel(mv(grp(G), 6, [.34, .7, .3]), .34, .68, .3, .3, mat(0xd8342c)); }
  else if (i === 1) { const S = mat(0x6a70a8, { metalness: .8 }), D = mat(a), P = FLAT(b); add(new T.CylinderGeometry(.4, .4, .82, 6), D, h); for (const y of [-.5, .5]) add(new T.CylinderGeometry(y > 0 ? .3 : .5, y > 0 ? .5 : .3, .24, 6), S, h, 0, y, 0); for (const y of [-.2, .2]) add(new T.TorusGeometry(.42, .03, 5, 6), P, h, 0, y, 0).rotation.x = Math.PI / 2; for (const z of [.42, -.42]) cres(G, .02, 1.12, z, .25, FLAT(0xffe890), 0); plate(G, [[-.2, 1.45], [-.1, 1.95], [0, 2.18], [.1, 1.95], [.2, 1.45]], S, .07); plate(G, [[-.05, 1.5], [0, 2.0], [.05, 1.5]], P, .13); tassel(mv(grp(G), 6, [0, -.74, 0]), 0, -.76, 0, .3, mat(d)); }
  else if (i === 5) { const M = mat(0x8a5a30), L = [mat(a), mat(0x5cc060)], V = mat(d); add(new T.CylinderGeometry(.34, .34, 1.1, 18), M, h); for (const y of [-1, 1]) for (let k = 0; k < 7; k++) { const q = k / 7 * 6.283, w = grp(h); w.rotation.y = q; const o = ball(w, L[k % 2], 0, y * .32, .42, .21, .44, .07, 12); o.rotation.x = -y * .22; tap(w, [[0, y * .02, .47], [0, y * .32, .5], [0, y * .7, .4]], () => .018, V, 1, null, 5, 4); } add(new T.TorusGeometry(.46, .06, 7, 26), g, h).rotation.x = Math.PI / 2; for (const y of [-.58, .58]) ball(h, mat(0xffd84a), 0, y, 0, .3, .1, .3, 14); for (const s of [-1, 1]) { const o = ball(G, L[0], s * .26, 1.78, 0, .13, .36, .04, 10); o.rotation.z = -s * .6; } }
  else if (i === 6) { const N = mat(a), F = FLAT(b), E = PAPER(d); add(new T.CylinderGeometry(.42, .42, .78, 26), N, h); for (const y of [-.46, .46]) { add(new T.CylinderGeometry(.54, .54, .13, 28), g, h, 0, y, 0); ball(h, F, 0, y * 1.13, 0, .4, .05, .4, 22); ball(h, mat(0xe8d088), .14, y * 1.2, .1, .1, .02, .1, 8); } for (const z of [.44, -.44]) cres(G, 0, 1.12, z, .27, F); for (let k = 0; k < 5; k++) { const q = (k - 2) * .42, w = grp(G); w.position.y = 1.12; w.rotation.z = -q; plate(w, [[-.12, .42], [.03, .82], [.14, .62], [.12, .42]], E, .06); } }
  else if (i === 8) { const S = mat(b), M = mat(a), P = PAPER(0xe8fff8), C = mat(0xff7a5a); ball(h, M, 0, 0, 0, .48, .5, .48, 22); for (const y of [-1, 1]) { for (let k = 0; k < 9; k++) { const q = k / 9 * 6.283, o = ball(h, k % 2 ? S : mat(0xfff0e0), Math.sin(q) * .27, y * .48, Math.cos(q) * .27, .15, .22, .15, 10); o.rotation.set(Math.cos(q) * .5 * y, 0, -Math.sin(q) * .5 * y); } ball(h, P, 0, y * .64, 0, .2, .2, .2, 16); } for (const x of [-.26, 0, .26]) plate(G, [[x - .07, 1.5], [x - .06, x ? 1.8 : 1.95], [x - .13, x ? 1.8 : 1.95], [x, x ? 2.1 : 2.3], [x + .13, x ? 1.8 : 1.95], [x + .06, x ? 1.8 : 1.95], [x + .07, 1.5]], g, .08); for (const z of [.44, -.44]) star(G, 0, 1.12, z, .2, C); }
  else if (i === 9) { const W = mat(a), D = mat(c), R = mat(0xf0d0a0), L = [mat(0x3f9a5a), mat(b)]; add(new T.CylinderGeometry(.46, .46, 1.2, 14), W, h); for (let k = 0; k < 9; k++) { const q = k / 9 * 6.283; tap(h, [[Math.sin(q) * .46, -.58, Math.cos(q) * .46], [Math.sin(q + .08) * .47, 0, Math.cos(q + .08) * .47], [Math.sin(q) * .46, .58, Math.cos(q) * .46]], () => .03, D, 1, null, 5, 4); } for (const y of [-.61, .61]) { add(new T.CylinderGeometry(.42, .42, .03, 22), R, h, 0, y, 0); for (const r of [.3, .17, .06]) add(new T.TorusGeometry(r, .018, 5, 20), W, h, 0, y * 1.035, 0).rotation.x = Math.PI / 2; } for (const [x, y, z, q] of [[-.34, 1.62, .1, .5], [-.12, 1.74, -.05, .1], [.12, 1.7, .1, -.35], [.36, 1.6, -.05, -.8]]) leafB(G, x, y, z, .24, L[(x > 0) * 1], q); ball(G, mat(0xe0432c), .02, 1.62, .2, .12, .09, .12, 12); ball(G, mat(0xfff0dc), .02, 1.54, .2, .06, .09, .06, 8); }
  else if (i === 10) { const R = mat(0xe0342c), B2 = mat(0x3a5ad0), Y = mat(b); add(new T.CylinderGeometry(.4, .4, 1.0, 22), R, h); for (const y of [-.34, 0, .34]) add(new T.TorusGeometry(.41, .05, 7, 26), y ? Y : B2, h, 0, y, 0).rotation.x = Math.PI / 2; for (const y of [-.54, .54]) { add(new T.CylinderGeometry(.47, .47, .14, 22), g, h, 0, y, 0); ball(h, FLAT(0xffb040), 0, y * 1.12, 0, .3, .03, .3, 14); } for (const s of [-1, 1]) spray(G, s * .86, 1.12, 0, .34, 12); for (const z of [.42, -.42]) star(G, 0, 1.12, z, .24, FLAT(0xffe070)); tap(G, [[0, 1.5, 0], [.08, 1.7, 0], [-.05, 1.86, 0]], () => .03, mat(0xf0e0b0), 1, null, 6, 5); spray(G, -.05, 1.9, 0, .17, 9); }
  else { add(new T.LatheGeometry([[0, -.56], [.38, -.56], [.48, -.3], [.5, 0], [.48, .3], [.38, .56], [0, .56]].map(q => new T.Vector2(...q)), 26), mat(a), h); for (const y of [-.58, .58]) add(new T.CylinderGeometry(.42, .42, .12, 22), mat(c), h, 0, y, 0); for (const y of [-.28, .28]) add(new T.TorusGeometry(.485, .035, 6, 28), g, h, 0, y, 0).rotation.x = Math.PI / 2; for (const z of [.5, -.5]) gem(G, 0, 1.12, z, .15, .2, PAPER(b)); }
};
const parasol = (G, i) => {
  const [a, b, c, d, e] = WC[i], U = grp(G), g = GOLD(); U.position.set(0, 1.2, 0); U.scale.setScalar(.7); umbrella(U, [a, b, c, d], 1); deco(U, i); };
// 傘面的裝飾：拿著的傘和絕招的大傘都用這一份
const deco = (U, i) => { const [a, b, c, d, e] = WC[i], g = GOLD(); const Y = r => .62 - .3 * r * r / 2.4, R = 1.62;
  if (i === 2) { for (let k = 0; k < 8; k++) { const q = k / 8 * 6.283; tassel(mv(grp(U), 6, [Math.sin(q) * R, Y(R), Math.cos(q) * R]), Math.sin(q) * R, Y(R) - .02, Math.cos(q) * R, .26, mat(0xffb92e)); } for (let k = 0; k < 4; k++) { const q = k * 1.571 + .4; ball(U, FLAT(e), Math.sin(q) * 1.24, Y(1.24) + .04, Math.cos(q) * 1.24, .15, .04, .15, 12); } flame(U, 0, .74, 0, .42, 0xff6a1c, 0xffd25a); }
  else if (i === 3) { const I = PAPER(0xb8ecff); for (let k = 0; k < 16; k++) { const q = k / 16 * 6.283; gem(U, Math.sin(q) * R, Y(R) - .12, Math.cos(q) * R, .07, k % 2 ? .3 : .2, I); } for (let k = 0; k < 4; k++) { const q = k * 1.571, f = flake(U, Math.sin(q) * 1.22, Y(1.22) + .06, Math.cos(q) * 1.22, .24, FLAT(0xf4fdff)); f && (f.rotation.x = -1.3); } gem(U, 0, .95, 0, .14, .34, PAPER(0x3aa4f8)); }
  else if (i === 4) { for (let k = 0; k < 5; k++) { const q = k / 5 * 6.283, w = grp(U); w.position.set(Math.sin(q) * 1.18, Y(1.18) + .07, Math.cos(q) * 1.18); w.rotation.set(-1.45, 0, 0); zap(w, 0, 0, 0, .52, FLAT(b)); } for (let k = 0; k < 8; k++) { const q = k / 8 * 6.283, s = add(new T.ConeGeometry(.06, .26, 5), g, U, Math.sin(q) * (R + .08), Y(R), Math.cos(q) * (R + .08)); s.rotation.set(Math.cos(q) * 1.5, 0, -Math.sin(q) * 1.5); } zap(U, 0, 1.02, 0, .5, FLAT(e)); }
  else if (i === 0) { const L = [mat(0x4aa040), mat(0x2f7a34)]; for (let k = 0; k < 8; k++) { const q = k / 8 * 6.283, w = grp(U); w.rotation.y = q; for (const s of [-1, 0, 1]) { const o = ball(w, L[(k + s + 2) % 2], s * .13, Y(1.2) + .06, 1.2, .07, .035, .25, 9); o.rotation.set(.42, s * .5, 0); } } for (let k = 0; k < 4; k++) { const q = k * 1.571 + .4; tassel(mv(grp(U), 6, [Math.sin(q) * R, Y(R), Math.cos(q) * R]), Math.sin(q) * R, Y(R) - .02, Math.cos(q) * R, .24, mat(0xd8342c)); } for (const q of [-.7, 0, .7]) leafB(U, -q * .3, .98, 0, .24, L[0], q); }
  else if (i === 1) { const S = FLAT(0xffe890); for (let k = 0; k < 9; k++) { const q = k / 9 * 6.283 + .2, r = k % 3 ? 1.28 : .66; star(U, Math.sin(q) * r, Y(r) + .06, Math.cos(q) * r, k % 3 ? .15 : .11, S, -1.35); } cres(U, 0, Y(1.0) + .12, 1.0, .3, S, .3, -1.15); for (let k = 0; k < 8; k++) { const q = k / 8 * 6.283; gem(U, Math.sin(q) * R, Y(R) - .1, Math.cos(q) * R, .07, .16, PAPER(b)); } plate(U, [[-.09, .7], [0, 1.35], [.09, .7]], mat(0xb9c8ec, { metalness: .8 }), .05); }
  else if (i === 5) { const L = [mat(0x46b858), mat(0x2f8f42)], V = mat(d); for (let k = 0; k < 8; k++) { const w = grp(U); w.rotation.y = k / 8 * 6.283; const o = ball(w, L[k % 2], 0, Y(1.05) + .05, 1.12, .44, .05, .78, 14); o.rotation.x = .3; tap(w, [[0, Y(.4) + .09, .4], [0, Y(1.1) + .11, 1.1], [0, Y(1.8) + .1, 1.86]], () => .026, mat(b), 1, null, 6, 4); } ball(U, mat(0xffd84a), 0, .74, 0, .24, .2, .24, 14); }
  else if (i === 6) { const F = FLAT(b); for (let k = 0; k < 4; k++) { const q = k * 1.571, w = grp(U); w.rotation.y = q; cres(w, 0, Y(1.22) + .09, 1.22, .24, F, k * .5, -1.2); star(U, Math.sin(q + .78) * 1.2, Y(1.2) + .06, Math.cos(q + .78) * 1.2, .12, PAPER(d), -1.35); } for (let k = 0; k < 8; k++) { const q = k / 8 * 6.283; ball(U, PAPER(d), Math.sin(q) * R, Y(R) - .1, Math.cos(q) * R, .075, .075, .075, 9); } cres(U, 0, 1.08, 0, .3, F, 1.57); }
  else if (i === 7) { const C = PAPER(a), H = FLAT(e); for (let k = 0; k < 10; k++) { const q = k / 10 * 6.283, x = Math.sin(q) * R, z = Math.cos(q) * R; ball(U, C, x, Y(R) - .1, z, .15, .15, .15, 14); ball(U, H, x * 1.05, Y(R) - .04, z * 1.05, .04, .04, .04, 6); } for (let k = 0; k < 3; k++) ball(U, C, 0, .82 + k * .24, 0, .17 - k * .025, .16 - k * .025, .17 - k * .025, 14); for (let k = 0; k < 6; k++) { const q = k / 6 * 6.283; ball(U, H, Math.sin(q) * 1.24, Y(1.24) + .04, Math.cos(q) * 1.24, .11, .03, .11, 10); } }
  else if (i === 8) { const P = PAPER(0xe8fff8), S = [mat(b), mat(0xfff0e0)], C = mat(0xff7a5a); for (let k = 0; k < 16; k++) { const q = k / 16 * 6.283; ball(U, P, Math.sin(q) * R, Y(R) - .08, Math.cos(q) * R, .075, .075, .075, 9); } for (let k = 0; k < 3; k++) { const w = grp(U); w.rotation.y = k * 2.094; for (let m = 0; m < 5; m++) { const o = ball(w, S[m % 2], (m - 2) * .085, Y(1.2) + .07, 1.2, .06, .05, .2, 9); o.rotation.y = (m - 2) * .24; } star(U, Math.sin(k * 2.094 + 1.05) * 1.2, Y(1.2) + .07, Math.cos(k * 2.094 + 1.05) * 1.2, .17, C, -1.35); } for (const x of [-.15, 0, .15]) plate(U, [[x - .035, .72], [x - .035, 1.02], [x - .075, 1.02], [x, x ? 1.24 : 1.38], [x + .075, 1.02], [x + .035, 1.02], [x + .035, .72]], g, .05); }
  else if (i === 9) { const L = [mat(0x3f9a5a), mat(0x72c060), mat(0x2a7a4a)], N = mat(0x7a4a2a); for (let k = 0; k < 12; k++) { const w = grp(U), r = k % 2 ? 1.36 : .98; w.rotation.y = k / 12 * 6.283; const o = ball(w, L[k % 3], 0, Y(r) + .05, r, .15, .04, .27, 10); o.rotation.x = .35; } for (let k = 0; k < 5; k++) { const q = k / 5 * 6.283, x = Math.sin(q) * R, z = Math.cos(q) * R; ball(U, N, x, Y(R) - .16, z, .1, .15, .1, 9); ball(U, L[1], x, Y(R) - .03, z, .11, .05, .11, 8); } for (const [y, q] of [[.84, .24], [1.02, .18], [1.18, .11]]) add(new T.ConeGeometry(q, .26, 9), L[0], U, 0, y, 0); }
  else { const C = [0xffe070, 0xff5a9a, 0x70d8ff, 0x90f080]; for (let k = 0; k < 6; k++) { const q = k / 6 * 6.283; spray(U, Math.sin(q) * (R + .04), Y(R) - .02, Math.cos(q) * (R + .04), .2, 9, [C[k % 4], C[(k + 1) % 4], 0xffffff]); } for (let k = 0; k < 6; k++) { const w = grp(U), r = 1.22; w.position.set(Math.sin(k * 1.047 + .5) * r, Y(r) + .06, Math.cos(k * 1.047 + .5) * r); for (let m = 0; m < 6; m++) { const o = add(new T.BoxGeometry(.035, .03, .3), FLAT(C[(k + m) % 4]), w); o.rotation.y = m * .5236; } } spray(U, 0, 1.0, 0, .32, 14, C); }
};
const stickOf = i => () => {
  const [a, b, c, d, e] = WC[i], G = drumStick(null, i === 3 ? 0xa8d4f8 : i === 4 ? 0x4a2c88 : i === 1 ? 0x4a4488 : 0xd89a58), t = grp(G.st), g = GOLD(); t.position.set(0, 1.12, .06); t.scale.setScalar(1.42);
  if (i === 2) { ball(t, PAPER(a), 0, 0, 0, .25, .24, .25, 18); for (const y of [-.2, .2]) add(new T.CylinderGeometry(.13, .13, .07, 14), g, t, 0, y, 0); for (let k = 0; k < 6; k++) { const q = k * 1.047; tap(t, [[Math.sin(q) * .12, -.2, Math.cos(q) * .12], [Math.sin(q) * .26, 0, Math.cos(q) * .26], [Math.sin(q) * .12, .2, Math.cos(q) * .12]], () => .013, g, 1, null, 6, 4); } flame(t, 0, .24, 0, .24, 0xff6a1c, 0xffd25a); }
  else if (i === 3) { gem(t, 0, .06, 0, .22, .36, PAPER(0x3aa4f8)); for (let k = 0; k < 4; k++) { const q = k * 1.571; gem(t, Math.sin(q) * .16, -.06, Math.cos(q) * .16, .09, .2, PAPER(0xb8ecff), -Math.sin(q) * .5); } flake(t, 0, .06, .22, .15, FLAT(0xf4fdff)); }
  else if (i === 4) { ball(t, mat(a), 0, 0, 0, .21, .21, .21, 14); for (let k = 0; k < 6; k++) { const q = k * 1.047, s = add(new T.ConeGeometry(.055, .17, 5), g, t, Math.sin(q) * .25, 0, Math.cos(q) * .25); s.rotation.set(Math.cos(q) * 1.57, 0, -Math.sin(q) * 1.57); } zap(t, 0, .3, 0, .34, FLAT(b)); }
  else if (i === 7) { for (const y of [-.12, .18, .42]) { ball(t, PAPER(a), 0, y, 0, .18 - y * .06, .17 - y * .06, .18 - y * .06, 14); ball(t, FLAT(e), .06, y + .06, .13, .04, .03, .02, 6); } leafB(t, 0, .62, 0, .1, mat(0x4a9a4a), .4); for (const s of [-1, 1]) ball(t, mat(0x18b8a0), s * .1, -.32, .06, .1, .06, .04, 8).rotation.z = s * .45; }
  else if (i === 0) { const L = mat(0x4aa040); add(new T.CylinderGeometry(.15, .15, .46, 14), mat(a), t); for (const y of [-.22, 0, .22]) add(new T.TorusGeometry(.155, .025, 6, 16), mat(c), t, 0, y, 0).rotation.x = Math.PI / 2; for (const q of [-.7, 0, .7]) leafB(t, -q * .17, .4, 0, .17, L, q); add(new T.TorusGeometry(.1, .03, 6, 14), mat(0xd8342c), t, 0, -.3, 0).rotation.x = Math.PI / 2; }
  else if (i === 1) { const S = mat(0x6a70a8, { metalness: .8 }); add(new T.OctahedronGeometry(.21), mat(a), t); add(new T.TorusGeometry(.2, .025, 6, 20), FLAT(b), t).rotation.x = Math.PI / 2; plate(t, [[-.08, .14], [0, .58], [.08, .14]], S, .05); for (const s of [-1, 1]) plate(t, [[s * .14, -.08], [s * .38, .2], [s * .16, .12]], S, .04); star(t, 0, 0, .2, .09, FLAT(0xffe890)); }
  else if (i === 5) { const L = [mat(a), mat(0x5cc060)]; ball(t, mat(0xffd84a), 0, 0, 0, .15, .18, .15, 12); for (let k = 0; k < 6; k++) { const w = grp(t); w.rotation.y = k * 1.047; const o = ball(w, L[k % 2], 0, .08, .15, .09, .28, .03, 10); o.rotation.x = .28; } }
  else if (i === 6) { ball(t, mat(a), 0, 0, 0, .15, .15, .15, 14); add(new T.TorusGeometry(.2, .025, 6, 24), GOLD(), t); cres(t, 0, .24, 0, .24, FLAT(b), 1.57); for (const s of [-1, 1]) ball(t, PAPER(d), s * .22, -.06, 0, .05, .05, .05, 7); }
  else if (i === 8) { ball(t, PAPER(0xe8fff8), 0, .1, 0, .19, .19, .19, 16); for (let k = 0; k < 7; k++) { const q = k / 7 * 6.283, o = ball(t, k % 2 ? mat(b) : mat(a), Math.sin(q) * .16, -.04, Math.cos(q) * .16, .08, .17, .06, 9); o.rotation.set(Math.cos(q) * .5, 0, -Math.sin(q) * .5); } for (const x of [-.11, 0, .11]) add(new T.ConeGeometry(.035, .2, 5), g, t, x, x ? .34 : .4, 0); }
  else if (i === 9) { const L = [mat(0x3f9a5a), mat(b)]; add(new T.CylinderGeometry(.17, .17, .38, 12), mat(a), t); for (const y of [-.2, .2]) add(new T.CylinderGeometry(.15, .15, .03, 14), mat(0xf0d0a0), t, 0, y, 0); for (let k = 0; k < 4; k++) { const q = k * 1.571; leafB(t, Math.sin(q) * .13, .32, Math.cos(q) * .13, .13, L[k % 2], -Math.sin(q) * .6, Math.cos(q) * .6); } ball(t, mat(0xe0432c), 0, .3, 0, .08, .07, .08, 9); }
  else if (i === 10) { add(new T.CylinderGeometry(.12, .12, .26, 12), mat(0xe0342c), t, 0, -.12, 0); for (const y of [-.24, 0]) add(new T.TorusGeometry(.125, .025, 6, 16), GOLD(), t, 0, y, 0).rotation.x = Math.PI / 2; spray(t, 0, .2, 0, .24, 14); }
  else { ball(t, i === 6 || i === 8 ? PAPER(a) : mat(a), 0, 0, 0, .2, .21, .2, 16); add(new T.TorusGeometry(.2, .03, 6, 20), mat(b), t).rotation.x = Math.PI / 2; ball(t, FLAT(e), 0, .19, 0, .06, .05, .06, 8); }
  return G;
};
{ const O = { rough: .5, side: T.DoubleSide }; make.yuBack = lazy(yuBack, O); make.dongStick = lazy(() => drumStick(), O); for (let i = 0; i < 11; i++) { const k = 'fan' + (i > 9 ? 'a' : i); make['tan_' + k] = lazy(() => { const G = new T.Group; hammer(G, i); return G; }, O); make['yu_' + k] = lazy(() => { const G = new T.Group; parasol(G, i); return G; }, O); make['dongS_' + k] = lazy(stickOf(i), O); make['dong_' + k] = lazy(() => { const G = new T.Group; for (const s of [-1, 1]) { const m = stickOf(i)(); m.position.set(-s * .34, -.4, s * .08); m.rotation.z = -s * .6; G.add(m); } return G; }, O); make['umb' + (i > 9 ? 'a' : i)] = lazy(() => { const G = new T.Group; umbrella(G, WC[i], 1); deco(G, i); return G; }, O); } }
make.umb = lazy(() => { const G = new T.Group; umbrella(G); return G; }, { rough: .5, side: T.DoubleSide });
{ const O = { rough: .7, env: .5, side: T.DoubleSide }; for (const [k, f, a, r] of [['tan', tan, tanArm, .86], ['yu', yu, yuArm, .38], ['dong', dong, dongArm, .5]]) { make[k] = lazy(() => f(), { ...O, rough: r }); make[k + 'Hat'] = lazy(() => f(true), { ...O, rough: r }); make[k + 'Arm'] = lazy(() => a(), { ...O, rough: r }); } }
/* ---------- 第二批主角：燕燕、墨墨、偶偶 ---------- */
const armB = (c, d, k = 1) => { const G = new T.Group; ball(G, mat(c), 0, 0, 0, .25 * k, .24 * k, .26 * k, 18); const q = add(new T.CylinderGeometry(.21, .32, .26, 18), mat(d), G, 0, -.03, -.22); q.rotation.x = Math.PI / 2; return G; };
// 燕燕：屋簷下的家燕，深藍羽毛、磚紅額頭、分岔的尾巴
const yan = bare => {
  const G = new T.Group, HI = 0x3f58c0, LO = 0x12163f, cream = mat(0xfff1da), rust = mat(0xd8592c), navy = mat(0x24307e), red = mat(0xe0382e), g = GOLD();
  const sheen = (u, a) => lerpc(0x5f86f2, 0x1a2268, .2 + .7 * u + .12 * Math.sin(a * 2));
  const h = fluff(G, puffs(20, .4, .74, 1.1, 1.06, .93, .95), 0, 1.55, 0, 1, 13, HI, LO, 96);
  // 奶油色的臉，中間尖下來，像燕子的面罩
  const E = (x, y, z, a, b, c) => d => { for (let t = 2; t > 0; t -= .01) { const X = d.x * t - x, Y = d.y * t - y, Z = d.z * t - z; if (X * X / (a * a) + Y * Y / (b * b) + Z * Z / (c * c) < 1) return t; } return 0; }, L = E(-.36, -.14, .5, .6, .66, .72), M = E(.36, -.14, .5, .6, .66, .72), N = E(0, -.36, .46, .66, .52, .735), ff = d => Math.max(L(d), M(d), N(d), h.f(d)); ball(h, cream, 0, -.36, .46, .66, .52, .735, 32);
  for (const q of [-1, 1]) ball(h, cream, q * .36, -.14, .5, .6, .66, .72, 30);
  for (const q of [-1, 1]) {
    eye(h, ff, q * .34, .0, 1.16, 0x2a5ad8); blush(h, ff, q * .6, -.25, 1.1, 0xff9a80);
    tap(on(mv(grp(h), 4), ff, q * .36, .235, .012), [[-.13, q * .015, 0], [0, .035, .02], [.13, -q * .015, 0]], u => .05 * Math.sin(Math.PI * (u * .8 + .1)) + .01, mat(0x2a1a3c));
    // 往後飄的鬢羽
    for (const [y, l, r] of [[1.95, .62, .2], [1.62, .74, .2], [1.3, .56, .17]]) tap(G, [[q * .98, y, .12], [q * (1.14 + l * .2), y + .05, -.25], [q * (1.14 + l * .55), y + .2, -.62]], u => r * Math.pow(1 - u, .6) + .01, mat(0xffffff), .45, sheen, 14, 10);
  }
  // 磚紅色的額頭和喉嚨
  { const P = h.geometry.attributes.position, C = h.geometry.attributes.color, d = v3(); for (let i = 0; i < P.count; i++) { d.fromBufferAttribute(P, i).normalize(); const a = Math.atan2(d.x, d.z), b = Math.asin(d.y), e = Math.hypot(a / .62, (b - .5) / .3), k = d.z > 0 ? T.MathUtils.smoothstep(1.06 - e, -.12, .12) : 0, c = new T.Color(C.getX(i), C.getY(i), C.getZ(i)).lerp(new T.Color(0xe2602c), k); C.setXYZ(i, c.r, c.g, c.b); } }
  const bk = on(mv(grp(h), 3), ff, 0, -.17, -.02); const up = add(new T.ConeGeometry(.21, .42, 18), mat(0xffb52e), bk, 0, .01, .12); up.rotation.x = Math.PI / 2; up.scale.set(1.15, 1, .62); const lo = add(new T.ConeGeometry(.16, .28, 16), mat(0xe8862a), bk, 0, -.06, .06); lo.rotation.x = Math.PI / 2; lo.scale.set(1, 1, .5);
  if (!bare) for (const [x, e, z, r] of [[0, .1, 1.0, .25], [-.18, -.42, .74, .19], [.2, .5, .78, .2]]) tap(G, [[x, 2.46, .3], [x * 1.4 + e * .2, 2.46 + z * .5, .12], [x + e * .7, 2.42 + z * .82, -.28], [x + e * 1.2, 2.34 + z * .86, -.66]], u => r * Math.pow(1 - u, .6) + .012, mat(0xffffff), .55, sheen, 20, 12);
  // 小外套：深藍、奶油肚子、金扣
  fluff(G, puffs(10, .3, .36, .58, 1.06, 1, .95), 0, .34, 0, 1, 20, HI, LO, 36); ball(G, cream, 0, .3, .26, .44, .48, .46, 22);
  // 紅領巾，後面兩條長長的尾巴
  sash(G, .78, .6, red, .15); ball(G, g, 0, .7, .76, .12); for (const q of [-1, 1]) tap(G, [[q * .1, .78, -.6], [q * .5, .84, -1.05], [q * .95, 1.02, -1.5], [q * 1.5, 1.0, -1.85]], u => .22 * Math.pow(Math.sin(Math.PI * (u * .8 + .2)), .7) + .004, red, .35, null, 24, 10);
  // 分岔的燕尾
  for (const q of [-1, 1]) { tap(G, [[q * .12, .24, -.42], [q * .4, .12, -.98], [q * .88, .3, -1.5], [q * 1.5, .86, -1.86]], u => .27 * Math.pow(1 - u, .5) + .015, mat(0xffffff), .32, sheen, 22, 10);  }
  feet(G, mat(0xf2a04a), mat(0xd8742c)); return G;
};
// 手就是翅膀：三片羽毛
const yanArm = () => { const G = new T.Group, sh = (u, a) => lerpc(0x6a90f4, 0x1a2268, .15 + .8 * u); ball(G, mat(0x3c58c4), 0, 0, 0, .25, .24, .25, 18); for (const [y, l] of [[.1, .5], [-.02, .62], [-.14, .46]]) tap(G, [[0, y, -.05], [0, y + .02, -.3], [0, y - .08, -.3 - l * .6]], u => .17 * Math.pow(1 - u, .5) + .01, mat(0xffffff), .5, sh, 12, 8); ball(G, mat(0xfff1da), 0, .02, .16, .14, .13, .12, 12); return G; };
// 燕燕的雙刀：像羽毛的短刃
const featherK = (c = 0x4f7cf0) => { const G = new T.Group; add(new T.CylinderGeometry(.06, .07, .42, 10), mat(0x7a2c28), G, 0, 0, 0); add(new T.TorusGeometry(.12, .045, 8, 18), GOLD(), G, 0, .22, 0).rotation.x = Math.PI / 2; plate(G, [[-.13, .24], [-.24, .62], [-.16, 1.06], [.1, 1.5], [.17, 1.02], [.13, .6], [.1, .24]], mat(c), .07); plate(G, [[-.24, .62], [-.3, .74], [-.2, .84], [-.16, 1.06], [.1, 1.5], [-.05, 1.05], [-.1, .6]], mat(0xeaf4ff), .09); ball(G, FLAT(0xffd860), 0, .32, .07, .05, .05, .03, 8); return G; };

// 墨墨：宣紙白的小貓，耳朵、腳和尾巴像沾了墨
const mo = bare => {
  const G = new T.Group, ink = mat(0x262038), ink2 = mat(0x443a66), red = mat(0xd62f2a), cream = mat(0xfff6e4), g = GOLD();
  const h = fluff(G, puffs(22, .36, .78, 1.12, 1.1, .9, .94), 0, 1.53, 0, 1, 13, 0xfffaf0, 0xc9bede, 56);
  const dip = (u, a) => lerpc(0xf6efe6, 0x231c36, (u - .34 + .07 * Math.sin(a * 3)) * 7);
  // 耳朵：尖端沾墨
  for (const q of [-1, 1]) { const e = mv(grp(G), 9); e.position.set(q * .7, 2.34, .04); e.rotation.z = -q * .34; const w = grp(e); w.scale.z = .62; const k = add(new T.ConeGeometry(.5, .98, 26, 8), mat(0xffffff, { vertexColors: true }), w, 0, .24, 0), P = k.geometry.attributes.position, C = []; for (let i = 0; i < P.count; i++) { const c = lerpc(0xfaf3ea, 0x231c36, (P.getY(i) - .02 + .05 * Math.sin(P.getX(i) * 14)) * 7); C.push(c.r, c.g, c.b); } k.geometry.setAttribute('color', new T.Float32BufferAttribute(C, 3)); ball(w, ink, 0, .7, 0, .05, .05, .05, 8); const n = add(new T.ConeGeometry(.28, .56, 20), mat(0xff9fa4), e, 0, .12, .17); n.scale.z = .5; n.rotation.x = -.14; }
  for (const q of [-1, 1]) {
    eye(h, h.f, q * .36, -.02, 1.2, 0x8a4ae0); blush(h, h.f, q * .66, -.26, 1.1, 0xff9aa6);
    tap(on(mv(grp(h), 4), h.f, q * .35, .27, .02), [[-.13, q * .02, 0], [0, .035, .03], [.13, -q * .02, 0]], u => .055 * Math.sin(Math.PI * (u * .8 + .1)) + .01, ink);
    // 鬍鬚像三筆毛筆字
    for (const [b, t] of [[-.13, .1], [-.24, 0], [-.35, -.1]]) { const A = v3(Math.sin(q * .86) * Math.cos(b), Math.sin(b), Math.cos(.86) * Math.cos(b)).multiplyScalar(h.f(v3(Math.sin(q * .86) * Math.cos(b), Math.sin(b), Math.cos(.86) * Math.cos(b)).normalize()) + .01); tap(h, [A.toArray(), [A.x + q * .22, A.y + t * .5, A.z + .02], [A.x + q * .46, A.y + t * 1.6, A.z - .12]], u => .032 * (1 - u * .8), ink, 1, null, 10, 6); }
  }
  ball(on(grp(h), h.f, 0, -.12, .0), mat(0xf0788a), 0, 0, 0, .085, .06, .06, 12); mouth(h, h.f, 0, -.2, .74);
  // 額頭的墨跡和背後的大墨點
  for (const [a, b, r] of [[0, .58, .17], [-.24, .66, .11], [.24, .66, .11]]) ball(on(grp(h), h.f, a, b, -.03), ink, 0, 0, 0, r * .62, r * 1.35, .07, 14);
  for (const [a, b, r] of [[2.5, .25, .44], [-2.2, -.15, .32], [1.75, .5, .2]]) ball(on(grp(h), h.f, a, b, -.06), ink, 0, 0, 0, r, r * .84, .12, 20);
  // 頭頂沾墨的一撮毛，像筆尖
  if (!bare) { tap(G, [[0, 2.42, .2], [-.05, 2.74, .26], [.06, 3.04, .2], [.26, 3.24, .06]], u => .27 * Math.pow(Math.sin(Math.PI * (u * .78 + .2)), .8) + .01, mat(0xffffff), .9, dip, 22, 14); add(new T.TorusGeometry(.2, .06, 8, 22), red, G, 0, 2.5, .2).rotation.x = Math.PI / 2 - .1; }
  // 書生小袍：墨色，交領，腰間掛印章
  const gm = new T.LatheGeometry([[0, .95], [.36, .9], [.56, .62], [.7, .2], [.84, -.2], [.77, -.29], [0, -.24]].map(a => new T.Vector2(...a)), 40); add(gm, mat(0x3c3468), G); sash(G, -.19, .81, g, .045); sash(G, .2, .7, red, .1);
  for (const q of [-1, 1]) tap(G, [[q * .46, .9, .24], [q * .2, .66, .6], [-q * .1, .3, .72]], () => .085, cream, .5, null, 14, 6); sash(G, .84, .5, cream, .1);
  const st = mv(grp(G), 6); st.position.set(.46, .1, .62); add(new T.BoxGeometry(.24, .3, .24), red, st, 0, -.16, 0); ball(st, g, 0, .05, 0, .1); 
  // 尾巴就是一支大毛筆
  tap(G, [[0, .1, -.6], [.3, .06, -1.1], [.82, .34, -1.34], [1.12, .9, -1.26]], () => .13, cream, 1, null, 22, 10); tap(G, [[1.1, .86, -1.27], [1.2, 1.2, -1.2], [1.2, 1.55, -1.12], [1.06, 1.94, -1.02]], u => .27 * Math.pow(Math.sin(Math.PI * (u * .76 + .2)), .8) + .01, mat(0xffffff), 1, dip, 22, 14); add(new T.TorusGeometry(.17, .055, 8, 20), g, G, 1.11, .9, -1.26).rotation.x = Math.PI / 2;
  feet(G, ink2, ink); return G;
};
const moArm = () => { const G = armB(0xfff6ea, 0x3c3468); sash(G, 0, .27, mat(0xd62f2a), .045).position.set(0, -.02, -.12); return G; };
// 墨墨的大毛筆
const brushW = (c = 0x9a2c2c) => { const G = new T.Group, S = (u, a) => lerpc(0xfff4e0, 0x1c1630, (u - .3 + .06 * Math.sin(a * 4)) * 6); add(new T.CylinderGeometry(.085, .1, 1.75, 14), mat(c), G, 0, .1, 0); for (const y of [-.74, .5, .94]) add(new T.TorusGeometry(.105, .035, 8, 18), GOLD(), G, 0, y, 0).rotation.x = Math.PI / 2; add(new T.CylinderGeometry(.2, .12, .22, 16), mat(0x2a2244), G, 0, 1.04, 0); tap(G, [[0, 1.1, 0], [0, 1.4, 0], [.02, 1.72, 0], [.12, 2.08, 0]], u => .34 * Math.pow(Math.sin(Math.PI * (u * .76 + .24)), .9) + .005, mat(0xffffff), 1, S, 24, 16); tassel(mv(grp(G), 6, [0, -.8, 0]), 0, -.82, 0, .36, mat(0xe0382e)); return G; };

// 偶偶：布袋戲的小師傅，瓷娃娃臉、繡花戲服
const ou = bare => {
  const G = new T.Group, skin = mat(0xffe9d6), hair = mat(0x2c1c3c), g = GOLD(), teal = mat(0x128a8a), teal2 = mat(0x0c5c68), red = mat(0xd8302c), pink = mat(0xff7c9c), cream = mat(0xfff2dc);
  const h = grp(G); h.position.set(0, 1.55, 0); ball(h, skin, 0, 0, 0, 1.2, 1.1, 1.08, 44); const f = ((a, b, c) => d => 1 / Math.sqrt((d.x / a) ** 2 + (d.y / b) ** 2 + (d.z / c) ** 2))(1.2, 1.1, 1.08);
  for (const q of [-1, 1]) {
    eye(h, f, q * .36, -.06, 1.2, 0x149a92); ball(on(grp(h), f, q * .64, -.26, -.035), mat(0xff7a7a), 0, 0, 0, .19, .17, .05, 16);
    // 戲妝：上揚的紅眼線、細眉
    tap(on(grp(h), f, q * .5, .05, .012), [[-q * .02, .12, 0], [q * .12, .17, 0], [q * .24, .27, -.03]], u => .045 * (1 - u) + .008, red, .5, null, 10, 6);
    tap(on(mv(grp(h), 4), f, q * .36, .25, .015), [[-q * .15, .03, 0], [0, .05, .02], [q * .17, .0, 0]], u => .045 * Math.sin(Math.PI * (u * .8 + .12)) + .008, hair);
    // 鬢角
    tap(h, [[q * 1.0, .42, .5], [q * 1.14, .16, .4], [q * 1.16, -.3, .3], [q * 1.0, -.7, .28]], u => .2 * Math.pow(Math.sin(Math.PI * (u * .7 + .24)), .8), hair, .6, null, 20, 10);
  }
  mouth(h, f, 0, -.25, .7); ball(on(grp(h), f, 0, .36, -.01), red, 0, 0, 0, .05, .12, .03, 10);
  // 後面的頭髮和瀏海
  ball(h, hair, 0, .04, -.24, 1.27, 1.19, 1.1, 40);
  const P = (a, b, o) => { const d = v3(Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)); return d.multiplyScalar(f(d) + o).toArray(); };
  for (const [a, w, e] of [[-.95, .24, .3], [-.58, .26, .42], [-.2, .24, .5], [.2, .24, .5], [.58, .26, .42], [.95, .24, .3]]) tap(h, [P(a * .9, .86, -.04), P(a, .66, .02), P(a * 1.12, e, .0)], u => w * Math.pow(1 - u, .55) + .01, hair, .42, null, 14, 10);
  // 戲帽：額前一排絨球，兩邊垂流蘇
  if (!bare) {
    const c = add(new T.LatheGeometry([[1.0, .0], [1.04, .18], [.94, .46], [.66, .74], [.3, .9], [0, .93]].map(a => new T.Vector2(...a)), 40), teal, G, 0, 2.22, -.1); c.rotation.x = -.1; const r = add(new T.TorusGeometry(1.03, .085, 10, 44), g, G, 0, 2.26, -.08); r.rotation.x = Math.PI / 2 - .1;
    for (let i = 0; i < 9; i++) { const a = (i - 4) * .3; ball(G, i % 2 ? pink : red, Math.sin(a) * 1.1, 2.42 + Math.cos(a) * .1, Math.cos(a) * 1.1 - .08, .14, .14, .14, 12); }
    for (let i = 0; i < 5; i++) { const a = (i - 2) * .42; ball(G, i % 2 ? red : pink, Math.sin(a) * .9, 2.78 + Math.cos(a) * .08, Math.cos(a) * .88 - .1, .13, .13, .13, 12); }
    plate(grp(G), [[-.2, 2.56], [-.13, 2.86], [0, 3.1], [.13, 2.86], [.2, 2.56]], g, .08, .98); ball(G, FLAT(0x60ffe8), 0, 2.78, 1.08, .075, .1, .05, 10); ball(G, red, 0, 3.24, -.12, .22, .22, .22, 18); ball(G, g, 0, 3.02, -.12, .14, .07, .14, 12);
    for (const q of [-1, 1]) tassel(G, q * 1.2, 2.2, .12, .62, red);
  }
  // 戲服：寬寬的袍子、雲肩、繡花
  const gm = new T.LatheGeometry([[0, .95], [.36, .92], [.58, .64], [.78, .2], [.98, -.2], [.9, -.3], [0, -.24]].map(a => new T.Vector2(...a)), 44); add(gm, teal, G); sash(G, -.2, .95, g, .055); sash(G, -.05, .9, teal2, .03); sash(G, .24, .76, red, .09);
  for (let i = 0; i < 8; i++) { const a = i / 8 * 6.2832 + .39, w = grp(G); w.rotation.y = a; const o = ball(w, i % 2 ? cream : red, 0, .74, .56, .25, .2, .07, 14); o.rotation.x = -.75; ball(w, g, 0, .63, .69, .045, .045, .045, 8); }
  for (const a of [-.62, 0, .62]) { const w = grp(G); w.rotation.y = a; for (let i = 0; i < 5; i++) { const t = i / 5 * 6.2832; ball(w, a ? pink : cream, Math.sin(t) * .085, .03 + Math.cos(t) * .085, .87 - Math.cos(t) * .03, .06, .06, .035, 8); } ball(w, g, 0, .03, .9, .045, .045, .03, 8); }
  sash(G, .84, .46, cream, .09); feet(G, red, cream); return G;
};
const ouArm = () => { const G = armB(0xffe9d6, 0x128a8a, .95), c = add(new T.TorusGeometry(.3, .05, 8, 22), mat(0xfff2dc), G, 0, -.03, -.1); return G; };
// 掌中小戲偶：武將（紅）和小旦（粉）
const puppet = (k = 0, i = -1) => {
  const G = new T.Group, skin = mat(0xffeada), W = WC[i], light = [0xbfe08a, 0xb0a4ff, 0xffc070, 0xbfe6ff, 0xc89aff, 0xb4e88c, 0xffeeb0, 0xff9aa8, 0xa4f0ec, 0xe0b080, 0xffa4cc][i], C = mat(W ? k ? light : W[0] : k ? 0xff86b0 : 0xd62c30), D = mat(W ? k ? W[0] : W[2] : k ? 0xb9407c : 0x28367e), g = GOLD(), ink = mat(0x22182e);
  add(new T.LatheGeometry([[0, .6], [.16, .58], [.26, .36], [.4, -.12], [.34, -.2], [0, -.16]].map(a => new T.Vector2(...a)), 26), C, G); sash(G, -.12, .385, g, .03).position.z = 0; sash(G, .26, .3, D, .05).position.z = 0;
  const h = grp(G); h.position.y = .86; ball(h, skin, 0, 0, 0, .36, .35, .33, 24); const f = () => .345;
  for (const q of [-1, 1]) { const e = on(mv(grp(h), 1), f, q * .4, 0, -.01); ball(e, mat(0x24100a), 0, 0, 0, .05, .07, .025, 10); ball(e, FLAT(0xffffff), .014, .024, .022, .016, .018, .01, 6); ball(on(grp(h), f, q * .7, -.3, -.01), mat(0xff8a86), 0, 0, 0, .06, .045, .02, 8); const a = ball(G, skin, q * .46, .42, .1, .1, .1, .1, 10), s = add(new T.CylinderGeometry(.09, .16, .26, 12), C, G, q * .33, .42, .05); s.rotation.z = q * 1.5; tap(on(grp(h), f, q * .4, .32, .005), [[-.07, -q * (k ? -.01 : .04), 0], [.07, q * (k ? -.01 : .04), 0]], () => .016, ink, 1, null, 4, 5); }
  ball(on(grp(h), f, 0, -.36, .0), mat(0xc8303a), 0, 0, 0, .045, .03, .02, 8);
  if (k) { ball(h, ink, 0, .1, -.06, .385, .36, .34, 20); for (const q of [-1, 1]) { ball(h, ink, q * .3, .32, -.02, .15, .15, .13, 12); ball(h, mat(0xffe070), q * .3, .22, .12, .05, .05, .05, 8); } for (let i = 0; i < 5; i++) { const t = i / 5 * 6.2832; ball(h, mat(0xfff0f4), Math.sin(t) * .07, .4 + Math.cos(t) * .07, .22, .05, .05, .03, 8); } ball(h, g, 0, .4, .25, .035, .035, .03, 6); }
  else { const c = add(new T.LatheGeometry([[.36, 0], [.38, .08], [.26, .26], [0, .32]].map(a => new T.Vector2(...a)), 24), D, h, 0, .14, -.02); add(new T.TorusGeometry(.37, .035, 8, 24), g, h, 0, .16, -.02).rotation.x = Math.PI / 2; ball(h, C, 0, .53, -.02, .09, .1, .09, 10); for (const q of [-1, 1]) { tap(h, [[q * .1, .42, -.08], [q * .34, .78, -.16], [q * .6, .86, -.3], [q * .82, .7, -.4]], u => .045 * (1 - u * .7), mat(0xff9a3c), 1, null, 12, 6); const p = plate(G, [[q * .1, .5], [q * .44, .95], [q * .58, .6]], D, .03, -.26); } }
  if (W) { ornament(k ? h : G, i, k ? [0, .5, .1, .8] : [0, .12, .4, .62]); if (!k) { const w = bladeOf(i)(); w.scale.setScalar(.5); w.position.set(-.52, .48, .14); w.rotation.set(.35, 0, .55); G.add(w); } }
  return G;
};
// 戲偶身上的武器標記：小旦戴在頭上，武將別在胸前
const ornament = (p, i, [x, y, z, s]) => {
  const t = grp(p); t.position.set(x, y, z); t.scale.setScalar(s); const [a, b, c, d, e] = WC[i], berry = mat(0xe0432c);
  if (i === 0) for (const q of [-.8, 0, .8]) leafB(t, -q * .16, .04, 0, .2, mat(q ? 0x3f8a3a : 0x7cc858), q);
  else if (i === 1) { cres(t, 0, .02, 0, .2, FLAT(b), .3); star(t, .08, .06, .04, .09, FLAT(0xffe890)); }
  else if (i === 2) { ball(t, PAPER(a), 0, .05, 0, .17, .15, .17, 14); for (const y of [-.1, .2]) add(new T.CylinderGeometry(.08, .08, .05, 10), GOLD(), t, 0, y, 0); }
  else if (i === 3) { flake(t, 0, .05, .02, .2, FLAT(0xf4fdff)); for (const q of [-1, 1]) gem(t, q * .17, 0, 0, .07, .17, PAPER(0x7ac8ff), -q * .5); }
  else if (i === 4) { zap(t, 0, .06, 0, .4, FLAT(b)); for (const q of [-1, 1]) zap(t, q * .2, 0, 0, .24, FLAT(e), -q * .6); }
  else if (i === 5) { for (const q of [-1, -.35, .35, 1]) leafB(t, -q * .17, .04, 0, .27, mat(Math.abs(q) < .5 ? 0x5cc060 : a), q); ball(t, mat(0xffd84a), 0, 0, .06, .08, .08, .06, 10); }
  else if (i === 6) { cres(t, 0, .06, 0, .26, FLAT(b), 1.57); ball(t, PAPER(d), 0, .08, .04, .06, .06, .06, 8); }
  else if (i === 7) for (const [X, Y] of [[-.15, 0], [.15, 0], [0, .15]]) { ball(t, PAPER(a), X, Y, 0, .12, .12, .12, 12); ball(t, FLAT(e), X + .03, Y + .04, .1, .03, .025, .02, 6); }
  else if (i === 8) { star(t, 0, .06, .04, .17, mat(0xff7a5a)); for (const q of [-1, 1]) ball(t, PAPER(0xe8fff8), q * .19, 0, 0, .075, .075, .075, 10); }
  else if (i === 9) { for (const q of [-.9, .9]) leafB(t, -q * .15, .03, 0, .2, mat(q > 0 ? b : 0x3f9a5a), q); for (const q of [-1, 1]) ball(t, berry, q * .06, .02, .06, .065, .06, .06, 8); }
  else spray(t, 0, .1, 0, .24, 12);
};
// 小戲台：絕招用，從地上升起來
const stageM = () => {
  const G = new T.Group, red = mat(0xc62a2a), dk = mat(0x7a1824), g = GOLD(), teal = mat(0x148a8a), cur = mat(0xe0483a), W = 2.5;
  add(new T.BoxGeometry(5.5, .34, 1.1), dk, G, 0, .17, 0); add(new T.BoxGeometry(5.6, .09, 1.2), g, G, 0, .36, 0);
  for (const s of [-1, 1]) { add(new T.CylinderGeometry(.15, .17, 3, 14), red, G, s * W, 1.85, 0); for (const y of [.45, 1.9, 3.2]) add(new T.TorusGeometry(.18, .05, 8, 18), g, G, s * W, y, 0).rotation.x = Math.PI / 2; for (let i = 0; i < 4; i++) { const c = add(new T.CylinderGeometry(.13, .17, 2.5 - i * .22, 10), i % 2 ? cur : red, G, s * (2.2 - i * .24), 1.9 + i * .11, -.12); c.rotation.z = s * i * .03; } const L = ball(G, PAPER(0xff5a30), s * (W + .05), 2.72, .42, .26, .3, .26, 16); for (const y of [2.42, 3.02]) add(new T.CylinderGeometry(.13, .13, .07, 12), g, G, s * (W + .05), y, .42); tassel(G, s * (W + .05), 2.36, .42, .3, mat(0xffc040)); }
  add(new T.BoxGeometry(5.6, .5, .5), teal, G, 0, 3.42, 0); add(new T.BoxGeometry(5.75, .09, .6), g, G, 0, 3.14, 0);
  for (let i = 0; i < 7; i++) { const x = (i - 3) * .74; ball(G, i % 2 ? mat(0xffe0a0) : red, x, 3.42, .27, .16, .16, .06, 12); const c = add(new T.CylinderGeometry(.37, .37, .1, 18, 1, false, 0, Math.PI), i % 2 ? red : cur, G, x, 3.1, .22); c.rotation.set(Math.PI / 2, Math.PI / 2, 0); }
  plate(G, [[-3.3, 3.7], [-2.6, 4.05], [-1.2, 4.35], [0, 4.45], [1.2, 4.35], [2.6, 4.05], [3.3, 3.7], [3.45, 4.1], [2.7, 4.42], [1.2, 4.72], [0, 4.85], [-1.2, 4.72], [-2.7, 4.42], [-3.45, 4.1]], mat(0xd8862a), .7); ball(G, FLAT(0xffe890), 0, 4.98, 0, .2, .22, .2, 14);
  return G;
};
make.stage = lazy(stageM, { rough: .55, side: T.DoubleSide });
make.featherK = lazy(() => featherK(), { rough: .4, side: T.DoubleSide }); make.brushW = lazy(() => brushW(), { rough: .55 }); make.pup0 = lazy(() => puppet(0), { rough: .5, side: T.DoubleSide }); make.pup1 = lazy(() => puppet(1), { rough: .5, side: T.DoubleSide });
{ const O = { env: .5, side: T.DoubleSide }; for (const [k, f, a, r] of [['yan', yan, yanArm, .55], ['mo', mo, moArm, .8], ['ou', ou, ouArm, .45]]) { make[k] = lazy(() => f(), { ...O, rough: r }); make[k + 'Hat'] = lazy(() => f(true), { ...O, rough: r }); make[k + 'Arm'] = lazy(() => a(), { ...O, rough: r }); } }
// 燕燕的雙刀、墨墨的毛筆：11 種武器各一套
const bladeOf = i => () => {
  const [a, b, c, d, e] = WC[i], G = new T.Group, g = GOLD(), M = mat(a), L = mat(b), edge = mat(0xf2f6ff);
  add(new T.CylinderGeometry(.06, .07, .44, 10), mat(c), G); ball(G, g, 0, -.25, 0, .09, .07, .09, 10); add(new T.TorusGeometry(.12, .045, 8, 18), g, G, 0, .22, 0).rotation.x = Math.PI / 2;
  if (i === 0) { plate(G, [[-.07, .24], [-.22, .62], [-.16, 1.05], [.04, 1.56], [.2, 1.02], [.2, .58], [.07, .24]], mat(0x58ac48), .05); plate(G, [[-.02, .26], [.0, .9], [.04, 1.5], [.05, .9], [.03, .26]], L, .1); for (const q of [-1, 1]) leafB(G, q * .2, .42, 0, .22, mat(q > 0 ? 0x7cc858 : 0x3f8a3a), -q * .9); add(new T.TorusGeometry(.1, .035, 6, 14), mat(0xd8342c), G, 0, .1, 0).rotation.x = Math.PI / 2; }
  else if (i === 1) { plate(G, [[-.1, .24], [-.15, .7], [-.04, 1.15], [.3, 1.62], [.2, 1.1], [.15, .7], [.12, .24]], M, .07); plate(G, [[.12, .28], [.16, .7], [.21, 1.1], [.31, 1.62], [.29, 1.05], [.25, .66], [.18, .28]], FLAT(b), .05); star(G, 0, .5, .06, .1, FLAT(0xffe890)); plate(G, [[-.1, .3], [-.36, .5], [-.14, .46]], M, .05); }
  else if (i === 2) { ball(G, PAPER(a), 0, .36, 0, .18, .16, .18, 16); for (const y of [.24, .5]) add(new T.CylinderGeometry(.1, .1, .05, 12), g, G, 0, y, 0); plate(G, [[-.13, .52], [-.2, .84], [-.1, 1.0], [-.14, 1.22], [.08, 1.6], [.1, 1.24], [.2, 1.04], [.13, .8], [.14, .52]], mat(0xf0441c), .07); plate(G, [[-.06, .56], [-.08, .86], [.0, 1.02], [.05, 1.36], [.08, 1.0], [.07, .56]], FLAT(0xffc84a), .11); tassel(mv(grp(G), 6, [0, -.3, 0]), 0, -.3, 0, .22, mat(0xc8201c)); }
  else if (i === 3) { const A = PAPER(0x3aa4f8), B = PAPER(0xb8ecff); gem(G, 0, .86, 0, .19, .7, A); gem(G, .11, .6, .03, .11, .4, B, -.28); gem(G, -.11, .54, .03, .1, .34, B, .32); gem(G, 0, .3, 0, .16, .14, B); flake(G, 0, .36, .15, .12, FLAT(0xf4fdff)); }
  else if (i === 4) { plate(G, [[-.06, .24], [-.18, .66], [.0, .7], [-.12, 1.08], [.08, 1.12], [.06, 1.66], [.28, 1.0], [.1, .96], [.2, .6], [.06, .56], [.1, .24]], M, .07); plate(G, [[-.02, .3], [-.07, .6], [.07, .66], [-.01, 1.02], [.14, 1.05], [.09, 1.44], [.2, 1.04], [.05, .98], [.12, .62], [.02, .58], [.05, .3]], FLAT(b), .11); }
  else if (i === 5) { const V = mat(b); plate(G, [[-.05, .24], [-.26, .52], [-.28, .98], [.0, 1.56], [.28, .98], [.26, .52], [.05, .24]], M, .05); plate(G, [[-.025, .26], [0, 1.48], [.025, .26]], V, .1); for (const y of [.52, .74, .96]) for (const q of [-1, 1]) tap(G, [[0, y, .05], [q * .12, y + .1, .05], [q * .22, y + .16, .03]], () => .014, V, 1, null, 4, 5); ball(G, mat(0xffd84a), 0, .28, .06, .08, .08, .06, 10); }
  else if (i === 6) { cres(G, .1, .86, 0, .54, FLAT(b), .25); cres(G, .12, .86, 0, .6, M, .25).scale.z = .3; add(new T.CylinderGeometry(.05, .06, .2, 8), g, G, 0, .32, 0); for (const q of [-1, 1]) ball(G, PAPER(d), q * .14, .28, 0, .06, .06, .06, 8); }
  else if (i === 7) { add(new T.CylinderGeometry(.03, .035, 1.2, 8), mat(0xd8a860), G, 0, .84, 0); for (const [y, r] of [[.48, .2], [.84, .18], [1.16, .15]]) { ball(G, PAPER(a), 0, y, 0, r, r, r, 16); ball(G, FLAT(e), .07, y + .07, r * .8, .045, .04, .025, 6); } add(new T.ConeGeometry(.05, .22, 8), edge, G, 0, 1.46, 0); leafB(G, .08, 1.34, 0, .11, mat(0x4a9a4a), -.7); }
  else if (i === 8) { ball(G, PAPER(0xe8fff8), 0, .34, 0, .13, .13, .13, 14); for (const q of [-1, 0, 1]) { tap(G, [[0, .4, 0], [q * .2, .52, 0], [q * .2, .8, 0], [q * .17, q ? 1.16 : 1.5, 0]], u => .055 * (1 - u * .8), M, 1, null, 12, 7); add(new T.ConeGeometry(.07, .2, 4), g, G, q * .17, q ? 1.18 : 1.52, 0); } for (const q of [-1, 1]) ball(G, L, q * .16, .3, 0, .09, .12, .06, 8).rotation.z = -q * .7; }
  else if (i === 9) { plate(G, [[-.1, .24], [-.17, .6], [-.13, 1.1], [.06, 1.5], [.15, 1.08], [.15, .58], [.1, .24]], M, .1); tap(G, [[-.04, .34, .08], [.03, .7, .08], [-.02, 1.1, .08], [.05, 1.36, .06]], () => .018, mat(c), 1, null, 10, 5); for (const [x, y, q] of [[-.2, .34, .9], [.2, .4, -.9], [-.18, .84, .8]]) leafB(G, x, y, 0, .16, mat(x > 0 ? b : 0x3f9a5a), q); ball(G, mat(0xe0432c), .08, .28, .1, .07, .06, .06, 8); }
  else { add(new T.CylinderGeometry(.09, .09, .5, 12), mat(0xe0342c), G, 0, .5, 0); for (const y of [.28, .5, .72]) add(new T.TorusGeometry(.095, .025, 6, 16), g, G, 0, y, 0).rotation.x = Math.PI / 2; add(new T.CylinderGeometry(.025, .03, .4, 8), mat(0x8a8a9a), G, 0, .9, 0); spray(G, 0, 1.2, 0, .3, 16); }
  return G;
};
const brushOf = i => () => {
  const [a, b, c, d, e] = WC[i], G = new T.Group, g = GOLD(), Y = 1.04, ring = (y, m = g, r = .105) => add(new T.TorusGeometry(r, .035, 8, 18), m, G, 0, y, 0).rotation.x = Math.PI / 2;
  const tip = [0x3f8a3a, 0x3a1c9c, 0xe02c10, 0x2a86f0, 0x6a20d8, 0x1f8a3c, 0x24389c, 0xe81838, 0x0c8a9c, 0x6a3a1c, 0xe02c86][i], S = (u, t) => lerpc(0xfff6e4, tip, (u - .3 + .06 * Math.sin(t * 4)) * 6), F = i === 1 || i === 6 || i === 4;
  add(new T.CylinderGeometry(.085, .1, 1.75, 14), mat(F ? c : i === 9 ? a : i === 3 ? 0xa8d4f8 : i === 0 ? a : c), G, 0, .1, 0); for (const y of [-.74, .5, .94]) ring(y); add(new T.CylinderGeometry(.2, .12, .22, 16), mat(a), G, 0, Y, 0);
  tap(G, [[0, 1.1, 0], [0, 1.4, 0], [.02, 1.72, 0], [.12, 2.08, 0]], u => .34 * Math.pow(Math.sin(Math.PI * (u * .76 + .24)), .9) + .005, mat(0xffffff), 1, S, 24, 16);
  if (i === 0) { for (const y of [-.36, .12]) ring(y, mat(c)); for (const [x, y, q] of [[.24, 1.0, -1], [-.24, 1.04, 1], [.16, .3, -.9], [-.16, -.1, .9]]) leafB(G, x, y, 0, .24, mat(x > 0 ? 0x5cb050 : 0x3f8a3a), q); }
  else if (i === 1) { for (const q of [-1, 1]) plate(G, [[q * .14, .94], [q * .5, 1.3], [q * .2, 1.14]], mat(0x6a70a8, { metalness: .8 }), .05); star(G, 0, Y, .2, .13, FLAT(0xffe890)); ring(.3, FLAT(b)); ring(-.1, FLAT(b)); }
  else if (i === 2) { ball(G, PAPER(a), 0, .74, 0, .24, .2, .24, 18); for (const y of [.56, .92]) add(new T.CylinderGeometry(.14, .14, .06, 14), g, G, 0, y, 0); for (const q of [-1, 1]) tassel(mv(grp(G), 6, [q * .22, .66, 0]), q * .22, .66, 0, .22, mat(0xc8201c)); }
  else if (i === 3) { const A = PAPER(0x3aa4f8), B = PAPER(0xb8ecff); for (let k = 0; k < 6; k++) { const q = k * 1.047; gem(G, Math.sin(q) * .22, .98, Math.cos(q) * .22, .09, .26, k % 2 ? A : B, -Math.sin(q) * .5); } gem(G, 0, -.84, 0, .12, .2, A); flake(G, 0, Y, .24, .16, FLAT(0xf4fdff)); }
  else if (i === 4) { for (const q of [-1, 1]) zap(G, q * .32, 1.06, 0, .5, FLAT(b), -q * .5); zap(G, 0, .7, .12, .34, FLAT(e)); ring(.2, mat(d)); }
  else if (i === 5) { for (let k = 0; k < 6; k++) { const w = grp(G); w.rotation.y = k * 1.047; const o = ball(w, mat(k % 2 ? 0x5cc060 : a), 0, .92, .2, .12, .32, .03, 10); o.rotation.x = .42; } ball(G, mat(0xffd84a), 0, -.84, 0, .12, .15, .12, 10); }
  else if (i === 6) { cres(G, 0, .98, .02, .36, FLAT(b), 1.57); for (const q of [-1, 1]) ball(G, PAPER(d), q * .17, .74, 0, .06, .06, .06, 8); star(G, 0, .3, .11, .1, FLAT(b)); }
  else if (i === 7) { for (const [y, r] of [[.76, .2], [.46, .18], [.18, .16]]) { ball(G, PAPER(a), 0, y, 0, r, r * .9, r, 16); ball(G, FLAT(e), .07, y + .06, r * .85, .04, .035, .02, 6); } for (const q of [-1, 1]) ball(G, mat(0x18b8a0), q * .14, -.66, .05, .14, .09, .05, 8).rotation.z = q * .45; }
  else if (i === 8) { for (let k = 0; k < 8; k++) { const q = k / 8 * 6.283, o = ball(G, k % 2 ? mat(b) : mat(0xfff0e0), Math.sin(q) * .2, .96, Math.cos(q) * .2, .09, .18, .06, 9); o.rotation.set(Math.cos(q) * .5, 0, -Math.sin(q) * .5); } ball(G, PAPER(0xe8fff8), 0, -.84, 0, .13, .13, .13, 12); star(G, 0, .6, .12, .13, mat(0xff7a5a)); }
  else if (i === 9) { for (const [x, y, q] of [[.22, 1.0, -.9], [-.22, 1.0, .9], [.15, .42, -.9], [-.15, .08, .9], [.14, -.3, -1]]) leafB(G, x, y, 0, .22, mat(x > 0 ? b : 0x3f9a5a), q); for (const [x, z] of [[.05, .2], [-.09, .17]]) ball(G, mat(0xe0432c), x, .98, z, .07, .06, .07, 8); }
  else { for (const q of [-1, 1]) spray(G, q * .3, 1.0, 0, .2, 10); ring(.2, mat(0x3a5ad0)); ring(-.2, mat(0x3a5ad0)); star(G, 0, .72, .12, .14, FLAT(0xffe070)); }
  tassel(mv(grp(G), 6, [0, -.9, 0]), 0, i === 3 || i === 5 || i === 8 ? -1 : -.82, 0, .32, mat(i === 7 || i === 2 ? 0xffc040 : 0xe0382e)); return G;
};
for (let i = 0; i < 11; i++) { const k = 'fan' + (i > 9 ? 'a' : i), O = { rough: .45, side: T.DoubleSide }; make['yanS_' + k] = lazy(bladeOf(i), O); make['yan_' + k] = lazy(() => { const G = new T.Group; for (const s of [-1, 1]) { const m = bladeOf(i)(); m.position.set(-s * .32, -.5, s * .1); m.rotation.z = -s * .62; G.add(m); } return G; }, O); make['mo_' + k] = lazy(brushOf(i), O); }
// 偶偶的戲偶：每種武器一套服裝。ouS0 武將、ouS1 小旦，ou_ 是兩個一起的圖示
for (let i = 0; i < 11; i++) { const k = 'fan' + (i > 9 ? 'a' : i), O = { rough: .5, side: T.DoubleSide }; for (const q of [0, 1]) make['ouS' + q + '_' + k] = lazy(() => puppet(q, i), O); make['ou_' + k] = lazy(() => { const G = new T.Group; for (const q of [0, 1]) { const m = puppet(q, i); m.position.set(q ? .5 : -.5, 0, q ? -.1 : .1); m.rotation.y = q ? -.2 : .25; G.add(m); } return G; }, O); }
// 展示用柔光材質只套在獨立實例，與戰鬥共用網格、分開處理燈光和表情。
export function stylePortrait(m) {
  m.f.wink={value:0};
  m.f.clock={value:0};
  const eyes=`if(K<2.5){
    float smile=fA.w*(fk.x>0.?1.-wink:1.);
    if(K>1.5){q*=1.-smile;q.xy+=fB.xy;}
    q.x*=1.02;
    q.y*=mix(fA.x*1.08,.19,smile);
    q.y+=smile*(.08-q.x*q.x*3.25);
    q.z+=.008;
  }`;
  const pose=FACE.replace(/if\(K<2.5\).*?\n/,eyes+'\n');
  for (const mesh of m.children) {
    const M=mesh.material;
    const metal=M.metalness>.5;
    if (!M.isMeshBasicMaterial) {
      mesh.receiveShadow=true;
      M.metalness=metal ? .30 : 0;
      M.roughness=metal ? .26 : .47;
    }
    M.customProgramCacheKey=()=> 'palStudio'+(metal?'Gold':'Silk');
    M.onBeforeCompile = shader=>{
      animate(shader,m.f);
      shader.uniforms.uW=m.f.clock;
      shader.uniforms.wink=m.f.wink;
      shader.vertexShader='uniform float wink;\n'+shader.vertexShader.replace(FACE,pose);
      if (!M.isMeshBasicMaterial) shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
        float rim=pow(1.-max(dot(normalize(vViewPosition),normal),0.),3.);
        float gloss=pow(max(0.,dot(normal,normalize(vec3(-.34,.55,.76)))),35.);
        outgoingLight+=rim*vec3(.38,.27,.45)*smoothstep(-.6,.45,normal.y);
        outgoingLight+=gloss*vec3(.34,.28,.21);
        outgoingLight*=mix(vec3(.96,.89,1.),vec3(1.06,1.04,1.),smoothstep(-.65,.65,normal.y));
        #include <opaque_fragment>`);
    };
  }
}
