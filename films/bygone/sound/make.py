# /// script
# requires-python = ">=3.10"
# dependencies = ["numpy>=1.26", "pyloudnorm>=0.1"]
# ///
"""The whole sound of the film, made in code: one unbroken techno piece at 120 beats a minute, in F minor.
It gets the events of timing.ts, so it moves when the picture moves. From the root of the kit:
    node tools/sound/events.mjs bygone
    uv run films/bygone/sound/make.py out/bygone/events.json out/bygone/sound/bed.wav
Nothing here is a sample. The kick never stops; the picture's changes open and close the sound, they never cut it."""
import json, sys, wave
from pathlib import Path
import numpy as np
from pyloudnorm import Meter

SR, FPS, BEAT = 48000, 30, 0.5
film = json.loads(Path(sys.argv[1]).read_text(encoding='utf8'))
E = {k.split('.')[-1]: v / FPS for k, v in film['events'].items()}
LEN = film['frames'] / FPS
N = int(LEN * SR)
R = np.random.default_rng(214)
t = np.arange(N) / SR
hz = lambda n: 440 * 2 ** ((n - 69) / 12)


def curve(*pts):
    """A line through (seconds, value) points, in even steps to the ear."""
    x, y = zip(*pts)
    return np.exp(np.interp(t, x, np.log(np.maximum(y, 1e-5))))


def low(x, cut, q=0.8):
    """Resonant low pass whose cutoff may move: a bank of still filters and a crossfade between neighbours."""
    X = np.fft.rfft(x, axis=-1)
    f = np.fft.rfftfreq(x.shape[-1], 1 / SR)
    H = lambda c: 1 / (1 - (f / c) ** 2 + 1j * f / (c * q))
    if np.isscalar(cut):
        return np.fft.irfft(X * H(cut), x.shape[-1], axis=-1)
    bank = np.geomspace(cut.min(), cut.max() * 1.0001, 10)
    pos = np.interp(np.log(cut), np.log(bank), np.arange(10))
    out = np.zeros_like(x)
    for i, c in enumerate(bank):
        w = np.clip(1 - np.abs(pos - i), 0, 1)
        if w.any():
            out += np.fft.irfft(X * H(c), x.shape[-1], axis=-1) * w
    return out


def high(x, c):
    X = np.fft.rfft(x, axis=-1)
    f = np.fft.rfftfreq(x.shape[-1], 1 / SR)
    r = 1j * f / c
    return np.fft.irfft(X * (r * r / (1 + r / 0.75 + r * r)), x.shape[-1], axis=-1)


def room(x, secs, dark, wet=1.0, seed=1):
    """A hall: two channels of noise that dies away, lower notes last longer."""
    g = np.random.default_rng(seed)
    n = int(secs * SR)
    k = np.arange(n) / SR
    imp = g.standard_normal((2, n)) * np.exp(-6.0 * k / secs) * np.minimum(1, k / 0.012)
    imp = low(imp, dark)
    imp /= np.sqrt((imp ** 2).sum(1, keepdims=True))
    x = np.broadcast_to(x, (2, x.shape[-1]))
    L = 1 << int(np.ceil(np.log2(x.shape[-1] + n)))
    return wet * np.fft.irfft(np.fft.rfft(x, L) * np.fft.rfft(imp, L), L)[:, :x.shape[-1]]


def put(bus, at, snd, gain=1.0):
    a = int(round(at * SR))
    if a >= bus.shape[-1] or a < 0:
        return
    snd = snd[..., :bus.shape[-1] - a]
    bus[..., a:a + snd.shape[-1]] += gain * snd


def saw(f, secs, ph=0.0):
    """A saw without the notes that would fold back."""
    k = np.arange(int(secs * SR)) / SR
    out = np.zeros_like(k)
    for h in range(1, int(min(60, 16000 / f)) + 1):
        out += np.sin(2 * np.pi * (f * h * k + ph * h)) / h
    return out * 0.6


