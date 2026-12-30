# 把配樂算成音檔：python3 tools/music.py [風格 a|b] [輸出資料夾]。a 風燈祭（古箏、笛子、鼓）、b 小風冒險（木琴、烏克麗麗、鐘琴）
import numpy as np, sys, os, subprocess, wave
from scipy.signal import fftconvolve, butter, sosfilt
SR = 44100; rng = np.random.default_rng(7)
N = dict(C=0, D=2, E=4, F=5, G=7, A=9, B=11)
def midi(s):
    if s == 'r': return None
    k = N[s[0]]; i = 1
    if s[i] == '#': k += 1; i += 1
    return k + 12 * (int(s[i:]) + 1)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
t_ = lambda d: np.arange(int(d * SR)) / SR
flt = lambda x, f, k='low', o=2: sosfilt(butter(o, np.array(f) / (SR / 2), k, output='sos'), x)
def pluck(m, d, bright=.5, decay=1., body=1.):  # 撥弦
    f = hz(m); n = int((d + 1.6) * SR); t = np.arange(n) / SR; x = np.zeros(n); H = min(26, int(9000 / f)); pos = .19
    for h in range(1, H + 1):
        fh = f * h * np.sqrt(1 + .00006 * h * h); a = abs(np.sin(np.pi * h * pos)) / h ** (1.75 - bright)
        x += a * np.sin(2 * np.pi * fh * t + rng.random() * .3) * np.exp(-t * (1.5 + h * .62) * (.75 + f / 900) / decay)
    k = flt(rng.standard_normal(int(.014 * SR)), 2600) * np.linspace(1, 0, int(.014 * SR)) ** 2; x[:len(k)] += k * .25 * body
    x[:60] *= np.linspace(0, 1, 60); return x * .5
def flute(m, d, v=1.):  # 笛子：晚一點才抖、帶一點氣音、起音往上滑
    f = hz(m); n = int((d + .12) * SR); t = np.arange(n) / SR; vib = np.clip((t - .22) / .35, 0, 1) * .0075 * np.sin(2 * np.pi * 5.1 * t); glide = -.022 * np.exp(-t * 38)
    ph = 2 * np.pi * np.cumsum(f * (1 + vib + glide)) / SR; e = np.minimum(1, t / .05) * np.clip((d + .12 - t) / .13, 0, 1) * (.86 + .14 * np.exp(-t * 4)) * (1 + 7 * vib)
    x = np.sin(ph) + .34 * np.sin(2 * ph + .4) + .13 * np.sin(3 * ph) + .05 * np.sin(4 * ph); br = flt(rng.standard_normal(n), [min(f * .9, 6000), min(f * 3.2, 12000)], 'band', 1)
    return (x * .3 + br * (.022 + .09 * np.exp(-t * 30))) * e * v
def bell(m, d, kind='box'):  # 音樂盒、鐘琴、木琴
    f = hz(m); P = {'box': ([1, 2.0, 4.1, 6.3], [1, .35, .22, .08], [2.6, 3.8, 7, 12]), 'glock': ([1, 2.76, 5.4], [1, .4, .16], [2.2, 5, 11]), 'marimba': ([1, 3.93, 9.6], [1, .3, .08], [5.4, 15, 34])}[kind]; t = t_(1.9 if kind != 'marimba' else .9)
    x = sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t * k) for r, a, k in zip(*P) if f * r < 15000); x[:40] *= np.linspace(0, 1, 40); return x * .34
def pad(ms, d):  # 柔和的弦樂底
    n = int((d + .7) * SR); t = np.arange(n) / SR; L = np.zeros(n); R = np.zeros(n)
    for m in ms:
        for c, l in ((-6, 1), (5, .3), (0, .65)):
            f = hz(m) * 2 ** (c / 1200); x = sum(np.sin(2 * np.pi * f * h * t + rng.random() * 6) / h ** 1.55 for h in range(1, 9)); L += x * l; R += x * (1.3 - l)
    e = np.minimum(1, t / .45) * np.clip((d + .7 - t) / .7, 0, 1); return np.stack([flt(L, 2100) * e, flt(R, 2100) * e]) * .05
def bass(m, d, grit=0):
    f = hz(m); t = t_(d + .08); x = np.sin(2 * np.pi * f * t) + .4 * np.sin(4 * np.pi * f * t) * np.exp(-t * 5) + (.2 + grit) * np.sin(6 * np.pi * f * t) * np.exp(-t * 7)
    return np.tanh(x * (1 + grit)) * np.minimum(1, t / .008) * np.exp(-t * .9) * np.clip((d + .08 - t) / .08, 0, 1) * .42
