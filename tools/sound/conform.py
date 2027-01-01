# /// script
# requires-python = ">=3.10"
# dependencies = ["numpy>=1.26", "scipy>=1.11"]
# ///
"""Cut a piece of music to a film's bars: a generated take, a licensed track, your own recording. Nothing is stretched.

  uv run tools/sound/conform.py my-film out/my-film/sound/takes/music/take-2.mp3
      writes out/my-film/sound/bed.wav, exactly as long as the film, ready for mix.py --bed

It measures the track's tempo and downbeats (analyze.py), cuts it on them, and lays the bars on the film's bars. Where two
bars that were not neighbours meet, the cut sits a few ms before the downbeat and crosses over in 8 ms, so the hit stays
whole. Bars that were neighbours stay one piece, unless the track runs a little faster or slower than the film: then every
bar is laid on its own downbeat, and the pieces are faded to fit.

THE MAP: films/<film>/sound/conform.json. Without one, film bar 1 is the track's bar 1, and so on.

{
  "first_downbeat": 1.23,         seconds; only when analyze.py picked the wrong beat as the "one"
  "bpm": 112,                     only when analyze.py counted a swung track in threes: 74.67 where the drummer plays 112
  "map": [                        film bars, then the track's bar that the first of them comes from
    ["1", null],                  silence: what came before dies over "tail" seconds
    ["2-10", 2],                  film bars 2 to 10 are the track's 2 to 10
    ["11:1-11:2", null],          places can have a beat: the first two beats of bar 11
    ["11:3-21", "11:3"]
  ],
  "tail": 0.12,
  "stop": {"at": "sign.dot", "tail": 3.2},       the music ends on a picture event and rings for this long: the hit on that beat is
                                  still played, and then only the room it was played in is left. "fade": true fades it out instead
  "eq": ["hp 24", "high 6500 2"]                 the same filter words as score.py
}

A track whose tempo is more than 1% off the film's is refused: no cut can hide that. Ask for a new take, or pick a track at
the film's tempo.
"""
import argparse
import json
import sys
from fractions import Fraction
from pathlib import Path

import numpy as np

from analyze import analyse
from audio import REPO, SR, db, decode, encode, eq, lin, loudness

EARLY, CROSS = 0.010, 0.008                       # cut this long before the downbeat, and cross over in this long
DRIFT = 0.006                                     # neighbours stay one piece until they are this far off the film's bars


def beats_at(place, bar_len=4):
    """'11:3' -> beats from the top: 42."""
    bar, _, beat = str(place).partition(':')
    return (int(bar) - 1) * bar_len + (float(beat) - 1 if beat else 0)


def span(text):
    """'2-10' -> (4, 40); '11:1-11:2' -> (40, 42). Both ends are included."""
    a, _, b = str(text).partition('-')
    b = b or a
    return beats_at(a), beats_at(b) + (1 if ':' in b else 4)


def pieces(cfg, film, track_beats, per, film_beat):
    """[film beat, length in beats, track beat or None], one for every cut."""
    entries, want, total, bad = [], 0.0, film['bars'] * 4, []
    for where, source in cfg.get('map') or [[f"1-{film['bars']}", 1]]:
        a, b = span(where)
        if a != want:
            bad.append(f'"{where}" starts at beat {a:g} of the film, but the line before it ends at beat {want:g}')
        want = b
        if source is None:
            entries.append([a, b - a, None])
            continue
        s = beats_at(source)
        if s + (b - a) > track_beats + 0.5:
            bad.append(f'"{where}" needs the track up to beat {s + b - a:g}, and it has {track_beats:g}')
        if abs((per - film_beat) * (b - a)) <= DRIFT:
            entries.append([a, b - a, s])
        else:                                     # anchor every bar line of the film
            k = a
            while k < b:
                step = min(4 - k % 4, b - k)
                entries.append([k, step, s + k - a])
                k += step
    if want != total:
        bad.append(f'the map ends at beat {want:g} and the film has {total}')
    if bad:
        sys.exit('conform.json:\n  ' + '\n  '.join(bad))
    return entries


