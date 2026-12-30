# /// script
# requires-python = ">=3.10"
# dependencies = ["numpy", "scipy", "pillow", "opencv-python-headless"]
# ///
"""Takes the two photographed sea stars apart, so that they can act: each arm laid out straight along its own middle line, and the disc they grow from.
  uv run films/fivefold/skin.py <blue x4.png> <white x4.png>
Both skins are cut to the same width, so the white one lies exactly on the blue one. Writes public/fivefold/photos/*.webp and films/fivefold/star.json (the shape of the living one)."""
import json, sys
from pathlib import Path
import cv2
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from scipy.interpolate import CubicSpline

OUT, HERE = Path('public/fivefold/photos'), Path('films/fivefold')
TW, TH, PAD = 1536, 320, 20                      # one arm: length, width, and an empty edge above and below
# Middle lines, from the disc to the tip, in pixels of the photograph at twice its size
BLUE = {'c': (806, 470), 'arms': {
    'a': [(792, 440), (770, 365), (735, 285), (685, 205), (620, 135), (560, 92), (512, 84)],
    'b': [(840, 452), (930, 448), (1040, 446), (1160, 430), (1290, 402), (1410, 378), (1503, 366)],
    'c': [(836, 500), (900, 548), (980, 610), (1090, 680), (1220, 742), (1350, 790), (1480, 842), (1612, 886)],
    'd': [(786, 520), (735, 585), (660, 665), (565, 765), (475, 870), (415, 985), (385, 1110), (374, 1234)],
    'e': [(770, 484), (680, 484), (560, 478), (430, 472), (300, 468), (180, 460), (80, 425), (2, 366)]}}
WHITE = {'c': (630, 680), 'arms': {
    'a': [(605, 672), (500, 625), (380, 575), (250, 520), (140, 455), (52, 398)],
    'b': [(660, 676), (780, 668), (900, 655), (1030, 640), (1160, 620), (1316, 592)],
    'c': [(645, 712), (700, 800), (760, 910), (815, 1030), (870, 1150), (918, 1278)],
    'd': [(605, 712), (530, 790), (440, 880), (345, 975), (250, 1080), (166, 1158)],
    'e': [(638, 648), (672, 540), (710, 420), (750, 290), (790, 170), (834, 52)]}}


def star(path, blue):
    im = Image.open(path).convert('RGB')                    # twice as fine as the coordinates above
    a = np.asarray(im).astype(np.float32)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    if blue: m = (b - r > 9) & (b > 26) & (b - g > -4)
    else: m = a.max(-1) > 46
    m = nd.binary_opening(m, iterations=3)
    m = nd.binary_closing(np.pad(m, 40), iterations=12)[40:-40, 40:-40]
    lab, n = nd.label(m); m = lab == 1 + np.argmax(nd.sum(m, lab, range(1, n + 1)))
    m = nd.gaussian_filter(nd.binary_fill_holes(m).astype(np.float32), 5) > .5
    if blue:                                                              # grains of sand that lie on it
        k = a.mean(-1); grain = nd.binary_dilation(m & ((r > b - 4) & (k > 95) | (k > 205)), iterations=5)
        grain &= nd.binary_opening(grain, iterations=6)
        a = cv2.inpaint(a.astype(np.uint8), grain.astype(np.uint8), 9, cv2.INPAINT_TELEA).astype(np.float32)
    deep = nd.binary_erosion(m, iterations=5, border_value=1)
    if blue: deep &= ~nd.binary_dilation(nd.binary_opening(nd.gaussian_filter(a.mean(-1), 4) < 37, iterations=4), iterations=9)      # and the deep shade between two arms is not skin
    # nothing of the beach may come in at the edges, and no streaks either: outside, the skin is mirrored at its own edge
    i = nd.distance_transform_edt(~deep, return_distances=False, return_indices=True)
    grid = np.indices(deep.shape); back = np.stack([np.clip(2 * i[k] - grid[k], 0, deep.shape[k] - 1) for k in (0, 1)])
    ok = deep[back[0], back[1]]; at = np.where(ok, back, i)
    a = a[at[0], at[1]]
    if blue:                                                              # the blue of the living animal, a little lost in the flat light of the beach
        grey = a @ np.array([.299, .587, .114], np.float32); a = np.clip(grey[..., None] + (a - grey[..., None]) * 1.42, 0, 255); a = np.clip((a - 14) * 1.06, 0, 255)
    return a, m


def sample(img, x, y, order=1):
    if img.ndim == 2: return nd.map_coordinates(img, [y, x], order=order, mode='nearest')
    return np.stack([nd.map_coordinates(img[..., k], [y, x], order=order, mode='nearest') for k in range(3)], -1)


def middle(points):
    p = np.array(points, float); d = np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T))]
    s = CubicSpline(d, p, axis=0); t = np.linspace(0, d[-1], TW); xy = s(t); v = s(t, 1); v /= np.hypot(*v.T)[:, None]
    return xy, np.stack([-v[:, 1], v[:, 0]], 1), v, d[-1]


