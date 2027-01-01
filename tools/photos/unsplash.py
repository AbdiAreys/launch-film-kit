"""Unsplash helper: search, contact sheets, tracked downloads.

Usage:
  python unsplash.py search <slug> <orientation|any> <query...>
  python unsplash.py sheet <slug> [cols]
  python unsplash.py get <slug> <index> <outname>
The access key is read from UNSPLASH_ACCESS_KEY (on Windows also the user Environment registry key); it is never printed.
No faces: results described as people are left out of a search, a result that shows a face is a blank on the sheet, and get refuses it.
Downloads go to LF_RAW_DIR (default ./photos/raw). Unsplash allows 50 requests an hour on a demo key.
"""
import io
import json
import os
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request


from PIL import Image, ImageDraw, ImageFont

from faces import faces

RAW = os.environ.get("LF_RAW_DIR") or os.path.join(os.getcwd(), "photos", "raw")
os.makedirs(RAW, exist_ok=True)
UA = "photo-research-script/1.0"
DRAWN_BEFORE = 1840  # photography is younger: a face in an older work was drawn (the same number is in faces.mjs)


def key():
    if os.environ.get("UNSPLASH_ACCESS_KEY"):
        return os.environ["UNSPLASH_ACCESS_KEY"]
    if sys.platform == "win32":
        import winreg  # a user variable set after this shell started
        try:
            with winreg.OpenKey(winreg.HKEY_CURRENT_USER, "Environment") as k:
                return winreg.QueryValueEx(k, "UNSPLASH_ACCESS_KEY")[0]
        except OSError:
            pass
    sys.exit("UNSPLASH_ACCESS_KEY is not set. Get a free key at https://unsplash.com/developers and set it as an environment variable.")


def label_font(size):
    for name in ("arial.ttf", "DejaVuSans.ttf", "Helvetica.ttc"):
        try:
            return ImageFont.truetype(name, size)
        except OSError:
            pass
    return ImageFont.load_default()


def api(url):
    req = urllib.request.Request(url, headers={
        "Authorization": "Client-ID " + key(),
        "Accept-Version": "v1",
        "User-Agent": UA,
    })
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            rem = r.headers.get("X-Ratelimit-Remaining")
            data = json.loads(r.read().decode("utf-8"))
    except urllib.error.HTTPError as e:
        if e.code in (403, 429):
            sys.exit("Unsplash gives a free key 50 requests an hour, and this hour's are used up. Go on with old pictures, which need no key (npm run photos -- art <name> \"...\"), and come back later.")
        raise
    print(f"[Unsplash requests left this hour: {rem}]")
    return data


def fetch(url):
    """Open collections ask a busy visitor to wait (429, 503). Wait as long as they say, up to a minute, three times."""
    req = urllib.request.Request(url, headers={"User-Agent": UA, **({"AIC-User-Agent": UA} if ".artic.edu" in url else {})})  # Chicago asks for its own
    for wait in (5, 15, 40, 0):
        try:
            with urllib.request.urlopen(req, timeout=180) as r:
                return r.read()
        except urllib.error.HTTPError as e:
            if e.code not in (429, 503) or not wait:
                raise
            asked = e.headers.get("Retry-After") or ""
            time.sleep(min(60, max(wait, int(asked) if asked.isdigit() else 0)))


PEOPLE = re.compile(r"\b(faces?|portraits?|selfies?|headshots?|wom[ae]n|m[ae]n|girls?|boys?|guys?|lad(y|ies)|child(ren)?|kids?|bab(y|ies)|person|people|crowds?)\b", re.I)
# Things that are called a face and are nobody: a clock face, the face of a cliff. The same list is in faces.mjs.
THINGS = re.compile(r"\b(?:clock|watch|dial|compass|cliff|rock|mountain|glacier|coin|cube|dice)\s+faces?\b|\bfaces?\s+of\s+(?:an?\s+|the\s+)?(?:clock|watch|dial|compass|cliff|rock|mountain|glacier|coin|cube|dice)\b", re.I)


def drawn(p):
    return bool(p.get("year")) and p["year"] < DRAWN_BEFORE


def words(p):
    return f"{p.get('alt_description') or ''} {p.get('description') or ''}"


def people(p):
    """Whether the photo is described as one of people."""
    return bool(PEOPLE.search(THINGS.sub(" ", words(p))))


def search(slug, orientation, query, pages=1):
    results = []
    for page in range(1, pages + 1):
        params = {"query": query, "per_page": 30, "page": page, "content_filter": "high"}
        if orientation != "any":
            params["orientation"] = orientation
        url = "https://api.unsplash.com/search/photos?" + urllib.parse.urlencode(params)
        data = api(url)
        print("total:", data.get("total"))
        results += [p for p in data["results"] if not people(p)]
        print("left out, people in them:", sum(1 for p in data["results"] if people(p)))
    path = os.path.join(RAW, f"search_{slug}.json")
    old = []
    if os.path.exists(path):
        old = json.load(open(path, encoding="utf-8"))
    seen = {p["id"] for p in old}
    merged = old + [p for p in results if p["id"] not in seen]
    json.dump(merged, open(path, "w", encoding="utf-8"), indent=1)
    listing(slug)


