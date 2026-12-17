"""cutout.py <model> <in.jpg> <out.png> [<in2.jpg> <out2.png> ...]
Background removal with rembg, then edge colour decontamination so the
cut-out has no halo of the old background on dark or light grounds."""
import sys
import time

import numpy as np
from PIL import Image, ImageFilter
from rembg import new_session, remove

model = sys.argv[1]
pairs = list(zip(sys.argv[2::2], sys.argv[3::2]))
session = new_session(model)


def fill_colors(rgb, solid, iters=40):
    """Spread colours of solid pixels outward (normalized convolution)."""
    acc = rgb * solid[..., None]
    w = solid.copy()
    out = rgb.copy()
    known = solid > 0.5
    for _ in range(iters):
        # box blur via cumulative sums (fast, no scipy)
        acc = box(acc, 3)
        w = box(w[..., None], 3)[..., 0]
        est = acc / np.maximum(w[..., None], 1e-6)
        newly = (~known) & (w > 1e-4)
        out[newly] = est[newly]
        known = known | newly
        acc = out * known[..., None]
        w = known.astype(np.float32)
        if known.all():
            break
    return out


def box(a, r):
    """Mean filter of radius r over the first two axes."""
    a = np.pad(a, ((r + 1, r), (r + 1, r), (0, 0)), mode="edge")
    c = a.cumsum(0).cumsum(1)
    k = 2 * r + 1
    s = c[k:, k:] - c[:-k, k:] - c[k:, :-k] + c[:-k, :-k]
    return s / (k * k)


for src, dst in pairs:
    t = time.time()
    im = Image.open(src).convert("RGB")
    cut = remove(im, session=session, post_process_mask=False)
    alpha = np.asarray(cut.getchannel("A")).astype(np.float32) / 255.0
    rgb = np.asarray(im).astype(np.float32)
    solid = (alpha > 0.97).astype(np.float32)
    # Work at reduced size for the colour spread, then upsample the fill.
    small = 4
    h, w = alpha.shape
    rs = np.asarray(im.resize((w // small, h // small), Image.BILINEAR)).astype(np.float32)
    ss = np.asarray(Image.fromarray((solid * 255).astype(np.uint8)).resize((w // small, h // small), Image.BILINEAR)).astype(np.float32) / 255.0
    ss = (ss > 0.99).astype(np.float32)
    filled_small = fill_colors(rs, ss, iters=12)
    filled = np.asarray(Image.fromarray(np.clip(filled_small, 0, 255).astype(np.uint8)).resize((w, h), Image.BILINEAR)).astype(np.float32)
    # Blend: keep original colour where opaque, use spread foreground colour on the soft edge.
    edge = np.clip((0.97 - alpha) / 0.97, 0, 1)[..., None]
    fixed = rgb * (1 - edge) + filled * edge
    out = np.dstack([np.clip(fixed, 0, 255), alpha * 255]).astype(np.uint8)
    Image.fromarray(out, "RGBA").save(dst, optimize=True)
    print(dst, im.size, f"{time.time() - t:.1f}s", "alpha>0:", round(float((alpha > 0.02).mean()), 3))
