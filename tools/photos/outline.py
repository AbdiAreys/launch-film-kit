"""The outline of a cut-out photograph, as points: for a drawing or a letter that turns into the thing in the picture.

    uv run --with opencv-python-headless --with numpy tools/photos/outline.py <cut-out.png|webp> <out.json> [points]

Writes, in pixels of a picture 1920 wide: `width` and `height` of the picture at that size, `all` (the whole outline from its
highest point, clockwise), and `left` and `right` (from the highest point down each side to the lowest). Every line has the
same number of points, so src/engine/shapes.ts can turn one into another.
Run it through: npm run photos -- outline <film> <photo>
"""
import json
import sys
from pathlib import Path

import cv2
import numpy as np

src, target = Path(sys.argv[1]), Path(sys.argv[2])
n = int(sys.argv[3]) if len(sys.argv) > 3 else 140
im = cv2.imdecode(np.frombuffer(src.read_bytes(), np.uint8), cv2.IMREAD_UNCHANGED)
if im is None or im.ndim != 3 or im.shape[2] != 4:
    raise SystemExit(f"{src.name} has no transparent background. Cut the thing out first: npm run photos -- cut <name> --object")
k = 1920 / im.shape[1]
on = cv2.morphologyEx((im[..., 3] > 128).astype(np.uint8), cv2.MORPH_OPEN, np.ones((9, 9), np.uint8))
lines, _ = cv2.findContours(on, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
if not lines:
    raise SystemExit(f"{src.name} is empty: nothing in it is solid.")
p = max(lines, key=cv2.contourArea)[:, 0, :] * k
if cv2.contourArea(p.astype(np.float32), oriented=True) < 0:  # clockwise on screen, where y goes down
    p = p[::-1]
p = np.roll(p, -int(np.argmin(p[:, 1])), axis=0)
low = int(np.argmax(p[:, 1]))


def even(q):
    d = np.r_[0, np.cumsum(np.hypot(*np.diff(q, axis=0).T))]
    return [[round(float(np.interp(a, d, q[:, i])), 1) for i in (0, 1)] for a in np.linspace(0, d[-1], n)]


out = {"width": 1920, "height": round(im.shape[0] * k), "all": even(np.vstack([p, p[:1]])), "right": even(p[: low + 1]), "left": even(np.vstack([p[low:], p[:1]])[::-1])}
target.write_text(json.dumps(out, separators=(",", ":")), encoding="utf8")
print(f"{target.name}: {n} points a side")
