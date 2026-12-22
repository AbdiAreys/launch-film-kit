# /// script
# requires-python = ">=3.10"
# dependencies = ["numpy>=1.26", "scipy>=1.11"]
# ///
"""Fetch the CC0 samples the kit plays, trim them, and write their credits.

  uv run tools/sound/samples.py                 fetch what assets/samples/sources.json lists and is not there yet
  uv run tools/sound/samples.py --force piano   fetch every sample whose name starts with "piano" again

assets/samples/sources.json is the list, and the only file to edit. Each entry is one FLAC:
  "piano-F4": {"from": "vcsl", "path": "Chordophones/.../Player_vl1_rr1_F3.wav", "seconds": 3.2, "channels": 2,
               "note": "F4"}
`note` is the pitch it SOUNDS at (the libraries disagree about octaves; the tool measures, and refuses a wrong one).
The tool cuts 2 ms before the transient, fades the end, writes 16-bit FLAC, and records in index.json what score.py
and foley.py need: the exact pitch in MIDI (so a recording that is out of tune plays in tune) and its loudness.
"""
import argparse
import concurrent.futures as cf
import functools
import json
import shutil
import subprocess
import tempfile
import urllib.parse
import urllib.request
from pathlib import Path

import numpy as np

from audio import REPO, SR, band, db, decode, encode, lin, midi, rms_env

HOME = REPO / 'assets' / 'samples'
VERSILIAN = 'by Sam Gossner, Versilian Studios and contributors'
LIBS = {                                          # title, GitHub repository (or one .7z archive), branch or commit, who made it
    'vcsl': ('Versilian Community Sample Library (VCSL)', 'sgossner/VCSL', 'master', VERSILIAN),
    'vsco': ('VSCO 2: Community Edition', 'sgossner/VSCO-2-CE', 'master', VERSILIAN),
    'kenney': ('Kenney audio packs', 'zuujis-cc0/opengameart-kenney-sound-effect', '675577412f226513294863c9a4ef8271f46cd7f2',
               'a copy of the packs by [Kenney](https://kenney.nl/assets/category:Audio)'),
    'freepats': ('FreePats: Spanish classical guitar', 'https://freepats.zenvoid.org/Guitar/SpanishClassicalGuitar/'
                 'SpanishClassicalGuitar-SFZ+FLAC-20190618.7z', None, 'by roberto@zenvoid.org for the FreePats project'),
}


@functools.lru_cache
def archive(url):
    """Every file of a .7z on the web, by its name inside the archive."""
    win = Path('C:/Windows/System32/tar.exe')           # Windows and macOS ship the tar that opens .7z; Linux calls it bsdtar
    tar = str(win) if win.exists() else shutil.which('bsdtar') or 'tar'
    with urllib.request.urlopen(url, timeout=90) as r, tempfile.TemporaryDirectory() as tmp:
        pack = Path(tmp) / 'pack.7z'
        pack.write_bytes(r.read())
        subprocess.run([tar, '-xf', str(pack), '-C', tmp], check=True)
        return {p.relative_to(tmp).as_posix(): p.read_bytes() for p in Path(tmp).rglob('*') if p.is_file()}


def measured_pitch(x, want):
    """MIDI pitch (a float) near `want`, from the first partials of the second after the attack."""
    s = x[int(0.03 * SR):int(0.03 * SR) + SR]
    n = 8 * SR
    X = np.abs(np.fft.rfft(s * np.hanning(len(s)), n))
    f0 = 440 * 2 ** ((want - 69) / 12)
    num = den = 0.0
    for h in (1, 2, 3):
        a, b = int(f0 * h * 2 ** (-0.9 / 12) * n / SR), int(f0 * h * 2 ** (0.9 / 12) * n / SR) + 1
        if b >= len(X) - 1:
            break
        i = a + int(np.argmax(X[a:b]))
        w = X[i] ** 2 / h                       # the fundamental decides; stretched upper partials only help
        num += w * (69 + 12 * np.log2(i * SR / n / h / 440))
        den += w
    return num / den


