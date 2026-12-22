"""Downloads scanned surfaces, models and skies from Poly Haven (public domain, CC0) for a Blender shot.

    python tools/blender/polyhaven.py <folder> <id>[:res] ...        res is 1k, 2k (default) or 4k

A surface goes to <folder>/<id>/Diffuse.jpg, nor_gl.jpg, Rough.jpg and Displacement.jpg, a model to <folder>/<id>/<id>.blend
with its textures, a sky to <folder>/<id>_<res>.hdr. What is already there is kept. Find ids at https://polyhaven.com.
"""
import json
import os
import sys
import urllib.request
from concurrent.futures import ThreadPoolExecutor

AGENT = {"User-Agent": "launch-film-kit"}
MAPS = ("Diffuse", "nor_gl", "Rough", "Displacement")


def read(url):
    return urllib.request.urlopen(urllib.request.Request(url, headers=AGENT), timeout=120).read()


def files(folder, asset, res):
    """[(url, path)] for one asset."""
    kind = json.loads(read(f"https://api.polyhaven.com/info/{asset}"))["type"]  # 0 sky, 1 surface, 2 model
    f = json.loads(read(f"https://api.polyhaven.com/files/{asset}"))
    if kind == 0:
        return [(f["hdri"][res]["hdr"]["url"], os.path.join(folder, f"{asset}_{res}.hdr"))]
    if kind == 2:
        b = f["blend"][res]["blend"]
        return [(b["url"], os.path.join(folder, asset, asset + ".blend"))] + [(v["url"], inside(folder, asset, n)) for n, v in b.get("include", {}).items()]
    out = []
    for m in MAPS:
        if m in f:
            ext = "jpg" if "jpg" in f[m][res] else "png"
            out.append((f[m][res][ext]["url"], os.path.join(folder, asset, f"{m}.{ext}")))
    return out


def inside(folder, asset, name):
    """The path of a file an answer names, which has to stay inside the asset's own folder."""
    root = os.path.realpath(os.path.join(folder, asset))
    path = os.path.realpath(os.path.join(root, name))
    if os.path.commonpath([root, path]) != root:
        raise SystemExit(f"{asset}: refused the file name {name!r}")
    return path


def save(job):
    url, path = job
    if not os.path.exists(path):
        os.makedirs(os.path.dirname(path), exist_ok=True)
        data = read(url)
        with open(path + ".part", "wb") as out:
            out.write(data)
        os.replace(path + ".part", path)
    return os.path.getsize(path)


if __name__ == "__main__":
    if len(sys.argv) < 3 or "--help" in sys.argv:
        raise SystemExit(__doc__)
    jobs = [j for a in sys.argv[2:] for j in files(sys.argv[1], a.partition(":")[0], a.partition(":")[2] or "2k")]
    with ThreadPoolExecutor(8) as pool:
        sizes = list(pool.map(save, jobs))
    print(f"{len(jobs)} files, {sum(sizes) / 1e6:.0f} MB in {sys.argv[1]}")
