"""Old pictures that anybody may use: engravings, charts, prints, diagrams, objects. No key.

Usage:
  python plates.py search <slug> <query...>
  python plates.py kinds <words...>              collections of one kind on Wikimedia Commons (its categories), with the number of files in each
  python plates.py kind <slug> <category>        what is in one of them
  python plates.py get <slug> <index> <outname>
Looks in Wikimedia Commons, the Metropolitan Museum of Art, the Art Institute of Chicago, the Cleveland Museum of Art and the Wellcome Collection
(instruments, anatomy, diagrams), and keeps only what they list as public domain or CC0 and is at least 1500 px wide or high. The new results are sorted so that the strong pictures, with
colour, darkness and a large shape, stand before pages of small grey lines. What is younger than 1930 stands at the back. The results have the shape unsplash.py gives them, so `unsplash.py sheet` shows them. A drawn face is allowed when
the work is older than photography (DRAWN_BEFORE in unsplash.py).
"""
import html
import io
import json
import os
import re
import sys
import time
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor

import numpy as np
from PIL import Image

from faces import faces
from unsplash import RAW, UA, drawn, fetch, listing, load

COMMONS = "https://commons.wikimedia.org/w/api.php?"
CLEVELAND = "https://openaccess-api.clevelandart.org/api/artworks/?"
MET = "https://collectionapi.metmuseum.org/public/collection/v1"
CHICAGO = "https://api.artic.edu/api/v1/artworks/search?"
MATCHES = 8  # Chicago fills its answer up with its famous works, whatever was asked for: those score about 5, and what has the words in it 13 and more
# The inside of a body, illness, death and crimes. Medical books are full of strong plates of it, and nobody wants one in a film about software (docs/pictures/taste.md).
UNWANTED = re.compile(r"""\b(anatom|dissect|autops|cadaver|corpse|surgical|surgery|surgeon|amputat|tumou?r|ulcer|lesion|disease|diagnos|patholog|leprosy|syphili|smallpox|gangren|deformit
                      |wounds?\b|muscles?\b|intestin|viscera|larynx|pharynx|tonsil|cochlea|inner\ ear|internal\ ear|skull|skeleton|foetus|fetus|beheading|execution|crucifi|martyr
                      |nazi|hitler|swastika|slaver|slaves?\b|lynch)""", re.I | re.X)
WELLCOME = "https://api.wellcomecollection.org/catalogue/v2/images?"
FREE = re.compile(r"^(public domain|cc0|pdm)", re.I)
SMALLEST, LARGEST = 1500, 3840
OLD = 1930  # Commons also has yesterday's press photographs. They go to the back and not out, because an old book scanned last year gives that year too


def plain(text):
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", text or ""))).strip()


def year(text):
    """The latest year in a date, so that a new photograph of an old book counts as new unless its page gives only the old date."""
    found = [int(y) for y in re.findall(r"(?<!\d)(1\d{3}|20\d\d)(?!\d)", plain(text))]
    return max(found) if found else None


def ask_commons(**params):
    if "list" not in params and "prop" not in params:
        params = {"prop": "imageinfo", "iiprop": "url|size|mime|extmetadata", "iiextmetadatafilter": "LicenseShortName|Artist|DateTimeOriginal|ObjectName", **params}
    url = COMMONS + urllib.parse.urlencode({"action": "query", "format": "json", **params})
    for wait in (4, 12, 0):  # its search is often too busy for a moment
        data = json.loads(fetch(url).decode("utf-8"))
        if "error" not in data:
            found = data.get("query", {})
            return found.get(params["list"], []) if "list" in params else list(found.get("pages", {}).values())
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


def asked(url):
    return json.loads(fetch(url).decode("utf-8"))


def together(work, items):
    """The same question for many things at once. One that fails is left out."""
    def one(item):
        try:
            return work(item)
        except (OSError, ValueError, KeyError):
            return None
    with ThreadPoolExecutor(8) as pool:
        return list(pool.map(one, items))


def size_of(url):
    """Width and height from the first part of a JPEG, without fetching the rest."""
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Range": "bytes=0-131071"})
    with urllib.request.urlopen(req, timeout=60) as r:
        return Image.open(io.BytesIO(r.read(131072))).size


