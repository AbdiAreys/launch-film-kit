# /// script
# requires-python = ">=3.10"
# dependencies = ["numpy>=1.26", "scipy>=1.11"]
# ///
"""Make a film's foley from a JSON list: stones, paper, keys, paint, wind, all modelled from physics and noise, plus the
CC0 recordings in assets/samples. No key and no library to license.

  uv run tools/sound/foley.py films/hourfold/sound/foley.json out/hourfold/sound/foley
      --takes out/my-film/sound/takes/sfx --picks films/my-film/sound/sfx.json
                      use a generated take wherever sfx.json names one ("pick"), and model only the rest

Writes <name>-1.wav, <name>-2.wav ... (mono, 48 kHz, peak -1 dBFS) and index.json, which says where in each file the
hit is. The mixer reads the index and does not care where a sound came from.

THE LIST (films/hourfold/sound/foley.json is a whole one)

{
  "seed": 5,
  "sounds": {
    "stone-small": {"variants": 4, "make": "stone", "size": 0.2, "hard": 0.8},
    "card-slap":   {"variants": 1, "layers": [{"make": "slap", "size": 0.5}, {"make": "paper", "gain": -14, "delay": 0.03}]}
  }
}
  variants: how many different hits to make. Anything that plays more than once needs at least 3, or it sounds pasted.
  layers: several makers on top of each other, each with gain (dB), delay (s), eq (words, as in score.py), length (s).
          An eq beside "layers" works on all of them together.

THE MAKERS
  stone    size 0 (pebble) to 1 (boulder), hard 0 to 1, weight 0 to 1 (the thud under it), grit 0 to 1, bounces,
           note (tunes the stone's lowest mode to the score, any octave: "F")
  struck   material clay | brass | chrome | glass, note, ring (seconds)
  felt     note, size: a soft round pop, no click
  key      weight 0 to 1: one keyboard key, down and up; every variant is a different key
  paper    seconds, flutter (flaps a second, 0 for a slide), bright 0 to 1
  roller   seconds, tack 0 to 1: a loaded paint roller or wide brush on a wall
  wind     seconds, low, high (Hz), peak 0 to 1 (where in the sound it is strongest)
  slap     size 0 to 1: a card or a board put down flat
  scrape   seconds, size 0 to 1: stone dragged on stone
  tone     from, to (Hz), glide (s), rise (s), fall (s until it is 10 dB down), partials ([[ratio, dB], ...]), wave sine |
           triangle: booms, pops, chimes and chords. The recipes in docs/craft-sound.md are made of it
  click    low, high (Hz), rise (s), fall (s until it is 10 dB down): a dry tick, a tap, the edge on top of a hit
  sample   sample (a name in assets/samples, * for any), tune (semitones)

FIVE FOR A SCREEN, soft and without an edge. The skill launch-sfx says when each one plays and how loud it is
  ceramic_tick        pitch_hz, decay_ms: a small click for a press, a switch or a key. No two are the same
  soft_bubble_pop     start_hz, end_hz, dur_ms, note: a round pop for a card or a message that has landed
  velvet_air_swell    dur_ms, peak_cutoff_hz: dark air under a large move. It is loudest on the picture's frame
  sub_weight_drop     start_hz, floor_hz, dur_ms, note: weight under a name. A trace of it two and three octaves up is for telephones
  warm_chord_shimmer  root_hz, dur_ms, note: a chord that opens and goes. In a minor key give it the note three semitones
                      above the key's own (Ab in F minor), and every tone of it belongs to the music

  hit      where in a sound that comes slowly the picture belongs: "peak" for its loudest place, or seconds from its start
"""
import argparse
import fnmatch
import json
from pathlib import Path

import numpy as np
from scipy import signal

from audio import REPO, SR, band, decode, encode, eq, hz, lin, midi, rms_env, rng_for

SAMPLES = REPO / 'assets' / 'samples'


