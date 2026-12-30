"""One calm piece of music in which nothing strikes ("Nothing strikes" in docs/craft-sound.md), for a film's own sound/make.py. Not a command.

The film says what it is made of, and only that:

    from soft import Piece
    p = Piece(sys.argv[1])                       events.json: p.E has the frame of every event, p.FRAMES the length
    p.chords([(0, 38, (57, 60, 64, 65)), ...])   (from this frame, bass note, the notes above it), as MIDI numbers
    p.open([(0, .3), (p.E['name'], 1)])          how far it is open at a frame, 0 to 1. Every change is spread over 0.9 s to each side
    p.kick(); p.bass(steps=(1, 2, 3)); p.pad(); p.chord(steps=(3, 10)); p.figure((0, 2, 1, 3), step=2); p.hats()
    p.write(sys.argv[2])                         -14 LUFS, peak under -2 dBTP

`steps` are sixteenths of a bar, 0 to 15, or of a beat for the bass. Two films need other chords, another figure and other steps, or they sound the same.
"""
import json
from pathlib import Path

import numpy as np
from scipy.signal import butter, fftconvolve, sosfilt

SR, FPS = 48000, 30
SLOW = 27  # frames to each side
db = lambda x: 10 ** (x / 20)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)


def filt(x, kind, f, order=2):
    return sosfilt(butter(order, f, kind, fs=SR, output='sos'), x, axis=0)


def soft(n, rise, fall):
    e = np.ones(n)
    a, b = max(1, int(rise * SR)), max(1, int(fall * SR))
    e[:a] *= np.sin(np.linspace(0, np.pi / 2, a)) ** 2
    e[-b:] *= np.cos(np.linspace(0, np.pi / 2, b)) ** 2
    return e