def fetch(name, s):
    repo = LIBS[s['from']][1]
    if repo.startswith('http'):
        data = archive(repo)[s['path']]
    else:
        url = f"https://raw.githubusercontent.com/{LIBS[s['from']][1]}/{LIBS[s['from']][2]}/{urllib.parse.quote(s['path'])}"
        with urllib.request.urlopen(url, timeout=90) as r:
            data = r.read()
    with tempfile.TemporaryDirectory() as tmp:
        p = Path(tmp) / f"in{Path(s['path']).suffix}"
        p.write_bytes(data)
        x = decode(p, 2)
    if s.get('channels', 1) == 1:
        x = x.mean(1)
    if s.get('hp'):
        x = band(x, lo=s['hp'], order=3)
    e = rms_env(x, 5)
    if 'start' in s:
        on = int(s['start'] * SR)
    else:                                       # 2 ms before the point where the attack leaves the noise
        i = int(np.argmax(e[:int(1.5 * SR)]))
        on = i
        while on > 0 and e[on] > e[i] * 0.06:
            on -= 1
        on = max(0, on - int(0.002 * SR))
    x = x[on:on + int(s['seconds'] * SR)].copy()
    shape = (lambda v: v) if x.ndim == 1 else (lambda v: v[:, None])
    fade = int(len(x) * s.get('fade', 0.3))
    x[-fade:] *= shape(np.cos(np.linspace(0, np.pi / 2, fade)) ** 2)
    x[:48] *= shape(np.linspace(0, 1, 48))
    x *= lin(-1.5) / np.abs(x).max()
    info = {'loud_db': round(float(db(rms_env(band(x, lo=60, hi=9000), 60).max())), 2),
            'seconds': round(len(x) / SR, 3)}
    if s.get('note'):
        want = midi(s['note'])
        got = measured_pitch(x if x.ndim == 1 else x[:, 0], want)
        if abs(got - want) > 0.7:
            raise SystemExit(f"{name}: sounds at MIDI {got:.2f}, not {want} ({s['note']})")
        info['midi'] = round(float(got), 3)
    rng = np.random.default_rng(1)
    x = x + (rng.random(x.shape) - rng.random(x.shape)) / 65536        # dither for the 16-bit file
    encode(HOME / f'{name}.flac', x, 'flac', ['-sample_fmt', 's16', '-compression_level', '12'])
    return name, info


def credits(sources):
    out = ['# Sample credits', '',
           'Every recording in this folder is in the public domain (CC0 1.0): use them in any film, paid or not, with no',
           'credit due. They are named here because the people who recorded them deserve it. Each file was trimmed,',
           'levelled and converted to FLAC. `tools/sound/samples.py` writes this page from `sources.json`.', '']
    for lib, (title, repo, _, by) in LIBS.items():
        rows = [(n, s['path']) for n, s in sorted(sources.items()) if s['from'] == lib]
        if rows:
            out += [f'## {title}', '', f'{repo if repo.startswith("http") else "https://github.com/" + repo}, {by}.',
                    'Licence: [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/).', '',
                    '| File | Source in the library | Licence |', '| --- | --- | --- |']
            out += [f'| `{n}.flac` | `{p}` | CC0 1.0 |' for n, p in rows] + ['']
    (HOME / 'CREDITS.md').write_text('\n'.join(out), encoding='utf-8', newline='\n')


def main():
    ap = argparse.ArgumentParser(description='Fetch and trim the CC0 samples listed in assets/samples/sources.json')
    ap.add_argument('--force', metavar='PREFIX', help='fetch the samples whose name starts with PREFIX again')
    a = ap.parse_args()
    sources = json.loads((HOME / 'sources.json').read_text(encoding='utf-8'))
    idx_file = HOME / 'index.json'
    index = json.loads(idx_file.read_text(encoding='utf-8')) if idx_file.exists() else {}
    todo = [n for n in sources if n not in index or not (HOME / f'{n}.flac').exists()
            or (a.force is not None and n.startswith(a.force))]
    for repo in {LIBS[sources[n]['from']][1] for n in todo}:
        if repo.startswith('http'):
            archive(repo)                       # once, before eight threads ask for it
    with cf.ThreadPoolExecutor(8) as ex:
        for name, info in ex.map(lambda n: fetch(n, sources[n]), todo):
            index[name] = info
            print(f"{name:22s} {info['seconds']:5.2f} s" + (f"  MIDI {info['midi']:.2f}" if 'midi' in info else ''))
    for f in HOME.glob('*.flac'):
        if f.stem not in sources:
            print(f'removing {f.name}: no longer listed')
            f.unlink()
    rows = ',\n'.join(f'  {json.dumps(k)}: {json.dumps(index[k])}' for k in sorted(index) if k in sources)
    idx_file.write_text('{\n' + rows + '\n}\n', encoding='utf-8', newline='\n')
    credits(sources)
    mb = sum(f.stat().st_size for f in HOME.glob('*.flac')) / 1e6
    print(f'{len(sources)} samples, {mb:.1f} MB')


if __name__ == '__main__':
    main()
