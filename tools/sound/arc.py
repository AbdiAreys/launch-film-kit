# /// script
# requires-python = ">=3.10"
# dependencies = ["numpy>=1.26", "scipy>=1.11", "pillow>=10"]
# ///
"""Draw a sound arc over time and list what a listener would punish, before anyone listens.

  uv run tools/sound/arc.py public/hourfold/audio/mix.flac --out out/hourfold/sound/arc.png \
      --events out/hourfold/events.json --cues films/hourfold/sound/cues.json
  uv run tools/sound/arc.py mix.wav --ref reference.mp4 --out out/mix/sound/arc.png

The picture (2400 px wide) shows loudness over time (K-weighted, 400 ms windows), the low (under 200 Hz), mid
(200 to 4000 Hz) and high (over 4000 Hz) bands as three thin curves, vertical lines for picture events, and detected
silences shaded. With --ref, the reference's loudness curve sits underneath stretched to the same width.

Findings (the same plain wording as npm run check):
  no contrast       the loudest and quietest 2 s stretches, leaving out the last 2 s, are within 6 LU.
  no silence        nothing drops at least 12 LU below the track's 95th percentile level for 0.2 s or more; the
                    suggestion names the biggest moment so the bar before it can be left empty.
  missing onset     a picture event of a film has no onset within 2 frames of it and no reason in cues.json "silent".
                    When mix.py's cues-placed.json is newer than timing.ts, its measured hits are reused.
  long silence      dead air (under -45 LUFS) for over 1.5 s, not at the start or end, not covered by a --explain span
                    (the CLI passes spans for null entries in conform.json).
  cut off ending    the last 0.1 s is louder than -35 dBFS (RMS).
  dull or harsh     the top octave (over 8 kHz) is more than 12 dB under the 1 to 4 kHz band (dull), or more than
                    6 dB over the reference's same balance (harsh).
"""
import argparse
import fnmatch
import json
import sys
from pathlib import Path

import numpy as np
from scipy import signal
from scipy.ndimage import uniform_filter1d

from audio import REPO, SR, band, decode, loudness

# BS.1770 K-weighting coefficients at 48 kHz.
K1_B = np.array([1.53512485958697, -2.69169618940638, 1.19839281085285])
K1_A = np.array([1.0, -1.69065929318241, 0.73248077421585])
K2_B = np.array([1.0, -2.0, 1.0])
K2_A = np.array([1.0, -1.99004745483398, 0.99007225036621])
FLOOR = 1e-9


def k_weight(x, sr=SR):
    y = signal.lfilter(K1_B, K1_A, x)
    return signal.lfilter(K2_B, K2_A, y)


def _level(power):
    return -0.691 + 10.0 * np.log10(np.maximum(power, FLOOR))


def loudness_curve(x, sr=SR, win=0.4, hop=0.05):
    """K-weighted loudness in LUFS-like units at regular times, window centred on each time."""
    if len(x) == 0:
        return np.array([0.0]), np.array([-90.0])
    y = k_weight(x, sr)
    k = max(1, int(round(win * sr)))
    p = uniform_filter1d(y * y, size=k, mode="nearest")
    step = max(1, int(round(hop * sr)))
    idx = np.arange(0, len(p), step)
    return idx / sr, _level(p[idx])


def short_loudness_curve(x, sr=SR, win=0.05, hop=0.01):
    return loudness_curve(x, sr, win=win, hop=hop)


def silence_regions(x, sr=SR, drop=12.0, min_dur=0.2, win=0.05, hop=0.01):
    """Stretches at least `drop` LU under the 95th percentile level lasting at least `min_dur` seconds."""
    t, lv = short_loudness_curve(x, sr, win=win, hop=hop)
    dur = len(x) / sr
    ref = float(np.percentile(lv, 95))
    quiet = lv <= ref - drop
    regions = []
    i = 0
    while i < len(quiet):
        if not quiet[i]:
            i += 1
            continue
        j = i
        while j + 1 < len(quiet) and quiet[j + 1]:
            j += 1
        start = max(0.0, float(t[i] - win / 2))
        end = min(dur, float(t[j] + hop + win / 2))
        length = end - start
        if length >= min_dur:
            regions.append(dict(start=round(start, 3), end=round(end, 3), duration=round(length, 3), level=round(float(lv[i:j + 1].min()), 1)))
        i = j + 1
    return regions


