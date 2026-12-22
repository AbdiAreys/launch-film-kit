"""The storyboard on the kit's table: a picture of this film, drawn over in ink. Give it stills of the film; it writes a
drawing on nothing for each, which the shot colours.

    uv run --with pillow --with numpy --with opencv-python-headless films/press/blender/boards.py melon=still.png ...
"""
import sys

import cv2
import numpy as np

W, H = 960, 540


def noise(seed, size):
    n = cv2.GaussianBlur(np.random.default_rng(seed).normal(size=(H, W)).astype(np.float32), (0, 0), size)
    return n / n.std()


for job in sys.argv[1:]:
    name, src = job.split("=", 1)
    im = cv2.resize(cv2.imread(src), (W, H), interpolation=cv2.INTER_AREA)
    for _ in range(3):  # what a quick pen leaves out: texture
        im = cv2.bilateralFilter(im, 11, 42, 9)
    flat = cv2.pyrMeanShiftFiltering(im, 14, 34)
    g = cv2.cvtColor(flat, cv2.COLOR_BGR2LAB).astype(np.float32) / 255
    edge = np.zeros((H, W), np.float32)
    for c, k in ((0, 1.0), (1, 1.5), (2, 1.3)):
        b = cv2.GaussianBlur(g[..., c], (0, 0), 1.2)
        edge = np.maximum(edge, k * np.hypot(cv2.Sobel(b, cv2.CV_32F, 1, 0, ksize=3), cv2.Sobel(b, cv2.CV_32F, 0, 1, ksize=3)))
    on = (edge > 0.20).astype(np.uint8)
    n, lab, stat, _ = cv2.connectedComponentsWithStats(on, connectivity=8)
    keep = np.isin(lab, [i for i in range(1, n) if max(stat[i, 2], stat[i, 3]) > 34])  # no crumbs
    line = np.clip((edge - 0.14) / 0.18, 0, 1) * cv2.GaussianBlur(keep.astype(np.float32), (0, 0), 1.2)
    line = np.clip((cv2.GaussianBlur(line, (0, 0), 1.1) * (1.8 + 0.4 * noise(3, 40)) - 0.2) / 0.3, 0, 1)
    y, x = np.mgrid[0:H, 0:W].astype(np.float32)
    a = np.zeros((H, W), np.float32)
    for s, amount in ((1, 1.0), (11, 0.7)):  # gone over twice, not quite in the same place
        a = np.maximum(a, amount * cv2.remap(line, x + 2.6 * noise(s, 30), y + 2.6 * noise(s + 1, 30), cv2.INTER_LINEAR))
    a *= np.clip(1.35 + 0.4 * noise(6, 1.0) + 0.3 * noise(7, 4), 0.4, 1)
    out = np.dstack([np.full((H, W, 3), 255, np.uint8), (np.clip(a, 0, 1) * 255).astype(np.uint8)])
    cv2.imwrite(f"public/press/boards/{name}.webp", out, [cv2.IMWRITE_WEBP_QUALITY, 88])
    print(name, round(float(a.mean()), 3))