def straight(img, mask, points, name, kind):
    xy, nrm, way, length = middle(points)
    far = np.arange(-110, 110.1, .5)                                    # where the arm ends on each side of its middle line
    hit = sample(mask.astype(np.float32), (xy[:, :1] + nrm[:, :1] * far) * 2, (xy[:, 1:] + nrm[:, 1:] * far) * 2) > .5
    mid = len(far) // 2; lo, hi = np.zeros(TW), np.zeros(TW)
    for i in range(TW):
        l = np.argmin(hit[i, mid::-1]); h = np.argmin(hit[i, mid:])
        lo[i] = l * .5 if l else 0; hi[i] = h * .5 if h else 0
    u = np.linspace(0, 1, TW); good = (u > .3) & (u < .88) & (lo > 12) & (hi > 12)    # by the disc an arm runs into its neighbours, at the tip it ends
    fit = lambda e: np.polyval(np.polyfit(u[good], e[good], 2), np.clip(u, .3, .9))
    lo, hi = fit(lo), fit(hi)
    v = (np.arange(TH) - PAD + .5) / (TH - 2 * PAD); v = np.clip(v, .015, .985)
    off = -lo[:, None] + (lo + hi)[:, None] * v[None]
    x, y = xy[:, :1] + nrm[:, :1] * off, xy[:, 1:] + nrm[:, 1:] * off
    c = sample(img, x * 2, y * 2, 1).transpose(1, 0, 2)
    # the outline: straight sides, a round tip, and a round end where it comes off
    half = float((lo + hi).mean() / 2); L = length; X = u[None] * L; Y = (np.arange(TH)[:, None] - TH / 2 + .5) / (TH / 2 - PAD)
    tip, root = half * 1.05, half * .55
    edge = np.ones((1, TW)); k = X > L - tip; edge = np.where(k, np.sqrt(np.clip(1 - ((X - L + tip) / tip) ** 2, 0, 1)), edge); k = X < root; edge = np.where(k, np.sqrt(np.clip(1 - ((root - X) / root) ** 2, 0, 1)) * .3 + .7 * np.clip(X / root, 0, 1) ** .35, edge)
    d = (edge - np.abs(Y)) * (TH / 2 - PAD); al = np.clip(d / 3 + .5, 0, 1)
    c *= (1 - .42 * np.exp(-np.maximum(d, 0) / 13))[..., None]                                                 # a round thing gets darker where it turns away
    Image.fromarray(np.dstack([np.clip(c, 0, 255), al * 255]).astype(np.uint8)).save(OUT / f'{kind}-{name}.webp', quality=92)
    return xy, (lo + hi) / 2, (hi - lo) / 2, nrm, length


def disc(img, mask, spec, kind, R=150):
    n = 2 * R * 2; g = (np.arange(n) + .5) / 2 - R; X, Y = np.meshgrid(g, g); cx, cy = spec['c']
    c = sample(img, (cx + X) * 2, (cy + Y) * 2); m = sample(mask.astype(np.float32), (cx + X) * 2, (cy + Y) * 2)
    q = np.hypot(X, Y); r = 88 if kind == 'blue' else 82
    over = np.clip((r + 10 - q) / 46, 0, 1); over = over * over * (3 - 2 * over) * np.clip(m * 2 - .5, 0, 1)   # lies over the arms and runs into them
    solid = nd.gaussian_filter(((q < r) & (m > .5)).astype(np.float32), 9) > .5                                # what is left when they are gone
    d = nd.distance_transform_edt(solid); al = nd.gaussian_filter(solid.astype(np.float32), 1.1)
    s = c * (1 - .5 * np.exp(-d / 12))[..., None]
    for name, col, a in (('over', c, over), ('disc', s, al)): Image.fromarray(np.dstack([np.clip(col, 0, 255), a * 255]).astype(np.uint8)).save(OUT / f'{kind}-{name}.webp', quality=92)


shape = {}
for path, spec, kind in ((sys.argv[1], BLUE, 'blue'), (sys.argv[2], WHITE, 'white')):
    img, mask = star(path, kind == 'blue')
    Image.fromarray((mask * 255).astype(np.uint8)).resize((mask.shape[1] // 2, mask.shape[0] // 2)).save(Path(sys.argv[1]).parent / f'mask-{kind}.png')
    for name, pts in spec['arms'].items():
        xy, half, side, nrm, L = straight(img, mask, pts, name, kind)
        if kind == 'blue':
            i = np.linspace(0, TW - 1, 41).astype(int); p = xy + nrm * side[:, None] - np.array(spec['c'])      # the true middle, measured from the disc
            shape[name] = {'line': [[round(float(q), 1) for q in p[j]] for j in i], 'half': [round(float(half[j]), 1) for j in i]}
    disc(img, mask, spec, kind)
(HERE / 'star.json').write_text(json.dumps(shape) + '\n')
print({k: (v['line'][0], v['line'][-1], v['half'][5], v['half'][-1]) for k, v in shape.items()})