def seconds(s):
    return np.arange(int(s * SR)) / SR


def heard(x):
    """Where a sound with no sharp start begins for a listener: the first time it is a quarter as strong as it gets."""
    e = rms_env(band(x, lo=250), 4)
    return int(np.argmax(e > 0.25 * e.max()))


def noise(rng, n, lo, hi, order=2):
    x = band(rng.standard_normal(n), lo=lo, hi=hi, order=order)
    return x / (np.abs(x).max() + 1e-9)


def tuned(f, note):
    """The octave of `note` closest to f."""
    if note is None:
        return f
    n = hz(midi(note + '4'))
    return n * 2 ** np.round(np.log2(f / n))


def modes(n, f0, ratios, amps, taus, rng, contact):
    """Damped sines struck by something that touches for `contact` seconds: the longer the touch, the duller the hit."""
    t = np.arange(n) / SR
    x = np.zeros(n)
    for r, a, tau in zip(ratios, amps, taus):
        f = f0 * r
        if f < SR * 0.42:
            x += a * np.sin(2 * np.pi * f * t + rng.uniform(-0.4, 0.4)) * np.exp(-t / tau)
    k = max(2, int(contact * SR))
    push = np.sin(np.linspace(0, np.pi, k + 2)[1:-1])
    return np.convolve(x, push / push.sum())[:n]


def grains(rng, n, rate, env, lo, hi, tau=(0.0003, 0.002)):
    """Tiny separate crackles, `rate` a second at full `env`: grit, paper fibres, sticky paint."""
    x = np.zeros(n)
    want = rate * env / SR
    at = np.flatnonzero(rng.random(n) < want)
    for i in at:
        d = rng.uniform(*tau)
        m = min(n - i, int(6 * d * SR) + 8)
        x[i:i + m] += rng.standard_normal(m) * np.exp(-np.arange(m) / SR / d) * rng.lognormal(-0.6, 0.7) * env[i] ** 0.5
    return band(x, lo=lo, hi=hi, order=2)


STONE = np.array([1, 1.43, 1.81, 2.27, 2.74, 3.38, 4.13, 5.19, 6.43])


def stone(rng, size=0.4, hard=0.75, weight=None, grit=0.3, bounces=1, note=None, **_):
    """A solid lump rings in dozens of modes, all close together and all dead within a few hundredths of a second. Fewer
    modes or a longer ring and it turns into a wood block. Two stones meet, so there are two sets."""
    weight = size if weight is None else weight
    n = int((0.16 + 0.5 * size + 0.35 * weight) * SR)
    t = np.arange(n) / SR
    f0 = tuned(2300 * 2 ** (-2.5 * size), note)

    def body(scale, count):
        # the number of modes below f grows with its square (plates) to cube (solids): space them that way
        r = (1 + np.arange(count) * rng.uniform(0.75, 1.0, count)) ** 0.62
        r = np.sort(r) * np.exp(rng.normal(0, 0.03, count))
        r[0] = 1
        return f0 * scale * r, rng.uniform(0.3, 1.0, count) * r ** (-1.1 + 0.6 * hard)

    bodies = [body(1.0, 30), body(rng.uniform(1.19, 1.37), 22)]

    def hit(strength, touch):
        x = np.zeros(n)
        for k, (f, a) in enumerate(bodies):
            tau = (0.0016 + 0.0075 * size) * (f0 / f) ** 0.45 * rng.uniform(0.7, 1.4, len(f))
            tau[0] *= 1.6
            x += modes(n, 1.0, f, a * rng.uniform(0.6, 1, len(f)) * (1 if k == 0 else 0.7), tau, rng, touch)
        x /= np.abs(x).max()
        crack = noise(rng, n, 1200, 13000, 1) * np.exp(-t / (0.0007 + 0.0016 * size))
        crush = noise(rng, n, 350 + 500 * (1 - size), 5000, 1) * np.exp(-t / (0.004 + 0.009 * size))
        chip, _ = sample(rng, 'brick-tick-*', tune=5 - 12 * size, variant=int(rng.integers(4)))
        x = 1.5 * x + crack * (0.06 + 0.2 * hard) * (1 - 0.6 * size) + crush * (0.2 + 0.3 * size)
        m = min(n, len(chip))                       # a real brick touching another, for the part nobody can model
        x[:m] += (0.6 - 0.25 * size) * chip[:m] / np.abs(chip).max()
        return x * strength

    touch = (0.00006 + 0.0007 * (1 - hard)) * (1 + 1.2 * size)
    x = hit(1.0, touch)
    if weight > 0.05:                               # what the ground does: a short low push, and the surface under it
        f = (46 + 50 * (1 - weight)) * (1 + 1.6 * np.exp(-t / 0.009))
        thud = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / (0.028 + 0.06 * weight)) * np.minimum(1, t / 0.0015)
        x += 0.46 * weight * thud + 0.5 * weight * noise(rng, n, 90, 600) * np.exp(-t / (0.008 + 0.022 * weight))
    at, g = 0.0, 1.0
    gap = rng.uniform(0.03, 0.046) * (0.7 + 1.1 * size)
    for _ in range(int(bounces)):                   # it never lands once
        at += gap
        gap *= rng.uniform(0.4, 0.62)
        g *= rng.uniform(0.14, 0.28)
        i = int(at * SR)
        x[i:] += hit(g, touch * 1.5)[:n - i]
    if grit:
        env = np.exp(-t / (0.03 + 0.08 * size)) * np.minimum(1, t / 0.003)
        x += 0.35 * grit * grains(rng, n, 500, env, 700, 5000, (0.0002, 0.0012))
    return x, 0


