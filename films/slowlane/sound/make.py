# /// script
# requires-python = ">=3.10"
# dependencies = ["numpy>=1.26", "scipy>=1.11", "soundfile>=0.12", "pedalboard>=0.9", "pyloudnorm>=0.1"]
# ///
"""The whole sound of the film: one slow techno piece in F minor at 120, from the first frame to the last.

The beat never stops for the picture. What the picture does opens or closes the one piece, slowly: a filter, a layer, a chord. Nothing in it strikes.
Kick, bass, stab and air are made here. The voice is held vowels of a public-domain disc, pitched down and smeared.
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
    # so slow (0.9 s to each side) that no change of the picture is heard as a blow
    a, b = zip(*points); v = np.interp(np.arange(-27, n / F + 28), a, b); h = np.hanning(57)[1:-1]
    return np.interp(np.arange(n) / F, np.arange(len(v) - 54), np.convolve(v, h / h.sum(), 'valid')).astype('f4')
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
BUS = {k: np.zeros((M, 2), 'f4') for k in ('kick', 'bass', 'stab', 'pad', 'voice', 'hats', 'air')}; SEND = np.zeros((M, 2), 'f4')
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

# the harmony: one bass note, F, held under chords that change with the story. The name and the end are the two places where it opens
CHORDS = [(0, 29, (56, 60, 63, 67)), (E['wide'], 29, (55, 60, 61, 65)), (E['mark'], 25, (56, 60, 63, 65)), (E['window'] + 15, 29, (56, 60, 63, 67)), (E['slow'] - 15, 29, (56, 58, 61, 65)),
          (E['fail'], 28, (55, 58, 61, 64)), (E['back'], 29, (56, 60, 63, 67)), (E['few'], 25, (56, 60, 63, 65)), (E['again'], 29, (56, 60, 63, 67)), (E['s5'], 27, (55, 58, 63, 67)), (E['s25'], 25, (56, 60, 65, 68)), (E['s100'], 27, (58, 63, 67, 70)), (E['end'], 32, (56, 60, 63, 67, 72))]
chord = lambda f: [c for c in CHORDS if c[0] <= f + 1][-1]
END = E['end']

# kick: a sine that falls onto F
t = np.arange(int(.6 * SR)) / SR; K = np.sin(2 * np.pi * np.cumsum(44 + 60 * np.exp(-t / .022) + 30 * np.exp(-t / .07)) / SR) * np.where(t < .13, 1, np.exp(-(t - .13) / .09)); K = filt(np.tanh(1.4 * K) / np.tanh(1.4), 'lowpass', 700); K[:200] *= np.linspace(0, 1, 200)
KICKS = list(range(0, END + 1, 15)); near = line([(0, .35), (E['road'], .6), (E['bug'], .3), (E['wide'], .6), (E['mark'] - 12, .25), (E['mark'], 1), (FRAMES, 1)])
dark = np.zeros((M, 2), 'f4')
for f in KICKS: put('kick', K, f, -6)
muffled = filt(BUS['kick'], 'lowpass', 150); BUS['kick'] = muffled * (1 - near)[:, None] * .85 + BUS['kick'] * near[:, None]
duck = np.ones(M, 'f4')
for f in KICKS:
    i = f * F; u = np.arange(int(.45 * SR)) / SR; g = 1 - np.exp(-np.maximum(u - .03, 0) / .1); duck[i:i + len(g)] = np.minimum(duck[i:i + len(g)], g)
h = np.hanning(600); duck = np.convolve(np.r_[duck[300:], np.ones(300, 'f4')], h / h.sum(), 'same').astype('f4'); ducked = lambda d: (1 - d * (1 - duck))[:, None]

# bass: sixteenths between the kicks. It opens as the story does
OPEN = line([(0, .3), (E['road'], .4), (E['bug'], .15), (E['wide'], .3), (E['lane'], .75), (E['mark'], .5), (E['window'], .45), (E['slow'], .55), (E['fail'] - 1, .55), (E['fail'] + 6, .9), (E['back'], .35), (E['few'], .25), (E['again'], .45), (END, 1), (FRAMES, .3)])
def note(m, seconds, bright):
    t = np.arange(int((seconds + .08) * SR)) / SR; y = sum(np.sin(2 * np.pi * hz(m) * k * t + k * .4) / k ** (2.1 - 1.1 * bright) * np.exp(-t * k * (6 - 4.5 * bright)) for k in range(1, 16)); return (np.tanh(y * np.minimum(1, t / .012) * np.where(t < seconds, 1, np.exp(-(t - seconds) / .02)))).astype('f4')
for s in range(int(END / 3.75)):
    f = s * 3.75
    if s % 4 == 0: continue
    put('bass', note(chord(f)[1] + (12 if s % 16 in (7, 14) and f > E['mark'] else 0), .095, float(OPEN[int(f * F)])), f, -11 - (0, 0, 4, 1.5)[s % 4])
put('bass', fade(note(32, 2.6, .35), 0, 1.8), END, -8)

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
    return (y * np.minimum(1, t / .05) * np.exp(-np.maximum(t - seconds, 0) / .09) / len(notes)).astype('f4')
for bar in range(END // 60):
    for s in ((3, 10) if bar % 2 == 0 else (6, 11)):
        f = bar * 60 + s * 3.75
        if f >= END: continue
        x = stab(chord(f)[2], .13, float(OPEN[int(f * F)]))
        for n in range(4): put('stab', x if n == 0 else filt(x, 'lowpass', 2400 * .7 ** n), f + 11.25 * n, -17 - 5.5 * n, (0, -.7, .7, -.4)[n], wet=-7)

# voice: her long vowels an octave and more down, no word left in them
VOICE = sf.read(HERE.parents[1] / 'moons' / 'sound' / 'voice.flac', dtype='f4')[0]; CUT = {'ab': (22.57, 4.1, 68), 'eb': (12.27, 5.5, 75)}
def sing(k, m, seconds):
    s, n, root = CUT[k]; x = VOICE[int((s + .2) * SR):int((s + n - .1) * SR)]; return time_stretch(x[None], SR, len(x) / SR / seconds, m - root, preserve_formants=False, transient_mode='smooth')[0]
for a, b, k, m, g in ((30, 120, 'ab', 56, -22), (E['wide'], E['lane'] + 11, 'eb', 61, -19), (E['mark'], E['window'], 'ab', 60, -16), (E['window'] + 20, E['slow'] - 10, 'ab', 56, -20), (E['slow'] - 15, E['fail'], 'eb', 61, -20), (E['back'], E['few'], 'ab', 56, -19), (E['few'], E['again'], 'eb', 63, -17), (E['again'], END, 'ab', 60, -18), (END, FRAMES + 20, 'eb', 63, -14), (END, FRAMES + 20, 'ab', 68, -18)):
    x = fade(filt(filt(sing(k, m, (b - a) / 30 + .5), 'highpass', 170), 'lowpass', 2600), .25, .6)
    for p, d in ((-.6, 0), (.6, .6)): put('voice', x, a - 2 + d, g, p, wet=1)

# hats: air, on the off beat first, then sixteenths. No pitch, so they never plup
HAT = [sample(f'hat-{i}', .035, 6500) for i in (1, 2)]; SHK = [sample(f'shaker-hi-{i}', .03, 5000) for i in (1, 2)]
for s in range(int(END / 3.75)):
    f = s * 3.75
    if f < E['road']: continue
    if s % 4 == 2: put('hats', HAT[s // 4 % 2], f, -29, .15, wet=-16)
    elif f >= E['window']: put('hats', SHK[s % 2], f, -36, (-.4, .4)[s % 2])
FRAME = [sample(f'frame-soft-{i}', .12, 120, 3000) for i in (1, 2)]; CAB = [sample(f'cabasa-{i}', .05, 2500) for i in (1, 2)]
for s in range(int(END / 3.75)):  # a hand on a skin and beads, recorded, from the first frame: the part of the beat that is a person
    f = s * 3.75
    if s % 16 in (3, 6, 11): put('hats', FRAME[s % 2], f, -33, (-.3, .3)[s % 2], wet=-9)
    if s % 4 == 2 and f < E['road']: put('hats', CAB[s // 4 % 2], f, -33, .2, wet=-10)

# air, so soft that nobody hears it, so that the piece is never dead
hiss = filt(filt(rng.standard_normal((M, 2)).astype('f4'), 'highpass', 500), 'lowpass', 5000); BUS['air'] += hiss * db(-58)

HALL = room(2.6, 5); wet = fftconvolve(SEND, HALL, axes=0)[:M].astype('f4')
tone = line([(0, .5), (E['road'], .6), (E['mark'], 1), (E['fail'], 1), (E['back'], .7), (E['few'], .6), (E['again'], .8), (END, 1), (FRAMES, 1)])[:, None]
for k in ('pad', 'stab'): BUS[k] = filt(BUS[k], 'lowpass', 700) * (1 - tone) + filt(BUS[k], 'lowpass', 6500) * tone
for k, d in (('bass', .9), ('pad', .7), ('voice', .35), ('stab', .3), ('air', .3)): BUS[k] = BUS[k] * ducked(d)
DESK = {'kick': -2.5, 'bass': 0, 'stab': 9, 'pad': -2.5, 'voice': 10, 'hats': 10, 'air': 5}
mix = sum(BUS[k] * db(g) for k, g in DESK.items()) + filt(wet, 'highpass', 220) * ducked(.5) * db(-1)
low = filt(mix, 'lowpass', 120); side = (low[:, :1] - low[:, 1:]) / 2; mix = mix + np.concatenate([-side, side], 1)
mix = Pedalboard([Compressor(-18, 1.8, 25, 160), HighShelfFilter(7000, 1.5)])(mix[:N].astype('f4'), SR); 
mix[:240] *= np.linspace(0, 1, 240)[:, None]; k = int(1.1 * SR); mix[-k:] *= (np.cos(np.linspace(0, np.pi / 2, k)) ** 1.3)[:, None]
ride = db(line([(0, -1.5), (E['bug'], -2), (E['mark'], -.5), (E['few'], -1), (END, 0), (FRAMES, 0)], N))[:, None]
mix = mix * ride; mix = mix / np.percentile(np.abs(mix), 99.9) * db(-4.5); mix = Pedalboard([Limiter(-2.5, 120)])(mix.astype('f4'), SR); mix = (mix * db(-14 - Meter(SR).integrated_loudness(mix))).astype('f4')
out = Path(sys.argv[2]); out.parent.mkdir(parents=True, exist_ok=True); sf.write(out, mix, SR, subtype='PCM_24')
if '--stems' in sys.argv:
    for k, g in DESK.items(): print(f'{k:6}', *(f'{20 * np.log10(np.sqrt((BUS[k][a * F:(a + 60) * F] ** 2).mean()) * db(g) + 1e-9):6.1f}' for a in range(0, FRAMES, 60)))
    print('mix   ', *(f'{20 * np.log10(np.sqrt((mix[a * F:(a + 60) * F] ** 2).mean()) + 1e-9):6.1f}' for a in range(0, FRAMES, 60)))
