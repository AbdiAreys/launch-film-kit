# /// script
# requires-python = ">=3.10"
# dependencies = ["numpy>=1.26", "opencv-python-headless>=4.9"]
# ///
"""Every frame of every change in a film, large enough to see half a word.

Run by tools/cli/motion.mjs (npm run motion -- <film> --changes). Small sheets hide what is wrong in the middle of a change, so this leaves out the
frames in which hardly anything moves and lays all the others side by side, 480 pixels wide, with their numbers under them. One JSON object on stdout.
"""
import argparse
import json
import subprocess
from pathlib import Path

import cv2
import numpy as np

COLS, ROWS, WIDE, STRIP, GAP = 4, 5, 480, 24, 4
W, H = 160, 90


def busy(path):
    """For each frame the share of the picture that is not what it was one frame before, and the frames that are hard cuts (as tools/audit/bar.py counts them)."""
    raw = subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-i", path, "-vf", f"scale={W}:{H}", "-pix_fmt", "gray", "-fps_mode", "passthrough", "-f", "rawvideo", "-"], capture_output=True).stdout
    n = len(raw) // (W * H)
    v = np.frombuffer(raw[: n * W * H], np.uint8).reshape(n, H, W).astype(np.int16)
    step = np.abs(np.diff(v, axis=0))
    share, d = np.r_[0, (step > 14).mean((1, 2))], np.r_[0, step.mean((1, 2))]
    cuts = [i for i in range(2, n - 1) if share[i] > 0.22 and d[i] > 2.2 * max(d[i - 1], d[i + 1], 0.6)]
    return share, [i for k, i in enumerate(cuts) if k == 0 or i - cuts[k - 1] > 12]


def windows(share, least=0.05, gap=3, pad=1):
    """Runs of frames in which something large moves. A pause of up to `gap` frames does not end one, and it is shown with a frame on both sides."""
    out = []
    for i in np.flatnonzero(share > least):
        if out and i - out[-1][1] <= gap + 1:
            out[-1][1] = int(i)
        else:
            out.append([int(i), int(i)])
    last = len(share) - 1
    out = [[max(0, a - pad), min(last, b + pad)] for a, b in out]
    joined = []
    for a, b in out:
        if joined and a <= joined[-1][1] + 1:
            joined[-1][1] = b
        else:
            joined.append([a, b])
    return joined


def main():
    p = argparse.ArgumentParser()
    p.add_argument("video")
    p.add_argument("--out", required=True)
    p.add_argument("--fps", type=float, default=30)
    a = p.parse_args()
    out = Path(a.out)
    out.mkdir(parents=True, exist_ok=True)
    for old in out.glob("changes-*.jpg"):
        old.unlink()
    share, cuts = busy(a.video)
    found = windows(share)
    want = {i for x, y in found for i in range(x, y + 1)}
    film, frames, sheets, i = cv2.VideoCapture(a.video), [], [], 0

    def lay():
        h = frames[0][1].shape[0]
        sheet = np.full((ROWS * (h + STRIP + GAP), COLS * (WIDE + GAP), 3), 90, np.uint8)
        for k, (number, image) in enumerate(frames):
            y, x = k // COLS * (h + STRIP + GAP), k % COLS * (WIDE + GAP)
            sheet[y : y + h, x : x + WIDE] = image
            words = f"{number}   {number / a.fps:.2f} s" + ("   hard cut" if number in cuts else "")
            cv2.putText(sheet, words, (x + 6, y + h + 17), cv2.FONT_HERSHEY_SIMPLEX, 0.5, (255, 255, 255), 1, cv2.LINE_AA)
        name = f"changes-{len(sheets) + 1:02d}.jpg"
        cv2.imencode(".jpg", sheet[: ((len(frames) - 1) // COLS + 1) * (h + STRIP + GAP)], [cv2.IMWRITE_JPEG_QUALITY, 88])[1].tofile(str(out / name))
        sheets.append({"file": name, "from": frames[0][0], "to": frames[-1][0]})
        frames.clear()

    while True:
        ok, image = film.read()
        if not ok:
            break
        if i in want:
            frames.append((i, cv2.resize(image, (WIDE, round(image.shape[0] * WIDE / image.shape[1])), interpolation=cv2.INTER_AREA)))
            if len(frames) == COLS * ROWS:
                lay()
        i += 1
    if frames:
        lay()
    print(json.dumps({"frames": len(share), "shown": len(want), "changes": found, "cuts": cuts, "sheets": sheets}))


if __name__ == "__main__":
    main()
