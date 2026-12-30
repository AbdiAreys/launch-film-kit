# /// script
# requires-python = ">=3.10"
# dependencies = ["numpy>=1.26", "scipy>=1.11"]
# ///
"""Mix and master a film: put every sound on its picture event, make room for it in the music, and bring it to level.

  uv run tools/sound/mix.py hourfold --bed out/hourfold/sound/score.wav      (npm run sound -- hourfold runs this for you)

Reads   out/<film>/events.json            from events.mjs: every picture event and its frame
        films/<film>/sound/cues.json      which sound plays on which event (below)
        out/<film>/sound/foley/index.json from foley.py: the files of each sound, and where in each the hit is
        the bed                           any stereo music file as long as the film: score.py, conform.py, your own
Writes  out/<film>/mix.wav                the master, 24-bit, exactly as long as the film
        out/<film>/sound/                 mix-social.wav (3 dB louder), music-only.wav, foley-bus.wav, cues-placed.json

What it does
  1. Levels the bed, with an optional gain per bar.
  2. Puts each sound's hit on its event's frame. A cue never names a frame: move the picture and the sound follows.
  3. Splits the bed at 300 Hz. The kick and the bass never move; everything above dips for a moment under each cue.
  4. Audibility: every cue against the dipped music in its own 50 ms, in whichever band it is strongest. A cue under
     its class's target is raised, within a limit, and a hero still masked after that gets a deeper dip.
  5. Master: gain to the loudness target, 4x oversampled limiter, a short closing fade, exact length.
  6. Checks itself: finds every cue's hit again in its own audio and compares it with the event's frame, and names the
     sounds that are all edge and no weight.

THE CUES (films/hourfold/sound/cues.json is a whole one)

{
  "bed": {"lufs": -16, "bars": {"8": -1.5}},
  "master": {"lufs": -14, "ceiling": -1.6, "fade": 0.35},
  "space": "studio",               which room the "room" of every cue is: the one the score's instruments are sent to
  "bus": {"glue": 1.5, "drive": 2, "clip": 2},     music and effects together through one compressor, warmth and peak rounding (dB),
                                                   so a stone and a drum sound like one record. Leave it out for none
  "cues": [
    {"on": "hook.land.*",            an event id from timing.ts, * for a run of them, or a list of ids
     "play": ["tap-light", "tap-heavy"],   a sound from foley.json or sfx.json, or a list dealt out in order
     "level": [-12, -6],             peak in dBFS, against a bed at -16 LUFS
     "pan": [-0.3, 0.3],             -1 to 1; a rule of thumb is (x - 0.5) * 1.2 for a thing at x across the screen
     "class": "hero",                hero | secondary | texture | key | felt: how far it must stand out, how far the music dips
     "room": -15,                    dB of the score's own room on it, so both sound recorded in one place
     "offset_ms": -330,              only when the sound must start before the thing it belongs to; say why in "why"
     "sharp": "why"}],               keeps a sound the check calls SHARP: someone heard it in the film and wants the edge
  "dips": [{"on": "find.lock", "db": 4, "hold": 0.3, "release": 0.4}],     a dip of your own
  "silent": {"sign.url": "why"}      events that make no sound on purpose: any event in neither list is reported
}
"""
import argparse
import fnmatch
import json
import sys
import tempfile
from pathlib import Path

import numpy as np

from audio import REPO, SR, band, db, decode, drive, edge, encode, ffmpeg, is_sharp, lin, loudness, rms_env, rng_for
from score import convolve, glue, impulse, round_peaks

#            stand out by  raise at most  peak limit  dip under it  deeper dip if still masked
CLASSES = {'hero':      (4.0, 10.0, -2.5, 4.5, 5.0),
           'secondary': (1.0, 9.0, -5.0, 2.5, 3.0),
           'key':       (-6.0, 12.0, -17.0, 0.8, 0.0),
           'texture':   (-4.0, 7.0, -12.0, 0.0, 0.0),
           'felt':      (-6.0, 0.0, 0.0, 1.0, 1.0)}      # what sfx-plan.json plays: exactly as loud as the plan says, and the music gives at most 2 dB
LOST = 4.0                                      # this far under its target, a cue counts as inaudible
BANDS = [(60, 400), (400, 2500), (2500, 11000)]


def matching(pattern, events):
    """The events a pattern names, in film order. 'a.b.*' takes a run in its own order."""
    out = []
    for p in [pattern] if isinstance(pattern, str) else pattern:
        got = [e for e in events if fnmatch.fnmatchcase(e, p)]
        if not got:
            raise SystemExit(f'cues.json: no picture event matches {p!r}')
        out += sorted(got, key=lambda e: (events[e], e))
    return out


