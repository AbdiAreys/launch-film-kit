# /// script
# requires-python = ">=3.10"
# dependencies = ["numpy>=1.26", "scipy>=1.11", "soundfile>=0.12", "pedalboard>=0.9"]
# ///
"""The whole sound of Moons: one piece, played by what is on the screen.  npm run sound -- moons

The drums are paper: cards put down, slid, riffled and flicked, on the frames where the pictures change. The choir and the
melody are one singer on a disc of about 1919 (voice.flac: her held vowels, no words). Kick and bass are made here from sines.
Nothing stops and nothing starts over: every change that is asked for in the film adds a layer to the same piece.
"""
import json, sys
import numpy as np, soundfile as sf
from pathlib import Path
from scipy.signal import butter, fftconvolve, resample_poly, sosfilt
from pedalboard import Chorus, Compressor, HighShelfFilter, Limiter, LowShelfFilter, PeakFilter, Pedalboard, time_stretch

HERE = Path(__file__).parent
KIT = HERE.parents[2] / 'assets' / 'samples'
film = json.loads(Path(sys.argv[1]).read_text(encoding='utf8'))
E, BEAT, FRAMES = film['events'], film['beat_frames'], film['frames']
BAR, SR = BEAT * 4, 48000
F = SR // film['fps']  # samples in a frame
N, TAIL = FRAMES * F, 4 * SR
rng = np.random.default_rng(19)
db = lambda x: 10 ** (x / 20)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
evs = lambda name: [v for k, v in E.items() if k.startswith(name + '.') and k[len(name) + 1:].isdigit()] or [E[name]]

# ---------------------------------------------------------------- tools
def filt(x, kind, f, order=2):
    return sosfilt(butter(order, f, kind, fs=SR, output='sos'), x, axis=0).astype('f4')

def load(name):
    x, sr = sf.read(KIT / f'{name}.flac', always_2d=True, dtype='f4')
    return x.mean(1)

def hit(name, length=0.2, pitch=0.0, hp=0, lp=0):
    """One recording from its attack on, made as short as a drum."""
    x = load(name); e = np.abs(x); i = max(0, int(np.argmax(e > e.max() * .25)) - 48)
    x = x[i:i + int(1.2 * SR)]
    if pitch: x = np.interp(np.arange(0, len(x), 2 ** (pitch / 12)), np.arange(len(x)), x).astype('f4')
    t = np.arange(len(x)) / SR; x = x * np.where(t < length, 1, np.exp(-(t - length) / (length * .5 + .01)))
    x[:24] *= np.linspace(0, 1, 24)
    if hp: x = filt(x, 'highpass', hp)
    if lp: x = filt(x, 'lowpass', lp)
    return x / (np.abs(x).max() + 1e-9)

VOICE, _ = sf.read(HERE / 'voice.flac', dtype='f4')
BRIDGE, _ = sf.read(HERE / 'cards.flac', dtype='f4')
CUT = {'ab-a': (0, 1.5), 'ab-b': (1.55, .95), 'ab-c': (2.55, .7), 'ab-d': (3.3, 1.4), 'bb-a': (4.75, .62), 'bb-b': (5.42, .62), 'c-a': (6.09, .56), 'c-b': (6.7, .76), 'c-c': (7.51, 1.0),
       'ab-top': (8.56, 1.06), 'eb': (9.67, 2.55), 'eb-long': (12.27, 5.5), 'f-long': (17.82, 4.7), 'ab-long': (22.57, 4.1), 'end': (26.72, 5.7)}
def sung(k, a=0.0, d=None):
    s, n = CUT[k]; d = d or n - a
    return VOICE[int((s + a) * SR):int((s + a + d) * SR)].copy()

def fade(x, a, b):
    x = x.copy(); a, b = int(a * SR), int(b * SR)
    if a: x[:a] = (x[:a].T * np.sin(np.linspace(0, np.pi / 2, a)) ).T
    if b: x[-b:] = (x[-b:].T * np.cos(np.linspace(0, np.pi / 2, b))).T
    return x

def to(x, seconds, semis=0.0):
    return time_stretch(x[None].astype('f4'), SR, len(x) / SR / seconds, semis, preserve_formants=True, transient_mode='smooth')[0]