def struck(rng, material='clay', note='F', ring=0.3, **_):
    f, ratios, amps, taus, contact, click = {
        'clay': (560, [1, 2.08, 2.93, 4.31, 5.9], [1, .55, .5, .22, .12], [1, .55, .4, .25, .15], 0.0006, 0.5),
        'brass': (1050, [1, 2.0, 2.74, 4.07, 5.37, 6.8], [1, .5, .42, .25, .2, .1], [1, .7, .6, .35, .2, .12], 0.00022, 0.3),
        'chrome': (1500, [1, 2.76, 5.40, 8.93], [1, .5, .28, .14], [1, .5, .28, .16], 0.00012, 0.5),
        'glass': (2000, [1, 2.32, 4.25, 6.63], [1, .6, .3, .15], [1, .6, .4, .2], 0.00012, 0.4)}[material]
    n = int((ring * 5 + 0.05) * SR)
    ratios = np.array(ratios) * (1 + rng.normal(0, 0.006, len(ratios)))
    ratios[0] = 1
    x = modes(n, tuned(f, note), ratios, np.array(amps) * rng.uniform(0.8, 1.2, len(amps)), ring * np.array(taus), rng, contact)
    t = np.arange(n) / SR
    x = x / np.abs(x).max() + click * noise(rng, n, 1800, 9000) * np.exp(-t / 0.0016)
    if material == 'clay':
        x += 0.5 * np.sin(2 * np.pi * 168 * t) * np.exp(-t / 0.028)
    return x, 0


def felt(rng, note='F', size=0.5, **_):
    n = int(0.3 * SR)
    t = np.arange(n) / SR
    f = tuned(520 * 2 ** (-1.2 * size), note) * 2 ** (-5 / 12 * np.exp(-t / 0.011))
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = (np.sin(ph) + 0.22 * np.sin(2.01 * ph)) * np.minimum(1, t / 0.0025) * np.exp(-t / (0.03 + 0.035 * size))
    x += 0.5 * noise(rng, n, 250, 2400) * np.minimum(1, t / 0.0015) * np.exp(-t / 0.009)
    return x, 0


