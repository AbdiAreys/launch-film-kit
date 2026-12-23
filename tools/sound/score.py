# /// script
# requires-python = ">=3.10"
# dependencies = ["numpy>=1.26", "scipy>=1.11"]
# ///
"""Render a score from a JSON arrangement, with CC0 recordings: the way to a soundtrack with no key and no licence.

  uv run tools/sound/score.py films/hourfold/sound/score.json out/hourfold/sound/score.wav --events out/hourfold/events.json
      --stems     also write every track on its own, in a stems folder beside the output

THE ARRANGEMENT (see films/hourfold/sound/score.json for a whole one)

{
  "bpm": 100, "bars": 21, "seed": 7,
  "swing": 0.14,                        how late every second 16th is, as a part of a 16th (0 straight, 0.33 triplet)
  "chords":   {"3": "Dm9", "10": "Gm9 C9sus"},          the chord of each bar; several share the bar evenly
  "voicings": {"Dm9": "D2 : F3 A3 C4 E4"},              bass note : the notes above it, low to high
  "kick": "kick",                       the track that pushes the others down (see duck)

  "tracks": {
    "keys": {
      "instrument": "epiano",           a name in assets/samples/instruments.json
      "gain": -8, "pan": 0.1, "width": 0.8,             dB, -1 to 1, 0 mono to 1 as recorded
      "eq": ["hp 120", "bell 300 -3 1", "high 7000 2"], filters in words: hp lp bell low high, then Hz, dB, Q
      "widen": 0.4,                     spreads a narrow recording above 400 Hz; nothing is lost in mono
      "drive": 4,                       tape warmth, dB
      "clip": 2,                        round off this many dB of the sharpest peaks: louder, and no spikes in the mix
      "sends": {"studio": -11, "room": -16, "plate": -20, "echo": -24},      studio is short and dry, plate is long
      "duck": 3,                        dB the kick pushes this track down
      "late": 8,                        ms behind the beat on purpose (negative: ahead)
      "human": [6, 0.08],               loose timing in ms and loose velocity (0 to 1); both wander, as a player does
      "accent": 0.05,                   how much harder the strong beats are played
      "velocity": 0.7,                  how hard it is played when a note does not say
      "tremolo": ["1/8", 0.3],          left-right movement: note length and depth
      "wow": 5,                         tape pitch drift, cents
      "roll": 14,                       ms between the notes of a chord, in the order they are written: a strum. Written low
                                        to high it is a down stroke, high to low an up stroke
      "play": {
        "3":    "F4/3 D5/3 C5/4 A4/2 C5/4",            one bar
        "4-7":  ["@/6 ./2 @/8", "@/3 @/13"],           bars 4 to 7 take these in turn
        "8":    "X.....x...x....."                      a grid, for drums
      },
      "on": {"sign.dot": "[F2 C3 A3 G4]/40!"}          a note on a picture event, whatever the beat
    }
  },

  A bar is written one of two ways.
    Notes:  what/length, the length in 16ths (16 to a 4/4 bar; the lengths must fill the bar).
            F4  one note        [F3 A3 C4]  several        .  a rest
            A2>Ab2  a note that slides to another, the way a bass player leans on a string
            @  the bar's chord  @1 @2 ...  its first, second ... voice     R  its bass note   R+ an octave up   5  a fifth up
            After the length:  !  loud   ?  soft   *0.4  this exact velocity   ~  let it ring past its length
    Grid:   one character for each equal part of the bar (16 characters are 16ths, 12 are triplet 8ths):
            X loud   x normal   o soft   - ghost   . rest     (spaces and | are ignored)

  "rides": [                            anything that moves: points are [where, value], a straight line between them
    {"track": "keys", "what": "lowpass", "points": [["5:1", 9000], ["6:1", 700]]}],
      what: gain (dB), lowpass, highpass (Hz), send.plate ... (dB, added to the send);  track: a name, a list, or "all"
  "swells": [{"into": "3:1", "instrument": "felt-piano", "play": "[D3 A3 E4]", "beats": 2, "gain": -14}],
      a chord and its reverb played backwards, ending exactly where `into` says; leave `play` out and the instrument's
      own recording runs forwards instead (a drum roll, a cymbal), its last `beats` beats ending there
  "stops": [{"at": "11:1", "until": "11:3", "tail": 0.12}],
      every track is cut dead at `at`; the reverb dies over `tail` seconds (leave it out to let it ring)
  "master": {"lufs": -16, "glue": 2.5, "eq": ["high 9000 1"], "drive": 2, "breathe": 3}      breathe: dB the kick pushes
                                        the reverb down, so the low end stays clean
}

  "anchors": {"3-4": "find.lock"},  these bars are played as one block, moved so their first beat falls on the event:
                                        for a drop that belongs to a thing landing a few frames after the cut. Leave the
                                        end of the block empty, or the next bar starts on top of it

Places are "bar:beat" ("12:1", "12:3.5") or a picture event's id ("sign.dot"), read from --events.
The same JSON always renders the same audio: every random choice comes from the seed and the track's name.
"""
import argparse
import concurrent.futures as cf
import fnmatch
import json
import re
import sys
from pathlib import Path

