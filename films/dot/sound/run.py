# /// script
# requires-python = ">=3.10"
# dependencies = ["numpy>=1.26", "scipy>=1.11"]
# ///
"""The tune of the dot, on a piano. It types the first line with these notes, one to a word; it plays them as a run of keys in the Table shot,
which draws them (films/dot/run.json); one key stands by each of the five days that are named; and the name goes down like keys at the end.

  uv run films/dot/sound/run.py        out/dot/sound/tune/{hook,run,quiet,name}.wav, each on the film's bars

The piano is a Steinway B from the Versilian Community Sample Library (CC0). The samples it needs are fetched once and kept in out/.
"""
import json
import urllib.parse
import urllib.request
from pathlib import Path

import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, fftconvolve, resample_poly, sosfilt

REPO = Path(__file__).resolve().parents[3]
SR, STEP = 48000, 60 / 112.5 / 4
RUN = json.loads((REPO / 'films/dot/run.json').read_text(encoding='utf8'))
STOP = 14                                   # the sixteenth the music stops on
KEPT = REPO / 'out/dot/sound/piano'
FROM = 'https://raw.githubusercontent.com/sgossner/VCSL/master/Chordophones/Zithers/Grand%20Piano%2C%20Steinway%20B/Sus/'
NAMES = {0: 'C', 2: 'D', 4: 'E', 6: 'F#', 8: 'G#', 10: 'A#'}     # one key in two was recorded
rng = np.random.default_rng(3)
samples = {}


def key(midi, layer):
    """One key as it was recorded, from the moment the hammer lands: 5 s, at 48 kHz, two channels. Layer 2 is soft, 4 is hard."""
    even = midi - midi % 2
    if (midi, layer) in samples:
        return samples[midi, layer]
    name = f'JHPiano_Sus_Close_{NAMES[even % 12]}{even // 12 - 1}_vl{layer}_rr1.wav'
    file = KEPT / name
    if not file.exists():
        file.parent.mkdir(parents=True, exist_ok=True)
        part = file.with_suffix('.part')
        urllib.request.urlretrieve(FROM + urllib.parse.quote(name), part)
        part.replace(file)
    rate, x = wavfile.read(file)
    x = x.astype(np.float64) / (np.iinfo(x.dtype).max if x.dtype.kind == 'i' else 1)
    x = x[:, :2] if x.ndim > 1 else np.stack([x, x], 1)
    loud = np.abs(x).max(1)
    x = x[max(0, int(np.argmax(loud > .04 * loud.max())) - round(.002 * rate)):][:round(6 * rate)]
    # a semitone up is the same recording played a little faster
    up = 2 ** ((midi - even) / 12)
    y = resample_poly(x, 1000, round(1000 * up * rate / SR), axis=0)[:5 * SR]
    samples[midi, layer] = y / np.abs(y).max()
    return samples[midi, layer]


def room(bus, level, seconds=.55, low=350, high=5200):
    n = round(seconds * 3.2 * SR)
    ir = rng.standard_normal((n, 2)) * np.exp(-np.arange(n) / SR / (seconds / 2.2))[:, None]
    ir = sosfilt(butter(2, [low, high], 'band', fs=SR, output='sos'), ir, axis=0)
    ir /= np.sqrt((ir ** 2).sum(0))
    return bus + level * np.stack([fftconvolve(bus[:, c], ir[:, c])[:len(bus)] for c in (0, 1)], 1)


def played(notes, long, wet=.16, loose=.005):
    """Notes as (sixteenth, length in sixteenths, midi, level); the harder a key is hit, the brighter the recording. A key that is let go is damped.
    Somebody is playing: no two keys of a chord land together (`loose` is by how much, in seconds) or weigh the same."""
    bus = np.zeros((long, 2))
    for step, length, midi, loud in notes:
        step, loud = step + max(0, rng.normal(.5, .5)) * loose / STEP, loud * (1 + .07 * rng.standard_normal())
        y = key(midi, 4 if loud > .85 else 3 if loud > .45 else 2)
        s = np.arange(len(y)) / SR
        hold = length * STEP
        y = y * loud * np.where(s < hold, 1, np.exp(-(s - hold) / .09))[:, None]
        a = round(step * STEP * SR)
        b = min(long, a + len(y))
        bus[a:b] += y[:b - a]
    # the lid is half down: a third less above 2.6 kHz
    bus = .66 * bus + .34 * sosfilt(butter(1, 2600, fs=SR, output='sos'), bus, axis=0)
    return np.tanh(room(bus, wet) * .8) * .8