def key(rng, weight=0.3, **_):
    """A low laptop key: a finger's soft touch, the switch snapping, the cap on its plate, and all of it again, quieter, on
    the way up. Nearly all noise. A clear pitch here sounds like a toy."""
    n = int(0.17 * SR)
    t = np.arange(n) / SR
    tone = rng.uniform(0.85, 1.18)

    def press(strength, snap_hz, body_hz):
        snap = noise(rng, n, snap_hz * 0.55, snap_hz * 2.1, 2) * np.exp(-t / 0.0011)
        cap = noise(rng, n, body_hz * 0.6, body_hz * 1.7, 2) * np.exp(-t / (0.0035 + 0.004 * weight)) * np.minimum(1, t / 0.0005)
        return (snap * 1.3 + cap * 0.8) * strength

    x = press(1.0, 3300 * tone * 2 ** (-0.4 * weight), 720 * tone * 2 ** (-0.8 * weight))
    x += (0.2 + 0.7 * weight) * noise(rng, n, 110, 330) * np.exp(-t / (0.008 + 0.014 * weight)) * np.minimum(1, t / 0.001)
    i = int(rng.uniform(0.05, 0.08) * SR)
    x[i:] += press(rng.uniform(0.12, 0.2), 4100 * tone, 1000 * tone)[:n - i]
    return x, 0


def paper(rng, seconds=0.3, flutter=0, bright=0.5, **_):
    n = int(seconds * SR)
    u = np.arange(n) / n
    lo, hi = 420 + 500 * bright, 2600 + 4200 * bright
    if flutter:                                     # each flap is a soft push of air with a small snap on it, slower as it dies
        ph = flutter * seconds * (u - 0.25 * u ** 2) / 0.75
        env = np.sin(np.pi * np.minimum(1, (ph % 1) * 1.6)) ** 2 * (1 - u) ** 0.8 * np.minimum(1, u / 0.06)
        snap = np.exp(-9 * ((ph + 0.35) % 1)) * env
    else:                                           # the sheet rubs, and its speed is never even
        env = np.minimum(1, u / 0.18) ** 1.5 * (1 - u) ** 1.2
        env = env * (0.55 + 0.45 * signal.resample(rng.random(max(5, int(seconds * 28))), n))
        snap = env
    x = 0.8 * noise(rng, n, lo, hi, 1) * env + 0.5 * noise(rng, n, 140, 700, 1) * env
    return x + 0.7 * grains(rng, n, 420, np.clip(snap, 0, 1), lo * 1.3, hi * 1.3, (0.0004, 0.003)), None


def roller(rng, seconds=0.32, tack=0.6, **_):
    """Wet paint under a fleece roller: a low wide hush, and the film of paint letting go behind it in soft sticky pops."""
    n = int(seconds * SR)
    u = np.arange(n) / n
    env = np.minimum(1, u * seconds / 0.02) * (1 - u) ** 0.8
    turn = 0.75 + 0.25 * np.sin(2 * np.pi * 9 * u * seconds + rng.uniform(0, 6))
    x = 0.9 * noise(rng, n, 380, 1700, 2) * env * turn + 0.12 * noise(rng, n, 120, 300) * env
    sticky = np.zeros(n)
    for i in np.flatnonzero(rng.random(n) < 260 * tack * env / SR):
        f, d = rng.uniform(450, 1500), rng.uniform(0.002, 0.006)
        m = min(n - i, int(5 * d * SR))
        k = np.arange(m) / SR
        sticky[i:i + m] += rng.lognormal(-1.5, 0.5) * np.sin(2 * np.pi * f * k * (1 + 25 * k)) * np.exp(-k / d)
    return x + 0.55 * sticky + 0.2 * tack * noise(rng, n, 1500, 4000, 1) * env * turn, 0


