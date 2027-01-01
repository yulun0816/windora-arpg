// 音效即時合成；背景音樂是音檔
let A, out, on = true, mood = 0;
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
    setInterval(music, 300);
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
  mood = m; music();
}
let key = 1; export const setKey = m => key = PITCH[m] || 1; // 每張地圖的戰鬥曲稍微快慢不同
const tone = (f, t, v, type = 'sine', f2 = f, d = 0, bus = fx) => { if (!A || !on) return; const o = A.createOscillator(), g = A.createGain(), s = A.currentTime + d; o.type = type; o.frequency.setValueAtTime(f, s); o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), s + t); g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(v, s + .008); g.gain.exponentialRampToValueAtTime(.0008, s + t); o.connect(g); g.connect(bus); o.start(s); o.stop(s + t + .02); };
const noise = (t, v, f, f2, q = 1, d = 0, bus = fx) => { if (!A || !on) return; const o = A.createBufferSource(), b = A.createBiquadFilter(), g = A.createGain(), s = A.currentTime + d; o.buffer = N; o.loop = true; b.type = 'bandpass'; b.Q.value = q; b.frequency.setValueAtTime(f, s); b.frequency.exponentialRampToValueAtTime(f2, s + t); g.gain.setValueAtTime(v, s); g.gain.exponentialRampToValueAtTime(.0008, s + t); o.connect(b); b.connect(g); g.connect(bus); o.start(s); o.stop(s + t); };
const last = {}, spacing = { orb:.105, hit:.06, hitF:.06, hitW:.05, hitD:.06, hitY:.05, hitM:.06, hitO:.06, cr:.09, slash:.075, kill:.07 };
const S = {
  slash: () => noise(.13, .6, 1400, 3600, 1.2), hit: () => { tone(620, .09, .42, 'triangle', 210); noise(.06, 1.1, 2300, 900, .8); },
  // 每個主角打到敵人的聲音：炭炭悶一點、雨雨啵一聲、咚咚像敲木頭；cr 是爆擊
  kill: () => { tone(620, .17, .42, 'triangle', 1240); noise(.13, .9, 1300, 450); },
  hitF: () => { tone(430, .12, .5, 'triangle', 130); noise(.1, 1.3, 1300, 500, .8); }, hitW: () => { tone(560, .09, .4, 'sine', 1350); noise(.05, .8, 3000, 1600, 1); }, hitD: () => { tone(700, .07, .5, 'triangle', 290); noise(.045, 1, 1700, 800, .9); }, cr: () => { tone(1250, .13, .2, 'square', 700); tone(520, .16, .5, 'triangle', 150); noise(.1, 1.5, 3000, 1000, .8); },
  hitO: () => { tone(880, .06, .42, 'triangle', 520); tone(1320, .04, .16, 'square', 900, .012); noise(.05, .8, 2600, 1300, 1); }, clack: () => { tone(1150, .05, .22, 'triangle', 760); tone(760, .06, .2, 'triangle', 520, .07); },
  hitY: () => { tone(1180, .07, .3, 'triangle', 620); noise(.05, 1.2, 4200, 1900, 1); }, hitM: () => { tone(500, .1, .45, 'triangle', 230); noise(.09, .9, 1500, 620, .7); }, brush: () => { noise(.2, .5, 900, 2100, .9); tone(480, .12, .12, 'sine', 300); },
  dash: () => noise(.25, .4, 600, 3200, .8), torn: () => { noise(1.4, .5, 260, 1100, 1.4); tone(140, .9, .12, 'sine', 340); }, boom: () => { noise(.45, .7, 420, 70, .7); tone(120, .4, .5, 'sine', 35); },
  ice: () => { for (const f of [1800, 2700, 3600]) tone(f * (1 + Math.random() * .1), .28, .05, 'sine', f * .8, Math.random() * .05); noise(.2, .22, 5200, 2200, 2); },
  thun: () => { noise(.12, .6, 3200, 900, .5); noise(.8, .5, 300, 60, .6, .04); tone(90, .6, .3, 'sine', 34, .03); }, drum: () => { tone(150, .5, .6, 'sine', 48); noise(.12, .35, 500, 120, .8); tone(75, .7, .4, 'triangle', 38, .02); },
  fuse: () => { noise(1.1, .2, 3800, 5200, 2.5); tone(1200, .5, .04, 'square', 1700); },
  train: () => { for (const [f, d, l] of [[740, 0, .28], [932, 0, .28], [740, .36, .6], [932, .36, .6]]) tone(f, l, .1, 'sawtooth', f * .97, d); for (let i = 0; i < 6; i++) noise(.09, .16, 700, 300, .8, .3 + i * .17); },
  fire: () => { noise(.24, .7, 600, 2000, .8); tone(150, .16, .12, 'triangle', 80); }, drop: () => tone(620 + Math.random() * 160, .12, .2, 'sine', 1180), tap: () => { tone(330, .18, .4, 'triangle', 120); noise(.05, .5, 1200, 500); }, tap4: () => { tone(260, .36, .6, 'triangle', 70); noise(.1, .9, 1100, 350); tone(560, .12, .25, 'triangle', 260); },
  wave: () => { noise(.9, .42, 260, 1500, .7); noise(.7, .3, 2400, 500, .6, .18); tone(110, .5, .16, 'sine', 60); },
  wood: () => { noise(.14, .5, 1100, 260, .9); tone(190, .12, .25, 'square', 70); tone(320, .08, .12, 'triangle', 120, .03); }, gong: () => { for (const [f, d] of [[620, 0], [620, .13], [930, .26]]) { tone(f, .3, .14, 'triangle', f * .82, d); noise(.16, .2, 5200, 3000, 1.4, d); } tone(110, .4, .4, 'sine', 50); },
  orb: () => tone(760 + Math.random() * 110, .105, .042, 'sine', 1040), hurt: () => { tone(300, .25, .28, 'sawtooth', 110); noise(.15, .2, 500, 200); }, warn: () => tone(700, .12, .1, 'square', 700),
  lv: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, .22, .16, 'triangle', f, i * .07)), lamp: () => [392, 523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, .6, .16, 'triangle', f, i * .1)),
  king: () => { tone(90, 1.1, .5, 'sawtooth', 45); noise(1, .4, 200, 90); }, win: () => [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone(f, .5, .18, 'triangle', f, i * .14)), lose: () => [440, 392, 330, 262].forEach((f, i) => tone(f, .5, .16, 'triangle', f, i * .2))
};
export const sfx = k => { if (!A || !on) return; const n = A.currentTime; if (n - (last[k] ?? -1) < (spacing[k] ?? .045)) return; last[k] = n; S[k](); };

