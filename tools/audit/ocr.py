# /// script
# requires-python = ">=3.11,<3.14"
# dependencies = ["numpy>=2,<3", "pillow>=10,<13", "rapidocr-onnxruntime>=1,<2"]
# ///
"""Read the words on a finished video at a few frames a second, with position, confidence and contrast.

Decodes the video at 1280 wide with ffmpeg, samples at --fps (6 by default), runs RapidOCR on each sample, and skips
OCR when a frame is nearly identical to the last frame read. Every box is written as fractions of the frame, with the
WCAG contrast between its text and ground estimated inside the box by a two-cluster split of luminance (text is the
smaller cluster). Boxes under 0.6 confidence are dropped. Large letters get their thickness, and every frame its flat
rectangles.

  uv run tools/audit/ocr.py out/hourfold/demo.mp4 --fps 6 --json out/audit/hourfold/ocr.json
"""

import argparse
import json
import subprocess
from pathlib import Path

import cv2
import numpy as np
from rapidocr_onnxruntime import RapidOCR

WIDTH = 1280
MIN_CONF = 0.6
IDENTICAL_DIFF = 0.8


def probe_size(video):
    r = subprocess.run(
        ['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', video],
        capture_output=True,
        text=True,
    )
    if r.returncode != 0 or not r.stdout.strip():
        raise SystemExit(f'ffprobe could not read {video}: {r.stderr.strip() or "no video stream"}')
    parts = [p for p in r.stdout.strip().splitlines()[0].split(',') if p.strip()]
    w, h = int(parts[0]), int(parts[1])
    return w, h


def near_identical(a, b):
    # stride 8 keeps this cheap and ignores codec grain on a held frame
    aa = a[::8, ::8].astype(np.int16)
    bb = b[::8, ::8].astype(np.int16)
    return float(np.mean(np.abs(aa - bb))) <= IDENTICAL_DIFF


def box_contrast(arr, x0, y0, x1, y1):
    """WCAG ratio between the two luminance clusters inside the box (the smaller one is the text)."""
    height, width = arr.shape[:2]
    xa, xb = max(0, int(np.floor(x0))), min(width, int(np.ceil(x1)))
    ya, yb = max(0, int(np.floor(y0))), min(height, int(np.ceil(y1)))
    if xb <= xa or yb <= ya:
        return 1.0
    rgb = arr[ya:yb, xa:xb].reshape(-1, 3).astype(np.float32) / 255.0
    lin = np.where(rgb <= 0.04045, rgb / 12.92, ((rgb + 0.055) / 1.055) ** 2.4)
    lum = 0.2126 * lin[:, 0] + 0.7152 * lin[:, 1] + 0.0722 * lin[:, 2]
    if lum.size < 2:
        return 1.0
    c0, c1 = (float(v) for v in np.percentile(lum, [2, 98]))
    if c1 - c0 < 0.005:
        return 1.0
    for _ in range(6):
        mid = (c0 + c1) / 2
        a = lum[lum <= mid]
        b = lum[lum > mid]
        if a.size == 0 or b.size == 0:
            break
        c0, c1 = float(a.mean()), float(b.mean())
    mid = (c0 + c1) / 2
    a = lum[lum <= mid]
    b = lum[lum > mid]
    if a.size == 0 or b.size == 0:
        return 1.0
    # the smaller cluster is the text; take its core away from edge blur for the text colour, and the ground median
    text, ground = (a, b) if a.size <= b.size else (b, a)
    darker_text = float(text.mean()) < float(ground.mean())
    t_lum = float(np.percentile(text, 20 if darker_text else 80))
    g_lum = float(np.median(ground))
    lighter, darker = max(t_lum, g_lum), min(t_lum, g_lum)
    return min(21.0, (lighter + 0.05) / (darker + 0.05))


def stroke(arr, it):
    """How thick the letters are: the middle stroke as a share of the tallest letter. Regular is near 0.12, medium 0.15, bold 0.2."""
    H, W = arr.shape[:2]
    x0, x1 = int(it['x'] * W), int((it['x'] + it['w']) * W)
    y0, y1 = int(it['y'] * H), int((it['y'] + it['h']) * H)
    c = arr[max(0, y0) : y1, max(0, x0) : x1]
    if c.shape[0] < 24 or c.shape[1] < 24:
        return None
    k = max(1, round(160 / c.shape[0]))
    g = cv2.cvtColor(c, cv2.COLOR_RGB2GRAY)
    g = cv2.resize(g, None, fx=k, fy=k, interpolation=cv2.INTER_CUBIC)
    _, m = cv2.threshold(g, 0, 1, cv2.THRESH_BINARY + cv2.THRESH_OTSU)
    if m.mean() > 0.5:
        m = 1 - m
    n, lab, st, _ = cv2.connectedComponentsWithStats(m.astype(np.uint8))
    big = [i for i in range(1, n) if st[i, 3] > 0.35 * m.shape[0] and st[i, 2] < 0.9 * m.shape[1] or n == 2]
    if not big:
        return None
    cap = np.percentile([st[i, 3] for i in big], 90)
    mm = np.isin(lab, big).astype(np.uint8)
    d = cv2.distanceTransform(cv2.copyMakeBorder(mm, 2, 2, 2, 2, cv2.BORDER_CONSTANT), cv2.DIST_L2, 5)
    ridge = d[(d >= cv2.dilate(d, np.ones((3, 3)))) & (d > 1)]
    return round(float(2 * np.median(ridge) / cap), 3) if ridge.size > 20 else None


