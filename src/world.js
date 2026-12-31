// 地圖（平溪村、冰雪村莊、雲上雷廟、燈火夜市）：地面、房子（暗／亮兩份）、燈塔、天空
import * as T from 'three';
import { add, ball, bake, mat, tap, make, fluff, puffs, bigDrum } from './chars.js';

let sd = 5; const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
export const RAD = 21; // 可以走動的半徑
const MAP = [
  { lamps: [[-12.5, 2.5], [12.5, -1.5], [-.5, -14.5]], ice: [], plaza: 3.4, props: [[-7, -16, 'h', .35, 0], [6.5, -16, 'h', -.35, 2], [-15.5, -5, 'h', .9, 3], [15.5, -8.5, 'h', -.9, 1], [-17, 9, 'h', 1.4, 1], [17, 6.5, 'h', -1.4, 0], [-7, -6.5, 't', 1.3, 2], [7, -7.5, 't', 1.2, 0], [-6.5, 7.5, 't', 1.2, 2], [6.5, 7, 't', 1.2, 1], [5, 16, 't', 1.1, 2]], crates: [[-5.1, -15.3, 1], [8.5, -15.1, 0], [-14.2, -3.4, 1], [14.5, -6.7, 0], [-15.6, 10.4, 0], [15.8, 8, 1]] },
  { lamps: [[-13, -4], [12.5, 4], [1, -15]], ice: [[0, 0, 5], [-8.2, 8.2, 3.5], [9.4, -7.6, 3.9]], plaza: 6.1, props: [[-7.5, -15.5, 'h', .35, 0], [8.8, -15, 'h', -.4, 2], [-17.2, 3, 'h', 1.5, 3], [17, -4, 'h', -1.3, 1], [-15, 12, 'h', 2.2, 1], [16, 11.5, 'h', -2.1, 0], [-7, -8.5, 't', 1.5, 0], [4.4, -9.8, 't', 1.25, 1], [-4, 13.5, 't', 1.2, 2], [6.6, 9, 't', 1.4, 0], [5, 16.5, 't', 1.2, 1], [-3.6, 7.6, 'm', 1, 0], [9.6, 13.5, 'm', 1.15, 1], [-11.5, -11, 'm', 1.1, 0]], crates: [[-5.6, -14.9, 1], [10.8, -14.2, 0], [-15.6, 4.6, 0], [15.6, -2.2, 1], [-12.9, 11.6, 1]] },
  { lamps: [[-13, -1], [11, -11], [12.5, 7]], ice: [[-1.5, -11.5, 3.1], [6.2, 5.2, 2.7], [-8, 9.5, 3]], plaza: 4.6, drums: [[-6.6, -5.4], [6.4, -4.4], [-5.2, 5.8], [4.2, 11.2]], props: [[-9.5, -14.5, 'h', .55, 0], [2.6, -17.2, 'h', -.1, 2], [17.2, -3.5, 'h', -1.4, 1], [-17.2, 6, 'h', 1.4, 3], [-10, 15, 'h', 2.4, 2], [9.5, 15.5, 'h', -2.5, 0], [-13.5, -8.5, 't', 1.1, 0], [16.4, 2.4, 't', 1.1, 1], [-3.5, 15.5, 't', 1, 2]], crates: [[-7.6, -13.9, 1], [15.8, -5.2, 0], [-15.6, 7.6, 1]] },
  { lamps: [[-13, -4.5], [13, -1.5], [.5, -15]], ice: [], plaza: 5, props: [[-9, -15, 'h', .5, 0], [9.5, -14.5, 'h', -.5, 2], [-17.5, 3.5, 'h', 1.4, 3], [17.5, 6, 'h', -1.4, 1], [-14.5, 12.5, 'h', 2.2, 1], [14.5, 13.5, 'h', -2.3, 0], [-5.4, 16.2, 't', 1.1, 2], [6.2, 16.6, 't', 1.1, 1]], crates: [[-7, -14.6, 1], [11.6, -13.4, 0], [-16, 5.2, 1], [15.8, 7.8, 0]] },
  { lamps: [[-12.5, -5], [12.5, -4], [.5, -14.5]], ice: [], plaza: 4.4, docks: [[0, 0, 4.7], [-12.5, -5, 3.9], [12.5, -4, 3.9], [.5, -14.5, 3.9], [-7.2, 8.6, 2.7], [7.6, 7.8, 2.7], [6.6, -9.8, 2.2], [-6, -11, 2.2]], props: [[-18, 6.5, 'h', 1.4, 3], [18, 7.5, 'h', -1.4, 0], [-13.5, 14, 'h', 2.3, 1], [13.5, 14.5, 'h', -2.3, 2], [-16.6, -11.5, 't', 1.1, 0], [17, -11, 't', 1.15, 1], [-4.6, 15.8, 't', 1.1, 2], [5.4, 16.2, 't', 1.2, 0], [-17.6, .4, 't', 1, 1]], crates: [[-15.8, 8.4, 1], [16, 9.6, 0], [-11, 15.2, 0], [15.4, -8.2, 1]] },
  { lamps: [[-13, -.6], [13, -.4], [.5, -15.2]], ice: [], plaza: 4.2, rails: [[0, 6.6, 0], [0, -7.8, 0]], props: [[-9.5, -13.6, 'h', .5, 3], [10, -13.2, 'h', -.5, 0], [-15, 11.5, 'h', 2.2, 1], [15, 12, 'h', -2.2, 2], [-6.6, -3.6, 't', 1.15, 0], [7, 2.9, 't', 1.2, 1], [-6.4, 11.6, 't', 1.1, 2], [6.8, 12.4, 't', 1.2, 0], [-17.4, -4.4, 't', 1.2, 1], [17.6, -4, 't', 1.2, 2], [5, -11.6, 't', 1.1, 0]], crates: [[-7.8, -14, 1], [11.9, -12.4, 0], [-13.6, 10.4, 0]] },
  { lamps: [[-13.2, 1.5], [13.2, 1], [0, -15]], ice: [], plaza: 6.4, forts: [[-8.6, 8.4], [8.8, 8], [-9, -7.6], [9, -8], [0, -8.6]], props: [[-9.6, -15.4, 'h', .5, 0], [9.8, -15.2, 'h', -.5, 2], [-17.8, -5.6, 'h', 1.3, 3], [17.8, -6, 'h', -1.3, 1], [-15.4, 11.4, 'h', 2.2, 1], [15.4, 11.6, 'h', -2.2, 0], [-5.2, 16, 't', 1.1, 2], [5.6, 16.4, 't', 1.1, 0], [-16.8, 6, 't', 1, 1], [16.9, 6, 't', 1, 2]], crates: [[-8, -15.8, 1], [11.6, -14.4, 0], [-16.6, -3.6, 0], [16.4, -4, 1]] }
];
// 蜂炮的炮城位置，規則在 game.js
export const FORTS = [];
// 林鐵的軌道 [經過的點 x, z, 方向]：方向 0 是東西向。小火車的規則在 game.js
export const RAILS = [];
const offRail = (x, z, m) => RAILS.every(([a, b, q]) => Math.abs((x - a) * Math.sin(q) - (z - b) * Math.cos(q)) > m);
// 海港的潮水：uTide 是水位（0 退潮、1 漲潮）。地勢中間高、外面低，木棧台永遠是乾的。這裡和地面著色器的算法要一樣
export const DOCKS = [], uTide = { value: 0 };
const ground = (x, z) => { let h = 1 - Math.hypot(x, z) / 22; for (const [a, b, q] of DOCKS) h = Math.max(h, 1 + (q - Math.hypot(x - a, z - b)) * .8); return h; };
export const wet = (x, z) => MI === 4 && ground(x, z) < uTide.value * .93;
// 夜市可以打壞的東西 [x, z, 種類, 方向]，實際的規則在 game.js
export const STALLS = [
  [-7.6, 1.2, 'cart0', 1.2], [7.8, 2.4, 'cart1', -1.2], [-6.2, 9, 'cart2', .9], [6.6, 9.6, 'cart3', -.8], [-7.4, -9.4, 'cart1', .5], [8, -8.4, 'cart2', -.6], [-13, 7.4, 'cart3', 1.3], [13.4, 9.2, 'cart0', -1.2],
  [-9.4, 4.8, 'crate', .4], [9.6, 5.8, 'crate', 1], [-3.6, -8.4, 'crate', .2], [4.8, -11, 'crate', .8], [-10.4, -11.2, 'crate', 0], [12, -9.6, 'crate', .5], [4, -17.4, 'crate', .3], [-17.2, -.6, 'crate', .6],
  [-5.6, 3.6, 'lampB', 0], [5.8, 4.4, 'lampB', 3.1], [-4.4, -5.4, 'lampB', 0], [5, -5, 'lampB', 3.1], [-8.4, 11.6, 'lampB', .4], [9.2, 12, 'lampB', 2.8], [-9.6, -1.4, 'lampB', .3], [9.6, -5.2, 'lampB', 2.9],
  [-8.6, -4.4, 'boomB', 0], [8.8, -1.2, 'boomB', 0], [-3.4, 9.8, 'boomB', 0], [2.6, -7.6, 'boomB', 0], [4, 7.4, 'boomB', 0]
];
export const LAMPS = MAP[0].lamps.map(l => [...l]);
export const ICE = []; // 結冰的地方 [x, z, 半徑]
let SN = false, TD = false, NM = false, HB = false, FR = false, FT = false, MI = 0; // 正在蓋雪地、雷廟、夜市、海港；第幾張地圖
export const uFz = { value: new T.Vector3(0, 0, -9) }, uStorm = { value: 0 }; // 王讓地面結冰的範圍、暴風雪
export const START = [0, 13];
export const DRUMS = []; // 大鼓 [x, z]
export const uBolt = { value: 0 }; // 閃電亮度
export const solids = []; // [x, z, 半徑]
const glowT = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), q = g.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(.35, 'rgba(255,255,255,.4)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); return new T.CanvasTexture(c); })();
export const glowMat = (c, o = .6) => new T.SpriteMaterial({ map: glowT, color: c, opacity: o, blending: T.AdditiveBlending, depthWrite: false, fog: false });
export const glow = (p, x, y, z, s, c, o) => { const m = new T.Sprite(glowMat(c, o)); m.position.set(x, y, z); m.scale.setScalar(s); p.add(m); return m; };
export const decal = (p, x, z, s, c, o = .5) => { const m = new T.Mesh(new T.PlaneGeometry(s, s), new T.MeshBasicMaterial({ map: glowT, color: c, transparent: true, opacity: o, blending: T.AdditiveBlending, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(x, .04, z); p.add(m); return m; };

const FLAT = c => new T.MeshBasicMaterial({ color: c }), box = (G, w, h, d, m, x, y, z) => add(new T.BoxGeometry(w, h, d), m, G, x, y, z);
const WALLS = [[0xffe0bc, 0xf6c4a8, 0xe8d8f4, 0xffdc98], [0xdce6f8, 0xf0e4e0, 0xcfdcf4, 0xe6e0f4], [0xd84a40, 0xc83c48, 0xe0584a, 0xb83a50], [0xf4c890, 0xe8a0a0, 0xa8d8d0, 0xf0d0a0], [0xf6f0e4, 0xa8dce0, 0xffd8b8, 0xc8e4f4], [0xc88a5c, 0xb87850, 0xd8a070, 0xa86c4c], [0xe05a44, 0xf0b87c, 0xd84a4a, 0xf4d8a8]], ROOFS = [[0xe2483a, 0xc23a56, 0x4a8ab4, 0xe07038], [0x3a66c0, 0x5088d8, 0x4a58b0, 0x3a8ab8], [0xe89a30, 0x8a4ae0, 0xe8a83c, 0x6a3cc8], [0x2a8a90, 0xd8403a, 0x8a3a7a, 0x3a6ab0], [0x2a7ab8, 0xe8683a, 0x1e9a98, 0xc8443c], [0x3a7a5a, 0xa83c34, 0x4a5a78, 0x8a5a3a], [0xf08a2a, 0xc83434, 0xe8a02a, 0x2a8a6a]], SNOWC = 0xe6f0ff;
const dim = (c, k = .7) => new T.Color(c).lerp(new T.Color(SN ? 0x34508c : TD ? 0x3a2c80 : NM ? 0x3e2c68 : HB ? 0x24447c : FR ? 0x1e4458 : FT ? 0x40244c : 0x3c3c78), SN ? k * .85 : k), snowC = lit => mat(lit ? SNOWC : 0x8ea8dc);
// 三張地圖共用同一套造型，只換配色：[點亮, 沒點亮]。瓦、瓦脊、燈塔的燈、石燈籠的燈、石燈籠金邊、光斑顏色、光斑濃淡 [亮地面, 亮光暈, 暗地面, 暗光暈]
const LOOK = [
  { tile: [0xe0392a, 0x972b52], ridge: [0xffcb55, 0xdc9751], lamp: [0xff9024, 0xa03245], post: [0xffb040, 0xce6533], edge: [0xffc765, 0xc8874e], paper: [0xffde83, 0xbf603c], frame: [0x872c27, 0x52254b], cloth: [0x386395, 0xc73c45], glow: [0xff8a2c, 0xff7641], o: [.32, .47, .15, .23] },
  { tile: [0x3f86dc, 0x34509c], ridge: [0xffd98a, 0x9cb4ec], lamp: [0xffa032, 0x5a4a9c], post: [0xffb850, 0xe08a58], edge: [0xffd890, 0xa8bce8], paper: [0xffe49a, 0xc07858], frame: [0x2c4a8c, 0x2a3468], cloth: [0xd84450, 0x3f7fd0], glow: [0xff9040, 0xff8a50], o: [.3, .42, .16, .26] },
  { tile: [0x8a3ee0, 0x4a2a8c], ridge: [0xffc840, 0xc89448], lamp: [0xffa028, 0x7a3a8c], post: [0xffb848, 0xc868c0], edge: [0xffd060, 0xb88a58], paper: [0xffe08a, 0xa85a78], frame: [0x6a2030, 0x3c1e50], cloth: [0x7a48d8, 0xe8a030], glow: [0xffa038, 0xd070ff], o: [.3, .42, .17, .27] },
  { tile: [0xe8443a, 0x8a2f5c], ridge: [0xffd050, 0xd08a58], lamp: [0xff8a24, 0xa03a6a], post: [0xffb040, 0xd86a50], edge: [0xffd068, 0xc88a58], paper: [0xffe08a, 0xc0606a], frame: [0x7a2a34, 0x4a2450], cloth: [0x1ea0a0, 0xe0508a], glow: [0xff8a3c, 0xff6a80], o: [.34, .46, .18, .28] },
  { tile: [0x1e9ab4, 0x23548c], ridge: [0xffe0a0, 0x9cb8d8], lamp: [0xffa030, 0x3a6a9c], post: [0xffb848, 0xd8885a], edge: [0xffdc90, 0xa8b8c8], paper: [0xffe8a8, 0xb87a60], frame: [0x2a4a6a, 0x26385c], cloth: [0xff7a50, 0x2aa8b8], glow: [0xff9a48, 0xff9a60], o: [.32, .44, .17, .27] },
  { tile: [0xc83a30, 0x6a3048], ridge: [0xffd870, 0xb89a68], lamp: [0xffa830, 0x5a6a5c], post: [0xffb848, 0xd88a50], edge: [0xffd880, 0xa8a878], paper: [0xffe8a0, 0xa87a50], frame: [0x5a2e20, 0x3a2a3a], cloth: [0x3a8a5a, 0xd8483a], glow: [0xffa040, 0xffa860], o: [.34, .46, .17, .27] },
  { tile: [0xf09028, 0x8a3a48], ridge: [0xffe060, 0xd8904a], lamp: [0xff6a28, 0x8a2c4c], post: [0xffb040, 0xe06a48], edge: [0xffd868, 0xc88850], paper: [0xffe48a, 0xb85a4c], frame: [0x8a2424, 0x4c2038], cloth: [0xffc030, 0xd83038], glow: [0xff8a38, 0xff7048], o: [.36, .48, .19, .29] }
];
const look = () => LOOK[MI];
// 光斑按區合批，避免為每盞燈新增光源或繪圖呼叫。
function villageLights(parent, props, lit) {
  const Q = look();
  const pools = [], halos = [];
  for (const [kind,x,z,a,s] of props) {
    if (kind === 'l') {
      pools.push([x, .036, z, lit ? 5.1 : 2.8]);
      halos.push([x, 1.2, z+.13, lit ? 2.9 : 1.55]);
    } else if (kind === 'h' && Math.hypot(x,z) < RAD+6.5) {
      const sn = Math.sin(a), cs = Math.cos(a);
      if (lit) pools.push([x+sn*s*1.4,.035,z+cs*s*1.4,7]);
      for (const d of [-1.2,1.2]) halos.push([x+(d*cs+1.3*sn)*s,1.22*s,z+(1.3*cs-d*sn)*s,lit?3.1:1.15]);
    } else if (kind === 't' && Math.hypot(x,z)<RAD && lit && (SN || TD)) {
      pools.push([x,.035,z,4.2]); halos.push([x,1.3*a,z+.5*a,2.9]);
    } else if (kind === 't' && Math.hypot(x,z)<RAD && lit) {
      halos.push([x+.68*a,.92*a,z+.48*a,2.4]);
      pools.push([x+.65*a,.035,z+.5*a,3.8]);
    }
  }
  for (const [points,ground] of [[pools,true],[halos,false]]) {
    if (!points.length) continue;
    const material = new T.MeshBasicMaterial({
      map:glowT, transparent:true, depthWrite:false, blending:T.AdditiveBlending,
      color:Q.glow[lit ? 0 : 1], opacity:Q.o[(lit ? 0 : 2) + (ground ? 0 : 1)]
    });
    const mesh = new T.InstancedMesh(new T.PlaneGeometry(1,1),material,points.length);
    const obj = new T.Object3D();
    obj.rotation.x = ground ? -Math.PI/2 : -.5;
    points.forEach(([x,y,z,d],i)=>{
      obj.position.set(x,y,z); obj.scale.setScalar(d); obj.updateMatrix();
      mesh.setMatrixAt(i,obj.matrix);
    });
    parent.add(mesh);
  }
}
// 兩層飛簷、金色瓦脊、簷下小鈴與燈座。沿用燈塔碰撞半徑。
function pavilion(H,lit,trim) {
  const Q = look(), k = lit ? 0 : 1, ridge = lit ? FLAT(Q.ridge[0]) : mat(Q.ridge[1]);
  const tile = mat(Q.tile[k]);
  for (const [y,r,h] of [[3.48,1.38,.84],[4.18,.89,.65]]) {
    const roof = add(new T.ConeGeometry(r*Math.SQRT2,h,4),tile,H,0,y+h/2,0);
    roof.rotation.y = Math.PI/4;
    if (SN) { // 每層屋簷都積著雪，邊緣掛冰柱
      const cap = add(new T.ConeGeometry(r*.9*Math.SQRT2,h*.96,4),snowC(lit),H,0,y+h*.62,0); cap.rotation.y = Math.PI/4;
      const ice = lit ? FLAT(0xc4ecff) : mat(0x86b4f4);
      for (const u of [-1,1]) {
        tap(H,[[-.9*r,y+.1,u*r*.9],[-.3*r,y+.1,u*r*.92],[.35*r,y+.11,u*r*.91],[.9*r,y+.1,u*r*.9]],q=>.085+.03*Math.sin(q*11),snowC(lit),1,null,9,6);
        tap(H,[[u*r*.9,y+.1,-.9*r],[u*r*.92,y+.1,-.2*r],[u*r*.91,y+.11,.4*r],[u*r*.9,y+.1,.9*r]],q=>.085+.03*Math.sin(q*9),snowC(lit),1,null,9,6);
        for (const v of [-.7,-.36,.1,.5]) for (const q of [0,1]) { const c = add(new T.ConeGeometry(.045,.2+(v*v+q*.1)*.3,5),ice,H,q?u*r:v*r,y-.14,q?v*r:u*r); c.rotation.x = Math.PI; }
      }
    }
    for (const u of [-1,1]) {
      box(H,r*2,.085,.1,trim,0,y,u*r);
      box(H,.1,.085,r*2,trim,u*r,y,0);
      for (const v of [-1,1]) {
        const x=u*r,z=v*r;
        tap(H,[[0,y+h,0],[x*.75,y+h*.25,z*.75],[x,y,z],[x*1.14,y+.23,z*1.14]],()=>.054,ridge,1,null,8,4);
        if (r>1) {
          box(H,.038,.32,.038,ridge,x,y-.16,z);
          ball(H,ridge,x,y-.36,z,.12,.14,.12,7);
        }
      }
    }
  }
  if (TD) { // 雷廟：塔頂是一道閃電，四面掛雲紋
    const z = new T.Shape; [[.02,.95],[-.3,.36],[-.05,.36],[-.16,-.12],[.32,.52],[.06,.52],[.26,.95]].forEach((p,i)=>i?z.lineTo(...p):z.moveTo(...p));
    const e = new T.ExtrudeGeometry(z,{depth:.1,bevelEnabled:false}); e.translate(0,0,-.05); add(e,lit?FLAT(0xffe070):ridge,H,0,4.92,0);
    for (let i=0;i<4;i++) { const a=i*Math.PI/2, g=new T.Group; g.rotation.y=a; H.add(g); for (const u of [-1,1]) { ball(g,mat(lit?0xe8dcff:0x8a78d0),u*.3,3.6,1.42,.22,.15,.08,9); } ball(g,mat(lit?0xf8f0ff:0x9c8ae0),0,3.68,1.44,.27,.2,.09,9); }
  } else ball(H,lit?FLAT(0xffee98):ridge,0,4.98,0,.19,.3,.19,9);
  for (const y of [.48,.89,3.27]) {
    const r = y<.5?1.36:y<1?1.03:1.12;
    add(new T.CylinderGeometry(r,r,.075,8),ridge,H,0,y,0);
  }
  for (let i=0;i<8;i++) {
    const a=i*Math.PI/4, x=Math.sin(a),z=Math.cos(a);
    tap(H,[[x*.32,1.44,z*.32],[x*.77,1.84,z*.77],[x*.84,2.15,z*.84],[x*.77,2.46,z*.77],[x*.32,2.86,z*.32]],()=>.026,trim,1,null,8,4);
  }
}
const house = (G, x, z, ry, s, i, lit) => {
  const H = new T.Group, C = c => mat(lit ? c : dim(c)), near = Math.hypot(x, z) < RAD + 6.5; H.position.set(x, 0, z); H.rotation.y = ry; H.scale.setScalar(s); G.add(H);
  const TI = MI, WALL = WALLS[TI], ROOF = ROOFS[TI], wood = C(0x8a4a30), gold = C(0xf0b848), rc = new T.Color(ROOF[i]), roof = C(rc);
  box(H, 2.2, 1.6, 1.9, C(WALL[i]), 0, .8, 0); box(H, 2.36, .3, 2.06, C(0xa898a8), 0, .15, 0);
  const sh = new T.Shape; sh.moveTo(-1.65, 0); sh.quadraticCurveTo(-.6, .35, 0, 1.15); sh.quadraticCurveTo(.6, .35, 1.65, 0); const e = new T.ExtrudeGeometry(sh, { depth: 2.5, bevelEnabled: false, curveSegments: 6 }); e.translate(0, 1.5, -1.25); add(e, roof, H);
  box(H, .2, .2, 2.7, gold, 0, 2.68, 0); const wm = lit ? FLAT(0xffc860) : mat([0x643957, 0x5a4a80, 0x6a3a64, 0x7a4058, 0x44608c, 0x4a5a58, 0x7a3c4c][TI]);
  if (near) { // 瓦片、木柱、窗框、翹起的屋角
    const tile = C(rc.clone().lerp(new T.Color(0xffffff), .16)); for (const q of [-1, 1]) { for (let k = 0; k < 8; k++) { const w = -1.14 + k * .326; tap(H, [[q * .03, 2.68, w], [q * .33, 2.34, w], [q * .72, 2.02, w], [q * 1.16, 1.765, w], [q * 1.67, 1.55, w]], () => .068, tile, 1, null, 4, 5); } box(H, .13, 1.6, .13, wood, q * 1.08, .8, .95); box(H, .13, 1.6, .13, wood, q * 1.08, .8, -.95); for (const w of [-1.26, 1.26]) tap(H, [[q * .05, 2.72, w], [q * .8, 1.98, w], [q * 1.5, 1.6, w], [q * 1.92, 1.84, w]], u => .085 * (1 - u * .45), gold, 1, null, 5, 5); }
    box(H, 2.3, .13, .13, wood, 0, 1.5, .97); for (const q of [-.62, .62]) { box(H, .6, .64, .05, wood, q, .95, .95); } box(H, .66, 1.06, .05, wood, 0, .53, .95);
  }
  if (near) {
    // 山牆花窗、門楣、台階與一對垂布
    const Q = look(), k = lit ? 0 : 1, paper = lit ? FLAT(Q.paper[0]) : mat(Q.paper[1]);
    const frame = mat(Q.frame[k]);
    const pane = box(H,.46,.46,.05,gold,0,1.91,1.28);
    pane.rotation.z = Math.PI/4;
    box(H,.34,.34,.065,paper,0,1.91,1.28).rotation.z = Math.PI/4;
    box(H,.46,.045,.08,frame,0,1.91,1.28);
    box(H,.045,.46,.08,frame,0,1.91,1.28);
    if (Math.hypot(x,z) < RAD) {
      box(H,1.06,.13,.48,wood,0,.08,1.19);
      box(H,.87,.23,.11,frame,0,1.28,1.01);
      box(H,.7,.04,.13,gold,0,1.28,1.03);
      for (const side of [-1,1]) {
        box(H,.075,1.1,.06,frame,.31*side,.58,1.02);
        box(H,.21,.6,.036,mat(lit || !TI ? Q.cloth[i%2?0:1] : dim(Q.cloth[i%2?0:1], .5)),.94*side,1.18,1.06);
        box(H,.21,.052,.04,gold,.94*side,.95,1.06);
        box(H,.07,.16,.08,gold,.08*side,.55,1.04);
        box(H,.08,.64,.055,wood,1.14*side,.94,0);
      }
    }
  }
  if (NM && near) { // 夜市店面：條紋遮雨棚、直式招牌
    const a = [[0xe8402e, 0xfff0d8], [0x1ea0a0, 0xfff0d8], [0xf0a020, 0xd03a3a], [0xd8508a, 0xfff0d8]][i];
    for (let k = 0; k < 8; k++) { const o = box(H, .3, .05, .95, C(a[k % 2]), -1.05 + k * .3, 1.62, 1.36); o.rotation.x = .38; ball(H, C(a[k % 2]), -1.05 + k * .3, 1.43, 1.8, .15, .12, .05, 7); }
    const sg = [0xffd84a, 0x5af0e0, 0xff7ab8, 0xffa040][i]; for (const q of i % 2 ? [-1] : [1]) { box(H, .12, 1.15, .5, C(0x3a2040), q * 1.3, 2.05, 1.1); box(H, .16, 1.0, .36, lit ? FLAT(sg) : C(sg), q * 1.3, 2.05, 1.1); for (const y of [1.74, 2.05, 2.36]) ball(H, C(0x3a2040), q * 1.3, y, 1.1, .1, .09, .1, 8); }
  }
  if (SN) { // 屋頂積雪、冰柱
    const p = new T.Shape; p.moveTo(-1.42, .1); p.quadraticCurveTo(-.55, .5, 0, 1.3); p.quadraticCurveTo(.55, .5, 1.42, .1); p.quadraticCurveTo(1.5, .28, 1.3, .36); p.quadraticCurveTo(.5, .8, 0, 1.5); p.quadraticCurveTo(-.5, .8, -1.3, .36); p.quadraticCurveTo(-1.5, .28, -1.42, .1); const w = new T.ExtrudeGeometry(p, { depth: 2.6, bevelEnabled: false, curveSegments: 5 }); w.translate(0, 1.5, -1.3); add(w, snowC(lit), H);
    if (near) { const ic = mat(lit ? 0xbfe8ff : 0x6a9ae0); for (let k = 0; k < 7; k++) { const c = add(new T.ConeGeometry(.045, .2 + (k * 37 % 5) * .05, 4), ic, H, (k % 2 ? 1 : -1) * 1.6, 1.4, -1.1 + k * .36); c.rotation.x = Math.PI; } box(H, 2.5, .16, .4, snowC(lit), 0, .06, 1.15); }
  }
  for (const q of [-.62, .62]) { box(H, .48, .52, .06, wm, q, .95, .97); if (near) { box(H, .04, .52, .03, wood, q, .95, 1.01); box(H, .48, .04, .03, wood, q, .95, 1.01); } } box(H, .5, .95, .06, C(0x9a4424), 0, .48, .97); for (const q of [-1.11, 1.11]) box(H, .06, .52, .8, wm, q, .95, 0);
  for (const q of [-1.2, 1.2]) { ball(H, lit ? FLAT(q < 0 ? 0xff5a28 : 0xffb030) : mat([0xb83642, 0xa84a6a, 0xa03a78, 0xc04050, 0xb8583a, 0xa84a3a, 0xc03a3a][TI]), q, 1.22, 1.24, .22, .2, .22, 10); if (near) {
      box(H, .035, .19, .035, gold, q, 1.50, 1.24);
      box(H, .046, .16, .046, gold, q, .93, 1.24);
      ball(H, lit ? FLAT(0xffe891) : gold, q, .84, 1.24, .057, .06, .057, 6);
    }
    if (near) for (const y of [1.03, 1.41]) add(new T.CylinderGeometry(.1, .1, .06, 8), gold, H, q, y, 1.24); }
};
const tower = (G, x, z, lit) => { // 燈塔：石座、紅柱、大燈籠
  const H = new T.Group; H.position.set(x, 0, z); G.add(H); const C = c => mat(lit ? c : dim(c, .6)), g = lit ? mat(0xf2ab2c, { metalness: .8 }) : C(0xc09a50);
  add(new T.CylinderGeometry(1.35, 1.55, .5, 8), C(0xc8b8b0), H, 0, .25, 0); add(new T.CylinderGeometry(1.0, 1.15, .4, 8), C(0xe0d0c4), H, 0, .7, 0);
  for (const [a, b] of [[-.7, -.7], [.7, -.7], [-.7, .7], [.7, .7]]) add(new T.CylinderGeometry(.1, .12, 2.7, 8), C(0xd23a30), H, a, 2.2, b);
  pavilion(H,lit,g);
  if (SN) { const o = add(new T.TorusGeometry(1.24, .2, 7, 24), snowC(lit), H, 0, .5, 0); o.rotation.x = Math.PI / 2; o.scale.z = .5; }
  ball(H, lit ? FLAT(look().lamp[0]) : mat(look().lamp[1]), 0, 2.15, 0, .82, .74, .82, 20); for (const y of [1.42, 2.88]) add(new T.CylinderGeometry(.36, .36, .14, 14), g, H, 0, y, 0);
};
// 一層一層往下垂的松枝：邊緣是波浪，雪也跟著垂下來
const skirtG = (r, h, n, wv, th) => { const g = new T.LatheGeometry([[0, h], [r * .3, h * .6], [r * .86, h * .08], [r, 0], [r * .8, h * .02]].reverse().map(a => new T.Vector2(...a)), n), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), q = Math.hypot(x, z) / r, w = Math.cos(Math.atan2(z, x) * wv) * q * q; p.setXYZ(i, x * (1 + w * .1), p.getY(i) - w * .1 * r, z * (1 + w * .1)); } g.computeVertexNormals(); return g; };
const pine = (G, x, z, s, i, lit) => {
  const H = new T.Group, C = c => mat(lit ? c : dim(c, .5)), d = Math.hypot(x, z), near = d < RAD + 5; H.position.set(x, 0, z); H.rotation.y = x; H.scale.setScalar(s * 1.15); G.add(H);
  add(new T.CylinderGeometry(.13, .2, .6, 7), C(0x7a5040), H, 0, .3, 0); const c0 = new T.Color([0x2f7a78, 0x3a8a70, 0x2a6a88][i]);
  [[.62, 1.02, .95], [1.18, .82, .88], [1.72, .61, .8], [2.24, .39, .7]].forEach(([y, r, h], k) => {
    const m = C(c0.clone().lerp(new T.Color(0x8ce0c8), k * .1)), n = d < RAD ? 30 : 10, L = near ? [skirtG(r, h, n, 5, .07), skirtG(r * .82, h * .76, n, 5, .05)] : [new T.ConeGeometry(r, h, 7).translate(0, h / 2, 0), new T.ConeGeometry(r * .8, h * .66, 7).translate(0, h * .36, 0)];
    add(L[0], m, H, 0, y, 0).rotation.y = k * .7; add(L[1], snowC(lit), H, 0, y + h * .28, 0).rotation.y = k * .7;
  });
  if (d > RAD) return; // 場內的松樹纏一圈小燈，樹頂有星星
  const L = look(), col = [0xff6a4a, 0xffc850, 0x6ad0ff, 0xff8ac0];
  for (let k = 0; k < 13; k++) { const u = k / 12, a = u * 13 + .4, r = 1.02 - u * .72, y = .7 + u * 1.75; ball(H, lit ? FLAT(col[k % 4]) : mat(dim(col[k % 4], .3)), Math.sin(a) * r, y, Math.cos(a) * r, .075, .085, .075, 7); }
  ball(H, lit ? FLAT(0xffe070) : mat(L.ridge[1]), 0, 3.02, 0, .13, .17, .13, 8);
};
const snowman = (G, x, z, s, k, lit) => { const H = new T.Group, C = c => mat(lit ? c : dim(c, .4)), w = snowC(lit); H.position.set(x, 0, z); H.rotation.y = -x * .06 + .1; H.scale.setScalar(s); G.add(H); ball(H, w, 0, .42, 0, .55, .48, .55, 14); ball(H, w, 0, 1.08, 0, .4, .38, .4, 14); for (const q of [-1, 1]) { ball(H, mat(0x20203a), q * .14, 1.16, .35, .045, .055, .04, 7); tap(H, [[q * .42, .6, 0], [q * .72, .82, .05], [q * .86, 1.05, .05]], () => .03, C(0x7a4a34), 1, null, 4, 4); } const n = add(new T.ConeGeometry(.06, .3, 6), C(0xff8a2a), H, 0, 1.06, .5); n.rotation.x = Math.PI / 2; const t = add(new T.TorusGeometry(.33, .085, 6, 14), C(k ? 0x3a78e8 : 0xe03a40), H, 0, .84, 0); t.rotation.x = Math.PI / 2; box(H, .16, .4, .07, C(k ? 0x3a78e8 : 0xe03a40), .16, .62, .4); add(new T.CylinderGeometry(.24, .27, .3, 9), C(0x3a3a6a), H, 0, 1.52, 0); add(new T.CylinderGeometry(.42, .42, .05, 9), C(0x3a3a6a), H, 0, 1.38, 0); };
// 雷廟：場內是托著雲朵的彎松，掛一盞小燈；場外是一團團雲
const cloudTree = (G, x, z, s, i, lit) => {
  const d = Math.hypot(x, z), n = d < RAD + 5 ? 20 : 11, hi = new T.Color(lit ? [0xfff0f8, 0xffe4f4, 0xf4ecff][i] : 0x9a86dc), lo = new T.Color(lit ? [0xb080e0, 0xd07cc8, 0x8c80ec][i] : 0x3a2a80);
  if (d > RAD) return fluff(G, puffs(12, .62, .42, .6, 1.7, .55, 1.3), x, .42 * s, z, .95 * s, 14, hi, lo, n);
  const H = new T.Group, C = c => mat(lit ? c : dim(c, .4)), Q = look(), wood = C(0x9a4a50), gold = C(0xf0b848); H.position.set(x, 0, z); H.rotation.y = x < 0 ? .3 : 2.6; H.scale.setScalar(s); G.add(H);
  tap(H, [[0, -.05, 0], [.24, .5, .05], [-.12, 1.05, 0], [.2, 1.75, -.05]], u => .21 - .11 * u, wood, 1, null, 9, 7);
  tap(H, [[.1, .7, .04], [.5, 1.0, .2], [.95, 1.12, .28]], u => .1 - .045 * u, wood, 1, null, 6, 6); tap(H, [[-.05, 1.0, 0], [-.45, 1.25, .1], [-.82, 1.36, .1]], u => .09 - .04 * u, wood, 1, null, 6, 6);
  for (const [a, b, c, r] of [[.22, 1.98, -.05, .78], [.98, 1.26, .28, .54], [-.88, 1.52, .1, .58]]) fluff(H, puffs(11, .6, .4, .58, 1.35, .5, 1.05), a, b, c, r, 14, hi, lo, 18);
  for (const [a, b, c] of [[1.05, .98, .5], [-.95, 1.24, .4]]) { box(H, .03, .3, .03, gold, a, b, c); ball(H, lit ? FLAT(Q.lamp[0]) : mat(0xc8448c), a, b - .25, c, .16, .18, .16, 9); box(H, .05, .2, .05, gold, a, b - .5, c); }
};
const palm = (G, x, z, s, i, lit) => {
  const H = new T.Group, C = c => mat(lit ? c : dim(c, .42)), d = Math.hypot(x, z), near = d < RAD + 5, q = Math.sin(x * 3 + z) * .5; H.position.set(x, 0, z); H.rotation.y = x * 1.7; H.scale.setScalar(s * 1.05); G.add(H);
  const T0 = [[0, -.05, 0], [.1 + q * .2, .9, 0], [.28 + q * .5, 1.8, .05], [.36 + q, 2.6, .05]], top = T0[3]; tap(H, T0, u => .19 - .08 * u, C(0xa8744c), 1, null, near ? 12 : 5, near ? 8 : 5); if (near) for (let k = 1; k < 7; k++) ball(H, C(0x865a3c), .1 * q + .02 * k + q * k * k * .012, k * .36, .01, .2 - k * .01, .035, .2 - k * .01, 8);
  const c = [0x3aa860, 0x52b84e, 0x2a9a78][i % 3]; for (let k = 0; k < (near ? 9 : 6); k++) { const a = k / (near ? 9 : 6) * 6.283 + i, L = 1.45 + (k % 3) * .14, X = Math.sin(a), Z = Math.cos(a), up = k % 2 ? .42 : .2; tap(H, [[top[0], top[1], top[2]], [top[0] + X * L * .45, top[1] + up, top[2] + Z * L * .45], [top[0] + X * L * .85, top[1] + up * .3 - .1, top[2] + Z * L * .85], [top[0] + X * L * 1.05, top[1] - .55, top[2] + Z * L * 1.05]], u => .3 * Math.sin(Math.PI * Math.min(1, u * .82 + .1)) + .015, C(new T.Color(c).lerp(new T.Color(0xd8f090), (k % 3) * .13)), .16, null, near ? 9 : 5, 6); }
  if (near) for (const [a, b] of [[.16, .1], [-.14, .12], [.02, -.18]]) ball(H, C(0x7a4a2c), top[0] + a, top[1] - .14, top[2] + b, .15, .16, .15, 9);
  if (d < RAD) { box(H, .03, .3, .03, C(0xf0b848), top[0] + .75, top[1] - .1, .35); ball(H, lit ? FLAT(look().lamp[0]) : mat(0xc8643c), top[0] + .75, top[1] - .38, .35, .18, .2, .18, 9); }
};
// 漁船：船身、船艙、桅杆掛一排燈
const boat = (G, x, z, ry, s, i, lit) => {
  const H = new T.Group, C = c => mat(lit ? c : dim(c, .5)); H.position.set(x, -.1, z); H.rotation.y = ry; H.scale.setScalar(s); G.add(H); const hull = [0xe8503a, 0x2a86b8, 0xf0a838, 0x2aa088][i % 4];
  { const g = new T.SphereGeometry(1, 20, 10, 0, 6.2832, 1.57, 1.57), p = g.attributes.position; for (let k = 0; k < p.count; k++) { const u = p.getZ(k), y = p.getY(k); p.setXYZ(k, p.getX(k) * (1 - .25 * u * u), y + .32 * u * u, u); } g.computeVertexNormals(); const o = add(g, C(hull), H, 0, .72, 0); o.scale.set(.95, .8, 2.3); const e = add(new T.TorusGeometry(1, .07, 6, 30), C(0xfff0d8), H, 0, .74, 0); { const p2 = e.geometry.attributes.position; for (let k = 0; k < p2.count; k++) { const u = p2.getY(k); p2.setXYZ(k, p2.getX(k) * (1 - .25 * u * u), p2.getZ(k) + .25 * u * u, u); } e.geometry.computeVertexNormals(); } e.scale.set(.95, 1, 2.3); }
  box(H, 1.5, .08, 3.3, C(0xb87a4c), 0, .66, 0); box(H, 1.0, .9, 1.1, C(0xfaf4e8), 0, 1.12, -.7); box(H, 1.2, .12, 1.35, C(hull), 0, 1.62, -.7); for (const q of [-.26, .26]) box(H, .3, .32, .05, lit ? FLAT(0xffd880) : mat(0x5a7098), q, 1.24, -.13); box(H, .09, 2.4, .09, C(0x8a5434), 0, 1.9, .35);
  for (const q of [-1, 1]) { ball(H, C(0xffffff), q * .72, .92, .62, .17, .2, .14, 10); ball(H, mat(0x18203a), q * .75, .92, .7, .08, .1, .08, 8); } // 船頭的眼睛
  tap(H, [[0, 3.0, .35], [0, 2.3, 1.2], [0, 1.35, 2.05]], () => .02, C(0x5a4038), 1, null, 6, 3); tap(H, [[0, 3.0, .35], [0, 2.4, -.7], [0, 1.4, -1.9]], () => .02, C(0x5a4038), 1, null, 6, 3); for (const [y, w] of [[2.5, .95], [1.95, 1.55], [2.45, -.55], [1.9, -1.25]]) ball(H, lit ? FLAT(w > 1 || w < -1 ? 0xffb040 : 0xff6a30) : mat(0x6a5a80), 0, y, w, .16, .17, .16, 8);
};
// 遠遠的白色大燈塔，海港的地標
const lighthouse = (G, x, z, s, lit) => { const H = new T.Group, C = c => mat(lit ? c : dim(c, .45)); H.position.set(x, 0, z); H.scale.setScalar(s); G.add(H); for (let k = 0; k < 7; k++) { const a = k * .9; ball(H, C(k % 2 ? 0x8a90a4 : 0x70788e), Math.sin(a) * 1.7, .1, Math.cos(a) * 1.5, 1.1, .7, 1.0, 9); } for (let k = 0; k < 6; k++) add(new T.CylinderGeometry(.98 - k * .08, 1.06 - k * .08, 1.0, 18), C(k % 2 ? 0xe8443a : 0xfffaf0), H, 0, 1.0 + k, 0); add(new T.CylinderGeometry(.92, .8, .2, 18), C(0x3a4a6a), H, 0, 6.6, 0); add(new T.CylinderGeometry(.5, .5, .8, 14), lit ? FLAT(0xffe690) : mat(0x8a8ab0), H, 0, 7.1, 0); add(new T.ConeGeometry(.72, .7, 14), C(0xe8443a), H, 0, 7.85, 0); ball(H, C(0xffd060), 0, 8.28, 0, .1, .14, .1, 7); if (lit) glow(H, 0, 7.1, .6, 5, 0xffd870, .8); };
// 木棧台邊的繫船柱和救生圈
const bollard = (G, x, z, k, lit) => { const H = new T.Group, C = c => mat(lit ? c : dim(c, .5)); H.position.set(x, 0, z); G.add(H); add(new T.CylinderGeometry(.15, .18, .85, 9), C(0x8a5a38), H, 0, .42, 0); add(new T.CylinderGeometry(.19, .19, .09, 9), C(0xf4ead8), H, 0, .86, 0); const t = add(new T.TorusGeometry(.18, .05, 5, 12), C(0xe8d8b0), H, 0, .55, 0); t.rotation.x = Math.PI / 2; if (k) { const o = add(new T.TorusGeometry(.27, .09, 7, 18), C(0xff6a3c), H, 0, .5, .22); for (let i = 0; i < 4; i++) { const a = i * 1.571 + .78; ball(H, C(0xffffff), Math.cos(a) * .27, .5 + Math.sin(a) * .27, .22, .1, .1, .1, 7); } } };
// 林鐵：場外是高大的神木，場內是矮檜木，纏一條注連繩、掛一盞燈
const cypress = (G, x, z, s, i, lit) => {
  const H = new T.Group, C = c => mat(lit ? c : dim(c, .45)), d = Math.hypot(x, z), big = d > RAD && z < 4, near = d < RAD + 5; H.position.set(x, 0, z); H.rotation.y = x * 2; H.scale.setScalar(s * (big ? 1.7 : 1)); G.add(H);
  const th = big ? .62 : .26, h = big ? 3.4 : 1; tap(H, [[0, -.05, 0], [th * .1, h * .5, 0], [0, h + 1.2, 0]], u => th * (1.35 - .8 * Math.min(1, u * 1.6)), C([0x8a5238, 0x9a5e40, 0x7a4834][i % 3]), 1, null, 6, near ? 9 : 6);
  if (big || near) for (let k = 0; k < 5; k++) { const a = k * 1.257 + i; tap(H, [[Math.sin(a) * th * .8, .4, Math.cos(a) * th * .8], [Math.sin(a) * th * 1.6, .1, Math.cos(a) * th * 1.6], [Math.sin(a) * th * 2.3, -.05, Math.cos(a) * th * 2.3]], u => th * .4 * (1 - u * .7), C(0x7a4834), 1, null, 5, 5); }
  const c0 = new T.Color([0x2f8a5a, 0x3a9a62, 0x227a5c][i % 3]), n = near ? 22 : 9; [[0, 1.05, 1], [.55, .88, .92], [1.08, .66, .84], [1.56, .42, .74]].forEach(([y, q, e], k) => { add(near ? skirtG(q, e, n, 6, .06) : new T.ConeGeometry(q, e, 8).translate(0, e / 2, 0), C(c0.clone().lerp(new T.Color(0xb8e078), k * .12)), H, 0, h + y, 0).rotation.y = k * .8 + i; });
  if (big && near) { const t = add(new T.TorusGeometry(th * 1.12, .09, 6, 20), C(0xf4e4b8), H, 0, 1.3, 0); t.rotation.x = Math.PI / 2; for (const a of [-.5, 0, .5]) box(H, .13, .28, .03, C(0xffffff), Math.sin(a) * th * 1.2, 1.1, Math.cos(a) * th * 1.2); }
  if (d > RAD) return; { const t = add(new T.TorusGeometry(.31, .055, 6, 16), C(0xf4e4b8), H, 0, .62, 0); t.rotation.x = Math.PI / 2; } box(H, .03, .34, .03, C(0xf0b848), .74, 1.05, .42); ball(H, lit ? FLAT(look().lamp[0]) : mat(0xb8643c), .74, .78, .42, .18, .2, .18, 9);
};
const tree = (G, x, z, s, i, lit) => { if (FR) return cypress(G, x, z, s, i, lit); if (HB) return palm(G, x, z, s, i, lit); if (SN) return pine(G, x, z, s, i, lit); if (TD) return cloudTree(G, x, z, s, i, lit); // 蓬蓬的樹冠，上亮下暗
  const C = c => lit ? new T.Color(c) : dim(c, .36), q = Math.hypot(x, z) < RAD + 5 ? 20 : 11; tap(G, [[x, -.05, z], [x + .06 * s, .4 * s, z], [x - .04 * s, .95 * s, z]], u => (.2 - .08 * u) * s, mat(C(0x8a5a44)), 1, null, 4, 6);
  const [hi, lo] = [[0x97e89b, 0x196463], [0xe6d783, 0x438969], [0xffcee7, 0xbb528c]][i], top = i === 2 ? 1.5 : 1.62; // Keep one mesh per crown. Offset the lobes without changing the scene seed.
  const crown = puffs(16, .52, .39, .67, 1.17, .87, 1.17);
  crown.push([-.21,.57,.06,.66],[.58,.10,.35,.60],[-.63,-.04,.24,.56]);
  const canopy = fluff(G, crown, x, top * s, z, .88 * s, 21, C(hi), C(lo), q);
  canopy.rotation.y = x * .71 + z;
  if (Math.hypot(x,z) < RAD) {
    // 冠層與花簇的方位只取決於樹的位置，點燈不會換造型。
    const wood = mat(C(0x804037)), gold = mat(C(0xffc348));
    const leaves = mat(C([0x62cb99,0xb9c65c,0xee84aa][i]));
    const petals = mat(C([0xcaf3ae,0xffda70,0xffd5df][i]));
    const lobes = [[-.62,-.05,.12,.58],[.59,.02,.02,.57],[.1,.33,-.52,.57],[-.18,.61,.09,.6]];
    // 花朵貼在樹冠的橢球面，每朵用一個五瓣扇形網格。
    for (const [idx,[a,b,c,r]] of lobes.entries()) {
      const center = new T.Vector3(x+a*s,(top+b)*s,z+c*s);
      const shade = idx===3 ? mat(C(hi)) : leaves;
      ball(G,shade,center.x,center.y,center.z,r*s,r*.88*s,r*s,10);
      for (let k=0;k<3;k++) {
        const angle = k*2.4 + x*.83 + idx, height = .55+.17*k;
        const dx = Math.cos(angle)*Math.sqrt(1-height*height), dz = Math.sin(angle)*Math.sqrt(1-height*height);
        const pt = center.clone().addScaledVector(new T.Vector3(dx,height*.88,dz),r*s);
        const flower = new T.CircleGeometry((.11+k*.012)*s,10);
        const pos = flower.attributes.position;
        for(let n=2;n<=10;n+=2) pos.setXYZ(n,pos.getX(n)*.54,pos.getY(n)*.54,0);
        const petal = add(flower,petals,G,pt.x,pt.y,pt.z);
        petal.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),new T.Vector3(dx,height/.88,dz).normalize());
      }
    }
    tap(G,[[x,.48*s,z],[x+.32*s,.98*s,z+.24*s],[x+.78*s,1.3*s,z+.48*s]],u=>(.095-.05*u)*s,wood,1,null,4,5);
    const lx=x+.68*s,lz=z+.48*s;
    box(G,.04*s,.39*s,.04*s,gold,lx,1.14*s,lz);
    ball(G,lit?FLAT(0xff8a27):mat(0xe83337),lx,.92*s,lz,.19*s,.21*s,.19*s,9);
    box(G,.055*s,.29*s,.055*s,gold,lx,.61*s,lz);
  }
};
const lampPost = (G, x, z, lit) => { const H = new T.Group, C = c => mat(lit ? c : dim(c, .55)); H.position.set(x, 0, z); G.add(H); add(new T.CylinderGeometry(.3, .38, .22, 6), C(0xb8aeb4), H, 0, .11, 0); add(new T.CylinderGeometry(.11, .15, .75, 6), C(0xc8bec0), H, 0, .55, 0); add(new T.CylinderGeometry(.34, .24, .14, 6), C(0xb8aeb4), H, 0, .98, 0); add(new T.CylinderGeometry(.2, .2, .34, 6), FLAT(look().post[lit ? 0 : 1]), H, 0, 1.2, 0); add(new T.ConeGeometry(.46, .3, 6), C(0xa89ea8), H, 0, 1.52, 0); ball(H, C(0xc8bec0), 0, 1.72, 0, .09, .11, .09, 7); {
    const edge=lit ? FLAT(look().edge[0]) : mat(look().edge[1]);
    add(new T.CylinderGeometry(.44,.44,.065,6),edge,H,0,1.39,0);
    for (const a of [-.16,.16]) for(const b of [-.12,.12]) box(H,.035,.37,.035,C(0x603552),a,1.2,b);
  } if (SN) ball(H, snowC(lit), 0, 1.62, 0, .37, .16, .37, 9); };
