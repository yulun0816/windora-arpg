// 音效和背景音樂：全部即時合成，不用下載
let A, out, on = true, next = 0, beat = 0, mood = 0;
const nz = () => { const b = A.createBuffer(1, A.sampleRate * .6, A.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b; };
let N;
let bg, fx, bgLevel = .7, fxLevel = .8;
function mix() {
  if (!out) return;
  const t = A.currentTime;
  out.gain.setTargetAtTime(on && !document.hidden ? .5 : 0, t, .012);
  bg.gain.setTargetAtTime(bgLevel, t, .04);
  fx.gain.setTargetAtTime(fxLevel, t, .025);
}
export function volumes(bgm, effects) {
  bgLevel = bgm / 100;
  fxLevel = effects / 100;
  mix();
}
export const running = () => A?.state === 'running';
export function unlock() {
  const Audio = self.AudioContext || self.webkitAudioContext;
  if (!Audio || !on || document.hidden) return;
  if (!A) {
    try { A = new Audio(); } catch { return; }
    out = A.createGain(); bg = A.createGain(); fx = A.createGain();
    bg.connect(out); fx.connect(out);
    const c = A.createDynamicsCompressor();
    out.connect(c); c.connect(A.destination); N = nz();
    out.gain.value = 0;
    mix();
    A.onstatechange = () => document.dispatchEvent(new Event('windora-audio'));
    // 繪製新地圖時畫面更新較慢，音樂仍按音訊時鐘排程。
    setInterval(music, 100);
  }
  if (!running()) A.resume().catch(() => {});
  music();
}
document.addEventListener('visibilitychange', () => {
  mix();
  if (!document.hidden && A && on) unlock();
});
export const setOn = v => { on = !!v; mix(); };
export const toggle = () => { setOn(!on); if (on) unlock(); return on; };
export function setMood(m) {
  if (m === mood) return;
  mood = m; beat = 0; next = 0;
}
let key = 1; export const setKey = m => key = [1, 1.189, .891, 1.059, 1.122, .944, 1.26][m] || 1; // 冰雪村莊音調高一點
const tone = (f, t, v, type = 'sine', f2 = f, d = 0, bus = fx) => { if (!A || !on) return; const o = A.createOscillator(), g = A.createGain(), s = A.currentTime + d; o.type = type; o.frequency.setValueAtTime(f, s); o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), s + t); g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(v, s + .008); g.gain.exponentialRampToValueAtTime(.0008, s + t); o.connect(g); g.connect(bus); o.start(s); o.stop(s + t + .02); };
const noise = (t, v, f, f2, q = 1, d = 0, bus = fx) => { if (!A || !on) return; const o = A.createBufferSource(), b = A.createBiquadFilter(), g = A.createGain(), s = A.currentTime + d; o.buffer = N; o.loop = true; b.type = 'bandpass'; b.Q.value = q; b.frequency.setValueAtTime(f, s); b.frequency.exponentialRampToValueAtTime(f2, s + t); g.gain.setValueAtTime(v, s); g.gain.exponentialRampToValueAtTime(.0008, s + t); o.connect(b); b.connect(g); g.connect(bus); o.start(s); o.stop(s + t); };
const last = {}, spacing = { orb:.105, hit:.08, slash:.075, kill:.09 };
const S = {
  slash: () => noise(.13, .16, 1400, 3600, 1.2), hit: () => { tone(240, .09, .13, 'triangle', 90); noise(.06, .10, 900, 400); }, kill: () => { tone(520, .16, .14, 'triangle', 1040); noise(.12, .12, 700, 200); },
  dash: () => noise(.25, .4, 600, 3200, .8), torn: () => { noise(1.4, .5, 260, 1100, 1.4); tone(140, .9, .12, 'sine', 340); }, boom: () => { noise(.45, .7, 420, 70, .7); tone(120, .4, .5, 'sine', 35); },
  ice: () => { for (const f of [1800, 2700, 3600]) tone(f * (1 + Math.random() * .1), .28, .05, 'sine', f * .8, Math.random() * .05); noise(.2, .22, 5200, 2200, 2); },
  thun: () => { noise(.12, .6, 3200, 900, .5); noise(.8, .5, 300, 60, .6, .04); tone(90, .6, .3, 'sine', 34, .03); }, drum: () => { tone(150, .5, .6, 'sine', 48); noise(.12, .35, 500, 120, .8); tone(75, .7, .4, 'triangle', 38, .02); },
  fuse: () => { noise(1.1, .2, 3800, 5200, 2.5); tone(1200, .5, .04, 'square', 1700); },
  train: () => { for (const [f, d, l] of [[740, 0, .28], [932, 0, .28], [740, .36, .6], [932, .36, .6]]) tone(f, l, .1, 'sawtooth', f * .97, d); for (let i = 0; i < 6; i++) noise(.09, .16, 700, 300, .8, .3 + i * .17); },
  wave: () => { noise(.9, .42, 260, 1500, .7); noise(.7, .3, 2400, 500, .6, .18); tone(110, .5, .16, 'sine', 60); },
  wood: () => { noise(.14, .5, 1100, 260, .9); tone(190, .12, .25, 'square', 70); tone(320, .08, .12, 'triangle', 120, .03); }, gong: () => { for (const [f, d] of [[620, 0], [620, .13], [930, .26]]) { tone(f, .3, .14, 'triangle', f * .82, d); noise(.16, .2, 5200, 3000, 1.4, d); } tone(110, .4, .4, 'sine', 50); },
  orb: () => tone(760 + Math.random() * 110, .105, .042, 'sine', 1040), hurt: () => { tone(300, .25, .28, 'sawtooth', 110); noise(.15, .2, 500, 200); }, warn: () => tone(700, .12, .1, 'square', 700),
  lv: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, .22, .16, 'triangle', f, i * .07)), lamp: () => [392, 523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, .6, .16, 'triangle', f, i * .1)),
  king: () => { tone(90, 1.1, .5, 'sawtooth', 45); noise(1, .4, 200, 90); }, win: () => [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone(f, .5, .18, 'triangle', f, i * .14)), lose: () => [440, 392, 330, 262].forEach((f, i) => tone(f, .5, .16, 'triangle', f, i * .2))
};
export const sfx = k => { if (!A || !on) return; const n = A.currentTime; if (n - (last[k] ?? -1) < (spacing[k] ?? .045)) return; last[k] = n; S[k](); };
const SC = [220, 261.6, 293.7, 329.6, 392, 440, 523.3, 587.3, 659.3], ME = [5, 7, 8, 7, 5, 4, 3, -1, 4, 5, 7, 5, 4, 3, 1, -1], BS = [0, 0, 3, 3, 1, 1, 4, 4];
// 村莊晚風。八小節，柔和的撥弦與高音泛音交錯，沿用各地圖的調性。
const village = [
  [4,6,7,9], [7,4,2,4], [6,7,4,2], [1,2,4,6],
  [7,9,11,9], [7,6,4,2], [4,2,1,2], [4,6,4,1]
];
const scale = [196,220,246.94,261.63,293.66,329.63,369.99,392,440,493.88,523.25,587.33];
function villageBeat(bar, tick, d) {
  const root = scale[[0,4,1,2,0,4,1,0][bar]] * key;
  if (tick === 0 || tick === 4) {
    const bass = root * (tick === 0 ? .5 : .75);
    tone(bass,1.8,.118,'sine',bass,d,bg);
    tone(root,1.24,.042,'triangle',root,d+.045,bg);
  }
  if (tick===0 || tick===3 || tick===4 || (tick===6 && bar%2===0)) {
    const f = scale[village[bar][tick===0?0:tick===3?1:tick===4?2:3]] * key;
    tone(f,1.32,tick===3 ? .06 : .11,'sine',f,d,bg);
    tone(f*2,.58,.028,'sine',f*2,d+.01,bg);
    tone(f,.85,.018,'sine',f,d+.245,bg);
  }
}
export function music() {
  if (!running() || !on || !mood || !bgLevel || document.hidden) return;
  const now = A.currentTime;
  if (next < now) next = now + .025;
  while (next < now + .24) {
    const d = next-now, boss = mood===2;
    if (mood===3) {
      villageBeat((beat>>3)%8,beat%8,d);
      next += .395;
    } else {
      const m = ME[(beat * (boss ? 3 : 1)) % 16];
      if (m >= 0 && (beat%2===0 || boss)) tone(SC[m]*key,.34,.065,key>1?'sine':'triangle',SC[m]*key,d,bg);
      if (beat%4===0) {
        const f=SC[BS[(beat>>2)%8]]/2*key;
        tone(f,.5,.12,'sine',f,d,bg);
      }
      if (beat%2===0) noise(.05,boss ? .08 : .035,180,90,1,d,bg);
      next += boss ? .19 : .26;
    }
    beat++;
  }
}
