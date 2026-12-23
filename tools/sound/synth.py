"""Electronic voices for score.py, made from sums of partials, so they have no recording behind them and no licence.

An instrument in assets/samples/instruments.json uses one with {"kind": "synth", "voice": "pluck", ...}. Its numbers:
  shape    how the partials fall: saw (all, 1/n), square (odd, 1/n), soft (all, 1/n^2), or a list of levels in dB
  voices   how many copies, `spread` cents apart in all and set across the stereo field; `sub` dB of a sine an octave down
  cutoff   [at rest, at the strike] in Hz, `fall` seconds from one to the other; harder notes open further
  peak     dB of edge at the cutoff, `slope` how steeply it closes (2 is gentle, 4 firm)
  attack, decay (seconds to fall by 60 dB, 0 holds), release
Struck voices with no pitch: "kick" (from, to, drop, decay), "noise" (low, high, decay).
"""
import numpy as np

from audio import SR, eq, lin

STEP = 64                                             # the filter and the envelopes move this many samples at a time


def _level(x):
    """The loudest tenth of a second at -20 dB, the level every recording is brought to."""
    n = min(len(x), SR // 10)
    power = np.convolve((x ** 2).mean(1)[::16], np.ones(max(1, n // 16)) / max(1, n // 16), 'valid')
    return x * lin(-20) / (np.sqrt(power.max()) + 1e-9)


def partials(kit, freq):
    shape = kit.get('shape', 'saw')
    if isinstance(shape, list):
        return [(k + 1, lin(v)) for k, v in enumerate(shape) if freq * (k + 1) < 15000]
    top = int(min(15000, kit['cutoff'][1] * 4) / freq) + 1
    return [(k, 1 / k ** (2 if shape == 'soft' else 1)) for k in range(1, max(2, top)) if shape != 'square' or k % 2]


def tone(kit, note, seconds, vel, ring, rng):
    freq = 440 * 2 ** ((float(note) - 69) / 12)
    rel, decay = kit.get('release', 0.15), kit.get('decay', 0)
    held = seconds if seconds is not None else 0.4
    length = max(held, decay) if ring and decay else held + rel * 4
    n = int(length * SR)
    i = np.arange(0, n + STEP, STEP)
    t = i / SR
    rest, strike = kit['cutoff']
    open_ = rest + (strike - rest) * (0.35 + 0.65 * vel) * np.exp(-t / max(1e-3, kit.get('fall', 0.12)))
    env = np.minimum(1, t / max(0.002, kit.get('attack', 0.003))) * (10 ** (-3 * t / decay) if decay else 1)
    if not (ring and decay):
        env = env * np.where(t > held, np.exp(-(t - held) / rel), 1)
    slope, peak = kit.get('slope', 3), lin(kit.get('peak', 0)) - 1
    at = np.arange(n)
    out = np.zeros((n, 2))
    voices = kit.get('voices', 1)
    for v in range(voices):
        place = 0 if voices == 1 else 2 * v / (voices - 1) - 1
        f = freq * 2 ** (place * kit.get('spread', 0) / 2400)
        start, mono = rng.random(), np.zeros(n)
        for k, a in partials(kit, f):
            r = f * k / open_
            g = a * (1 / np.sqrt(1 + r ** (2 * slope)) + peak * np.exp(-(np.log2(r) / 0.35) ** 2)) * env
            if g.max() > 2e-4:
                mono += np.interp(at, i, g) * np.sin(2 * np.pi * (f * k * at / SR + start * k))
        ang = (place * kit.get('across', 0.8) + 1) * np.pi / 4
        out += mono[:, None] * np.array([np.cos(ang), np.sin(ang)])
    out /= np.sqrt(voices)
    if 'sub' in kit:
        out += (lin(kit['sub']) * np.interp(at, i, env) * np.sin(np.pi * freq * at / SR))[:, None]
    out[-480:] *= np.linspace(1, 0, min(480, n))[:, None]
    return out


def kick(kit, rng):
    n = int(kit.get('decay', 0.5) * 1.2 * SR)
    t = np.arange(n) / SR
    f = kit['to'] + (kit['from'] - kit['to']) * np.exp(-t / kit.get('drop', 0.03))
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * 10 ** (-3 * t / kit.get('decay', 0.5)) * np.minimum(1, t / 0.0015)
    x[-480:] *= np.linspace(1, 0, 480)
    return np.stack([x, x], 1)


def noise(kit, rng):
    n = int(kit.get('decay', 0.08) * 1.3 * SR)
    t = np.arange(n) / SR
    x = eq(rng.normal(0, 1, (n, 2)), [f"hp {kit['low']}", f"lp {kit['high']}"])
    x *= (10 ** (-3 * t / kit.get('decay', 0.08)) * np.minimum(1, t / kit.get('attack', 0.0008)))[:, None]
    x[-200:] *= np.linspace(1, 0, 200)[:, None]
    return x


def play(kit, note, seconds, vel, ring, rng):
    voice = kit['voice']
    if voice in ('kick', 'noise'):
        return _level((kick if voice == 'kick' else noise)(kit, rng))
    if note is None:
        raise SystemExit(f'the synth voice {voice!r} needs notes, not a drum grid')
    return _level(tone(kit, note, seconds, vel, ring, rng))