def env(n, a, d, hold=0.0):
    k = np.arange(n) / SR
    return np.minimum(1, k / a) * np.where(k < hold, 1, np.exp(-np.maximum(0, k - hold) / d))


beats = np.arange(0, LEN - 0.01, BEAT)
six = np.arange(0, LEN - 0.01, BEAT / 4)

# ---- kick: on every beat of the film, from the first to the last
k = np.arange(int(0.42 * SR)) / SR
ph = 2 * np.pi * np.cumsum(43.65 + 150 * np.exp(-k / 0.018) + 34 * np.exp(-k / 0.07)) / SR
one = np.tanh(1.9 * np.sin(ph) * np.exp(-k / 0.17)) * np.minimum(1, (0.42 - k) / 0.03)
one += 0.22 * high(R.standard_normal(len(k)) * np.exp(-k / 0.0035), 2500)
kick = np.zeros(N)
for b in beats:
    put(kick, b, one)
# in the dark the kick is behind a wall, not gone
kick = low(kick, curve((0, 9000), (E['file'] - .2, 9000), (E['file'] + .25, 1200), (E['near'], 2600), (E['dark'] - .05, 9000), (E['dark'] + .2, 260), (E['back'] - .5, 420), (E['back'], 9000), (LEN, 9000)), 0.7)
duck = np.ones(N)
one_d = 1 - 0.82 * np.exp(-np.arange(int(BEAT * SR)) / SR / 0.11)
for b in beats:
    a = int(b * SR)
    duck[a:a + len(one_d)] = one_d[:N - a]

# ---- the rumble behind the kick
rumble = low(room(kick, 1.3, 190, seed=3), 125) * duck
rumble *= 0.16 / np.sqrt((rumble ** 2).mean())

# ---- bass: three notes to a beat, never on it; the root moves once for the letter and home for the answer
def root(s):
    if E['dive1'] <= s < E['dive2']: return 41
    if E['dive2'] <= s < E['dive3']: return 39
    if E['dive3'] <= s < E['answer']: return 37
    if E['again'] <= s < E['kept']: return 37
    return 41
bass = np.zeros(N)
for i, s in enumerate(six):
    if i % 4 == 0: continue
    n = root(s) - 12 + (12 if i % 16 in (7, 14) else 0)
    w = saw(hz(n), 0.13, 0.1) + 0.8 * np.sin(2 * np.pi * hz(n) * np.arange(int(0.13 * SR)) / SR)
    put(bass, s, w * env(len(w), 0.003, 0.055, 0.03), [0, .75, 1, .8][i % 4])
bass = low(bass, curve((0, 700), (E['file'] - .2, 700), (E['file'] + .25, 220), (E['say'], 420), (E['dark'], 700), (E['dark'] + .05, 120), (E['back'], 160), (E['mark'], 420), (E['window'], 520), (E['dive1'], 700), (E['answer'], 1500), (E['again'], 420), (E['kept'], 500), (E['lit'], 1000), (E['all'], 1300), (E['end'], 1900), (LEN, 700)), 1.6) * duck

# ---- a stab of three notes, thrown through an echo of three sixteenths: the part you remember
CH = {41: (53, 56, 60, 63), 39: (51, 55, 58, 63), 37: (49, 53, 56, 60)}
stab = np.zeros((2, N))
for i, s in enumerate(six):
    if i % 16 not in (3, 6, 11): continue
    for j, n in enumerate(CH[root(s)]):
        for det, ch in ((-0.07, 0), (0.07, 1)):
            w = saw(hz(n + det), 0.2, 0.2 * j)
            put(stab[ch], s, w * env(len(w), 0.002, 0.05, 0.015), [1, .8, .9][(3, 6, 11).index(i % 16)] * 0.3)
