# /// script
# requires-python = ">=3.10"
# dependencies = ["pillow>=10", "numpy>=1.26"]
# ///
"""finish.py <in.png|jpg> <out.webp|jpg> [--keep-colour] [--with <other.png> ...]

Makes a photo ready for the film. The default is black and white: grey from the cut-out
(or the whole photo), contrast stretched between the 1.5th and 98.5th percentile of the opaque pixels, a soft S-curve
mixed in, blacks and whites pulled slightly in so nothing is pure 0 or 255, the alpha edge tightened, cropped to what is
visible, at most 1800 px tall, saved as WebP with alpha.

--keep-colour leaves the colours alone: a plain place photo, 3200 px wide, saved as JPEG; or, when the output is a .webp, a
cut-out in colour with its alpha, cropped to what is visible, at most 1800 px tall.

--with names the same picture in its other states. All of them are cropped to one box, the one that holds everything visible in
any of them, so that they still lie exactly on each other.

THE RULE: this changes tone and background only. If a photo needs more than this, choose another photo.
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageOps


def visible(src: Path, others: list[Path]) -> tuple[int, int, int, int]:
    size, boxes = Image.open(src).size, []
    for p in [src, *others]:
        im = Image.open(p).convert("RGBA")
        if im.size != size:
            sys.exit(f"{p.name} is {im.width}x{im.height} and {src.name} is {size[0]}x{size[1]}: two states of one picture have the same size.")
        box = im.getchannel("A").point(lambda v: 255 if v > 24 else 0).getbbox()
        if not box:
            sys.exit(f"{p.name} is empty: nothing in it is solid.")
        boxes.append(box)
    return (min(b[0] for b in boxes), min(b[1] for b in boxes), max(b[2] for b in boxes), max(b[3] for b in boxes))


def mono(src: Path, dst: Path, others: list[Path]) -> None:
    im = Image.open(src).convert("RGBA")
    a = im.getchannel("A")
    g = np.asarray(im.convert("L"), dtype=np.float32) / 255
    solid = np.asarray(a) > 200
    if not solid.any():
        sys.exit(f"{src.name} has no opaque pixels: cut the thing out first (photos cut).")
    lo, hi = np.percentile(g[solid], [1.5, 98.5])
    g = np.clip((g - lo) / max(hi - lo, 1e-3), 0, 1)
    g = g * g * (3 - 2 * g) * 0.45 + g * 0.55
    g = 0.045 + g * 0.91
    al = np.clip((np.asarray(a, dtype=np.float32) / 255 - 0.12) / 0.8, 0, 1)
    out = Image.merge("LA", [Image.fromarray((g * 255).astype("uint8")), Image.fromarray((al * 255).astype("uint8"))]).convert("RGBA").crop(visible(src, others))
    if out.height > 1800:
        out = out.resize((round(out.width * 1800 / out.height), 1800), Image.LANCZOS)
    out.save(dst, quality=88, method=6, alpha_quality=92)
    print(f"{dst.name}: {out.width}x{out.height} black and white, with alpha")


def colour(src: Path, dst: Path, others: list[Path]) -> None:
    if dst.suffix.lower() == ".webp":
        im = Image.open(src).convert("RGBA").crop(visible(src, others))
        if im.height > 1800:
            im = im.resize((round(im.width * 1800 / im.height), 1800), Image.LANCZOS)
        im.save(dst, quality=88, method=6, alpha_quality=92)
        print(f"{dst.name}: {im.width}x{im.height} colour, with alpha")
        return
    im = ImageOps.exif_transpose(Image.open(src)).convert("RGB")
    w = min(3200, im.width)
    im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    im.save(dst, quality=86, optimize=True)
    print(f"{dst.name}: {im.width}x{im.height} colour")


if __name__ == "__main__":
    argv = sys.argv[1:]
    at = argv.index("--with") if "--with" in argv else len(argv)
    others = [Path(a) for a in argv[at + 1:]]
    args = [a for a in argv[:at] if not a.startswith("--")]
    if len(args) != 2:
        sys.exit(__doc__)
    src, dst = Path(args[0]), Path(args[1])
    dst.parent.mkdir(parents=True, exist_ok=True)
    (colour if "--keep-colour" in argv else mono)(src, dst, others)