// 配樂是預先算好的音檔（tools/music.py 產生），循環點落在前後都有多留聲音的地方，接縫聽不出來。
// 記憶體裡只留正在用的曲子；切換時淡出淡入。播一條音檔比即時合成幾十個音省電。
const TUNE = { 1: ['battle', 60.95238], 2: ['boss', 26.30137], 3: ['home', 48] }, files = {}, PITCH = [1, 1.03, .98, 1, 1.02, .985, 1.03];
let now = null, asked = 0; const ver = (import.meta.url.match(/\?v=[\w.]+/) || [''])[0];
const file = k => files[k] ||= fetch(new URL(`./music-${k}.mp3${ver}`, import.meta.url)).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).catch(() => { delete files[k]; return null; });
export const preload = () => file('home').then(() => file('battle')).then(() => file('boss'));
const fade = (p, t = .5) => { if (!p) return; const n = A.currentTime; p.g.gain.cancelScheduledValues(n); p.g.gain.setTargetAtTime(0, n, t / 3); try { p.s.stop(n + t * 1.6); } catch { } };
export function music() {
  if (!A || !running() || !on || document.hidden) return;
  const want = bgLevel ? mood : 0; if ((now?.m || 0) === want) { if (now) now.s.playbackRate.value = want === 3 ? 1 : key; return; }
  if (!want) { fade(now, 1.2); now = null; asked = 0; return; }
  if (asked === want) return; asked = want; const [k, T] = TUNE[want];
  file(k).then(b => b && new Promise((ok, no) => A.decodeAudioData(b.slice(0), ok, no))).then(buf => {
    if (asked !== want) return; asked = 0; if (!buf) { asked = want; setTimeout(() => { if (asked === want) asked = 0; }, 8000); return; }
    fade(now, want === 2 ? .35 : .9); const s = A.createBufferSource(), g = A.createGain(), n = A.currentTime;
    s.buffer = buf; s.loop = true; s.loopStart = .12; s.loopEnd = .12 + T; s.playbackRate.value = want === 3 ? 1 : key; g.gain.setValueAtTime(0, n); g.gain.linearRampToValueAtTime(.8, n + (want === 2 ? .15 : .7)); s.connect(g); g.connect(bg); s.start(n, .25); now = { m: want, s, g };
  }).catch(() => { if (asked === want) asked = 0; });
}
