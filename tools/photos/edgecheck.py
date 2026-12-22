# /// script
# requires-python = ">=3.10"
# dependencies = ["pillow>=10", "numpy>=1.26"]
# ///
"""uv run tools/photos/edgecheck.py <cutout.png> <out.jpg> [dark hex] [light hex]

A cut-out on a dark and a light ground side by side, with two close-ups of its edge on each. Give the film's own grounds
(default #0C172A and #F6F3EC): a halo that hides on one shows on the other.
"""
import sys

import numpy as np
from PIL import Image

if len(sys.argv) < 3:
    sys.exit(__doc__.strip())
src, out = sys.argv[1], sys.argv[2]
hexrgb = lambda h: tuple(int(h.lstrip("#")[i:i + 2], 16) for i in (0, 2, 4))
DARK = hexrgb(sys.argv[3]) if len(sys.argv) > 3 else (12, 23, 42)
LIGHT = hexrgb(sys.argv[4]) if len(sys.argv) > 4 else (246, 243, 236)
c = Image.open(src).convert("RGBA")
a = np.asarray(c.getchannel("A"))
ys, xs = np.where(a > 20)
bb = (xs.min(), ys.min(), xs.max(), ys.max())
def on(col):
    g = Image.new("RGBA", c.size, col + (255,)); g.alpha_composite(c); return g.convert("RGB")
dark, light = on(DARK), on(LIGHT)
H = 900
def fit(im):
    im = im.copy(); im.thumbnail((H, H)); return im
# zoom: head/shoulder area (top 25% of bbox) and a hand/edge area (middle)
bw, bh = bb[2] - bb[0], bb[3] - bb[1]
z1 = (bb[0] + bw // 4, bb[1], bb[0] + 3 * bw // 4, bb[1] + bw // 2)
z2 = (bb[0], bb[1] + bh // 3, bb[0] + bw // 2, bb[1] + bh // 3 + bw // 2)
tiles = [fit(dark), fit(light), fit(dark.crop(z1)), fit(light.crop(z1)), fit(dark.crop(z2)), fit(light.crop(z2))]
sheet = Image.new("RGB", (max(tiles[0].width + tiles[1].width + tiles[2].width + tiles[3].width, 1), H * 2), (60, 60, 60))
x = 0
for t in tiles[:4]:
    sheet.paste(t, (x, 0)); x += t.width
x = 0
for t in tiles[4:]:
    sheet.paste(t, (x, H)); x += t.width
sheet.thumbnail((2400, 2400))
sheet.save(out, quality=85)
print(out, "bbox", [int(v) for v in bb])