stab = low(stab, curve((0, 3000), (E['file'] - .2, 3000), (E['file'] + .25, 420), (E['near'], 700), (E['wall'] - .2, 900), (E['wall'] + .15, 3400), (E['dark'] - .05, 3000), (E['dark'] + .25, 260), (E['back'] - .1, 260), (E['back'], 700), (E['name'], 1500), (E['window'], 1100), (E['press'], 1400), (E['dive3'], 2600), (E['read'], 700), (E['answer'] - .3, 900), (E['answer'], 3800), (E['again'], 1200), (E['del2'], 500), (E['kept'], 700), (E['lit'] - .05, 900), (E['lit'], 2400), (E['all'], 3000), (E['end'], 5200), (LEN, 1500)), 1.5)
stab = high(stab, 170)
echo = stab.copy()
for r in range(1, 6):
    d = int(r * 0.375 * SR)
    put(echo, d / SR, low(stab[::-1] if r % 2 else stab, 2600 * 0.8 ** r), 0.52 ** r)
stab = (echo + room(echo, 2.4, 3200, 0.35, 5)) * (0.45 + 0.55 * duck)

# ---- a running figure of five notes against the four: comes with the walk back, goes with the letter, all of it at the end
run = np.zeros((2, N))
FIG = (0, 12, 7, 15, 10)
for i, s in enumerate(six):
    n = root(s) + 24 + FIG[i % 5]
    w = saw(hz(n), 0.11) * env(int(0.11 * SR), 0.002, 0.028)
    p = 0.5 + 0.38 * np.sin(i * 0.9)
    put(run[0], s, w, 0.3 * (1 - p)); put(run[1], s, w, 0.3 * p)
run = low(run, curve((0, 400), (E['window'], 500), (E['ask'], 900), (E['dive1'], 1600), (E['dive3'], 5200), (E['read'], 900), (E['answer'], 2400), (E['again'], 800), (E['kept'], 700), (E['all'], 2200), (E['end'], 7500), (LEN, 2500)), 2.0)
run = high(run, 320)
run = (run + room(run, 1.8, 5000, 0.4, 7)) * curve((0, .001), (E['window'], .02), (E['press'], .4), (E['dive3'], 1), (E['read'], .25), (E['answer'] - .05, .25), (E['answer'], .8), (E['again'], .15), (E['kept'], .15), (E['lit'], .5), (E['end'], 1.1), (LEN, .5)) * (0.4 + 0.6 * duck)

# ---- hats and clap
def tick(secs, dec, c):
    n = int(secs * SR)
    return high(R.standard_normal(n), c) * env(n, 0.0008, dec)
hat = np.zeros((2, N)); clap = np.zeros(N)
on = lambda s, *spans: any(E[a] - .01 <= s < E[b] - .01 if b in E else E[a] - .01 <= s for a, b in spans)
for i, s in enumerate(six):
    if i % 4 == 2 and on(s, ('open', 'file'), ('near', 'dark'), ('name', 'read'), ('answer', 'again'), ('lit', '-')):
        h = tick(0.2, 0.045, 7000); put(hat, s, np.stack([h * .8, h]), 0.34)
    if on(s, ('open', 'file'), ('wall', 'dark'), ('press', 'read'), ('answer', 'again'), ('all', '-')):
        h = tick(0.05, 0.011, 9000); p = 0.3 + 0.4 * (i % 3) / 2; put(hat, s, np.stack([h * (1 - p), h * p]), [.1, .16, .08, .2][i % 4])
for i, b in enumerate(beats):
    if i % 2 == 1 and on(b, ('open', 'file'), ('wall', 'dark'), ('window', 'read'), ('answer', 'again'), ('lit', '-')):
        for d, g in ((0, .5), (.009, .6), (.021, 1)):
            put(clap, b + d, low(tick(0.18, 0.05 if g == 1 else 0.006, 900), 6500), g * 0.3)
clap = np.stack([clap, clap]) * 0.8 + room(clap, 0.9, 5000, 0.5, 9)

# ---- voices too far away to understand: a chord sung through moving vowels in a long hall
def vowel(x, forms):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(N, 1 / SR)
    return np.fft.irfft(X * sum(g * np.exp(-0.5 * ((f - c) / w) ** 2) for c, w, g in forms), N)
