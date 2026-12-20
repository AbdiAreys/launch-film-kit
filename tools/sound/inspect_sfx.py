# /// script
# requires-python = ">=3.10"
# dependencies = ["numpy>=1.26", "scipy>=1.11"]
# ///
"""Look at sound-effect takes before choosing: which are clean, short and one hit, and which are three hits, a rumble or
a room. Measuring does not say which one sounds right, but it throws out the ones that cannot work.

  uv run tools/sound/inspect_sfx.py hourfold                 every take the film has, sorted by sound, best first
  uv run tools/sound/inspect_sfx.py a.wav b.wav           any files

Then write the numbers of the takes to use in films/<film>/sound/sfx.json: "card": {..., "pick": [2]}
"""
import argparse
import json
import re
import sys
from pathlib import Path

import numpy as np

from audio import REPO, SR, band, db, decode, rms_env


def look(path):
    x = decode(path, 1)
    peak = np.abs(x).max()
    if peak < 1e-4:
        return dict(file=path, silent=True, score=-99)
    e = db(rms_env(x / peak, 2)[::48], 1e-5)       # one value a millisecond
    top = e.max()
    hits = []
    for i in range(1, len(e)):
        if e[i] > top - 18 and e[i] - e[max(0, i - 12):i].min() > 10 and (not hits or i - hits[-1] > 40):
            hits.append(i)
    main = int(np.argmax(e))
    floor = float(np.percentile(e, 5) - top)
    live = np.flatnonzero(e > top - 30)
    X = np.abs(np.fft.rfft(x)) ** 2
    f = np.fft.rfftfreq(len(x), 1 / SR)
    rumble = float(db(np.sqrt(np.mean(band(x, hi=60) ** 2))) - db(np.sqrt(np.mean(x ** 2))))
    r = dict(file=path, silent=False, seconds=len(x) / SR, peak=float(db(peak)), hits=hits, main=main, floor=floor, length=(live[-1] - live[0]) / 1000,
             centre=float((X * f).sum() / X.sum()), rumble=rumble, strip=''.join(' .:-=+*#%@'[int(np.clip((e[i:i + max(1, len(e) // 60)].max() - top + 45) / 4.6, 0, 9))] for i in range(0, len(e), max(1, len(e) // 60))))
    notes = []
    if len(hits) > 1:
        notes.append(f'{len(hits)} hits')
    if floor > -35:
        notes.append('noisy floor, or it never stops')
    if rumble > -3:
        notes.append('mostly rumble under 60 Hz')
    if peak >= 0.999:
        notes.append('clipped')
    if main > 400:
        notes.append(f'{main} ms before the hit')
    r['notes'], r['score'] = notes, -2 * (len(hits) - 1) - max(0, floor + 45) / 5 - (rumble > -3) * 3 - (peak >= 0.999) * 2 - (main > 400)
    return r


def main():
    ap = argparse.ArgumentParser(description='Measure sound-effect takes (what to do with it: the top of this file)')
    ap.add_argument('what', nargs='+', help='a film, or audio files')
    a = ap.parse_args()
    folder = REPO / 'out' / a.what[0] / 'sound' / 'takes' / 'sfx'
    picks = {}
    if len(a.what) == 1 and not Path(a.what[0]).is_file():
        files = sorted(p for p in folder.glob('*') if p.suffix in ('.wav', '.mp3')) if folder.is_dir() else []
        if not files:
            sys.exit(f'No takes in out/{a.what[0]}/sound/takes/sfx. sfx.mjs makes them; without takes, foley.py models every sound.')
        listed = REPO / 'films' / a.what[0] / 'sound' / 'sfx.json'
        if listed.exists():
            picks = {k: v.get('pick') or [] for k, v in json.loads(listed.read_text(encoding='utf-8'))['sounds'].items()}
    else:
        files = [Path(p) for p in a.what]
    groups = {}
    for p in files:
        groups.setdefault(re.sub(r'-\d+$', '', p.stem), []).append(look(p))
    for name, rows in groups.items():
        print(f"{name}{'  (picked: ' + ', '.join(map(str, picks[name])) + ')' if picks.get(name) else ''}")
        for r in sorted(rows, key=lambda r: -r['score']):
            if r['silent']:
                print(f"  {r['file'].stem:20s} silent")
                continue
            print(f"  {r['file'].stem:20s} {r['length']:.2f} s of {r['seconds']:.2f}  hit at {r['main']:4d} ms  floor {r['floor']:4.0f} dB  centre {r['centre']:5.0f} Hz  |{r['strip']}|  {', '.join(r['notes']) or 'clean'}")


if __name__ == '__main__':
    main()