def panels(arr):
    """Flat rectangles standing on something else: the share of the frame, how light, how much of the inside is one flat colour."""
    s = cv2.resize(arr, (320, max(2, round(320 * arr.shape[0] / arr.shape[1]))), interpolation=cv2.INTER_AREA)
    H, W = s.shape[:2]
    out = []
    q = cv2.cvtColor(s, cv2.COLOR_RGB2LAB).astype(np.int16)
    seen = np.zeros((H, W), np.uint8)
    key = (q[..., 0] // 8) * 4096 + (q[..., 1] // 8) * 64 + (q[..., 2] // 8)
    for v, c in sorted(zip(*np.unique(key, return_counts=True)), key=lambda t: -t[1])[:6]:
        if c < 0.02 * H * W:
            break
        m = (np.abs(q - q[key == v].mean(0)).max(-1) < 7).astype(np.uint8)
        for ct in cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)[0]:
            x, y, w, h = cv2.boundingRect(ct)
            a = w * h / (W * H)
            if not 0.03 < a < 0.7 or cv2.contourArea(ct) < 0.93 * (w - 1) * (h - 1):
                continue
            if (x <= 1) + (y <= 1) + (x + w >= W - 1) + (y + h >= H - 1) >= 2:
                continue
            if seen[y + h // 2, x + w // 2]:
                continue
            seen[y : y + h, x : x + w] = 1
            out.append(
                {
                    'a': round(a, 3),
                    'l': round(float(q[key == v][:, 0].mean()) / 255, 2),
                    'flat': round(float(m[y : y + h, x : x + w].mean()), 2),
                }
            )
    return out


def read_frame(engine, arr):
    height, width = arr.shape[:2]
    bgr = np.ascontiguousarray(arr[:, :, ::-1])
    result, _ = engine(bgr)
    items = []
    for box, text, score in result or []:
        conf = float(score)
        text = str(text).strip()
        if conf < MIN_CONF or not text:
            continue
        pts = np.asarray(box, dtype=np.float32)
        x0, x1 = float(pts[:, 0].min()), float(pts[:, 0].max())
        y0, y1 = float(pts[:, 1].min()), float(pts[:, 1].max())
        x0, x1 = max(0.0, min(width, x0)), max(0.0, min(width, x1))
        y0, y1 = max(0.0, min(height, y0)), max(0.0, min(height, y1))
        if x1 <= x0 or y1 <= y0:
            continue
        items.append(
            {
                'text': text,
                'conf': round(conf, 3),
                'x': round(x0 / width, 4),
                'y': round(y0 / height, 4),
                'w': round((x1 - x0) / width, 4),
                'h': round((y1 - y0) / height, 4),
                'contrast': round(box_contrast(arr, x0, y0, x1, y1), 2),
            }
        )
        if items[-1]['h'] > 0.04 and items[-1]['contrast'] > 2.5:
            items[-1]['stroke'] = stroke(arr, items[-1])
    items.sort(key=lambda it: (round(it['y'], 2), it['x']))
    return items


def main():
    ap = argparse.ArgumentParser(description='OCR a finished video at a sampling rate and write text boxes with contrast.')
    ap.add_argument('video')
    ap.add_argument('--fps', type=float, default=6.0, help='samples per second (default 6)')
    ap.add_argument('--json', dest='json_out', help='write the frames here instead of stdout')
    a = ap.parse_args()

    orig_w, orig_h = probe_size(a.video)
    width = WIDTH
    height = max(2, int(round(orig_h * width / orig_w / 2)) * 2)
    vf = f'fps={a.fps},scale={width}:{height}:flags=area'
    cmd = ['ffmpeg', '-v', 'error', '-i', a.video, '-an', '-sn', '-vf', vf, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-']
    proc = subprocess.Popen(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
    frame_bytes = width * height * 3
    engine = RapidOCR()
    frames = []
    last_frame = None
    last_items = []
    last_panels = []
    idx = 0
    while True:
        buf = proc.stdout.read(frame_bytes)
        if len(buf) < frame_bytes:
            break
        arr = np.frombuffer(buf, dtype=np.uint8).reshape(height, width, 3)
        if last_frame is not None and near_identical(last_frame, arr):
            items, flat = last_items, last_panels
        else:
            items, flat = read_frame(engine, arr), panels(arr)
            last_frame = arr.copy()
            last_items, last_panels = items, flat
        frames.append({'time': round(idx / a.fps, 4), 'items': items, 'panels': flat})
        idx += 1
    proc.stdout.close()
    err = proc.stderr.read().decode('utf-8', 'replace').strip()
    proc.wait()
    if proc.returncode != 0 or not frames:
        raise SystemExit(f'ffmpeg could not decode {a.video}: {err.splitlines()[-1] if err else "no frames"}')

    out = {'video': str(a.video), 'fps': a.fps, 'width': width, 'height': height, 'frames': frames}
    text = json.dumps(out, ensure_ascii=False) + '\n'
    if a.json_out:
        Path(a.json_out).parent.mkdir(parents=True, exist_ok=True)
        Path(a.json_out).write_text(text, encoding='utf-8')
    else:
        print(text, end='')


if __name__ == '__main__':
    main()