const string = (G, x, z, ax, az, bx, bz, lit) => { const p = []; for (let i = 0; i <= 8; i++) { const u = i / 8; p.push([ax + (bx - ax) * u, 3.1 - Math.sin(u * Math.PI) * .75, az + (bz - az) * u]); } const H = new T.Group; G.add(H); tap(H, p, () => .025, mat(0x4a2a30), 1, null, 8, 3); for (const i of [2, 4, 6]) { ball(H, lit ? FLAT([0xff4a28, 0xffb030, 0xff7a30][i / 2 - 1]) : mat(0x5a3a70), p[i][0], p[i][1] - .24, p[i][2], .2, .19, .2, 9); add(new T.CylinderGeometry(.09, .09, .44, 6), mat(lit ? 0xe8a830 : 0x6a5a70), H, p[i][0], p[i][1] - .24, p[i][2]); } };
const crates = (G, x, z, r, lit) => { const H = new T.Group, C = c => mat(lit ? c : dim(c, .6)); H.position.set(x, 0, z); G.add(H); const b = (s, X, Y, Z, a) => { const o = box(H, s, s, s, C(0xb87a48), X, Y + s / 2, Z), q = box(H, s * 1.06, s * .16, s * 1.06, C(0x8a5230), X, Y + s / 2, Z); o.rotation.y = q.rotation.y = a; }; b(.7, 0, 0, 0, .2); b(.55, .1, .7, 0, .7); const jar = (X, Z, s) => { add(new T.LatheGeometry([[0, 0], [.2, 0], [.34, .25], [.3, .5], [.16, .62], [.2, .7]].map(a => new T.Vector2(...a)), 10), C(0x7a4a3c), H, X, 0, Z).scale.setScalar(s); ball(H, C(0xe03a30), X, .7 * s, Z, .23 * s, .13 * s, .23 * s, 9); }; jar(.7, .15, 1); if (r) jar(.45, .65, .8); };
// 草地和石板的花紋：當場畫一小塊，重複鋪滿
const tile = (n, f) => { const c = document.createElement('canvas'); c.width = c.height = n; f(c.getContext('2d'), n); const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };
const grassT = () => tile(512, (g, n) => {
  g.fillStyle = '#488f69'; g.fillRect(0, 0, n, n); const c = ['#407e63','#438664','#53976a','#62a272','#76b07b','#8cbc83']; g.lineCap = 'round';
  for (let i = 0; i < 3400; i++) { const x = R() * n, y = R() * n, l = 9 + R() * 15, b = (R() - .5) * 13, k = Math.min(5, i / 3400 * 4.4 + R() * 1.7 | 0); g.globalAlpha = .67; g.strokeStyle = c[k]; g.lineWidth = 1.5 + R() * 2.2; for (const u of x < 26 ? [0, n] : x > n - 26 ? [0, -n] : [0]) for (const v of y < 26 ? [0, n] : y > n - 26 ? [0, -n] : [0]) { g.beginPath(); g.moveTo(x + u, y + v); g.quadraticCurveTo(x + u + b * .2, y + v - l * .6, x + u + b, y + v - l); g.stroke(); } }
});
const snowT = () => tile(512, (g, n) => { g.fillStyle = '#c4d4f0'; g.fillRect(0, 0, n, n); const W = (x, y, r, f) => { for (const u of [-n, 0, n]) for (const v of [-n, 0, n]) if (x + u > -r && x + u < n + r && y + v > -r && y + v < n + r) f(x + u, y + v); };
  for (let i = 0; i < 120; i++) { const r = 24 + R() * 66, l = R() < .55; W(R() * n, R() * n, r, (x, y) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, l ? 'rgba(240,247,255,.55)' : 'rgba(150,176,222,.32)'); q.addColorStop(1, l ? 'rgba(240,247,255,0)' : 'rgba(150,176,222,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); }); }
  for (let i = 0; i < 520; i++) { g.fillStyle = `rgba(255,255,255,${.4 + R() * .6})`; const a = R() * 1.6 + .5; g.fillRect(R() * n, R() * n, a, a); } });
// 雲海：一朵朵捲雲
const cloudT = () => tile(512, (g, n) => {
  g.fillStyle = '#9c8cdc'; g.fillRect(0, 0, n, n); const W = (x, y, r, f) => { for (const u of [-n, 0, n]) for (const v of [-n, 0, n]) if (x + u > -r && x + u < n + r && y + v > -r && y + v < n + r) f(x + u, y + v); };
  for (let i = 0; i < 70; i++) { const r = 50 + R() * 80, l = i % 3; W(R() * n, R() * n, r, (x, y) => { const q = g.createRadialGradient(x, y, 0, x, y, r), c = l ? '196,184,246' : '126,108,204'; q.addColorStop(0, `rgba(${c},.34)`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); }); }
  // 一朵祥雲：上緣三個圓弧、底部拖一條尾巴，裡面捲一圈
  g.lineCap = g.lineJoin = 'round'; for (let i = 0; i < 7; i++) { const [cx, cy] = [[.16, .14], [.63, .24], [.36, .47], [.86, .55], [.12, .78], [.55, .82], [.9, .95]][i], X = (cx + (R() - .5) * .08) * n, Y = (cy + (R() - .5) * .08) * n, k = 18 + (i * 5 % 7) * 4.2, f = R() < .5 ? -1 : 1; W(X, Y, k * 3.4, (x, y) => { g.save(); g.translate(x, y); g.scale(f * k, k);
    const cl = o => { g.beginPath(); g.moveTo(-2.3, .62 + o); g.quadraticCurveTo(-1.6, .5 + o, -1.35, .3 + o); g.arc(-.95, .02 + o, .5, 2.5, 5.2); g.arc(0, -.32 + o, .72, 3.6, 5.9); g.arc(.98, .06 + o, .52, 4.4, 7.6); g.quadraticCurveTo(.2, .72 + o, -2.3, .62 + o); };
    cl(.14); g.fillStyle = 'rgba(92,74,172,.34)'; g.fill(); cl(0); const q = g.createLinearGradient(0, -1, 0, .7); q.addColorStop(0, 'rgba(226,216,255,.72)'); q.addColorStop(1, 'rgba(168,150,232,.3)'); g.fillStyle = q; g.fill(); g.lineWidth = .06; g.strokeStyle = 'rgba(240,232,255,.5)'; g.stroke();
    g.strokeStyle = 'rgba(122,98,204,.6)'; g.lineWidth = .09; for (const [a, b, r, d] of [[0, -.2, .42, 1], [.95, .12, .3, -1]]) { g.beginPath(); for (let j = 0; j <= 24; j++) { const t = j / 24, A = 2.6 + d * t * 8, Q = r * (1 - t * .85); g[j ? 'lineTo' : 'moveTo'](a + Math.cos(A) * Q, b + Math.sin(A) * Q); } g.stroke(); } g.restore(); }); }
});
// 夜市的磚地：錯開排的長磚
const brickT = () => tile(512, (g, n) => { g.fillStyle = '#4a3a58'; g.fillRect(0, 0, n, n); const h = 32, w = 64, c = ['#7d6480', '#8a6c84', '#73607e', '#94748a', '#806a8a']; for (let y = 0; y < n / h; y++) for (let x = -1; x <= n / w; x++) { const X = x * w + (y % 2) * w / 2, k = ((x + 8) % 8) * 7 + y * 3; g.fillStyle = c[(k * 5 + y) % 5]; g.fillRect(X + 2, y * h + 2, w - 4, h - 4); g.fillStyle = 'rgba(255,230,240,.12)'; g.fillRect(X + 2, y * h + 2, w - 4, 3); g.fillStyle = 'rgba(30,14,44,.2)'; g.fillRect(X + 2, y * h + h - 6, w - 4, 4); } for (let i = 0; i < 1500; i++) { g.fillStyle = R() < .5 ? 'rgba(255,240,250,.07)' : 'rgba(20,10,40,.09)'; g.fillRect(R() * n, R() * n, 2 + R() * 3, 2 + R() * 3); } });
// 蜂炮的廟埕：方石板，撒滿紅紙屑
const squareT = () => tile(512, (g, n) => { g.fillStyle = '#4a4458'; g.fillRect(0, 0, n, n); const k = 64, c = ['#807a8c', '#8a8494', '#767084', '#948e9c', '#7e7688']; for (let y = 0; y < n / k; y++) for (let x = 0; x < n / k; x++) { g.fillStyle = c[(x * 7 + y * 3 + (x * y) % 4) % 5]; g.fillRect(x * k + 2, y * k + 2, k - 4, k - 4); g.fillStyle = 'rgba(255,230,220,.13)'; g.fillRect(x * k + 2, y * k + 2, k - 4, 4); g.fillStyle = 'rgba(30,12,30,.2)'; g.fillRect(x * k + 2, y * k + k - 7, k - 4, 5); } for (let i = 0; i < 1300; i++) { g.fillStyle = R() < .5 ? 'rgba(255,240,230,.07)' : 'rgba(20,8,24,.1)'; const a = 2 + R() * 4; g.fillRect(R() * n, R() * n, a, a); } for (let i = 0; i < 420; i++) { g.save(); g.translate(R() * n, R() * n); g.rotate(R() * 6); g.fillStyle = ['#e0342e', '#c8242c', '#ff6a4a', '#ffc040'][i % 7 > 3 ? 0 : i % 4]; g.fillRect(-4, -2, 5 + R() * 6, 3 + R() * 3); g.restore(); } });
// 海港的沙地：細沙、一道道波紋、碎貝殼
const sandT = () => tile(512, (g, n) => { g.fillStyle = '#c8a878'; g.fillRect(0, 0, n, n); for (let k = 0; k < 16; k++) { const y0 = k * n / 16; for (const [o, c] of [[0, 'rgba(150,112,82,.3)'], [5, 'rgba(255,232,190,.34)']]) { g.strokeStyle = c; g.lineWidth = 4.5; g.beginPath(); for (let x = 0; x <= n; x += 8) g[x ? 'lineTo' : 'moveTo'](x, y0 + o + Math.sin(x / n * 12.566 + k * 1.7) * 7 + Math.sin(x / n * 31.416 + k) * 2.5); g.stroke(); } } for (let i = 0; i < 5200; i++) { g.fillStyle = ['rgba(255,244,214,.4)', 'rgba(128,92,70,.26)', 'rgba(236,200,150,.5)'][i % 3]; const a = 1 + R() * 2; g.fillRect(R() * n, R() * n, a, a); } for (let i = 0; i < 26; i++) { g.fillStyle = ['#fff4e4', '#ffc8b0', '#e8d8f4'][i % 3]; g.beginPath(); g.ellipse(R() * n, R() * n, 4, 2.6, R() * 3, 0, 7); g.fill(); } });
const stoneT = () => tile(512, (g, n) => {
  const K = 7, P = [...Array(K * K)].map((_, i) => [(i % K + .5 + (R() - .5) * .72) / K, ((i / K | 0) + .5 + (R() - .5) * .72) / K, R() * 5 | 0, .9 + R() * .18]), PAL = [[226, 178, 150], [214, 160, 142], [236, 196, 164], [200, 150, 146], [222, 184, 172]], h = new Float32Array(n * n), id = new Uint8Array(n * n);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let a = 9, b = 9, w = 0; const X = x / n, Y = y / n, cx = X * K | 0, cy = Y * K | 0; for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) { const q = ((cy + j + K) % K) * K + (cx + i + K) % K; let dx = Math.abs(P[q][0] - X), dy = Math.abs(P[q][1] - Y); if (dx > .5) dx = 1 - dx; if (dy > .5) dy = 1 - dy; const d = Math.sqrt(dx * dx + dy * dy) * K; if (d < a) { b = a; a = d; w = q; } else if (d < b) b = d; } const e = Math.min(1, Math.max(0, (b - a - .07) / .24)); h[y * n + x] = Math.sqrt(e * (2 - e)); id[y * n + x] = w; }
  const im = g.createImageData(n, n), D = im.data; for (let i = 0; i < n * n; i++) { const x = i % n, y = i / n | 0, H = h[i], s = (h[y * n + (x + 2) % n] - H + h[((y + 2) % n) * n + x] - H) * -62, p = P[id[i]], c = PAL[p[2]], e = (R() - .5) * 9; for (let q = 0; q < 3; q++) D[i * 4 + q] = (H < .04 ? [122, 92, 104][q] : (122 + (c[q] * p[3] - 122) * Math.min(1, .45 + H * .55)) - s) + e; D[i * 4 + 3] = 255; } g.putImageData(im, 0, 0);
});
export const uZ = { value: 1000 }, uT = { value: 0 }, uP = { value: new T.Vector3(0, 0, 99) };
export const onIce = (x, z) => !TD && ICE.some(q => Math.hypot(q[0] - x, q[1] - z) < q[2]) || !TD && Math.hypot(x - uFz.value.x, z - uFz.value.y) < uFz.value.z; // 時間、小風的位置（草會讓開）
const windy = m => { m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', T.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0', '1.0')); s.uniforms.uT = uT; s.uniforms.uP = uP; s.vertexShader = 'uniform float uT;uniform vec3 uP;\n' + s.vertexShader.replace('#include <project_vertex>', `vec4 wp=instanceMatrix*vec4(transformed,1.);float hh=transformed.y*2.2;wp.x+=(sin(uT*1.9+wp.x*.55+wp.z*.4)*.09+sin(uT*4.1+wp.z*1.7)*.03)*hh;vec2 aw=wp.xz-uP.xz;float al=length(aw);wp.xz+=aw/(al+.01)*smoothstep(1.25,.2,al)*.42*hh;wp.y-=smoothstep(1.1,.1,al)*.2*hh;vec4 mvPosition=viewMatrix*modelMatrix*wp;gl_Position=projectionMatrix*mvPosition;`); }; return m; };