def wind(rng, seconds=1.2, low=180, high=1800, peak=0.35, **_):
    n = int(seconds * SR)
    u = np.arange(n) / n
    env = np.where(u < peak, (u / peak) ** 1.4, ((1 - u) / (1 - peak)) ** 1.7)
    slow = signal.resample(rng.random(max(4, int(seconds * 7))), n)
    env = env * (0.72 + 0.4 * slow)
    out, w = np.zeros(n + 2048), np.hanning(2048)
    src = rng.standard_normal(n + 2048)
    f = np.fft.rfftfreq(2048, 1 / SR)
    for s in range(0, n, 1024):                     # the band opens a little as it gets stronger; more than that is a synth riser
        e = env[min(n - 1, s)]
        hi = low * 2 + (high - low * 2) * (0.6 + 0.4 * e)
        H = 1 / np.sqrt(1 + (f / hi) ** 4) / np.sqrt(1 + (low / np.maximum(f, 1)) ** 4)
        H = H * (1 + 0.4 * np.exp(-((f - hi * 0.45) / (hi * 0.12)) ** 2))
        out[s:s + 2048] += np.fft.irfft(np.fft.rfft(src[s:s + 2048] * w) * H, 2048)
    return out[:n] * env, None


def slap(rng, size=0.5, **_):
    n = int(0.4 * SR)
    t = np.arange(n) / SR
    x = noise(rng, n, 420 - 180 * size, 6500 - 2500 * size, 1) * np.exp(-t / (0.007 + 0.011 * size)) * np.minimum(1, t / 0.0004)
    i = int(rng.uniform(0.007, 0.011) * SR)         # one corner lands a moment later
    x[i:] += 0.45 * (noise(rng, n, 900, 7500, 1) * np.exp(-t / 0.006))[:n - i]
    f = (88 + 60 * (1 - size)) * (1 + 0.8 * np.exp(-t / 0.008))
    x += 0.34 * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / (0.018 + 0.022 * size)) * np.minimum(1, t / 0.001)
    return x, 0


def scrape(rng, seconds=0.35, size=0.5, **_):
    n = int(seconds * SR)
    u = np.arange(n) / n
    env = np.minimum(1, u * seconds / 0.012) * (1 - u) ** 0.8 * (0.7 + 0.3 * signal.resample(rng.random(max(4, int(seconds * 24))), n))
    g = grains(rng, n, 2600, env, 500, 7000, (0.0004, 0.0018))
    body = np.zeros(n)                              # every catch rings the stone a little
    for r in STONE[:5]:
        f = 2100 * 2 ** (-2.2 * size) * r * (1 + rng.normal(0, 0.03))
        b, a = signal.iirpeak(min(f, 20000), 9, SR)
        body += signal.lfilter(b, a, g) / r ** 0.5
    return g / np.abs(g).max() * 0.5 + body / np.abs(body).max() * 0.8, 0


_bank = {}


def ten_db(t, rise, fall):
    """An envelope that takes `rise` seconds to open and is 10 dB down `fall` seconds later."""
    return np.clip(t / max(rise, 1 / SR), 0, 1) * np.exp(-np.clip(t - rise, 0, None) / fall * np.log(10) / 2)


def tone(rng, to=45, glide=0.06, rise=0.01, fall=0.12, partials=((1, 0),), wave='sine', **more):
    start = more.get('from', to)
    if wave not in ('sine', 'triangle'):
        raise SystemExit(f'tone: no wave {wave!r}. There are: sine, triangle')
    if min(start, to, glide, fall) <= 0:
        raise SystemExit('tone: from, to, glide and fall are above 0')
    t = seconds(min(12, rise + fall * 6))           # 60 dB down
    f = start * (to / start) ** np.clip(t / glide, 0, 1)
    x = np.zeros(len(t))
    for ratio, level in partials:
        ph = 2 * np.pi * np.cumsum(f * ratio) / SR
        one = np.sin(ph) if wave == 'sine' else signal.sawtooth(ph + np.pi / 2, 0.5)
        x += one * (f * ratio < SR * 0.42) * lin(level)
    return x * ten_db(t, rise, fall), int(rise * SR)