def room(seconds, bright, pre, seed, build=.004):
    """A room that does not ring: noise that dies away, the treble sooner than the bass."""
    r = np.random.default_rng(seed); n = int(seconds * 1.25 * SR); t = np.arange(n) / SR; out = np.zeros((n, 2))
    f = np.fft.rfftfreq(n, 1 / SR)
    for lo, hi, k in ((60, 250, .9), (250, 1200, 1), (1200, 3500, .72), (3500, 7000, .45), (7000, 14000, .26)):
        g = bright if lo >= 3500 else 1
        s = np.fft.irfft(np.fft.rfft(r.standard_normal((n, 2)), axis=0) * ((f >= lo) & (f < hi))[:, None], n, axis=0)
        out += g * s * np.exp(-6.9 * t / (seconds * k))[:, None]
    out *= (1 - np.exp(-t / build))[:, None]; out /= np.sqrt((out ** 2).sum(0).mean())
    return np.vstack([np.zeros((int(pre * SR), 2)), out]).astype('f4')

BUS = {k: np.zeros((N + TAIL, 2), 'f4') for k in ('kick', 'bass', 'choir', 'cello', 'keys', 'voice', 'paper', 'hands', 'air')}
SEND = {k: np.zeros((N + TAIL, 2), 'f4') for k in ('small', 'plate', 'hall')}
def put(bus, x, frame, gain=0.0, pan=0.0, small=None, plate=None, hall=None):
    """frame may be a fraction. pan -1 to 1, or an array as long as x. The sends are in dB, on top of gain."""
    if x.ndim == 1:
        p = (np.clip(pan, -1, 1) + 1) * np.pi / 4; x = np.stack([x * np.cos(p), x * np.sin(p)], 1) * 1.414 ** .5
    x = x * db(gain); i = int(round(frame * F))
    if i < 0: x = x[-i:]; i = 0
    x = x[:N + TAIL - i]; BUS[bus][i:i + len(x)] += x
    for k, g in (('small', small), ('plate', plate), ('hall', hall)):
        if g is not None: SEND[k][i:i + len(x)] += x * db(g)

def line(points, n=N + TAIL):
    """Automation: [(frame, value), ...], a straight line between them."""
    a, b = zip(*points); return np.interp(np.arange(n) / F, a, b).astype('f4')

# ---------------------------------------------------------------- harmony: F minor, until the light breaks out: that is A flat, and the last chord is A flat again, by way of D flat and E flat
CHORDS = [  # frame, bass, cellos, choir, keys
    (0, 29, (41, 48), (56, 60, 63, 67), (56, 60, 63, 67)),
    (320, 37, (44, 53), (56, 60, 63, 65), (53, 56, 60, 63)),
    (448, 29, (41, 48), (56, 60, 63, 67), (56, 60, 63, 67)),
    (512, 37, (44, 53, 60), (56, 60, 63, 65), (53, 56, 60, 63)),
    (576, 32, (44, 51, 60), (56, 60, 63, 70), (56, 60, 63, 67)),
    (640, 34, (46, 53, 61), (56, 60, 61, 65), (53, 56, 60, 61)),
    (704, 29, (41, 53, 60), (56, 60, 63, 67), (56, 60, 63, 67)),
    (768, 37, (44, 53, 60), (56, 60, 63, 65), (53, 56, 60, 63)),
    (800, 39, (46, 53, 61), (56, 58, 61, 65), (53, 56, 58, 61)),
    (832, 32, (44, 51, 56, 60), (60, 63, 68, 72, 75), (56, 60, 63, 67)),
    (864, 37, (44, 53, 56, 60), (61, 65, 68, 72, 75), (56, 60, 61, 65)),
    (880, 39, (46, 51, 58, 61), (61, 63, 67, 70, 75), (55, 58, 61, 63)),
    (896, 32, (44, 51, 56, 63), (60, 63, 68, 72, 75), (56, 60, 63, 67)),
]
chord = lambda f: [c for c in CHORDS if c[0] <= f][-1]
DRAWN, DAWN, HOME = E['end.home'], E['end.dawn'], E['end.gem']  # everything is drawn in; the light breaks out; the last chord

# ---------------------------------------------------------------- kick: a sine that falls onto F, with the edge of a card on it
def kick(length=.30, tail=.16, seconds=.9):
    t = np.arange(int(seconds * SR)) / SR; f = 46 + 160 * np.exp(-t / .016) + 58 * np.exp(-t / .085)
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.where(t < length * .35, 1, np.exp(-(t - length * .35) / tail)); body = np.tanh(2.0 * body) / np.tanh(2.0)
    body[:20] *= np.linspace(0, 1, 20); edge = hit('card-2', .012, 0, 1500, 9000); body[:len(edge)] += edge * .16
    return body.astype('f4')