const groundC = {}, floorC = {};
export function buildWorld(S0, id = 0) {
  const map = MAP[id], S = new T.Group, tex = []; S0.add(S); SN = id === 1; TD = id === 2; NM = id === 3; HB = id === 4; FR = id === 5; FT = id === 6; MI = id; FORTS.splice(0, 9, ...(map.forts || [])); RAILS.splice(0, 9, ...(map.rails || [])); DOCKS.splice(0, 9, ...(map.docks || [])); uTide.value = 0; uBolt.value = 0; DRUMS.splice(0, 9, ...(map.drums || [])); sd = 5 + id * 31; LAMPS.splice(0, 3, ...map.lamps.map(l => [...l])); solids.length = 0; ICE.splice(0, 9, ...map.ice); uFz.value.set(0, 0, -9); uStorm.value = 0;
  // 每個東西屬於離它最近的燈塔，那座點亮時整區換成亮的
  const plan = [], zone = (x, z) => LAMPS.map((l, i) => [Math.hypot(l[0] - x, l[1] - z), i]).sort((a, b) => a[0] - b[0])[0][1];
  for (let i = 0; i < 30; i++) { const a = i / 30 * 6.283 + .1, south = Math.sin(a) > .45, r = RAD + (south ? 4.4 : 3) + (i % 2) * 1.6, x = Math.cos(a) * r, z = Math.sin(a) * r; if (HB && !south) { if (z > -3) plan.push(['h', x, z, Math.atan2(-x, -z), 1.35, i % 4]); continue; } if (FR && !south) { if (!offRail(x, z, 3)) continue; if (i % 3) plan.push(['t', x, z, 1 + R() * .35, i % 3]); else plan.push(['h', x, z, Math.atan2(-x, -z), 1.3, i % 4]); continue; } if (south) plan.push(['t', x, z, 1 + R() * .5, 2]); else plan.push(['h', x, z, Math.atan2(-x, -z), 1.35 + R() * .3, R() * 4 | 0]); }
  if (FT) { plan.push(['h', 0, -30, 0, 3.4, 0]); plan.push(['h', -11, -30, .2, 2, 2]); plan.push(['h', 11, -30, -.2, 2, 2]); } for (const [x, z] of FORTS) solids.push([x, z, 1.05]);
  if (FR) for (let i = 0; i < 30; i++) { const a = -(i / 29) * 3.5 + .18, r = RAD + 6 + R() * 8, x = Math.cos(a) * r, z = Math.sin(a) * r; if (offRail(x, z, 3.4)) plan.push(['t', x, z, 1.05 + R() * .5, i % 3]); } else if (HB) { for (const [x, z, a, q, i] of [[-15.5, -20.5, .9, 1.25, 0], [-7.5, -25.5, 1.8, 1.15, 1], [8, -24.5, -1.2, 1.3, 2], [17.5, -20, -.8, 1.15, 3], [-26, -13, .3, 1.1, 2], [26, -11, 2.7, 1.15, 0], [-2, -33, 1.4, 1.2, 3], [21, -30, -1.9, 1.1, 1]]) plan.push(['v', x, z, a, q, i]); plan.push(['w', -19, -30, 1.5]); for (const [x, z, q] of DOCKS) for (let i = 0; i < Math.round(q * 1.5); i++) { const a = i / Math.round(q * 1.5) * 6.283 + .5, X = x + Math.sin(a) * q, Z = z + Math.cos(a) * q; if (Math.hypot(X, Z) < RAD - .5 && !(Math.abs(X) < 1.6 && Z > 0)) { plan.push(['o', X, Z, i % 3 === 0 ? 1 : 0]); } } } else
  for (let i = 0; i < 24; i++) { const a = -(i / 23) * 3.3 + .08, r = RAD + 8 + R() * 3; plan.push(['h', Math.cos(a) * r, Math.sin(a) * r, Math.atan2(-Math.cos(a), -Math.sin(a)), 1.6 + R() * .4, R() * 4 | 0]); }
  for (let i = 0; i < (HB ? 26 : FR ? 34 : 60); i++) { const a = HB || FR ? (FR ? .46 : .3) + R() * (FR ? 2.2 : 2.5) : R() * 6.283, r = RAD + 1.8 + R() * 12; plan.push(['t', Math.cos(a) * r, Math.sin(a) * r, .9 + R() * .8, R() * 3 | 0]); }
  for (const [x, z, k, ry, i] of map.props) { plan.push(k === 'h' ? [k, x, z, ry, 1.35, i] : [k, x, z, ry, i]); solids.push([x, z, k === 'h' ? 1.95 : k === 'm' ? .6 : .5]); }
  for (const l of LAMPS) solids.push([l[0], l[1], 1.6]); for (const [x, z] of DRUMS) { plan.push(['b', x, z, Math.atan2(-x, -z) * .5]); solids.push([x, z, .95]); }
  // 路邊石燈籠、屋簷間的燈籠串、屋旁的箱子和酒甕
  for (const [a, b] of [...LAMPS, [START[0], START[1] + 2]]) { const L = Math.hypot(a, b), X = a / L, Z = b / L; for (const [t0, s] of [[6, 1], [6, -1], [9.4, 1]]) { const t = Math.min(t0 + (FR ? 1 : id) * 1.6, L - 4.8), x = X * t - Z * s * 2.35, z = Z * t + X * s * 2.35; /* 離燈塔太近會夾成窄縫，怪會卡住 */ if (FR && !offRail(x, z, 1.9)) continue; if (ICE.some(q => Math.hypot(q[0] - x, q[1] - z) < q[2] + .4)) continue; if (solids.some(q => Math.hypot(q[0] - x, q[1] - z) < q[2] + 1)) continue; plan.push(['l', x, z]); solids.push([x, z, .3]); } }
  { const hs = plan.filter(p => p[0] === 'h' && Math.abs(Math.hypot(p[1], p[2]) - RAD - 3.8) < 1); for (let i = 0; i < hs.length - 1; i++) { const a = hs[i], b = hs[i + 1]; if (Math.hypot(a[1] - b[1], a[2] - b[2]) < 9) plan.push(['s', (a[1] + b[1]) * .455, (a[2] + b[2]) * .455, a[1] * .92, a[2] * .92, b[1] * .92, b[2] * .92]); } }
  for (const [x, z, r] of map.crates) plan.push(['c', x, z, r]);
  const jobs = [], zones = LAMPS.map((l, zi) => {
    // 暗、亮兩份分開蓋：馬上要用的先蓋，另一份趁首頁空檔一小段一小段補（warm），換地圖才快。
    const job = (to, lit) => (function* () {
      sd = 977 + id * 131 + zi * 17; const G = new T.Group, by = {}, local = plan.filter(p => zone(p[1], p[2]) === zi); tower(G, l[0], l[1], lit); yield;
      let n = 0; for (const p of local) { (p[0] === 'h' ? house : p[0] === 'l' ? lampPost : p[0] === 's' ? string : p[0] === 'c' ? crates : p[0] === 'm' ? snowman : p[0] === 'v' ? boat : p[0] === 'w' ? lighthouse : p[0] === 'o' ? bollard : p[0] === 'b' ? (G, x, z, a, lit) => bigDrum(G, x, z, a, lit, dim) : tree)(G, ...p.slice(1), lit); if (++n % 2 === 0) yield; }
      // 遠的房子和樹不投影子，省一半工
      G.updateMatrixWorld(true); for (const c of [...G.children]) { const b = new T.Box3().setFromObject(c), q = b.getCenter(new T.Vector3); const far = Math.hypot(q.x, q.z) > RAD + 5, k = far + '|' + Math.floor(q.x / 12 + .5) + '|' + Math.floor(q.z / 12 + .5); (by[k] ||= { g: new T.Group, near: !far }).g.add(c); } yield;
      for (const { g, near } of Object.values(by)) { const k = bake(g, { rough: .8, env: .32, ao: 1 })(); k.children.forEach(c => { c.receiveShadow = !!near; c.castShadow = c.castShadow && !!near; }); to.add(k); yield; }
      villageLights(to, local, lit);
    })();
    const dark = new T.Group, lit = new T.Group, fx = new T.Group; S.add(dark, lit, fx); jobs.push({ g: dark, it: job(dark, false), o: zi }, { g: lit, it: job(lit, true), o: zi + 3 }); decal(fx, l[0], l[1], 19, 0xff8a30, .42); glow(fx, l[0], 2.2, l[1] + .6, 7, 0xffa840, .8);
    lit.visible = fx.visible = false; return { x: l[0], z: l[1], dark, lit, fx, set(v) { dark.visible = !v; lit.visible = fx.visible = v; } };
  });
  // 地面：一張低解析的「地圖」記錄離路多遠、哪裡該暗，花紋在畫的時候才鋪上去，近看也清楚
  { sd = 3001 + id * 57; const N = 384, W = 72, old = groundC[id], cv = groundC[id] ||= document.createElement('canvas'); if (!old) cv.width = cv.height = N; const g = cv.getContext('2d'), im = g.createImageData(N, N), D = im.data, hs = plan.filter(p => p[0] === 'h' && Math.hypot(p[1], p[2]) < RAD + 6).map(p => [p[1], p[2], 1.7]).concat(LAMPS.map(l => [l[0], l[1], 1.4]), plan.filter(p => p[0] === 't' && Math.hypot(p[1], p[2]) < RAD + 3).map(p => [p[1], p[2], .3]));
    const segs = LAMPS.map(l => [0, 0, l[0], l[1]]).concat([[0, 0, START[0], START[1] + 3]]), dist = (x, z) => { let m = Math.hypot(x, z) - map.plaza; x += Math.sin(z * .55) * .6; z += Math.sin(x * .5) * .6; for (const [a, b, c, d] of segs) { const X = c - a, Z = d - b, t = Math.max(0, Math.min(1, ((x - a) * X + (z - b) * Z) / (X * X + Z * Z))); m = Math.min(m, Math.hypot(x - a - X * t, z - b - Z * t)); } for (const l of LAMPS) m = Math.min(m, Math.hypot(x - l[0], z - l[1]) - 1.9); return m; };
    if (!old) { for (let i = 0; i < N * N; i++) { const x = ((i % N + .5) / N - .5) * W, z = (((i / N | 0) + .5) / N - .5) * W, n = .5 + .5 * Math.sin(x * .7 + Math.sin(z * .5) * 2) * Math.cos(z * .6); let ao = 1; for (const q of hs) { const dx = x - q[0], dz = z - q[1], d2 = dx * dx + dz * dz; if (d2 < 16) ao = Math.min(ao, Math.max(0, Math.min(1, (Math.sqrt(d2) - q[2]) / 1.7)) * .55 + .45); } D[i * 4] = Math.max(0, Math.min(255, (dist(x, z) + 1) / 6 * 255)); D[i * 4 + 1] = ao * 255; D[i * 4 + 2] = n * 255; D[i * 4 + 3] = 255; }
    g.putImageData(im, 0, 0); } const tm = new T.CanvasTexture(cv); tm.flipY = false; tm.generateMipmaps = false; tm.minFilter = T.LinearFilter; const gt = { value: floorC[SN || TD || NM || HB || FT ? id : 0] ||= SN ? snowT() : TD ? cloudT() : NM ? brickT() : HB ? sandT() : FT ? squareT() : grassT() }, st = { value: floorC.stone ||= stoneT() }, ic = { value: [0, 1, 2].map(i => new T.Vector3(...(ICE[i] || [0, 0, -9]))) }; tex.push(tm, gt.value, st.value); sd = 7001 + id * 91;
    const M = new T.MeshStandardMaterial({ roughness: .95, envMapIntensity: .22 }); // Three.js 預設只比較函式原始碼，切關時不同地表會誤用上一關的 shader。
    M.customProgramCacheKey = () => 'windora-ground-' + id;
    M.onBeforeCompile = s => { Object.assign(s.uniforms, { rl: { value: [0, 1].map(i => { const q = map.rails?.[i] || [0, 999, 0]; return new T.Vector4(q[0], q[1], Math.cos(q[2]), Math.sin(q[2])); }) }, uTide, dk: { value: Array.from({ length: 8 }, (_, i) => new T.Vector3(...(DOCKS[i] || [0, 0, -99]))) }, tM: { value: tm }, tG: gt, tS: st, ice: ic, uFz, uT }); s.vertexShader = 'varying vec2 gp;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ngp=position.xz;'); s.fragmentShader = 'varying vec2 gp;uniform sampler2D tM,tG,tS;uniform vec3 ice[3],uFz;uniform float uT,uTide;uniform vec3 dk[8];uniform vec4 rl[2];float icK=0.;\n' + s.fragmentShader.replace('#include <map_fragment>', `vec4 mk=texture2D(tM,gp/${W}.+.5);float dd=mk.r*6.-1.;vec3 g1=texture2D(tG,gp/${TD ? '7.4' : NM ? '5.6' : HB ? '6.2' : FT ? '8.4' : '4.6'}).rgb,g2=texture2D(tG,vec2(gp.y,-gp.x)/13.).rgb;float gl=dot(g1,vec3(.33));vec3 gr=g1*(.62+g2.g*1.35);gr*=mix(vec3(.72,.94,1.12),vec3(1.22,1.1,.72),mk.b);vec3 so=texture2D(tS,gp/3.9).rgb*(.8+g2.g*.6);float ed=dd-1.42+(gl-.2)*.9;float pt=1.-smoothstep(-.06,.07,ed);gr*=1.-.42*(1.-smoothstep(0.,.5,ed));so*=1.-.4*smoothstep(-.45,.02,ed);${SN ? 'gr=g1*(.62+.34*g2.g)*mix(vec3(.74,.84,1.04),vec3(.98,.96,.98),mk.b);gr*=1.-.2*(1.-smoothstep(0.,.45,ed));so=mix(so*vec3(.74,.78,1.),g1*.8,smoothstep(.62,.78,g2.g)*.4);' : TD ? 'gr=g1*(.72+.22*g2.g)*mix(vec3(.78,.8,1.),vec3(1.04,.88,.98),mk.b);gr*=1.-.25*(1.-smoothstep(0.,.5,ed));so=mix(so*vec3(.86,.76,1.),vec3(.62,.42,.66),.12);' : FT ? 'gr=g1*(.78+.3*g2.g)*mix(vec3(.6,.68,1.),vec3(.84,.82,.96),mk.b);pt=1.-smoothstep(-.03,.03,dd-1.4);gr*=1.-.25*(1.-smoothstep(0.,.5,dd-1.4));so=mix(so*vec3(.86,.84,.9),vec3(.5,.42,.5),.16);' : FR ? 'gr*=vec3(.62,.86,.72);so=mix(so*vec3(.86,.84,.78),vec3(.4,.34,.26),.2);' : HB ? 'gr=g1*(.7+.5*g2.g)*mix(vec3(.74,.8,1.),vec3(1.06,.94,.84),mk.b);gr*=1.-.2*(1.-smoothstep(0.,.5,ed));so=mix(so*vec3(.92,.86,.84),vec3(.6,.5,.44),.16);' : NM ? 'gr=g1*mix(vec3(.62,.62,.92),vec3(.98,.74,.8),mk.b);pt=1.-smoothstep(-.03,.03,dd-1.5);gr*=1.-.25*(1.-smoothstep(0.,.5,dd-1.5));so=mix(so*vec3(.98,.82,.86),vec3(.66,.4,.42),.12);' : 'gr*=vec3(.65,.77,.95);so=mix(so,vec3(.52,.37,.34),.16);'}vec3 cc=mix(gr,so*.9,pt)*mk.g;
{float wb=(g2.g-.45)*1.1;for(int i=0;i<3;i++){float q=length(gp-ice[i].xy)+wb;icK=max(icK,1.-smoothstep(ice[i].z-.1,ice[i].z+.05,q));if(ice[i].z>0.)cc=mix(cc,vec3(.86,.93,1.),.6*smoothstep(.55,.1,abs(q-ice[i].z-.2)));}float fr=length(gp-uFz.xy)+wb*2.;icK=max(icK,.82*(1.-smoothstep(uFz.z-.8,uFz.z,fr)));
vec3 cs=texture2D(tS,gp/8.5).rgb,cs2=texture2D(tS,gp.yx/3.3+.3).rgb;float ck=smoothstep(.34,.2,cs.g)+.45*smoothstep(.3,.18,cs2.g);vec3 dp=mix(vec3(.05,.2,.42),vec3(.16,.46,.7),smoothstep(.2,.7,texture2D(tS,gp/21.).g+mk.b*.25));${TD ? 'dp=vec3(.05,.06,.2)+.16*pow(.5+.5*sin(gp.x*.7-gp.y*.9+uT*.7),3.)*vec3(.5,.5,1.);ck=0.;{vec2 rc=gp*1.15,ri=floor(rc),rf=fract(rc)-.5;float rh=fract(sin(dot(ri,vec2(127.1,311.7)))*43758.5),rt=fract(uT*1.3+rh);ck=.85*smoothstep(.05,0.,abs(length(rf)-rt*.45))*(1.-rt);}' : ''}float gl2=pow(.5+.5*sin(gp.x*.55+gp.y*.9+sin(gp.y*.4)*2.),14.);cc=mix(cc,dp+ck*vec3(.42,.6,.72)+gl2*vec3(.16,.24,.3),icK);}${FR ? `for(int i=0;i<2;i++){vec2 q=gp-rl[i].xy;float al=q.x*rl[i].z+q.y*rl[i].w,pp=q.x*rl[i].w-q.y*rl[i].z,ap=abs(pp);float bed=1.-smoothstep(1.35,1.62,ap+(g2.g-.45)*.5);if(bed>0.){vec3 gv=mix(vec3(.34,.3,.3),vec3(.56,.5,.47),texture2D(tS,gp/1.3).g)*(.8+.4*g2.g);float tf=abs(fract(al*1.15)-.5);
float tie=(1.-smoothstep(.17,.22,tf))*(1.-smoothstep(1.08,1.15,ap));
float shadow=(1.-smoothstep(.21,.29,tf))*(1.-smoothstep(1.14,1.24,ap));
gv*=1.-.48*shadow;
gv=mix(gv,vec3(.32,.145,.065)*(.78+.55*texture2D(tS,vec2(gp.x*.9,gp.y*.2)).g),tie);
float rail=abs(ap-.68);
gv*=.45+.55*smoothstep(.12,.24,rail);
gv=mix(gv,vec3(.18,.16,.19),1.-smoothstep(.12,.15,rail));
gv=mix(gv,vec3(.78,.77,.68),1.-smoothstep(.055,.088,abs(ap-.66)));
gv+=vec3(.55,.46,.25)*(1.-smoothstep(.025,.06,length(vec2(tf,ap-.88))));
cc=mix(cc,gv*mk.g,bed);}}` : ''}${HB ? `float dH=1.-length(gp)/22.,dq=-9.;for(int i=0;i<8;i++){float q=dk[i].z-length(gp-dk[i].xy);dq=max(dq,q);dH=max(dH,1.+q*.8);}dH+=smoothstep(20.5,22.5,length(gp))*smoothstep(-3.,1.,gp.y)*2.;
float wd=smoothstep(-.02,.02,dq);if(wd>0.){vec2 pu=gp*1.9;float ro=floor(pu.x),jn=fract(pu.y*.36+fract(ro*.37));float sm=smoothstep(.0,.07,fract(pu.x))*smoothstep(1.,.93,fract(pu.x))*smoothstep(.0,.018,jn)*smoothstep(1.,.982,jn);vec3 wc=mix(vec3(.42,.25,.15),vec3(.66,.43,.27),fract(sin(ro*12.9+floor(pu.y*.36+fract(ro*.37))*7.7)*437.5))*(.82+.4*texture2D(tS,vec2(gp.x*.9,gp.y*.11)).g)*(.45+.55*sm);wc*=.72+.28*smoothstep(0.,.35,dq);cc=mix(cc,wc*mk.g,wd);}
float lv=max(uTide*.93,-.004),dp0=lv-dH+(g2.g-.45)*.05*(1.-wd);float wa=smoothstep(0.,.035,dp0)*(1.-wd);
if(wa>0.){vec2 w1=gp*.16+vec2(uT*.018,uT*.012),w2=gp*.23-vec2(uT*.02,-uT*.015);float ca=texture2D(tS,w1).g*texture2D(tS,w2).r;float cr=smoothstep(.2,.05,ca)*.5;float dep=smoothstep(.0,.55,dp0)+.5*smoothstep(21.,28.,length(gp));vec3 wc=mix(vec3(.16,.6,.66),vec3(.03,.24,.44),clamp(dep,0.,1.))*(.75+.5*g2.g);float fo=smoothstep(.09,.0,abs(dp0-.02-.02*sin(uT*1.4+gp.x*.8+gp.y)))+.6*smoothstep(.035,.0,abs(dp0-.11-.015*sin(uT*1.1+gp.x*.5)));wc+=cr*vec3(.3,.5,.5)+pow(.5+.5*sin(gp.x*.5+gp.y*1.1+uT*.9+sin(gp.y*.35+uT*.3)*2.),12.)*vec3(.12,.2,.22);cc=mix(cc,mix(wc,vec3(.86,.97,1.),clamp(fo,0.,1.)*.75),wa*.9);icK=max(icK,wa*.75);}` : ''}cc*=1.-${HB ? '.0' : '.3'}*smoothstep(${RAD}.3,${RAD}.9,length(gp));diffuseColor.rgb*=cc;`).replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(roughness,.16,icK);'); };
    const m = add(new T.PlaneGeometry(220, 220).rotateX(-Math.PI / 2), M, S); m.receiveShadow = true;
    // 會隨風擺的草和花
    const put = (geo, n, cols, rmin, sc) => { const M = windy(new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: .9, envMapIntensity: .25 })), cell = {}, o = new T.Object3D; let k = 0, gd = 0; while (k < n && gd++ < n * 9) { const a = R() * 6.283, r = 3 + Math.sqrt(R()) * (RAD + 1), x = Math.cos(a) * r, z = Math.sin(a) * r; if (dist(x, z) < rmin || !offRail(x, z, 1.75) || ICE.some(q => Math.hypot(q[0] - x, q[1] - z) < q[2] + .7) || solids.some(s => Math.hypot(s[0] - x, s[1] - z) < s[2] + .15)) continue; o.position.set(x, 0, z); o.rotation.y = R() * 6.283; o.scale.setScalar(sc * (.7 + R() * .6)); o.updateMatrix(); (cell[Math.floor(x / 11 + .5) + '|' + Math.floor(z / 11 + .5)] ||= []).push([o.matrix.clone(), new T.Color(cols[R() * cols.length | 0])]); k++; } for (const L of Object.values(cell)) { const im = new T.InstancedMesh(geo, M, L.length); L.forEach(([m, c], i) => { im.setMatrixAt(i, m); im.setColorAt(i, c); }); im.receiveShadow = true; im.computeBoundingSphere(); im.boundingSphere.radius += .6; S.add(im); } };
    { const p = [], c = [], nn = [], ix = []; for (let b = 0; b < 5; b++) { const a = b * 1.2566 + .3, r = .1 + (b % 3) * .05, h = .34 + (b * 7 % 5) * .06, X = Math.cos(a), Z = Math.sin(a), o = p.length / 3; for (const [y, w, l] of [[0, .042, 0], [.55, .036, .05], [1, 0, .17]]) for (const q of w ? [-1, 1] : [0]) { p.push(X * (r + l) - Z * q * w, y * h, Z * (r + l) + X * q * w); nn.push(X * .3, 1, Z * .3); const k = .3 + y * .95; c.push(k * .5 + y * .18, k * .9, k * .42); } ix.push(o, o + 1, o + 2, o + 1, o + 3, o + 2, o + 2, o + 3, o + 4); } const g = new T.BufferGeometry; g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nn, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.setIndex(ix); TD || NM || HB || FT ? 0 : SN ? put(g, 380, [0xb8dcff, 0xe8f4ff, 0x90c0e8], 1.9, .85) : put(g, 1300, [0x77b78c, 0x62a68b, 0x97c87a, 0x55a186], 1.75, .88); }
    // 會發光的小菇
    { const G = new T.Group; for (let i = 0, t = 0; i < 26 && t < 300; t++) { const a = R() * 6.283, r = 6 + R() * 14.5, x = Math.cos(a) * r, z = Math.sin(a) * r; if (dist(x, z) < 2.4 || !offRail(x, z, 2) || ICE.some(q => Math.hypot(q[0] - x, q[1] - z) < q[2] + .5) || solids.some(s => Math.hypot(s[0] - x, s[1] - z) < s[2] + .4)) continue; i++; const c = [0x38c8ff, SN ? 0x70a0ff : 0xb070ff, SN ? 0x90f0ff : 0x50ffc0][i % 3]; if (HB) { const sc = .16 + R() * .1; if (i % 2) for (let k = 0; k < 5; k++) { const a = k * 1.2566 + R() * .1; ball(G, mat(0xff8a5a), x + Math.sin(a) * sc, .05, z + Math.cos(a) * sc, sc * .75, .06, sc * .34, 7).rotation.y = a - 1.5708; } else ball(G, mat([0xffd8c0, 0xe0c8ff, 0xfff4e0][i % 3]), x, .08, z, sc * 1.1, .13, sc, 9); continue; } if (FT) { decal(S, x, z, 3.2, [0xff6a2a, 0xffb030, 0xff3a4a][i % 3], .2); continue; } if (NM) { decal(S, x, z, 3.4, [0xff5a9a, 0x30d0d0, 0xffa030][i % 3], .22); continue; } if (SN || TD) for (let k = 0; k < 4; k++) { const h = .3 + R() * .5, o = add(new T.OctahedronGeometry(1), k % 2 ? FLAT(c) : mat(0xa8e0ff), G, x + (R() - .5) * .6, h * .55, z + (R() - .5) * .6); o.scale.set(.1 + h * .1, h, .1 + h * .1); o.rotation.set((R() - .5) * .7, R() * 3, (R() - .5) * .7); } else for (let k = 0; k < 3; k++) { const X = x + (R() - .5) * .55, Z = z + (R() - .5) * .55, s = .7 + R() * .6; add(new T.CylinderGeometry(.03 * s, .045 * s, .24 * s, 5), mat(0xe8e0ff), G, X, .12 * s, Z); add(new T.SphereGeometry(.13 * s, 9, 4, 0, 6.2832, 0, 1.57), FLAT(c), G, X, .2 * s, Z); } decal(S, x, z, 2, c, .2); } if (G.children.length) { const m = bake(G)(); m.children.forEach(c => c.castShadow = false); S.add(m); } }
    { const p = [], c = [], nn = [], ix = []; for (const [ox, oz, h, s] of [[0, 0, .36, 1], [.34, .2, .28, .8], [-.18, .36, .31, .9]]) { for (let b = 0; b < 5; b++) { const o = p.length / 3, a = b * 1.2566 + ox; for (const [r, w, y] of [[.015, 0, 0], [.09, -.42, .03], [.09, .42, .03], [.15, 0, .035]]) { p.push(ox + Math.cos(a + w) * r * s, h + y, oz + Math.sin(a + w) * r * s); nn.push(0, 1, 0); const k = r < .05 ? .62 : 1; c.push(1, k, k); } ix.push(o, o + 2, o + 1, o + 1, o + 2, o + 3); } const o = p.length / 3; for (let b = 0; b < 5; b++) { p.push(ox + Math.cos(b * 1.2566) * .042 * s, h + .03, oz + Math.sin(b * 1.2566) * .042 * s); nn.push(0, 1, 0); c.push(1.2, .8, .2); } ix.push(o, o + 2, o + 1, o, o + 3, o + 2, o, o + 4, o + 3); } const g = new T.BufferGeometry; g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nn, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.setIndex(ix); if (!SN && !TD && !NM && !HB && !FT) put(g, 130, [0xffa8cc, 0xffffff, 0xffe28a, 0xc8b0ff], 1.95, 1.25); }
  }
  // 廣場石板圈和邊界的小石頭
  { const G = new T.Group; { const r = map.plaza + (SN ? .55 : .3), n = Math.round(r * 7), c = [[0xe4b89c, 0xb98a90], [0xc4d4f4, 0x8aa4dc], [0xf0b850, 0x9468d8], [0xf0c070, 0xc85a6a], [0xe8b078, 0x2a90a8], [0xc8925c, 0x5a8a5c], [0xf0b048, 0xc83a38]][id]; for (let i = 0; i < n; i++) { const a = i / n * 6.283, o = box(G, .75, .1, .42, mat(c[i % 2 ? 0 : 1]), Math.cos(a) * r, .03, Math.sin(a) * r); o.rotation.y = -a + Math.PI / 2; } } for (let i = 0; i < 80; i++) { const a = i / 80 * 6.283, q = .28 + R() * .3, o = ball(G, mat((FR ? [0x7a8478, 0x8a9484, 0x6a7468] : HB ? [0x8a94a8, 0x9aa4b8, 0x747e94] : TD ? [0xb8a4f0, 0xd0c0fc, 0x9a84dc] : SN ? [0xd8e6fc, 0xc4d6f4, 0xe6f0ff] : [0x9a90a8, 0xa8a0b0, 0x857e9c])[i % 3]), Math.cos(a) * (RAD + .9), .12, Math.sin(a) * (RAD + .9), q * (TD ? 2.1 : 1.15), q * (TD ? 1.3 : .75), q * (TD ? 1.7 : 1), 9); o.rotation.y = R() * 6; } const m = bake(G, { env: .25, rough: .9 })(); m.children.forEach(c => c.receiveShadow = true); S.add(m); }
  // 夜空：漸層、星星、月亮；空中飄著的光點
  const dome = new T.Mesh(new T.SphereGeometry(105, 24, 14), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: { h: { value: new T.Color(0x4a3384) }, u: { value: new T.Color(0x141038) }, t: uT, au: { value: TD ? 2 : +SN }, bo: uBolt, sm: { value: new T.Vector2(1, 1) }, so: { value: new T.Vector4(0, 0, 0, 0) }, sc: { value: new T.Color(0xff9040) } }, vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec3 d;uniform vec3 h,u,sc;uniform float t,au,bo;uniform vec2 sm;uniform vec4 so;float hh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1.,0.)),f.x),mix(hh(i+vec2(0.,1.)),hh(i+1.),f.x),f.y);}void main(){vec3 n=normalize(d);float y=max(n.y,0.);vec3 c=mix(h,u,smoothstep(.02,.5,y));vec2 q=vec2(atan(n.x,-n.z),n.y)*38.,i=floor(q),f=fract(q)-.5;float r=fract(sin(dot(i,vec2(127.1,311.7)))*43758.5);vec2 o=vec2(fract(r*17.3),fract(r*91.7))*.6-.3;c+=step(.78,r)*smoothstep(.09,.0,length(f-o))*(.6+.4*sin(t*2.+r*40.))*smoothstep(.06,.2,y)*vec3(1.4,1.35,1.6)*sm.x;if(au<.5){
      float a=atan(n.x,-n.z);
      vec2 uv=vec2(a*5.+t*.018,y*24.);
      float cloud=vn(uv)*.74+vn(uv*2.1+.8)*.26;
      c+=vec3(.098,.048,.12)*smoothstep(.51,.79,cloud)*(1.-smoothstep(.02,.38,y));
    }
    float m=dot(n,normalize(au<.5?vec3(.145,.185,-1.):vec3(.15,.165,-1.)));c+=(smoothstep(.9991,.9993,m)*vec3(2.2,1.95,1.4)+pow(max(m,0.),180.)*vec3(.3,.24,.3))*sm.y;if(au<.5){
      c+=(smoothstep(.99835,.99855,m)*vec3(1.6,1.16,.58)+pow(max(m,0.),64.)*vec3(.18,.072,.054))*sm.y;
    }
    if(au>1.5){float a=atan(n.x,-n.z);vec2 p=vec2(a*3.2+t*.03,n.y*9.);float k=vn(p)*.55+vn(p*2.3+t*.05)*.3+vn(p*5.)*.15;float w=smoothstep(.38,.72,k)*smoothstep(.0,.14,y);c=mix(c,mix(vec3(.05,.03,.16),vec3(.26,.16,.5),k),w);float g=pow(max(0.,sin(t*.7+a*2.)),40.)*.7+bo;c+=w*g*vec3(.55,.4,1.)*(.4+k);}else if(au>0.){float a=atan(n.x,-n.z);for(int i=0;i<3;i++){float k=float(i),yy=.13+.075*k+.045*sin(a*(2.6+k)+t*.16+k*2.)+.02*sin(a*9.-t*.3+k);float q=n.y-yy;float b=exp(-max(q,0.)*13.)*smoothstep(-.014,.012,q);b*=.55+.45*sin(a*42.+t*.7+sin(a*13.)*3.);c+=b*mix(vec3(.08,.85,.55),vec3(.35,.3,1.),clamp(q*9.+k*.25,0.,1.))*(1.15-.2*k);}}if(so.w>0.){float e=max(dot(n,normalize(so.xyz)),0.);c+=sc*so.w*(pow(e,5.)*.32*exp(-y*3.5)+pow(e,60.)*.5+smoothstep(.9972,.9982,e)*1.8);}gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }` })); dome.renderOrder = -9; dome.frustumCulled = false; S.add(dome);
  // 遠山，三層，越遠越淡
  for (let l = 0; l < 3; l++) { const n = 120, r = 88 - l * 12, p = [], ix = [], hh = []; for (let i = 0; i <= n; i++) { const a = i / n * 6.2832, h = (HB ? .3 : 1) * (17 - l * 4.5) * (.42 + .3 * Math.sin(a * 3 + l * 2) + .2 * Math.sin(a * 7 + l) + .12 * Math.sin(a * 17 + l * 5) + .04 * Math.sin(a * 41)); for (const y of [-3, Math.max(1, h)]) { p.push(Math.cos(a) * r, y, Math.sin(a) * r); hh.push(y < 0 ? 0 : 1); } if (i < n) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); } const g = new T.BufferGeometry; g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('k', new T.Float32BufferAttribute(hh, 1)); g.setIndex(ix); const m = new T.Mesh(g, new T.ShaderMaterial({ side: T.DoubleSide, depthWrite: false, uniforms: { h: dome.material.uniforms.h, u: dome.material.uniforms.u, d: { value: .28 + l * .2 } }, vertexShader: 'attribute float k;varying float v;void main(){v=k;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying float v;uniform vec3 h,u;uniform float d;void main(){gl_FragColor=vec4(mix(h,mix(h,u*1.4,.75),d*smoothstep(.2,1.,v)+d*.3),1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' })); m.renderOrder = -8 + l; m.frustumCulled = false; dome.add(m); }
  { const n = TD ? 420 : SN ? 340 : FT ? 200 : 110, p = [], k = []; for (let i = 0; i < n; i++) { const a = R() * 6.283, r = Math.sqrt(R()) * (RAD + 4); p.push(Math.cos(a) * r, .5 + R() * 3.4, Math.sin(a) * r); k.push(R()); } const g = new T.BufferGeometry; g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('k', new T.Float32BufferAttribute(k, 1)); const o = new T.Points(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { t: uT, map: { value: glowT }, z: uZ, sn: { value: TD ? 2 : +SN }, w: uStorm, uP }, vertexShader: 'uniform float sn,w;uniform vec3 uP;attribute float k;uniform float t,z;varying float a;void main(){vec3 q=position;q.x+=sin(t*.5+k*40.)*1.1;q.y+=sin(t*.8+k*70.)*.45;q.z+=cos(t*.4+k*30.)*1.1;if(sn>1.5){q.y=mod(position.y*4.-t*(17.+k*6.),13.);q.x=mod(position.x-q.y*.12-uP.x,26.)-13.+uP.x;q.z=mod(position.z-uP.z,30.)-17.+uP.z;}else if(sn>0.){float v=1.1+k*.9;q.y=mod(position.y*3.-t*v*(1.+w*1.6),11.);q.x=mod(q.x-t*(.6+w*9.)*(.6+k*.6)-uP.x,26.)-13.+uP.x;q.z=mod(q.z-uP.z,30.)-17.+uP.z;}a=.35+.65*pow(.5+.5*sin(t*1.7+k*90.),2.);vec4 m=modelViewMatrix*vec4(q,1.);gl_Position=projectionMatrix*m;gl_PointSize=min(z*(.2+k*.16)/-m.z,z*.017)*(1.-sn*(.42-w*.25));if(sn>1.5){a=.35+.3*k;gl_PointSize=min(z*.85/-m.z,z*.09);}else if(sn>0.)a=.6+.4*k;}', fragmentShader: 'uniform sampler2D map;uniform float sn;varying float a;void main(){if(sn>1.5){float x=abs(gl_PointCoord.x-.5+(gl_PointCoord.y-.5)*.12);gl_FragColor=vec4(vec3(.62,.66,1.)*a,smoothstep(.022,.0,x)*smoothstep(0.,.3,gl_PointCoord.y)*smoothstep(1.,.7,gl_PointCoord.y));return;}gl_FragColor=vec4(mix(vec3(1.1,.72,.25),vec3(.85,.95,1.15),sn)*a,pow(texture2D(map,gl_PointCoord).r,2.2));}' })); o.frustumCulled = false; S.add(o); }
  // 遠處升起的紙天燈，合在同一個點陣，保留戰場中心的視線。
  {
    const pos=[], phase=[];
    for(let i=0;i<(id ? 26 : 38);i++) {
      const a=(i+.5)*2.39996, r=36+i%6;
      pos.push(Math.cos(a)*r,0,Math.sin(a)*r);
      phase.push(((i*17 + i*i*11 + 7) % 83) / 83);
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    geo.setAttribute('phase',new T.Float32BufferAttribute(phase,1));
    const paper=new T.Points(geo,new T.ShaderMaterial({
      transparent:true, depthWrite:false, uniforms:{t:uT,screenH:uZ},
      vertexShader:`
        uniform float t,screenH;
        attribute float phase;
        varying float fade;
        void main(){
          float h=fract(phase+t*(.019+.006*phase));
          vec3 p=position+vec3(sin(phase*43.+t*.36),4.+h*12.,0.);
          vec4 mv=modelViewMatrix*vec4(p,1.);
          gl_Position=projectionMatrix*mv;
          gl_PointSize=clamp(screenH*(1.5+phase)/max(1.,-mv.z),2.,80.);
          fade=smoothstep(0.,.1,h)*(1.-smoothstep(.8,1.,h));
        }`,
      fragmentShader:`
        varying float fade;
        void main(){
          vec2 p=gl_PointCoord-.5;
          float k=1.-smoothstep(.0,.027,max(abs(p.x)-.14+.11*p.y,abs(p.y)-.18));
          float halo=pow(max(0.,1.-length(p)*2.),2.);
          gl_FragColor=vec4(mix(vec3(1.,.28,.1),vec3(1.,.91,.54),k*(.5+p.y*2.)),fade*(k*.9+halo*.48));
        }`
    }));
    paper.frustumCulled=false;
    S.add(paper);
  }
  // 天空與升起的天燈（勝利時）
  const sky = [...Array(26)].map((_, i) => { const m = make.sky(); m.visible = false; m.position.set((R() - .5) * 30, 0, -R() * 26 + 8); m.scale.setScalar(.45 + R() * .3); m.sp = 1.3 + R() * 1.6; m.dl = R() * 4; S.add(m); return m; });
  jobs.sort((a, b) => a.o - b.o); const run = j => { while (!j.it.next().done); j.ok = 1; };
  return {
    id, zones, sky, dome,
    // 正要畫出來的一定要先蓋完
    fill() { for (const j of jobs) if (!j.ok && j.g.visible) run(j); },
    // 還沒蓋的部分，每一格只做幾毫秒。全部蓋完回傳 false
    warm(ms) { const j = jobs.find(j => !j.ok); if (!j) return false; const t = performance.now(); do { if (j.it.next().done) { j.ok = 1; break; } } while (performance.now() - t < ms); return true; },
    // 模型和貼圖馬上釋放；材質等新地圖畫過第一次再丟，著色器才能沿用、不用重編
    dispose() { S0.remove(S); const M = new Set; S.traverse(o => { if (o.isInstancedMesh) o.dispose(); o.geometry?.dispose(); if (o.material) M.add(o.material); }); tex.forEach(t => t.dispose()); jobs.length = 0; return () => M.forEach(m => m.dispose()); }
  };
}
