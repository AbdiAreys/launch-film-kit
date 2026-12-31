# /// script
# requires-python = ">=3.10"
# dependencies = ["numpy>=1.26", "scipy>=1.11", "soundfile>=0.12", "pedalboard>=0.9", "pyloudnorm>=0.1"]
# ///
"""The music of the film: one soft techno piece at 112.5, from D minor to F major. There are no effects, and nothing in it strikes.

It is made of the same thing as the picture: two people with seven notes each, yours on the right and Jonah's on the left. While they quarrel both want the same sixteenths.
Once the zip has closed each plays where the other one leaves room, and out of two lines comes one. At the end they are the chord.
"""
import json, sys
import numpy as np, soundfile as sf
from pathlib import Path
from scipy.signal import butter, fftconvolve, sosfilt
from pedalboard import Compressor, HighShelfFilter, Limiter, PeakFilter, Pedalboard, time_stretch
from pyloudnorm import Meter

HERE = Path(__file__).parent; KIT = HERE.parents[2] / 'assets' / 'samples'
film = json.loads(Path(sys.argv[1]).read_text(encoding='utf8')); E, FRAMES = {k.split('.', 1)[-1]: f for k, f in film['events'].items()}, film['frames']
SR = 48000; F = SR // 30; N, TAIL = FRAMES * F, 3 * SR; M = N + TAIL; BEAT = 16; S = BEAT / 4; BAR = 64
rng = np.random.default_rng(11); db = lambda x: 10 ** (x / 20); hz = lambda m: 440 * 2 ** ((m - 69) / 12)
filt = lambda x, kind, f, o=2: sosfilt(butter(o, f, kind, fs=SR, output='sos'), x, axis=0).astype('f4')


def line(points, n=M, wide=27):
    """A value over the film. It moves so slowly (0.9 s to each side) that no change of the picture is heard as a blow."""
    a, b = zip(*points); v = np.interp(np.arange(-wide, n / F + wide + 1), a, b); h = np.hanning(2 * wide + 3)[1:-1]
    return np.interp(np.arange(n) / F, np.arange(len(v) - 2 * wide), np.convolve(v, h / h.sum(), 'valid')).astype('f4')


def edge(n, rise, fall):
    e = np.ones(n); a, b = max(1, int(rise * SR)), max(1, int(fall * SR))
    e[:a] *= np.sin(np.linspace(0, np.pi / 2, a)) ** 2; e[-b:] *= np.cos(np.linspace(0, np.pi / 2, b)) ** 2
    return e


def room(seconds, seed):
    r = np.random.default_rng(seed); n = int(seconds * 1.2 * SR); t = np.arange(n) / SR; f = np.fft.rfftfreq(n, 1 / SR); out = np.zeros((n, 2))
    for lo, hi, k, g in ((180, 900, 1, 1), (900, 3000, .7, .7), (3000, 9000, .35, .25)):
        s = np.fft.irfft(np.fft.rfft(r.standard_normal((n, 2)), axis=0) * ((f >= lo) & (f < hi))[:, None], n, axis=0); out += g * s * np.exp(-6.9 * t / (seconds * k))[:, None]
    out *= (1 - np.exp(-t / .012))[:, None]
    return (out / np.sqrt((out ** 2).sum(0).mean())).astype('f4')


BUS = {k: np.zeros((M, 2), 'f4') for k in ('kick', 'bass', 'you', 'them', 'pad', 'voice', 'chop', 'paper', 'metal', 'cello', 'air')}; SEND = np.zeros((M, 2), 'f4')


def put(bus, x, frame, gain=0., pan=0., wet=None):
    if x.ndim == 1:
        p = (np.clip(pan, -1, 1) + 1) * np.pi / 4; x = np.stack([x * np.cos(p), x * np.sin(p)], 1) * 1.19
    x = x * db(gain); i = int(round(frame * F))
    if i < 0: x = x[-i:]; i = 0
    x = x[:M - i]; BUS[bus][i:i + len(x)] += x
    if wet is not None: SEND[i:i + len(x)] += x * db(wet)