def click(rng, low=800, high=9000, rise=0.0005, fall=0.006, **_):
    t = seconds(max(0.02, rise + fall * 6))
    return noise(rng, len(t), low, high) * ten_db(t, rise, fall), int(rise * SR)


def sample(rng, sample=None, tune=0, variant=0, **_):
    if not _bank:
        _bank.update(json.loads((SAMPLES / 'index.json').read_text(encoding='utf-8')))
    names = sorted(n for n in _bank if fnmatch.fnmatch(n, sample))
    if not names:
        raise SystemExit(f'no sample matches {sample!r} in assets/samples')
    x = decode(SAMPLES / f'{names[variant % len(names)]}.flac', 1)
    x = x[:, 0] if x.ndim == 2 else x
    r = 2 ** ((tune + rng.normal(0, 0.12)) / 12)
    return np.interp(np.arange(int((len(x) - 1) / r)) * r, np.arange(len(x)), x), 0


# ---------- five for a screen ----------
def darker(x, hz):
    a = 1 / (1 + SR / (2 * np.pi * hz))
    return signal.lfilter([a], [1, a - 1], x)


def lighter(x, hz):
    a = 1 / (1 + 2 * np.pi * hz / SR)
    return signal.lfilter([a, -a], [1, -a], x)


def soft_env(t, attack, release):
    return np.where(t < attack, 0.5 * (1 - np.cos(np.pi * t / attack)), np.exp(-(t - attack) / release))


def ceramic_tick(rng, pitch_hz=1450, decay_ms=28, **_):
    pitch, tau = pitch_hz * 2 ** (rng.uniform(-0.5, 0.5) / 12), decay_ms / 1000 * rng.uniform(0.92, 1.08)
    t = seconds(tau * 6)
    x = 0.55 * rng.uniform(-1, 1, len(t)) * np.exp(-t / 0.0018) + np.sin(2 * np.pi * pitch * t) * np.exp(-t / tau)
    x += 0.35 * np.sin(2 * np.pi * pitch * 2.38 * t) * np.exp(-t / (tau * 0.45))
    return lighter(darker(x, 4200), 220), 0


def soft_bubble_pop(rng, start_hz=260, end_hz=520, dur_ms=65, note=None, **_):
    dur, end = dur_ms / 1000, tuned(end_hz, note)
    k = end / end_hz * (1 if note else 2 ** (rng.uniform(-0.4, 0.4) / 12))
    t = seconds(dur * 2.2)                          # it rings out, where the first recipe stopped at a fourteenth of its height
    ph = 2 * np.pi * np.cumsum(k * (start_hz + (end_hz - start_hz) * (1 - np.exp(-5 * t / dur)))) / SR
    return darker((np.sin(ph) + 0.18 * np.sin(2 * ph)) * soft_env(t, 0.004, dur * 0.35), 2600), 0


def velvet_air_swell(rng, dur_ms=380, peak_cutoff_hz=950, **_):
    n = int(SR * dur_ms / 1000)
    w, u = rng.uniform(-1, 1, n), np.arange(n) / n
    pink = sum(signal.lfilter([g], [1, -p], w) for p, g in ((0.997, 0.029), (0.985, 0.032), (0.95, 0.048))) + 0.02 * w
    env = np.where(u < 0.75, np.sin(np.pi / 2 * np.minimum(1, u / 0.75)) ** 1.6, np.cos(np.pi / 2 * np.clip((u - 0.75) / 0.25, 0, 1)) ** 1.4)
    return lighter(darker(pink * env, peak_cutoff_hz), 140), None


