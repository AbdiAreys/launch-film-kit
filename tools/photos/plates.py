"""Old pictures that anybody may use: engravings, charts, prints, diagrams, objects. No key.

Usage:
  python plates.py search <slug> <query...>
  python plates.py get <slug> <index> <outname>
Looks in Wikimedia Commons and the open collection of the Cleveland Museum of Art, and keeps only what they list as public domain or CC0 and is
at least 1500 px wide or high. The results have the shape unsplash.py gives them, so `unsplash.py sheet` shows them. A drawn face is allowed when
the work is older than photography (DRAWN_BEFORE in unsplash.py).
"""
import html
import json
import os
import re
import sys
import time
import urllib.parse

from faces import faces
from unsplash import RAW, drawn, fetch, listing, load

COMMONS = "https://commons.wikimedia.org/w/api.php?"
CLEVELAND = "https://openaccess-api.clevelandart.org/api/artworks/?"
FREE = re.compile(r"^(public domain|cc0|pdm)", re.I)
SMALLEST, LARGEST = 1500, 3840


def plain(text):
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", text or ""))).strip()


def year(text):
    """The latest year in a date, so that a new photograph of an old book counts as new unless its page gives only the old date."""
    found = [int(y) for y in re.findall(r"(?<!\d)(1\d{3}|20\d\d)(?!\d)", plain(text))]
    return max(found) if found else None


def ask_commons(**params):
    url = COMMONS + urllib.parse.urlencode({
        "action": "query", "format": "json", "prop": "imageinfo", "iiprop": "url|size|mime|extmetadata",
        "iiextmetadatafilter": "LicenseShortName|Artist|DateTimeOriginal|ObjectName", **params})
    for wait in (4, 12, 0):  # its search is often too busy for a moment
        data = json.loads(fetch(url).decode("utf-8"))
        if "error" not in data:
            return list(data.get("query", {}).get("pages", {}).values())
        if "busy" not in data["error"].get("code", "") or not wait:
            raise RuntimeError(data["error"].get("info", "no answer"))
        time.sleep(wait)


def from_commons(page):
    """One result, or None when it is not free, too small, or a TIFF that Commons would not turn into a JPEG at its full size."""
    info = (page.get("imageinfo") or [{}])[0]
    meta = {k: v.get("value", "") for k, v in (info.get("extmetadata") or {}).items()}
    if not FREE.match(meta.get("LicenseShortName", "")) or max(info.get("width", 0), info.get("height", 0)) < SMALLEST:
        return None
    if info.get("mime") != "image/jpeg" and info["width"] <= LARGEST:
        return None
    return {
        "id": f"c{page['pageid']:010d}", "pageid": page["pageid"], "source": "Wikimedia Commons",
        "license": plain(meta["LicenseShortName"]), "year": year(meta.get("DateTimeOriginal")),
        "width": info["width"], "height": info["height"],
        "description": plain(meta.get("ObjectName")) or page["title"].removeprefix("File:"),
        "user": {"name": plain(meta.get("Artist"))[:80] or "Unknown maker"},
        "urls": {"small": info["thumburl"], "raw": info["url"]}, "links": {"html": info["descriptionurl"]},
    }


def from_cleveland(work):
    images = work.get("images") or {}
    big, small = images.get("print"), images.get("web")
    if work.get("share_license_status") != "CC0" or not big or not small or max(int(big["width"]), int(big["height"])) < SMALLEST:
        return None
    makers = [m["description"] for m in work.get("creators") or [] if m.get("description")]
    return {
        "id": f"m{work['id']:010d}", "source": "Cleveland Museum of Art", "license": "CC0", "year": work.get("creation_date_latest"),
        "width": int(big["width"]), "height": int(big["height"]),
        "description": f"{work.get('title') or ''}, {work.get('type') or ''}",
        "user": {"name": (makers or ["Unknown maker"])[0][:80]},
        "urls": {"small": small["url"], "raw": big["url"]}, "links": {"html": work["url"]},
    }


def commons(query):
    pages = ask_commons(generator="search", gsrnamespace=6, gsrlimit=50, iiurlwidth=500, gsrsearch=f"{query} filetype:bitmap haslicense:unrestricted")
    return [from_commons(p) for p in sorted(pages, key=lambda p: p.get("index", 0))]


def cleveland(query):
    fields = "id,title,type,creators,creation_date_latest,url,images,share_license_status"
    data = json.loads(fetch(CLEVELAND + urllib.parse.urlencode({"q": query, "cc0": "", "has_image": 1, "limit": 30, "fields": fields})).decode("utf-8"))
    return [from_cleveland(w) for w in data.get("data", [])]


def search(slug, query):
    found, failed = [], 0
    for name, source in (("Wikimedia Commons", commons), ("Cleveland Museum of Art", cleveland)):
        try:
            got = [e for e in source(query) if e]
            print(f"{name}: {len(got)}")
            found += got
        except (OSError, RuntimeError, ValueError) as e:
            failed += 1
            print(f"{name} did not answer ({e}). Run this again later for its pictures.")
    if failed == 2:
        sys.exit(1)
    path = os.path.join(RAW, f"search_{slug}.json")
    old = json.load(open(path, encoding="utf-8")) if os.path.exists(path) else []
    seen = {p["id"] for p in old}
    json.dump(old + [p for p in found if p["id"] not in seen], open(path, "w", encoding="utf-8"), indent=1)
    listing(slug)


def get(slug, index, outname):
    p = load(slug)[int(index)]
    url = p["urls"]["raw"]
    if p.get("pageid") and p["width"] > LARGEST:
        url = ask_commons(pageids=p["pageid"], iiurlwidth=LARGEST)[0]["imageinfo"][0]["thumburl"]
    data = fetch(url)
    if not drawn(p) and faces(data):
        sys.exit(f"Picture {index} shows a face and is not older than photography. Choose another.")
    out = os.path.join(RAW, f"{outname}_{p['id']}.jpg")
    open(out, "wb").write(data)
    meta = {"id": p["id"], "source": p["source"], "license": p["license"], "year": p["year"], "photographer": p["user"]["name"],
            "photo_url": p["links"]["html"], "desc": p["description"], "file": out}
    json.dump(meta, open(out + ".json", "w", encoding="utf-8"), indent=1)
    print(json.dumps(meta, indent=1))


if __name__ == "__main__":
    if sys.argv[1] == "search":
        search(sys.argv[2], " ".join(sys.argv[3:]))
    elif sys.argv[1] == "get":
        get(sys.argv[2], sys.argv[3], sys.argv[4])
