# /// script
# requires-python = ">=3.10"
# dependencies = ["numpy>=1.26", "opencv-python-headless>=4.9"]
# ///
"""How the scans of this film's plates became the pictures in public/moons/photos. The scans themselves are not in the kit: credits.json says where each one is.

  uv run films/moons/photos/prepare.py <folder with the scans> public/moons/photos

Every picture is laid so that its own round thing stands on the middle of the frame, at one size. That is what turns pictures from four centuries into one film. The numbers
below are the centre and the radius of that thing, measured in each scan's own pixels."""
import sys
from pathlib import Path

import cv2
import numpy as np

SRC, OUT = Path(sys.argv[1]), Path(sys.argv[2])
F = np.float32
W, H = 1920, 1080
MOON, DISC = 111, 126                                       # the disc in the prints, and in everything after the click
ORANGE = np.array([0x0A, 0x5A, 0xFF], F) / 255              # blue, green, red


def scan(name):
    return cv2.imread(str(SRC / name)).astype(F) / 255


def save(name, p, q=90):
    cv2.imwrite(str(OUT / f'{name}.jpg'), (np.clip(p, 0, 1) * 255 + 0.5).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, q])
    print(name, p.shape[1], p.shape[0])


def lay(im, x, y, s, w, h, border=cv2.BORDER_REFLECT):
    """The point x, y of the scan on the middle of a w x h picture, at scale s."""
    while s < 0.5:
        im, x, y, s = cv2.resize(im, None, fx=0.5, fy=0.5, interpolation=cv2.INTER_AREA), x / 2, y / 2, s * 2
    return cv2.warpAffine(im, F([[s, 0, w / 2 - s * x], [0, s, h / 2 - s * y]]), (w, h), flags=cv2.INTER_AREA if s < 1 else cv2.INTER_CUBIC, borderMode=border)


def away(w, h):
    y, x = np.mgrid[0:h, 0:w].astype(F)
    return np.hypot(x - w / 2, y - h / 2)


def soft(a, b, x):
    k = np.clip((x - a) / (b - a), 0, 1)
    return k * k * (3 - 2 * k)


# ---- the night: prints and paintings with a moon. It takes the product's ink in the picture's own grain, and what stands before it stays before it
NIGHT = {'denis': ('2020.109', 2124, 427, 89), 'dow': ('1999.324', 1891, 604, 98), 'hokusai': ('1985.326', 2016, 776, 107), 'hiroshige': ('1985.320', 741, 578, 94),
         'heade': ('1970.161', 1970, 330, 95), 'daubigny': ('1920.679', 1267, 1029, 54), 'hokkei': ('1930.188', 1062, 290, 139)}
r = away(W, H)
for name, (file, x, y, rad) in NIGHT.items():
    im = scan(f'p_{file}.jpg')
    h, w = im.shape[:2]
    p = lay(im, x, y, max(MOON / rad, W / 2 / x, W / 2 / (w - x), H / 2 / y, H / 2 / (h - y)) if name != 'hokkei' else 0.84, W, H, cv2.BORDER_REPLICATE if name != 'hokkei' else cv2.BORDER_REFLECT)
    grain = p.mean(2, keepdims=True)
    if name == 'heade':                                     # a painted moon with no edge: it glows into its own sky
        k = soft(126, 99, r)[..., None] * 0.96
        p = p * (1 - k) + ORANGE * (0.62 + 0.55 * grain) * k
    elif name == 'hokkei':                                  # no moon to keep, so the disc is printed over it
        k = np.clip(MOON + 4 - r, 0, 1)[..., None]
        p = p * (1 - k) + ORANGE * (0.4 + 0.62 * grain) * k
    else:
        m = np.median(p[r < 60], 0)
        like = cv2.GaussianBlur(1 - soft(0.16, 0.34, np.linalg.norm(p - m, axis=2)), (0, 0), 1.2)
        k = (np.clip((123 if name == 'hiroshige' else MOON) + 1.5 - r, 0, 1) * like)[..., None]
        p = p * (1 - k) + np.clip(ORANGE * (0.35 + 0.65 * grain / m.mean()), 0, 1) * k
    save(f'night-{name}', p)

# ---- the sky: larger than the frame, because it turns. The plate's paper margin is cut off first
SKY = {'comet': (2773, 3502, 0.93, (320, 360, 3440, 4610), 0.9, 0.1, 1.12), 'jupiter': (1968, 1152, 0.90, (315, 255, 3530, 2645), 0.8, 0.2, 1), 'eclipse': (1927, 1495, 0.60, (340, 260, 3515, 2670), 0.95, 0.05, 1.15),
       'saturn': (1920, 1426, 0.60, (330, 235, 3540, 2640), 0.55, 0.45, 1), 'cellarius': (1480, 1207, 0.93, None, 0.55, 0.45, 1)}
r = away(2280, 1860)
for name, (x, y, s, paper, lo, hi, gain) in SKY.items():
    im = scan(f'{"sun" if name == "eclipse" else name}.jpg')
    if paper:
        a, b, c, d = paper
        im, x, y = im[b:d, a:c], x - a, y - b
    p = lay(im, x, y, s, 2280, 1860)
    grain = p.mean(2)
    k = np.clip(DISC + 0.5 - r, 0, 1)[..., None]
    save(f'sky-{name}', (p * (1 - k) + np.clip(ORANGE * (lo + hi * np.clip(grain / max(np.median(grain[r < 113]), 0.05), 0.3, 1.7)[..., None]), 0, 1) * k) * gain, 88)

# ---- the paper wheels of 1540: squares with the wheel's own centre in the middle. Plate cuts the rings
for name, file, x, y, rad in (('wheel-dragon', 'a_dragon', 968, 1538, 912), ('wheel-sun', 'a_sun', 938, 1628, 905), ('wheel-umbra', 'a_umbra', 951, 1602, 902)):
    save(name, lay(scan(f'{file}.jpg'), x, y, 1, 2 * rad + 16, 2 * rad + 16, cv2.BORDER_REPLICATE), 92)

# ---- the moon of 1679, as tone only: the film prints it in two inks
n = 1600
g = lay(scan('cassini.jpg'), 1938, 1242, (n / 2 - 4) / 1005, n, n, cv2.BORDER_REPLICATE).mean(2)
save('moon', np.repeat(np.clip((g - 0.42) / 0.38, 0, 1)[..., None], 3, 2), 90)