class Piece:
    def __init__(self, events, seed=5):
        film = json.loads(Path(events).read_text(encoding='utf8'))
        self.E = {k.split('.', 1)[-1]: f for k, f in film['events'].items()}
        self.FRAMES, self.beat, self.bar = film['frames'], film['beat_frames'], film['bar_frames']
        self.step = self.beat / 4
        self.F = SR // FPS
        self.N, self.M = self.FRAMES * self.F, self.FRAMES * self.F + 3 * SR
        self.rng = np.random.default_rng(seed)
        self.bus = {k: np.zeros((self.M, 2)) for k in ('kick', 'bass', 'pad', 'chord', 'figure', 'hats')}
        self.hall = np.zeros((self.M, 2))
        self.how = np.full(self.M, .5)

    def line(self, points):
        """A value that moves over the film, so slowly that no change of the picture is heard as a blow."""
        at, value = zip(*points)
        v = np.interp(np.arange(-SLOW, self.M / self.F + SLOW + 1), at, value)
        h = np.hanning(2 * SLOW + 3)[1:-1]
        return np.interp(np.arange(self.M) / self.F, np.arange(len(v) - 2 * SLOW), np.convolve(v, h / h.sum(), 'valid'))

    def put(self, bus, x, frame, gain=0., pan=0., wet=None):
        if x.ndim == 1:
            a = (np.clip(pan, -1, 1) + 1) * np.pi / 4
            x = np.stack([x * np.cos(a), x * np.sin(a)], 1) * 1.19
        i = int(round(frame * self.F))
        x = (x[-i:] if i < 0 else x) * db(gain)
        i = max(i, 0)
        x = x[:self.M - i]
        self.bus[bus][i:i + len(x)] += x
        if wet is not None:
            self.hall[i:i + len(x)] += x * db(wet)

    def chords(self, song):
        self.song = song
    def now(self, f):
        return [c for c in self.song if c[0] <= f + 1][-1]
    def open(self, points):
        self.how = self.line(points)
    def at(self, f):
        return float(self.how[min(self.M - 1, max(0, int(f * self.F)))])
    def bars(self):
        return range(int(np.ceil(self.FRAMES / self.bar)))

    def kick(self, gain=-6, root=44, until=None):
        """A low push on every beat: no click, nothing over 700 Hz."""
        t = np.arange(int(.6 * SR)) / SR
        k = np.sin(2 * np.pi * np.cumsum(root + 60 * np.exp(-t / .022) + 30 * np.exp(-t / .07)) / SR) * np.where(t < .13, 1, np.exp(-(t - .13) / .09))
        k = filt(np.tanh(1.4 * k) / np.tanh(1.4), 'lowpass', 700) * soft(len(t), .004, .05)
        self.beats = np.arange(0, self.FRAMES - 20 if until is None else until, self.beat)
        for f in self.beats:
            self.put('kick', k, f, gain)

    def tone(self, m, seconds, bright, rise, fall, apart=0.):
        n = int((seconds + fall) * SR)
        t = np.arange(n) / SR
        y = sum(np.sin(2 * np.pi * hz(m) * (1 + apart) * k * t + .7 * k) / k ** (2.2 - .9 * bright) * np.exp(-t * k * (3 - 2.4 * bright)) for k in range(1, 14) if hz(m) * k < 7000)
        return y * soft(n, rise, fall)

    def bass(self, steps=(1, 2, 3), gain=-12, seconds=.1):
        for s in range(int(self.FRAMES / self.step) - 6):
            f = s * self.step
            if s % 4 in steps:
                self.put('bass', np.tanh(self.tone(self.now(f)[1], seconds, self.at(f), .012, .05)), f, gain + (3 if s % 4 == 2 else 0))

    def pad(self, gain=-28):
        """The chord, held, many slightly wrong sines. It is always there, so nothing is ever empty."""
        ends = [c[0] for c in self.song[1:]] + [self.FRAMES + 45]
        for (a, _, notes), b in zip(self.song, ends):
            n = int(((b - a) / FPS + .7) * SR)
            t = np.arange(n) / SR
            for k, m in enumerate(notes):
                for side in (-1, 1):
                    y = sum(np.sin(2 * np.pi * hz(m) * (1 + side * .0013 * (k + 1)) * h * t + self.rng.uniform(0, 6)) / h ** 1.7 for h in range(1, 7))
                    self.put('pad', y * soft(n, .05 if a == 0 else .35, .6), a - (0 if a == 0 else 5), gain, side * (.35 + .15 * k), wet=-4)

    def chord(self, steps=(3, 10), gain=-17, seconds=.16, echo=3):
        """Short, and it breathes in for 50 ms. Its echo gets darker."""
        for b in self.bars():
            for s in steps:
                f = b * self.bar + s * self.step
                if f > self.FRAMES - 24: continue
                notes = self.now(f)[2]
                x = sum(self.tone(m, seconds, self.at(f), .05, .2) for m in notes) / len(notes)
                for n in range(echo + 1):
                    self.put('chord', filt(x, 'lowpass', 3200 * .7 ** n), f + 3 * self.step * n, gain - 5.5 * n, (0, -.7, .7, -.4)[n % 4], wet=-6)

    def figure(self, order, step=2, gain=-20, up=12):
        """The part somebody remembers: single notes of the chord, one every `step` sixteenths."""
        for i in range(int(self.FRAMES / (step * self.step)) - 3):
            which = order[i % len(order)]
            if which is None: continue
            f = i * step * self.step
            notes = self.now(f)[2]
            self.put('figure', filt(self.tone(notes[which % len(notes)] + up, .16, self.at(f), .03, .3), 'lowpass', 2600), f, gain, (-.5, .5)[i % 2], wet=-3)

    def hats(self, gain=-34):
        for s in range(int(self.FRAMES / self.step) - 6):
            n = int(.12 * SR)
            x = filt(filt(self.rng.standard_normal(n), 'highpass', 6500), 'lowpass', 9000) * np.exp(-np.arange(n) / SR / .03) * soft(n, .004, .01)
            self.put('hats', x, s * self.step, gain + (6 if s % 4 == 2 else 0), (-.3, .3)[s % 2])

    def write(self, out, desk=None):
        from pyloudnorm import Meter
        make_room = np.ones(self.M)
        u = np.arange(int(.45 * SR)) / SR
        dip = 1 - .85 * np.exp(-np.maximum(u - .03, 0) / .1)
        for f in getattr(self, 'beats', []):
            i = int(f * self.F)
            make_room[i:i + len(dip)] = np.minimum(make_room[i:i + len(dip)], dip)
        h = np.hanning(1200)
        make_room = np.convolve(np.r_[make_room[600:], np.ones(600)], h / h.sum(), 'same')[:, None]
        o = self.how[:, None]
        for k in ('pad', 'chord', 'figure'):
            self.bus[k] = filt(self.bus[k], 'lowpass', 600) * (1 - o) + filt(self.bus[k], 'lowpass', 3600) * o
        t = np.arange(int(3 * SR)) / SR
        r = np.random.default_rng(3)
        room = filt(filt(r.standard_normal((len(t), 2)), 'lowpass', 2600), 'highpass', 200) * (np.exp(-6.9 * t / 2.6) * (1 - np.exp(-t / .02)))[:, None]
        wet = fftconvolve(self.hall, room / np.sqrt((room ** 2).sum(0).mean()), axes=0)[:self.M]
        level = {'kick': -3, 'bass': 0, 'pad': 0, 'chord': 7, 'figure': 6, 'hats': 6, 'hall': -3, **(desk or {})}
        step_back = {'bass': 1, 'pad': .7, 'chord': .4, 'figure': .3}
        mix = sum(x * db(level[k]) * (1 - step_back.get(k, 0) * (1 - make_room)) for k, x in self.bus.items()) + wet * db(level['hall']) * (1 - .5 * (1 - make_room))
        low = filt(mix, 'lowpass', 120)
        side = (low[:, :1] - low[:, 1:]) / 2
        mix = (mix + np.concatenate([-side, side], 1))[:self.N]                      # the bottom stands in the middle
        mix = filt(mix, 'highpass', 28)
        mix[:480] *= np.linspace(0, 1, 480)[:, None]
        k = int(min(1.1, self.FRAMES / FPS / 8) * SR)
        mix[-k:] *= (np.cos(np.linspace(0, np.pi / 2, k)) ** 1.3)[:, None]
        for _ in range(3):
            mix *= db(-14 - Meter(SR).integrated_loudness(mix))
            top, a = db(-4), np.abs(mix)
            mix = np.where(a < top * .7, mix, np.sign(mix) * top * (.7 + .3 * np.tanh((a / top - .7) / .3)))
        import soundfile as sf
        Path(out).parent.mkdir(parents=True, exist_ok=True)
        sf.write(out, mix, SR, subtype='PCM_24')
        print(f'{out}: {len(mix) / SR:.2f} s, {Meter(SR).integrated_loudness(mix):.1f} LUFS, peak {20 * np.log10(np.abs(mix).max()):.1f} dB')