import numpy as np
from scipy import ndimage, signal

from audio import REPO, SR, band, db, decode, drive, encode, eq, lin, loudness, midi, rms_env, rng_for
import synth

SAMPLES = REPO / 'assets' / 'samples'
GRID = {'X': 1.0, 'x': 0.74, 'o': 0.5, '-': 0.26}
VEL_RANGE = 26.0                                  # dB between the softest and the hardest note


# ---------------------------------------------------------------- instruments
class Slide(float):
    """A note that starts at one pitch and ends at another."""

    def __new__(cls, start, to):
        n = super().__new__(cls, start)
        n.to = float(to)
        return n


def bend(x, semitones, seconds):
    """The recording's pitch moved by `semitones` while it sounds: it speaks first, the finger slides, and it stays."""
    t = np.arange(len(x)) / SR
    u = np.clip((t - min(0.2, seconds * 0.3)) / 0.13, 0, 1)            # a finger moves a hand's width in an eighth of a second
    pos = np.cumsum(2 ** (semitones * u * u * (3 - 2 * u) / 12)) - 1
    pos = pos[pos < len(x) - 1]
    return np.stack([ndimage.map_coordinates(x[:, c], [pos], order=3, mode='nearest') for c in range(x.shape[1])], 1)


class Samples:
    """The recordings in assets/samples, decoded once, every one levelled to the same loudness."""

    def __init__(self):
        self.index = json.loads((SAMPLES / 'index.json').read_text(encoding='utf-8'))
        self.kits = {k: v for k, v in json.loads((SAMPLES / 'instruments.json').read_text(encoding='utf-8')).items()
                     if not k.startswith('_')}
        self.audio, self.shifted = {}, {}

    def names(self, pattern):
        got = sorted(n for n in self.index if fnmatch.fnmatch(n, pattern))
        if not got:
            raise SystemExit(f'no sample matches {pattern!r} in assets/samples')
        return got

    def preload(self, kits):
        pats = {layer['samples'] for k in kits for layer in [*self.kits[k].get('layers', []), *([self.kits[k]['off']] if 'off' in self.kits[k] else [])]}
        need = sorted({n for p in pats for n in self.names(p)} - set(self.audio))
        with cf.ThreadPoolExecutor(8) as ex:
            for n, x in zip(need, ex.map(lambda n: decode(SAMPLES / f'{n}.flac', 2), need)):
                self.audio[n] = x * lin(-20 - self.index[n]['loud_db'])

    def at_pitch(self, name, semitones):
        """The recording moved by `semitones`, by cubic resampling."""
        key = (name, round(semitones, 3))
        if key not in self.shifted:
            x = self.audio[name]
            r = 2 ** (semitones / 12)
            if abs(r - 1) > 1e-5:
                if r > 1.02:                        # going up folds the top octave back down: take it out first
                    x = band(x, hi=SR / 2 / r * 0.9, order=6)
                pos = np.arange(int((len(x) - 1) / r)) * r
                x = np.stack([ndimage.map_coordinates(x[:, c], [pos], order=3, mode='nearest') for c in (0, 1)], 1)
            self.shifted[key] = x
        return self.shifted[key]


def brightness(x, vel, dark):
    """Softer is darker: one recording covers a whole velocity range."""
    f = dark[0] * (dark[1] / dark[0]) ** float(np.clip(vel, 0, 1))
    return eq(x, [f'lp {f:.0f} 0.6'])


def freeze(x, n, rng, win=12288):
    """Hold one moment of a recording for n samples: overlapping frames with its spectrum and random phases. It has the
    colour of the instrument and no loop to hear."""
    hop = win // 2
    w = np.hanning(win + 1)[:win]
    out = np.zeros((n + 2 * win, 2))
    hi = max(1, len(x) - win)
    for s in range(0, n + win, hop):
        p = int(rng.integers(0, hi))
        seg = x[p:p + win].mean(1)
        seg = np.pad(seg, (0, win - len(seg)))
        mag = np.abs(np.fft.rfft(seg * w))
        for c in (0, 1):
            ph = np.exp(2j * np.pi * rng.random(len(mag)))
            out[s:s + win, c] += np.fft.irfft(mag * ph, win) * w
    out = out[hop:hop + n]
    return out * lin(-20) / (np.sqrt(np.mean(out ** 2)) + 1e-9)