sung = np.zeros((2, N))
for a, b in (('open', 'dark'), ('dark', 'back'), ('back', 'dive1'), ('dive1', 'dive2'), ('dive2', 'dive3'), ('dive3', 'answer'), ('answer', 'again'), ('again', 'kept'), ('kept', None)):
    s0, s1 = E[a], E[b] if b else LEN
    n = int((s1 - s0 + 0.5) * SR); kk = np.arange(n) / SR
    fade = np.minimum(1, kk / 0.3) * np.minimum(1, np.maximum(0, (n / SR - kk) / 0.5))
    for j, note in enumerate(CH[root(s0)][:3]):
        for ch in (0, 1):
            vib = 0.004 * np.sin(2 * np.pi * (4.6 + .3 * j + .2 * ch) * kk + j)
            p = 2 * np.pi * np.cumsum(hz(note + 12) * (1 + vib + 0.003 * (ch - .5))) / SR
            put(sung[ch], s0, sum(np.sin(h * p) / h for h in range(1, 14)) * fade, 0.18)
aah = np.stack([vowel(c, ((760, 110, 1), (1180, 130, .6), (2700, 220, .25))) for c in sung])
ooh = np.stack([vowel(c, ((330, 70, 1), (820, 90, .5), (2400, 200, .1))) for c in sung])
mix = 0.5 + 0.5 * np.sin(2 * np.pi * t / 4 - 1.2)
sung = high(aah * mix + ooh * (1 - mix), 220)
sung = 0.3 * sung + room(sung, 3.6, 4200, 0.8, 11)
sung *= curve((0, .25), (E['near'], .35), (E['dark'], .3), (E['dark'] + .5, .7), (E['back'] - .1, 1), (E['mark'], .5), (E['window'], .3), (E['dive1'], .35), (E['letter'], .8), (E['answer'] - .1, 1.3), (E['answer'] + .5, .6), (E['again'], .5), (E['kept'], .9), (E['all'], .7), (E['end'], 1.2), (LEN, 1)) * (0.55 + 0.45 * duck)

# ---- air that rises into the four places where the picture turns: part of the bed, no blow at the end of it
air = np.zeros((2, N))
noise = R.standard_normal((2, N))
for ev, secs, g in (('back', 1.0, .1), ('dive1', .5, .07), ('dive2', .5, .07), ('dive3', .5, .08), ('answer', 1.0, .14), ('all', 1.5, .1), ('end', 1.4, .16)):
    a0, a1 = int((E[ev] - secs) * SR), int(E[ev] * SR)
    n = a1 - a0; u = np.arange(n) / n
    air[:, a0:a1] += g * u ** 2.2 * noise[:, a0:a1]
    m = int(.5 * SR); air[:, a1:a1 + m] += g * noise[:, a1:a1 + m] * np.exp(-np.arange(m) / SR / .12)
air = low(high(air, 900), 6500) * (0.5 + 0.5 * duck)

# ---- low bells on the words that matter, in the chord that is sounding
bell = np.zeros(N)
def ring(at, note, g):
    n = int(2.2 * SR); kk = np.arange(n) / SR; f = hz(note)
    w = np.sin(2 * np.pi * f * kk + 2.2 * np.exp(-kk / .12) * np.sin(2 * np.pi * f * 2 * kk)) * np.exp(-kk / .5)
    put(bell, at, w * np.minimum(1, kk / .002), g)
for ev, note, g in (('pick', 65, .2), ('say', 63, .2), ('del', 60, .24), ('reason', 65, .3), ('name', 72, .3), ('press', 68, .26), ('choose', 72, .2),
                    ('dive2', 67, .2), ('letter', 65, .28), ('read', 68, .3), ('answer', 65, .34), ('del2', 60, .28), ('kept', 65, .3), ('all', 68, .3), ('end', 65, .4), ('end', 72, .3), ('line', 77, .24)):
    ring(round(E[ev] / (BEAT / 4)) * BEAT / 4, note, g)   # on the grid, so that it is music and not an effect
