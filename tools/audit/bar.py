# /// script
# requires-python = ">=3.10"
# dependencies = ["numpy>=1.26", "scipy>=1.11"]
# ///
"""Measure a finished film on the things that separate a strong launch film from a weak one, picture and sound.

Run by tools/cli/bar.mjs (npm run bar). One JSON object per file on stdout: {"file": ..., "m": {metric: value}}.
The picture is read at 10 fps, 256 x 144; the sound at 48 kHz stereo.
"""
import json
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor

import numpy as np
from scipy import ndimage, signal

W, H, FPS, SR = 256, 144, 10, 48000


def picture(path):
    vf = f"fps={FPS},scale={W}:{H}:force_original_aspect_ratio=decrease:flags=area,pad={W}:{H}:-1:-1"
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-vf", vf, "-pix_fmt", "rgb24", "-f", "rawvideo", "-"], capture_output=True).stdout
    n = len(raw) // (W * H * 3)
    v = np.frombuffer(raw[: n * W * H * 3], np.uint8).reshape(n, H, W, 3).astype(np.int16)
    move = np.array([0.0] + [float(np.abs(v[i] - v[i - 1]).mean()) for i in range(1, n)])
    fill, grounds, sat = [], [], []
    for f in v:
        q = (f >> 4).reshape(-1, 3)
        key = (q[:, 0] << 8) | (q[:, 1] << 4) | q[:, 2]
        top = np.bincount(key, minlength=4096).argmax()
        g = f.reshape(-1, 3)[key == top].mean(0)
        away = np.abs(f - g).max(2) > 28
        # what a viewer reads as covered: marks plus the small gaps between them
        fill.append(float(ndimage.binary_closing(away, iterations=3).mean()))
        grounds.append(g)
        mx, mn = f.max(2), f.min(2)
        sat.append(float(((mx - mn) > 60).mean()))
    still = move < 0.12
    runs, run = [0], 0
    for s in still:
        run = run + 1 if s else 0
        runs.append(run)
    # a change of ground: the new ground has to hold for half a second
    gs = np.array(grounds)
    changes, last = 0, gs[0]
    for i in range(len(gs) - 5):
        if np.abs(gs[i] - last).max() > 40 and np.abs(gs[i : i + 5] - gs[i]).max() < 25:
            changes += 1
            last = gs[i]
    sec = n / FPS
    # what is new since a second ago: the share of the picture that differs. A stretch where little does is a film waiting.
    fresh = np.array([float((np.abs(v[i + FPS] - v[i]).max(2) > 28).mean()) for i in range(max(0, n - FPS))] or [0.0])
    gap = wait = 0
    for x in fresh:
        wait = wait + 1 if x < 0.08 else 0
        gap = max(gap, wait)
    return {
        "seconds": round(sec, 1),
        "motion": round(float(move.mean()), 2),
        "still_share": round(float(still.mean()), 3),
        "longest_still": round(max(runs) / FPS, 1),
        "fill": round(float(np.median(fill)), 3),
        "empty_share": round(float((np.array(fill) < 0.06).mean()), 3),
        "ground_changes_30s": round(changes * 30 / sec, 1),
        "colour": round(float(np.mean(sat)), 3),
        "hook": round(float(move[1 : 1 + int(1.5 * FPS)].mean()), 2),
        "longest_wait": round(gap / FPS + (1 if gap else 0), 1),
        "light_range": round(float(np.percentile(v.mean((1, 2, 3)), 95) - np.percentile(v.mean((1, 2, 3)), 5)) / 255, 2),
    }


