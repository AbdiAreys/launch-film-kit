"""Cut each photograph so that the round thing in it is the film's dot: in the middle of a 16:9 frame, always the same size, and orange in its
own material. A hub is painted, so its own light and wear stay; an opening is lit, so its rim catches the light.
uv run --with pillow --with numpy python films/dot/photos/crop.py [name ...]     photos/raw -> public/dot/photos/*.jpg
ROUND: middle of the round thing as shares of the picture's width and height, its radius as a share of the width, and what it is.
TURNS: what turns with it, out to this many film pixels: a second, square cut of the same photograph, <name>-disc.jpg."""
import glob
import sys

import numpy as np
from PIL import Image

SIZE, R = (2560, 1440), 250 * 4 / 3
TURNS = {'engine': 650, 'fan': 700, 'stair': 560, 'lens': 610, 'vault': 455, 'ring': 694, 'hatch': 250, 'watch': 250}
WALL = {'stop'}
FLIP = {'hatch'}   # hung the right way up: its maker's plate is upside down in the photograph
ROUND = {
    'sun': (.5155, .4938, .0777, 'night'), 'engine': (.501, .476, .122, 'paint'), 'ring': (.4895, .4655, .1265, 'lit'),
    'fan': (.4455, .4875, .072, 'paint'), 'stair': (.501, .531, .066, 'lit'), 'disk': (.615, .469, .097, 'paint'),
    'horn': (.566, .500, .090, 'lit'), 'rear': (.501, .486, .055, 'paint'), 'brake': (.421, .547, .041, 'paint'),
    'lens': (.495, .515, .080, 'lit'), 'watch': (.5106, .598, .089, 'paint'), 'vault': (.511, .521, .112, 'paint'), 'hatch': (.514, .498, .0875, 'paint'),
    'stator': (.496, .509, .126, 'lit'), 'gauge': (.497, .475, .125, 'paint'), 'stop': (.6752, .4365, .1165, 'paint'),
}
DEEP, DOT, HOT = (np.array(c, float) / 255 for c in ((0x8E, 0x1E, 0x02), (0xFF, 0x4B, 0x12), (0xFF, 0xC9, 0xA8)))


def paint(a, kind):
    H, W = a.shape[:2]
    if kind == 'night':
        # the sky round the sun is black, not a dark grey: what is under the haze goes, the lit cloud stays
        light = a.max(-1, keepdims=True)
        t = ((light - .17) / .2).clip(0, 1)
        return a * t * t * (3 - 2 * t)
    y, x = np.mgrid[0:H, 0:W]
    d = np.hypot(x + .5 - W / 2, y + .5 - H / 2)
    inside = np.clip((R - d) / 2 + .5, 0, 1)[..., None]
    light = (a * [.3, .59, .11]).sum(-1)
    disc = light[d < R * .97]
    lo, mid, hi = np.percentile(disc, [3, 50, 98])
    if kind == 'paint':
        t = np.where(light < mid, (light - lo) / max(mid - lo, .02) * .5, .5 + (light - mid) / max(hi - mid, .02) * .5).clip(0, 1)[..., None]
        c = np.where(t < .5, DEEP + (DOT - DEEP) * (t * 2).clip(0, 1) ** .7, DOT + (HOT - DOT) * ((t - .5) * 2).clip(0, 1) ** 2.2 * .8)
        return a * (1 - inside) + c * inside
    # lit: something bright behind the opening; the rim and what stands near it take the light
    fall = np.exp(-np.maximum(d - R, 0) / (R * .34))[..., None] * (1 - inside)
    near = (d / R).clip(0, 1)[..., None]
    c = DOT * (1.1 - .3 * near ** 5) + (light[..., None] - mid) * .5
    out = a * (1 - inside) + c * inside
    return out + fall * (light[..., None] * 1.1 + .05) * DOT * .95


def cut(name, size, to):
    cx, cy, r, kind = ROUND[name]
    im = Image.open(glob.glob(f'photos/raw/{name}_*.jpg')[0]).convert('RGB')
    if name in FLIP:
        im, cx, cy = im.rotate(180), 1 - cx, 1 - cy
    w, h = im.size
    k = r * w / R                                  # photograph pixels for one of ours
    want = [cx * w - size[0] * k / 2, cy * h - size[1] * k / 2, cx * w + size[0] * k / 2, cy * h + size[1] * k / 2]
    if name in WALL and want[2] > w:
        # beside it there is only a plain wall: it goes on, mirrored, instead of the picture being stretched
        im = Image.fromarray(np.pad(np.asarray(im), ((0, 0), (0, int(want[2] - w) + 2), (0, 0)), mode='reflect'))
        w = im.size[0]
    box = [max(0, want[0]), max(0, want[1]), min(w, want[2]), min(h, want[3])]
    short = max(abs(a - b) for a, b in zip(want, box)) / k
    print(f'{to}: {k:.2f} px of the photograph for one' + (f', {short:.0f} px short at an edge' if short > 1 else ''))
    a = np.asarray(im.resize(size, Image.LANCZOS, box=box), float) / 255
    Image.fromarray((paint(a, kind).clip(0, 1) * 255).round().astype('uint8')).save(f'public/dot/photos/{to}.jpg', quality=84, optimize=True, progressive=True)


if __name__ == '__main__':
    for name in sys.argv[1:] or ROUND:
        if not glob.glob(f'photos/raw/{name}_*.jpg'):
            print(f'{name}: not in photos/raw')
            continue
        cut(name, SIZE, name)
        if name in TURNS:
            cut(name, (round(TURNS[name] * 8 / 3),) * 2, f'{name}-disc')