def sub_weight_drop(rng, start_hz=115, floor_hz=44, dur_ms=320, note=None, **_):
    dur, floor = dur_ms / 1000, tuned(floor_hz, note)
    t = seconds(dur * 2.4)
    ph = 2 * np.pi * np.cumsum(floor + (start_hz - floor) * np.exp(-t / 0.045)) / SR
    env = soft_env(t, 0.008, dur * 0.42)
    return darker(np.tanh(1.4 * np.sin(ph)) * env, 320) + (0.1 * np.sin(4 * ph) + 0.05 * np.sin(8 * ph)) * env ** 1.5, 0


def warm_chord_shimmer(rng, root_hz=220, dur_ms=1400, note=None, **_):
    dur, root = dur_ms / 1000, tuned(root_hz, note)
    t = seconds(dur * 2)
    x = sum(w * np.sin(2 * np.pi * root * r * t + 0.0012 * root * r / f * np.sin(2 * np.pi * f * t))
            for r, w, f in ((1, 0.4, 0.25), (1.498, 0.28, 0.32), (1.888, 0.18, 0.39), (2.245, 0.14, 0.46)))
    return darker(x * soft_env(t, 0.18, dur * 0.45), 1600), None


SLOW = dict(velvet_air_swell='peak', warm_chord_shimmer=0.12)      # sounds with no hit of their own, and where the picture belongs in them


def loudest(x, ms=60):
    return int(np.argmax(rms_env(x, ms)))


MAKERS = dict(ceramic_tick=ceramic_tick, soft_bubble_pop=soft_bubble_pop, velvet_air_swell=velvet_air_swell,
              sub_weight_drop=sub_weight_drop, warm_chord_shimmer=warm_chord_shimmer, stone=stone, struck=struck, felt=felt, key=key, paper=paper, roller=roller, wind=wind, slap=slap,
              scrape=scrape, tone=tone, click=click, sample=sample)


def hit_of(spec):
    return spec.get('hit', SLOW.get(spec.get('make')))