def deal(v, i, default=None):
    v = default if v is None else v
    return v[i % len(v)] if isinstance(v, list) else v


def place(sheet, film, foley):
    """Every cue as a placed sound: its samples, where they start, and what it promised."""
    index = json.loads((foley / 'index.json').read_text(encoding='utf-8'))
    events, used, placed = film['events'], {}, []
    for c in sheet['cues']:
        if c.get('class', 'secondary') not in CLASSES:
            raise SystemExit(f"cues.json: {c['on']}: no class {c['class']!r}. There are: {', '.join(CLASSES)}")
        for i, ev in enumerate(matching(c['on'], events)):
            name = deal(c['play'], i)
            if name not in index:
                raise SystemExit(f"cues.json: {ev} plays {name!r}, which is not in {foley / 'index.json'}")
            k = used.get(name, 0)
            used[name] = k + 1
            f = index[name][k % len(index[name])]
            x = decode(foley / f['file'], 1)
            x = x / np.abs(x).max()
            at = events[ev] / film['fps'] + c.get('offset_ms', 0) / 1000
            placed.append(dict(event=ev, sound=name, file=f['file'], source=f['from'], frame=events[ev], at=at, x=x, start=int(round((at - f['hit']) * SR)),
                               level=float(deal(c.get('level'), i, -10)), pan=float(deal(c.get('pan'), i, 0)), room=deal(c.get('room'), i), cls=c.get('class', 'secondary'), gain=0.0,
                               offset=c.get('offset_ms', 0), whole=f.get('whole', False), comes=f.get('comes'), sharp_ok=bool(c.get('sharp'))))
    return sorted(placed, key=lambda p: p['at'])


def dip_curve(dips, n):
    """Gain of the music above 300 Hz. Overlapping dips take the deeper one, they do not add up."""
    g = np.zeros(n)
    for at, depth, hold, release in dips:
        if depth <= 0:
            continue
        seg = np.concatenate([np.linspace(0, -depth, int(0.006 * SR), endpoint=False), np.full(int(hold * SR), -depth),
                              -depth * (0.5 + 0.5 * np.cos(np.linspace(0, np.pi, int(release * SR))))])
        a = int((at - 0.008) * SR)
        seg = seg[max(0, -a):]
        a = max(0, a)
        seg = seg[:max(0, n - a)]
        g[a:a + len(seg)] = np.minimum(g[a:a + len(seg)], seg)
    return lin(g)


