# /// script
# requires-python = ">=3.10"
# dependencies = ["numpy>=1.26", "scipy>=1.11"]
# ///
"""The score of this film is one techno track with a woman singing. It was split into its voice, drums, bass and synth, and this lays the four on the film's bars, so
the parts come and go while the track itself never changes.

  uv run films/dot/sound/run.py && uv run films/dot/sound/bed.py [conform.json] [bed.wav]

conform.json: "track" is played "speed" times as fast (a fraction, the same for all four, so nothing drifts and nothing is cut to stay in time); its bar 1 starts at "first" s.
"lanes" hold a stem each. "map" says which bar of the track plays at which bars of the film, and what is not named is silent; "ride" is its level in dB from place to place
("9:1" is the first beat of bar 9), "low" and "high" are filters that move (Hz), "ring" lets its last sound die for so many seconds, "room" sends it to a hall and "echo" to an
echo in time, both in dB. "tunes" are what run.py has played. "stop" is a picture event where everything stops dead but the hall.
"""
import json
import sys
from fractions import Fraction
from pathlib import Path

import numpy as np
from scipy.signal import resample_poly

REPO = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(REPO / 'tools' / 'sound'))
from audio import SR, decode, encode, lin, loudness, rng_for  # noqa: E402
from score import convolve, echo, impulse, moving_filter  # noqa: E402

OUT = REPO / 'out' / 'dot' / 'sound'
sheet = json.loads(Path(sys.argv[1] if len(sys.argv) > 1 else REPO / 'films/dot/sound/conform.json').read_text(encoding='utf8'))
film = json.loads((REPO / 'out/dot/events.json').read_text(encoding='utf8'))
BEAT = film['bar_frames'] / film['fps'] / 4
BAR, LONG = 4 * BEAT, round(film['frames'] / film['fps'] * SR)
EARLY, CROSS = round(.010 * SR), round(.008 * SR)       # a join is over before the drum of the new bar


def at(place):
    bar, _, beat = str(place).partition(':')
    return ((int(bar) - 1) * 4 + (float(beat) - 1 if beat else 0)) * BEAT


def line(rows):
    """Straight from place to place; two rows at one place are a step."""
    return np.interp(np.arange(LONG) / SR, [at(p) + i * 1e-4 for i, (p, _) in enumerate(rows)], [v for _, v in rows])


def hertz(rows):
    return np.exp(line([(p, np.log(v)) for p, v in rows]))


def laid(x, rows, ring):
    """The bars that were asked for, each run faded in just before its first beat and out just before the next one's."""
    y = np.zeros((LONG, 2))
    spans = []
    for where, bar in rows:
        a, _, b = where.partition('-')
        spans.append((round((int(a) - 1) * BAR * SR), min(LONG, round(int(b or a) * BAR * SR)), round((bar - 1) * BAR * SR)))
    for i, (a, b, s) in enumerate(spans):
        joined = i + 1 < len(spans) and spans[i + 1][0] == b
        end = min(LONG, b if joined else b + round(ring * SR))
        lo = max(0, a - EARLY)
        got = np.zeros((end - lo, 2))
        part = x[max(0, s - (a - lo)):s + end - a]
        skip = max(0, (a - lo) - s)
        got[skip:skip + len(part)] = part[:len(got) - skip]
        if a:
            got[:CROSS] *= np.sin(np.linspace(0, np.pi / 2, CROSS))[:, None]
        if joined:
            got[-EARLY:] *= np.concatenate([np.cos(np.linspace(0, np.pi / 2, CROSS)), np.zeros(EARLY - CROSS)])[:, None]
        elif end < LONG:
            tail = end - (b - EARLY)
            got[-tail:] *= (np.cos(np.linspace(0, np.pi / 2, tail)) ** 2)[:, None]
        y[lo:end] += got
    return y


speed = Fraction(sheet['speed'])
hall = impulse('plate', rng_for(1, 'hall'))
dry, wet = np.zeros((LONG, 2)), np.zeros((LONG, 2))
for lane in sheet['lanes'] + sheet.get('tunes', []):
    if 'stem' in lane:
        x = decode(REPO / f"out/dot/music/st/{sheet['track']}-{lane['stem']}.flac", 2)
        first = round(sheet['first'] * SR)
        x = np.vstack([np.zeros((-first, 2)), x]) if first < 0 else x[first:]
        x = laid(resample_poly(x, speed.denominator, speed.numerator, axis=0), lane['map'], lane.get('ring', .02))
    else:
        x = decode(OUT / 'tune' / f"{lane['tune']}.wav", 2)[:LONG]
    if 'low' in lane or 'high' in lane:
        x = moving_filter(x, hertz(lane['low']) if 'low' in lane else None, hertz(lane['high']) if 'high' in lane else None)
    x = x * lin(line(lane['ride']))[:, None]
    if 'echo' in lane:
        wet += echo(x, BEAT) * lin(line(lane['echo']))[:, None]
    if 'room' in lane:
        wet += convolve(x * lin(line(lane['room']))[:, None], hall)
    dry += x
    print(f"{lane.get('stem', lane.get('tune')):7s} {loudness(x)[0]:6.1f} LUFS")
if 'stop' in sheet:
    k = round(film['events'][sheet['stop']] / film['fps'] * SR)
    until = round(at(sheet['back']) * SR) - EARLY
    # what sings on through the silence is laid after it: only what the drums and the synth were doing stops
    gone = np.ones(LONG)
    gone[k:k + EARLY] = np.cos(np.linspace(0, np.pi / 2, EARLY))
    gone[k + EARLY:until] = 0
    dry *= gone[:, None]
bed = dry + wet
to = Path(sys.argv[2]) if len(sys.argv) > 2 else OUT / 'bed.wav'
encode(to, bed / max(1, np.abs(bed).max() / 0.97))
print(f'{to}: {len(bed) / SR:.3f} s, {loudness(bed)[0]:.1f} LUFS, peak {np.abs(bed).max():.2f}')
