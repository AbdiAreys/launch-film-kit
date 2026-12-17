# /// script
# requires-python = ">=3.10"
# dependencies = ["numpy>=1.26", "scipy>=1.11", "pillow>=10"]
# ///
"""Turn movement in a video window into stills an agent can read, plus the numbers behind them.

Run by tools/cli/motion.mjs (npm run motion) with a plan file. For every window it writes:

  NN-<label>.jpg   one sheet: an onion overlay 1600 px wide, the curve of the largest mover, and a 4x3 strip of
                   12 frames, each cell labelled with its frame number and time.
  motion.json      the frame numbers, curve points and the one line summary for every sheet.

The onion is the per-pixel median of the window, with up to 8 frames drawn over it tinted from blue (first) to red
(last) at 45% opacity. The mover is the largest connected region of the difference to the median that persists
(scipy.ndimage). When there is no single mover the curve says "no clear single mover" instead of plotting noise.
"""
import argparse
import json
import math
import os
import subprocess
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage

SHEET_W = 1600
ONION_W = 1600
STRIP_COLS, STRIP_ROWS = 4, 3
ONION_MAX = 8
STRIP_MAX = 12
BG = (15, 17, 20)
PANEL = (23, 26, 31)
GRID = (52, 58, 66)
TEXT = (232, 235, 238)
MUTED = (154, 162, 171)
COL_X = (79, 195, 247)
COL_Y = (255, 183, 77)
COL_H = (129, 199, 132)
COL_SPEED = (239, 115, 115)
COL_START = (102, 187, 106)
COL_SETTLE = (255, 213, 79)
COL_PEAK = (239, 83, 80)
ONES = np.ones((3, 3), dtype=bool)


# ---------------------------------------------------------------- fonts and text
_FONT_CANDIDATES = [
    os.environ.get('MOTION_FONT'),
    os.environ.get('STUDY_FONT'),
    'C:/Windows/Fonts/segoeui.ttf',
    'C:/Windows/Fonts/arial.ttf',
    'C:/Windows/Fonts/consola.ttf',
    '/System/Library/Fonts/Supplemental/Arial.ttf',
    '/System/Library/Fonts/Helvetica.ttc',
    '/Library/Fonts/Arial.ttf',
    '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',
    '/usr/share/fonts/dejavu/DejaVuSans.ttf',
    '/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf',
]
_fonts = {}


def font(size):
    if size in _fonts:
        return _fonts[size]
    for p in _FONT_CANDIDATES:
        if p and Path(p).is_file():
            try:
                f = ImageFont.truetype(p, size)
                _fonts[size] = f
                return f
            except Exception:
                pass
    try:
        f = ImageFont.load_default(size=size)
    except TypeError:
        f = ImageFont.load_default()
    _fonts[size] = f
    return f


def text_box(draw, xy, text, f, fill=TEXT, bg=(10, 12, 14), pad=3):
    x, y = xy
    box = draw.textbbox((x, y), text, font=f)
    draw.rectangle((box[0] - pad, box[1] - pad, box[2] + pad, box[3] + pad), fill=bg)
    draw.text((x, y), text, font=f, fill=fill)


def dashed_v(draw, x, y0, y1, fill, width=2, dash=8, gap=6):
    y = y0
    while y < y1:
        draw.line((x, y, x, min(y + dash, y1)), fill=fill, width=width)
        y += dash + gap


# ---------------------------------------------------------------- video input
def ffmpeg_raw(args):
    cmd = ['ffmpeg', '-hide_banner', '-v', 'error', *map(str, args)]
    r = subprocess.run(cmd, capture_output=True)
    if r.returncode != 0:
        msg = r.stderr.decode(errors='replace').strip().splitlines()
        raise SystemExit('ffmpeg failed: ' + (msg[-1] if msg else 'no error text'))
    return r.stdout


def scaled_size(width, src_w, src_h):
    w = max(2, int(width) - int(width) % 2)
    h = max(2, int(round(w * src_h / max(1, src_w) / 2.0)) * 2)
    return w, h


