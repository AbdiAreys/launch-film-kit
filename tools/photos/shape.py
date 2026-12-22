# /// script
# requires-python = ">=3.10"
# dependencies = ["pillow>=10"]
# ///
"""shape.py <in.jpg> <out.png> <cx,cy,rx,ry[,turn]>

Cuts out an ellipse: a plate, a cup from above, a clock, a coin. The background remover keeps the food and throws away the
plate, so a round thing is cut by its shape. cx and rx are shares of the width, cy and ry of the height; turn is in degrees.
Prints the cut-out's size. Look at its edge."""
import sys
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageOps

if len(sys.argv) != 4:
    sys.exit(__doc__)
src, dst = Path(sys.argv[1]), Path(sys.argv[2])
try:
    n = [float(v) for v in sys.argv[3].split(",")]
    assert len(n) in (4, 5) and n[2] > 0 and n[3] > 0
except (ValueError, AssertionError):
    sys.exit("The ellipse is cx,cy,rx,ry and, if it is tilted, a turn in degrees: 0.5,0.52,0.31,0.44")
im = ImageOps.exif_transpose(Image.open(src)).convert("RGBA")
w, h = im.size
cx, cy, rx, ry = n[0] * w, n[1] * h, n[2] * w, n[3] * h
mask = Image.new("L", (w, h), 0)
ImageDraw.Draw(mask).ellipse([cx - rx, cy - ry, cx + rx, cy + ry], fill=255)
if len(n) == 5:
    mask = mask.rotate(-n[4], center=(cx, cy), resample=Image.BICUBIC)
im.putalpha(ImageChops.multiply(im.getchannel("A"), mask.filter(ImageFilter.GaussianBlur(max(1.0, w / 2400)))))
im = im.crop(im.getchannel("A").getbbox())
dst.parent.mkdir(parents=True, exist_ok=True)
im.save(dst)
print(f"{dst.name}: {im.width}x{im.height}, an ellipse")
