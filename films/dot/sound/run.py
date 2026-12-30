# /// script
# requires-python = ">=3.10"
# dependencies = ["numpy>=1.26", "scipy>=1.11"]
# ///
"""The dot's own notes, on a plucked synth made to sit in the track: two saws a little apart and one an octave down, behind a filter that shuts as the note dies.
It plays the run of keys that the Table shot draws (films/dot/run.json), and at the end a note for each place the name passes through.

  uv run films/dot/sound/run.py        out/dot/sound/tune/{run,name}.wav, each on the film's bars
"""
import json
import sys
from pathlib import Path

import numpy as np

REPO = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(REPO / 'tools' / 'sound'))
from audio import SR, encode, eq  # noqa: E402
from score import moving_filter  # noqa: E402

film = json.loads((REPO / 'out/dot/events.json').read_text(encoding='utf8'))
RUN = json.loads((REPO / 'films/dot/run.json').read_text(encoding='utf8'))
LONG = round(film['frames'] / film['fps'] * SR)
STEP = film['bar_frames'] / film['fps'] / 16
TUNED = 440 * 225 / 224                     # the track plays that much faster than it was made, so it sounds that much higher


def saw(hz, n, phase):
    """No harmonic above 16 kHz, so it does not whistle."""
    t = np.arange(n) / SR
    return sum(np.sin(2 * np.pi * (hz * k * t + phase * k)) / k for k in range(1, int(16000 / hz) + 1)) * .6


def pluck(midi, seconds, open_to, die=.16):
    n = round((seconds + .35) * SR)
    t = np.arange(n) / SR
    hz = TUNED * 2 ** ((midi - 69) / 12)
    left, right, low = saw(hz * 2 ** (6 / 1200), n, .1), saw(hz * 2 ** (-6 / 1200), n, .43), saw(hz / 2, n, .2)
    y = np.stack([left + .55 * right, right + .55 * left], 1) + .5 * low[:, None]
    y = moving_filter(y, low=hz * 1.5 + open_to * np.exp(-t / die))
    loud = np.minimum(1, t / .002) * (.35 + .65 * np.exp(-t / .22)) * np.where(t < seconds, 1, np.exp(-(t - seconds) / .06))
    return y * loud[:, None] / np.abs(y).max()


def out(name, notes):
    """Notes as (second, length in seconds, midi, level, how far the filter opens in Hz)."""
    bus = np.zeros((LONG, 2))
    for at, seconds, midi, level, open_to in notes:
        y, a = pluck(midi, seconds, open_to) * level, round(at * SR)
        bus[a:a + len(y)] += y[:LONG - a]
    bus = eq(bus, ['hp 130'])
    to = REPO / f'out/dot/sound/tune/{name}.wav'
    encode(to, bus / np.abs(bus).max() * .5)
    print(to)


def when(event):
    return film['events'][event] / film['fps']


# the run opens up note by note, all the way to the stop
last = len(RUN['notes']) - 1
out('run', [(when(f'table.run.{i}'), long * STEP, midi + o, v * (.75 + .25 * i / last), 1400 + 5200 * i / last)
            for i, (_, long, midi) in enumerate(RUN['notes']) for o, v in ((0, 1), (12, .4))])
# the way down again, a sixteenth each, and the chord the track ends on
out('name', [(when(f'name.plays.{i}'), .9 * STEP, midi, .8, 2600) for i, midi in enumerate((88, 83, 81, 76, 74, 71, 69, 64))]
    + [(when('name.last'), 1.1, midi, .9, 3400) for midi in (40, 52, 59, 64, 71)])