def conform(x, first, per, entries, film_beat, n, tail):
    out = np.zeros((n, 2))
    early, cross = int(EARLY * SR), int(CROSS * SR)
    joins = []

    def read(a, count):
        seg = np.zeros((count, 2))
        lo, hi = max(0, a), min(len(x), a + count)
        if hi > lo:
            seg[lo - a:hi - a] = x[lo:hi]
        return seg

    def edge(beat):
        return int(round(beat * film_beat * SR)) - early if beat > 0 else 0

    up = np.linspace(0, 1, cross)
    for i, (a, length, s) in enumerate(entries):
        start, end = edge(a), min(n, edge(a + length)) if i + 1 < len(entries) else n
        prev = entries[i - 1] if i else None
        if s is None:
            if prev and prev[2] is not None:      # let the last chord die instead of chopping it
                src = int(round((first + (prev[2] + prev[1]) * per) * SR)) - early
                m = min(int(tail * SR), n - start)
                out[start:start + m] += read(src, m) * (np.cos(np.linspace(0, np.pi / 2, m)) ** 2)[:, None]
            continue
        src = int(round((first + s * per) * SR)) - early + (start - (int(round(a * film_beat * SR)) - early))
        seg = read(src, end - start + cross)
        own = int(round(length * per * SR))       # the track's own length of this stretch: past it comes its next downbeat
        if own < end - start:
            seg[own:] = 0
            seg[own - cross:own] *= np.linspace(1, 0, cross)[:, None]
        if prev is None or prev[2] is None:
            seg[:cross] *= up[:, None]
        else:
            old, new = out[start:start + cross].copy(), seg[:cross].copy()
            r = float((old * new).sum() / (np.sqrt((old ** 2).sum() * (new ** 2).sum()) + 1e-12))
            g = up if r > 0.3 else np.sin(up * np.pi / 2)            # like material adds up, unlike material does not
            h = 1 - up if r > 0.3 else np.cos(up * np.pi / 2)
            out[start:start + cross] = old * h[:, None]
            seg[:cross] = new * g[:, None]
            w = int(0.2 * SR)
            jump = float(db(np.sqrt(np.mean(read(src, w) ** 2))) - db(np.sqrt(np.mean(out[max(0, start - w):start] ** 2)) if start else 0))
            joins.append((a, prev[2] + prev[1], s, jump))
        seg = seg[:n - start]
        out[start:start + len(seg)] += seg
    return out, joins


def fade_out(y, k, tail):
    t = min(int(tail * SR), len(y) - k)
    y[k:k + t] *= (np.cos(np.linspace(0, np.pi / 2, t)) ** 2)[:, None]
    y[k + t:] = 0
    return y


def ring(y, k, beat, tail):
    """A track that is cut off at its end sounds cut off, and one that is faded sounds turned down. Here the hit at `k` is played, the band stops, and the last two
    beats go on sounding in a room: noise that dies, its high end first."""
    hit = min(k + int(0.6 * beat), len(y))
    out = y.copy()
    down = min(int(0.09 * SR), len(y) - hit)
    out[hit:hit + down] *= (np.cos(np.linspace(0, np.pi / 2, down)) ** 2)[:, None]
    out[hit + down:] = 0
    m = int((tail + 0.5) * SR)
    t = np.arange(m) / SR
    noise = np.random.default_rng(7).standard_normal((m, 2))
    room = eq(noise, ['lp 1400']) * (10 ** (-3 * t / tail))[:, None] + 0.35 * eq(noise, ['hp 1400', 'lp 7000']) * (10 ** (-3 * t / (0.45 * tail)))[:, None]
    room[:int(0.012 * SR)] = 0
    room /= np.sqrt((room ** 2).sum(0))
    a = max(0, k - beat)
    send = eq(out[a:hit + down], ['hp 90']) * np.linspace(0.25, 1, hit + down - a)[:, None]
    size = len(send) + m
    wet = np.fft.irfft(np.fft.rfft(send, size, 0) * np.fft.rfft(room, size, 0), size, 0)[:len(y) - a]
    played, tailed = out[max(0, hit - beat):hit], wet[hit - a:hit - a + beat]
    if len(tailed):                               # the room starts 9 dB under what was just played
        wet *= lin(float(db(np.sqrt(np.mean(played ** 2)))) - 9 - float(db(np.sqrt(np.mean(tailed ** 2)) + 1e-9)))
    enter = np.clip((np.arange(len(wet)) + a - k) / (hit - k + 1), 0, 1)[:, None]
    out[a:a + len(wet)] += wet * enter
    return out


