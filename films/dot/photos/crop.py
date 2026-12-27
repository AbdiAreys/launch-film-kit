"""Cut each photograph so that the round thing in it is the film's dot: in the middle of a 16:9 frame, always the same size, and orange in its
own material. A hub is painted, so its own light and wear stay; an opening is lit, so its rim catches the light.
uv run --with pillow --with numpy python films/dot/photos/crop.py [name ...]     photos/raw -> public/dot/photos/*.jpg
ROUND: middle of the round thing as shares of the picture's width and height, its radius as a share of the width, and what it is.
TURNS: what turns with it, out to this many film pixels: a second, square cut of the same photograph, <name>-disc.jpg."""
import glob
import sys

import numpy as np
from PIL import Image, ImageFilter

SIZE, R = (2560, 1440), 250 * 4 / 3
TURNS = {'engine': 650, 'fan': 700, 'stair': 560, 'lens': 610, 'vault': 455, 'ring': 694, 'hatch': 250, 'watch': 250}
WALL = {'stop'}
FLIP = {'hatch'}   # hung the right way up: its maker's plate is upside down in the photograph
ROUND = {
    'sun': (.5155, .4938, .0777, 'night'), 'engine': (.501, .476, .122, 'paint'), 'ring': (.4895, .4655, .1265, 'lit'),
    'fan': (.4455, .4875, .072, 'paint'), 'stair': (.501, .531, .066, 'lit'), 'disk': (.615, .469, .097, 'paint'),
    'horn': (.566, .500, .090, 'lit'), 'rear': (.501, .486, .055, 'paint'), 'brake': (.421, .547, .041, 'paint'),
    'lens': (.495, .515, .080, 'lit'), 'watch': (.5106, .598, .089, 'paint'), 'vault': (.511, .521, .112, 'paint'), 'hatch': (.514, .498, .0875, 'paint'),
    'stator': (.496, .509, .126, 'lit'), 'gauge': (.497, .475, .125, 'paint'), 'stop': (.6812, .4300, .1165, 'red'),
}
# an opening that is lit: how much of the photograph's own light is left round it, and how far its light reaches, in radii
LIT = {'stair': (.42, 1.5), 'horn': (.62, .95), 'tunnel': (.8, .7), 'lens': (1, .5), 'ring': (.95, .45), 'stator': (.9, .5)}
DEEP, DOT, GLOW, HOT = (np.array(c, float) / 255 for c in ((0x8E, 0x1E, 0x02), (0xFF, 0x4B, 0x12), (0xFF, 0x7A, 0x3C), (0xFF, 0xC9, 0xA8)))


def paint(a, kind, own=1, reach=.34):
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
        # painted: the light on it is the light of the room. Where that comes from is read off what stands round the thing, for a dark hub shows
        # none of it. The side that faces it is bright and the other one deep, the edge turns away, and every line and scratch of its own stays
        ring = (d > R * 1.03) & (d < R * 1.5)
        dx, dy = (x + .5 - W / 2) / R, (y + .5 - H / 2) / R
        lit = np.array([(dx[ring] * (light[ring] - light[ring].mean())).mean(), (dy[ring] * (light[ring] - light[ring].mean())).mean()])
        lit = lit / max(np.hypot(*lit), 1e-6) * .6 + np.array([-.35, -.55])            # and lamps hang above
        lit /= np.hypot(*lit)
        side = dx * lit[0] + dy * lit[1]
        soft = np.asarray(Image.fromarray((light.clip(0, 1) * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(R * .16)), float) / 255
        own_light = ((soft - lo) / max(hi - lo, .12)).clip(0, 1)                        # the large shapes of its own light
        lines = ((light + .06) / (soft + .06)).clip(.35, 2.2) ** .8                      # and what is drawn on it
        near = (d / R).clip(0, 1)
        shade = (.86 + .24 * own_light + .34 * side) * lines * (1 - .4 * near ** 16)
        shine = ((light - soft - .04) * 1.5).clip(0, .55) + .1 * np.exp(-((dx - lit[0] * .55) ** 2 + (dy - lit[1] * .55) ** 2) / .09)
        c = np.where(shade[..., None] < 1, DEEP * .5 + (DOT - DEEP * .5) * shade[..., None].clip(0, 1) ** 1.2, DOT + (GLOW - DOT) * ((shade[..., None] - 1) * 1.6).clip(0, 1))
        c = c + (HOT - c) * shine.clip(0, .75)[..., None]
        # what stands close to it takes some of its colour, and lies in its shadow on the far side
        fall = np.exp(-np.maximum(d - R, 0) / R / .09)[..., None]
        around = a * (1 - .4 * np.exp(-np.maximum(d - R, 0) / R / .05) * (.5 - .5 * side.clip(-1, 1)))[..., None] + fall * light[..., None] * (DOT - .35) * .25
        return around * (1 - inside) + c * inside
    if kind == 'red':
        # it is red already: its own red becomes the film's, over the whole of the thing and no further, and its light and its scratches stay
        red = ((a[..., 0] - a[..., 1:].max(-1) - .16) / .12).clip(0, 1) * (a[..., 2] - a[..., 1] > -.09)
        red = red * np.clip((R * 1.3 - d) / 8, 0, 1)
        t = (a[..., 0] / np.percentile(a[..., 0][d < R * .8], 60)).clip(0, 1.25)[..., None]
        c = DOT * t ** 1.1 + (a[..., 1:].min(-1)[..., None] - .13).clip(0, 1) * .8
        return a + (c - a) * red[..., None]
    # lit: something bright behind the opening. It is hottest in the middle and deep at the rim, what stands round it is lit by it, by as much light
    # as each thing gives back, and it glows in the air in front of it
    out = np.maximum(d - R, 0) / R
    fall = np.exp(-out / reach)[..., None]
    near = (d / R).clip(0, 1)[..., None]
    c = DOT * (1.12 - .5 * near ** 4) + HOT * .3 * np.exp(-(near / .5) ** 2) + (light[..., None] - mid) * .8
    around = a * (own + (1 - own) * .25 * fall) + fall * (light[..., None] * 1.25 + .04) * DOT + .16 * np.exp(-out / .3)[..., None] * DOT
    return around * (1 - inside) + c * inside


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
    Image.fromarray((paint(a, kind, *LIT.get(name, ())).clip(0, 1) * 255).round().astype('uint8')).save(f'public/dot/photos/{to}.jpg', quality=84, optimize=True, progressive=True)


if __name__ == '__main__':
    for name in sys.argv[1:] or ROUND:
        if not glob.glob(f'photos/raw/{name}_*.jpg'):
            print(f'{name}: not in photos/raw')
            continue
        cut(name, SIZE, name)
        if name in TURNS:
            cut(name, (round(TURNS[name] * 8 / 3),) * 2, f'{name}-disc')
