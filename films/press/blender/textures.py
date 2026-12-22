"""The pictures the melon and its can are painted with: uv run --with pillow --with numpy --with scipy films/press/blender/textures.py"""
import os
import urllib.request

import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from scipy.ndimage import gaussian_filter, map_coordinates

T = "public/press/textures/"
os.makedirs("out/press/fonts", exist_ok=True)
for name, at in (("chango", "chango/Chango-Regular"), ("alfa", "alfaslabone/AlfaSlabOne-Regular")):  # both under the Open Font License
    if not os.path.exists(f"out/press/fonts/{name}.ttf"):
        urllib.request.urlretrieve(f"https://raw.githubusercontent.com/google/fonts/main/ofl/{at}.ttf", f"out/press/fonts/{name}.ttf")
rng = np.random.default_rng(7)

# the cut face: a photograph out to the pith, then pith and rind drawn on, because the photograph's rind is thin and frayed
d = np.asarray(Image.open("out/press/melondisc.png").convert("RGB")).astype(float) / 255
N = d.shape[0]
y, x = np.mgrid[0:N, 0:N]
u, v = (x - N / 2) / (N / 2), (y - N / 2) / (N / 2)
r, th = np.hypot(u, v), np.arctan2(v, u)
k = np.minimum(r * 0.985, 0.93) / np.maximum(r, 1e-6)
face = np.dstack([map_coordinates(d[..., c], [N / 2 + v * k * N / 2, N / 2 + u * k * N / 2], order=1, mode="nearest") for c in range(3)])
wob = gaussian_filter(rng.normal(size=(N, N)), 26); wob /= wob.std()
fine = gaussian_filter(rng.normal(size=(N, N)), 3); fine /= fine.std()
e = r + 0.006 * wob + 0.004 * fine
mixin = lambda a, b, t: a * (1 - t[..., None]) + np.array(b) * t[..., None]
s = lambda a, b: np.clip((e - a) / (b - a), 0, 1) ** 2 * (3 - 2 * np.clip((e - a) / (b - a), 0, 1))
face = mixin(face, (0.97, 0.80, 0.74), 0.75 * s(0.835, 0.895))
face = mixin(face, (0.955, 0.965, 0.84), s(0.875, 0.925))
e = r + 0.003 * wob
face = mixin(face, (0.72, 0.85, 0.47), s(0.935, 0.99))
face = np.clip(face * (1 + 0.025 * fine[..., None]), 0, 1)
Image.fromarray((face * 255).astype(np.uint8)).save(T + "face.jpg", quality=94)

# the skin, unrolled: pale green with dark jagged stripes that run from end to end
W, H = 4096, 1700
yy, xx = np.mgrid[0:H, 0:W]
def noise(sx, sy):
    n = gaussian_filter(rng.normal(size=(H, W)), (sy, sx), mode="wrap"); return n / n.std()
wander = 26 * noise(30, 60) + 13 * noise(8, 14) + 6 * noise(3, 5)
ph = ((xx + wander) / W * 13) % 1
w = 0.19 + 0.045 * noise(60, 90)
a = np.clip((w - np.abs(ph - 0.5)) / 0.035, 0, 1)
vein = np.clip((np.abs(noise(14, 22)) < 0.10).astype(float), 0, 1); vein = gaussian_filter(vein, 1.2) * 0.35
base = np.dstack([0.50 + 0 * a, 0.70 + 0 * a, 0.28 + 0 * a]) * (1 + 0.06 * noise(5, 5)[..., None])
dark = np.array([0.035, 0.20, 0.075]) * (1 + 0.16 * noise(5, 7)[..., None])
t = np.clip(a + vein * (1 - a), 0, 1)[..., None]
skin = np.clip(base * (1 - t) + dark * t, 0, 1)
Image.fromarray((skin * 255).astype(np.uint8)).save(T + "skin.jpg", quality=93)

# the can: the same stripes as a printer would draw them, flat, with the name set up it in cream, front and back
tri = np.abs(((yy / H * 9) % 1) * 2 - 1)
ph = ((xx + 0.5 * W / 12 + 34 * (tri - 0.5)) / W * 12) % 1
wide = 0.17 + 0.05 * np.abs(((yy / H * 4.5 + 0.3) % 1) * 2 - 1)
t = np.clip((wide - np.abs(ph - 0.5)) / 0.006, 0, 1)[..., None]
flat = np.array([0x7E, 0xD3, 0x21]) * (1 - t) + np.array([0x0B, 0x5D, 0x2A]) * t
im = Image.fromarray(flat.astype(np.uint8)).convert("RGB")
font = ImageFont.truetype("out/press/fonts/chango.ttf", 470)
def up(text, fnt, fill):
    b = fnt.getbbox(text)
    L = Image.new("RGBA", (b[2] - b[0] + 40, b[3] - b[1] + 40), (0, 0, 0, 0))
    ImageDraw.Draw(L).text((20 - b[0], 20 - b[1]), text, font=fnt, fill=fill)
    return L.rotate(90, expand=True)