K = kick(); KICKS = [f for f in range(0, HOME, BEAT) if f != DRAWN]  # one beat is left out, just before the light: the only one in the film
for f in KICKS: put('kick', K, f, -7.5 if f < DAWN else -5.5, small=-26)
last = fade(kick(.8, .5, 2.6), 0, .8); put('kick', last, HOME, -6.5, small=-20, hall=-16)
put('kick', fade(kick(.5, .3, 1.4), 0, .5), DAWN, -10, hall=-14)
duck = np.ones(N + TAIL, 'f4')
for f in KICKS + [HOME]:
    i = f * F; t = np.arange(int(.5 * SR)) / SR; g = 1 - np.exp(-np.maximum(t - .02, 0) / .11); duck[i:i + len(g)] = np.minimum(duck[i:i + len(g)], g)
h = np.hanning(480); duck = np.convolve(np.r_[duck[240:], np.ones(240, 'f4')], h / h.sum(), 'same').astype('f4')  # it goes down in 10 ms, not in one sample: no click
ducked = lambda depth: (1 - depth * (1 - duck))[:, None]

# ---------------------------------------------------------------- bass: it rolls between the kicks, and opens a little at every change
OPEN = line([(0, .16), (184, .22), (192, .42), (320, .48), (384, .72), (448, .55), (576, .75), (640, .62), (704, .8), (768, .9), (816, 1), (832, 1), (895, 1), (896, .4)])
def note(m, seconds, bright):
    t = np.arange(int((seconds + .06) * SR)) / SR; y = np.zeros(len(t))
    for h in range(1, 15):
        y += np.sin(2 * np.pi * hz(m) * h * t + h * .3) / h ** (1.9 - 1.0 * bright) * np.exp(-t * h * (7 - 5 * bright)) * (1 if h > 1 else 1.5)
    e = np.minimum(1, t / .006) * np.where(t < seconds, 1, np.exp(-(t - seconds) / .018)); return np.tanh(y * e * .8).astype('f4')
