# /// script
# requires-python = ">=3.10"
# dependencies = ["numpy>=1.26", "scipy>=1.11", "soundfile>=0.12", "pedalboard>=0.9", "pyloudnorm>=0.1"]
# ///
"""The music of the film: one slow techno piece in G minor at 120, from the first frame to the last. The effects are in sfx-plan.json.

The beat never stops for the picture. It is close while four people fight, far away while nobody decides, and it opens into B flat major when there is a name.
"""
import json, sys
import numpy as np, soundfile as sf
from pathlib import Path
from scipy.signal import butter, fftconvolve, sosfilt
from pedalboard import Compressor, HighShelfFilter, Limiter, Pedalboard, time_stretch
from pyloudnorm import Meter

HERE = Path(__file__).parent; KIT = HERE.parents[2] / 'assets' / 'samples'
film = json.loads(Path(sys.argv[1]).read_text(encoding='utf8')); E, FRAMES = {k.split('.', 1)[-1]: f for k, f in film['events'].items()}, film['frames']
SR = 48000; F = SR // 30; N, TAIL = FRAMES * F, 3 * SR; M = N + TAIL
rng = np.random.default_rng(7); db = lambda x: 10 ** (x / 20); hz = lambda m: 440 * 2 ** ((m - 69) / 12)
filt = lambda x, kind, f, o=2: sosfilt(butter(o, f, kind, fs=SR, output='sos'), x, axis=0).astype('f4')
def line(points, n=M):
    a, b = zip(*points); return np.interp(np.arange(n) / F, a, b).astype('f4')
def fade(x, a, b):
    x = x.copy(); a, b = int(a * SR), int(b * SR)
    if a: x[:a] = (x[:a].T * np.sin(np.linspace(0, np.pi / 2, a))).T
    if b: x[-b:] = (x[-b:].T * np.cos(np.linspace(0, np.pi / 2, b))).T
    return x
def room(seconds, seed):
    r = np.random.default_rng(seed); n = int(seconds * 1.2 * SR); t = np.arange(n) / SR; f = np.fft.rfftfreq(n, 1 / SR); out = np.zeros((n, 2))
    for lo, hi, k, g in ((180, 900, 1, 1), (900, 3000, .75, .8), (3000, 9000, .4, .35)):
        s = np.fft.irfft(np.fft.rfft(r.standard_normal((n, 2)), axis=0) * ((f >= lo) & (f < hi))[:, None], n, axis=0); out += g * s * np.exp(-6.9 * t / (seconds * k))[:, None]
    out *= (1 - np.exp(-t / .006))[:, None]; return (out / np.sqrt((out ** 2).sum(0).mean())).astype('f4')
BUS = {k: np.zeros((M, 2), 'f4') for k in ('kick', 'bass', 'stab', 'pad', 'voice', 'hats', 'air', 'touch', 'hit')}; SEND = np.zeros((M, 2), 'f4')
def put(bus, x, frame, gain=0., pan=0., wet=None):
    if x.ndim == 1:
        p = (np.clip(pan, -1, 1) + 1) * np.pi / 4; x = np.stack([x * np.cos(p), x * np.sin(p)], 1) * 1.19
    x = x * db(gain); i = int(round(frame * F))
    if i < 0: x = x[-i:]; i = 0
    x = x[:M - i]; BUS[bus][i:i + len(x)] += x
    if wet is not None: SEND[i:i + len(x)] += x * db(wet)
def sample(name, seconds, hp=0, lp=0):
    x = sf.read(KIT / f'{name}.flac', always_2d=True, dtype='f4')[0].mean(1); i = max(0, int(np.argmax(np.abs(x) > np.abs(x).max() * .25)) - 60); x = x[i:i + int(seconds * 2.5 * SR)]
    x = x * np.exp(-np.maximum(np.arange(len(x)) / SR - seconds, 0) / (seconds * .4 + .005)); x[:40] *= np.linspace(0, 1, 40)
    if hp: x = filt(x, 'highpass', hp)
    if lp: x = filt(x, 'lowpass', lp)
    return (x / np.abs(x).max()).astype('f4')

