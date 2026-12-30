# /// script
# requires-python = ">=3.10"
# dependencies = ["numpy>=1.26", "scipy>=1.11", "soundfile>=0.12", "pyloudnorm>=0.1"]
# ///
"""The music of the film: sixteen seconds of dark techno on one low F at 120. A machine: kick, a driven bass in sixteenths, struck metal, a drone.

One singer, held vowels of a disc of about 1919, played slower until no word is left. While one arm lies there alone the machine has almost gone and hers is the one
voice. When the star comes apart the same recording is there five times, and when the five do, five times more. Every change takes a bar, nothing strikes, and there are no effects.
Metal, hats and shaker are the recordings in assets/samples (CC0). Kick, drone and bass are made here and in tools/sound/soft.py."""
import sys
from fractions import Fraction
from pathlib import Path
import numpy as np
import soundfile as sf
from scipy.signal import resample_poly
KIT = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(KIT / 'tools' / 'sound'))
from soft import FPS, SR, Piece, db, filt, hz, soft

p = Piece(sys.argv[1], seed=23); E = p.E
p.bus |= {k: np.zeros((p.M, 2)) for k in ('drone', 'metal', 'voice')}

# F stays under everything. What moves over it is a half step up, and home again: no sevenths, no ninths, nothing that comforts
F, Gb, Db, C = (29, (53, 60, 65)), (29, (54, 61, 66)), (29, (53, 61, 65)), (29, (55, 60, 64))
p.chords([(0, *F), (E['pale2'], *Db), (E['back2'] + 15, *Gb), (E['keep'] + 27, *F), (E['screen'] + 30, *Db), (E['cut'] + 30, *Gb), (E['claim'], *C), (E['many'] - 1, 29, (53, 60, 65, 68))])
p.open([(0, .55), (E['back1'], .65), (E['snap4'], .5), (E['keep'], .15), (E['comet'], .2), (E['screen'] + 15, .7), (E['press'], .55), (E['cut'], .5), (E['back'], .7), (E['claim'], .55), (E['many'], 1), (p.FRAMES, .85)])
machine = p.line([(0, .9), (E['snap4'], .9), (E['keep'], .16), (E['comet'], .16), (E['screen'] + 15, 1), (E['back'] + 15, 1), (E['claim'], .8), (E['fail'] + 6, .8), (E['many'], 1.15), (p.FRAMES, 1.1)])[:, None]

p.kick(gain=-4.5, root=43.65)
p.pad(gain=-37)
p.chord((3, 10), gain=-22, seconds=.1)

# bass: sixteenths between the kicks, driven until it growls, an octave up now and then
for s in range(int(p.FRAMES / p.step) - 6):
    f = s * p.step
    if s % 4 == 0: continue
    x = p.tone(p.now(f)[1] + (12 if s % 32 in (7, 14, 27) else 0), .085, min(1, p.at(f) + .2), .008, .035)
    p.put('bass', filt(np.tanh(3.2 * x / np.abs(x).max()), 'lowpass', 500 + 1900 * p.at(f)), f, -14 + (2.5 if s % 4 == 2 else 0))

# drone: F and C, sawtooth, overdriven, dark. It is what is left when the machine goes
t = np.arange(p.M) / SR
for side in (-1, 1):
    y = sum(np.sin(2 * np.pi * hz(m) * (1 + side * .0011) * h * t + p.rng.uniform(0, 6)) / h for m in (41, 48, 53.04) for h in range(1, 12))
    y = np.tanh(1.6 * y / np.abs(y).max() * (1 + .35 * np.sin(2 * np.pi * t / 4 + side)))
    y = filt(y, 'lowpass', 260) * (1 - p.how) + filt(y, 'lowpass', 900) * p.how
    p.put('drone', filt(y, 'highpass', 75) * soft(p.M, .03, .5), 0, -23, .6 * side)