def decode_window(video, start, end, fps, source_fps, width, src_w, src_h):
    count = end - start + 1
    w, h = scaled_size(width, src_w, src_h)
    vf = []
    if abs(fps - source_fps) > 1e-3:
        vf.append(f'fps={fps:.6f}')
    vf.append(f'scale={w}:{h}:flags=area')
    ss = max(0.0, start / fps - 0.0001)
    raw = ffmpeg_raw(['-ss', f'{ss:.9f}', '-i', video, '-vf', ','.join(vf), '-frames:v', count,
                      '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'])
    frame_bytes = w * h * 3
    if len(raw) < frame_bytes:
        raise SystemExit(f'No frames could be decoded from {video} for frames {start} to {end}.')
    actual = min(count, len(raw) // frame_bytes)
    arr = np.frombuffer(raw[:actual * frame_bytes], dtype=np.uint8).reshape(actual, h, w, 3).copy()
    return arr, actual, w, h


def scan_motion(video, source_fps, src_w, src_h):
    """Coarse frame to frame change over the whole video, for choosing the busiest windows."""
    scan_fps = 8.0
    sw, sh = scaled_size(192, src_w, src_h)
    raw = ffmpeg_raw(['-i', video, '-vf', f'fps={scan_fps},scale={sw}:{sh}:flags=area,format=gray',
                      '-f', 'rawvideo', '-pix_fmt', 'gray', '-'])
    n = len(raw) // (sw * sh)
    if n < 2:
        return []
    frames = np.frombuffer(raw[:n * sw * sh], dtype=np.uint8).reshape(n, sh, sw).astype(np.int16)
    act = np.zeros(n, dtype=np.float32)
    act[1:] = np.abs(np.diff(frames, axis=0)).mean(axis=(1, 2))
    return act, scan_fps


def pick_movement_windows(video, plan, fps, total_frames, occupied, want):
    if want <= 0 or total_frames <= 1:
        return []
    try:
        got = scan_motion(video, plan['sourceFps'], plan['sourceWidth'], plan['sourceHeight'])
    except SystemExit:
        return []
    if not got:
        return []
    act, scan_fps = got
    n = len(act)
    win_scan = max(2, int(round(scan_fps)))
    if n <= win_scan:
        starts = [0]
    else:
        starts = list(range(0, n - win_scan + 1))
    scored = []
    for s in starts:
        seg = act[s + 1:s + win_scan + 1]
        if len(seg) == 0:
            continue
        score = float(seg.mean() + 0.5 * seg.max())
        t0, t1 = s / scan_fps, (s + win_scan) / scan_fps
        if any(not (t1 <= a or t0 >= b) for a, b in occupied):
            continue
        scored.append((score, s))
    scored.sort(key=lambda x: -x[0])
    chosen = []
    taken = list(occupied)
    win_frames = max(2, int(round(fps)))
    for _score, s in scored:
        t0, t1 = s / scan_fps, (s + win_scan) / scan_fps
        if any(not (t1 <= a or t0 >= b) for a, b in taken):
            continue
        start_frame = int(round(s / scan_fps * fps))
        start_frame = max(0, min(total_frames - 2, start_frame))
        end_frame = min(total_frames - 1, start_frame + win_frames - 1)
        taken.append((t0, t1))
        chosen.append({
            'label': f'move-f{start_frame}',
            'kind': 'auto',
            'startFrame': start_frame,
            'endFrame': end_frame,
        })
        if len(chosen) >= want:
            break
    return chosen


# ---------------------------------------------------------------- motion analysis
def longest_run(mask):
    best_s, best_n = 0, 0
    cur_s, cur_n = 0, 0
    for i, v in enumerate(mask):
        if v:
            if cur_n == 0:
                cur_s = i
            cur_n += 1
            if cur_n > best_n:
                best_s, best_n = cur_s, cur_n
        else:
            cur_n = 0
    return best_s, best_n


def no_mover(reason, median=None, diff=None, thr=None, clean=None):
    return {
        'clear': False,
        'reason': reason,
        'median': median,
        'diff': diff,
        'threshold': thr,
        'clean': clean,
        'cx': None,
        'cy': None,
        'height': None,
        'speed': None,
        'curve': {'clearMover': False, 'message': 'no clear single mover', 'reason': reason},
    }


def find_mover(frames, fps, start_frame):
    T, H, W = frames.shape[:3]
    f32 = frames.astype(np.float32)
    med = np.median(f32, axis=0)
    diff = np.max(np.abs(f32 - med[None]), axis=3)
    noise = float(np.percentile(diff, 90.0))
    thr = float(min(48.0, max(20.0, noise * 2.5 + 8.0)))
    raw = diff > thr
    min_area = max(24, int(round(0.0003 * H * W)))
    clean = np.zeros((T, H, W), dtype=bool)
    for t in range(T):
        lab, n = ndimage.label(raw[t], structure=ONES)
        if n == 0:
            continue
        areas = np.bincount(lab.ravel())
        keep = areas >= min_area
        keep[0] = False
        if keep.any():
            clean[t] = keep[lab]
    if not clean.any():
        return no_mover('no pixels changed enough from the median', med, diff, thr, clean)

    # Group letters into one object per frame, then link those objects from frame to frame into tracks. A shape that
    # moves and comes to rest is one track even when its rest position no longer overlaps its path.
    radius = max(2, int(round(W / 160.0)))
    pad = max(8, int(round(0.025 * W)))
    tracks = []
    for t in range(T):
        if not clean[t].any():
            continue
        grouped = ndimage.binary_dilation(clean[t], structure=ONES, iterations=radius)
        lab, n = ndimage.label(grouped, structure=ONES)
        comps = []
        for k in range(1, n + 1):
            region = clean[t] & (lab == k)
            py, px = np.nonzero(region)
            if len(px) == 0:
                continue
            w, h = int(px.max() - px.min() + 1), int(py.max() - py.min() + 1)
            comps.append({
                'x0': int(px.min()), 'x1': int(px.max()),
                'y0': int(py.min()), 'y1': int(py.max()),
                'w': w, 'h': h,
                'cx': (float(px.min()) + float(px.max())) / 2.0,
                'cy': (float(py.min()) + float(py.max())) / 2.0,
                'height': float(h),
                'area': int(len(px)),
            })
        active_tracks = [tr for tr in tracks if tr['last'] == t - 1]
        used = set()
        for c in sorted(comps, key=lambda c: -c['area']):
            best, best_dist = None, None
            for tr in active_tracks:
                if id(tr) in used:
                    continue
                p = tr['last_comp']
                prev = tr.get('prev_comp')
                if prev is not None:
                    pred_cx = p['cx'] + (p['cx'] - prev['cx'])
                    pred_cy = p['cy'] + (p['cy'] - prev['cy'])
                else:
                    pred_cx, pred_cy = p['cx'], p['cy']
                gate = max(pad * 2.0, 1.2 * max(p['w'], p['h']))
                dist = math.hypot(c['cx'] - pred_cx, c['cy'] - pred_cy)
                if dist <= gate and (best_dist is None or dist < best_dist):
                    best, best_dist = tr, dist
            if best is not None:
                best['prev_comp'] = best['last_comp']
                best['frames'].append((t, c))
                best['last'] = t
                best['last_comp'] = c
                used.add(id(best))
            else:
                tracks.append({'frames': [(t, c)], 'last': t, 'last_comp': c, 'prev_comp': None})

    need_frames = min(3, T)
    reasons = []
    candidates = []
    for tr in tracks:
        if len(tr['frames']) < need_frames:
            reasons.append('no region persisted over enough frames')
            continue
        x0 = min(c['x0'] for _t, c in tr['frames'])
        x1 = max(c['x1'] for _t, c in tr['frames'])
        y0 = min(c['y0'] for _t, c in tr['frames'])
        y1 = max(c['y1'] for _t, c in tr['frames'])
        bbox_area = (x1 - x0 + 1) * (y1 - y0 + 1)
        max_area = max(c['area'] for _t, c in tr['frames'])
        if bbox_area > 0.85 * H * W or max_area > 0.5 * H * W:
            reasons.append('too much of the frame moved')
            continue
        total_area = sum(c['area'] for _t, c in tr['frames'])
        # Prefer a track that lasts, then one that covers more pixels; a lone big flash is not a mover.
        candidates.append((len(tr['frames']) * math.sqrt(total_area), tr))
    candidates.sort(key=lambda x: -x[0])

    chosen = None
    for _total, tr in candidates:
        cx = np.full(T, np.nan, dtype=np.float64)
        cy = np.full(T, np.nan, dtype=np.float64)
        height = np.full(T, np.nan, dtype=np.float64)
        for t, c in tr['frames']:
            cx[t], cy[t], height[t] = c['cx'], c['cy'], c['height']
        valid = np.isfinite(cx)
        a, count = longest_run(valid)
        if count < need_frames or count < 2:
            reasons.append('no region persisted over enough frames')
            continue
        b = a + count - 1
        cx_s, cy_s, h_s = cx[a:b + 1].copy(), cy[a:b + 1].copy(), height[a:b + 1].copy()
        nrun = len(cx_s)
        speed = np.zeros(nrun, dtype=np.float64)
        if nrun > 1:
            step = np.sqrt(np.diff(cx_s) ** 2 + np.diff(cy_s) ** 2 + np.diff(h_s) ** 2)
            speed[1:] = step
            speed[0] = speed[1]
        span_x = float(np.nanmax(cx_s) - np.nanmin(cx_s))
        span_y = float(np.nanmax(cy_s) - np.nanmin(cy_s))
        span_h = float(np.nanmax(h_s) - np.nanmin(h_s))
        if max(span_x, span_y, span_h) < 1.0:
            reasons.append('the region barely moved')
            continue
        # The biggest region can be a different thing from one frame to the next. Two jumps in size mean the curve
        # would join several objects, so say that instead of printing a made-up overshoot.
        ratio = np.maximum(h_s[1:], 1.0) / np.maximum(h_s[:-1], 1.0)
        if int(((ratio > 1.35) | (ratio < 0.74)).sum()) >= 2 and nrun > 8:
            reasons.append('several things move at once, so read the strip and not a curve')
            continue
        chosen = (a, b, cx, cy, height, cx_s, cy_s, h_s, speed, W, H)
        break

    if chosen is None:
        return no_mover(reasons[0] if reasons else 'no single region stood out', med, diff, thr, clean)

    a, b, cx, cy, height, cx_s, cy_s, h_s, speed, W, H = chosen
    nrun = len(cx_s)
    peak = float(speed.max())
    peak_rel = int(np.argmax(speed))
    speed_tol = max(0.15, 0.04 * peak)
    moving = speed > speed_tol
    if moving.any():
        first = int(np.flatnonzero(moving)[0])
        start_idx = max(0, first - 1) if first > 0 and speed[first - 1] <= speed_tol else 0
        last = int(np.flatnonzero(moving)[-1])
        if last >= nrun - 1:
            settled = False
            settle_idx = None
        else:
            settled = True
            settle_idx = last
    else:
        start_idx = 0
        settled = True
        settle_idx = nrun - 1

    def frame_at(i):
        return start_frame + a + i

    # Overshoot along the main centre path, or along height for a scale change in place.
    end_idx = settle_idx if settled else nrun - 1
    if end_idx < start_idx:
        end_idx = nrun - 1
    dx, dy = float(cx_s[end_idx] - cx_s[start_idx]), float(cy_s[end_idx] - cy_s[start_idx])
    dh = float(h_s[end_idx] - h_s[start_idx])
    overshoot = 0.0
    if not settled:
        pts = None
        vec = None
    elif math.hypot(dx, dy) >= max(1.0, 0.005 * min(H, W)):
        pts = np.stack([cx_s, cy_s], axis=1)
        vec = np.array([dx, dy])
    elif abs(dh) >= 0.5:
        pts = h_s.reshape(-1, 1)
        vec = np.array([dh])
    else:
        pts = None
        vec = None
    if pts is not None:
        n2 = float(vec @ vec)
        if n2 > 1e-9:
            base = pts[start_idx]
            q = ((pts[start_idx:end_idx + 1] - base) @ vec) / n2
            if len(q):
                overshoot = max(0.0, (float(q.max()) - 1.0) * 100.0)
    overshoot = round(overshoot, 1)
    if abs(overshoot) < 0.05:
        overshoot = 0.0

    full_speed = np.full(T, np.nan)
    full_speed[a:b + 1] = speed
    frames_all = [start_frame + i for i in range(T)]
    times_all = [round(f / fps, 4) for f in frames_all]
    x_json = [None if not np.isfinite(v) else round(float(v), 2) for v in cx]
    y_json = [None if not np.isfinite(v) else round(float(v), 2) for v in cy]
    h_json = [None if not np.isfinite(v) else round(float(v), 2) for v in height]
    s_json = [None if not np.isfinite(v) else round(float(v), 3) for v in full_speed]
    peak_frame = frame_at(peak_rel)
    move_start = frame_at(start_idx)
    settled_frame = frame_at(settle_idx) if settled and settle_idx is not None else None
    frames_start_to_settled = (settled_frame - move_start) if settled_frame is not None else None
    curve = {
        'clearMover': True,
        'threshold': round(thr, 2),
        'frames': frames_all,
        'times': times_all,
        'x': x_json,
        'y': y_json,
        'height': h_json,
        'speed': s_json,
        'moveStartFrame': move_start,
        'peakSpeed': round(peak, 3),
        'peakSpeedFrame': peak_frame,
        'peakFrameFromStart': peak_frame - move_start,
        'settled': bool(settled),
        'settledFrame': settled_frame,
        'framesStartToSettled': frames_start_to_settled,
        'overshootPercent': overshoot,
    }
    curve['summary'] = format_summary(curve)
    return {
        'clear': True,
        'reason': '',
        'median': med,
        'diff': diff,
        'threshold': thr,
        'clean': clean,
        'cx': cx,
        'cy': cy,
        'height': height,
        'speed': full_speed,
        'curve': curve,
    }


def format_summary(curve):
    if not curve.get('clearMover'):
        return 'no clear single mover'
    if curve.get('settled') and curve.get('framesStartToSettled') is not None:
        n = curve['framesStartToSettled']
        head = f"settles in {n} frame{'s' if n != 1 else ''}"
    else:
        head = 'does not settle in window'
    ov = curve.get('overshootPercent', 0.0)
    if ov and ov > 0:
        ov_text = f"{ov:g}% overshoot"
    else:
        ov_text = 'no overshoot'
    return f"{head}, {ov_text}, peak at frame {curve['peakFrameFromStart']}"


# ---------------------------------------------------------------- drawing
def even_indices(count, wanted):
    if count <= wanted:
        return list(range(count))
    out = []
    for i in range(wanted):
        idx = int(round(i * (count - 1) / (wanted - 1)))
        if not out or out[-1] != idx:
            out.append(idx)
    return out


def draw_onion(frames, result, label, start_frame, end_frame, fps):
    T, H, W = frames.shape[:3]
    med = result['median'] if result['median'] is not None else np.median(frames.astype(np.float32), axis=0)
    canvas = med.astype(np.float32).copy()
    chosen = even_indices(T, ONION_MAX)
    diff = result['diff'] if result['diff'] is not None else np.max(
        np.abs(frames.astype(np.float32) - med[None]), axis=3)
    thr = result['threshold'] if result['threshold'] is not None else 24.0
    clean = result['clean']
    for j, idx in enumerate(chosen):
        u = j / max(1, len(chosen) - 1)
        color = np.array([40 + 215 * u, 90 - 30 * u, 255 - 215 * u], dtype=np.float32)
        mask = (clean[idx] if clean is not None else (diff[idx] > thr))
        if not mask.any():
            continue
        frame = frames[idx].astype(np.float32)
        patch = 0.65 * color[None, None, :] + 0.35 * frame
        alpha = 0.45
        canvas[mask] = canvas[mask] * (1.0 - alpha) + patch[mask] * alpha
    img = Image.fromarray(np.clip(canvas, 0, 255).astype(np.uint8), 'RGB')
    oh = max(2, int(round(H * ONION_W / W)))
    img = img.resize((ONION_W, oh), Image.Resampling.LANCZOS)
    draw = ImageDraw.Draw(img)
    t0, t1 = start_frame / fps, end_frame / fps
    title = f'{label}   frames {start_frame}-{end_frame}   {t0:.2f}-{t1:.2f} s'
    text_box(draw, (14, 12), title, font(22), TEXT, (8, 10, 12), 5)
    text_box(draw, (14, 46), 'onion: median ground, up to 8 frames tinted blue first to red last at 45%', font(16), TEXT, (8, 10, 12), 4)
    # Colour key at the top right.
    key_w, key_h = 220, 16
    kx, ky = ONION_W - key_w - 18, 18
    for i in range(key_w):
        u = i / max(1, key_w - 1)
        c = (int(40 + 215 * u), int(90 - 30 * u), int(255 - 215 * u))
        draw.line((kx + i, ky, kx + i, ky + key_h), fill=c)
    draw.rectangle((kx - 1, ky - 1, kx + key_w, ky + key_h), outline=(230, 230, 230))
    text_box(draw, (kx, ky + key_h + 5), 'first', font(14), MUTED, (8, 10, 12), 3)
    text_box(draw, (kx + key_w - 30, ky + key_h + 5), 'last', font(14), MUTED, (8, 10, 12), 3)
    return img


def draw_strip(frames, start_frame, fps):
    T, H, W = frames.shape[:3]
    margin, gap = 10, 8
    cell_w = (SHEET_W - 2 * margin - (STRIP_COLS - 1) * gap) // STRIP_COLS
    img_h = max(2, int(round(cell_w * H / W)))
    label_h = 27
    cell_h = img_h + label_h
    total_h = 2 * margin + STRIP_ROWS * cell_h + (STRIP_ROWS - 1) * gap
    canvas = Image.new('RGB', (SHEET_W, total_h), BG)
    draw = ImageDraw.Draw(canvas)
    f = font(17)
    chosen = even_indices(T, STRIP_MAX) if T >= STRIP_MAX else list(range(T))
    for c in range(STRIP_MAX):
        col, row = c % STRIP_COLS, c // STRIP_COLS
        x = margin + col * (cell_w + gap)
        y = margin + row * (cell_h + gap)
        if c >= len(chosen):
            draw.rectangle((x, y, x + cell_w, y + cell_h), fill=(27, 30, 34))
            continue
        idx = chosen[c]
        frame_abs = start_frame + idx
        thumb = Image.fromarray(frames[idx], 'RGB').resize((cell_w, img_h), Image.Resampling.LANCZOS)
        canvas.paste(thumb, (x, y + label_h))
        draw.rectangle((x, y, x + cell_w, y + label_h - 1), fill=(20, 23, 27))
        draw.text((x + 7, y + 4), f'f{frame_abs}   {frame_abs / fps:.3f} s', font=f, fill=TEXT)
        draw.rectangle((x, y, x + cell_w - 1, y + cell_h - 1), outline=GRID)
    return canvas


def map_series(values, lo, hi, y_top, y_bottom, pad=8):
    out = np.full(len(values), np.nan)
    span = hi - lo
    if span < 1e-9:
        span = 1.0
        lo = lo - 0.5
    usable = (y_bottom - y_top) - 2 * pad
    for i, v in enumerate(values):
        if v is None or not np.isfinite(v):
            continue
        frac = (float(v) - lo) / span
        out[i] = y_bottom - pad - frac * usable
    return out


def draw_polyline(draw, xs, ys, color, width=3, dots=True):
    prev = None
    r = max(1, width - 1)
    for i in range(len(xs)):
        if not (np.isfinite(ys[i]) and np.isfinite(xs[i])):
            prev = None
            continue
        p = (xs[i], ys[i])
        if prev is not None:
            draw.line((prev[0], prev[1], p[0], p[1]), fill=color, width=width)
        if dots:
            draw.ellipse((p[0] - r, p[1] - r, p[0] + r, p[1] + r), fill=color)
        prev = p


def draw_curve(result, label, start_frame, end_frame, fps):
    Hc = 500
    img = Image.new('RGB', (SHEET_W, Hc), PANEL)
    draw = ImageDraw.Draw(img)
    curve = result['curve']
    t0, t1 = start_frame / fps, end_frame / fps
    draw.text((16, 10), f'{label}   frames {start_frame}-{end_frame}   {t0:.2f}-{t1:.2f} s', font=font(21), fill=TEXT)
    if not result['clear']:
        draw.text((16, 40), 'curve: no clear single mover', font=font(17), fill=COL_SETTLE)
        draw.rectangle((70, 86, SHEET_W - 30, Hc - 40), fill=(19, 22, 26), outline=GRID)
        msg = 'no clear single mover'
        f_big = font(40)
        bbox = draw.textbbox((0, 0), msg, font=f_big)
        tw = bbox[2] - bbox[0]
        draw.text(((SHEET_W - tw) / 2, 220), msg, font=f_big, fill=TEXT)
        reason = result.get('reason', '')
        if reason:
            f_small = font(19)
            rb = draw.textbbox((0, 0), reason, font=f_small)
            draw.text(((SHEET_W - (rb[2] - rb[0])) / 2, 276), reason, font=f_small, fill=MUTED)
        return img

    peak = curve['peakSpeed']
    start_abs = curve['moveStartFrame']
    settled_abs = curve.get('settledFrame')
    ov = curve['overshootPercent']
    if curve.get('settled') and curve.get('framesStartToSettled') is not None:
        settle_text = f"settles f{settled_abs}"
        frames_text = f"{curve['framesStartToSettled']} frames start to settled"
    else:
        settle_text = 'does not settle in window'
        frames_text = 'start to settle: not in window'
    ov_text = f"{ov:g}% overshoot" if ov > 0 else 'no overshoot'
    peak_abs = curve['peakSpeedFrame']
    metrics = (f'starts f{start_abs}   peak {peak:.1f} px/f at f{peak_abs}   {settle_text}   '
               f'{ov_text}   {frames_text}')
    draw.text((16, 40), metrics, font=font(16), fill=MUTED)

    T = len(curve['frames'])
    frames = np.array(curve['frames'], dtype=np.float64)
    x_left, x_right = 86.0, SHEET_W - 26.0
    xs = x_left + (frames - start_frame) / max(1, end_frame - start_frame) * (x_right - x_left)

    cx = np.array([np.nan if v is None else v for v in curve['x']], dtype=np.float64)
    cy = np.array([np.nan if v is None else v for v in curve['y']], dtype=np.float64)
    hh = np.array([np.nan if v is None else v for v in curve['height']], dtype=np.float64)
    sp = np.array([np.nan if v is None else v for v in curve['speed']], dtype=np.float64)
    W, H = result['width'], result['height']
    x_pct = cx / W * 100.0
    y_pct = cy / H * 100.0
    h_pct = hh / H * 100.0

    top, bottom = 78.0, 318.0
    draw.rectangle((x_left, top, x_right, bottom), fill=(18, 21, 25), outline=GRID)

    def range_text(values):
        ok = values[np.isfinite(values)]
        if len(ok) == 0:
            return '-'
        return f'{ok.min():.1f}-{ok.max():.1f}%'

    for values, color in ((x_pct, COL_X), (y_pct, COL_Y), (h_pct, COL_H)):
        ok = values[np.isfinite(values)]
        if len(ok) == 0:
            continue
        lo, hi = float(ok.min()), float(ok.max())
        if hi - lo < 1e-6:
            lo, hi = lo - 0.5, hi + 0.5
        ys = map_series(values, lo, hi, top, bottom)
        draw_polyline(draw, xs, ys, color, width=3)

    # Panel text and legend go on top of the lines with a dark plate so they stay readable.
    text_box(draw, (x_left + 8, top + 6), 'x, y, height as % of frame (each scaled to its own range)', font(14), MUTED, (18, 21, 25), 2)
    legend = [('x ' + range_text(x_pct), COL_X), ('y ' + range_text(y_pct), COL_Y), ('height ' + range_text(h_pct), COL_H)]
    lx = x_right - 380
    for text, color in legend:
        tw = draw.textbbox((0, 0), text, font=font(14))[2]
        draw.rectangle((lx - 2, top + 4, lx + 34 + tw, top + 28), fill=(18, 21, 25))
        draw.line((lx, top + 16, lx + 22, top + 16), fill=color, width=4)
        draw.text((lx + 28, top + 6), text, font=font(14), fill=TEXT)
        lx += max(126, tw + 48)

    sp_top, sp_bottom = 352.0, 446.0
    draw.rectangle((x_left, sp_top, x_right, sp_bottom), fill=(18, 21, 25), outline=GRID)
    ok = sp[np.isfinite(sp)]
    smax = float(ok.max()) if len(ok) else 0.0
    s_hi = max(1e-6, smax * 1.15)
    tick_font = font(13)

    def left_tick(value, y):
        text = f'{value:.1f}' if value else '0'
        tw = draw.textbbox((0, 0), text, font=tick_font)[2]
        draw.text((x_left - 8 - tw, y), text, font=tick_font, fill=MUTED)

    left_tick(0.0, sp_bottom - 18)
    left_tick(s_hi, sp_top + 4)
    draw.line((x_left + 1, sp_bottom, x_right - 1, sp_bottom), fill=GRID, width=1)
    if len(ok):
        ys = map_series(sp, 0.0, s_hi, sp_top + 16, sp_bottom - 3, pad=2)
        draw_polyline(draw, xs, ys, COL_SPEED, width=3)
    text_box(draw, (x_left + 8, sp_top + 5), 'speed (px per frame)', font(14), MUTED, (18, 21, 25), 2)

    def frame_x(frame_abs):
        return x_left + (frame_abs - start_frame) / max(1, end_frame - start_frame) * (x_right - x_left)

    # Vertical markers for the move start, peak speed and settle.
    sx = frame_x(start_abs)
    dashed_v(draw, sx, top + 1, sp_bottom - 1, COL_START, 2, 7, 5)
    text_box(draw, (max(x_left + 2, sx + 4), top + 28), f'start f{start_abs}', font(13), COL_START, (12, 14, 17), 2)
    px = frame_x(peak_abs)
    dashed_v(draw, px, sp_top + 1, sp_bottom - 1, COL_PEAK, 2, 5, 4)
    text_box(draw, (min(x_right - 110, max(x_left + 2, px + 4)), sp_top + 20),
             f'peak f{peak_abs} {peak:.1f}', font(13), COL_PEAK, (12, 14, 17), 2)
    if settled_abs is not None:
        tx = frame_x(settled_abs)
        dashed_v(draw, tx, top + 1, sp_bottom - 1, COL_SETTLE, 2, 7, 5)
        text_box(draw, (min(x_right - 110, max(x_left + 2, tx + 4)), top + 48),
                 f'settle f{settled_abs}', font(13), COL_SETTLE, (12, 14, 17), 2)

    ticks = sorted(set(even_indices(T, min(6, T))))
    if len(ticks) > 1:
        for i in ticks:
            x = xs[i]
            draw.line((x, sp_bottom, x, sp_bottom + 4), fill=MUTED, width=1)
            text = f'f{int(frames[i])}'
            tw = draw.textbbox((0, 0), text, font=font(13))[2]
            draw.text((min(x_right - tw, max(x_left, x - tw / 2)), sp_bottom + 8), text, font=font(13), fill=MUTED)
    return img


def compose_sheet(onion, curve, strip, path):
    gap = 8
    total_h = onion.height + gap + curve.height + gap + strip.height
    out = Image.new('RGB', (SHEET_W, total_h), BG)
    out.paste(onion, (0, 0))
    out.paste(curve, (0, onion.height + gap))
    out.paste(strip, (0, onion.height + gap + curve.height + gap))
    if out.width > SHEET_W:
        out = out.crop((0, 0, SHEET_W, out.height))
    out.save(path, 'JPEG', quality=90, optimized=True)


# ---------------------------------------------------------------- main
def slug_label(label):
    safe = ''.join(c if (c.isalnum() or c in '._-') else '-' for c in str(label).strip())
    safe = safe.strip('-.')
    return safe or 'window'


def process_window(index, win, plan, out_dir):
    fps = float(plan['fps'])
    source_fps = float(plan['sourceFps'])
    total = int(plan['totalFrames'])
    start = max(0, min(total - 1, int(win['startFrame'])))
    end = max(start, min(total - 1, int(win['endFrame'])))
    label = str(win['label'])
    frames, actual, W, H = decode_window(
        plan['video'], start, end, fps, source_fps, int(plan.get('analysisWidth', 960)),
        int(plan['sourceWidth']), int(plan['sourceHeight']))
    if actual <= 0:
        raise SystemExit(f'No frames decoded for {label}.')
    end = start + actual - 1
    result = find_mover(frames, fps, start)
    result['width'], result['height'] = W, H
    curve = result['curve']
    curve['frames'] = [start + i for i in range(actual)] if not result['clear'] else curve['frames']
    curve['times'] = [round(f / fps, 4) for f in curve['frames']]
    if not result['clear']:
        curve['summary'] = 'no clear single mover'
    summary_text = curve.get('summary') or format_summary(curve)
    stem = f'{index:02d}-{slug_label(label)}.jpg'
    onion = draw_onion(frames, result, label, start, end, fps)
    curve_img = draw_curve(result, label, start, end, fps)
    strip = draw_strip(frames, start, fps)
    compose_sheet(onion, curve_img, strip, out_dir / stem)
    entry = {
        'index': index,
        'label': label,
        'kind': win.get('kind', 'window'),
        'file': stem,
        'startFrame': start,
        'endFrame': end,
        'start': round(start / fps, 4),
        'end': round(end / fps, 4),
        'fps': fps,
        'stripFrames': [
            {'frame': start + i, 'time': round((start + i) / fps, 4)}
            for i in (even_indices(actual, STRIP_MAX) if actual >= STRIP_MAX else range(actual))
        ],
        'onionFrames': [start + i for i in even_indices(actual, ONION_MAX)],
        'curve': curve,
        'summary': f'{label}: {summary_text}',
        'oneLine': summary_text,
    }
    return entry


def main():
    ap = argparse.ArgumentParser(description='Movement sheets and curves for a video window (normally run through npm run motion).')
    ap.add_argument('--plan', required=True, help='JSON plan written by tools/cli/motion.mjs')
    a = ap.parse_args()
    plan_path = Path(a.plan)
    try:
        plan = json.loads(plan_path.read_text(encoding='utf-8'))
    except Exception as e:
        raise SystemExit(f'Could not read the motion plan: {e}')
    out_dir = Path(plan['outDir'])
    out_dir.mkdir(parents=True, exist_ok=True)
    fps = float(plan['fps'])
    total = int(plan['totalFrames'])
    max_auto = int(plan.get('maxAuto', 20))
    auto = bool(plan.get('auto'))
    if auto:
        cuts = sorted(plan.get('cutWindows', []), key=lambda w: (w['startFrame'], w['label']))[:max_auto]
        occupied = [(w['startFrame'] / fps, (w['endFrame'] + 1) / fps) for w in cuts]
        want = max(0, max_auto - len(cuts))
        moves = pick_movement_windows(plan['video'], plan, fps, total, occupied, want)
        windows = sorted(cuts + moves, key=lambda w: (w['startFrame'], w['label']))
        windows = windows[:max_auto]
    else:
        windows = list(plan.get('windows', []))
    if not windows:
        raise SystemExit('No windows to look at. Give --at, --from and --to, --frames, --shot or --event, or let a film pick them.')

    entries = []
    for i, win in enumerate(windows, 1):
        entries.append(process_window(i, win, plan, out_dir))
    aw, ah = scaled_size(int(plan.get('analysisWidth', 960)), int(plan['sourceWidth']), int(plan['sourceHeight']))
    data = {
        'version': 1,
        'video': plan.get('videoLabel') or plan['video'],
        'name': plan.get('name'),
        'fps': fps,
        'sourceFps': float(plan['sourceFps']),
        'analysisWidth': aw,
        'analysisHeight': ah,
        'windows': entries,
    }
    txt = json.dumps(data, indent=2, allow_nan=False) + '\n'
    (out_dir / 'motion.json').write_text(txt, encoding='utf-8')


if __name__ == '__main__':
    main()