# from this frame: the bass, and the notes over it. D minor while they quarrel, F the first time something is whole, F where the two lights are one, and F for good at the end
SONG = [(0, 38, (57, 60, 64, 65)), (E['file'], 34, (57, 60, 62, 65)), (E['zip'], 36, (55, 60, 62, 67)), (E['whole'], 29, (57, 60, 64, 67)),
        (E['dusk'], 31, (58, 62, 65, 69)), (E['renumber'], 34, (58, 62, 65, 72)), (E['yard'], 38, (57, 60, 65, 72)), (E['yard'] + BAR, 36, (55, 60, 64, 71)),
        (E['knit'], 34, (58, 62, 65, 74)), (E['knit'] + BAR, 36, (60, 64, 67, 74)), (E['one'], 38, (57, 62, 64, 69)), (E['one'] + BAR, 34, (57, 62, 65, 69)), (E['through'], 29, (57, 60, 65, 69)),
        (E['row1'], 31, (58, 62, 65, 69)), (E['row5'], 36, (60, 62, 67, 72)), (E['open'], 29, (57, 60, 67, 72)), (E['flock'], 29, (57, 60, 65, 76))]
now = lambda f: [c for c in SONG if c[0] <= f + 1][-1]
END, OFF, OPEN_AT = E['flock'], E['off'], E['open']
OPEN = line([(0, .62), (E['file'], .42), (E['zip'], .5), (E['whole'], .8), (E['dusk'], .6), (E['yard'], .72), (E['knit'], .74), (E['last'], .95), (E['one'] - 6, .7), (E['one'] + 12, .16), (E['through'] - 3, .22), (E['through'] + 4, .6),
             (E['row1'], .5), (OFF - 8, .92), (OPEN_AT, 1), (END, 1), (FRAMES, .7)])

# the kick: a sine that falls. There is no click in it and nothing over 700 Hz
t = np.arange(int(.6 * SR)) / SR
K = np.sin(2 * np.pi * np.cumsum(46 + 70 * np.exp(-t / .03) + 40 * np.exp(-t / .09)) / SR) * np.where(t < .075, 1, np.exp(-(t - .075) / .062)); K = filt(np.tanh(2.1 * K) / np.tanh(2.1), 'lowpass', 520) * edge(len(K), .004, .05)
KICKS = [f for f in range(0, END + 1, BEAT) if not OFF <= f < OPEN_AT]
near = line([(0, .9), (E['one'] - 10, 1), (E['one'] + 4, .06), (E['through'] - 3, .1), (E['through'], .6), (E['row1'], .7), (OFF - 6, 1), (FRAMES, 1)])
for f in KICKS: put('kick', K, f, -4.5 if f < E['push'] else -6)
BUS['kick'] = filt(BUS['kick'], 'lowpass', 120) * (1 - near)[:, None] * .7 * (.25 + .75 * line([(0, 1), (E['one'] - 6, 1), (E['one'] + 6, 0), (E['through'] - 6, .1), (E['through'] + 4, 1), (FRAMES, 1)]))[:, None] + BUS['kick'] * near[:, None]
duck = np.ones(M, 'f4')
for f in KICKS:
    i = f * F; u = np.arange(int(.45 * SR)) / SR; g = 1 - np.exp(-np.maximum(u - .03, 0) / .11); duck[i:i + len(g)] = np.minimum(duck[i:i + len(g)], g)
h = np.hanning(1100); duck = np.convolve(np.r_[duck[550:], np.ones(550, 'f4')], h / h.sum(), 'same').astype('f4')
still = line([(0, 1), (E['one'] - 6, 1), (E['one'] + 8, .15), (E['through'] - 4, .3), (E['through'] + 16, 1), (FRAMES, 1)]); ducked = lambda d: (1 - d * still * (1 - duck))[:, None]


