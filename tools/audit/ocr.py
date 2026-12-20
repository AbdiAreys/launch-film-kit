# /// script
# requires-python = ">=3.11,<3.14"
# dependencies = ["numpy>=2,<3", "pillow>=10,<13", "rapidocr-onnxruntime>=1,<2"]
# ///
"""Read the words on a finished video at a few frames a second, with position, confidence and contrast.

Decodes the video at 1280 wide with ffmpeg, samples at --fps (6 by default), runs RapidOCR on each sample, and skips
OCR when a frame is nearly identical to the last frame read. Every box is written as fractions of the frame, with the
WCAG contrast between its text and ground estimated inside the box by a two-cluster split of luminance (text is the
smaller cluster). Boxes under 0.6 confidence are dropped.

  uv run tools/audit/ocr.py out/hourfold/demo.mp4 --fps 6 --json out/audit/hourfold/ocr.json
"""
import argparse
import json
import subprocess
from pathlib import Path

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
    idx = 0
    while True:
        buf = proc.stdout.read(frame_bytes)
        if len(buf) < frame_bytes:
            break
        arr = np.frombuffer(buf, dtype=np.uint8).reshape(height, width, 3)
        if last_frame is not None and near_identical(last_frame, arr):
            items = last_items
        else:
            items = read_frame(engine, arr)
            last_frame = arr.copy()
            last_items = items
        frames.append({'time': round(idx / a.fps, 4), 'items': items})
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