bell = low(np.stack([bell, bell]) * .7 + room(bell, 2.6, 5000, .6, 13), 5200)

fall = np.zeros(N)
k = np.arange(int(1.9 * SR)) / SR
for ev, g in (('dark', .8), ('back', .75), ('mark', 1.15), ('answer', 1), ('lit', .85), ('end', 1.15)):
    f0 = hz(root(E[ev]) - 12)
    w = np.tanh(1.5 * np.sin(2 * np.pi * np.cumsum(f0 + 2.1 * f0 * np.exp(-k / .055)) / SR)) * np.exp(-k / .5) * np.minimum(1, k / .002)
    put(fall, round(E[ev] / BEAT) * BEAT, w, g)
skin = np.zeros(N)
for ev, g in (('dark', .5), ('back', .7), ('mark', 1.15), ('answer', 1), ('lit', .8), ('end', 1.15)):
    n = int(.25 * SR)
    put(skin, round(E[ev] / BEAT) * BEAT, low(high(R.standard_normal(n), 350), 3200) * env(n, .001, .045), g)
answer = high(room(skin + .25 * fall, 3.2, 3600, 1, 17), 160)

st = lambda x: x if x.ndim == 2 else np.stack([x, x])
DESK = {'kick': -10, 'fall': -11, 'bass': -17, 'rumble': -20, 'stab': -17, 'run': -19.5, 'sung': -20.5, 'hall': -19, 'bell': -21, 'clap': -22.5, 'hat': -25.5, 'air': -27}
raw = {'kick': kick, 'fall': fall, 'bass': bass, 'rumble': rumble, 'stab': stab, 'run': run, 'sung': sung, 'hall': answer, 'bell': bell, 'clap': clap, 'hat': hat, 'air': air}
def loud(x):
    m = x[:, :N // 4800 * 4800].reshape(2, -1, 4800)
    return np.percentile(np.sqrt((m ** 2).mean((0, 2))), 92) + 1e-9
parts = {n: st(x) * 10 ** (DESK[n] / 20) / loud(st(x)) for n, x in raw.items()}
mix = sum(parts.values())
# nothing below 28 Hz, the low end in the middle
mid, side = (mix[0] + mix[1]) / 2, high((mix[0] - mix[1]) / 2, 140)
mix = high(np.stack([mid + side, mid - side]), 28)
ride = curve((0, .8), (E['near'], .85), (E['dark'] - .02, .9), (E['dark'] + .3, .72), (E['back'] - .1, .75), (E['back'], .95), (E['window'], .85), (E['dive3'], .95), (E['read'], .85), (E['answer'] - .05, .85), (E['answer'], 1.08), (E['again'], .85), (E['kept'], .85), (E['lit'] - .05, .85), (E['lit'], .98), (E['all'], 1), (E['end'], 1.12), (LEN, 1.1))
mix *= ride
def soft(x, top=.8):  # straight up to three quarters of the top, then round
    a = np.abs(x); k = top * .75
    return np.sign(x) * np.where(a < k, a, k + (top - k) * np.tanh((a - k) / (top - k)))
mix *= .8 / np.percentile(np.abs(mix), 99.5)
mix = soft(mix)
mix *= np.minimum(1, t / .004) * np.clip((LEN - t) / .6, 0, 1) ** 1.3
mix *= 10 ** ((-14 - Meter(SR).integrated_loudness(mix.T)) / 20)
out = Path(sys.argv[2]); out.parent.mkdir(parents=True, exist_ok=True)
with wave.open(str(out), 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((mix.T * 32767).astype('<i2').tobytes())
db = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9)
print('part  ' + ' '.join(f'{int(s * 2):>5}' for s in range(14)) + '   (level for every bar of 2 s)')
for n, p in {**parts, 'all': mix}.items():
    print(f'{n:7}' + ' '.join(f'{db(p[:, i * 2 * SR:(i + 1) * 2 * SR]):5.0f}' for i in range(14)))
