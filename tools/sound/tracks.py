# /// script
# requires-python = ">=3.10"
# dependencies = ["numpy>=1.26", "scipy>=1.11"]
# ///
"""Real music with a licence for it, for a film that has no track of its own: npm run music -- <film> "dark techno" ["dub techno" ...]

Called by tools/cli/music.mjs, which has the usage, and with --fetch <track.json> by sound.mjs. It searches the Internet Archive and ccMixter for tracks that are CC0 or
CC BY (any use, with a credit at most), downloads some of them to out/music/, and measures each: its tempo against the
film's, and whether it sounds like music that was played or produced, or like a few tones that are held.
"""
import argparse
import concurrent.futures as cf
import json
import re
import sys
import urllib.parse
import urllib.request
from pathlib import Path

import numpy as np
from scipy.signal import butter, sosfilt, stft

from audio import REPO, SR, decode

LIBRARY = REPO / 'out' / 'music'
AGENT = {'User-Agent': 'Mozilla/5.0', 'Referer': 'https://ccmixter.org/'}      # ccMixter gives its files only to somebody who comes from its own pages
FREE = re.compile(r'creativecommons\.org/(licenses/by/[\d.]+|publicdomain/zero/[\d.]+)', re.I)  # no NC, no SA, no ND: the film could not be used freely. A public domain "mark" is only somebody's opinion


def filt(x, kind, f, order=2):
    return sosfilt(butter(order, f, kind, fs=SR, output='sos'), x)


def get(url, timeout=25):
    with urllib.request.urlopen(urllib.request.Request(url, headers=AGENT if 'ccmixter.org' in url else {'User-Agent': AGENT['User-Agent']}), timeout=timeout) as r:
        return r.read()


def licence(url):
    m = FREE.search(url or '')
    if not m:
        return None
    return 'CC0 1.0' if 'zero' in m[1].lower() else 'CC BY ' + m[1].split('/')[2]


def first(v):
    return v[0] if isinstance(v, list) and v else v


# ---------------------------------------------------------------- where to look
def archive(words):
    """Items of the Internet Archive, the most downloaded first."""
    free = r'(licenseurl:*licenses\/by\/* OR licenseurl:*publicdomain\/zero*)'
    found = []
    for where in ('collection:netlabels', '-collection:netlabels'):      # a label's own release first: what other people upload is more often not theirs to give away
        q = f'mediatype:audio AND {where} AND (subject:"{words}" OR title:"{words}") AND {free}'
        fields = [('fl[]', 'identifier'), ('fl[]', 'licenseurl'), ('sort[]', 'downloads desc'), ('rows', 60), ('output', 'json')]
        docs = json.loads(get('https://archive.org/advancedsearch.php?' + urllib.parse.urlencode([('q', q), *fields]))).get('response', {}).get('docs', [])
        found += [d['identifier'] for d in docs if licence(first(d.get('licenseurl')))]
    return found


def tidy(title, artist):
    """Net labels write "02. Mas&Delayer - Reverendum [NYB 053]" as the title and their own name as the artist."""
    t = re.sub(r'^\d{1,3}\s*[.\-_)]+\s*|\s*\[[A-Z]{2,}[ \d]*\]$', '', title).strip()
    who, dash, what = t.partition(' - ')
    if dash and (who.lower() == artist.lower() or re.search(r'netlabel|records|various|unknown', artist, re.I)):
        return what.strip(), who.strip()
    return t, artist


def songs(item):
    """The songs of one item: 80 seconds to 12 minutes, so no loops and no mixes of an hour."""
    d = json.loads(get(f'https://archive.org/metadata/{item}'))
    m = d.get('metadata', {})
    lic = licence(first(m.get('licenseurl')))
    if not lic:
        return []
    out = []
    for f in d.get('files', []):
        if f.get('format') not in ('VBR MP3', '320Kbps MP3', '256Kbps MP3', '192Kbps MP3'):
            continue
        t = str(f.get('length', '0')).split(':')
        seconds = sum(float(v or 0) * 60 ** i for i, v in enumerate(reversed(t)))
        if 80 <= seconds <= 720:
            title, artist = tidy(first(f.get('title')) or Path(f['name']).stem, first(f.get('creator') or f.get('artist') or m.get('creator')) or 'unknown artist')
            out.append({'title': title, 'artist': artist, 'licence': lic,
                        'page': f'https://archive.org/details/{item}', 'url': f'https://archive.org/download/{item}/' + urllib.parse.quote(f['name'])})
    return out