for cx in (W // 4, 3 * W // 4):
    n = up("GLUG", font, "#FFF6E6")
    n = n.resize((640, H - 230), Image.LANCZOS)
    x0 = cx - n.width // 2
    shadow = Image.new("RGBA", n.size, "#F0142F"); shadow.putalpha(n.getchannel("A"))
    for o in range(1, 34):
        im.paste(shadow, (x0 + o, 115 + o), shadow)
    im.paste(n, (x0, 115), n)
im.save(T + "label.jpg", quality=95)
im.resize((1024, 425)).save("out/press/label-look.jpg")

# three more flavours, each with a pattern of its own, printed the same way
SS = 2
def printed(name, ground, draw, ink, drop):
    big = Image.new("RGB", (W * SS, H * SS), ground)
    draw(ImageDraw.Draw(big))
    im = big.resize((W, H), Image.LANCZOS)
    for cx in (W // 4, 3 * W // 4):
        n = up("GLUG", font, ink).resize((640, H - 230), Image.LANCZOS)
        x0 = cx - n.width // 2
        sh = Image.new("RGBA", n.size, drop); sh.putalpha(n.getchannel("A"))
        for o in range(1, 34):
            im.paste(sh, (x0 + o, 115 + o), sh)
        im.paste(n, (x0, 115), n)
    im.save(T + f"label-{name}.jpg", quality=95)


def disc(d, x, y, r, c):
    for dx in (-W, 0, W):  # it goes on round the seam
        d.ellipse([(x + dx - r) * SS, (y - r) * SS, (x + dx + r) * SS, (y + r) * SS], fill=c)


def wheel(d, x, y, r, rind, pith, flesh, turn, n=9):
    disc(d, x, y, r, rind); disc(d, x, y, r * 0.88, pith)
    for dx in (-W, 0, W):
        for k in range(n):
            a0, a1 = turn + (k + 0.08) * 2 * np.pi / n, turn + (k + 0.92) * 2 * np.pi / n
            m = (a0 + a1) / 2
            cx, cy = x + dx + 0.07 * r * np.cos(m), y + 0.07 * r * np.sin(m)
            pts = [(cx, cy)] + [(cx + 0.72 * r * np.cos(q), cy + 0.72 * r * np.sin(q)) for q in np.linspace(a0, a1, 14)]
            d.polygon([(p * SS, q * SS) for p, q in pts], fill=flesh)


def limes(d):
    for j in range(5):
        for i in range(8):
            wheel(d, (i + 0.5 * (j % 2)) * W / 8 + 60, j * 425, 205, "#0B7A2C", "#F3FFD0", "#7FD61A" if (i + j) % 2 else "#B4EE2E", i * 0.7 + j)


def plums(d):
    for j in range(6):
        for i in range(9):
            x, y = (i + 0.5 * (j % 2)) * W / 9 + 40, j * 345
            disc(d, x, y, 196, "#3A0A6B" if (i + j) % 2 else "#D61F6B")
            disc(d, x + 26, y + 26, 150, "#5B17A8" if (i + j) % 2 else "#F0408A")
            disc(d, x - 60, y - 66, 34, "#FFD9F0")


def suns(d):
    for i in range(24):
        a, b = i * W / 24, (i + 0.5) * W / 24
        d.polygon([(a * SS, 0), (b * SS, 0), ((b + W / 12) * SS, H * SS), ((a + W / 12) * SS, H * SS)], fill="#FF8A00")
        d.polygon([((a - W) * SS, 0), ((b - W) * SS, 0), ((b - W + W / 12) * SS, H * SS), ((a - W + W / 12) * SS, H * SS)], fill="#FF8A00")
    for j in range(4):
        for i in range(6):
            wheel(d, (i + 0.5 * (j % 2)) * W / 6 + 90, j * 560, 170, "#F26A00", "#FFF6CF", "#FFC400", i + j * 0.4, 10)


printed("lime", "#D9F76A", limes, "#FFF6E6", "#0A4F22")
printed("plum", "#8B3FE0", plums, "#FFF6E6", "#24053F")
printed("yuzu", "#FFD21F", suns, "#FFF6E6", "#C22A00")