def sample(name, slower, seconds, low, high):
    """A recording, played slower, from its attack, cut short. It comes in over 3 ms."""
    x = sf.read(KIT / 'assets' / 'samples' / f'{name}.flac', always_2d=True)[0].mean(1)
    x = x[max(0, int(np.argmax(np.abs(x) > np.abs(x).max() * .25)) - 60):][:int(SR * 2)]
    r = Fraction(slower).limit_denominator(40)
    x = resample_poly(x, r.numerator, r.denominator)[:int(seconds * 3 * SR)]
    x = filt(filt(x, 'highpass', low), 'lowpass', high) * np.exp(-np.arange(len(x)) / SR / seconds)
    x[:144] *= np.linspace(0, 1, 144)
    x[-240:] *= np.linspace(1, 0, 240)
    return x / np.abs(x).max()


# metal: an anvil, a brake drum and a rim, slowed down. Two bars that keep turning, like something with teeth
ANVIL, BRAKE = sample('anvil', 1.9, .09, 300, 3000), sample('brake-soft', 1.5, .13, 250, 2600)
RIM = [sample(f'rimshot-{i}', 1.6, .04, 350, 3200) for i in (1, 2, 3)]
for s in range(int(p.FRAMES / p.step) - 5):
    f, k = s * p.step, s % 32
    if k in (6, 22, 29): p.put('metal', ANVIL, f, -21 + (0, 1, -3)[(6, 22, 29).index(k)], (-.45, .45, .1)[(6, 22, 29).index(k)], wet=-3)
    if k in (11, 27): p.put('metal', BRAKE, f, -20, .35 if k == 11 else -.35, wet=-2)
    if k in (3, 9, 13, 19, 25, 30, 31): p.put('metal', RIM[s % 3], f, -25 + p.rng.uniform(-2, 1), p.rng.uniform(-.6, .6), wet=-9)
HAT, SHAKER = [sample(f'hat-{i}', 1, .03, 5500, 10500) for i in (1, 2)], [sample(f'shaker-hi-{i}', 1, .028, 4800, 9500) for i in (1, 2)]
for s in range(int(p.FRAMES / p.step) - 5):
    if s % 4 == 2: p.put('hats', HAT[s // 4 % 2], s * p.step, -17 - (8 if s < 4 else 0), .1)
    p.put('hats', SHAKER[s % 2], s * p.step, -26 + (0, 2, 0, 3)[s % 4] + p.rng.uniform(-1.5, 1), (-.4, .4)[s % 2])

# the voice. Playing her slower is what takes her down, so a low note is also a long one
DISC = sf.read(KIT / 'films' / 'moons' / 'sound' / 'voice.flac')[0]
VOWEL = {'ab': (22.77, 3.8, 68), 'eb': (12.47, 5.2, 75)}


def sing(vowel, note, start, end, gain, pan, rise=.45, fall=.9):
    at, long, root = VOWEL[vowel]
    r = Fraction(2 ** ((root - note) / 12)).limit_denominator(60)
    x = resample_poly(DISC[int(at * SR):int((at + long) * SR)], r.numerator, r.denominator)[:int(((end - start) / FPS + fall) * SR)]
    x = filt(filt(x / np.sqrt((x ** 2).mean()) * .1, 'highpass', 140), 'lowpass', 2400)
    p.put('voice', x * soft(len(x), rise, fall), start, gain, pan, wet=3)


sing('ab', 53, E['back1'] - 20, E['snap2'] + 15, -13, -.3)
sing('eb', 60, E['snap2'], E['snap4'], -14, .3)
sing('ab', 56, E['keep'] - 8, E['screen'] + 10, -1, 0)                                      # one arm, one voice
sing('eb', 60, E['press'] - 10, E['back'], -15, .25)
sing('ab', 53, E['back'], E['name'] - 15, -16, -.25)
for i, (vowel, note) in enumerate((('ab', 53), ('ab', 60), ('ab', 65), ('eb', 68), ('eb', 72))):  # five stars, five of her, and then again
    sing(vowel, note, E['name'] - 12 + 2 * i, p.FRAMES + 40, -7 - .8 * i, (0, -.5, .5, -.85, .85)[i], .4)
    sing(vowel, note + (12 if i < 2 else 0) + .12, E['many'] - 6 + 2 * i, p.FRAMES + 40, -11 - .8 * i, (.3, .7, -.7, .6, -.6)[i], .5)

for k in ('kick', 'bass', 'metal', 'hats'): p.bus[k] *= machine
p.write(sys.argv[2], {'drone': 0, 'metal': 0, 'voice': 0, 'chord': 5})
