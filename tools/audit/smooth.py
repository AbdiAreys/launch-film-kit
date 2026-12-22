"""Finds the frames where a film jumps, and the stretches where nothing moves.

    uv run --with opencv-python-headless --with numpy python tools/audit/smooth.py <film.mp4 | folder of frames> [--from N] [--strip out.jpg]

Each frame is predicted from the two before it: where everything was going, it goes on. What the prediction cannot explain is
a jump. A film whose every change is a movement has none; a hard cut, a skipped frame, a thing that appears and a camera that
starts at full speed all show up. Frames that belong to a wanted hit (a flash, a landing) show too: look before fixing.
"""
import argparse
import glob
import os
import subprocess

import cv2
import numpy as np

W, H = 480, 270


def frames(src):
    if os.path.isdir(src):
        for f in sorted(glob.glob(os.path.join(src, "[0-9]*.*"))):
            yield cv2.resize(cv2.imdecode(np.fromfile(f, np.uint8), cv2.IMREAD_COLOR), (W, H), interpolation=cv2.INTER_AREA)
        return
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-i", src, "-vf", f"scale={W}:{H}:flags=area", "-f", "rawvideo", "-pix_fmt", "bgr24", "-"], stdout=subprocess.PIPE)
    while len(b := p.stdout.read(W * H * 3)) == W * H * 3:
        yield np.frombuffer(b, np.uint8).reshape(H, W, 3)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("src")
    ap.add_argument("--from", dest="first", type=int, default=0, help="the film frame the first picture is")
    ap.add_argument("--strip", help="write the worst jumps as rows of four frames")
    a = ap.parse_args()
    pic = list(frames(a.src))
    fps = 30.0
    if not os.path.isdir(a.src):
        got = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=avg_frame_rate", "-of", "csv=p=0", a.src], capture_output=True, text=True).stdout.strip().strip(",")
        num, _, den = got.partition("/")
        fps = float(num or 30) / float(den or 1)
    n = len(pic)
    gray = [cv2.GaussianBlur(cv2.cvtColor(p, cv2.COLOR_BGR2GRAY), (3, 3), 0) for p in pic]
    dis = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)
    gx, gy = np.meshgrid(np.arange(W, dtype=np.float32), np.arange(H, dtype=np.float32))
    speed, left, moved = np.zeros(n), np.zeros(n), np.zeros(n)
    for i in range(1, n):
        d = cv2.absdiff(pic[i], pic[i - 1]).max(2)
        moved[i] = (d > 6).mean()
        fl = dis.calc(gray[i], gray[i - 1], None)  # for each pixel now, where it was
        back = cv2.remap(pic[i - 1], gx + fl[..., 0], gy + fl[..., 1], cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
        r = cv2.absdiff(cv2.blur(pic[i], (5, 5)), cv2.blur(back, (5, 5))).max(2)
        left[i] = (r > 28).mean()  # share of the picture that did not come from the frame before
        speed[i] = np.percentile(np.hypot(fl[..., 0], fl[..., 1]), 90)
    print(f"{n} frames")
    jumps = []
    for i in range(1, n):
        near = [left[k] for k in range(max(1, i - 4), min(n, i + 5)) if abs(k - i) > 0]
        lone = left[i] - 2.2 * (np.median(near) if near else 0)
        if left[i] > 0.05 and lone > 0.04:
            jumps.append((lone, i))
    jumps.sort(reverse=True)
    for s, i in sorted(jumps, key=lambda j: j[1]):
        print(f"JUMP   frame {a.first + i:5d}  {left[i] * 100:4.0f}% of the picture is new; around it {np.median([left[k] for k in range(max(1, i - 4), min(n, i + 5)) if k != i]) * 100:.0f}%")
    i = 1
    while i < n:
        k = i
        while k < n and moved[k] < 0.0012:
            k += 1
        if (k - i) / fps >= 0.27:
            print(f"STILL  frames {a.first + i - 1} to {a.first + k - 1}  {(k - i) / fps:.1f} s with nothing moving")
        i = max(k, i + 1)
    print(f"{len(jumps)} jumps")
    if jumps:
        print("Look at each: a wide front, a fast turn or a letter that is plucked is movement. A new picture with nothing leading into it is a cut.")
    if a.strip and jumps:
        rows = [np.hstack([pic[min(n - 1, max(0, i + o))] for o in (-2, -1, 0, 1)]) for _, i in jumps[:8]]
        cv2.imencode(".jpg", np.vstack(rows))[1].tofile(a.strip)


main()
