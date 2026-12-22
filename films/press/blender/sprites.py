"""The play mark cut out of nine photographs, for the notes of the score in the shot of the kit at work.
uv run --with pillow --with numpy films/press/blender/sprites.py"""
import math
import os

from PIL import Image, ImageDraw, ImageFilter

RAW, OUT, S = "photos/raw/", "public/press/cut/", 260
find = lambda k: RAW + next(f for f in os.listdir(RAW) if f.startswith(k) and f.endswith(".jpg"))
FROM = {  # picture, its share that the mark is wide, where its middle is
    "melon": ("public/press/textures/face.jpg", 0.50, (0.22, 0.5)), "orange": (find("slices_"), 0.42, (0.5, 0.5)), "peak": (find("peaka_"), 0.36, (0.56, 0.40)),
    "sea": (find("zz-sea"), 0.5, (0.5, 0.5)), "parrot": (find("parrot_"), 0.32, (0.49, 0.38)), "balloon": (find("balloon_"), 0.44, (0.40, 0.42)),
    "sand": (find("zz-sand"), 0.6, (0.5, 0.5)), "leaf": (find("leaf_"), 0.5, (0.5, 0.5)), "tulips": (find("tulips_"), 0.4, (0.45, 0.55)),
}
big = S * 4
R, r = big * 0.56, big * 0.075
mask = Image.new("L", (big, big))
d = ImageDraw.Draw(mask)
pts = []
for a in (0, 2 * math.pi / 3, 4 * math.pi / 3):
    ox, oy = big * 0.43 + (R - 2 * r) * math.cos(a), big / 2 + (R - 2 * r) * math.sin(a)
    pts += [(ox + r * math.cos(a - math.pi / 3 + 2 * math.pi / 3 * k / 16), oy + r * math.sin(a - math.pi / 3 + 2 * math.pi / 3 * k / 16)) for k in range(17)]
d.polygon(pts, fill=255)
mask = mask.resize((S, S), Image.LANCZOS)
for name, (path, share, (cx, cy)) in FROM.items():
    im = Image.open(path).convert("RGB")
    w = share * im.width
    box = [cx * im.width - w / 2, cy * im.height - w / 2]
    box = [min(max(0, box[0]), im.width - w), min(max(0, box[1]), im.height - w)]
    im = im.crop((round(box[0]), round(box[1]), round(box[0] + w), round(box[1] + w))).resize((S, S), Image.LANCZOS)
    im.putalpha(mask)
    im.save(f"{OUT}{name}.webp", quality=90)
print(len(FROM), "cut")