def ccmixter(words):
    url = 'https://ccmixter.org/api/query?' + urllib.parse.urlencode({'f': 'json', 'tags': words.replace(' ', '_'), 'lic': 'by', 'sort': 'rank', 'limit': 10})
    out = []
    for d in json.loads(get(url)):
        lic = licence(d.get('license_url'))
        mp3 = next((f for f in d.get('files', []) if str(f.get('download_url', '')).lower().endswith('.mp3')), None)
        if lic and mp3:
            out.append({'title': d.get('upload_name'), 'artist': d.get('user_real_name') or d.get('user_name'), 'licence': lic, 'page': d.get('file_page_url'), 'url': mp3['download_url']})
    return out


# ---------------------------------------------------------------- what it is like
def measure(path, bpm=None):
    x = decode(path, 1)
    seconds = len(x) / SR
    a = int(min(60, seconds / 3) * SR)
    y = x[a:a + 60 * SR]
    low = np.add.reduceat(filt(filt(y, 'highpass', 30), 'lowpass', 150) ** 2, np.arange(0, len(y), 480)) ** .5
    rise = np.maximum(np.diff(low), 0)
    rise -= rise.mean()
    F, f = np.abs(np.fft.rfft(rise * np.hanning(len(rise)), 1 << 18)), np.fft.rfftfreq(1 << 18, .01) * 60
    k = (f > 80) & (f < 160)
    tempo, clear = float(f[k][np.argmax(F[k])]), float(F[k].max() / np.median(F[k]))
    return {'seconds': round(seconds), 'bpm': round(tempo, 2), 'beat': round(clear), **held(y)}


