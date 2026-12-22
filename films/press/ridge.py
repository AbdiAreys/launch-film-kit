"""The outline of the mountain, for the letter that turns into it: from the summit down to each foot, in the photograph's own
measure at the width of the frame.

    uv run --with opencv-python-headless films/press/ridge.py
"""
import json
from pathlib import Path

import cv2
import numpy as np

HERE = Path(__file__).resolve().parent
im = cv2.imread(str(HERE.parents[1] / "public/press/photos/peak-cut.webp"), cv2.IMREAD_UNCHANGED)
k = 1920 / im.shape[1]
on = cv2.morphologyEx((im[..., 3] > 128).astype(np.uint8), cv2.MORPH_OPEN, np.ones((9, 9), np.uint8))
lines, _ = cv2.findContours(on, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
p = max(lines, key=cv2.contourArea)[:, 0, :] * k
top = int(np.argmin(p[:, 1]))
p = np.roll(p, -top, axis=0)
FOOT = p[:, 1].max() - 12  # where the cut-out fades away


def side(q, out):
    q = q[: int(np.argmax(q[:, 1] > FOOT))]
    q = np.vstack([q, out])  # and on, past the bottom of the picture
    d = np.r_[0, np.cumsum(np.hypot(*np.diff(q, axis=0).T))]
    at = np.linspace(0, d[-1], 140)
    return [[round(float(np.interp(a, d, q[:, i])), 1) for i in (0, 1)] for a in at]


a, b = p, p[::-1]
left, right = (a, b) if a[400, 0] < b[400, 0] else (b, a)
out = {"left": side(left, [300, 1160]), "right": side(right, [1830, 1160])}
(HERE / "ridge.json").write_text(json.dumps(out, separators=(",", ":")), encoding="utf8")
print(out["left"][0], out["left"][-2:], out["right"][0], out["right"][-2:])
