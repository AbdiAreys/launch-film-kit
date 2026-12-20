# /// script
# requires-python = ">=3.10"
# dependencies = ["numpy>=1.26", "scipy>=1.11"]
# ///
"""Measure mixes side by side, because an agent cannot hear: loudness, punch, tone, width, and the shape over time.

  uv run tools/sound/measure.py out/hourfold/mix.wav                      one file
  uv run tools/sound/measure.py mix.wav reference.wav --bpm 100        against a track you admire, bar by bar
      --picture out/sound/look      also draw a spectrogram of each file into this folder (PNG): then look at it

How to read it. Tone is each octave against the whole, so two files compare even at different levels: 3 dB apart is
audible, 6 is a different record. Crest is peak minus average: under 9 dB is squashed, over 16 will sound thin once it is
made loud. Width is side minus middle: the low end should be near mono (under -15), the top open (-12 to -4).
"""
import argparse
from pathlib import Path

import numpy as np

from audio import SR, band, db, decode, ffmpeg, loudness

OCTAVES = [31, 63, 125, 250, 500, 1000, 2000, 4000, 8000, 16000]


def spectrum(x):
    n = 16384
    w = np.hanning(n)[:, None]
    fr = [np.abs(np.fft.rfft(x[i:i + n] * w, axis=0)) ** 2 for i in range(0, max(1, len(x) - n), n // 2)]
    return np.mean(fr, axis=0), np.fft.rfftfreq(n, 1 / SR)


def measure(path, bar):
    x = decode(path, 2)
    lufs, tp, lra = loudness(x)
    act = x[np.abs(x).max(1) > 1e-4]
    P, f = spectrum(np.stack([x.mean(1), (x[:, 0] - x[:, 1]) / 2], 1))
    tot = P.sum()
    cut = [(f >= o / 2 ** .5) & (f < o * 2 ** .5) for o in OCTAVES]
    bars = []
    for i in range(int(round(len(x) / SR / bar))):
        s = x[int(i * bar * SR):int((i + 1) * bar * SR)]
        bars.append(loudness(np.vstack([s, np.zeros((len(s) // 8, 2))]))[0] if len(s) else -99)
    k = int(0.05 * SR)
    e = np.sqrt(np.convolve(x.mean(1) ** 2, np.ones(k) / k, 'same'))[::k // 5]
    return dict(seconds=len(x) / SR, lufs=lufs, tp=tp, lra=lra,
                crest=float(db(np.abs(act).max()) - db(np.sqrt(np.mean(act ** 2)))),
                punch=float(np.median(db(np.maximum.reduceat(e, range(0, len(e), 60))) - db(np.add.reduceat(e, range(0, len(e), 60)) / 60))),
                tone=[10 * np.log10(P[c].sum() / tot + 1e-12) for c in cut],
                width=[10 * np.log10((P[c, 1].sum() + 1e-12) / (P[c, 0].sum() + 1e-12)) for c in cut], bars=bars)


def main():
    ap = argparse.ArgumentParser(description='Loudness, tone, width and shape of one or more files, side by side')
    ap.add_argument('files', nargs='+')
    ap.add_argument('--bpm', type=float, default=100)
    ap.add_argument('--picture', metavar='FOLDER')
    a = ap.parse_args()
    got = [measure(f, 240 / a.bpm) for f in a.files]
    names = [Path(f).stem[:16] for f in a.files]
    names = [n if names.count(n) == 1 else f'{n[:13]}-{i}' for i, n in enumerate(names, 1)]
    row = lambda label, vals, fmt='{:8.1f}': print(f'{label:22s}' + ''.join(f'{fmt.format(v):>17s}' for v in vals))
    print(' ' * 22 + ''.join(f'{n:>17s}' for n in names))
    for key, label in (('seconds', 'seconds'), ('lufs', 'loudness LUFS'), ('tp', 'true peak dBTP'), ('lra', 'range LU'),
                       ('crest', 'crest dB'), ('punch', 'punch dB (50 ms)')):
        row(label, [m[key] for m in got], '{:8.3f}' if key == 'seconds' else '{:8.1f}')
    for i, o in enumerate(OCTAVES):
        row(f'tone {o} Hz', [m['tone'][i] for m in got])
    for i, o in enumerate(OCTAVES[2:], 2):
        row(f'width {o} Hz', [m['width'][i] for m in got])
    for b in range(max(len(m['bars']) for m in got)):
        row(f'bar {b + 1} LUFS', [m['bars'][b] if b < len(m['bars']) else -99 for m in got])
    if a.picture:
        Path(a.picture).mkdir(parents=True, exist_ok=True)
        for f, n in zip(a.files, names):
            out = Path(a.picture) / f'{n}.png'
            ffmpeg(['-i', f, '-lavfi', 'showspectrumpic=s=1600x700:legend=1:scale=log:fscale=log:drange=90:gain=4', '-frames:v', 1, out])
            print(out)


if __name__ == '__main__':
    main()
