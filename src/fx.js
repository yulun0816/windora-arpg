// 技能特效：只管好看，不影響規則。全部重複使用，超過上限就丟掉最舊的
import * as T from 'three';
import { glowMat } from './world.js';
import { make } from './chars.js';
const TAU = Math.PI * 2, rnd = (a, b) => a + Math.random() * (b - a), END = '\n#include <colorspace_fragment>\n}';
const sh = (fs, u = {}, vs = 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}') => new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, vertexShader: vs, fragmentShader: 'varying vec2 v;uniform vec3 c;uniform float q,o,t;' + fs + END, uniforms: { c: { value: new T.Color }, q: { value: 0 }, o: { value: 1 }, t: { value: 0 }, ...u } });
const N2 = 'float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+1.),f.x),f.y);}';
const flat = new T.PlaneGeometry(2, 2).rotateX(-Math.PI / 2);
const BURST = N2 + 'void main(){vec2 p=v*2.-1.;float r=length(p),a=atan(p.y,p.x),k=1.-pow(1.-q,2.5),e=k*.94;float ring=smoothstep(.07,0.,abs(r-e))*1.15+smoothstep(.34,0.,e-r)*step(r,e)*.55;float ray=pow(ns(vec2(a*7.,r*2.5-q*3.)),3.)*smoothstep(e,e*.35,r)*smoothstep(.0,.25,r)*2.2;gl_FragColor=vec4(mix(c,vec3(1.),smoothstep(.035,0.,abs(r-e))*.3),1.)*(ring+ray)*pow(1.-q,1.3)*o;';
const SWIRL = 'void main(){vec2 p=v*2.-1.;float r=length(p),a=atan(p.y,p.x);float s=pow(.5+.5*sin(a*3.+log(r+.05)*7.+t*11.),3.)+.4*pow(.5+.5*sin(a*5.+log(r+.05)*4.+t*7.),4.);gl_FragColor=vec4(c,1.)*s*smoothstep(1.,.45,r)*smoothstep(.05,.3,r)*o;';
const PILLAR = N2 + 'void main(){float s=pow(ns(vec2(v.x*16.,v.y*2.-q*5.)),2.)*1.8+.25;gl_FragColor=vec4(c,1.)*s*pow(max(0.,1.-v.y),1.6)*smoothstep(0.,.12,q)*.75*(1.-q)*o;';
const FUNNEL = N2 + 'void main(){float a=v.x*6.2832;float s=pow(.5+.5*sin(a*2.+v.y*10.-t*12.),4.)+.7*pow(.5+.5*sin(a*3.+v.y*15.-t*17.),7.);s*=.6+.7*ns(vec2(v.x*9.,v.y*5.-t*3.));gl_FragColor=vec4(mix(c,vec3(1.),min(.5,s*.12)),1.)*s*.72*smoothstep(0.,.12,v.y)*smoothstep(1.,.7,v.y)*o;';
// 同一張風刃平面畫出白色刃尖、內弧與向後收束的風痕。
export const bladeMat = () => sh(`
void main(){
  vec2 p=(v*2.-1.)*1.3+vec2(.5,0.);
  float r=length(p), a=abs(atan(p.y,p.x));
  float arc=1.-smoothstep(.22,1.38,a);
  float d=1.06-r-.075*a*a;
  float rim=1.-smoothstep(.012,.032+arc*.09,abs(d));
  float inner=1.-smoothstep(.005,.055,abs(d-.18-.05*sin(4.*a)));
  float tail=smoothstep(0.,.09,d)*(1.-smoothstep(.1,.84,d));
  float streak=pow(.5+.5*sin(24.*d+5.*a-t*24.),3.);
  vec3 hue=mix(c,vec3(.85,1.,1.),rim*.78);
  gl_FragColor=vec4(hue,1.)*(rim*1.48+inner*.76+tail*(.35+streak*.58))*arc*o;
`);
export const bladeGeo = flat.clone();

