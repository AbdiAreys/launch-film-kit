# /// script
# requires-python = ">=3.10"
# dependencies = ["pillow>=10"]
# ///
"""The pictures of a film, laid so that one shape stands in one place. Called by `npm run photos -- look | place | inks`.

  place.py look <in> <out>                    the picture with a grid of tenths over it, to read a centre and a radius from
  place.py size <in>                          its width and height
  place.py place <in> <out> l,t,r,b           that part of it, as a 1920x1080 frame
  place.py crop <in> <out> l,t,r,b            that part of it, given in shares, at its full size
  place.py grounds <out> <cut-out...>         every cut-out on cream, on black and on red, to look at its edges
  place.py inks <out> <picture...>            the pictures beside each other with the colours that are in them, printed as hex too
"""
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont, ImageOps

Image.MAX_IMAGE_PIXELS = None
cmd, args = sys.argv[1], sys.argv[2:]


def read(file):
    im = ImageOps.exif_transpose(Image.open(file))
    if im.mode in ("RGBA", "LA", "P"):
        im = im.convert("RGBA")
        ground = Image.new("RGBA", im.size, (0, 0, 0, 255))
        ground.alpha_composite(im)
        im = ground
    return im.convert("RGB")


def words(size):
    return ImageFont.load_default(size)


def colours(im, n):
    """The n colours an image comes down to, the largest first: [(share, (r, g, b))]."""
    small = im.quantize(n, method=Image.Quantize.MAXCOVERAGE, kmeans=4)
    flat = small.getpalette()
    return [(k / (im.width * im.height), tuple(flat[i * 3:i * 3 + 3])) for k, i in sorted(small.getcolors(), reverse=True)]


def name(rgb):
    return "#%02X%02X%02X" % rgb


if cmd == "size":
    print(*read(args[0]).size)
elif cmd == "look":
    im = read(args[0])
    im.thumbnail((1600, 1600), Image.LANCZOS)
    d = ImageDraw.Draw(im)
    for i in range(1, 20):
        x, y = im.width * i / 20, im.height * i / 20
        ink = (255, 40, 40) if i % 2 == 0 else (255, 190, 60)
        d.line([(x, 0), (x, im.height)], fill=ink)
        d.line([(0, y), (im.width, y)], fill=ink)
        for at in ((x + 3, 3), (3, y + 2)):
            d.text(at, f"{i / 20:.2f}", fill=(255, 255, 255), font=words(16), stroke_width=2, stroke_fill=(0, 0, 0))
    im.save(args[1], quality=88)
elif cmd == "place":
    box = tuple(float(v) for v in args[2].split(","))
    read(args[0]).resize((1920, 1080), Image.LANCZOS, box=box).save(args[1], quality=84, optimize=True, progressive=True)
elif cmd == "crop":
    im = read(args[0])
    l, t, r, b = (float(v) for v in args[2].split(","))
    im = im.crop((round(l * im.width), round(t * im.height), round(r * im.width), round(b * im.height)))
    im.save(args[1], quality=94)
    print(*im.size)
elif cmd == "grounds":
    out, files = args[0], args[1:]
    h = max(260, min(520, 2000 // len(files)))
    rows = []
    for file in files:
        im = Image.open(file).convert("RGBA")
        im = im.resize((max(1, round(im.width * h / im.height)), h), Image.LANCZOS)
        im.thumbnail((640, h), Image.LANCZOS)
        row = Image.new("RGB", (im.width * 3, im.height))
        for i, ground in enumerate(((235, 220, 190), (0, 0, 0), (200, 70, 50))):
            cell = Image.new("RGBA", im.size, (*ground, 255))
            cell.alpha_composite(im)
            row.paste(cell.convert("RGB"), (i * im.width, 0))
        ImageDraw.Draw(row).text((8, 6), Path(file).stem.removesuffix("-cut"), fill=(0, 0, 0), font=words(18))
        rows.append(row)
    sheet = Image.new("RGB", (max(r.width for r in rows), sum(r.height for r in rows)), (60, 60, 60))
    y = 0
    for r in rows:
        sheet.paste(r, (0, y))
        y += r.height
    sheet.save(out, quality=90)
elif cmd == "inks":
    out, files = args[0], args[1:]
    cols = min(3, len(files))
    w, h, bar = 620, 349, 84
    sheet = Image.new("RGB", (cols * w, -(-len(files) // cols) * (h + bar)), (0, 0, 0))
    d = ImageDraw.Draw(sheet)
    for i, file in enumerate(files):
        im = read(file)
        x, y = i % cols * w, i // cols * (h + bar)
        sheet.paste(ImageOps.fit(im, (w, h), Image.LANCZOS), (x, y))
        found = colours(ImageOps.fit(im, (240, 135), Image.BOX), 5)
        # an ink that covers little is the one the eye goes to, and an average never shows it: look among the most coloured dots alone
        raw = ImageOps.fit(im, (480, 270), Image.LANCZOS).tobytes()
        dots = sorted(zip(raw[0::3], raw[1::3], raw[2::3]), key=lambda c: min(c) - max(c))[: 480 * 270 // 100]
        few = Image.new("RGB", (len(dots), 1))
        few.putdata(dots)
        bright = [rgb for _, rgb in colours(few, 3) if max(rgb) - min(rgb) >= 50]
        print(f"{Path(file).stem}: " + "  ".join(f"{name(c)} {share:.0%}" for share, c in found) + ("   and small but strong: " + "  ".join(map(name, bright)) if bright else ""))
        row = [c for _, c in found] + bright
        step = w / len(row)
        for j, c in enumerate(row):
            d.rectangle([x + j * step, y + h, x + (j + 1) * step, y + h + bar], fill=c)
            d.text((x + j * step + 5, y + h + bar - 22), name(c), fill=(255, 255, 255) if sum(c) < 380 else (0, 0, 0), font=words(14))
    sheet.save(out, quality=90)
else:
    sys.exit(__doc__.strip())
