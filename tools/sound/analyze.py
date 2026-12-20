# /// script
# requires-python = ">=3.10"
# dependencies = ["numpy>=1.26", "scipy>=1.11"]
# ///
"""Listen to a piece of music by measuring it: tempo, downbeats, what every bar does, key. A music model's plan is a
request; this says what you got.

  uv run tools/sound/analyze.py out/hourfold/sound/takes/music/take-1.mp3 --bpm 100
      --from 5 --to 40      only trust this stretch for the tempo (a long soft intro has no beats to find)
      --json take-1.json    also write everything down

How to read it
  tempo       the fitted tempo, and how far the beats stray from a perfect grid. More than 15 ms of scatter is loose
              playing or swing; two different halves mean the tempo drifts, so conform.py has to anchor every bar.
  downbeat    where bar 1 starts. Four candidates are scored: the right one has the most kick and the chord changes.
              When two are close, listen, and give conform.py the right one as "first_downbeat".
  bars        loudness, low end (under 120 Hz), top (over 5 kHz), kick, snare and hats activity per bar. This is the
              arrangement: look for the intro, the drop, the breakdown and the peak the film needs.
  swaps with  the bars with nearly the same harmony. Those can stand in for each other in a conform map.
"""
import argparse
import json
from pathlib import Path

import numpy as np
from scipy import signal

from audio import NOTE_NAMES, SR, band, db, decode, rms_env

HOP, WIN = 240, 4096                              # 5 ms steps
MAJOR = np.array([6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88])
MINOR = np.array([6.33, 2.68, 3.52, 5.38, 2.60, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17])


