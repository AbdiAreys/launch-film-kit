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
CHERRY = np.array([0x34, 0x14, 0xDB], F) / 255              # blue, green, red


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


# ---- the night: prints and paintings with a moon, a sun or a flower. It takes the product's ink in the picture's own grain, and what stands before it stays before it
NIGHT = {'hokusai': ('1985.326', 2016, 776, 107), 'hiroshige': ('1985.320', 741, 578, 94)}
# and pictures with room for one. The last number is the scale, and the disc is printed over them
ROOM = {'lovers': ('1973.104', 1450, 1080, 0.99), 'twilight': ('1965.233', 1640, 1100, 0.72), 'flowers': ('1958.46', 1245, 1172, 1.09), 'fireworks': ('1971.82', 1950, 1120, 0.76),
        'seta': ('1985.316', 1182, 985, 1.0), 'orpheus': ('1926.25', 1130, 980, 0.86), 'dusk': ('1964.289', 1650, 900, 0.6)}
r = away(W, H)
for name, (file, x, y, rad) in NIGHT.items():
    im = scan(f'p_{file}.jpg')
    h, w = im.shape[:2]
    p = lay(im, x, y, max(MOON / rad, W / 2 / x, W / 2 / (w - x), H / 2 / y, H / 2 / (h - y)), W, H, cv2.BORDER_REPLICATE)
    grain = p.mean(2, keepdims=True)
    m = np.median(p[r < 60], 0)
    like = cv2.GaussianBlur(1 - soft(0.16, 0.34, np.linalg.norm(p - m, axis=2)), (0, 0), 1.2)
    k = (np.clip((123 if name == 'hiroshige' else MOON) + 1.5 - r, 0, 1) * like)[..., None]
    p = p * (1 - k) + np.clip(CHERRY * (0.35 + 0.65 * grain / m.mean()), 0, 1) * k
    save(f'night-{name}', p)
for name, (file, x, y, s) in ROOM.items():
    p = lay(scan(f'p_{file}.jpg'), x, y, s, W, H)
    fine = p.mean(2) - cv2.GaussianBlur(p.mean(2), (0, 0), 9)  # only the grain of the paint: what was under the disc must not show through
    k = np.clip(MOON + 1 - r, 0, 1)[..., None]
    save(f'night-{name}', p * (1 - k) + np.clip(CHERRY * (1 + 1.1 * np.clip(fine, -0.2, 0.2))[..., None], 0, 1) * k)

# ---- the round pictures of the burst: larger than the frame, because they turn. A carved dish is cut out of its studio
SKY = {'camellia': ('p_1955.457', 1500, 1100, 1.08, 1.17), 'cellarius': ('cellarius', 1480, 1207, 0.93, 1)}
DISH = {'lotus': ('p_1918.933', 1385, 1876, 1208), 'peony': ('p_1977.6', 1408, 1897, 1196)}
r = away(2280, 1860)
k = np.clip(DISC + 0.5 - r, 0, 1)[..., None]


def printed(p):
    fine = p.mean(2) - cv2.GaussianBlur(p.mean(2), (0, 0), 9)
    return p * (1 - k) + np.clip(CHERRY * (1 + np.clip(fine, -0.2, 0.2))[..., None], 0, 1) * k


for name, (file, x, y, s, gain) in SKY.items():
    save(f'sky-{name}', printed(lay(scan(f'{file}.jpg'), x, y, s, 2280, 1860) * gain), 88)
for name, (file, x, y, rad) in DISH.items():
    save(f'sky-{name}', printed(lay(scan(f'{file}.jpg'), x, y, 900 / rad, 2280, 1860) * np.clip(894 - r, 0, 1)[..., None]), 88)

# ---- the paper wheels of 1540: squares with the wheel's own centre in the middle. Plate cuts the rings. What their painter coloured blue is printed in this film's rose, line and grain kept
MADDER = np.array([0x5E, 0x49, 0xC9], F) / 255
for name, file, x, y, rad in (('wheel-dragon', 'a_dragon', 968, 1538, 912), ('wheel-sun', 'a_sun', 938, 1628, 905), ('wheel-venus', 'a_swirl', 911, 1589, 892)):
    p = lay(scan(f'{file}.jpg'), x, y, 1, 2 * rad + 16, 2 * rad + 16, cv2.BORDER_REPLICATE)
    if name == 'wheel-sun':
        k = cv2.GaussianBlur(soft(-0.03, 0.09, p[..., 0] - p[..., 2]), (0, 0), 1)[..., None]
        light = p.mean(2, keepdims=True)
        p = p * (1 - k) + np.clip(MADDER * light / np.median(light[k > 0.8]), 0, 1) * k
    save(name, p, 92)

# ---- the disc of 1893: thirteen drawings of one couple, a thirteenth of a turn apart, so that it dances when it is turned a drawing at a time. The lettering round its rim would
# flicker, because it is not on every drawing: small dark marks out there are painted over with the paper beside them
im = lay(scan('waltz.jpg'), 1498, 1505, 1, 3000, 3000)
r = away(3000, 3000)
dark = ((im.mean(2) < cv2.GaussianBlur(im.mean(2), (0, 0), 25) - 0.07) & (r < 1412)).astype(np.uint8)
n, label, stats, _ = cv2.connectedComponentsWithStats(dark, connectivity=8)
far = np.zeros(n)
np.maximum.at(far, label.ravel(), r.ravel())
near = np.full(n, 1e9)
np.minimum.at(near, label.ravel(), r.ravel())
marks = np.isin(label, [i for i in range(1, n) if near[i] > 1366 and far[i] > 1376 and stats[i, 4] < 1500])
marks = cv2.dilate(marks.astype(np.uint8), np.ones((9, 9), np.uint8))
im = cv2.inpaint((np.clip(im, 0, 1) * 255).astype(np.uint8), marks, 7, cv2.INPAINT_TELEA).astype(F) / 255
p = lay(im, 1500, 1500, 0.76, 2160, 2160) * 1.1
# one of the thirteen looks at us. The kit shows no face younger than photography, so its few pen strokes, an eye and a mouth, are painted over with the cheek beside them
strokes = np.zeros(p.shape[:2], np.uint8)
cv2.ellipse(strokes, (999, 1672), (10, 7), 0, 0, 360, 1, -1)
cv2.ellipse(strokes, (992, 1689), (8, 8), 0, 0, 360, 1, -1)
p = np.where(strokes[..., None] > 0, cv2.inpaint((np.clip(p, 0, 1) * 255).astype(np.uint8), strokes, 5, cv2.INPAINT_TELEA).astype(F) / 255, p)
save('waltz', p, 91)

# ---- two love songs of about 1400, written as a circle and as a heart, from one opening of a book. The scan is small, so it is drawn larger with its own grain put back
page = scan('cordier.jpg')
for name, x, y, s, w, h in (('score', 1206, 561, 1.8, 1080, 1080), ('heart', 460, 606, 1.6, 1280, 1440)):
    p = lay(page, x, y, s, w, h, cv2.BORDER_REPLICATE)
    p = p + 0.55 * (p - cv2.GaussianBlur(p, (0, 0), 2.2))
    save(name, p * 1.06 + np.random.default_rng(7).normal(0, 0.012, (h, w, 1)).astype(F), 92)

# ---- the moon of 1679, as tone only: the film prints it in two inks
n = 1600
g = lay(scan('cassini.jpg'), 1938, 1242, (n / 2 - 4) / 1005, n, n, cv2.BORDER_REPLICATE).mean(2)
save('moon', np.repeat(np.clip((g - 0.42) / 0.38, 0, 1)[..., None], 3, 2), 90)