def load(slug):
    return json.load(open(os.path.join(RAW, f"search_{slug}.json"), encoding="utf-8"))


def listing(slug):
    for i, p in enumerate(load(slug)):
        prem = "PREMIUM" if (p.get("premium") or p.get("plus")) else ""
        alt = (p.get("alt_description") or p.get("description") or "")[:70]
        print(f"{i:2d} {p['id']} {p['width']}x{p['height']} {p.get('year') or 'likes=' + str(p.get('likes'))} {prem} | {p['user']['name']} | {alt}")


def sheet(slug, cols=6, start=0, count=60):
    photos = load(slug)[start:start + count]
    if not photos:
        sys.exit(f"The search {slug} has no results to show from {start} on. Search again with fewer or plainer words.")
    tw, th = 320, 240
    rows = (len(photos) + cols - 1) // cols
    img = Image.new("RGB", (cols * tw, rows * th), (40, 40, 40))
    d = ImageDraw.Draw(img)
    font = label_font(26)
    for n, p in enumerate(photos):
        i = start + n
        thumb_path = os.path.join(RAW, "thumbs", f"{p['id']}.jpg")
        os.makedirs(os.path.dirname(thumb_path), exist_ok=True)
        if not os.path.exists(thumb_path):
            try:
                small = fetch(p["urls"]["small"])
                Image.open(io.BytesIO(small)).load()  # an empty or broken answer must not be kept
                open(thumb_path, "wb").write(small)
            except Exception as e:
                print("thumb fail", p["id"], e)
                continue
        x, y = (n % cols) * tw, (n // cols) * th
        if not drawn(p) and faces(thumb_path):
            d.text((x + 12, y + th // 2 - 14), f"{i}: a face, not used", fill=(150, 150, 150), font=font)
            continue
        t = Image.open(thumb_path).convert("RGB")
        t.thumbnail((tw - 6, th - 6))
        img.paste(t, (x + (tw - t.width) // 2, y + (th - t.height) // 2))
        label = str(i) + ("P" if (p.get("premium") or p.get("plus")) else "")
        d.rectangle([x, y, x + 52, y + 32], fill=(0, 0, 0))
        d.text((x + 4, y + 2), label, fill=(255, 230, 0), font=font)
    out = os.path.join(RAW, f"sheet_{slug}_{start}.jpg")
    img.save(out, quality=85)
    print(out)


def get(slug, index, outname):
    p = load(slug)[int(index)]
    if p.get("premium") or p.get("plus"):
        sys.exit("refusing premium/plus photo")
    if faces(fetch(p["urls"]["regular"])):
        sys.exit(f"Photo {index} shows a face, and the kit does not use faces from online photos. Choose another.")
    # Unsplash rule: trigger the download endpoint once per photo used.
    marker = os.path.join(RAW, f"dl_tracked_{p['id']}.txt")
    if not os.path.exists(marker):
        api(p["links"]["download_location"])
        open(marker, "w").write("tracked\n")
    raw_url = p["urls"]["raw"]
    sep = "&" if "?" in raw_url else "?"
    url = raw_url + sep + "w=3840&q=90&fm=jpg"
    data = fetch(url)
    out = os.path.join(RAW, f"{outname}_{p['id']}.jpg")
    open(out, "wb").write(data)
    im = Image.open(io.BytesIO(data))
    meta = {
        "id": p["id"], "width": im.width, "height": im.height,
        "photographer": p["user"]["name"],
        "photographer_url": p["user"]["links"]["html"],
        "photo_url": p["links"]["html"],
        "alt": p.get("alt_description"), "desc": p.get("description"),
        "file": out,
    }
    json.dump(meta, open(out + ".json", "w", encoding="utf-8"), indent=1)
    print(json.dumps(meta, indent=1))


if __name__ == "__main__":
    cmd = sys.argv[1]
    if cmd == "search":
        search(sys.argv[2], sys.argv[3], " ".join(sys.argv[4:]))
    elif cmd == "search2":
        search(sys.argv[2], sys.argv[3], " ".join(sys.argv[4:]), pages=2)
    elif cmd == "list":
        listing(sys.argv[2])
    elif cmd == "sheet":
        sheet(sys.argv[2], int(sys.argv[3]) if len(sys.argv) > 3 else 6,
              int(sys.argv[4]) if len(sys.argv) > 4 else 0)
    elif cmd == "get":
        get(sys.argv[2], sys.argv[3], sys.argv[4])