def flat_share(path):
    """Share of the frame where nothing at all happens: 8 px squares, at 480 x 272, whose brightness stays within 3 of 255.
    Light, photographs, paper, paint and depth all break it up. Flat colour with boxes on it does not."""
    w, h = 480, 272
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-vf", f"fps=1,scale={w}:{h}:flags=area", "-pix_fmt", "gray", "-f", "rawvideo", "-"], capture_output=True).stdout
    n = len(raw) // (w * h)
    if not n:
        return None
    v = np.frombuffer(raw[: n * w * h], np.uint8).reshape(n, h // 8, 8, w // 8, 8).astype(np.int16)
    return round(float((v.max((2, 4)) - v.min((2, 4)) <= 3).mean()), 3)


def richest(path):
    """How much there is to look at when there is most to look at: the colours (4 bits a channel) that cover 95% of the picture, 480 x 272, once a second, in the richest tenth of the film.
    A drawn creature, a real screen, a sky or a photograph holds hundreds. Two flat colours with bars and discs on them hold a dozen."""
    w, h = 480, 272
    vf = f"fps=1,scale={w}:{h}:force_original_aspect_ratio=decrease,pad={w}:{h}:-1:-1"
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-vf", vf, "-frames:v", "90", "-pix_fmt", "rgb24", "-f", "rawvideo", "-"], capture_output=True).stdout
    n = len(raw) // (w * h * 3)
    if not n:
        return None
    q = np.frombuffer(raw[: n * w * h * 3], np.uint8).reshape(n, -1, 3).astype(np.int32) >> 4
    key = (q[..., 0] << 8) | (q[..., 1] << 4) | q[..., 2]
    held = [int(np.searchsorted(np.cumsum(np.sort(np.bincount(k, minlength=4096))[::-1]), 0.95 * w * h) + 1) for k in key]
    return round(float(np.percentile(held, 90)))


def sound(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-vn", "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True).stdout
    a = np.frombuffer(raw[: len(raw) // 8 * 8], np.float32).reshape(-1, 2)
    if len(a) < SR:
        return {}
    mid, side = a.mean(1), (a[:, 0] - a[:, 1]) / 2
    f, _, z = signal.stft(mid, SR, nperseg=2048, noverlap=2048 - 480)
    p = np.abs(z) ** 2
    total = p.sum() + 1e-12
    band = lambda lo, hi: p[(f >= lo) & (f < hi)].sum(0)
    logm = np.log1p(1000 * np.abs(z))
    flux = np.maximum(0, np.diff(logm, axis=1)).mean(0)
    peaks, _ = signal.find_peaks(flux, height=np.median(flux) + 1.2 * flux.std(), distance=6)
    # level per second: how much the arrangement breathes
    sec = len(mid) // SR
    lv = 20 * np.log10(np.sqrt((mid[: sec * SR].reshape(sec, SR) ** 2).mean(1)) + 1e-6)
    low = 10 * np.log10(band(30, 150)[: sec * 100].reshape(-1, 100).mean(1) + 1e-12) if band(30, 150).size >= sec * 100 else np.array([0.0])
    err = subprocess.run(["ffmpeg", "-hide_banner", "-i", path, "-vn", "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True, encoding="utf8", errors="replace").stderr
    tail = err[err.rfind("Summary:") :]
    grab = lambda k: float(tail.split(k)[1].split()[0]) if k in tail else None
    return {
        "lufs": grab("I:"),
        "loudness_range": grab("LRA:"),
        "onsets_per_s": round(len(peaks) / (len(mid) / SR), 2),
        "low_db": round(float(10 * np.log10(band(30, 150).sum() / total)), 1),
        "air_db": round(float(10 * np.log10(band(6000, 18000).sum() / total + 1e-12)), 1),
        "width_db": round(float(20 * np.log10((np.sqrt((side**2).mean()) + 1e-7) / (np.sqrt((mid**2).mean()) + 1e-7))), 1),
        "low_swing_db": round(float(np.percentile(low, 90) - np.percentile(low, 10)), 1),
        "level_swing_db": round(float(np.percentile(lv, 90) - np.percentile(lv, 10)), 1),
    }


def one(path):
    try:
        return {"file": path, "m": {**picture(path), "flat_share": flat_share(path), "richest": richest(path), **sound(path)}}
    except Exception as e:  # one bad file must not stop a batch
        return {"file": path, "error": str(e)}


if __name__ == "__main__":
    with ThreadPoolExecutor(6) as pool:
        for r in pool.map(one, sys.argv[1:]):
            print(json.dumps(r), flush=True)
