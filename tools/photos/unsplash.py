"""Unsplash helper: search, contact sheets, tracked downloads.

Usage:
  python unsplash.py search <slug> <orientation|any> <query...>
  python unsplash.py sheet <slug> [cols]
  python unsplash.py get <slug> <index> <outname>
The access key is read from UNSPLASH_ACCESS_KEY (on Windows also the user Environment registry key); it is never printed.
People: a result that shows a face is marked on the sheet, and get writes "people" beside the photo so that check can ask about it.
Results that open.mjs found elsewhere ("open": true) are read the same way; their licence goes with them.
Downloads go to LF_RAW_DIR (default ./photos/raw). Unsplash allows 50 requests an hour on a demo key.
"""
import io
import json
import os
import sys
import urllib.error
import urllib.parse
import urllib.request


from PIL import Image, ImageDraw, ImageFont

from faces import faces

RAW = os.environ.get("LF_RAW_DIR") or os.path.join(os.getcwd(), "photos", "raw")
os.makedirs(RAW, exist_ok=True)
UA = "photo-research-script/1.0"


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
    with urllib.request.urlopen(req, timeout=60) as r:
        rem = r.headers.get("X-Ratelimit-Remaining")
        data = json.loads(r.read().decode("utf-8"))
    print(f"[ratelimit remaining: {rem}]")
    return data


def fetch(url):
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=180) as r:
        return r.read()


def search(slug, orientation, query, pages=1):
    results = []
    for page in range(1, pages + 1):
        params = {"query": query, "per_page": 30, "page": page, "content_filter": "high"}
        if orientation != "any":
            params["orientation"] = orientation
        url = "https://api.unsplash.com/search/photos?" + urllib.parse.urlencode(params)
        data = api(url)
        print("total:", data.get("total"))
        results += data["results"]
    path = os.path.join(RAW, f"search_{slug}.json")
    old = []
    if os.path.exists(path):
        old = json.load(open(path, encoding="utf-8"))
    seen = {p["id"] for p in old}
    merged = old + [p for p in results if p["id"] not in seen]
    json.dump(merged, open(path, "w", encoding="utf-8"), indent=1)
    listing(slug)


def load(slug):
    path = os.path.join(RAW, f"search_{slug}.json")
    if not os.path.exists(path):
        sys.exit(f"Nothing has been found for {slug} yet. Search first: npm run photos -- commons {slug} <two or three plain words>.")
    return json.load(open(path, encoding="utf-8"))


def listing(slug):
    for i, p in enumerate(load(slug)):
        prem = "PREMIUM" if (p.get("premium") or p.get("plus")) else ""
        alt = (p.get("alt_description") or p.get("description") or "")[:70]
        print(f"{i:2d} {p['id']} {p['width']}x{p['height']} likes={p.get('likes')} {prem} | {p['user']['name']} | {alt}")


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
                small = fetch(p["urls"]["small"])       # first, so that a failure leaves no empty file
                open(thumb_path, "wb").write(small)
            except Exception as e:
                print("thumb fail", p["id"], e)
                continue
        x, y = (n % cols) * tw, (n // cols) * th
        t = Image.open(thumb_path).convert("RGB")
        t.thumbnail((tw - 6, th - 6))
        img.paste(t, (x + (tw - t.width) // 2, y + (th - t.height) // 2))
        label = str(i) + ("P" if (p.get("premium") or p.get("plus")) else "") + (" face" if not p.get("art") and faces(thumb_path) else "")
        d.rectangle([x, y, x + 8 + int(d.textlength(label, font=font)), y + 32], fill=(0, 0, 0))
        d.text((x + 4, y + 2), label, fill=(255, 230, 0), font=font)
    out = os.path.join(RAW, f"sheet_{slug}_{start}.jpg")
    img.save(out, quality=85)
    print(out)


def get(slug, index, outname):
    p = load(slug)[int(index)]
    if p.get("premium") or p.get("plus"):
        sys.exit("refusing premium/plus photo")
    if p.get("open"):
        url = p["urls"]["raw"]
    else:
        # Unsplash rule: trigger the download endpoint once per photo used.
        marker = os.path.join(RAW, f"dl_tracked_{p['id']}.txt")
        if not os.path.exists(marker):
            api(p["links"]["download_location"])
            open(marker, "w").write("tracked\n")
        raw_url = p["urls"]["raw"]
        url = raw_url + ("&" if "?" in raw_url else "?") + "w=3840&q=90&fm=jpg"
    try:
        data = fetch(url)
    except urllib.error.HTTPError:
        # some places list an original they do not serve
        if "spare" not in p["urls"]:
            raise
        data = fetch(p["urls"]["spare"])
    out = os.path.join(RAW, f"{outname}_{p['id']}.jpg")
    im = Image.open(io.BytesIO(data))
    if max(im.size) > 3840 or im.format != "JPEG":
        im = im.convert("RGB")
        im.thumbnail((3840, 3840), Image.LANCZOS)
        im.save(out, quality=92)
    else:
        open(out, "wb").write(data)
    meta = {
        "id": p["id"], "width": im.width, "height": im.height,
        "photographer": p["user"]["name"],
        "photographer_url": p["user"]["links"]["html"],
        "photo_url": p["links"]["html"],
        "source": p.get("source") or "Unsplash", "license": p.get("license") or "Unsplash licence",
        "art": bool(p.get("art")), "people": 0 if p.get("art") else faces(open(out, "rb").read()),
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