def dead_air(x, sr=SR, floor=-45.0, min_dur=1.5, win=0.05, hop=0.01):
    """Stretches that are truly empty (under `floor` LUFS), which is not the same as quiet: a soft intro is fine."""
    t, lv = short_loudness_curve(x, sr, win=win, hop=hop)
    out, start = [], None
    for i, q in enumerate(list(lv <= floor) + [False]):
        if q and start is None:
            start = i
        elif not q and start is not None:
            a, b = float(t[start]), float(t[i - 1] + hop)
            if b - a > min_dur:
                out.append(dict(start=round(a, 3), end=round(b, 3), duration=round(b - a, 3)))
            start = None
    return out


def two_second_stretches(x, sr=SR, sec=2.0):
    """Loudest and quietest 2 s stretches, leaving the last 2 s out of the count."""
    n = len(x)
    keep = max(0, n - int(round(2.0 * sr)))
    body = x[:keep] if keep >= int(round(sec * sr)) else x
    y = k_weight(body, sr)
    k = max(1, int(round(sec * sr)))
    if len(y) == 0:
        return -90.0, -90.0, 0.0
    if len(y) <= k:
        lv = _level(np.array([np.mean(y * y)]))
    else:
        p = uniform_filter1d(y * y, size=k, mode="nearest")
        step = max(1, int(round(0.1 * sr)))
        idx = np.arange(k // 2, len(y) - k // 2 + 1, step)
        if len(idx) == 0:
            idx = np.array([len(y) // 2])
        lv = _level(p[idx])
    loud, quiet = float(np.max(lv)), float(np.min(lv))
    return loud, quiet, loud - quiet


def ending_db(x, sr=SR, sec=0.1):
    """RMS level of the last `sec` seconds in dBFS."""
    if len(x) == 0:
        return -90.0
    k = max(1, min(len(x), int(round(sec * sr))))
    tail = x[-k:]
    rms = float(np.sqrt(np.mean(tail * tail)))
    return float(20.0 * np.log10(max(rms, 1e-9)))


def band_balance(x, sr=SR):
    """Top octave (over 8 kHz) against 1 to 4 kHz, in dB (power ratio)."""
    if len(x) < 32:
        return 0.0
    nper = min(16384, max(256, len(x)))
    f, p = signal.welch(x, fs=sr, nperseg=nper, noverlap=nper // 2)
    top = float(p[f > 8000].sum())
    mid = float(p[(f >= 1000) & (f < 4000)].sum())
    return float(10.0 * np.log10((top + 1e-18) / (mid + 1e-18)))


def onset_times(x, sr=SR, hop=0.005, win=0.025):
    """Where new sound starts, from the spectral flux of a short-time spectrum."""
    nper = max(64, int(round(win * sr)))
    nover = max(0, nper - max(1, int(round(hop * sr))))
    _, t, z = signal.stft(x, fs=sr, nperseg=nper, noverlap=nover, boundary="zeros", padded=True)
    if z.size == 0:
        return np.array([])
    mag = np.abs(z)
    lm = np.log1p(100.0 * mag)
    flux = np.maximum(np.diff(lm, axis=1, prepend=lm[:, :1]), 0.0).sum(axis=0)
    k = max(1, int(round(0.15 / hop)))
    env = np.maximum(flux - uniform_filter1d(flux, size=k, mode="nearest"), 0.0)
    if env.size < 3 or float(env.max()) <= 1e-9:
        return np.array([])
    thr = max(float(env.max()) * 0.06, float(np.percentile(env, 99)) * 0.15, 1e-6)
    idx = np.where((env[1:-1] >= env[:-2]) & (env[1:-1] > env[2:]) & (env[1:-1] > thr))[0] + 1
    if len(idx) == 0:
        return np.array([])
    # Keep the strongest peak in each 30 ms stretch.
    keep = []
    for i in idx[np.argsort(-env[idx])]:
        if all(abs(int(i) - int(j)) > max(1, int(round(0.03 / hop))) for j in keep):
            keep.append(int(i))
    return np.sort(t[np.array(keep, dtype=int)])


def biggest_moment(x, sr=SR):
    """Time of the steepest rise in 400 ms loudness, the biggest arrival."""
    t, lv = loudness_curve(x, sr)
    if len(lv) < 2:
        return 0.0
    k = max(1, int(round(0.4 / 0.05)))
    if len(lv) > k:
        rise = lv[k:] - lv[:-k]
        i = int(np.argmax(rise))
        return float(t[i + k])
    return float(t[int(np.argmax(lv))])


def _matches(name, patterns):
    return any(fnmatch.fnmatchcase(name, p) for p in patterns)


def _cue_offset(event, cues):
    if not cues:
        return 0.0
    for c in cues.get("cues", []):
        on = c.get("on")
        pats = [on] if isinstance(on, str) else (on or [])
        if _matches(event, pats):
            off = c.get("offset_ms", 0.0)
            return float(off[0] if isinstance(off, list) else off)
    return 0.0


def event_findings(events, fps, cues, placed, onsets, duration):
    """Picture events with no onset within 2 frames and no reason under cues.json "silent"."""
    if not events:
        return []
    silent = list((cues or {}).get("silent", {}).keys())
    frames_tol = 2.0
    out = []
    if placed is not None and "cues" in placed:
        report = placed.get("cues", [])
        by_event = {}
        for row in report:
            by_event.setdefault(row.get("event"), []).append(row)
        for event, frame in sorted(events.items(), key=lambda kv: (kv[1], kv[0])):
            if _matches(event, silent):
                continue
            rows = by_event.get(event)
            t = frame / fps
            if not rows:
                out.append(dict(level="error", msg=f'picture event "{event}" at frame {frame} ({t:.2f} s) has no sound onset within {frames_tol:g} frames and no reason in cues.json silent.'))
                continue
            best = min(rows, key=lambda r: abs(float(r.get("error_frames", 99.0))))
            err = abs(float(best.get("error_frames", 99.0)))
            if err > frames_tol:
                out.append(dict(level="error", msg=f'picture event "{event}" at frame {frame} ({t:.2f} s) has no sound onset within {frames_tol:g} frames: its sound lands {err:.1f} frames off, and it has no reason in cues.json silent.'))
        return out
    for event, frame in sorted(events.items(), key=lambda kv: (kv[1], kv[0])):
        if _matches(event, silent):
            continue
        target = frame / fps + _cue_offset(event, cues) / 1000.0
        tol = frames_tol / fps
        ok = len(onsets) > 0 and float(np.min(np.abs(onsets - target))) <= tol
        if not ok:
            out.append(dict(level="error", msg=f'picture event "{event}" at frame {frame} ({frame / fps:.2f} s) has no sound onset within {frames_tol:g} frames and no reason in cues.json silent.'))
    return out


def unexplained_parts(region, spans):
    """The pieces of a silence region left after removing spans that explain it on purpose."""
    parts = [(region["start"], region["end"])]
    for s, e in spans:
        nxt = []
        for a, b in parts:
            if e <= a or s >= b:
                nxt.append((a, b))
                continue
            if s > a:
                nxt.append((a, min(s, b)))
            if e < b:
                nxt.append((max(e, a), b))
        parts = nxt
    return [(a, b) for a, b in parts if b > a]


def parse_spans(values):
    out = []
    for text in values or []:
        a, _, b = str(text).partition("-")
        try:
            s, e = float(a), float(b if b else a)
        except ValueError:
            continue
        out.append((min(s, e), max(s, e)))
    return out


def collect_findings(x, sr=SR, ref_x=None, events=None, fps=30.0, cues=None, placed=None, explained=(), bpm=None):
    dur = len(x) / sr
    out = []
    loud, quiet, contrast = two_second_stretches(x, sr)
    if contrast <= 6.0:
        out.append(dict(level="error", msg=f"flat (no contrast): the loudest 2 s stretch is {loud:.1f} LU and the quietest is {quiet:.1f} LU, {contrast:.1f} LU apart (within 6 LU). "
                        "A score that never changes is wallpaper. Give it chapters: hold back the bass and the drums at the start (still music, 6 to 10 LU under the body), leave the last half second to second before the main moment nearly empty, let everything in on that moment, and thin it out where the picture is calm (docs/craft-sound.md, Plan the arc)."))
    silences = silence_regions(x, sr)
    if not silences:
        moment = biggest_moment(x, sr)
        where = f"about {moment:.1f} s"
        if bpm:
            bar_sec = 4 * 60.0 / bpm
            where += f", bar {int(moment // bar_sec) + 1}"
        out.append(dict(level="warn", msg=f"no silence or near-silence anywhere: nothing drops 12 LU for 0.2 s or more. Leave the bar before the biggest moment ({where}) nearly empty."))
    for r in dead_air(x, sr):
        for a, b in unexplained_parts(r, explained):
            length = b - a
            if length > 1.5 and a > 0.25 and b < dur - 0.25:
                out.append(dict(level="error", msg=f"silence from {a:.2f} s to {b:.2f} s ({length:.2f} s) in the middle, and no entry explains it."))
    end = ending_db(x, sr)
    if end > -35.0:
        out.append(dict(level="error", msg=f"the ending is cut off: the last 0.1 s is at {end:.1f} dBFS (louder than -35 dBFS)."))
    balance = band_balance(x, sr)
    if balance < -12.0:
        out.append(dict(level="warn", msg=f"dull: the top octave (over 8 kHz) is {-balance:.1f} dB under the 1 to 4 kHz band (more than 12 dB under)."))
    if ref_x is not None:
        ref_balance = band_balance(ref_x, sr)
        if balance - ref_balance > 6.0:
            out.append(dict(level="warn", msg=f"harsh: the top octave is {balance - ref_balance:.1f} dB over the reference's balance (more than 6 dB over)."))
    if events:
        onsets = onset_times(x, sr) if not (placed is not None and "cues" in placed) else np.array([])
        out += event_findings(events, fps, cues, placed, onsets, dur)
    return out, dict(loud=loud, quiet=quiet, contrast=contrast, silences=silences, end=end, balance=balance, onsets=None)


def _font(size):
    from PIL import ImageFont

    candidates = [
        "C:/Windows/Fonts/segoeui.ttf", "C:/Windows/Fonts/arial.ttf",
        "/System/Library/Fonts/Helvetica.ttc", "/System/Library/Fonts/Supplemental/Arial.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf",
    ]
    for p in candidates:
        if Path(p).is_file():
            try:
                return ImageFont.truetype(p, size)
            except Exception:
                pass
    try:
        return ImageFont.load_default(size=size)
    except TypeError:
        return ImageFont.load_default()


def _nice_step(seconds, target=10):
    raw = max(seconds / max(target, 1), 0.05)
    mag = 10 ** np.floor(np.log10(raw))
    for m in (1, 2, 5, 10):
        if raw <= m * mag:
            return m * mag
    return 10 * mag


def _px(t, dur, x0, x1):
    return x0 + (np.asarray(t) / max(dur, 1e-9)) * (x1 - x0)


def draw_arc(out_path, name, x, stats, sr=SR, events=None, fps=30.0, silences=None, ref_x=None, ref_name="", findings=None):
    from PIL import Image, ImageDraw

    W, H = 2400, 1350
    has_ref = ref_x is not None
    bg, panel, grid = (18, 20, 26), (24, 27, 35), (46, 51, 65)
    text, muted = (232, 230, 222), (150, 155, 170)
    col_loud = (245, 241, 230)
    col_low, col_mid, col_high = (255, 138, 101), (127, 209, 168), (255, 209, 102)
    col_event, col_silence, col_ref = (92, 124, 250), (64, 34, 52), (154, 165, 206)
    img = Image.new("RGB", (W, H), bg)
    dr = ImageDraw.Draw(img)
    f_title, f_sub, f_axis, f_small = _font(34), _font(20), _font(18), _font(16)

    x0, x1 = 92, W - 42
    main_top, main_bottom = 170, (760 if has_ref else 1130)
    dur = len(x) / sr
    t, lv = loudness_curve(x, sr)
    lo = band(x, hi=200, order=3)
    mid = band(x, lo=200, hi=4000, order=3)
    hi = band(x, lo=4000, order=3)
    _, lv_lo = loudness_curve(lo, sr)
    _, lv_mid = loudness_curve(mid, sr)
    _, lv_hi = loudness_curve(hi, sr)
    ref_curve = None
    if has_ref:
        rt, rlv = loudness_curve(ref_x, sr)
        ref_dur = max(len(ref_x) / sr, 1e-9)
        ref_curve = (rt / ref_dur, rlv)

    all_vals = np.concatenate([lv, lv_lo, lv_mid, lv_hi] + ([ref_curve[1]] if ref_curve else []))
    hi_y = float(np.ceil((np.max(all_vals) + 2) / 6.0) * 6.0)
    lo_y = max(float(np.floor((np.percentile(all_vals, 2) - 2) / 6.0) * 6.0), hi_y - 48.0)
    if hi_y - lo_y < 24:
        lo_y = hi_y - 24

    def y_of(v, top, bottom):
        v = np.clip(v, lo_y, hi_y)
        return bottom - (np.asarray(v) - lo_y) / (hi_y - lo_y) * (bottom - top)

    def draw_panel(top, bottom):
        dr.rectangle([x0, top, x1, bottom], fill=panel)
        step = 6.0
        v = np.ceil(lo_y / step) * step
        while v <= hi_y + 1e-6:
            y = float(y_of(v, top, bottom))
            dr.line([(x0, y), (x1, y)], fill=grid, width=1)
            dr.text((x0 - 12, y), f"{v:.0f}", fill=muted, font=f_axis, anchor="rm")
            v += step
        tstep = _nice_step(dur, 11)
        tv = 0.0
        while tv <= dur + 1e-6:
            px = float(_px(tv, dur, x0, x1))
            dr.line([(px, top), (px, bottom)], fill=(34, 38, 49), width=1)
            dr.text((px, bottom + 14), f"{tv:.0f}s", fill=muted, font=f_small, anchor="ma")
            tv += tstep
        dr.rectangle([x0, top, x1, bottom], outline=(62, 68, 84), width=2)

    def draw_label(label, top):
        tw = float(dr.textlength(label, font=f_axis))
        dr.rectangle([x0 + 8, top + 7, x0 + 20 + tw, top + 35], fill=panel)
        dr.text((x0 + 13, top + 12), label, fill=(172, 178, 194), font=f_axis)

    # silences behind everything
    draw_panel(main_top, main_bottom)
    for r in silences or []:
        if r["end"] < 0 or r["start"] > dur:
            continue
        xa = float(_px(max(0, r["start"]), dur, x0, x1))
        xb = float(_px(min(dur, r["end"]), dur, x0, x1))
        if xb > xa:
            dr.rectangle([xa, main_top + 1, max(xa + 1, xb), main_bottom - 1], fill=col_silence)

    for ev, frame in sorted((events or {}).items(), key=lambda kv: (kv[1], kv[0])):
        et = frame / fps
        if 0 <= et <= dur:
            px = float(_px(et, dur, x0, x1))
            dr.line([(px, main_top + 1), (px, main_bottom - 1)], fill=(64, 86, 190), width=1)

    for curve, color, width in ((lv_lo, col_low, 2), (lv_mid, col_mid, 2), (lv_hi, col_high, 2), (lv, col_loud, 4)):
        pts = [(float(px), float(py)) for px, py in zip(_px(t, dur, x0, x1), y_of(curve, main_top, main_bottom))]
        if len(pts) > 1:
            dr.line(pts, fill=color, width=width)
    draw_label("loudness 400 ms  +  low < 200 Hz, mid 200-4000 Hz, high > 4000 Hz", main_top)

    if has_ref:
        ref_top, ref_bottom = 900, 1250
        draw_panel(ref_top, ref_bottom)
        rn, rl = ref_curve
        xs = np.linspace(0, 1, 1200)
        ys = np.interp(xs, rn, rl)
        pxs = x0 + xs * (x1 - x0)
        pts = [(float(px), float(py)) for px, py in zip(pxs, y_of(ys, ref_top, ref_bottom))]
        dr.line(pts, fill=col_ref, width=3)
        draw_label(f"reference: {ref_name} (stretched to the same width)", ref_top)

    # header
    total_lufs = stats.get("lufs")
    lufs_text = f"{total_lufs:.1f} LUFS" if total_lufs is not None else ""
    dr.text((x0, 36), f"Sound arc: {name}", fill=text, font=f_title)
    dr.text((x1, 46), f"{dur:.2f} s   {lufs_text}   contrast {stats['contrast']:.1f} LU   top/mid {stats['balance']:.1f} dB", fill=muted, font=f_sub, anchor="ra")
    # legend
    lx = x0
    ly = 112
    for color, label in ((col_loud, "loudness 400 ms"), (col_low, "low < 200 Hz"), (col_mid, "mid 200-4000 Hz"), (col_high, "high > 4000 Hz"), (col_event, "picture event"), (col_silence, "quiet: 12 LU down")):
        dr.line([(lx, ly), (lx + 34, ly)], fill=color, width=5 if color == col_loud else 3)
        dr.text((lx + 42, ly), label, fill=muted, font=f_small, anchor="lm")
        lx += 42 + int(dr.textlength(label, font=f_small)) + 36

    # footer summary
    fy = H - 44
    errs = sum(1 for f in findings or [] if f["level"] == "error")
    warns = len(findings or []) - errs
    extra = f"   {len(events)} picture events" if events else ""
    extra += f"   {len(silences or [])} silences"
    extra += f"   ending {stats['end']:.1f} dBFS"
    dr.text((x0, fy), f"findings: {errs} error(s), {warns} warning(s){extra}", fill=muted, font=f_axis)
    dr.text((x1, fy), "npm run arc", fill=(90, 96, 112), font=f_small, anchor="ra")

    out_path = Path(out_path)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    img.save(out_path)
    return out_path


def main():
    ap = argparse.ArgumentParser(description="Draw a sound arc PNG and list what a listener would punish (the format and rules are at the top of this file)")
    ap.add_argument("audio")
    ap.add_argument("--name", help="title for the picture (default: file stem)")
    ap.add_argument("--out", help="PNG to write (default: out/<name>/sound/arc.png)")
    ap.add_argument("--events", help="events.json for a film: vertical lines")
    ap.add_argument("--cues", help="the film's cues.json for silent reasons and offsets")
    ap.add_argument("--placed", help="out/<film>/sound/cues-placed.json when it is newer than timing.ts")
    ap.add_argument("--fps", type=float, default=30.0)
    ap.add_argument("--bpm", type=float)
    ap.add_argument("--ref", help="reference video or audio; its loudness curve is drawn under the mix")
    ap.add_argument("--explain", action="append", default=[], metavar="START-END", help="a silence span that on purpose is silent (conform.json null entries)")
    a = ap.parse_args()

    audio_path = Path(a.audio)
    if not audio_path.is_file():
        sys.exit(f"No such audio file: {a.audio}")
    name = a.name or audio_path.stem
    x = decode(audio_path, 1)
    if len(x) < int(0.1 * SR):
        sys.exit(f"{a.audio} is too short to measure.")
    ref_x = None
    ref_name = ""
    if a.ref:
        ref_path = Path(a.ref)
        if not ref_path.is_file():
            sys.exit(f"No such reference file: {a.ref}")
        ref_x = decode(ref_path, 1)
        ref_name = ref_path.name
    events = None
    if a.events:
        ep = Path(a.events)
        if not ep.is_file():
            sys.exit(f"No such events file: {a.events}")
        events = json.loads(ep.read_text(encoding="utf-8")).get("events", {})
    cues = None
    if a.cues:
        cp = Path(a.cues)
        if cp.is_file():
            cues = json.loads(cp.read_text(encoding="utf-8"))
    placed = None
    if a.placed:
        pp = Path(a.placed)
        if pp.is_file():
            placed = json.loads(pp.read_text(encoding="utf-8"))
    explained = parse_spans(a.explain)

    findings, st = collect_findings(x, SR, ref_x=ref_x, events=events, fps=a.fps, cues=cues, placed=placed, explained=explained, bpm=a.bpm)
    lufs = None
    try:
        lufs = float(loudness(audio_path)[0])  # the file itself: a mono fold-down reads up to 3 LU low
    except Exception:
        pass
    st["lufs"] = lufs
    out = Path(a.out) if a.out else (REPO / "out" / name / "sound" / "arc.png")
    draw_arc(out, name, x, st, SR, events=events, fps=a.fps, silences=st["silences"], ref_x=ref_x, ref_name=ref_name, findings=findings)

    summary = f"{name}: {len(x) / SR:.2f} s, {lufs:.1f} LUFS, contrast {st['loud']:.1f} to {st['quiet']:.1f} LU ({st['contrast']:.1f} LU), top/mid {st['balance']:.1f} dB"
    if ref_x is not None:
        summary += f", reference top/mid {band_balance(ref_x, SR):.1f} dB"
    print(summary)
    ordered = sorted(enumerate(findings), key=lambda p: (0 if p[1]["level"] == "error" else 1, p[0]))
    for _, f in ordered:
        print(f"{'ERROR' if f['level'] == 'error' else 'warn '}  {f['msg']}")
    errors = sum(1 for f in findings if f["level"] == "error")
    warns = len(findings) - errors
    print(f"{name}: {'FAIL' if errors else 'pass'}, {errors} error{'' if errors == 1 else 's'}, {warns} warning{'' if warns == 1 else 's'}")
    try:
        shown = out.resolve().relative_to(REPO).as_posix()
    except ValueError:
        shown = str(out)
    print(f"{shown}: 2400 px wide")
    sys.exit(1 if errors else 0)


if __name__ == "__main__":
    main()