def tone(m, seconds, bright, rise, fall, seed=0., odd=1.):
    n = int((seconds + fall) * SR); t = np.arange(n) / SR
    y = sum((odd if k % 2 == 0 else 1) * np.sin(2 * np.pi * hz(m) * (1 + .0007 * k * seed) * k * t + .7 * k + seed) / k ** (2.15 - .95 * bright) * np.exp(-t * k * (3.2 - 2.6 * bright)) for k in range(1, 16) if hz(m) * k < 8000)
    return (y * edge(n, rise, fall)).astype('f4')


def saw(m, seconds, cut, sweep, q=2.2, rise=.005, fall=.05, decay=.2, det=.0):
    """A sawtooth through a filter that shuts as the note goes on: the sound of a sequencer, and not of an organ."""
    n = int((seconds + fall) * SR); t = np.arange(n) / SR; fc = cut * (1 + sweep * np.exp(-t / .055)); y = np.zeros(n)
    for k in range(1, 40):
        f = hz(m) * k
        if f > 9000: break
        r2 = (f / fc) ** 2; y += np.sin(2 * np.pi * f * (1 + det * .0011) * t + .31 * k * k) / k / np.sqrt((1 - r2) ** 2 + r2 / q ** 2)
    return (y * np.exp(-t / decay) * edge(n, rise, fall)).astype('f4')


# the bass: three sixteenths between the kicks, and the last of them leans into the next beat
at = lambda f: float(OPEN[min(M - 1, max(0, int(f * F)))])
for s in range(int(END / S)):
    f = s * S
    if s % 4 == 0 or f < 24 or OFF - 2 <= f < OPEN_AT or E['one'] + 8 <= f < E['through']: continue
    root = now(f)[1]; root += 12 if s % 16 in (6, 15) and f >= E['yard'] else 0
    put('bass', np.tanh(1.5 * saw(root, .1, 150 + 420 * at(f), 1.6, 1.6, .016, .05, .3)), f, -11 - (0, 1.5, 2, 0)[s % 4] - 15 * (1 - min(1, max(0, (f - 24) / 88))) - (2 if f < E['whole'] else 0))
put('bass', tone(29, 1.5, .4, .02, .9), END, -8)
for a, b in ((E['one'], E['one'] + BAR), (E['one'] + BAR, E['through'])): put('bass', tone(now(a)[1], (b - a) / 30, .1, .5, .5), a, -19)

# two people, seven notes each. The figure is seven sixteenths long over a bar of sixteen, so it never lies the same way twice
SEVEN = (0, 2, 1, 3, 2, 0, 3); Q, Z = E['file'], E['whole']
def person(bus, pan, shift, up, a, b, gain, every=2, odd=1.):
    n = 0
    for s in range(int(a / S), int(b / S)):
        if (s - shift) % every: continue
        f = s * S; notes = now(f)[2]; m = notes[SEVEN[n % 7]] + up; n += 1
        g = gain + 1.6 * np.sin(n * .9 + shift)
        o = at(f) * (1.25 if n % 7 in (1, 4) else .8); x = saw(m, .11, 420 + 1500 * o, 1.2, 3.2 if odd == 1 else 2, .006, .09, .17, det=1 if odd == 1 else -1)
        for e in range(3 if f >= E['push'] else 1): put(bus, x if e == 0 else filt(x, 'lowpass', 2600 * .62 ** e), f + 3 * S * e, g - 9 * e, pan * (1, -.8, .5)[e], wet=-3 if Q <= f < Z else -11)