class Masking:
    """How far a cue stands out of the music, in dB, in the band where it stands out most. A band counts only if the
    cue really lives there (within 14 dB of its strongest)."""

    def __init__(self, music):
        self.music = [band(music, lo, hi) for lo, hi in BANDS]

    def __call__(self, p):
        w, best, own = int(0.05 * SR), [], []
        for m, (lo, hi) in zip(self.music, BANDS):
            x = p['bands'].setdefault((lo, hi), band(np.concatenate([p['x'], np.zeros(w)]), lo, hi)) * lin(p['level'] + p['gain'])
            e = rms_env(x, 50)
            i = int(np.argmax(e))
            s = p['start'] + i
            seg = m[max(0, s - w // 2):s + w // 2]
            own.append(float(db(e[i])))
            best.append(own[-1] - float(db(np.sqrt(np.mean(seg ** 2)) if len(seg) else 0, 1e-4)))
        return max(b for b, o in zip(best, own) if o > max(own) - 14)


def found_at(p):
    """Where a listener would put the hit, in seconds: the first time the sound is a quarter as strong as it gets.
    A take that plays whole ("at": "start" in sfx.json) counts from its first sound, a thirtieth of its loudest.
    One that comes slowly has no hit: a swell of air is where it is loudest, and a chord that opens is there at two thirds
    of its height. It looks at the audio only, so a wrong hit point in the index shows up here."""
    if p['comes']:
        e = rms_env(p['x'], 60 if p['comes'] == 'peak' else 20)
        return (p['start'] + int(np.argmax(e if p['comes'] == 'peak' else e > e.max() * 2 / 3))) / SR
    e = rms_env(p['x'] if p['whole'] else band(p['x'], lo=250), 4)
    return (p['start'] + int(np.argmax(e > e.max() / (30 if p['whole'] else 4)))) / SR


def master(x, out, n, target, ceiling, fade):
    with tempfile.TemporaryDirectory() as tmp:
        pre, lim = Path(tmp) / 'pre.wav', Path(tmp) / 'lim.wav'
        gain = target - loudness(x)[0]
        for _ in range(8):
            encode(pre, x * lin(gain))
            ffmpeg(['-i', pre, '-af', f'aresample={4 * SR},alimiter=limit={float(lin(ceiling)):.4f}:attack=3:release=70:level=false:latency=true,'
                    f'aresample={SR}', '-c:a', 'pcm_f32le', lim])
            y = decode(lim, 2)
            y = np.vstack([y, np.zeros((max(0, n - len(y)), 2))])[:n]
            nf = int(fade * SR)
            if nf:
                y[-nf:] *= (np.cos(np.linspace(0, np.pi / 2, nf)) ** 2)[:, None]
            i, tp, lra = loudness(y)
            if abs(i - target) < 0.04:
                break
            gain += target - i
    encode(out, y, 'pcm_s24le')
    i, tp, lra = loudness(out)
    body = slice(0, len(y) - int(fade * SR))             # the closing fade is not the limiter's doing
    held = max(0.0, float(np.percentile(db(rms_env(x * lin(gain), 5), 1e-4)[body] - db(rms_env(y, 5), 1e-4)[body], 99.5)))
    return dict(file=out.relative_to(REPO).as_posix(), lufs=i, true_peak=tp, range=lra, gain_db=round(float(gain), 1), limiter_db=round(held, 1), samples=len(y))


def main():
    ap = argparse.ArgumentParser(description="Mix and master a film (the cue format is at the top of this file)")
    ap.add_argument('film', help='the name of a folder in films/')
    ap.add_argument('--bed', required=True, help='the music, as long as the film')
    ap.add_argument('--cues', help='default: films/<film>/sound/cues.json')
    ap.add_argument('--foley', help='default: out/<film>/sound/foley')
    a = ap.parse_args()
    out = REPO / 'out' / a.film
    film = json.loads((out / 'events.json').read_text(encoding='utf-8'))
    sheet = json.loads(Path(a.cues or REPO / 'films' / a.film / 'sound' / 'cues.json').read_text(encoding='utf-8'))
    n = int(round(film['frames'] / film['fps'] * SR))

    bed = decode(a.bed, 2)
    if abs(len(bed) - n) > SR * 0.02:
        sys.exit(f'the bed is {len(bed) / SR:.3f} s and the film is {n / SR:.3f} s: conform it first (tools/sound/conform.py)')
    bed = np.vstack([bed, np.zeros((max(0, n - len(bed)), 2))])[:n]
    b = sheet.get('bed', {})
    bed *= lin(b.get('lufs', -16) - loudness(bed)[0])
    if b.get('bars'):
        g, bar = np.zeros(n), film['bar_frames'] / film['fps'] * SR
        for k, v in b['bars'].items():
            lo, _, hi = k.partition('-')
            g[int(round((int(lo) - 1) * bar)):int(round(int(hi or lo) * bar))] = v
        bed *= lin(np.convolve(np.pad(g, 600, 'edge'), np.ones(1200) / 1200, 'same')[600:-600])[:, None]

    placed = place(sheet, film, Path(a.foley) if a.foley else out / 'sound' / 'foley')
    sharp = {p['sound']: edge(p['x']) for p in placed if p['cls'] in ('hero', 'secondary') and not p['sharp_ok'] and is_sharp(p['x'])}
    for p in placed:
        p['bands'] = {}
        if p['start'] < 0:
            p['x'], p['start'] = p['x'][-p['start']:], 0
    heard = {p['event'] for p in placed}
    silent = {e for k in sheet.get('silent', {}) for e in matching(k, film['events'])}
    forgotten = [e for e in film['events'] if e not in heard | silent]

    low = band(bed, hi=300, order=4)
    rest = bed - low
    dips = [(p['at'], CLASSES[p['cls']][3], 0.05, 0.16) for p in placed]
    for d in sheet.get('dips', []):
        dips += [(film['events'][e] / film['fps'], d['db'], d.get('hold', 0.1), d.get('release', 0.2)) for e in matching(d['on'], film['events'])]
    hear = Masking((low + rest * dip_curve(dips, n)[:, None]).mean(1))
    extra = []
    for p in placed:
        want, most, cap, _, deeper = CLASSES[p['cls']]
        p['gain'] = float(np.clip(want + 0.3 - hear(p), 0, max(0, min(most, cap - p['level']))))
        short = want - hear(p)
        if short > 0 and deeper:
            extra.append((p['at'], CLASSES[p['cls']][3] + min(short + 1, deeper), 0.06, 0.18))
    music = low + rest * dip_curve(dips + extra, n)[:, None]
    hear = Masking(music.mean(1))

    foley, send = np.zeros((n, 2)), np.zeros((n, 2))
    for p in placed:
        m = min(len(p['x']), n - p['start'])
        ang = (np.clip(p['pan'], -1, 1) + 1) * np.pi / 4
        x = p['x'][:m, None] * lin(p['level'] + p['gain']) * np.array([np.cos(ang), np.sin(ang)]) * np.sqrt(2)
        foley[p['start']:p['start'] + m] += x
        if p['room'] is not None:
            send[p['start']:p['start'] + m] += x * lin(p['room'])
    space = sheet.get('space', 'room')
    foley += convolve(send, impulse(space, rng_for(sheet.get('seed', 1), space)))
    side = band((foley[:, 0] - foley[:, 1]) / 2, lo=180, order=3)      # the weight of a hit stays in the middle
    foley = np.stack([foley.mean(1) + side, foley.mean(1) - side], 1)

    work = out / 'sound'
    encode(work / 'foley-bus.wav', foley)
    encode(work / 'music-ducked.wav', music)
    m = sheet.get('master', {})
    kw = dict(n=n, ceiling=m.get('ceiling', -1.6), fade=m.get('fade', 0.35))
    target = m.get('lufs', -14)
    bus = sheet.get('bus', {})
    together = round_peaks(drive(glue(music + foley, bus.get('glue', 0), 60 / film['bpm']), bus.get('drive', 0)), bus.get('clip', 0))
    masters = dict(mix=master(together, out / 'mix.wav', target=target, **kw),
                   music_only=master(bed, work / 'music-only.wav', target=target, **kw),
                   social=master(together, work / 'mix-social.wav', target=target + 3, **kw))

    report, off, lost = [], [], []
    for p in placed:
        s, at = hear(p), found_at(p)
        err = (at - p['at']) * film['fps']
        row = dict(event=p['event'], frame=p['frame'], at=round(p['at'], 4), hit_frame=round(at * film['fps'] - p['offset'] / 1000 * film['fps'], 2), sound=p['file'], source=p['source'], cls=p['cls'], level_db=round(p['level'] + p['gain'], 1),
                   raised_db=round(p['gain'], 1), stands_out_db=round(s, 1), error_frames=round(err, 2), offset_ms=p['offset'])
        report.append(row)
        off += [row] if abs(err) > 0.5 else []
        lost += [row] if s < CLASSES[p['cls']][0] - LOST else []
    (work / 'cues-placed.json').write_text(json.dumps(dict(masters=masters, off_frame=off, inaudible=lost, no_sound=forgotten, sharp=sorted(sharp), cues=report), indent=1) + '\n', encoding='utf-8')

    for k, v in masters.items():
        print(f"{k:11s} {v['samples'] / SR:.3f} s  {v['lufs']:.1f} LUFS  true peak {v['true_peak']:.1f} dBTP  range {v['range']:.1f} LU  limiter at most {v['limiter_db']:.1f} dB")
    for cls in CLASSES:
        v = [r for r in report if r['cls'] == cls]
        if v:
            o = [r['stands_out_db'] for r in v]
            print(f"{cls:11s} {len(v):3d} cues, {np.median(o):+5.1f} dB over the music (lowest {min(o):+.1f}), {sum(r['raised_db'] > 0 for r in v)} raised, worst frame error {max(abs(r['error_frames']) for r in v):.2f}")
    for r in off:
        print(f"OFF FRAME   {r['event']} ({r['sound']}) is {r['error_frames']:+.2f} frames from its event")
    for r in lost:
        print(f"INAUDIBLE   {r['event']} ({r['sound']}) is {r['stands_out_db']:+.1f} dB against the music, a {r['cls']} needs {CLASSES[r['cls']][0]:+.0f}")
    for k, (rise, contact) in sorted(sharp.items()):
        print(f"SHARP       {k} is at full level in {rise:.1f} ms with its contact {contact:+.0f} dB against its body: a dry knock, and knocks make a film feel cheap. "
              'Make it a soft low note of the key (docs/craft-sound.md), or keep it with a "sharp" reason on the cue')
    for e in forgotten:
        print(f'NO SOUND    {e}: give it a cue, or say why not under "silent"')
    sys.exit(3 if off or lost or forgotten else 0)


if __name__ == '__main__':
    main()