def from_met(number):
    work = asked(f"{MET}/objects/{number}")
    if not work.get("isPublicDomain") or not work.get("primaryImage"):
        return None
    big = urllib.parse.quote(work["primaryImage"], safe=":/%")
    w, h = size_of(big)
    if max(w, h) < SMALLEST:
        return None
    return {
        "id": f"t{number:010d}", "source": "The Metropolitan Museum of Art", "license": "CC0", "year": work.get("objectEndDate") or None, "width": w, "height": h,
        "description": f"{work.get('title') or ''}, {work.get('classification') or work.get('objectName') or ''}",
        "user": {"name": (work.get("artistDisplayName") or "Unknown maker")[:80]},
        "urls": {"small": urllib.parse.quote(work["primaryImageSmall"], safe=":/%"), "raw": big}, "links": {"html": work["objectURL"]},
    }


def met(query):
    found = asked(f"{MET}.1/search?" + urllib.parse.urlencode({"hasImages": "true", "isPublicDomain": "true", "q": query, "limit": 30}))
    return together(from_met, (found.get("objectIDs") or [])[:30])


def from_chicago(work):
    size = work.get("thumbnail") or {}
    w, h = size.get("width") or 0, size.get("height") or 0
    if not work.get("is_public_domain") or not work.get("image_id") or max(w, h) < SMALLEST:
        return None
    base = f"https://www.artic.edu/iiif/2/{work['image_id']}/full"
    return {
        "id": f"a{work['id']:010d}", "source": "Art Institute of Chicago", "license": "CC0", "year": work.get("date_end"), "width": w, "height": h,
        "description": f"{work.get('title') or ''}, {work.get('artwork_type_title') or ''}", "user": {"name": (work.get("artist_title") or "Unknown maker")[:80]},
        "urls": {"small": f"{base}/400,/0/default.jpg", "raw": f"{base}/{min(w, 3000)},/0/default.jpg"}, "links": {"html": f"https://www.artic.edu/artworks/{work['id']}"},
    }


def chicago(query):
    fields = "id,title,artist_title,date_end,image_id,artwork_type_title,thumbnail,is_public_domain,_score"
    ask = {"q": query, "query[term][is_public_domain]": "true", "limit": 30, "fields": fields}
    return [from_chicago(w) for w in asked(CHICAGO + urllib.parse.urlencode(ask))["data"] if w.get("_score", MATCHES) >= MATCHES]


def from_wellcome(item):
    place, work = item["thumbnail"], item["source"]
    base = place["url"].removesuffix("/info.json")
    info = asked(place["url"])
    w, h = info["width"], info["height"]
    if place["license"]["id"] not in ("pdm", "cc-0") or max(w, h) < SMALLEST:
        return None
    return {
        "id": f"w{item['id']}", "source": "Wellcome Collection", "license": place["license"]["label"], "year": year(work["title"]), "width": w, "height": h,
        "description": plain(work["title"]), "user": {"name": "Unknown maker"},
        "urls": {"small": f"{base}/full/500,/0/default.jpg", "raw": f"{base}/full/{min(w, LARGEST)},/0/default.jpg"},
        "links": {"html": f"https://wellcomecollection.org/works/{work['id']}"},
    }


def wellcome(query):
    return together(from_wellcome, asked(WELLCOME + urllib.parse.urlencode({"query": query, "locations.license": "pdm,cc-0", "pageSize": 30}))["results"])


def strength(photo):
    """How far a picture carries from across the room: its colour, its darks beside its lights, and how large its shapes are. Bare paper counts against it."""
    path = os.path.join(RAW, "thumbs", f"{photo['id']}.jpg")
    if not os.path.exists(path):
        os.makedirs(os.path.dirname(path), exist_ok=True)
        data = fetch(photo["urls"]["small"])
        Image.open(io.BytesIO(data)).load()  # an empty or broken answer must not be kept
        open(path, "wb").write(data)
    a = np.asarray(Image.open(path).convert("RGB").resize((96, 96)), dtype=float)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    rg, yb = r - g, (r + g) / 2 - b
    colour = np.hypot(rg.std(), yb.std()) + 0.3 * np.hypot(rg.mean(), yb.mean())
    light = a.mean(axis=2)
    large = light.reshape(12, 8, 12, 8).mean(axis=(1, 3)).std()  # what is left of the contrast when the fine lines have run together
    paper = ((light > 185) & (a.max(axis=2) - a.min(axis=2) < 55)).mean()
    return float(colour / 45 + large / 45 - paper)


