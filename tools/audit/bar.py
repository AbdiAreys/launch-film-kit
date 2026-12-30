# /// script
# requires-python = ">=3.10"
# dependencies = ["numpy>=1.26", "scipy>=1.11", "opencv-python-headless>=4.9"]
# ///
"""Measure a finished film on the things that separate a strong launch film from a weak one, picture and sound.

Run by tools/cli/bar.mjs (npm run bar). One JSON object per file on stdout: {"file": ..., "m": {metric: value}}.
The picture is read at 10 fps, 256 x 144, at 15 fps, 320 x 180, for what moves at once, at 30 fps, 160 x 90, for how often it rests, and at 3 fps, 800 x 450, for how long it stays with one picture; the sound at 48 kHz stereo.
"""
import json
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor

import cv2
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


def at_once(path):
    """How full of movement a moment is: the share of the picture that moves from one frame to the next, and in how many
    directions, of eight, it goes. A whole picture that slides, turns or grows is one movement, however large it is, so
    neither a spinning ground nor a camera that zooms looks like a crowd."""
    w, h, c = 320, 180, 10
    vf = f"fps=15,scale={w}:{h}:force_original_aspect_ratio=decrease:flags=area,pad={w}:{h}:-1:-1"
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-vf", vf, "-pix_fmt", "rgb24", "-f", "rawvideo", "-"], capture_output=True).stdout
    n = len(raw) // (w * h * 3)
    if n < 2:
        return {}
    v = np.frombuffer(raw[: n * w * h * 3], np.uint8).reshape(n, h, w, 3)
    cells = lambda a: a.reshape(h // c, c, w // c, c).mean((1, 3))
    ys, xs = np.mgrid[0 : h // c, 0 : w // c].astype(np.float32) * c + c / 2
    dis = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_FAST)
    grey = [cv2.cvtColor(f, cv2.COLOR_RGB2GRAY) for f in v]
    share, ways = [], []
    for i in range(1, n):
        moves = cells(np.abs(v[i].astype(np.int16) - v[i - 1]).max(2).astype(np.float32)) > 3
        flow = dis.calc(grey[i - 1], grey[i], None)
        fx, fy = cells(flow[..., 0]), cells(flow[..., 1])
        eighth = ((np.arctan2(fy, fx) + np.pi) / (np.pi / 4)).astype(int) % 8
        count = lambda m: int((np.bincount(eighth[m], minlength=8) >= 5).sum())
        goes = moves & (np.hypot(fx, fy) > 0.6)
        k = count(goes)
        if k > 1:
            a = np.stack([xs[goes], ys[goes]], 1)
            cv2.setRNGSeed(0)
            _, same = cv2.estimateAffinePartial2D(a, a + np.stack([fx[goes], fy[goes]], 1).astype(np.float32), ransacReprojThreshold=0.7)
            if same is not None:
                rest = goes.copy()
                rest[goes] = same.ravel() == 0
                k = 1 + count(rest)
        share.append(moves.mean())
        ways.append(k)
    return {"at_once": round(float(np.mean(share)), 3), "ways": round(float(np.mean(ways)), 1)}


def calm(path):
    """How a film breathes: the share of its frames in which nearly nothing changes from the one before, and how often it rests. A change is a pixel that moves by more than 10 of 255;
    a rest is 9 frames or more, at 30 a second, in each of which less than 2% of the picture changes."""
    w, h = 160, 90
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-vf", f"fps=30,scale={w}:{h}", "-pix_fmt", "gray", "-f", "rawvideo", "-"], capture_output=True).stdout
    n = len(raw) // (w * h)
    v = np.frombuffer(raw[: n * w * h], np.uint8).reshape(n, h, w).astype(np.int16)
    d = (np.abs(np.diff(v, axis=0)) > 10).mean((1, 2)) if n > 1 else np.zeros(1)
    rests = run = 0
    for x in [*(d < 0.02), False]:
        if x:
            run += 1
        else:
            rests += run >= 9
            run = 0
    return {"calm_share": round(float((d < 0.01).mean()), 3), "rests_10s": round(rests / max(n / 30, 0.1) * 10, 1), **changes(v, n / 30)}


def changes(v, seconds):
    """How a film gets from one picture to the next. A hard cut: more than a fifth of the picture is another one, all in one frame. Pictures that flash by, up to 12 frames apart, are one cut.
    A change that travels: five frames or more in a row in each of which a tenth of the picture changes, and none of them does most of it."""
    if len(v) < 4:
        return {}
    step = np.abs(np.diff(v, axis=0))
    d, share = step.mean((1, 2)), (step > 14).mean((1, 2))
    cuts = [i for i in range(1, len(d) - 1) if share[i] > 0.22 and d[i] > 2.2 * max(d[i - 1], d[i + 1], 0.6)]
    hard = sum(1 for k, i in enumerate(cuts) if k == 0 or i - cuts[k - 1] > 12)
    travels = i = 0
    while i < len(d):
        j = i
        while j < len(d) and share[j] > 0.10:
            j += 1
        travels += j - i >= 5 and d[i:j].max() < 0.45 * d[i:j].sum()
        i = max(j, i + 1)
    return {"cuts_10s": round(hard / max(seconds, 0.1) * 10, 1), "travel_share": round(float(travels / max(1, travels + hard)), 2)}


def one_picture(path):
    """The longest time, in all, that a film shows one and the same photograph, in seconds, also when it leaves it and comes back. Pictures are told apart by their texture, so another ground,
    another colour, a move, a turn or a little more size does not make a new one. Another photograph does. Three looks a second."""
    w, h, fps = 800, 450, 3
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-vf", f"fps={fps},scale={w}:{h}", "-pix_fmt", "gray", "-f", "rawvideo", "-"], capture_output=True).stdout
    n = len(raw) // (w * h)
    sift, near = cv2.SIFT_create(700, contrastThreshold=0.03), cv2.BFMatcher()
    seen, times = [], []
    for f in np.frombuffer(raw[: n * w * h], np.uint8).reshape(n, h, w):
        points, marks = sift.detectAndCompute(f, None)
        if marks is None or len(marks) < 20:
            continue
        at = np.array([p.pt for p in points], np.float32)
        best, which = 0.08, None
        for k, (at0, marks0) in enumerate(seen):
            good = [m[0] for m in near.knnMatch(marks, marks0, k=2) if len(m) == 2 and m[0].distance < 0.75 * m[1].distance]
            if len(good) < 8:
                continue
            cv2.setRNGSeed(0)
            _, same = cv2.estimateAffinePartial2D(at[[m.queryIdx for m in good]], at0[[m.trainIdx for m in good]], ransacReprojThreshold=5)
            share = 0 if same is None else same.sum() / max(20, min(len(marks), len(marks0)))
            if share > best:
                best, which = share, k
        if which is None:
            seen.append((at, marks))
            times.append(1)
        else:
            times[which] += 1
    return {"one_picture": round(max(times, default=0) / fps, 1)}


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


def hollow(path):
    """Stretches of frames with almost nothing on them: more than nine tenths of the picture is one plain colour. [first, last], in frames of the film.
    A name on its ground may be one of them. A picture that is caught between two others may not: whoever pauses there sees an empty box."""
    w, h = 160, 90
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-vf", f"scale={w}:{h}:flags=area", "-fps_mode", "passthrough", "-pix_fmt", "rgb24", "-f", "rawvideo", "-"], capture_output=True).stdout
    n = len(raw) // (w * h * 3)
    runs = []
    for i, x in enumerate(np.frombuffer(raw[: n * w * h * 3], np.uint8).reshape(n, -1, 3).astype(np.int16)):
        q = (x >> 3) @ np.array([1, 32, 1024])
        ground = x[q == np.bincount(q).argmax()].mean(0)
        if (np.abs(x - ground).max(1) < 7).mean() > 0.9:
            if runs and runs[-1][1] == i - 1:
                runs[-1][1] = i
            else:
                runs.append([i, i])
    return runs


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
        with ThreadPoolExecutor(1) as beside:  # the slowest of them, so it runs beside the others
            same = beside.submit(one_picture, path)
            m = {**picture(path), **at_once(path), **calm(path), "flat_share": flat_share(path), "hollow": hollow(path), **sound(path)}
            return {"file": path, "m": {**m, **same.result()}}
    except Exception as e:  # one bad file must not stop a batch
        return {"file": path, "error": str(e)}


if __name__ == "__main__":
    with ThreadPoolExecutor(6) as pool:
        for r in pool.map(one, sys.argv[1:]):
            print(json.dumps(r), flush=True)