def spectrogram(x, win=WIN):
    """Magnitudes; row k is centred on sample k * HOP."""
    w = np.hanning(win).astype(np.float32)
    pad = np.concatenate([np.zeros(win // 2), x, np.zeros(win // 2)]).astype(np.float32)
    n = 1 + (len(pad) - win) // HOP
    idx = np.arange(win)[None, :] + HOP * np.arange(n)[:, None]
    return np.vstack([np.abs(np.fft.rfft(pad[idx[i:i + 1000]] * w, axis=1)).astype(np.float32) for i in range(0, n, 1000)])


def onsets(mag, lo, hi, win=WIN):
    """How much new sound starts in a band at every step, with the steady part taken out."""
    f = np.fft.rfftfreq(win, 1 / SR)
    level = np.log1p(100 * mag[:, (f >= lo) & (f < hi)])
    e = np.maximum(np.diff(level, axis=0, prepend=level[:1]), 0).sum(1)
    return np.maximum(e - np.convolve(e, np.ones(40) / 40, 'same'), 0)


def at(env, t):
    return np.interp(np.asarray(t) * SR / HOP, np.arange(len(env)), env)


def rough_tempo(env, t0, t1, hint):
    e = env[int(t0 * SR / HOP):int(t1 * SR / HOP)]
    e = e - e.mean()
    ac = signal.correlate(e, e, 'full')[len(e) - 1:]
    lag = np.arange(len(ac))
    bpm = 60 * SR / HOP / np.maximum(lag, 1)
    ok = (bpm > 60) & (bpm < 180) if hint is None else np.abs(bpm - hint) < 0.08 * hint
    return float(bpm[ok][np.argmax(ac[ok])])


def attack_times(x, times, reach=0.045):
    """The exact start of the hit near each time, from the waveform: when its level starts to climb."""
    out = np.full(len(times), np.nan)
    e = rms_env(x, 3)
    for k, t in enumerate(times):
        a, b = int((t - reach) * SR), int((t + reach) * SR)
        if a < 0 or b >= len(e):
            continue
        seg = e[a:b]
        pk = int(np.argmax(seg))
        base = seg[:max(1, pk)].min()
        if pk < 20 or seg[pk] < 2.5 * base:        # nothing starts here
            continue
        above = np.flatnonzero(seg[:pk + 1] < base + 0.12 * (seg[pk] - base))
        out[k] = (a + (above[-1] if len(above) else pk)) / SR
    return out


def fit_beats(x, env, t0, t1, bpm0, asked=None):
    """A steady grid through the beats: search tempo and phase on the onset curve, then fit a line through real attacks."""
    t = np.arange(t0, t1, HOP / SR)
    v = at(env, t)
    best = (-1.0, bpm0, 0.0)
    for bpm in np.arange(bpm0 * 0.985, bpm0 * 1.015, 0.01):
        per = 60 / bpm
        hist = np.bincount((np.mod(t, per) / per * 200).astype(int) % 200, weights=v, minlength=200)
        hist = hist + np.roll(hist, 1) + np.roll(hist, -1)
        j = int(np.argmax(hist))
        if hist[j] > best[0]:
            best = (hist[j], bpm, (j + 0.5) / 200 * per)
    _, bpm, phase = best
    per = 60 / bpm
    ks = np.arange(int(np.ceil((t0 - phase) / per)), int(np.floor((t1 - phase) / per)) + 1)
    hit = attack_times(x, phase + ks * per)
    ok = np.isfinite(hit)
    if ok.sum() < 8:
        raise SystemExit('Fewer than 8 beats with a clear attack: this track has no steady beat to conform to, or --from and --to are wrong.')
    k, h = ks[ok].astype(float), hit[ok]
    keep = np.ones(len(k), bool)
    for _ in range(4):                             # a line through the beats, leaving out what was not on one
        slope, icpt = np.polyfit(k[keep], h[keep], 1)
        r = h - (k * slope + icpt)
        r0 = np.median(r[keep])
        spread = 1.4826 * np.median(np.abs(r[keep] - r0)) + 0.001
        keep = np.abs(r - r0) < max(3 * spread, 0.004)
    if asked and abs(60 / slope / asked - 1) < 0.002:     # a fit is never exact: take the tempo asked for if it explains the beats as well
        even = h - k * 60 / asked
        even = even - np.median(even[keep])
        if np.sqrt(np.mean(even[keep] ** 2)) < 1.1 * np.sqrt(np.mean((r[keep] - np.median(r[keep])) ** 2)) + 0.0005:
            slope = 60 / asked
            icpt = np.median(h[keep] - k[keep] * slope)
            r = h - (k * slope + icpt)
    # players and samples land late more than early, and a cut must come before the earliest of them
    return slope, icpt + np.percentile(r[keep], 20), k[keep], h[keep], r[keep]


def chroma(x, rows):
    """Energy per pitch class at every step. A long window and nothing under 150 Hz: lower down, one FFT bin is wider than
    a semitone and the bass reads as the wrong note."""
    win, hop = 16384, 4 * HOP
    f, _, z = signal.stft(x, SR, 'hann', win, win - hop, boundary='zeros', padded=True)
    ok = (f > 150) & (f < 2200)
    m = np.abs(z[ok]).T
    local = signal.convolve(m, np.ones((1, 9)) / 9, 'same')
    m = np.where(m > 1.6 * local, m, 0)            # tones stand out of their neighbours, drums do not
    pc = np.round(69 + 12 * np.log2(f[ok] / 440)).astype(int) % 12
    c = np.stack([m[:, pc == k].sum(1) for k in range(12)], 1)
    return np.repeat(c, 4, axis=0)[:rows] if len(c) * 4 >= rows else np.pad(np.repeat(c, 4, axis=0), ((0, rows - len(c) * 4), (0, 0)))


def key_of(profile):
    got = [(float(np.corrcoef(profile, np.roll(shape, r))[0, 1]), f'{NOTE_NAMES[r]} {name}') for r in range(12) for shape, name in ((MAJOR, 'major'), (MINOR, 'minor'))]
    return sorted(got, reverse=True)[:3]


def analyse(path, bpm=None, t0=0.0, t1=None):
    x = decode(path, 1)
    dur = len(x) / SR
    t1 = dur if t1 is None else min(t1, dur)
    mag = spectrogram(x)
    kick, snap, hats = onsets(mag, 30, 160), onsets(mag, 1200, 6000), onsets(mag, 7000, 16000)
    beat = kick / (kick.max() + 1e-9) + snap / (snap.max() + 1e-9)
    hint = rough_tempo(beat, t0, t1, bpm)
    per, off, ks, hits, resid = fit_beats(x, beat, t0, t1, hint, bpm)
    halves = [float(60 / np.polyfit(ks[s], hits[s], 1)[0]) for s in (slice(0, len(ks) // 2), slice(len(ks) // 2, None)) if len(ks[s]) > 3]

    c = chroma(x, len(mag))
    unit = c / (np.linalg.norm(c, axis=1, keepdims=True) + 1e-9)
    beats = np.arange(int(np.ceil(-off / per - 0.02)), int((dur - off) / per))
    score = []
    for p in range(4):
        t = off + beats[p::4] * per
        change = []
        for q in t:
            a, b, e = (int((q + d * per) * SR / HOP) for d in (-1, 0, 1))
            if a >= 0 and e < len(unit):
                u, v = unit[a:b].mean(0), unit[b:e].mean(0)
                if min(np.linalg.norm(u), np.linalg.norm(v)) > 0.1:
                    change.append(1 - u @ v / (np.linalg.norm(u) * np.linalg.norm(v)))
        score.append([float(at(kick, t).mean()), float(np.mean(change)) if change else 0.0])
    s = np.array(score)
    total = s[:, 0] / (s[:, 0].max() + 1e-9) + s[:, 1] / (s[:, 1].max() + 1e-9)
    bar = 4 * per
    first = [float(off + beats[p] * per) for p in range(4)]
    p = int(np.argmax(total))

    f = np.fft.rfftfreq(WIN, 1 / SR)
    pw = mag ** 2
    allp, low, high = pw.sum(1), pw[:, f < 120].sum(1), pw[:, f > 5000].sum(1)
    ref = db(np.sqrt(allp.max()))
    bars, t, colour = [], first[p], []
    while t < dur - 0.5 * bar:
        a, b = max(0, int(t * SR / HOP)), int(min(dur, t + bar) * SR / HOP)
        lv = lambda v: round(float(10 * np.log10(v[a:b].mean() + 1e-12) - ref), 1)
        bars.append(dict(bar=len(bars) + 1, start=round(t, 4), level=lv(allp), low=lv(low), high=lv(high), kick=round(float(kick[a:b].mean()), 2),
                         snare=round(float(snap[a:b].mean()), 2), hats=round(float(hats[a:b].mean()), 2)))
        quarters = np.concatenate([c[a + (b - a) * q // 4:a + (b - a) * (q + 1) // 4].sum(0) for q in range(4)])
        colour.append(quarters / (np.linalg.norm(quarters) + 1e-9))
        t += bar
    like = np.array(colour) @ np.array(colour).T if colour else np.zeros((0, 0))
    for i, r in enumerate(bars):
        near = [j for j in np.argsort(-like[i]) if j != i and like[i][j] > 0.94 and bars[j]['level'] > -45]
        r['swaps_with'] = [int(j) + 1 for j in near[:4]] if r['level'] > -45 else []
    prof = c.sum(0)
    return dict(file=str(path), seconds=round(dur, 3), bpm=round(60 / per, 3), beat=per, bar=bar, first_downbeat=round(first[p], 4),
                scatter_ms=round(float(1000 * np.std(resid)), 1), beats_used=len(ks), halves_bpm=[round(h, 2) for h in halves],
                downbeats=[dict(first=round(first[q], 3), kick=round(score[q][0], 2), chord_change=round(score[q][1], 3), score=round(float(total[q]), 2)) for q in range(4)],
                key=[[k, round(v, 2)] for v, k in key_of(prof)], bars=bars)


def main():
    ap = argparse.ArgumentParser(description='Tempo, downbeats, arrangement and key of a music file (how to read it: the top of this file)')
    ap.add_argument('audio')
    ap.add_argument('--bpm', type=float, help='the tempo you asked for; without it the search is 60 to 180')
    ap.add_argument('--from', dest='t0', type=float, default=0.0)
    ap.add_argument('--to', dest='t1', type=float)
    ap.add_argument('--json', help='also write everything here')
    a = ap.parse_args()
    r = analyse(a.audio, a.bpm, a.t0, a.t1)
    print(f"{r['file']}: {r['seconds']} s")
    print(f"tempo     {r['bpm']} BPM, beats scatter {r['scatter_ms']} ms over {r['beats_used']} beats; halves {' and '.join(map(str, r['halves_bpm']))} BPM")
    print(f"downbeat  {r['first_downbeat']} s, then every {r['bar']:.4f} s")
    for d in r['downbeats']:
        print(f"          candidate {d['first']:6.3f} s  kick {d['kick']:5.2f}  chord change {d['chord_change']:.3f}  score {d['score']:.2f}{'  <-' if abs(d['first'] - r['first_downbeat']) < 1e-3 else ''}")
    print(f"key       {', '.join(f'{k} ({v})' for k, v in r['key'])}")
    print(' bar   start  level   low  high   kick snare  hats  swaps with')
    for b in r['bars']:
        print(f"{b['bar']:4d} {b['start']:7.3f} {b['level']:6.1f} {b['low']:5.1f} {b['high']:5.1f} {b['kick']:6.2f} {b['snare']:5.2f} {b['hats']:5.2f}  {' '.join(map(str, b['swaps_with']))}")
    if a.json:
        Path(a.json).parent.mkdir(parents=True, exist_ok=True)
        Path(a.json).write_text(json.dumps(r, indent=1) + '\n', encoding='utf-8')


if __name__ == '__main__':
    main()