// 燈籠王頭上的火：兩層會往上燒的火牆。r 是生氣程度
export const kingFire = (cold = 0) => {
  const N = 40, M = 10, g = new T.BufferGeometry, p = [], u = [], ix = []; for (let j = 0; j <= M; j++) for (let i = 0; i <= N; i++) { const a = (i / N - .5) * 3.3, y = j / M, r = 1.12 + y * 2.1; p.push(Math.sin(a) * r * (1 - y * .22), Math.cos(a) * r * .92 + .15 + y * y * .5, -.35 - Math.abs(Math.sin(a)) * .25 - y * .35); u.push(i / N, y); if (i < N && j < M) { const k = j * (N + 1) + i; ix.push(k, k + 1, k + N + 1, k + 1, k + N + 2, k + N + 1); } } g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); g.setIndex(ix);
  const F = N2 + `uniform float r;void main(){float x=v.x*9.+q*3.7,y=v.y;float w=ns(vec2(x*.8,y*2.-t*1.6))-.5;x+=w*2.2*y;float n=ns(vec2(x*1.2,y*2.6-t*3.2))*.62+ns(vec2(x*2.6,y*5.-t*5.6))*.38;float tall=(.34+.3*ns(vec2(x*.75,t*1.3+q*9.))+.16*r)*smoothstep(0.,.16,v.x)*smoothstep(1.,.84,v.x)*(1.1-.5*abs(v.x-.5));float f=smoothstep(0.,.42,tall-y+(n-.5)*.85*(.35+y));vec3 A=mix(vec3(.75,.03,.0),vec3(.02,.12,.9),c.x),B=mix(vec3(1.15,.2,.01),vec3(.08,.5,1.2),c.x),D=mix(vec3(1.5,.72,.1),vec3(.6,1.2,1.5),c.x);vec3 k=mix(A,B,smoothstep(.25,.75,f));k=mix(k,D,smoothstep(.75,1.,f)*smoothstep(.5,.0,y));gl_FragColor=vec4(k,f*.94);`;
  const G = new T.Group, ms = [0, 1].map(i => { const m = new T.Mesh(g, sh(F, { r: { value: 0 } })); m.material.blending = T.NormalBlending; m.material.uniforms.q.value = i; m.material.uniforms.c.value.setRGB(cold, 0, 0); m.position.z = i ? -.18 : .1; if (i) m.scale.set(1.1, 1.14, 1); m.renderOrder = 1 - i; G.add(m); return m; });
  G.tick = (t, r) => ms.forEach((m, i) => { m.material.uniforms.t.value = t * (1 + r * .35) + i * 5; m.material.uniforms.r.value = r; }); return G;
};
export const makeFx = S => {
  const live = [], pool = {}, fx = { lite: false };
  const take = (k, mk) => { const m = (pool[k] ||= []).pop() || (() => { const m = mk(); m.renderOrder = 1; S.add(m); return m; })(); m.visible = true; return m; };
  const drop = f => { f.m.visible = false; pool[f.k].push(f.m); };
  const play = f => { if (live.length > 46) drop(live.shift()); f.a = 0; live.push(f); };
  const tint = (m, c, b = 1) => m.material.uniforms.c.value.set(c).multiplyScalar(b);
  fx.burst = (x, z, r, t, c, o = 1) => { const m = take('burst', () => new T.Mesh(flat, sh(BURST))); tint(m, c, 1); m.material.uniforms.o.value = o; m.position.set(x, .14, z); m.rotation.y = Math.random() * TAU; m.scale.setScalar(r); play({ k: 'burst', m, t }); };
  const cyl = new T.CylinderGeometry(1, 1, 1, 28, 1, true).translate(0, .5, 0);
  fx.pillar = (x, z, r, h, t, c, o = 1) => { const m = take('pillar', () => new T.Mesh(cyl, sh(PILLAR))); tint(m, c, 1); m.material.uniforms.o.value = o; m.position.set(x, 0, z); m.scale.set(r, h, r); play({ k: 'pillar', m, t }); };
  fx.flash = (x, y, z, s, t, c, o = .9) => { const m = take('flash', () => new T.Sprite(glowMat(0xffffff, 1))); m.material.color.set(c); m.position.set(x, y, z); play({ k: 'flash', m, t, s, o }); };
  // 火花：會拉長的光條
  const NS = 220, sg = new T.InstancedMesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, toneMapped: false }), NS), P = [...Array(NS)].map(() => ({ l: 0 })), C = new T.Color, M = new T.Matrix4, X = new T.Vector3, Y = new T.Vector3, Z = new T.Vector3, O = new T.Vector3; let pi = 0; sg.frustumCulled = false; for (let i = 0; i < NS; i++) sg.setColorAt(i, C.set(0)); S.add(sg);
  fx.sparks = (x, y, z, n, c, sp = 9, up = 4, a0 = 0, w = TAU) => { if (fx.lite) n = n / 2 | 0; for (let i = 0; i < n; i++) { const a = a0 + (Math.random() - .5) * w, v = sp * rnd(.4, 1.1); Object.assign(P[pi], { x, y, z, vx: Math.sin(a) * v, vz: Math.cos(a) * v, vy: up * rnd(.1, 1.2), l: 1, d: rnd(2, 4), s: rnd(.06, .12) }); sg.setColorAt(pi, C.set(c).multiplyScalar(1.25)); pi = (pi + 1) % NS; } sg.instanceColor.needsUpdate = true; };
  // 花瓣：龍捲風帶著轉，結束時炸開
  const NP = 90, pg = new T.InstancedMesh(new T.CircleGeometry(.13, 5).scale(1, .62, 1), new T.MeshBasicMaterial({ side: T.DoubleSide, toneMapped: false }), NP), E = new T.Euler, Q = new T.Quaternion, PC = [0xffb0d0, 0xffe090, 0xffffff, 0x9adcff]; pg.frustumCulled = false; for (let i = 0; i < NP; i++) pg.setColorAt(i, C.set(PC[i % 4])); S.add(pg);
  const s0 = make.sky().children[0], sl = new T.InstancedMesh(s0.geometry, s0.material, 10); let n2 = 0; sl.frustumCulled = false; S.add(sl);
  // 衝刺風尾
  const NT = 18, tg = new T.BufferGeometry, tp = new Float32Array(NT * 6), tu = new Float32Array(NT * 4), ti = [], tr = []; for (let i = 0; i < NT; i++) { tu.set([i / (NT - 1), 0, i / (NT - 1), 1], i * 4); if (i < NT - 1) ti.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); } tg.setAttribute('position', new T.BufferAttribute(tp, 3)); tg.setAttribute('uv', new T.BufferAttribute(tu, 2)); tg.setIndex(ti);
  const tm = new T.Mesh(tg, sh(N2 + 'void main(){float e=abs(v.y*2.-1.);float s=pow(ns(vec2(v.x*3.-t*5.,v.y*13.)),2.)*2.2+smoothstep(.5,0.,e)*.45;gl_FragColor=vec4(mix(c+.25,c,smoothstep(0.,.3,v.x)),1.)*s*(1.-v.x)*smoothstep(1.,.6,e)*o;')); tm.frustumCulled = false; tm.visible = false; tm.renderOrder = 1; S.add(tm);
  fx.trail = (x, z, on, dt, col = 0x6ac0ff) => { for (const p of tr) p.a += dt; while (tr.length && tr[tr.length - 1].a > .38) tr.pop(); if (on) { const L = tr[0]; if (L && Math.hypot(x - L.x, z - L.z) > 6) tr.length = 0; if (!L || Math.hypot(x - L.x, z - L.z) > .15) tr.unshift({ x, z, a: 0 }); if (tr.length > NT) tr.pop(); } tm.visible = tr.length > 1; if (!tm.visible) return; tint(tm, col, 1.15); tm.material.uniforms.o.value = Math.max(0, 1 - tr[0].a / .38); for (let i = 0; i < NT; i++) { const p = tr[Math.min(i, tr.length - 1)], n = tr[Math.min(i + 1, tr.length - 1)], q = tr[Math.max(0, Math.min(i, tr.length - 1) - 1)]; let dx = q.x - n.x, dz = q.z - n.z; const l = Math.hypot(dx, dz) || 1, w = .95 * (1 - i / NT * .6); dx *= w / l; dz *= w / l; tp.set([p.x - dz, .75, p.z + dx, p.x + dz, .75, p.z - dx], i * 6); } tg.attributes.position.needsUpdate = true; };
  // 龍捲風外殼：兩層旋轉的風牆加地上的漩渦
  const fg = (() => { const p = [], u = [], ix = [], A = 30, H = 9; for (let j = 0; j <= H; j++) for (let i = 0; i <= A; i++) { const y = j / H, a = i / A * TAU, r = .24 + 1.3 * Math.pow(y, 1.25); p.push(Math.cos(a) * r, y * 3.1, Math.sin(a) * r); u.push(i / A, y); if (j < H && i < A) { const k = j * (A + 1) + i; ix.push(k, k + 1, k + A + 1, k + 1, k + A + 2, k + A + 1); } } const g = new T.BufferGeometry; g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); g.setIndex(ix); return g; })();
  fx.shell = () => { const g = new T.Group, a = new T.Mesh(fg, sh(FUNNEL)), b = new T.Mesh(fg, sh(FUNNEL)), s = new T.Mesh(flat, sh(SWIRL)), l = new T.Sprite(glowMat(0xffffff, .5)); b.scale.set(.62, 1.06, .62); s.position.y = .1; s.scale.setScalar(2.1); l.position.y = 1; l.scale.setScalar(4.6); g.add(a, b, s, l); g.children.forEach(c => c.renderOrder = 1); return g; };
  const TC = [[0x1464ff, 0x28c8ff], [0x1464ff, 0xffa820], [0x18a0ff, 0xff8a18], [0xff5a18, 0xffc030], [0xff2a80, 0xffa820]];
  fx.tornCol = l => TC[Math.min(4, l)];
  fx.update = (dt, t, tors, cam) => {
    for (let i = live.length; i--;) { const f = live[i]; f.a += dt; const q = f.a / f.t; if (q >= 1) { drop(f); live.splice(i, 1); continue; } if (f.k === 'mark') f.m.material.uniforms.o.value = .55 * (1 - q); else if (f.k === 'flash') { f.m.scale.setScalar(f.s * (.6 + .4 * Math.sqrt(q))); f.m.material.opacity = f.o * (1 - q) ** 2; } else { f.m.material.uniforms.q.value = q; } }
    let any = false; for (let i = 0; i < NS; i++) { const p = P[i]; if (p.l > 0) { any = true; p.l -= dt * p.d; const f = Math.exp(-dt * 3.2); p.vx *= f; p.vz *= f; p.vy = p.vy * f - dt * 7; p.x += p.vx * dt; p.y = Math.max(.1, p.y + p.vy * dt); p.z += p.vz * dt; Y.set(p.vx, p.vy, p.vz); const v = Y.length() || 1; Y.divideScalar(v); O.set(p.x, p.y, p.z); Z.subVectors(cam.position, O).normalize(); X.crossVectors(Y, Z).normalize().multiplyScalar(p.s * Math.max(0, p.l)); Y.multiplyScalar(Math.min(1.5, .12 + v * .1) * Math.max(.15, p.l)); M.makeBasis(X, Y, Z).setPosition(O); } else M.makeScale(0, 0, 0); sg.setMatrixAt(i, M); } sg.visible = any; sg.instanceMatrix.needsUpdate = true;
    let n = 0; const per = fx.lite ? 14 : 30; for (const w of tors) { const k = w.m.children[1], cs = (w.ec || fx.tornCol(w.lv)); k.children.forEach((m, i) => { if (i < 3) { tint(m, cs[i === 1 ? 1 : 0], i === 2 ? .8 : 1.15); m.material.uniforms.t.value = t; m.material.uniforms.o.value = i === 2 ? .75 : 1; } else { m.material.color.set(cs[1]); m.material.opacity = .16 + .05 * Math.sin(t * 17); } }); k.rotation.y = -w.m.rotation.y; k.children[1].rotation.y = -t * 3; for (let i = 0; i < per && n < NP; i++) { const u = (i * .618 + t * (.35 + i % 3 * .1)) % 1, a = -t * (7 - u * 2) + i * 2.4, r = (.35 + 1.25 * u ** 1.1) * w.r / 1.75 * 1.05 * w.g, s = Math.sin(u * Math.PI) * Math.min(1, w.l * 4); Q.setFromEuler(E.set(t * 5 + i, i, t * 7)); M.compose(O.set(w.x + Math.cos(a) * r, .2 + u * 3.3 * w.r / 1.75, w.z + Math.sin(a) * r), Q, X.setScalar(s * 1.45)); pg.setMatrixAt(n++, M); } }
    n2 = 0; for (const w of tors) if (w.lv > 1) for (let i = 0; i < Math.min(5, w.lv + 1) && n2 < 10; i++) { const a = -t * 3.4 + i / Math.min(5, w.lv + 1) * TAU, r = (1 + .35 * Math.sin(t * 2 + i)) * w.r / 1.75 * w.g, s = .3 * w.g * Math.min(1, w.l * 4); Q.setFromEuler(E.set(.25, t + i, .2)); M.compose(O.set(w.x + Math.cos(a) * r, 1.2 + i * .42, w.z + Math.sin(a) * r), Q, X.setScalar(s)); sl.setMatrixAt(n2++, M); } sl.count = n2; sl.visible = n2 > 0; sl.instanceMatrix.needsUpdate = true;
    pg.count = n; pg.visible = n > 0; pg.instanceMatrix.needsUpdate = true;
  };
  // 地上慢慢淡掉的痕跡
  fx.mark = (x, z, r, c, t = 2.2) => { const m = take('mark', () => new T.Mesh(flat, sh(SWIRL))); tint(m, c, .8); m.material.uniforms.t.value = Math.random() * 9; m.position.set(x, .09, z); m.scale.setScalar(r); play({ k: 'mark', m, t }); };
  fx.clear = () => { live.forEach(drop); live.length = 0; tr.length = 0; P.forEach(p => p.l = 0); };
  return fx;
};