person('you', .62, 2, 0, 0, E['jonah'], -26, every=4)
# the quarrel: the same sixteenths, a second apart
person('you', .62, 2, 0, E['jonah'], E['push'], -25, every=4); person('them', -.62, 2, 12, E['jonah'], E['push'], -26, every=4, odd=.35)
person('you', .62, 0, 0, E['push'], Q, -21, every=1); person('them', -.62, 0, 2, E['push'], Q, -22, every=1, odd=.35)
person('you', .62, 0, 0, Q, Z, -27); person('them', -.62, 0, 12, Q, Z, -29, odd=.35)
# and each in the room that the other one leaves
person('you', .55, 0, 0, Z, E['one'], -20); person('them', -.55, 1, 12, Z, E['one'], -22, odd=.35)
person('you', .55, 0, 0, E['yours'], E['through'], -27, every=8); person('them', -.55, 4, 0, E['yours'], E['through'], -27, every=8, odd=.35)
person('you', .5, 0, 0, E['through'], OFF, -21); person('them', -.5, 1, 12, E['through'], OFF, -22.5, odd=.35)
person('you', .5, 0, 0, OPEN_AT, END, -18.5); person('them', -.5, 1, 12, OPEN_AT, END, -20, odd=.35)

# the chord, held, many slightly wrong sines: it is always there, so nothing is ever empty
ends = [c[0] for c in SONG[1:]] + [FRAMES + 45]
for (a, _, notes), b in zip(SONG, ends):
    n = int(((b - a) / 30 + .7) * SR); t = np.arange(n) / SR
    for k, m in enumerate(notes):
        for side in (-1, 1):
            y = sum(np.sin(2 * np.pi * hz(m) * (1 + side * .0014 * (k + 1)) * h * t + rng.uniform(0, 6)) / h ** 1.6 for h in range(1, 8)); put('pad', (y * edge(n, .06 if a == 0 else .35, .6)).astype('f4'), a - (0 if a == 0 else 5), -30, side * (.3 + .16 * k), wet=-22)

# and real cellos under it from the first time something is whole: one player to each note, on the open side of the room
BOW = {n: sf.read(KIT / f'cello-{k}.flac', always_2d=True, dtype='f4')[0].mean(1) for n, k in ((43, 'G2'), (48, 'C3'), (53, 'F3'), (57, 'A3'), (60, 'C4'), (64, 'E4'))}
def bowed(m, seconds):
    root = min(BOW, key=lambda n: abs(n - m)); x = BOW[root]; x = x[int(.12 * SR):int(.92 * len(x))]
    return time_stretch(x[None], SR, max(.25, len(x) / SR / seconds), m - root, preserve_formants=True, transient_mode='smooth')[0]
for (a, root, notes), b in zip(SONG, ends):
    if a < E['whole']: continue
    for k, m in enumerate((root + 12, notes[0], notes[1], notes[2] if a >= OPEN_AT else notes[0] + 12)):
        x = bowed(m, (b - a) / 30 + .8); x = (x / np.sqrt((x ** 2).mean()) * .1 * edge(len(x), .3, .7)).astype('f4')
        put('cello', x, a - 5, -9 if a >= OPEN_AT else -13, (-.5, .45, -.2, .6)[k], wet=-6)

# a woman's long vowels, sung in 1919, an octave and more down. No word is left in them
VOICE = sf.read(HERE.parents[1] / 'moons' / 'sound' / 'voice.flac', dtype='f4')[0]; CUT = {'ab': (22.57, 4.1, 68), 'eb': (12.27, 5.5, 75)}
def sing(k, m, seconds):
    s, n, root = CUT[k]; x = VOICE[int((s + .2) * SR):int((s + n - .1) * SR)]
    return time_stretch(x[None], SR, len(x) / SR / seconds, m - root, preserve_formants=False, transient_mode='smooth')[0]