# the harmony: G minor, and B flat from the moment somebody decides
CHORDS = [(0, 31, (58, 62, 65, 69)), (E['third'], 27, (58, 62, 65, 67)), (E['pool'], 31, (58, 62, 65, 69)), (E['rush'], 24, (58, 62, 63, 67)), (E['let'], 27, (58, 62, 65, 67)), (E['nobody'], 24, (58, 60, 63, 67)),
          (E['grab'], 26, (57, 60, 65, 67)), (E['flood'], 34, (58, 62, 65, 72)), (E['near'], 27, (58, 62, 67, 70)), (E['pick'], 29, (57, 60, 65, 72)), (E['go'], 34, (58, 62, 65, 72)), (E['close'], 27, (58, 62, 67, 70)), (E['line'], 29, (57, 60, 65, 72)), (E['last'], 34, (58, 62, 65, 74))]
chord = lambda f: [c for c in CHORDS if c[0] <= f + 1][-1]
END = E['last']

# kick: a sine that falls onto F
t = np.arange(int(.6 * SR)) / SR; K = np.sin(2 * np.pi * np.cumsum(44 + 170 * np.exp(-t / .014) + 46 * np.exp(-t / .07)) / SR) * np.where(t < .13, 1, np.exp(-(t - .13) / .09)); K = (np.tanh(1.9 * K) / np.tanh(1.9)).astype('f4'); K[:30] *= np.linspace(0, 1, 30)
KICKS = list(range(0, END + 1, 15)); near = line([(0, .8), (E['let'] - 4, 1), (E['let'] + 6, .12), (E['grab'], .2), (E['flood'] - 3, .5), (E['flood'], 1), (FRAMES, 1)])
dark = np.zeros((M, 2), 'f4')
for f in KICKS: put('kick', K, f, -6)
muffled = filt(BUS['kick'], 'lowpass', 150); BUS['kick'] = muffled * (1 - near)[:, None] * .85 + BUS['kick'] * near[:, None]
duck = np.ones(M, 'f4')
for f in KICKS:
    i = f * F; u = np.arange(int(.45 * SR)) / SR; g = 1 - np.exp(-np.maximum(u - .03, 0) / .1); duck[i:i + len(g)] = np.minimum(duck[i:i + len(g)], g)
h = np.hanning(600); duck = np.convolve(np.r_[duck[300:], np.ones(300, 'f4')], h / h.sum(), 'same').astype('f4'); ducked = lambda d: (1 - d * (1 - duck))[:, None]

# bass: sixteenths between the kicks. It opens as the story does
OPEN = line([(0, .4), (E['town'], .5), (E['rush'], .5), (E['let'] - 2, 1), (E['let'] + 8, .18), (E['nobody'], .15), (E['grab'], .3), (E['flood'], .75), (E['pick'], .6), (E['go'], .85), (E['close'], .6), (END, 1), (FRAMES, .3)])
def note(m, seconds, bright):
    t = np.arange(int((seconds + .08) * SR)) / SR; y = sum(np.sin(2 * np.pi * hz(m) * k * t + k * .4) / k ** (2.1 - 1.1 * bright) * np.exp(-t * k * (6 - 4.5 * bright)) for k in range(1, 16)); return (np.tanh(y * np.minimum(1, t / .005) * np.where(t < seconds, 1, np.exp(-(t - seconds) / .02)))).astype('f4')
for s in range(int(END / 3.75)):
    f = s * 3.75
    if s % 4 == 0: continue
    put('bass', note(chord(f)[1] + (12 if s % 16 in (7, 14) and f > E['flood'] else 0), .095, float(OPEN[int(f * F)])), f, -11 - (0, 0, 4, 1.5)[s % 4])
put('bass', fade(note(34, 1.4, .35), 0, .9), END, -8)

# pad: the chord, many slightly wrong sines, always there, so nothing ever goes silent
ends = [c[0] for c in CHORDS[1:]] + [FRAMES + 45]
for (a, _, notes), b in zip(CHORDS, ends):
    n = int(((b - a) / 30 + .5) * SR); t = np.arange(n) / SR
    for k, m in enumerate(notes):
        for side in (-1, 1):
            y = sum(np.sin(2 * np.pi * hz(m) * (1 + side * .0013 * (k + 1)) * h * t + rng.uniform(0, 6)) / h ** 1.7 for h in range(1, 7)); put('pad', fade(y.astype('f4'), .22, .4), a - 4, -30, side * (.35 + .15 * k), wet=-4)
# stab: the same chord, short, off the beat, with an echo that gets darker
def stab(notes, seconds, bright):
    t = np.arange(int(seconds * 2.6 * SR)) / SR; y = np.zeros(len(t))
    for m in notes:
        for h in range(1, 13): y += np.sin(2 * np.pi * hz(m) * h * t * (1 + .0006 * h) + h) / h ** (1.9 - .8 * bright) * np.exp(-t * (3 + h * (5 - 3.6 * bright)))
    return (y * np.minimum(1, t / .004) * np.exp(-np.maximum(t - seconds, 0) / .05) / len(notes)).astype('f4')