def label(beat):
    return f'{int(beat // 4) + 1}:{beat % 4 + 1:g}'


def main():
    ap = argparse.ArgumentParser(description="Cut a track to a film's bars (the map's format is at the top of this file)")
    ap.add_argument('film')
    ap.add_argument('track')
    ap.add_argument('--map', help='default: films/<film>/sound/conform.json')
    ap.add_argument('--out', help='default: out/<film>/sound/bed.wav')
    ap.add_argument('--from', dest='t0', type=float, default=0.0, help='trust only this stretch of the track for its tempo')
    ap.add_argument('--to', dest='t1', type=float)
    ap.add_argument('--lufs', type=float, default=-16)
    a = ap.parse_args()
    ev = REPO / 'out' / a.film / 'events.json'
    if not ev.exists():
        sys.exit(f'No out/{a.film}/events.json. Run: node tools/sound/events.mjs {a.film}')
    film = json.loads(ev.read_text(encoding='utf-8'))
    file = Path(a.map or REPO / 'films' / a.film / 'sound' / 'conform.json')
    if a.map and not file.exists():
        sys.exit(f'No such map: {file}')
    cfg = json.loads(file.read_text(encoding='utf-8')) if file.exists() else {}
    film_beat, n = film['beat_frames'] / film['fps'], int(round(film['frames'] / film['fps'] * SR))

    m = analyse(a.track, film['bpm'], a.t0, a.t1)
    per, first = m['beat'], float(cfg.get('first_downbeat', m['first_downbeat']))
    if 'bpm' in cfg:                              # the measured beat stays, counted again as a simple part of itself
        per *= float(Fraction(60 / cfg['bpm'] / per).limit_denominator(4))
    off = per / film_beat - 1
    print(f"{a.track}: {60 / per:.3f} BPM (the film is {film['bpm']:g}), first downbeat {first:.4f} s, beats scatter {m['scatter_ms']} ms")
    if abs(off) > 0.01:
        sys.exit(f'Its tempo is {off * 100:+.1f}% off the film. That cannot be cut to fit, and stretching would be heard.')
    x = decode(a.track, 2)
    entries = pieces(cfg, film, (len(x) / SR - first) / per, per, film_beat)
    y, joins = conform(x, first, per, entries, film_beat, n, float(cfg.get('tail', 0.12)))
    y = eq(y, cfg.get('eq'))
    if 'stop' in cfg:
        s = cfg['stop']
        if s['at'] in film['events']:
            k = int(film['events'][s['at']] / film['fps'] * SR)
        elif ':' in s['at']:
            k = int(beats_at(s['at']) * film_beat * SR)
        else:
            sys.exit(f"conform.json: stop at {s['at']!r}: not an event of this film and not a place like \"20:3\"")
        y = ring(y, k, int(film_beat * SR), float(s.get('tail', 1.5))) if not s.get('fade') else fade_out(y, k, float(s.get('tail', 1.5)))
    fade = int(0.35 * SR)
    y[-fade:] *= (np.cos(np.linspace(0, np.pi / 2, fade)) ** 2)[:, None]
    y *= lin(a.lufs - loudness(y)[0])
    out = Path(a.out or REPO / 'out' / a.film / 'sound' / 'bed.wav')
    encode(out, y)

    for at_, old, new, jump in joins:
        if abs(old - new) > 1e-6:
            print(f"  join at film {label(at_)}: the track jumps from {label(old)} to {label(new)}, level {jump:+.1f} dB{'  <- listen to this one' if abs(jump) > 6 else ''}")
    if len(joins) > 3 and all(abs(o - s) < 1e-6 for _, o, s, _ in joins):
        print(f'  the track runs {off * 100:+.2f}% off the film, so every bar is laid on its own downbeat')
    i, tp, _ = loudness(out)
    print(f'{out}: {len(y) / SR:.3f} s, {i:.1f} LUFS, true peak {tp:.1f} dBTP, {len(joins)} joins')


if __name__ == '__main__':
    main()