for bar in range(HOME // BAR):
    for s in range(16):
        f = bar * BAR + s * BEAT // 4
        if s % 4 == 0 or (f < 192 and s % 4 != 2) or DRAWN + 8 <= f < DAWN: continue
        c = chord(f); up = 12 if (bar % 2 == 1 and s == 14 and f >= 384) else 0
        put('bass', note(c[1] + up + (12 if c[1] < 32 and s % 4 == 3 and f >= 384 else 0), .10 if f >= 192 else .2, float(OPEN[f * F])), f, (-13 if f < DAWN else -10.5) + (0, -4, 0, -2)[s % 4])
put('bass', note(32, 2.6, .3) * np.exp(-np.arange(int(2.66 * SR)) / SR / 1.1).astype('f4'), HOME, -12)

# ---------------------------------------------------------------- choir: her longest notes, laid on top of each other
SRC = [('ab-long', 68), ('eb-long', 75)]
def choir_note(m, seconds, k):
    name, n = SRC[k % 2]; s = sung(name, .15); return to(s, seconds, m - n)
ends = [c[0] for c in CHORDS[1:]] + [FRAMES + 60]
for (f0, _, low, high, _), f1 in zip(CHORDS, ends):
    for a in range(f0, f1, 2 * BAR if f1 - f0 > 2 * BAR else f1 - f0):
        b = min(a + (2 * BAR if f1 - f0 > 2 * BAR else f1 - f0), f1); sec = (b - a) / 30 + .9
        for k, m in enumerate(high):
            x = fade(choir_note(m, sec, k + (a // BAR)), .45, .85); spread = (-.75, .6, -.3, .8, .1)[k]
            put('choir', x, a - 6, -21 - (1.5 if m > 66 else 0), spread, plate=-6, hall=-3)
        for k, m in enumerate(low):  # the cellos are far away at first; the third change brings them close
            if a < 192: continue
            src = min((43, 48, 53, 57, 60, 64), key=lambda n: abs(n - m)); x = load({43: 'cello-G2', 48: 'cello-C3', 53: 'cello-F3', 57: 'cello-A3', 60: 'cello-C4', 64: 'cello-E4'}[src])
            x = np.interp(np.arange(0, len(x), 2 ** ((m - src) / 12)), np.arange(len(x)), x).astype('f4'); x = x[int(.08 * SR):]
            for q in range(a, b, 2 * BEAT):
                put('cello', fade(x[:int(1.95 * SR)], .5, .85), q - 5 + k, -24, (-.5, .45, .75, -.8)[k], hall=-8, plate=-12)

# ---------------------------------------------------------------- keys: one chord, twice in two bars, and its echo
def keys(ms, seconds, gain, f, wet=-8):
    for k, m in enumerate(ms):
        src = min((48, 52, 56, 60, 64, 68, 72, 76), key=lambda n: abs(n - m)); nm = {48: 'C3', 52: 'E3', 56: 'Gs3', 60: 'C4', 64: 'E4', 68: 'Gs4', 72: 'C5', 76: 'E5'}[src]; x = load('ep-soft-' + nm)
        x = np.interp(np.arange(0, len(x), 2 ** ((m - src) / 12)), np.arange(len(x)), x).astype('f4')[:int((seconds + .25) * SR)]; x = fade(x, 0, .22)
        for n in range(5):  # the echo, a dotted eighth apart, darker and wider every time
            y = x if n == 0 else filt(x, 'lowpass', 2600 * .72 ** n); put('keys', y, f + n * 12, gain - 5.5 * n, 0 if n == 0 else (-.8, .8)[n % 2], plate=wet)
for bar in range(3, HOME // BAR):
    for s in ((3, 10) if bar % 2 else (6, 11)):
        f = bar * BAR + s * 4; keys(chord(f)[4], .12, -23 - (3 if 464 <= f < 704 else 0), f)
keys((44, 56, 60, 63, 67, 72), 2.2, -19, HOME, -4)
for i, m in enumerate((68, 72, 67, 75, 68, 72, 67, 63, 65, 68)):  # the hand goes round the written song, and plays it
    keys((m + 0,), .3, -26, evs('song.bar')[0] + i * 8, -3)

for i, m in enumerate((80, 75, 72, 68, 75, 72, 68, 63, 77, 72, 68, 65, 79, 75, 70, 67)):  # and in the light it runs down from the top, four to a beat of the picture
    for q, g in ((0, 0), (2, -5)): keys((m,), .16, -25 + g, DAWN + i * 4 + q, -3)

# ---------------------------------------------------------------- her song: every note lands where something lands
T0 = E['song.dock']
SONG = [  # from, to (frames), which vowel, where in it it starts
    (T0, 480, 'ab-a', .1), (480, 496, 'bb-a', 0), (496, 512, 'c-a', 0), (512, 542, 'ab-b', 0),
    (E['song.heart'], 576, 'ab-top', .13), (E['pink.open'], 636, 'eb', 0),
    (E['twice.split.0'], 656, 'c-b', 0), (E['twice.split.1'], 672, 'c-c', .1), (E['twice.press'], 688, 'ab-c', 0), (E['twice.one'], 704, 'bb-b', 0),
    (E['end.shut'], 736, 'c-b', 0), (736, 768, 'ab-c', 0), (768, 800, 'bb-b', 0), (800, DAWN, 'ab-a', .1),
    (DAWN, 868, 'ab-top', .02),
]
lead = np.zeros(N + TAIL, 'f4')
for a, b, k, off in SONG:
    need = (b - a) / 30 + .07; x = sung(k, off); have = len(x) / SR
    x = x[:int(need * 1.18 * SR)] if have > need * 1.18 else x
    x = fade(to(x, need), .045, .09 if b % 16 == 0 else .3); i = int(a * F - .022 * SR); lead[i:i + len(x)] += x
x = sung('end'); cut = int(1.52 * SR)  # the last three notes of the song: F and G, and the long one on the last chord
up = to(x[int(.42 * SR):cut], (HOME - 864) / 30); hold = x[cut:cut + int(2.9 * SR)]; j = int(.05 * SR); i = 864 * F
lead[i:i + len(up)] += fade(up, .09, .05); i = HOME * F - j; lead[i:i + len(hold)] += fade(hold, .05, 1.2)
lead = filt(np.tanh(lead * 2.2) / 2.2, 'highpass', 210)
far = line([(0, 1), (T0, 1), (528, .75), (544, .12), (660, .0), (FRAMES, 0)])  # out of the horn first, then she is in the room
horn = filt(filt(lead, 'highpass', 520), 'lowpass', 2500) * 1.5; near = lead + .35 * filt(np.tanh(filt(lead, 'highpass', 1500) * 9), 'highpass', 3500) * .22
v = horn * far + near * (1 - far); w = line([(0, 0), (640, 0), (642, 1), (670, 1), (688, 0), (FRAMES, 0)])
second = np.roll(to(lead[620 * F:720 * F], 100 / 30, -.09), int(.017 * SR)); two = np.zeros_like(lead); two[620 * F:620 * F + len(second)] = second[:100 * F]
put('voice', np.stack([v * (1 - .15 * w), v * (1 - .85 * w)], 1), 0, -9.5, plate=-9, hall=-7)
put('voice', np.stack([two * 0, two * w], 1), 0, -9.5, plate=-9, hall=-7)
body = to(lead[570 * F:N + SR], len(lead[570 * F:N + SR]) / SR, -12); put('voice', filt(body, 'lowpass', 1800), 570, -19, plate=-10, hall=-8)
# where the light is, she is a choir of herself: an octave under the leap, and the third over the last note
for k, a, b, n, p in (('ab-long', DAWN, 866, 68, -.6), ('eb-long', DAWN, 866, 75, .6), ('ab-long', HOME, FRAMES + 30, 72, -.55), ('eb-long', HOME, FRAMES + 30, 75, .55)):
    x = to(sung(k, .1), (b - a) / 30 + .5, n - dict(SRC)[k]); put('voice', fade(filt(x, 'highpass', 300), .03, .6), a - .6, -17.5, p, plate=-6, hall=-3)
for n, p in ((1, -.7), (2, .7), (3, -.4)): put('voice', filt(filt(v, 'lowpass', 2200), 'highpass', 400), n * 12, -21.5 - 4.5 * n, p, hall=-4)

# ---------------------------------------------------------------- paper: the drum kit
CARD = [hit(f'card-{i}', .06, 0, 260) for i in (1, 2, 3, 4)]; LOW = hit('place-1', .09, -3, 70, 2400); SLAP = hit('place-2', .07, 2, 220)
FLICK = [hit(f'sheet-{i}', .028, 5, 3200) for i in (1, 2, 3, 4, 5)]; SLIDE = [hit(f'sheet-{i}', .12, 0, 500) for i in (3, 4, 5)]; RUB = [hit(f'rustle-{i}', .03, 7, 4200) for i in (1, 2)]
TICK = hit('mouse', .012, 0, 900); PRESS = hit('switch-1', .05, -4, 160)
def change(f, gain=0.0, k=0, pan=0.0):  # a picture is put down on the one before it
    put('paper', CARD[k % 4], f, gain - 10, pan, small=-7, plate=-19); put('paper', FLICK[k % 5], f, gain - 15, -pan, small=-9)
    if f % BEAT == 0: put('paper', LOW, f, gain - 15, 0, small=-12)
for k, f in enumerate(evs('night.print')): change(f, (-1, 0, .5, -1.5, 1, -1, 0, 1.5)[k], k, (0, -.3, .3, -.2, .15, -.4, .4, 0)[k])
for k, f in enumerate(evs('back.sky')): change(f, (2, -.5, .5, 1)[k], k + 1, (0, .35, -.35, 0)[k])
LOUD = 4.5  # how far the paper drums stand out of the music
for f in range(E['night.key.0'], E['night.click'], 4): put('paper', RUB[(f // 4) % 2], f, -27 - (0, 5, 2, 6)[(f // 4) % 4], -.3, small=-14)
def groove(a, b, back, hat, sixteenth):
    back, hat, sixteenth = back + LOUD, hat + LOUD, None if sixteenth is None else sixteenth + LOUD
    for f in range(a, b, 4):
        s = (f // 4) % 16
        if s in (4, 12): put('paper', SLAP, f, back, .06, small=-6, plate=-13); put('paper', CARD[s // 8], f, back - 3, -.1, small=-7, plate=-15)
        if s % 4 == 2: put('paper', FLICK[(f // 16) % 5], f, hat, .28, small=-12)
        if sixteenth is not None: put('paper', RUB[s % 2], f, sixteenth - (0, 5, 2, 6)[s % 4] + rng.uniform(-1, 1), -.35 + .1 * (s % 3), small=-14)
        if sixteenth is not None and s in (7, 13): put('paper', CARD[(s + f // 64) % 4], f, back - 9, (.5, -.5)[s % 2], small=-6)
groove(64, 192, -60, -22, None); groove(192, 320, -17, -20, None); groove(320, 384, -16.5, -19.5, -29); groove(384, 448, -14.5, -17.5, -23)
groove(448, 576, -17.5, -20.5, -27); groove(576, 704, -16, -18.5, -25); groove(704, 768, -14, -17, -22); groove(768, DRAWN, -13, -16, -20); groove(DAWN, HOME, -11.5, -14.5, -19)

# what the hand does
for f, g in ((E['night.click'], 0), (E['move.send'], 0), (E['song.roll'], -2), (E['pink.part'], -1), (E['twice.press'], 1)): put('hands', PRESS, f, g - 17, 0, small=-8)
put('hands', hit('sheet-2', .22, -2, 700), E['night.drag'], -23, line([(0, -.4), (8, .3)], len(hit('sheet-2', .22, -2, 700))), small=-10)
change(E['night.crop'], 2, 3)
for k, f in enumerate(evs('night.card')): put('paper', CARD[k % 4], f, -15 + k, (-.7, -.45, -.2, .2, .45, .7)[k], small=-6, plate=-16)
put('paper', SLIDE[1], E['night.strip'], -17, 0, small=-8, plate=-16)
for name in ('night.key', 'move.key', 'move.love', 'pink.key', 'twice.pick'):
    ks = evs(name)
    for k, f in enumerate(ks): put('hands', np.interp(np.arange(0, len(TICK), 2 ** (rng.uniform(-2, 2) / 12)), np.arange(len(TICK)), TICK).astype('f4'), f, -27 + (2.5 if f % 4 == 0 else -1) + rng.uniform(-1, 1), -.45 + .5 * k / len(ks), small=-9)

# the paper wheel: a card held in its teeth. It is counted from the wheel itself, so it runs when the wheel runs and stops dead with it
a, b = E['back.bloom'], E['line.stop']; turn = lambda x: x ** 1.9 * (1.9 - .9 * x); grid = np.linspace(0, 1, 4000); ang = turn(grid)
for n in range(1, 45):
    x = float(np.interp(n / 45, ang, grid)); put('paper', FLICK[n % 5] if n % 3 else CARD[n % 4], a + x * (b - a), -27 + 7 * x, .5 * np.sin(n * .7), small=-10)
put('paper', LOW, b, -9, 0, small=-6, plate=-12); put('paper', CARD[1], b, -10, 0, small=-6, plate=-12); put('hands', hit('wood-3', .05, -7, 120, 3000), b, -20, 0, small=-6)

# ---------------------------------------------------------------- air: things that fly past, and the breath before a change
def rush(frames, lo, hi, after=.12, power=2.6, seed=1):
    r = np.random.default_rng(seed); n = int(frames * F); m = n + int(after * 4 * SR); x = r.standard_normal((m, 2)); t = np.arange(m) / n; out = np.zeros((m, 2))
    for i, f in enumerate(np.geomspace(lo, hi, 9)):  # bands that light up one after the other: the noise climbs without a filter sweep
        c = i / 8; out += filt(filt(x, 'highpass', f * .8), 'lowpass', f * 1.35) * (np.exp(-((np.minimum(t, 1) - c) / .33) ** 2) * (1 - .5 * c))[:, None]
    e = np.where(t < 1, np.clip(t, 0, 1) ** power, np.exp(-(t - 1) * n / SR / after)); out = out * e[:, None]; return (out / np.abs(out).max()).astype('f4')
def before(f, ms, frames, gain):  # a chord heard backwards that ends where the next one starts
    s = sum(to(sung('eb-long', .4, 1.2), .5, m - 75) for m in ms); s = fade(s, .02, .3); y = fftconvolve(np.stack([s, s], 1), HALL, axes=0)[:int(frames * F)][::-1]
    y = y * (np.linspace(0, 1, len(y)) ** 1.5)[:, None]; y[-200:] *= np.linspace(1, 0, 200)[:, None]; put('air', (y / np.abs(y).max()).astype('f4'), f - frames, gain)
SMALL, PLATE, HALL = room(.42, .9, .002, 3, .002), room(1.9, .7, .018, 4, .006), room(4.6, .45, .03, 5, .02)
before(E['back.sky.0'], (56, 63, 68), 32, -17); before(E['song.heart'], (68, 75), 30, -21); before(E['pink.open'], (63, 70, 75), 16, -22); before(DAWN, (56, 63, 68, 75), 60, -13); before(HOME, (63, 68, 72, 75), 24, -18)
put('air', rush(16, 350, 5000, seed=2), E['move.send'], -20, plate=-14); put('air', rush(16, 220, 2600, seed=3), E['song.roll'], -25, plate=-14)
x = rush(16, 300, 3800, seed=4); put('air', x, E['song.turn'], -28, small=-12); x = rush(10, 400, 4200, .3, 1.2, seed=5); put('air', x, E['pink.part'] - 4, -23, plate=-10)
put('air', rush(60, 220, 6500, .05, 3.2, seed=6), DAWN - 60, -13, plate=-12)
for n in range(12): put('paper', RUB[n % 2] if n % 3 else SLIDE[n % 3], E['song.turn'] + 16 * (n / 12) ** .6, -25 + 6 * n / 12, .6 * np.sin(n * 1.3), small=-8, plate=-16)  # the sheet draws itself into a heart
put('paper', LOW, E['song.heart'], -9, 0, small=-6, plate=-10); put('paper', CARD[2], E['song.heart'], -13, 0, small=-6, plate=-12)

# the heart: the kick is its first beat, this is the second
dub = filt(hit('deep-1', .10, 0, 30, 170), 'lowpass', 150); dub /= np.abs(dub).max()
for f in range(E['song.throb'], E['twice.split.0'], BEAT): put('kick', dub, f + 6, -14, 0)

# the machine: a wheel comes to the moon on every beat and locks, each one larger and lower than the one before; then they are wound up. The teeth are counted from the wheels themselves, so they run as the picture runs
TOOTH = [hit(f'wood-{i}', .02, p, 900) for i, p in ((1, 5), (2, 7), (3, 4))]; LOCK = [hit('wood-3', .09, p, 90, 3200) for p in (-3, -6, -9)]
put('paper', LOW, E['end.shut'], -10, 0, small=-6, plate=-11); put('paper', SLAP, E['end.shut'], -13, 0, small=-6, plate=-12)
for k, f0 in enumerate(evs('end.ring')):
    for n in range(9): put('paper', (TOOTH[n % 3], FLICK[n % 5])[n % 2], (f0 + 10 * (n / 9) ** 1.6) if k == 0 else (f0 - 10 * (1 - n / 9) ** .6), -25 + 5 * n / 9, (.7, -.7, .8)[k] * (1 - 2 * n / 9), small=-8, plate=-16)
    put('hands', LOCK[k], f0, -13 + k, 0, small=-6, plate=-13); put('paper', LOW, f0, -8 + k, 0, small=-6, plate=-10); put('paper', CARD[k], f0, -11, (-.3, .3, 0)[k], small=-6, plate=-12)
W0 = E['end.wind']; run = np.linspace(0, 1, 4000); teeth = 46 * run ** 2.6 + 12 * run
for n in range(1, 58):
    x = float(np.interp(n, teeth, run)); put('paper', (TOOTH[n % 3], CARD[n % 4], FLICK[n % 5])[n % 3], W0 + x * (DAWN - W0), -25 + 12 * x - 9 * max(0, (x - .82) / .18), .85 * np.sin(n * .7), small=-8, plate=-18 + 6 * x)
back = fade(load('riffle')[int(.2 * SR):int(.2 * SR) + 16 * F][::-1], .3, .004); put('paper', back / np.abs(back).max(), DAWN - 20, -14, 0, small=-9)
# the light: the whole machine stops dead at once, and the air behind it takes two bars to settle
def burst(f0, gain, seconds, seed):
    r = np.random.default_rng(seed); m = int(seconds * 1.6 * SR); t = np.arange(m) / SR; x = r.standard_normal((m, 2)).astype('f4'); y = np.zeros((m, 2), 'f4')
    for lo, hi, k, g in ((300, 1200, .35, .7), (1200, 3800, .7, 1), (3800, 11000, 1, .8)): y += g * filt(filt(x, 'highpass', lo), 'lowpass', hi) * np.exp(-3.2 * t / (seconds * k))[:, None]
    y[:96] *= np.linspace(0, 1, 96)[:, None]; put('air', (y / np.abs(y).max()).astype('f4'), f0, gain, plate=-10, hall=-8)
burst(DAWN, -12, 2.4, 11); burst(HOME, -15, 2.2, 12)
for f0, g in ((DAWN, 0), (HOME, -2)): put('paper', LOW, f0, g - 6, 0, small=-5, plate=-9); put('paper', SLAP, f0, g - 9, 0, small=-5, plate=-8); put('paper', CARD[1], f0, g - 9, 0, small=-6, plate=-10)
put('hands', LOCK[2], DAWN, -9, 0, small=-5, plate=-10); put('hands', LOCK[1], HOME, -12, 0, small=-6, plate=-10)
for f0, g in ((E['end.name'], -1), (E['end.tag'], -3)): change(f0, g, 2)
for k in range(1, 4):  # in the light every ring goes on by one place on the beat, and on the last chord they take one long turn that runs out
    for n in range(5): put('paper', TOOTH[(n + k) % 3], DAWN + k * BEAT + 1.1 * n, -19 - 2.2 * n, (.6, -.6)[(n + k) % 2], small=-7, plate=-13)
for n in range(1, 30): put('paper', (TOOTH[n % 3], FLICK[n % 5])[n % 2], HOME + 58 * (1 - (1 - n / 30) ** (1 / 2.4)), -17 - 13 * n / 30, .7 * np.sin(n * .9), small=-7, plate=-12)

# the disc she is on: a little dust from the first frame to the last, and one tick each time it comes round
n = N; dust = filt(rng.standard_normal((n, 2)).astype('f4'), 'highpass', 1800); dust = filt(dust, 'lowpass', 7000) * db(-62)
for i in rng.integers(0, n - 400, 330):
    c = np.exp(-np.arange(300) / rng.uniform(4, 26)) * rng.choice((-1, 1)) * db(rng.uniform(-50, -33)); p = rng.uniform(.2, .8); dust[i:i + 300] += np.stack([c * p, c * (1 - p)], 1).astype('f4')
dust *= line([(0, 1), (T0 - 1, 1), (T0, 2.4), (540, 1.6), (FRAMES, 1.5)], n)[:, None]; put('air', dust, 0, 0)
needle = filt(hit('deep-2', .05, 5, 60, 900), 'lowpass', 700); put('hands', needle / np.abs(needle).max(), T0, -20, 0, small=-10)

# ---------------------------------------------------------------- the desk
wet = {k: fftconvolve(SEND[k], ir, axes=0)[:N + TAIL].astype('f4') for k, ir in (('small', SMALL), ('plate', PLATE), ('hall', HALL))}
move = {'choir': line([(0, .9), (184, 1.0), (192, 1.1), (448, .9), (464, .62), (576, .85), (608, 1.1), (704, 1.0), (768, 1.1), (828, 1.45), (832, 1.75), (HOME + 16, 1.75), (FRAMES, .8)]), 'cello': line([(0, 0), (192, .35), (384, .5), (464, .55), (576, .8), (608, 1.3), (704, 1.2), (828, 1.6), (832, 1.9), (HOME + 16, 1.9), (FRAMES, .9)])}
tone = line([(0, 0), (192, .35), (384, .6), (448, .45), (608, .8), (704, 1), (FRAMES, 1)])
c = BUS['choir']; BUS['choir'] = filt(c, 'lowpass', 1100) * (1 - tone)[:, None] + filt(c, 'lowpass', 4200) * tone[:, None]
for k, m in move.items(): BUS[k] = BUS[k] * m[:, None]
BUS['choir'] = Pedalboard([Chorus(rate_hz=.23, depth=.18, centre_delay_ms=11, feedback=0, mix=.35)])(filt(BUS['choir'], 'highpass', 170), SR); BUS['cello'] = filt(BUS['cello'], 'highpass', 95); BUS['keys'] = filt(BUS['keys'], 'highpass', 190)
BUS['voice'] = Pedalboard([Compressor(-22, 2.5, 12, 160)])(BUS['voice'], SR); BUS['paper'] = Pedalboard([Compressor(-16, 2, 12, 80)])(BUS['paper'], SR)
wet['hall'] = filt(wet['hall'], 'highpass', 220); wet['plate'] = filt(wet['plate'], 'highpass', 260)
for k, d in (('bass', .9), ('choir', .62), ('cello', .5), ('keys', .45), ('voice', .16), ('air', .1)): BUS[k] = BUS[k] * ducked(d)
wet['hall'] *= ducked(.5) * db(-3); wet['plate'] *= ducked(.35) * db(-3); wet['small'] *= db(-2)
DESK = {'kick': -5.5, 'bass': 1.5, 'choir': 13.5, 'cello': 3, 'keys': 3, 'voice': 5.5, 'paper': 6, 'hands': 5, 'air': 3}
for k, g in DESK.items(): BUS[k] = BUS[k] * db(g)
for k in wet: wet[k] = wet[k] * db(5.5)
parts = {**BUS, **{f'wet {k}': v for k, v in wet.items()}}
mix = sum(parts.values())
low = filt(mix, 'lowpass', 120); side = (low[:, 0] - low[:, 1]) / 2; mix[:, 0] -= side; mix[:, 1] += side  # the lowest notes in the middle
ride = db(line([(0, 0), (700, 0), (704, -.6), (DRAWN, -.6), (DAWN - 2, -2.2), (DAWN - .4, -2.2), (DAWN, 2), (HOME, 2), (FRAMES, 1)], N))[:, None]  # it steps back before the light, so that the light is a step forward
thin = line([(0, 0), (DRAWN, 0), (DAWN - 2, 1), (DAWN - .4, 1), (DAWN, 0), (FRAMES, 0)], N)[:, None]; mix = mix[:N] * (1 - thin) + filt(mix[:N], 'highpass', 330) * thin
mix = Pedalboard([Compressor(-17, 1.7, 30, 180), LowShelfFilter(62, -3.5), PeakFilter(280, -1.5, .8), PeakFilter(3200, 2.5, .6), HighShelfFilter(7500, 2.0)])(mix.astype('f4'), SR) * ride
mix = np.tanh(mix * 1.15) / 1.15
end = np.ones(N, 'f4'); k = int(.5 * SR); end[-k:] = np.cos(np.linspace(0, np.pi / 2, k)) ** 1.5; mix *= end[:, None]
mix = Pedalboard([Limiter(-2.2, 90)])((mix * db(0)).astype('f4'), SR)
out = Path(sys.argv[2]); out.parent.mkdir(parents=True, exist_ok=True); sf.write(out, mix, SR, subtype='PCM_24')
if '--stems' in sys.argv:
    d = out.parent / 'stems'; d.mkdir(exist_ok=True)
    for k, v in parts.items(): sf.write(d / f'{k.replace(" ", "-")}.wav', v[:N], SR, subtype='PCM_24')