def held(y):
    """Two numbers that tell produced music from a few tones that somebody computed. `lets_go`: how far the middle (200 to 2,000 Hz) falls back
    between the sounds, in dB. `tones`: at how many places of the spectrum 90 % of what is over 150 Hz lies, in a middling moment."""
    n = 8 * SR
    if len(y) > n:
        loud = np.convolve((y ** 2)[::480], np.ones(n // 480), 'valid')
        i = int(np.argmax(loud)) * 480
        y = y[i:i + n]
    mid = filt(filt(y, 'highpass', 200, 4), 'lowpass', 2000, 4)
    level = 10 * np.log10(np.add.reduceat(mid ** 2, np.arange(0, len(mid), 2400))[:-1] + 1e-12)
    f, _, Z = stft(y, SR, nperseg=4096, noverlap=3072)
    P = np.sort(np.abs(Z[f >= 150]) ** 2, 0)[::-1]
    share = np.cumsum(P, 0) / (P.sum(0) + 1e-12)
    return {'lets_go': round(float(np.percentile(level, 90) - np.percentile(level, 10)), 1), 'tones': int(np.median((share < .9).sum(0)))}


def fetch(song):
    name = re.sub(r'[^a-z0-9]+', '-', f"{song['artist']} {song['title']}".lower()).strip('-')[:80] + '.mp3'
    file = LIBRARY / name
    if not file.exists():
        part = file.with_suffix('.part')
        part.write_bytes(get(song['url'], 90))
        part.replace(file)
    return {**song, 'file': file.relative_to(REPO).as_posix(), **measure(file)}


def fetch_one(track):
    """The song that films/<film>/sound/track.json names, downloaded again when this computer does not have it."""
    LIBRARY.mkdir(parents=True, exist_ok=True)
    return fetch(json.loads(Path(track).read_text(encoding='utf8')))['file']


# ---------------------------------------------------------------- where in a song the film's fast and slow parts are
def places(path, want, bpm, peak):
    """The best two places of a song for a film. `want`: the pace of the plan, one number for each beat. `peak`: the beat of its largest moment. Every bar of the song is tried as the
    film's first one: how well does its loudness, beat by beat, go up and down with the plan, and does it come back on the peak?"""
    from analyze import analyse
    m = analyse(path, bpm)
    x = decode(path, 1)
    per, first = m['beat'], m['first_downbeat']
    n = int((len(x) / SR - first) / per)
    at = (np.arange(n + 1) * per + first) * SR
    level = []
    for lo, hi, weight in ((30, 150, .45), (150, 2500, .25), (2500, 9000, .3)):
        p = np.concatenate([[0], np.cumsum(filt(filt(x, 'highpass', lo), 'lowpass', hi) ** 2)])
        k = np.clip(at.astype(int), 0, len(x))
        e = 10 * np.log10(np.diff(p[k]) / (per * SR) + 1e-9)
        level.append(weight * np.clip(e - np.percentile(e, 95), -24, 0))
    level = np.sum(level, 0)
    want = np.asarray(want, float)
    got = []
    for s in range(0, n - len(want) - 1, 4):
        e = level[s:s + len(want)]
        if e[:4].mean() < -17 or e.std() < 1:                       # it begins with nothing, or it is the same all the way
            continue
        r = float(np.corrcoef(want, e)[0, 1])
        back = float(e[peak:peak + 3].mean() - e[max(0, peak - 2):peak].mean()) if peak else 0
        got.append({'bar': s // 4 + 1, 'at': round(first + s * per, 1), 'fits': round(r, 2), 'returns': round(back, 1), 'score': r + min(.4, max(-.2, back / 25))})
    got.sort(key=lambda g: -g['score'])
    best = got[:1]
    return best + [g for g in got if best and abs(g['bar'] - best[0]['bar']) > 4][:1]


def main():
    if sys.argv[1:2] == ['--fetch']:
        return print(fetch_one(sys.argv[2]))
    if sys.argv[1:2] == ['--fit']:
        ask = json.loads(Path(sys.argv[2]).read_text(encoding='utf8'))
        with cf.ProcessPoolExecutor(3) as ex:
            jobs = [ex.submit(places, REPO / f, ask['want'], ask['bpm'], ask['peak']) for f in ask['files']]
            return print(json.dumps([_quiet(lambda j: j.result(), j) for j in jobs]))
    ap = argparse.ArgumentParser()
    ap.add_argument('words', nargs='+')
    ap.add_argument('--bpm', type=float)
    ap.add_argument('--n', type=int, default=16)
    ap.add_argument('--skip', type=int, default=0)
    ap.add_argument('--out', default=str(LIBRARY / 'found.json'))
    a = ap.parse_args()
    LIBRARY.mkdir(parents=True, exist_ok=True)
    found, problems = [], []
    with cf.ThreadPoolExecutor(8) as ex:
        jobs = {ex.submit(f, w): (f.__name__, w) for w in a.words for f in (archive, ccmixter)}
        lists = {}
        for j in cf.as_completed(jobs):
            try:
                lists[jobs[j]] = j.result()
            except Exception as e:
                problems.append(f'{jobs[j][0]} did not answer for "{jobs[j][1]}": {e}')
        items = list(dict.fromkeys(i for w in a.words for i in lists.get(('archive', w), [])))[a.skip:a.skip + a.n]
        for r in ex.map(lambda i: _quiet(songs, i), items):
            found += (r or [])[:3]                       # three songs of a record are enough to know it
        for w in a.words:
            found += lists.get(('ccmixter', w), []) if not a.skip else []
        print(f'{len(found)} songs to listen to', file=sys.stderr)
        done = [r for r in ex.map(lambda s: _quiet(fetch, s), found) if r]
    old = json.loads(Path(a.out).read_text(encoding='utf8')) if Path(a.out).exists() else []
    merged = {r['url']: r for r in [*old, *done]}
    Path(a.out).write_text(json.dumps(list(merged.values()), indent=1, ensure_ascii=False) + '\n', encoding='utf8')
    print(json.dumps({'songs': [r['url'] for r in done], 'problems': problems}))


def _quiet(f, x):
    try:
        return f(x)
    except (Exception, SystemExit):
        return None


if __name__ == '__main__':
    main()