class Player:
    """Plays one track's instrument: picks recordings, never the same one twice running, and shapes each note."""

    def __init__(self, bank, kit_name, rng):
        if kit_name not in bank.kits:
            raise SystemExit(f'no instrument {kit_name!r}. There are: {", ".join(sorted(bank.kits))}')
        self.bank, self.kit, self.rng, self.last = bank, bank.kits[kit_name], rng, {}

    def _pick(self, i, names, note):
        idx = self.bank.index
        if note is None:
            pool = names
        else:
            order = sorted(names, key=lambda n: abs(idx[n]['midi'] - note))
            near = abs(idx[order[0]]['midi'] - note)
            pool = [n for n in order if abs(idx[n]['midi'] - note) <= max(near + 1.3, 1.6)][:3]
        prev = self.last.get((i, note))
        fresh = [n for n in pool if n != prev] or pool
        got = fresh[0] if note is not None else fresh[int(self.rng.integers(len(fresh)))]
        self.last[(i, note)] = got
        return got

    def note(self, note, seconds, vel, ring):
        """One note as (samples, 2). `seconds` is how long it is held; None plays a hit to its natural end."""
        kit, out = self.kit, None
        if kit.get('kind') == 'synth':
            y = synth.play(kit, note, seconds, vel, ring, self.rng)
            return eq(y, kit.get('eq')) * lin(-(1 - np.clip(vel, 0, 1.15)) * kit.get('range', VEL_RANGE))
        lo, hi = kit.get('velocity_layers', [0, 1])
        for i, layer in enumerate(kit['layers']):
            lo_v, hi_v = layer.get('zone', (-9, 9))     # recorded at this dynamic: the only layer heard there
            if not lo_v <= vel < hi_v:
                continue
            names = self.bank.names(layer['samples'])
            g = layer.get('gain', 0)
            if 'when' in layer:                     # crossfade layers recorded soft and hard
                mix = float(np.clip((vel - lo) / (hi - lo), 0, 1))
                part = np.cos(mix * np.pi / 2) if layer['when'] == 'soft' else np.sin(mix * np.pi / 2)
                if part < 0.02:
                    continue
                g += float(db(part))
            pitched = note is not None and not layer.get('fixed')
            name = self._pick(i, names, note if pitched else None)
            cents = self.rng.normal(0, kit.get('cents', 3)) / 100
            shift = (note - self.bank.index[name]['midi'] if pitched else 0) + layer.get('tune', 0)
            if kit.get('kind') == 'pad':
                x = self.bank.at_pitch(name, shift)
                a, r = kit.get('attack', 0.6), kit.get('release', 0.8)
                n = int((seconds + r) * SR)
                x = freeze(x, n, self.rng)
                t = np.arange(n) / SR
                e = np.minimum(1, t / a) * np.clip((seconds + r - t) / r, 0, 1)
                x = x * (np.sin(e * np.pi / 2) ** 2)[:, None]
            else:
                x = self.bank.at_pitch(name, shift + cents)
                if pitched and isinstance(note, Slide) and seconds:
                    x = bend(x, note.to - note, seconds)
                x = x[int(abs(self.rng.normal(0, 0.5)) * kit.get('slip', 0) / 1000 * SR):].copy()
                if 'length' in layer:
                    x = x[:int(layer['length'] * 4 * SR)]
                    x *= np.exp(-np.arange(len(x)) / SR / layer['length'])[:, None]
                if seconds is not None and not ring:
                    k = int(seconds * SR)
                    rel = kit.get('release', 0.12)
                    if k < len(x):
                        x = x[:k + int(5 * rel * SR)]
                        x[k:] *= np.exp(-np.arange(len(x) - k) / SR / rel)[:, None]
                if 'attack' in kit:
                    na = min(len(x), int(kit['attack'] * SR))
                    x[:na] *= (np.sin(np.linspace(0, np.pi / 2, na)) ** 2)[:, None]
                if 'bow' in kit and seconds:            # a bowed note grows into its middle and lets go
                    u = np.minimum(np.arange(len(x)) / SR / seconds, 1)
                    x *= lin(-kit['bow'] * (1 - np.sin(np.pi * u ** 0.8) ** 0.7))[:, None]
                nf = min(len(x), 480)
                x[-nf:] *= np.linspace(1, 0, nf)[:, None]
            x = eq(x, layer.get('eq')) * lin(g)
            if out is None:
                out = x
            else:
                if len(x) > len(out):
                    out, x = x, out
                out = out.copy()
                out[:len(x)] += x
        if kit.get('vary'):                             # no two strokes land on the same spot of the bar or the string
            out = eq(out, [f"bell {self.rng.uniform(1800, 3200):.0f} {self.rng.uniform(-1, 1) * kit['vary']:.2f} 0.8"])
        if kit.get('dark'):
            out = brightness(out, vel, kit['dark'])
        if kit.get('soft') and vel < 0.5:               # a light stroke has no edge
            na = max(2, int(kit['soft'] * (0.5 - vel) * 2 / 1000 * SR))
            out = out.copy()
            out[:na] *= (np.sin(np.linspace(0, np.pi / 2, na)) ** 2)[:len(out), None]
        if 'off' in kit and seconds is not None and not ring:
            up = self.bank.audio[self._pick('off', self.bank.names(kit['off']['samples']), None)] * lin(kit['off'].get('gain', -18))
            k = int(seconds * SR)
            if k + len(up) > len(out):
                out = np.vstack([out, np.zeros((k + len(up) - len(out), 2))])
            out[k:k + len(up)] += up
        return out * lin(-(1 - np.clip(vel, 0, 1.15)) * kit.get('range', VEL_RANGE))


