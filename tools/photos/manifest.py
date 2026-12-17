"""manifest.py <roles.json>: write <LF_PHOTOS_DIR>/manifest.json from roles + raw metadata (unsplash.py side files)."""
import json
import os
import sys

from PIL import Image

P = os.environ.get("LF_PHOTOS_DIR") or os.path.join(os.getcwd(), "public", "film", "photos")  # prepared photos in the app
RAW = os.environ.get("LF_RAW_DIR") or os.path.join(os.getcwd(), "photos", "raw")  # unsplash.py downloads

roles = json.load(open(sys.argv[1], encoding="utf-8"))
out = []
for r in roles:
    meta = {}
    if r.get("raw"):
        meta = json.load(open(os.path.join(RAW, r["raw"]) + ".jpg.json", encoding="utf-8"))
    for f in [r["file"]] + ([r["cutout"]] if r.get("cutout") else []):
        if not os.path.exists(os.path.join(P, f)):
            sys.exit("missing " + f)
    im = Image.open(os.path.join(P, r["file"]))
    e = {
        "role": r["role"],
        "file": r["file"],
        "width": im.width,
        "height": im.height,
        "source": r.get("source", "unsplash"),
        "unsplash_id": meta.get("id"),
        "photographer": meta.get("photographer", r.get("photographer")),
        "photographer_url": meta.get("photographer_url", r.get("photographer_url")),
        "photo_url": meta.get("photo_url", r.get("photo_url")),
        "notes": r.get("notes", ""),
    }
    if r.get("cutout"):
        c = Image.open(os.path.join(P, r["cutout"]))
        e["cutout"] = r["cutout"]
        e["cutout_width"], e["cutout_height"] = c.width, c.height
    if r.get("billboard_corners"):
        e["billboard_corners"] = r["billboard_corners"]
    out.append(e)
json.dump(out, open(os.path.join(P, "manifest.json"), "w", encoding="utf-8"), indent=2, ensure_ascii=False)
print("wrote", len(out), "entries")
