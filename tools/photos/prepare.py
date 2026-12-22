# /// script
# requires-python = ">=3.10"
# dependencies = ["pillow>=10", "numpy>=1.26"]
# ///
"""uv run tools/photos/prepare.py <raw.jpg> <out.jpg> [retouch-json]

Converts to sRGB, caps the long edge at 3840 px, saves JPEG q90 with an sRGB profile.
retouch-json: list of {"box":[x0,y0,x1,y1], "op":"open"|"close", "size":9}
  open  = remove thin bright marks (white text on dark), close = remove thin dark marks.
"""
import io
import json
import sys

import numpy as np
from PIL import Image, ImageCms, ImageFilter

if len(sys.argv) < 3:
    sys.exit(__doc__.strip())
src, out = sys.argv[1], sys.argv[2]
ops = json.loads(sys.argv[3]) if len(sys.argv) > 3 else []

im = Image.open(src)
icc = im.info.get("icc_profile")
srgb = ImageCms.createProfile("sRGB")
if icc:
    try:
        prof = ImageCms.ImageCmsProfile(io.BytesIO(icc))
        desc = ImageCms.getProfileDescription(prof).strip()
        if "srgb" not in desc.lower():
            im = ImageCms.profileToProfile(im, prof, srgb, outputMode="RGB")
            print("converted from", desc)
    except Exception as e:
        print("icc read failed", e)
im = im.convert("RGB")

for op in ops:
    x0, y0, x1, y1 = op["box"]
    pad = op.get("pad", 24)
    X0, Y0, X1, Y1 = max(0, x0 - pad), max(0, y0 - pad), min(im.width, x1 + pad), min(im.height, y1 + pad)
    region = im.crop((X0, Y0, X1, Y1))
    s = op.get("size", 9)
    if op["op"] == "open":
        fixed = region.filter(ImageFilter.MinFilter(s)).filter(ImageFilter.MaxFilter(s))
    elif op["op"] == "blur":
        fixed = region.filter(ImageFilter.GaussianBlur(op.get("radius", 7)))
    elif op["op"] == "inpaint":
        # smooth fill from the surrounding ring (normalized Gaussian), keeps gradients
        from scipy.ndimage import gaussian_filter
        arr = np.asarray(region).astype(np.float32)
        known = np.ones((region.height, region.width), np.float32)
        known[y0 - Y0:y1 - Y0, x0 - X0:x1 - X0] = 0
        sig = op.get("sigma", max(x1 - x0, y1 - y0) / 3)
        w = gaussian_filter(known, sig)
        est = np.stack([gaussian_filter(arr[..., c] * known, sig) for c in range(3)], -1) / np.maximum(w[..., None], 1e-6)
        res = arr * known[..., None] + est * (1 - known[..., None])
        fixed = Image.fromarray(np.clip(res, 0, 255).astype(np.uint8))
    elif op["op"] == "copy":
        # take the same-sized patch shifted by (dx, dy): for repeating patterns like stripes
        dx, dy = op.get("dx", 0), op.get("dy", 0)
        fixed = im.crop((X0 + dx, Y0 + dy, X1 + dx, Y1 + dy))
    elif op["op"] == "fill":
        if op.get("sample"):
            full = np.asarray(im)
            px = np.concatenate([full[b[1]:b[3], b[0]:b[2]].reshape(-1, 3) for b in op["sample"]])
            med = px.mean(axis=0)
        else:
            arr0 = np.asarray(region).reshape(-1, 3)
            ring = np.ones((region.height, region.width), bool)
            ring[y0 - Y0:y1 - Y0, x0 - X0:x1 - X0] = False
            med = np.percentile(arr0[ring.reshape(-1)], op.get("pct", 50), axis=0)
        fixed = Image.new("RGB", region.size, tuple(int(v) for v in med))
    else:
        fixed = region.filter(ImageFilter.MaxFilter(s)).filter(ImageFilter.MinFilter(s))
    fixed = fixed.filter(ImageFilter.GaussianBlur(1.2))
    mask = Image.new("L", region.size, 0)
    m = np.zeros((region.height, region.width), np.uint8)
    m[y0 - Y0:y1 - Y0, x0 - X0:x1 - X0] = 255
    mask = Image.fromarray(m).filter(ImageFilter.GaussianBlur(op.get("feather", 6)))
    region.paste(fixed, (0, 0), mask)
    # add back a little grain so the patch matches the photo
    arr = np.asarray(region).astype(np.int16)
    noise = np.random.default_rng(1).normal(0, op.get("noise", 2.0), arr.shape).astype(np.int16)
    mk = (np.asarray(mask)[..., None] / 255.0)
    arr = np.clip(arr + noise * mk, 0, 255).astype(np.uint8)
    im.paste(Image.fromarray(arr), (X0, Y0))

if max(im.size) > 3840:
    im.thumbnail((3840, 3840), Image.LANCZOS)
im.save(out, "JPEG", quality=90, optimize=True, progressive=True,
        icc_profile=ImageCms.ImageCmsProfile(srgb).tobytes(), subsampling=0)
print(out, im.size)