def kinds(words):
    """People have sorted Commons by hand. A category is a drawer of one kind, which is what a film needs, and its word search is poor."""
    pages = ask_commons(generator="search", gsrnamespace=14, gsrlimit=25, gsrsearch=words, prop="categoryinfo")
    rows = [(p["title"].removeprefix("Category:"), p.get("categoryinfo", {})) for p in sorted(pages, key=lambda p: p.get("index", 0))]
    for name, info in rows:
        if info.get("files") or info.get("subcats"):
            print(f"{info.get('files', 0):5d} files {info.get('subcats', 0):3d} kinds inside | {name}")
    if not rows:
        print("No category has these words. Try the plain name of the thing, in English: \"manicules\", \"shadow play\", \"volvelles\".")


def kind(slug, name):
    name = name.removeprefix("Category:")
    inside = [c["title"].removeprefix("Category:") for c in ask_commons(list="categorymembers", cmtitle=f"Category:{name}", cmtype="subcat", cmlimit=50)]
    pages = ask_commons(generator="categorymembers", gcmtitle=f"Category:{name}", gcmtype="file", gcmlimit=50, iiurlwidth=500)
    got = [e for e in map(from_commons, pages) if e]
    print(f"{name}: {len(got)} of its first {len(pages)} files are free and large enough")
    if inside:
        print("Kinds inside it: " + " | ".join(inside))
    keep(slug, [{**e, "place": 0} for e in got])


def search(slug, query):
    found, failed = [], 0
    sources = (("Wikimedia Commons", commons), ("The Metropolitan Museum of Art", met), ("Art Institute of Chicago", chicago),
               ("Cleveland Museum of Art", cleveland), ("Wellcome Collection", wellcome))
    for name, source in sources:
        try:
            got = [e for e in source(query) if e]
            print(f"{name}: {len(got)}")
            for place, photo in enumerate(got):
                photo["place"] = place
            found += got
        except (OSError, RuntimeError, ValueError) as e:
            failed += 1
            print(f"{name} did not answer ({e}). Run this again later for its pictures.")
    if failed and not found:
        sys.exit(f"This is not a no: {failed} of {len(sources)} collections did not answer, and the others had nothing. Run it again in a minute, or open a drawer: photos kinds {query}")
    keep(slug, found)


def keep(slug, found):
    """Adds to a search, the strong ones first, and leaves out what nobody wants to look at."""
    wanted = [p for p in found if not UNWANTED.search(p["description"])]
    if len(wanted) < len(found):
        print(f"{len(found) - len(wanted)} left out: the inside of a body, illness, death or a crime. If those were the answer, the question was too literal: ask for the thing people used, not the organ.")
    found = wanted
    for photo, strong in zip(found, together(strength, found)):
        photo["strength"] = round(strong - 0.05 * photo.pop("place") - 1.5 * ((photo["year"] or 0) > OLD), 2) if strong is not None else -9  # what fits the words best still counts
    found.sort(key=lambda p: -p["strength"])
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


def main():
    if sys.argv[1] == "search":
        search(sys.argv[2], " ".join(sys.argv[3:]))
    elif sys.argv[1] == "kinds":
        kinds(" ".join(sys.argv[2:]))
    elif sys.argv[1] == "kind":
        kind(sys.argv[2], " ".join(sys.argv[3:]))
    elif sys.argv[1] == "get":
        get(sys.argv[2], sys.argv[3], sys.argv[4])


if __name__ == "__main__":
    try:
        main()
    except OSError as e:
        sys.exit(f"The collection did not answer ({e}). It is often busy for a minute or two. Do something else and ask again.")
