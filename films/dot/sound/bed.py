# /// script
# requires-python = ">=3.10"
# dependencies = ["numpy>=1.26", "scipy>=1.11"]
# ///
"""The score of this film is a record for every world it passes through, the dot's own tune, and a silence. This cuts each to the film's bars and joins them.

  uv run films/dot/sound/bed.py [conform.json] [bed.wav]

conform.json holds "parts": each one a track and the map that tools/sound/conform.py takes, or a "tune" that run.py has played. "ride" is the level over the film in dB, from
beat to beat ("9:1" is the first beat of bar 9), and "open" is how much of the top is let through at those places (Hz).
"""
import hashlib
import json
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import numpy as np
from scipy.signal import butter, sosfilt

REPO = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(REPO / 'tools' / 'sound'))
from audio import SR, decode, encode, lin, loudness  # noqa: E402

OUT = REPO / 'out' / 'dot' / 'sound'
sheet = json.loads(Path(sys.argv[1] if len(sys.argv) > 1 else REPO / 'films/dot/sound/conform.json').read_text(encoding='utf8'))
film = json.loads((REPO / 'out/dot/events.json').read_text(encoding='utf8'))
BEAT = film['bar_frames'] / film['fps'] / 4


def at(place):
    bar, _, beat = str(place).partition(':')
    return ((int(bar) - 1) * 4 + (float(beat) - 1 if beat else 0)) * BEAT


def line(rows, n):
    """Straight from place to place; two rows at one place are a step."""
    return np.interp(np.arange(n) / SR, [at(p) + i * 1e-4 for i, (p, _) in enumerate(rows)], [v for _, v in rows])


def opened(x, hz):
    """A low pass that opens: the same music through four filters, crossed over by how far it is open."""
    steps = np.array([900., 2600., 7500., 20000.])
    pos = np.interp(np.log(hz), np.log(steps), np.arange(4))
    out = np.zeros_like(x)
    for i, f in enumerate(steps):
        y = x if f >= 20000 else sosfilt(butter(2, f, 'low', fs=SR, output='sos'), x, axis=0)
        out += y * np.clip(1 - np.abs(pos - i), 0, 1)[:, None]
    return out


def cut(part):
    """The track laid on the film's bars. Kept by what was asked for, so a change of level does not cut it again."""
    if 'tune' in part:
        return part, f"{part['tune']}: played by run.py", OUT / 'tune' / f"{part['tune']}.wav"
    plan = json.dumps({k: part[k] for k in ('map', 'bpm', 'tail', 'eq', 'first_downbeat') if k in part})
    wav = OUT / 'parts' / f"{part['track']}-{hashlib.sha1(f'{plan} {BEAT}'.encode()).hexdigest()[:10]}.wav"
    if not wav.exists():
        wav.parent.mkdir(parents=True, exist_ok=True)
        wav.with_suffix('.json').write_text(plan, encoding='utf8')
        said = subprocess.run(['uv', 'run', '--quiet', 'tools/sound/conform.py', 'dot', f"out/dot/music/{part['track']}.mp3", '--map', str(wav.with_suffix('.json')), '--out', str(wav)],
                              cwd=REPO, capture_output=True, text=True)
        if said.returncode:
            wav.unlink(missing_ok=True)
            return part, said.stdout + said.stderr, None
        return part, said.stdout.strip(), wav
    return part, f"{part['track']}: kept", wav


bed = None
with ThreadPoolExecutor(6) as pool:
    done = list(pool.map(cut, sheet['parts']))
for part, said, wav in done:
    if wav is None:
        sys.exit(said)
    print(said)
    x = decode(wav, 2) * lin(part.get('level', 0))
    if 'above' in part:
        x = sosfilt(butter(4, part['above'], 'high', fs=SR, output='sos'), x, axis=0)
    if 'open' in part:
        x = opened(x, line(part['open'], len(x)))
    if 'ride' in part:
        x = x * lin(line(part['ride'], len(x)))[:, None]
    bed = x if bed is None else bed[:len(x)] + x[:len(bed)]
to = Path(sys.argv[2]) if len(sys.argv) > 2 else OUT / 'bed.wav'
encode(to, bed / max(1, np.abs(bed).max() / 0.97))
print(f'{to}: {len(bed) / SR:.3f} s, {loudness(bed)[0]:.1f} LUFS')
