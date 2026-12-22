"""Draws a flat pass (soda.py --pen 1, tent.py --pen 1) over in pen, for the storyboard: only the strokes, on nothing.

    uv run --with pillow --with numpy --with opencv-python-headless films/press/blender/board.py soda-pen soda 206-346 [--from out/3d/press] [--fps 60]

Each stroke wanders a little, is thicker in one place than in another and runs dry, the same way in every frame, so that a
drawing can move as smoothly as the picture that takes its place.
"""
import argparse
import json
import os
from concurrent.futures import ProcessPoolExecutor

import cv2
import numpy as np

W, H = 1920, 1080


def noise(seed, size):
    n = cv2.GaussianBlur(np.random.default_rng(seed).normal(size=(H, W)).astype(np.float32), (0, 0), size)
    return n / n.std()


def draw(job):
    src, dst, blur, chalk = job
    im = cv2.imread(src)
    if im is None:
        return src
    im = cv2.resize(im, (W, H), interpolation=cv2.INTER_AREA if im.shape[1] > W else cv2.INTER_CUBIC).astype(np.float32) / 255
    im = cv2.GaussianBlur(im, (0, 0), 1.6)
    edge = np.zeros((H, W), np.float32)
    for c in range(3):
        gx, gy = cv2.Sobel(im[..., c], cv2.CV_32F, 1, 0, ksize=3), cv2.Sobel(im[..., c], cv2.CV_32F, 0, 1, ksize=3)
        edge = np.maximum(edge, np.hypot(gx, gy))
    line = np.clip((edge - 0.10) / 0.22, 0, 1)
    width = 1.5 + 0.35 * noise(3, 60)
    fat = cv2.GaussianBlur(line, (0, 0), 1.5)
    line = np.clip((fat * width - 0.22) / 0.30, 0, 1)
    y, x = np.mgrid[0:H, 0:W].astype(np.float32)
    line = cv2.remap(line, x + 3.2 * noise(1, 38) + 0.7 * noise(4, 7), y + 3.2 * noise(2, 38) + 0.7 * noise(5, 7), cv2.INTER_LINEAR)
    grain = noise(6, 1.1) + 0.7 * noise(7, 4)
    line *= np.clip((0.75 if chalk else 1.5) + (0.55 if chalk else 0.45) * grain, 0.12 if chalk else 0.45, 1)
    if blur > 1:  # the camera is on its way somewhere
        n = int(round(blur)) | 1
        line = cv2.blur(line, (n, 1))
        line = np.clip(line * min(2.2, 1 + blur / 60), 0, 1)
    a = (line * 255).astype(np.uint8)
    ink = np.full((H, W, 3), 255, np.uint8)
    if chalk:  # each thing in a chalk of its own colour: the brightest thing beside the line, at full strength
        near = cv2.GaussianBlur(cv2.dilate(im, np.ones((11, 11), np.uint8)), (0, 0), 2)
        near /= near.max(axis=2, keepdims=True) + 1e-3
        ink = (255 * np.clip(0.14 + 0.92 * near, 0, 1)).astype(np.uint8)
    cv2.imwrite(dst, np.dstack([ink, a]), [cv2.IMWRITE_WEBP_QUALITY, 88])


if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("name"), p.add_argument("shot"), p.add_argument("frames")
    p.add_argument("--from", dest="src", default="out/3d/press")
    p.add_argument("--fps", type=int, default=30)
    p.add_argument("--chalk", action="store_true")
    a = p.parse_args()
    f0, f1 = map(int, a.frames.split("-"))
    k = a.fps // 30
    folder = f"{a.src}/{a.name}" + ("-4k60" if k == 2 else "")
    side = folder + ".json"
    rows = json.load(open(side))["frames"] if os.path.exists(side) else None
    out = f"public/press/3d/{a.name}" + ("-4k60" if k == 2 else "")
    os.makedirs(out, exist_ok=True)
    if rows and "joins" in rows[0] and k == 1:
        s = W / json.load(open(side))["width"]
        with open(f"public/press/3d/{a.name}.json", "w") as fh:
            json.dump({"from": f0, "joins": [[[[round(v * s) for v in q] for q in line] for line in r["joins"]] for r in rows[f0:f1 + 1]]}, fh, separators=(",", ":"))
    jobs = []
    for i in range(f0 * k, f1 * k):
        moved = 0
        if rows and "x" in rows[i]:
            moved = abs(rows[min(i + 1, len(rows) - 1)]["x"] - rows[i]["x"]) * 178 * 0.5  # half the frame's travel, in pixels
        jobs.append((f"{folder}/{i + 1:04d}.png", f"{out}/{i - f0 * k + 1:04d}.webp", moved, a.chalk))
    with ProcessPoolExecutor(6) as ex:
        bad = [b for b in ex.map(draw, jobs) if b]
    print(len(jobs) - len(bad), "drawn", bad[:3])
