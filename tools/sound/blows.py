# /// script
# requires-python = ">=3.10"
# dependencies = ["numpy>=1.26", "scipy>=1.11", "soundfile>=0.12"]
# ///
"""Where a sound strikes somebody who listens: uv run tools/sound/blows.py <film | audio or video file> [...more]

A blow is 20 ms, weighed as the ear weighs them, that stand 6 dB or more over the fifth of a second before them. A soft beat makes none.
From 9 dB it is a bang or a pop, and each of those is printed as BLOW with its time. Also prints how much sound there is from 2.5 to 6 kHz
under the whole, which is where a sharp mix hurts. npm run sound runs it on every mix. The rule is "Nothing strikes" in docs/craft-sound.md.
"""
import sys
from pathlib import Path

import numpy as np

from audio import REPO, SR, decode

if len(sys.argv) < 2 or sys.argv[1].startswith('-'):
    sys.exit(__doc__)


def weigh(x):
    """The A curve, on the whole file at once; and the same sound from 2.5 to 6 kHz only."""
    X, f = np.fft.rfft(x, axis=0), np.fft.rfftfreq(len(x), 1 / SR)[:, None] + 1e-6
    a = 1.2589 * 12194**2 * f**4 / ((f**2 + 20.6**2) * np.sqrt((f**2 + 107.7**2) * (f**2 + 737.9**2)) * (f**2 + 12194**2))
    return np.fft.irfft(X * a, len(x), axis=0), np.fft.irfft(X * ((f > 2500) & (f < 6000)), len(x), axis=0)


def blows(x):
    """(second, how many dB over what came before) for each blow."""
    h = SR // 100
    e = (x[:len(x) // h * h] ** 2).mean(1).reshape(-1, h).mean(1)
    now = 10 * np.log10((e[:-1] + e[1:]) / 2 + 1e-9)
    before = np.array([10 * np.log10(np.mean(10 ** (now[max(0, i - 21):max(1, i - 2)] / 10))) for i in range(len(now))])
    up, floor = now - before, np.median(now)
    up[:25] = 0
    return [(i / 100, float(up[i])) for i in range(1, len(up) - 1) if up[i] >= 6 and up[i] >= up[i - 1] and up[i] > up[i + 1] and now[i] > floor]


if __name__ == '__main__':
    for name in sys.argv[1:]:
        file = Path(name) if Path(name).suffix else REPO / 'out' / name / 'mix.wav'
        x = decode(file, 2)
        ear, sharp = weigh(x)
        found = blows(ear)
        hard = [b for b in found if b[1] >= 9]
        under = 10 * np.log10((sharp**2).mean() / (x**2).mean() + 1e-12)
        print(f'{name}: {len(found)} blows, {len(hard)} of them bangs or pops. 2.5 to 6 kHz is {-under:.0f} dB under the whole.')
        for at, up in hard:
            print(f'BLOW  {at:6.2f} s: {up:.0f} dB out of nothing')
