"""Shared audio plumbing for the sound tools: decode and encode through ffmpeg, filters, loudness, small helpers.

Not a command. Everything works on float64 arrays at 48 kHz, shape (n,) for mono or (n, 2) for stereo.
Needs numpy and scipy (each tool names them in its own PEP 723 block) and ffmpeg on the PATH.
"""
import re
import subprocess
import zlib
from pathlib import Path

import numpy as np
from scipy import fft, signal

SR = 48000
REPO = Path(__file__).resolve().parents[2]
NOTE_NAMES = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B']
_PC = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}


# ---------------------------------------------------------------- files
def ffmpeg(args, **kw):
    r = subprocess.run(['ffmpeg', '-hide_banner', '-v', 'error', '-y', *map(str, args)], capture_output=True, **kw)
    if r.returncode:
        raise SystemExit(f"ffmpeg failed: {r.stderr.decode(errors='replace').strip()[:600]}")
    return r.stdout


def decode(path, channels=2, through=None):
    if not Path(path).is_file():
        raise SystemExit(f'no such audio file: {path}')
    raw = ffmpeg(['-i', path, *(['-af', through] if through else []), '-f', 'f32le', '-ac', channels, '-ar', SR, '-'])
    x = np.frombuffer(raw, np.float32).astype(np.float64)
    return x if channels == 1 else x.reshape(-1, channels)


def encode(path, x, codec='pcm_f32le', extra=()):
    Path(path).parent.mkdir(parents=True, exist_ok=True)
    ch = 1 if x.ndim == 1 else x.shape[1]
    ffmpeg(['-f', 'f32le', '-ar', SR, '-ac', ch, '-i', '-', '-c:a', codec, *extra, path],
           input=np.ascontiguousarray(x, dtype=np.float32).tobytes())


# ---------------------------------------------------------------- numbers
def lin(db):
    return 10.0 ** (np.asarray(db, float) / 20.0)


def db(x, floor=1e-9):
    return 20 * np.log10(np.maximum(np.abs(x), floor))


def midi(name):
    """'F#4' -> 66. Middle C is C4 = 60."""
    m = re.fullmatch(r'([A-G])([#b]?)(-?\d)', name)
    if not m:
        raise ValueError(f'not a note name: {name!r}')
    return _PC[m[1]] + {'#': 1, 'b': -1, '': 0}[m[2]] + 12 * (int(m[3]) + 1)