for a, b, k, m, g in ((E['zip'], E['dusk'], 'ab', 60, -21), (E['dusk'], E['yard'], 'eb', 62, -20), (E['knit'], E['one'], 'ab', 62, -20), (E['one'], E['one'] + BAR, 'eb', 64, -17), (E['one'] + BAR, E['row1'], 'ab', 62, -18),
                      (E['row1'], OPEN_AT, 'eb', 67, -19), (OPEN_AT, END + 8, 'ab', 60, -15.5), (END, FRAMES + 20, 'eb', 65, -14.5), (END, FRAMES + 20, 'ab', 60, -18)):
    x = filt(filt(sing(k, m, (b - a) / 30 + .7), 'highpass', 170), 'lowpass', 2400); x = (x * edge(len(x), .35, .65)).astype('f4')
    for p, d in ((-.6, 0), (.6, .7)): put('voice', x, a - 4 + d, g - 5, p, wet=-2)
    # and the same breath cut into sixteenths, so that it is a part of the rhythm
    if a == E['one'] or a == E['one'] + BAR or b > END: continue
    y = filt(filt(sing(k, m + 12, (b - a) / 30 + .3), 'highpass', 420), 'lowpass', 4200); u = np.arange(len(y)) / F / S; step = np.floor(u).astype(int) % 16; on = np.isin(step, (2, 3, 6, 10, 11, 13)); gate = np.convolve(on.astype('f4'), np.hanning(900) / np.hanning(900).sum(), 'same')
    put('chop', (y * gate * edge(len(y), .1, .2)).astype('f4'), a, g - 1, .0, wet=-7); put('chop', filt((y * gate * edge(len(y), .1, .2)).astype('f4'), 'lowpass', 2200), a + 3 * S, g - 8, .7); put('chop', filt((y * gate * edge(len(y), .1, .2)).astype('f4'), 'lowpass', 2200), a + 6 * S, g - 12, -.7)


# paper, as a drummer would play it: cards on the off beat, a sheet brushed between them. It is part of the beat from the first frame, and never set on a picture
def sample(name, seconds, hp, lp):
    x = sf.read(KIT / f'{name}.flac', always_2d=True, dtype='f4')[0].mean(1); i = max(0, int(np.argmax(np.abs(x) > np.abs(x).max() * .25)) - 90); x = x[i:i + int(seconds * 3 * SR)]
    x = x * np.exp(-np.maximum(np.arange(len(x)) / SR - seconds, 0) / (seconds * .4 + .005)); x[:96] *= np.linspace(0, 1, 96)
    x = filt(filt(x, 'highpass', hp), 'lowpass', lp); return (x / np.abs(x).max()).astype('f4')