def drum(f0, f1, d, click=.3): t = t_(d); x = np.sin(2 * np.pi * np.cumsum(f1 + (f0 - f1) * np.exp(-t * 26)) / SR) * np.exp(-t * 5 / d); k = flt(rng.standard_normal(len(t)), 1500) * np.exp(-t * 90); return (x + k * click * 2) * .8
def hiss(d, lo, hi, k): t = t_(d); return flt(rng.standard_normal(len(t)), [lo, hi], 'band', 1) * np.exp(-t * k) * np.minimum(1, t / .002) * .5
def block(f): t = t_(.12); return (np.sin(2 * np.pi * f * t) + .5 * np.sin(2 * np.pi * f * 1.52 * t)) * np.exp(-t * 48) * .4
CH = {'C': ('C3', ['E4', 'G4', 'C5']), 'D': ('D3', ['D4', 'F#4', 'A4']), 'Bm': ('B2', ['D4', 'F#4', 'B4']), 'Em': ('E2', ['E4', 'G4', 'B4']), 'G': ('G2', ['D4', 'G4', 'B4']), 'Am': ('A2', ['E4', 'A4', 'C5']), 'B': ('B2', ['D#4', 'F#4', 'B4']), 'F': ('F2', ['F4', 'A4', 'C5'])}
P = lambda s: [[(a, float(b)) for a, b in (q.split(':') for q in bar.split())] for bar in s.strip().split('|')]
HOME = ('C D Bm Em C D G G C D Bm Em Am D G G'.split(), P('E5:1 G5:.5 E5:.5 D5:1 E5:1|D5:1.5 B4:.5 A4:2|B4:1 D5:.5 B4:.5 A4:.5 B4:.5 D5:1|E5:3 r:1|E5:1 G5:.5 E5:.5 G5:1 A5:1|B5:1.5 A5:.5 G5:1 A5:1|G5:1 E5:.5 D5:.5 B4:1 E5:1|D5:3 r:1|G5:1.5 A5:.5 G5:1 E5:1|A5:1.5 B5:.5 A5:1 F#5:1|B5:1 A5:.5 F#5:.5 D5:2|E5:1 G5:.5 B5:.5 G5:2|C6:1.5 B5:.5 A5:1 G5:1|A5:1 G5:.5 F#5:.5 E5:.5 F#5:.5 A5:1|G5:1.5 D5:.5 B4:1 D5:1|G5:3 r:1'))
BATTLE = ('Em C D Bm Em C D Em C D Em Em C D B B'.split(), P('E5:.5 E5:.5 G5:.5 E5:.5 B5:1 A5:.5 G5:.5|A5:.5 G5:.5 E5:.5 G5:.5 E5:2|F#5:.5 F#5:.5 A5:.5 F#5:.5 D6:1 B5:.5 A5:.5|B5:1.5 A5:.5 F#5:2|E5:.5 E5:.5 G5:.5 E5:.5 B5:1 A5:.5 G5:.5|A5:.5 B5:.5 C6:.5 B5:.5 G5:2|A5:.5 B5:.5 A5:.5 F#5:.5 D5:.5 F#5:.5 A5:1|B5:3 r:1|C6:1 B5:.5 G5:.5 E5:1 G5:1|D6:1 C6:.5 A5:.5 F#5:1 A5:1|B5:.5 E5:.5 G5:.5 B5:.5 E6:2|D6:.5 B5:.5 A5:.5 B5:.5 G5:2|C6:1 B5:.5 G5:.5 E5:1 G5:1|A5:.5 B5:.5 C6:.5 D6:.5 E6:1 D6:1|B5:1 D#6:1 F#6:2|B5:.5 A5:.5 F#5:.5 D#5:.5 B4:2'))
BOSS = ('Em Em F Em Em Em Am B C D Em G C D B B'.split(), P('E5:1.5 F5:.5 E5:1 B4:1|D5:.5 E5:.5 G5:1 E5:2|F5:1.5 G5:.5 A5:1 C6:1|B5:3 r:1|E5:1.5 F5:.5 E5:1 B4:1|G5:.5 A5:.5 B5:1 G5:2|C6:1 B5:.5 A5:.5 C6:1 E6:1|D#6:3 r:1|E6:1 D6:.5 C6:.5 G5:2|F#6:1 E6:.5 D6:.5 A5:2|G6:1 F#6:.5 E6:.5 B5:2|D6:1 B5:.5 G5:.5 D5:2|C6:1 B5:.5 G5:.5 E5:1 G5:1|A5:.5 B5:.5 C6:.5 D6:.5 E6:1 D6:1|F#6:1 D#6:1 B5:2|B5:.5 A5:.5 F#5:.5 D#5:.5 B4:2'))
for c, m in (HOME, BATTLE, BOSS): assert len(c) == len(m) == 16 and all(abs(sum(d for _, d in b) - 4) < 1e-6 for b in m)
def render(kind, style):
    (chords, mel), bpm = {'home': (HOME, (80, 100)), 'battle': (BATTLE, (126, 132)), 'boss': (BOSS, (146, 150))}[kind]; bpm = bpm[style == 'b']; q = 60 / bpm; reps = 2 if kind == 'battle' else 1; T = 64 * q * reps; n = int(round(T * SR)); dry = np.zeros((2, n)); wet = np.zeros((2, n))
    def put(x, at, g=1., pan=0., send=.25, hum=.006):  # 尾巴繞回開頭，循環才聽不出接縫
        x = np.atleast_2d(x); x = np.repeat(x, 2, 0) if len(x) == 1 else x; i = int((at + (rng.random() - .5) * hum) * SR) % n; ix = (i + np.arange(x.shape[1])) % n; g2 = np.array([np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)]) * 1.414 * g
        for c in (0, 1): np.add.at(dry[c], ix, x[c] * g2[c]); np.add.at(wet[c], ix, x[c] * g2[c] * send)
    A = style == 'a'; fast = kind != 'home'
    for rp in range(reps):
        for b, (ch, bar) in enumerate(zip(chords, mel)):
            t0 = (rp * 64 + b * 4) * q; root, tri = CH[ch]; R = midi(root); tri = [midi(x) for x in tri]; sec = b >= 8; fill = b % 8 == 7
            put(pad([R + 12] + tri, 4 * q), t0, (.62 if A else .42) * (.8 if fast else 1), 0, .5)
            # 主旋律
            at = t0
            for nn, d in bar:
                m = midi(nn)
                if m is not None:
                    if A:
                        lead = not (rp == 1 and not sec)
                        if lead: put(flute(m, d * q * .96, 1), at, .62 if not fast else .56, -.08, .42)
                        if fast or not lead or sec: put(pluck(m - (12 if lead else 0), d * q, .72), at, .5 if lead else .82, .22, .3)
                    else:
                        put(bell(m, d * q, 'marimba' if fast else 'box'), at, .95, -.1, .34); put(bell(m + 12, d * q, 'glock'), at, .2 if not sec else .3, .3, .5)
                        if sec or (rp == 1): put(flute(m, d * q * .9, 1), at, .26, .1, .4)
                at += d * q
            # 伴奏
            if not fast:
                pat = [(0, R + 12), (.5, tri[0]), (1, tri[1]), (1.5, tri[2]), (2, tri[1]), (2.5, tri[2]), (3, tri[1] + (12 if sec else 0)), (3.5, tri[2])]
                for k, m in pat:
                    if A: put(pluck(m, q, .42, 1.25), t0 + k * q, .4 if k % 2 else .48, .38 if k % 1 else -.34, .34)
                    elif k % 1 == 0 and k: [put(pluck(x, q * .5, .3, .45), t0 + k * q + i * .014, .26, -.35, .18) for i, x in enumerate(tri)]
                    elif k: put(pluck(tri[int(k) % 3], q * .4, .3, .4), t0 + (k + .02) * q, .3, .35, .18)
                put(bass(R, 1.8 * q), t0, .62, 0, .04); put(bass(R + 7 if ch not in ('Bm', 'B') else R + 12, .9 * q), t0 + 2.5 * q, .45, 0, .04)
            else:
                for k in range(8): put(pluck(([R + 12] + tri)[[0, 2, 1, 3, 0, 3, 2, 1][k]] , q * .4, .6, .6), t0 + k * .5 * q, .34, .4 if k % 2 else -.4, .2)
                for k in ([0, .75, 1.5, 2, 2.75, 3.5] if kind == 'battle' else [0, .5, 1, 1.5, 2, 2.5, 3, 3.5]): put(bass(R + (12 if k in (1.5, 3.5) and kind == 'battle' else 0), .42 * q, .5 if kind == 'boss' else .15), t0 + k * q, .66, 0, .03, 0)
            # 鼓
            if not fast:
                if b >= 4 or not A:
                    put(drum(120, 62, .42, .12), t0, .42 if A else .36, 0, .2)
                    if A: put(block(820), t0 + 3 * q, .13, .5, .5); put(block(1090), t0 + 3.5 * q, .09, .5, .5)
                    else: put(hiss(.09, 1500, 5200, 48), t0 + q, .24, .1, .2); put(hiss(.09, 1500, 5200, 48), t0 + 3 * q, .24, .1, .2)
                for k in range(8): put(hiss(.05, 6500, 12000, 70), t0 + k * .5 * q, (.05 if A else .1) * (1 if k % 2 else .6), -.45, .15)
                if b % 8 == 0: [put(bell(m, 1, 'glock'), t0 + i * .06, .1, .6, .9) for i, m in enumerate([79, 83, 86, 91])]
            else:
                big = kind == 'boss'
                for k in ([0, 1.5, 2, 3.5] if not big else [0, .75, 1.5, 2, 2.75, 3.25]): put(drum(150 if big else 135, 52 if big else 58, .5 if big else .34, .4), t0 + k * q, .85 if k in (0, 2) else .55, 0, .16, 0)
                for k in (1, 3): put(hiss(.17, 900, 5200, 22), t0 + k * q, .5, .06, .24, 0); put(drum(260, 170, .12, .3), t0 + k * q, .3, .06, .2, 0)
                for k in range(16 if big else 8): s = k * (.25 if big else .5); put(hiss(.045, 6500, 12500, 80), t0 + s * q, .17 if s % 1 else .1, -.4, .1)
                if A: [put(block(980 if k % 1 else 760), t0 + k * q, .15, .5, .3) for k in (.5, 1.75, 2.5, 3.75)]
                if fill: [put(drum(230 - i * 22, 120 - i * 12, .3, .3), t0 + (2 + i * .25) * q, .4 + i * .04, -.4 + i * .11, .25) for i in range(8)]
                if b % 8 == 0: put(hiss(1.5, 3200, 11500, 3.2), t0, .3, .15, .5)
    # 空間感：自製殘響，同樣繞回開頭
    L = 1.9 if not fast else 1.2; t = t_(L); w2 = np.zeros_like(wet)
    for c in (0, 1):
        ir = flt(rng.standard_normal(len(t)), [260, 5200], 'band', 1) * np.exp(-t * 6.9 / L); ir[:int(.012 * SR)] = 0; ir /= np.sqrt((ir ** 2).sum()); y = fftconvolve(wet[c], ir); w2[c] = y[:n]; tail = y[n:]; w2[c, :len(tail)] += tail
    x = dry + w2 * .85; X = np.concatenate([x[:, -SR:], x], 1); x = np.stack([flt(c, 32, 'high') for c in X])[:, SR:]
    x += np.stack([flt(c, 1500, 'high', 1) for c in x]) * (1.1 if kind == 'home' else .8)  # 提亮，手機喇叭才清楚
    x *= .135 / np.sqrt((x ** 2).mean()); x = np.tanh(x * 1.15) / 1.15; return x, T
