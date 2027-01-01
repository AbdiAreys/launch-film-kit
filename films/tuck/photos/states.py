# /// script
# requires-python = ">=3.10"
# dependencies = ["pillow", "numpy", "scipy"]
# ///
"""Makes the states of one picture lie exactly on each other: they share the outline of the first one, and the blue of the wall is taken out of its edge.
Run after `npm run photos -- cut tuck-hero tuck-mara tuck-morning tuck-peck`:  uv run films/tuck/photos/states.py"""
import json
import shutil
from pathlib import Path
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, minimum_filter

RAW = Path('photos/raw')
rgb = lambda n: np.asarray(Image.open(RAW / f'{n}_shot.jpg').convert('RGB')).astype(np.float32)
alpha = lambda n: np.asarray(Image.open(RAW / f'{n}-cut.png').convert('RGBA'))[..., 3].astype(np.float32) / 255


def save(name, c, a, blue=False):
    if blue:  # the wall shines into the last pixels of the feathers
        near = np.clip(gaussian_filter(1 - minimum_filter(a, 9), 3) * 1.6, 0, 1)
        cap = np.maximum(c[..., 0], c[..., 1]) * 1.02
        c = c.copy()
        c[..., 2] = c[..., 2] * (1 - near) + np.minimum(c[..., 2], cap) * near
    Image.fromarray(np.dstack([c, a * 255]).clip(0, 255).astype(np.uint8), 'RGBA').save(RAW / f'{name}-cut.png')


keep = {n: alpha(n) for n in ('tuck-hero', 'tuck-mara', 'tuck-morning')}
_y, _x = np.mgrid[:756, :1344]
keep['tuck-morning'][(_x > 455) & (_x < 500) & (_y > 597) & (_y > 617 - (_x - 457) * 18 / 28)] = 0  # a rag of shadow under the second one
save('tuck-hero', rgb('tuck-hero'), keep['tuck-hero'], True)
save('tuck-hero-open', rgb('tuck-hero-open'), keep['tuck-hero'], True)
save('tuck-mara', rgb('tuck-mara'), keep['tuck-mara'], True)
save('tuck-mara-day', rgb('tuck-mara-day'), keep['tuck-mara'])
save('tuck-morning', rgb('tuck-morning'), keep['tuck-morning'])
save('tuck-wink', rgb('tuck-wink'), keep['tuck-morning'])
# the morning light, and the eyes still shut
night, day = rgb('tuck-mara'), rgb('tuck-mara-day')
yy, xx = np.mgrid[:756, :1344]
doze = day.copy()
for ex, ey in ((588, 207), (756, 207)):
    d = np.hypot((xx - ex) / 1.0, (yy - ey) / 1.15)
    ring = (d > 34) & (d < 44) & (keep['tuck-mara'] > .95)
    gain = day[ring].mean(0) / night[ring].mean(0)
    m = np.clip((38 - d) / 12, 0, 1)[..., None]
    m = m * m * (3 - 2 * m)
    doze = doze * (1 - m) + night * gain * m
save('tuck-mara-doze', doze, keep['tuck-mara'])
Image.fromarray(doze.clip(0, 255).astype(np.uint8)).save(RAW / 'tuck-mara-doze_shot.jpg', quality=95)
shutil.copy(RAW / 'tuck-mara-day_shot.jpg.json', RAW / 'tuck-mara-doze_shot.jpg.json')


# one open eye, alone, with a soft edge: it is laid on the shut one and opens like a lid
OUT = Path('public/tuck/photos')
def lid(name, c, x, y, rx, ry, pad=8):
    w, h = rx + pad, ry + pad
    p = c[y - h:y + h, x - w:x + w]
    yy, xx = np.mgrid[-h:h, -w:w] + .5
    d = np.hypot(xx / rx, yy / ry)
    a = np.clip((1.28 - d) / .28, 0, 1)
    Image.fromarray(np.dstack([p, a * a * (3 - 2 * a) * 255]).clip(0, 255).astype(np.uint8), 'RGBA').save(OUT / f'{name}.webp', quality=95, method=6)
lid('tuck-lid', rgb('tuck-hero-open'), 1100, 382, 24, 20)
lid('tuck-lid-day', rgb('tuck-wink'), 1199, 397, 16, 14)
lid('tuck-lid-left', day, 588, 207, 20, 24)
lid('tuck-lid-right', day, 756, 207, 20, 24)


# the row, one duck at a time: they come in from both sides. Each ends where the next one begins
ENDS = [[(-9, 0), (-9, 756)],
        [(302, 0), (302, 398), (255, 440), (245, 465), (241, 485), (243, 508), (247, 520), (250, 532), (252, 545), (252, 565), (249, 582), (247, 592), (247, 756)],
        [(483, 0), (483, 430), (485, 440), (489, 450), (494, 460), (496, 470), (496, 480), (501, 490), (503, 505), (505, 525), (507, 545), (509, 560), (511, 568), (511, 756)],
        [(838, 0), (838, 400), (820, 440), (800, 475), (796, 500), (796, 514), (798, 524), (800, 540), (800, 560), (799, 582), (799, 756)],
        [(1093, 0), (1093, 425), (1091, 440), (1090, 460), (1091, 478), (1086, 490), (1079, 500), (1073, 510), (1070, 520), (1067, 530), (1065, 540), (1063, 550), (1062, 560), (1062, 578), (1064, 588), (1064, 756)],
        [(1360, 0), (1360, 756)]]
row, rows, cols = rgb('tuck-morning'), np.arange(756), np.arange(1344)
line = [np.interp(rows, [y for _, y in e], [x for x, _ in e])[:, None] for e in ENDS]
for i in range(5):
    a = keep['tuck-morning'] * np.clip(cols[None] - line[i] + .5, 0, 1) * np.clip(line[i + 1] + 1 - cols[None] + .5, 0, 1)
    Image.fromarray(np.dstack([row, a * 255])[247:647].clip(0, 255).astype(np.uint8), 'RGBA').save(OUT / f'tuck-one-{i}.webp', quality=95, method=6)