CARD = [sample(f'card-{i}', .05, 1800, 7500) for i in (1, 2, 3, 4)]; SHK = [sample(f'shaker-hi-{i}', .035, 7000, 15000) for i in (1, 2)]; HAT = [sample(f'hat-{i}', .05, 6500, 15000) for i in (1, 2)]
SKIN = [sample(f'cajon-low-{i}', .12, 70, 900) for i in (1, 2)]; RAIL = [sample('anvil', .06, 500, 2300), sample('brick-tick-1', .04, 500, 2400), sample('brick-tick-3', .04, 500, 2400)]
for s in range(int(END / S)):
    f = s * S; k = s % 16; quiet = E['one'] <= f < E['through']; bare = -5.5 if E['file'] <= f < E['whole'] else -14 * (1 - min(1, max(0, (f - 24) / 88))) - 2.5 if f < E['file'] else 0; full = E['whole'] <= f < E['one'] or f >= OPEN_AT
    if OFF <= f < OPEN_AT: continue
    if f < 24: continue
    if k % 4 == 2: put('paper', CARD[(s // 4) % 4], f, -34 if quiet else -28 + bare, (-.18, .18)[s // 4 % 2], wet=-14)
    if quiet: continue
    # the hat opens between the kicks, and the shaker runs through all sixteenths
    if k % 4 == 2 and f >= E['push']: put('paper', HAT[s // 4 % 2], f, -27 if full else -30 + bare, .12, wet=-18)
    put('paper', SHK[s % 2], f, -31 + .6 * bare + (0, -3, 2, -2)[k % 4] + (2 if full else 0), (-.45, .45)[s % 2])
    # a machine that runs: short dull metal, three and three and two
    if k in (3, 6, 9, 12, 14) and f >= E['push']: put('metal', RAIL[(k // 3) % 3], f, -29 + .7 * bare + (2 if E['yard'] <= f < E['one'] else 0), (.5, -.5, .3, -.3, 0)[(3, 6, 9, 12, 14).index(k)], wet=-6)
    if k in (7, 10, 15): put('metal', SKIN[s % 2], f, -25, (-.3, .3)[k % 2])
rises = line([(0, .06), (E['jonah'], .1), (E['push'] + 24, 1), (FRAMES, 1)], wide=18)[:, None]
for k in ('pad', 'air'): BUS[k] *= rises
BUS['air'] += filt(filt(rng.standard_normal((M, 2)).astype('f4'), 'highpass', 500), 'lowpass', 5000) * db(-58)

wet = fftconvolve(SEND, room(2.8, 5), axes=0)[:M].astype('f4'); o = OPEN[:, None]
for k in ('pad', 'you', 'them'): BUS[k] = filt(BUS[k], 'lowpass', 750) * (1 - o) + filt(BUS[k], 'lowpass', 5200) * o
for k, d in (('bass', .9), ('pad', .8), ('voice', .4), ('chop', .45), ('you', .4), ('them', .4), ('metal', .2), ('cello', .6), ('air', .3)): BUS[k] = BUS[k] * ducked(d)
DESK = {'kick': -.8, 'bass': -.5, 'you': 4, 'them': 4, 'pad': -17, 'cello': 2.5, 'voice': 13, 'chop': 16, 'paper': 12.5, 'metal': 8, 'air': 5}
mix = sum(BUS[k] * db(g) for k, g in DESK.items()) + filt(wet, 'highpass', 220) * ducked(.5) * db(-1.5)
# the picture goes dark for one beat before the bird, and the music holds its breath with it: only the room is left
breath = line([(0, 1), (OFF - 1, 1), (OFF + 8, .27), (OPEN_AT - 7, .27), (OPEN_AT + 1, 1), (FRAMES, 1)], wide=2)[:, None]; mix = mix * breath
low = filt(mix, 'lowpass', 120); side = (low[:, :1] - low[:, 1:]) / 2; mix = mix + np.concatenate([-side, side], 1)
mix = Pedalboard([Compressor(-18, 1.7, 25, 160), PeakFilter(3600, -3, .7), HighShelfFilter(8500, 5)])(mix[:N].astype('f4'), SR)
mix[:240] *= np.linspace(0, 1, 240)[:, None]; k = int(1.3 * SR); mix[-k:] *= (np.cos(np.linspace(0, np.pi / 2, k)) ** 1.2)[:, None]
ride = db(line([(0, -2.4), (E['file'], -4.2), (E['zip'], -3), (E['whole'], -1.6), (E['dusk'], -3), (E['yard'], -2), (E['last'], -.9), (E['one'] - 6, -1.2), (E['one'] + 10, -6.5), (E['through'] - 3, -5.8), (E['through'] + 3, -3.2), (E['row1'], -3.2), (OFF - 4, -1.4), (OPEN_AT, .9), (END, .9), (FRAMES, 0)], N))[:, None]
mix = mix * ride; mix = mix / np.percentile(np.abs(mix), 99.9) * db(-4.5)
mix = Pedalboard([Limiter(-3, 120)])(mix.astype('f4'), SR); mix = (mix * db(-14 - Meter(SR).integrated_loudness(mix))).astype('f4')
top, a = db(-3.2), np.abs(mix); mix = np.where(a < top * .7, mix, np.sign(mix) * top * (.7 + .3 * np.tanh((a / top - .7) / .3))).astype('f4')
out = Path(sys.argv[2]); out.parent.mkdir(parents=True, exist_ok=True); sf.write(out, mix, SR, subtype='PCM_24')
if '--stems' in sys.argv:
    for k, g in DESK.items(): print(f'{k:6}', *(f'{20 * np.log10(np.sqrt((BUS[k][a * F:(a + 64) * F] ** 2).mean()) * db(g) + 1e-9):6.1f}' for a in range(0, FRAMES, 64)))
    print('mix   ', *(f'{20 * np.log10(np.sqrt((mix[a * F:(a + 64) * F] ** 2).mean()) + 1e-9):6.1f}' for a in range(0, FRAMES, 64)))