def save(x, path, pad_=.25, kb=96):
    n = x.shape[1]; k = int(pad_ * SR)
    y = np.concatenate([x[:, -k:], x, x[:, :k]], 1) if pad_ else x; w = path[:-4] + '.wav'
    with wave.open(w, 'wb') as f: f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes((np.clip(y.T, -1, 1) * 32767).astype('<i2').tobytes())
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', w, '-b:a', f'{kb}k', path], check=True); os.remove(w)
if __name__ == '__main__':
    style = sys.argv[1] if len(sys.argv) > 1 else 'a'; out = sys.argv[2] if len(sys.argv) > 2 else 'src'; os.makedirs(out, exist_ok=True); clip = []
    for k in ('home', 'battle', 'boss'):
        x, T = render(k, style); save(x, f'{out}/music-{k}.mp3'); print(k, round(T, 4), '秒', 'peak', round(abs(x).max(), 2), 'KB', os.path.getsize(f'{out}/music-{k}.mp3') // 1024)
        m = min(x.shape[1], int({'home': 26, 'battle': 22, 'boss': 18}[k] * SR)); y = x[:, :m].copy(); f = int(1.2 * SR); y[:, -f:] *= np.linspace(1, 0, f); clip.append(y)
    save(np.concatenate(clip, 1), f'{out}/preview.mp3', 0, 160)