def make(name, spec, seed, variant):
    """One variant of a sound as (mono, anchor): the anchor is the sample that belongs on the picture frame."""
    layers = spec.get('layers') or [spec]
    parts, anchor = [], 0
    for k, layer in enumerate(layers):
        if layer.get('make') not in MAKERS:
            raise SystemExit(f"{name}: no maker {layer.get('make')!r}. There are: {', '.join(MAKERS)}")
        rng = rng_for(seed, name, variant, k)
        args = {a: v for a, v in layer.items() if a not in ('make', 'gain', 'delay', 'eq', 'length', 'variants', 'layers', 'hit')}
        x, a = MAKERS[layer['make']](rng, variant=variant, **args) if layer['make'] == 'sample' else MAKERS[layer['make']](rng, **args)
        x = eq(x[:, None], layer.get('eq'))[:, 0]
        if 'length' in layer:
            x = x * np.exp(-np.arange(len(x)) / SR / layer['length'])
        x = x / (np.abs(x).max() + 1e-9) * lin(layer.get('gain', 0))
        parts.append((int(layer.get('delay', 0) * SR), x))
        if k == 0:                                  # the first layer says where the hit is; None means listen for it
            anchor = a if a is None else a + parts[0][0]
    out = np.zeros(max(d + len(x) for d, x in parts))
    for d, x in parts:
        out[d:d + len(x)] += x
    if 'layers' in spec:
        out = eq(out[:, None], spec.get('eq'))[:, 0]
    hit = hit_of(spec)
    if hit is not None:
        anchor = loudest(out) if hit == 'peak' else int(hit * SR)
    anchor = heard(out) if anchor is None else anchor
    env = rms_env(out[:, None], 10)                 # drop the silence at the end
    last = np.flatnonzero(env > env.max() * 1e-3)
    out = out[:min(len(out), (last[-1] if len(last) else len(out)) + 480)]
    nf = min(len(out) // 3, 720)
    out[-nf:] *= np.linspace(1, 0, nf) ** 2
    return out / np.abs(out).max() * lin(-1), anchor


def onset(x):
    """Where a recording's hit is: the loudest 5 ms, walked back to a tenth of it."""
    e = rms_env(x[:, None], 5)
    i = int(np.argmax(e))
    while i > 0 and e[i] > 0.1 * e.max():
        i -= 1
    return i


def begins(x, part=30):
    """Where a recording is first heard: one thirtieth of its loudest 5 ms, or another part of it."""
    e = rms_env(x[:, None], 5)
    return int(np.argmax(e > e.max() / part))


def from_takes(name, want, takes, at=None):
    """Generated takes chosen in sfx.json, cut to start 4 ms before their hit. With "at": "start" in sfx.json a take plays
    whole and its first sound is what lands on the picture: speech, a servo, a ball that rolls for a second."""
    got = []
    for t in want:
        f = next((p for p in sorted(Path(takes).glob(f'{name}[-_]{t}.*')) if p.suffix in ('.wav', '.mp3', '.flac')), None)
        if f is None:
            return None, t
        x = decode(f, 1).reshape(-1)
        s = max(0, (begins(x) if at == 'start' else onset(x)) - int(0.004 * SR))
        x = x[s:] / np.abs(x).max() * lin(-1)
        got.append((x, begins(x) if at == 'start' else begins(band(x[:, None], lo=250)[:, 0], 4)))
    return got, None


def main():
    ap = argparse.ArgumentParser(description='Model a foley set from a JSON list (the format is at the top of this file)')
    ap.add_argument('list')
    ap.add_argument('out')
    ap.add_argument('--takes', help='a folder of generated takes, named <sound>-<take>.wav or <sound>_<take>.wav')
    ap.add_argument('--picks', help="the sfx.json whose 'pick' names the takes to use")
    ap.add_argument('--only', help='render only sounds matching this (a name with * for the rest)')
    a = ap.parse_args()
    doc = json.loads(Path(a.list).read_text(encoding='utf-8'))
    picks = json.loads(Path(a.picks).read_text(encoding='utf-8'))['sounds'] if a.picks else {}
    out = Path(a.out)
    out.mkdir(parents=True, exist_ok=True)
    if not a.only:
        for f in out.glob('*.wav'):
            f.unlink()
    index, modelled, taken = {}, 0, []
    for name in {**doc['sounds'], **{k: None for k, v in picks.items() if v.get('pick')}}:
        if a.only and not fnmatch.fnmatch(name, a.only):
            continue
        spec, got = doc['sounds'].get(name), None
        if a.takes and picks.get(name, {}).get('pick'):
            got, missing = from_takes(name, picks[name]['pick'], a.takes, picks[name].get('at'))
            if got:
                taken.append(name)
            else:
                print(f'  {name}: take {missing} is not in {a.takes}, modelling it instead')
        if got is None:
            if spec is None:
                raise SystemExit(f'{name}: no take, and {a.list} has no recipe for it')
            got = [make(name, spec, doc.get('seed', 1), v) for v in range(spec.get('variants', 1))]
            modelled += 1
        index[name] = []
        for v, (x, anchor) in enumerate(got, 1):
            f = f'{name}-{v}.wav'
            encode(out / f, x[:, None])
            index[name].append(dict(file=f, hit=round(anchor / SR, 5), seconds=round(len(x) / SR, 3),
                                    from_=('take' if name in taken else 'model'),
                                    **({'comes': 'peak' if hit_of(spec) == 'peak' else 'slowly'} if name not in taken and hit_of(spec) is not None else {}),
                                    **({'whole': True} if name in taken and picks[name].get('at') == 'start' else {})))
    (out / 'index.json').write_text(json.dumps(index, indent=1).replace('"from_"', '"from"') + '\n', encoding='utf-8')
    print(f'{out}: {len(index)} sounds, {sum(map(len, index.values()))} files; {modelled} modelled, {len(taken)} from takes')


if __name__ == '__main__':
    main()