# ---------------------------------------------------------------- reading the arrangement
class Arrangement:
    def __init__(self, doc, events):
        self.doc, self.events = doc, events
        self.beat = 60 / doc['bpm']
        self.step = self.beat / 4
        self.bar = self.beat * 4
        self.bars = doc['bars']
        self.seconds = self.bar * self.bars
        self.swing = doc.get('swing', 0.0)
        self.voicings = {}
        for name, v in doc.get('voicings', {}).items():
            low, _, high = v.partition(':')
            self.voicings[name] = (midi(low.strip()), [midi(n) for n in high.split()])
        self.chords = {}
        for key, v in doc.get('chords', {}).items():
            for b in self.bar_range(key):
                self.chords[b] = v.split()
                for c in self.chords[b]:
                    if c not in self.voicings:
                        raise SystemExit(f'chord {c!r} in bar {b} has no voicing')
        self.moved = {b: self.seconds_at(v) - (self.bar_range(k)[0] - 1) * self.bar
                      for k, v in doc.get('anchors', {}).items() for b in self.bar_range(k)}

    @staticmethod
    def bar_range(key):
        a, _, b = key.partition('-')
        return range(int(a), int(b or a) + 1)

    def seconds_at(self, place):
        """'12:3.5' or a picture event's id, in seconds."""
        if isinstance(place, (int, float)):
            raise SystemExit(f'{place!r}: write a place as "bar:beat" or an event id')
        m = re.fullmatch(r'(\d+):([\d.]+)', place)
        if m:
            return (int(m[1]) - 1) * self.bar + (float(m[2]) - 1) * self.beat
        if place not in self.events.get('events', {}):
            raise SystemExit(f'no picture event {place!r}' + ('' if self.events else ' (pass --events)'))
        return self.events['events'][place] / self.events['fps']

    def swung(self, step):
        """Where a step (in 16ths) falls once every second 16th is late."""
        if abs(step * 4 - round(step * 4)) > 1e-6:     # triplets are already as late as swing can get
            return step
        pair, r = divmod(step, 2)
        s = self.swing
        return pair * 2 + (r * (1 + s) if r <= 1 else 1 + s + (r - 1) * (1 - s))

    def chord_at(self, bar, step):
        got = self.chords.get(bar)
        if not got:
            raise SystemExit(f'bar {bar} uses the chord but "chords" does not name one for it')
        return self.voicings[got[min(len(got) - 1, int(step / 16 * len(got)))]]

    def pitches(self, what, bar, step):
        out = []
        for w in what.strip('[]').split():
            if '>' in w:
                a, b = w.split('>')
                out.append(Slide(midi(a), midi(b)))
            elif w == '@':
                out += self.chord_at(bar, step)[1]
            elif re.fullmatch(r'@\d', w):
                v = self.chord_at(bar, step)[1]
                k = int(w[1]) - 1
                out.append(v[k % len(v)] + 12 * (k // len(v)))
            elif w in ('R', 'R+', '5'):
                out.append(self.chord_at(bar, step)[0] + {'R': 0, 'R+': 12, '5': 7}[w])
            else:
                out.append(midi(w))
        return out

    def parse(self, text, bar, where):
        """One bar of a pattern as (step, length in steps, pitches or None for a hit, velocity or None, ring)."""
        flat = re.sub(r'[\s|]', '', text)
        if re.fullmatch(r'[Xxo\-.]+', flat):
            size = 16 / len(flat)
            return [(i * size, None, None, GRID[c], True) for i, c in enumerate(flat) if c != '.']
        out, step = [], 0.0
        for tok in re.findall(r'\[[^\]]*\]\S*|\S+', text):
            m = re.fullmatch(r'(\[[^\]]+\]|[^/\s]+)/([\d.]+)([!?~]*)(?:\*([\d.]+))?(~?)', tok)
            if not m:
                raise SystemExit(f'{where}: cannot read {tok!r} (expected what/length, like F4/3 or [F3 A3]/8!)')
            length = float(m[2])
            if m[1] != '.':
                vel = float(m[4]) if m[4] else 'loud' if '!' in m[3] else 'soft' if '?' in m[3] else None
                hit = m[1] == 'x'
                out.append((step, length, None if hit else self.pitches(m[1], bar, step), vel, '~' in m[3] + m[5]))
            step += length
        if bar and abs(step - 16) > 1e-6:
            raise SystemExit(f'{where}: the lengths add up to {step:g} sixteenths, a bar has 16: {text!r}')
        return out

    def notes(self, name, t):
        """Every note of a track: (seconds, held seconds, pitches, velocity, ring)."""
        rng = rng_for(self.doc.get('seed', 1), name, 'feel')
        ms, dv = t.get('human', [5, 0.06])
        base = t.get('velocity', 0.7)
        out, drift = [], [0.0, 0.0]                    # a player leans ahead or behind for a while, not note by note

        def add(at, length, pitches, vel, ring, loose=True, moved=0.0):
            at += moved
            if not out or at - out[-1][0] > 0.01:
                drift[0] = 0.82 * drift[0] + 0.57 * rng.normal(0, 1)
                drift[1] = 0.75 * drift[1] + 0.66 * rng.normal(0, 1)
            v = {'loud': min(1, base + 0.22), 'soft': base - 0.25, None: base}.get(vel, vel)
            v = v * (base / 0.74) if pitches is None and not isinstance(vel, str) and vel is not None else v
            if loose:                                   # the beat carries weight, the notes between it do not
                place = (at - moved) / self.step % 16
                v += t.get('accent', 0.05) * (1 if place < 0.5 else 0.5 if abs(place - 8) < 0.5 else 0 if place % 4 < 0.5 else -0.6 if round(place) % 2 == 0 else -1.2)
            v = float(np.clip(v + dv * (0.6 * rng.normal(0, 1) + 0.7 * drift[1]) * (0.4 if vel == 1.0 else 1), 0.05, 1.1))
            slip = np.clip(ms * (0.5 * rng.normal(0, 1) + 0.85 * drift[0]), -2.2 * ms, 2.2 * ms) if loose else 0
            out.append((max(0, at + (slip + (t.get('late', 0) if loose else 0)) / 1000), length, pitches, v, ring))

        play = t.get('play', {})
        if 'like' in t:                              # the same part as another track, on another instrument
            play = {**self.doc['tracks'][t['like']].get('play', {}), **play}
        seen = {}
        for key, pats in play.items():
            pats = [pats] if isinstance(pats, str) else pats
            for i, bar in enumerate(self.bar_range(key)):
                if bar in seen and '-' in key:
                    raise SystemExit(f'{name}: bar {bar} is written twice ({seen[bar]} and {key})')
                seen[bar] = key
                for step, length, pitches, vel, ring in self.parse(pats[i % len(pats)], bar, f'{name}, bar {bar}'):
                    at = (bar - 1) * self.bar + self.swung(step) * self.step
                    if pitches and 'octave' in t:
                        pitches = [Slide(p + 12 * t['octave'], p.to + 12 * t['octave']) if isinstance(p, Slide) else p + 12 * t['octave'] for p in pitches]
                    add(at, None if length is None else length * self.step, pitches, vel, ring, moved=self.moved.get(bar, 0.0))
        for place, text in t.get('on', {}).items():
            for _, length, pitches, vel, ring in self.parse(text, 0, f'{name}, on {place}'):
                add(self.seconds_at(place), length * self.step, pitches, vel, ring, loose=False)
        return sorted(out, key=lambda n: n[0])


# ---------------------------------------------------------------- space and movement
def studio(rng):
    """A small wooden room, 6 by 5 by 3 metres: every reflection of the first tenth of a second where the walls would put
    it, at two microphones, then a tail that is gone in half a second. Short enough to hear as a place and not as reverb."""
    size, src = np.array([6.3, 4.7, 2.9]), np.array([2.2, 3.1, 1.2])
    n = int(0.62 * SR)
    by_order = np.zeros((7, n, 2))
    for c, mic in enumerate((np.array([3.55, 1.2, 1.5]), np.array([4.15, 1.3, 1.5]))):
        for i in np.ndindex(7, 7, 7):
            k = np.array(i) - 3
            at = np.where(k % 2 == 0, k * size + src, (k + 1) * size - src)
            order, d = int(np.abs(k).sum()), float(np.linalg.norm(at - mic))
            if 0 < order < 7 and d / 343 < 0.12:
                by_order[order, int((d - 1.9) / 343 * SR) + int(rng.integers(0, 20)), c] += 0.8 ** order / d * rng.choice([-1, 1])
    ir = sum(eq(by_order[o], [f'lp {11000 * 0.72 ** o:.0f}']) for o in range(1, 7))
    t = np.arange(n) / SR
    tail = np.zeros((n, 2))
    for f, rt in [(250, 0.5), (500, 0.5), (1000, 0.46), (2000, 0.4), (4000, 0.3), (8000, 0.2)]:
        b = band(rng.standard_normal((n, 2)), lo=f / 1.41, hi=f * 1.41, order=3)
        tail += b / b.std() * np.exp(-6.9 * t / rt)[:, None]
    tail *= (1 - np.exp(-t / 0.018))[:, None]
    ir = ir / np.sqrt((ir ** 2).sum()) + 0.75 * tail / np.sqrt((tail ** 2).sum())
    ir = eq(ir, ['hp 220', 'lp 6500'])
    ir = np.vstack([np.zeros((int(0.012 * SR), 2)), ir])
    return ir / np.sqrt((ir ** 2).sum() / 2)


def impulse(kind, rng):
    """A room made from scratch: noise in octave bands that each die at their own speed, plus early reflections."""
    if kind == 'studio':
        return studio(rng)
    long = {'plate': 2.4, 'room': 1.1}[kind]
    t60 = {'plate': [(250, 1.5), (500, 1.9), (1000, 1.8), (2000, 1.5), (4000, 1.1), (8000, 0.7), (14000, 0.4)],
           'room': [(125, 0.7), (250, 0.75), (500, 0.7), (1000, 0.6), (2000, 0.5), (4000, 0.38), (8000, 0.24)]}[kind]
    n = int(long * SR)
    t = np.arange(n) / SR
    ir = np.zeros((n, 2))
    for f, rt in t60:
        b = band(rng.standard_normal((n, 2)), lo=f / 1.41, hi=f * 1.41, order=3)
        ir += b / b.std() * np.exp(-6.9 * t / rt)[:, None] * (0.8 if f >= 8000 else 1)
    build = {'plate': 0.012, 'room': 0.004}[kind]
    ir *= (1 - np.exp(-t / build))[:, None]
    if kind == 'room':
        for _ in range(14):
            d, g = rng.uniform(0.004, 0.042), rng.uniform(0.3, 1.0)
            ir[int(d * SR), int(rng.integers(2))] += 26 * g * np.exp(-d / 0.02) * rng.choice([-1, 1])
    mid, side = ir.mean(1), (ir[:, 0] - ir[:, 1]) / 2
    ir = np.stack([mid + side * 0.9, mid - side * 0.9], 1)
    ir = eq(ir, ['hp 220', 'lp 9000'] if kind == 'plate' else ['hp 150', 'lp 7500'])
    ir = np.vstack([np.zeros((int(0.018 * SR) if kind == 'plate' else int(0.006 * SR), 2)), ir])
    return ir / np.sqrt((ir ** 2).sum() / 2)


def echo(x, beat):
    """Dotted 8ths bouncing left and right, each repeat darker."""
    out = np.zeros_like(x)
    d = int(0.75 * beat * SR)
    src = x.mean(1)
    for k in range(1, 6):
        src = eq(src, [f'lp {4200 / k ** 0.4:.0f}', 'hp 260'])
        if k * d >= len(x):
            break
        pan = 0.75 if k % 2 else 0.25
        tap = src[:len(x) - k * d] * lin(-5.5 * (k - 1))
        out[k * d:, 0] += tap * np.cos(pan * np.pi / 2)
        out[k * d:, 1] += tap * np.sin(pan * np.pi / 2)
    return out


def convolve(x, ir):
    return signal.fftconvolve(x, ir, axes=0)[:len(x)]


def moving_filter(x, low=None, high=None, win=2048):
    """A low-pass or high-pass whose frequency is a curve over time (Hz per sample)."""
    hop = win // 4
    n = len(x)
    pad = np.vstack([np.zeros((win, 2)), x, np.zeros((win, 2))])
    out, w = np.zeros_like(pad), np.hanning(win + 1)[:win]
    f = np.fft.rfftfreq(win, 1 / SR)
    for s in range(0, len(pad) - win, hop):
        i = int(np.clip(s - win // 2, 0, n - 1))
        H = np.ones_like(f)
        if low is not None and low[i] < 19000:
            H = H / np.sqrt(1 + (f / low[i]) ** 5)
        if high is not None and high[i] > 25:
            H = H / np.sqrt(1 + (high[i] / np.maximum(f, 1)) ** 4)
        out[s:s + win] += np.fft.irfft(np.fft.rfft(pad[s:s + win] * w[:, None], axis=0) * H[:, None], win, axis=0) * w[:, None]
    return out[win:win + n] / 1.5


def round_peaks(x, amount_db):
    """Everything within twice `amount_db` of the highest peaks is bent over, at most `amount_db` at the very top."""
    if not amount_db:
        return x
    up = signal.resample_poly(x, 4, 1, axis=0)
    m = np.abs(up).max(1)
    top = np.percentile(m[m > 1e-4], 99.97) if (m > 1e-4).any() else 1.0
    knee = top * lin(-2 * amount_db)
    room = top * lin(-amount_db) - knee
    over = np.maximum(m - knee, 0)
    g = np.where(over > 0, (knee + room * np.tanh(over / room)) / np.maximum(m, 1e-9), 1.0)
    return signal.resample_poly(up * g[:, None], 1, 4, axis=0)[:len(x)]


def glue(x, amount_db, beat):
    """Bus compression at 2:1: slow enough to let the drums through, back up within a beat. Aims at `amount_db` of
    gain reduction on the loud parts."""
    if not amount_db:
        return x
    side = eq(x, ['hp 110'])                        # the bass does not drive it
    env = rms_env(side, 12)[::48]                   # at 1 kHz
    lev = 20 * np.log10(env + 1e-6)
    thr = np.percentile(lev, 92) - 2 * amount_db
    want = -np.maximum(lev - thr, 0) / 2
    up, down = 1 - np.exp(-1 / 25), 1 - np.exp(-1 / (beat * 1000 * 0.35))
    g, cur = np.empty_like(want), 0.0
    for i, w in enumerate(want):
        cur += (w - cur) * (up if w < cur else down)
        g[i] = cur
    return x * lin(np.interp(np.arange(len(x)), np.arange(len(g)) * 48, g))[:, None]


# ---------------------------------------------------------------- rendering
class Renderer:
    def __init__(self, arr, stems=None):
        self.a, self.stems = arr, stems
        self.n = int(round(arr.seconds * SR))
        self.bank = Samples()
        kits = [t['instrument'] for t in arr.doc['tracks'].values()]
        kits += [s['instrument'] for s in arr.doc.get('swells', [])]
        for k in kits:
            if k not in self.bank.kits:
                raise SystemExit(f'no instrument {k!r}. There are: {", ".join(sorted(self.bank.kits))}')
        self.bank.preload(set(kits))
        seed = arr.doc.get('seed', 1)
        self.rooms = {k: impulse(k, rng_for(seed, k)) for k in ('plate', 'room', 'studio')}
        self.notes = {k: arr.notes(k, t) for k, t in arr.doc['tracks'].items()}

    def curve(self, points, what):
        t = [self.a.seconds_at(p) * SR for p, _ in points]
        v = np.array([float(x) for _, x in points])
        if any(b < a for a, b in zip(t, t[1:])):
            raise SystemExit(f'ride on {what}: the points are not in order: {points}')
        i = np.arange(self.n)
        return np.exp(np.interp(i, t, np.log(v))) if 'pass' in what else np.interp(i, t, v)

    def rides(self, track, what):
        for r in self.a.doc.get('rides', []):
            names = r['track'] if isinstance(r['track'], list) else [r['track']]
            if (track in names or (names == ['all'])) and r['what'] == what:
                yield self.curve(r['points'], what)

    def duck(self):
        """How far the kick pushes: 0 to 1 over the film."""
        g = np.zeros(self.n)
        shape = np.concatenate([np.linspace(0, 1, int(0.004 * SR)), np.ones(int(0.035 * SR)),
                                np.cos(np.linspace(0, np.pi / 2, int(0.17 * SR))) ** 2])
        for at, _, _, v, _ in self.notes.get(self.a.doc.get('kick', 'kick'), []):
            s = max(0, int((at - 0.003) * SR))
            m = min(len(shape), self.n - s)
            g[s:s + m] = np.maximum(g[s:s + m], shape[:m] * min(1, v))
        return g

    def track(self, name, t, duck):
        rng = rng_for(self.a.doc.get('seed', 1), name, 'sound')
        who = Player(self.bank, t['instrument'], rng)
        x = np.zeros((self.n, 2))
        for at, length, pitches, vel, ring in self.notes[name]:
            s = int(at * SR)
            chord = pitches or [None]
            for k, p in enumerate(chord):
                y = who.note(p, length, vel * (1 if k in (0, len(chord) - 1) else 0.93), ring)
                o = s + int((abs(rng.normal(0, t.get('strum', 3))) * (k > 0) + k * t.get('roll', 0)) / 1000 * SR)
                if p is not None and t.get('spread'):      # low notes to the left, high to the right, as at the keys
                    pan = np.clip((p - 64) / 24, -1, 1) * t['spread']
                    y = y * np.array([np.sqrt(1 - max(0, pan)), np.sqrt(1 + min(0, pan))])
                m = min(len(y), self.n - o)
                if m > 0:
                    x[o:o + m] += y[:m]
        x = round_peaks(drive(eq(x, t.get('eq')), t.get('drive', 0)), t.get('clip', 0))
        if t.get('wow'):
            i = np.arange(self.n) / SR
            cents = sum(a * np.sin(2 * np.pi * f * i + p) for f, a, p in
                        ((0.55, .6, rng.uniform(0, 6)), (1.3, .3, rng.uniform(0, 6)), (6.1, .1, rng.uniform(0, 6))))
            pos = np.arange(self.n) + np.cumsum(2 ** (cents * t['wow'] / 1200) - 1)
            x = np.stack([ndimage.map_coordinates(x[:, c], [pos], order=3, mode='nearest') for c in (0, 1)], 1)
        mid, side = x.mean(1), (x[:, 0] - x[:, 1]) / 2 * t.get('width', 1)
        if t.get('widen'):
            late = np.concatenate([np.zeros(int(0.011 * SR)), mid])[:self.n]
            side = side + eq(late, ['hp 400']) * t['widen']
        x = np.stack([mid + side, mid - side], 1)
        pan = np.full(self.n, float(t.get('pan', 0)))
        if t.get('tremolo'):
            num, den = t['tremolo'][0].split('/')
            rate = 1 / (self.a.beat * 4 * int(num) / int(den)) / 2
            pan += t['tremolo'][1] * np.sin(2 * np.pi * rate * np.arange(self.n) / SR)
        ang = (np.clip(pan, -1, 1) + 1) * np.pi / 4
        x *= np.stack([np.cos(ang), np.sin(ang)], 1) * np.sqrt(2)
        low, high = [next(self.rides(name, w), None) for w in ('lowpass', 'highpass')]
        if low is not None or high is not None:
            x = moving_filter(x, low, high)
        g = np.full(self.n, float(t.get('gain', 0))) - duck * t.get('duck', 0)
        for c in self.rides(name, 'gain'):
            g += c
        x *= lin(g)[:, None]
        wet = {}
        for bus, level in t.get('sends', {}).items():
            s = np.full(self.n, float(level))
            for c in self.rides(name, f'send.{bus}'):
                s += c
            wet[bus] = x * lin(s)[:, None]
        return x, wet

    def swell(self, s, k):
        """A chord with a long reverb, backwards, that stops where it says."""
        rng = rng_for(self.a.doc.get('seed', 1), 'swell', k)
        who = Player(self.bank, s['instrument'], rng)
        length = s.get('beats', 2) * self.a.beat
        end = self.a.seconds_at(s['into'])
        if 'play' not in s:
            y = who.note(None, None, s.get('velocity', 1), True)
            return self.ending_at(end, eq(y, s.get('eq'))[-int(length * SR):], s)
        y = np.zeros((int((length + 0.1) * SR), 2))
        for p in self.a.pitches(s['play'], int((end + 0.01) // self.a.bar) + 1, 0):
            z = who.note(p, 0.35, s.get('velocity', 0.7), False)[:len(y)]
            y[:len(z)] += z
        y = y * 0.5 + convolve(y, self.rooms['plate']) * 1.3
        return self.ending_at(end, eq(y, s.get('eq', ['hp 160']))[:int(length * SR)][::-1], s)

    def ending_at(self, end, y, s):
        y = y * (np.linspace(0, 1, len(y)) ** s.get('curve', 1.3))[:, None]
        y[-240:] *= np.linspace(1, 0, 240)[:, None]
        e = int((end - s.get('gap', 0.0)) * SR)
        out = np.zeros((self.n, 2))
        out[max(0, e - len(y)):e] = y[max(0, len(y) - e):] * lin(s.get('gain', -12))
        return out

    def stop_curves(self):
        """Gain for everything dry, and for the reverb, after each hard stop."""
        dry, wet = np.ones(self.n), np.ones(self.n)
        for s in self.a.doc.get('stops', []):
            a = int(self.a.seconds_at(s['at']) * SR)
            b = int(self.a.seconds_at(s['until']) * SR) if 'until' in s else self.n
            f = int(0.012 * SR)
            cut = np.concatenate([np.linspace(1, 0, f), np.zeros(max(0, b - a))])[:self.n - a + f]
            lo = max(0, a - f)
            dry[lo:lo + len(cut)] = np.minimum(dry[lo:lo + len(cut)], cut[:self.n - lo])
            if 'tail' in s:
                t = np.arange(b - a) / SR
                wet[a:b] = np.minimum(wet[a:b], np.exp(-t / s['tail'] * 2.3))
        return dry[:, None], wet[:, None]

    def render(self):
        a, doc = self.a, self.a.doc
        duck = self.duck()
        dry_cut, wet_cut = self.stop_curves()
        after = {n for s in doc.get('stops', []) for n in s.get('except', [])}
        mix = np.zeros((self.n, 2))
        sends = {b: np.zeros((self.n, 2)) for b in ('plate', 'room', 'studio', 'echo')}
        with cf.ThreadPoolExecutor(8) as ex:
            played = ex.map(lambda kv: self.track(kv[0], kv[1], duck), doc['tracks'].items())
            played = list(zip(doc['tracks'], played))
        for name, (x, wet) in played:
            keep = name in after
            x = x if keep else x * dry_cut
            mix += x
            for b, w in wet.items():
                sends[b] += w if keep else w * dry_cut
            if self.stems:
                encode(self.stems / f'{name}.wav', x)
        for k, s in enumerate(doc.get('swells', [])):
            y = self.swell(s, k)
            mix += y
            if self.stems:
                encode(self.stems / f'swell-{k + 1}.wav', y)
        sends['plate'] += echo(sends['echo'], a.beat) * lin(-9)
        back = echo(sends['echo'], a.beat)
        for b in ('plate', 'room', 'studio'):
            if sends[b].any():
                back += convolve(sends[b], self.rooms[b])
        back *= lin(-duck * doc.get('master', {}).get('breathe', 0))[:, None]
        mix += back * wet_cut
        if self.stems:
            encode(self.stems / 'reverb.wav', back * wet_cut)
        m = doc.get('master', {})
        mix = glue(mix, m.get('glue', 2), a.beat)
        mix = drive(eq(mix, m.get('eq')), m.get('drive', 0))
        mid, side = mix.mean(1), (mix[:, 0] - mix[:, 1]) / 2
        side = eq(side, ['hp2 170']) * m.get('width', 1)      # the low end stays in the middle
        mix = np.stack([mid + side, mid - side], 1)
        return mix * lin(m.get('lufs', -16) - loudness(mix)[0])


def main():
    ap = argparse.ArgumentParser(description='Render a JSON arrangement with CC0 samples (the format is at the top of this file)')
    ap.add_argument('score')
    ap.add_argument('out')
    ap.add_argument('--events', help='out/<film>/events.json, for places named by a picture event')
    ap.add_argument('--stems', action='store_true', help='also write every track on its own')
    a = ap.parse_args()
    doc = json.loads(Path(a.score).read_text(encoding='utf-8'))
    events = json.loads(Path(a.events).read_text(encoding='utf-8')) if a.events else {}
    arr = Arrangement(doc, events)
    if events and (events['bars'] != arr.bars or abs(events['bpm'] - doc['bpm']) > 1e-6):
        sys.exit(f"the score is {arr.bars} bars at {doc['bpm']}, the film is {events['bars']} at {events['bpm']}")
    out = Path(a.out)
    r = Renderer(arr, out.parent / 'stems' if a.stems else None)
    x = r.render()
    encode(out, x)
    i, tp, lra = loudness(x)
    print(f'{out}: {len(x) / SR:.3f} s, {i:.1f} LUFS, true peak {tp:.1f} dBTP, range {lra:.1f} LU, '
          f'{sum(len(v) for v in r.notes.values())} notes on {len(r.notes)} tracks')


if __name__ == '__main__':
    main()