def hz(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def rng_for(seed, *names):
    """A random generator that depends only on the seed and the names, so adding a track never changes another one."""
    return np.random.default_rng([int(seed), zlib.crc32('/'.join(map(str, names)).encode())])


# ---------------------------------------------------------------- filters
def biquad(kind, f, gain=0.0, q=0.707):
    """RBJ cookbook biquad as one second-order section."""
    f = min(max(f, 5.0), SR * 0.49)
    w = 2 * np.pi * f / SR
    c, al, A = np.cos(w), np.sin(w) / (2 * q), 10 ** (gain / 40)
    if kind == 'lp':
        b, a = [(1 - c) / 2, 1 - c, (1 - c) / 2], [1 + al, -2 * c, 1 - al]
    elif kind == 'hp':
        b, a = [(1 + c) / 2, -(1 + c), (1 + c) / 2], [1 + al, -2 * c, 1 - al]
    elif kind == 'bell':
        b, a = [1 + al * A, -2 * c, 1 - al * A], [1 + al / A, -2 * c, 1 - al / A]
    elif kind in ('low', 'high'):
        s, r = (1 if kind == 'low' else -1), 2 * np.sqrt(A) * al
        b = [A * ((A + 1) - s * (A - 1) * c + r), s * 2 * A * ((A - 1) - s * (A + 1) * c), A * ((A + 1) - s * (A - 1) * c - r)]
        a = [(A + 1) + s * (A - 1) * c + r, -s * 2 * ((A - 1) + s * (A + 1) * c), (A + 1) + s * (A - 1) * c - r]
    else:
        raise ValueError(f'unknown filter {kind!r} (lp, hp, bell, low, high)')
    return np.array([[*(np.array(b) / a[0]), 1.0, a[1] / a[0], a[2] / a[0]]])


def eq(x, specs):
    """Filters in words: 'hp 90', 'lp 5200', 'bell 300 -2.5 1.2' (Hz, dB, Q), 'low 120 2', 'high 8000 1.5' (shelves).
    'hp2' and 'lp2' are the same filters twice, 24 dB an octave."""
    for s in specs or ():
        kind, *v = s.split()
        v = [float(a) for a in v]
        twice = kind.endswith('2')
        kind = kind.rstrip('2')
        if kind in ('lp', 'hp'):
            sos = biquad(kind, v[0], q=v[1] if len(v) > 1 else 0.707)
        else:
            sos = biquad(kind, v[0], v[1], v[2] if len(v) > 2 else 0.707)
        for _ in range(2 if twice else 1):
            x = signal.sosfilt(sos, x, axis=0)
    return x


def band(x, lo=None, hi=None, order=2):
    """Zero-phase band split (Butterworth magnitude, no phase): for measuring, and for noise."""
    n = len(x)
    m = fft.next_fast_len(n + 4096, real=True)
    X = np.fft.rfft(x, m, axis=0)
    f = np.fft.rfftfreq(m, 1 / SR)
    H = np.ones_like(f)
    if hi:
        H /= np.sqrt(1 + (f / hi) ** (2 * order))
    if lo:
        H /= np.sqrt(1 + (lo / np.maximum(f, 1e-3)) ** (2 * order))
    return np.fft.irfft(X * (H[:, None] if x.ndim == 2 else H), m, axis=0)[:n]


def drive(x, amount_db, bias=0.0):
    """Tape-like soft clipping, 4x oversampled so it adds warmth and not aliasing. Level stays where it was."""
    if not amount_db:
        return x
    g = lin(amount_db)
    up = signal.resample_poly(x, 4, 1, axis=0)
    ref = np.sqrt(np.mean(up ** 2)) + 1e-9
    k = g * 0.35 / max(ref * 3.2, 1e-9)            # the same setting bites the same on a quiet and a loud track
    y = np.tanh(up * k + bias) - np.tanh(bias)
    y *= ref / (np.sqrt(np.mean(y ** 2)) + 1e-12)
    return signal.resample_poly(y, 1, 4, axis=0)[:len(x)]


def rms_env(x, ms):
    k = max(1, int(ms / 1000 * SR))
    p = x ** 2 if x.ndim == 1 else (x ** 2).mean(1)
    c = np.concatenate([[0.0], np.cumsum(p)])
    i = np.arange(len(p))
    a, b = np.maximum(i - k // 2, 0), np.minimum(i + k - k // 2, len(p))
    return np.sqrt(np.maximum((c[b] - c[a]) / (b - a), 0))


# ---------------------------------------------------------------- loudness
def edge(x):
    """How sharp a hit is: (rise in ms to its loudest, dB of contact, 500 Hz to 4 kHz, against its body under 500 Hz)."""
    e = rms_env(x, 1)
    top = int(np.argmax(e))
    under = np.flatnonzero(e[:top] <= 0.1 * e[top])
    rise = (top - (under[-1] if len(under) else 0)) / SR * 1000
    loud = lambda lo, hi: float(db(rms_env(band(x, lo, hi), 8).max()))
    return rise, loud(500, 4000) - max(loud(30, 120), loud(120, 500))


def is_sharp(x):
    """A knock with no weight under it: full level at once, and the contact nearly as loud as the body, or louder."""
    rise, contact = edge(x)
    return rise < 2 and contact > -10


def loudness(x):
    """Integrated LUFS, true peak in dBTP and loudness range of an array or a file, by ffmpeg's ebur128."""
    if isinstance(x, np.ndarray):
        src = ['-f', 'f32le', '-ar', str(SR), '-ac', '1' if x.ndim == 1 else '2', '-i', '-']
        data = np.ascontiguousarray(x, dtype=np.float32).tobytes()
    else:
        src, data = ['-i', str(x)], None
    r = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', *src, '-af', 'ebur128=peak=true', '-f', 'null', '-'],
                       capture_output=True, input=data).stderr.decode(errors='replace')
    s = r[r.rfind('Summary:'):]

    def get(pat):
        m = re.search(pat, s)
        return -99.0 if not m or m[1] == '-inf' else float(m[1])

    return get(r'I:\s+(-?[\d.]+|-inf) LUFS'), get(r'Peak:\s+(-?[\d.]+|-inf) dBFS'), get(r'LRA:\s+(-?[\d.]+) LU')