for bar in range(END // 60):
    for s in ((3, 10) if bar % 2 == 0 else (6, 11)):
        f = bar * 60 + s * 3.75
        if f >= END: continue
        x = stab(chord(f)[2], .13, float(OPEN[int(f * F)]))
        for n in range(4): put('stab', x if n == 0 else filt(x, 'lowpass', 2400 * .7 ** n), f + 11.25 * n, -17 - 5.5 * n, (0, -.7, .7, -.4)[n], wet=-7)
# one note for each time somebody drags a picture in: the same four, a little higher every time, so the fight is a tune
for i, (k, m) in enumerate((('sea', 70), ('town', 62), ('third', 72), ('fourth', 69), ('pool', 62), ('snow', 74), ('again', 77))): put('stab', stab((m,), .22, .55), E[k], -15, (-.5, .5)[i % 2], wet=-4)
for f, g in ((E['let'], -14), (E['flood'], -10), (E['go'], -12), (END, -9)): put('stab', stab(chord(f)[2], .7, .85 if f > E['let'] else .4), f, g, 0, wet=-2)

# voice: her long vowels an octave and more down, no word left in them
VOICE = sf.read(HERE.parents[1] / 'moons' / 'sound' / 'voice.flac', dtype='f4')[0]; CUT = {'ab': (22.57, 4.1, 68), 'eb': (12.27, 5.5, 75)}
def sing(k, m, seconds):
    s, n, root = CUT[k]; x = VOICE[int((s + .2) * SR):int((s + n - .1) * SR)]; return time_stretch(x[None], SR, len(x) / SR / seconds, m - root, preserve_formants=False, transient_mode='smooth')[0]
for a, b, k, m, g in ((E['third'], E['rush'], 'ab', 58, -21), (E['let'], E['grab'], 'eb', 62, -18), (E['flood'], E['pick'], 'ab', 62, -17), (E['go'], E['close'] + 10, 'eb', 65, -16), (END, FRAMES + 20, 'eb', 65, -15), (END, FRAMES + 20, 'ab', 70, -19)):
    x = fade(filt(filt(sing(k, m, (b - a) / 30 + .5), 'highpass', 170), 'lowpass', 2600), .25, .6)
    for p, d in ((-.6, 0), (.6, .6)): put('voice', x, a - 2 + d, g, p, wet=1)

# hats: air, on the off beat first, then sixteenths. No pitch, so they never plup
HAT = [sample(f'hat-{i}', .035, 6500) for i in (1, 2)]; SHK = [sample(f'shaker-hi-{i}', .03, 5000) for i in (1, 2)]
for s in range(int(END / 3.75)):
    f = s * 3.75
    if E['let'] <= f < E['flood']: continue
    if s % 4 == 2: put('hats', HAT[s // 4 % 2], f, -22 if f < E['flood'] else -20, .15, wet=-16)
    elif f >= E['flood'] or E['pool'] <= f: put('hats', SHK[s % 2], f, -30 + (4 if s % 4 == 3 else 0), (-.4, .4)[s % 2])
FRAME = [sample(f'frame-soft-{i}', .12, 120, 3000) for i in (1, 2)]; CAB = [sample(f'cabasa-{i}', .05, 2500) for i in (1, 2)]
for s in range(int(END / 3.75)):  # a hand on a skin and beads, recorded, from the first frame: the part of the beat that is a person
    f = s * 3.75
    if s % 16 in (3, 6, 11): put('hats', FRAME[s % 2], f, -24, (-.3, .3)[s % 2], wet=-9)
    if s % 4 == 2 and E['let'] <= f < E['flood']: put('hats', CAB[s // 4 % 2], f, -27, .2, wet=-10)
CLAP = sum(np.pad(sample(f'clap-{i}', .07, 700), (0, 9000))[:9000] for i in (1, 2, 3)) / 3
for f in [*range(15, E['let'], 30), *range(E['flood'] + 15, END, 30)]: put('hats', CLAP, f, -21, 0, wet=-6)

# what the picture does to the air: one breath of noise that follows the crowd, up to the end
def swell(a, b, top, gain, tail=.35):
    n = int(((b - a) / 30 + tail) * SR); x = rng.standard_normal((n, 2)).astype('f4'); k = int((b - a) / 30 * SR); u = np.r_[np.linspace(0, 1, k) ** 2.2, np.exp(-np.arange(n - k) / SR / (tail * .3))]; lo = filt(filt(x, 'highpass', 250), 'lowpass', 1200); hi = filt(filt(x, 'highpass', 1500), 'lowpass', top); w = np.r_[np.linspace(0, 1, k), np.ones(n - k)]
    put('air', ((lo * (1 - w)[:, None] + hi * w[:, None]) * u[:, None]).astype('f4'), a, gain, wet=-8)
swell(E['line'], END, 8000, -28, .8)
hiss = filt(filt(rng.standard_normal((M, 2)).astype('f4'), 'highpass', 500), 'lowpass', 5000); BUS['air'] += hiss * db(-58)

# the large changes of the picture: the bottom drops onto the bass note and the hall answers. They are played by the piece, on its beat
t = np.arange(int(1.8 * SR)) / SR; DROP = np.sin(2 * np.pi * np.cumsum(46.25 + 95 * np.exp(-t / .05)) / SR) * np.exp(-t / .42) * np.minimum(1, t / .002)
SKIN = filt(np.random.default_rng(11).standard_normal(len(t)), 'bandpass', (500, 3800)) * np.exp(-t / .05); HIT = (np.tanh(1.6 * DROP) + .5 * SKIN / np.abs(SKIN).max()).astype('f4')
for f, g in ((E['flood'], -4), (END, -3)): put('hit', HIT, f, g, wet=-9)

HALL = room(2.6, 5); wet = fftconvolve(SEND, HALL, axes=0)[:M].astype('f4')
tone = line([(0, .85), (E['let'] - 1, 1), (E['let'] + 8, .55), (E['grab'], .5), (E['flood'], 1), (FRAMES, 1)])[:, None]
for k in ('pad', 'stab'): BUS[k] = filt(BUS[k], 'lowpass', 700) * (1 - tone) + filt(BUS[k], 'lowpass', 6500) * tone
for k, d in (('bass', .9), ('pad', .7), ('voice', .35), ('stab', .3), ('air', .3)): BUS[k] = BUS[k] * ducked(d)
DESK = {'kick': -2.5, 'bass': 0, 'stab': 9, 'pad': -2.5, 'voice': 10, 'hats': 10, 'air': 5, 'touch': 1, 'hit': 1}
mix = sum(BUS[k] * db(g) for k, g in DESK.items()) + filt(wet, 'highpass', 220) * ducked(.5) * db(-1)
thin = line([(0, 0), (E['flood'] - 14, 0), (E['flood'] - 3, .7), (E['flood'] - .5, .7), (E['flood'], 0), (END - 14, 0), (END - 3, .5), (END - .5, .5), (END, 0), (FRAMES, 0)])[:, None]
mix = mix * (1 - thin) + filt(mix, 'highpass', 260) * thin
low = filt(mix, 'lowpass', 120); side = (low[:, :1] - low[:, 1:]) / 2; mix = mix + np.concatenate([-side, side], 1)
mix = Pedalboard([Compressor(-18, 1.8, 25, 160), HighShelfFilter(7000, 1.5)])(mix[:N].astype('f4'), SR); 
mix[:240] *= np.linspace(0, 1, 240)[:, None]; k = int(1.1 * SR); mix[-k:] *= (np.cos(np.linspace(0, np.pi / 2, k)) ** 1.3)[:, None]
ride = db(line([(0, -.5), (E['let'] - 1, 0), (E['let'] + 10, -4), (E['grab'], -3.5), (E['flood'] - 1, -2.5), (E['flood'], 0), (END - 1, 0), (END, 1), (FRAMES, 1)], N))[:, None]
mix = mix * ride; mix = mix / np.percentile(np.abs(mix), 99.9) * db(-4.5); mix = Pedalboard([Limiter(-2.5, 120)])(mix.astype('f4'), SR); mix = (mix * db(-14 - Meter(SR).integrated_loudness(mix))).astype('f4')
out = Path(sys.argv[2]); out.parent.mkdir(parents=True, exist_ok=True); sf.write(out, mix, SR, subtype='PCM_24')
if '--stems' in sys.argv:
    for k, g in DESK.items(): print(f'{k:6}', *(f'{20 * np.log10(np.sqrt((BUS[k][a * F:(a + 60) * F] ** 2).mean()) * db(g) + 1e-9):6.1f}' for a in range(0, FRAMES, 60)))
    print('mix   ', *(f'{20 * np.log10(np.sqrt((mix[a * F:(a + 60) * F] ** 2).mean()) + 1e-9):6.1f}' for a in range(0, FRAMES, 60)))