def out(name, bar, bus):
    """On the film's bars, with the last few milliseconds faded so that it does not click."""
    bus = bus * np.minimum(1, (len(bus) - np.arange(len(bus))) / (.004 * SR))[:, None]
    film = np.zeros((round(22 * 16 * STEP * SR), 2), np.float32)
    a = round((bar - 1) * 16 * STEP * SR)
    film[a:a + len(bus)] = bus[:len(film) - a]
    to = REPO / f'out/dot/sound/tune/{name}.wav'
    to.parent.mkdir(parents=True, exist_ok=True)
    wavfile.write(to, SR, film)
    print(f'{to}: from {a / SR:.2f} s, {len(bus) / SR:.2f} s, peak {np.abs(bus).max():.2f}')


# the run, with noise in a band that climbs from low to high and gets louder all the way to the stop
long = round(STOP * STEP * SR)
lead = [(step, max(length, 1.8), midi + o, (.8 + .3 * i / 7) * v) for i, (step, length, midi) in enumerate(RUN['notes']) for o, v in ((0, 1), (12, .55))]
left = [(step, long, midi, .95) for step, long, midi in ((0, 6, 28), (0, 6, 40), (6, 4, 31), (6, 4, 43), (10, 2, 33), (10, 2, 45), (12, 2, 35), (12, 2, 47))]
bus = played(lead + left, long)
t = np.arange(long) / SR
air = rng.standard_normal((long, 2))
bands = np.array([400., 900., 2000., 4500., 9500.])
at = np.interp(t, [0, STOP * STEP], [0, 4])
swept = sum(sosfilt(butter(2, [f / 1.5, f * 1.5], 'band', fs=SR, output='sos'), air, axis=0) * np.clip(1 - np.abs(at - i), 0, 1)[:, None] for i, f in enumerate(bands))
out('run', RUN['bar'], bus + swept * (.008 + .06 * (t / t[-1]) ** 2.6)[:, None])

TUNE = [midi for _, _, midi in RUN['notes']]
# a note to a word, with the octave over it, and low ones under the bars; then the four files, a chord to each
WORDS = [3, 4, 5, 6, 8, 10, 11, 12, 14]
hook = [(s, 3, m + o, v) for s, m in zip(WORDS, TUNE + [76]) for o, v in ((0, .9), (12, .45))]
hook += [(s, n, m, .95) for s, n, low in ((0, 8, 28), (8, 6, 28), (14, 4, 31), (18, 4, 28)) for m in (low, low + 12)]
hook += [(s, 2.4, m, .8) for s, notes in ((22, (40, 64, 71, 76)), (24, (38, 62, 69, 74)), (26, (36, 60, 67, 71)), (28, (35, 59, 66, 71))) for m in notes]
out('hook', 1, played(hook, round(33 * STEP * SR)))

# five days are named, and by each of them one key, very soft: the frames are where the names stand up in the Days shot
film = json.loads((REPO / 'out/dot/events.json').read_text(encoding='utf8'))
NAMED = [film['events'][f'days.named.{i}'] - film['events']['days.fall'] for i in range(5)]
quiet = [(frame / 4, 14, m + o, v) for frame, m in zip(NAMED, (64, 71, 78, 83, 88)) for o, v in ((0, .42), (-12, .3))]
out('quiet', 14, played(quiet, round(46 * STEP * SR), .4))

# the button goes down and the name goes with it: thirteen keys, a frame and a half each, from the top to the bottom, and a chord under the last
step = 1.5 / 4
down = [90, 88, 86, 83, 81, 79, 78, 76, 74, 71, 69, 67, 66]
name = [(.25 + i * step, 2.5, m, .34 + .015 * i) for i, m in enumerate(down)] + [(5.5, 10, m, .5) for m in (40, 52, 59, 64, 68)]
out('name', 21, played(name, round(20 * STEP * SR), .3))
