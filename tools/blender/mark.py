"""Turn a flat mark into 3D, without changing its silhouette.

    pebbles("mark.json")           every outline becomes a river stone, as seen from the front exactly its outline
    slab("logo.svg", depth, bevel) any flat SVG logo becomes a thick slab with a soft edge

See anyone's logo in one of the material worlds of materials.py:

    blender -b --factory-startup -P tools/blender/mark.py -- --svg path/to/logo.svg --material felt --still 1

The mark stands up in the XZ plane, centred on the origin, and faces the camera (-y). 0.114 m tall by default: the
materials are drawn in real millimetres, so a mark of about this size gets grain that looks right.
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import xml.etree.ElementTree as ET

from mathutils.bvhtree import BVHTree

from common import *

HEIGHT = 0.114


# ---------------------------------------------------------------- SVG paths
def arc(p0, rx, ry, turn, large, sweep, p1, n=48):
    """An SVG arc as points (the W3C end point to centre maths)."""
    (x0, y0), (x1, y1) = p0, p1
    if rx == 0 or ry == 0 or p0 == p1:
        return [p1]
    rx, ry, f = abs(rx), abs(ry), math.radians(turn)
    c, s = math.cos(f), math.sin(f)
    dx, dy = (x0 - x1) / 2, (y0 - y1) / 2
    u, v = c * dx + s * dy, -s * dx + c * dy
    grow = math.sqrt(max(1.0, (u / rx) ** 2 + (v / ry) ** 2))
    rx, ry = rx * grow, ry * grow
    k = max(0.0, (rx * ry) ** 2 - (rx * v) ** 2 - (ry * u) ** 2) / ((rx * v) ** 2 + (ry * u) ** 2)
    k = math.sqrt(k) * (-1 if large == sweep else 1)
    cu, cv = k * rx * v / ry, -k * ry * u / rx
    cx, cy = c * cu - s * cv + (x0 + x1) / 2, s * cu + c * cv + (y0 + y1) / 2
    a0 = math.atan2((v - cv) / ry, (u - cu) / rx)
    da = math.atan2((-v - cv) / ry, (-u - cu) / rx) - a0
    if sweep and da < 0:
        da += 2 * math.pi
    if not sweep and da > 0:
        da -= 2 * math.pi
    out = []
    for i in range(1, n + 1):
        a = a0 + da * i / n
        x, y = rx * math.cos(a), ry * math.sin(a)
        out.append((cx + c * x - s * y, cy + s * x + c * y))
    return out


def path_points(d, n=24):
    """An SVG path's `d` as a list of closed outlines, each a list of (x, y). n points to a curve."""
    tok = re.findall(r"[MmLlHhVvCcSsQqTtAaZz]|[-+]?(?:\d*\.\d+|\d+\.?)(?:[eE][-+]?\d+)?", d)
    shapes, pts, i, cmd, x, y, start, ctrl = [], [], 0, "", 0.0, 0.0, (0.0, 0.0), None

    def num(k):
        nonlocal i
        v = [float(t) for t in tok[i:i + k]]
        i += k
        return v

    def flag():
        """An arc's flags may be glued to the number after them: 'a1 1 0 01.5 2'."""
        nonlocal i
        t = tok[i]
        if len(t) > 1:
            tok[i] = t[1:]
        else:
            i += 1
        return t[0] == "1"

    while i < len(tok):
        if tok[i].isalpha():
            cmd = tok[i]
            i += 1
        up, rel = cmd.upper(), cmd.islower()
        ox, oy = (x, y) if rel else (0.0, 0.0)
        prev, ctrl = ctrl, None
        if up == "Z":
            if len(pts) > 2:
                shapes.append(pts)
            pts, (x, y) = [], start
            continue
        if up == "M":
            if len(pts) > 2:
                shapes.append(pts)
            a, b = num(2)
            x, y = ox + a, oy + b
            start, pts = (x, y), [(x, y)]
            cmd = "l" if rel else "L"  # more pairs after a move are lines
            continue
        if not pts:
            pts = [(x, y)]
        if up in "LHV":
            if up == "L":
                a, b = num(2)
                x, y = ox + a, oy + b
            elif up == "H":
                x = ox + num(1)[0]
            else:
                y = oy + num(1)[0]
            pts.append((x, y))
        elif up in "CS":
            if up == "C":
                a, b = num(2)
                c1 = (ox + a, oy + b)
            else:
                c1 = (2 * x - prev[1][0], 2 * y - prev[1][1]) if prev and prev[0] == "C" else (x, y)
            a, b, e, f = num(4)
            c2, p1 = (ox + a, oy + b), (ox + e, oy + f)
            for k in range(1, n + 1):
                t = k / n
                w = ((1 - t) ** 3, 3 * t * (1 - t) ** 2, 3 * t * t * (1 - t), t ** 3)
                pts.append(tuple(w[0] * p + w[1] * q + w[2] * r + w[3] * s for p, q, r, s in zip((x, y), c1, c2, p1)))
            ctrl, (x, y) = ("C", c2), p1
        elif up in "QT":
            if up == "Q":
                a, b = num(2)
                c1 = (ox + a, oy + b)
            else:
                c1 = (2 * x - prev[1][0], 2 * y - prev[1][1]) if prev and prev[0] == "Q" else (x, y)
            a, b = num(2)
            p1 = (ox + a, oy + b)
            for k in range(1, n + 1):
                t = k / n
                pts.append(tuple((1 - t) ** 2 * p + 2 * t * (1 - t) * q + t * t * r for p, q, r in zip((x, y), c1, p1)))
            ctrl, (x, y) = ("Q", c1), p1
        elif up == "A":
            rx, ry, turn = num(3)
            large, sweep = flag(), flag()
            a, b = num(2)
            p1 = (ox + a, oy + b)
            pts += arc((x, y), rx, ry, turn, large, sweep, p1)
            x, y = p1
        else:
            raise ValueError(f"cannot read the path command {cmd!r}")
    if len(pts) > 2:
        shapes.append(pts)
    return shapes


def transform(text):
    """An SVG transform attribute as a 3 x 3 matrix."""
    M = np.eye(3)
    for name, body in re.findall(r"(\w+)\s*\(([^)]*)\)", text or ""):
        v = [float(t) for t in re.findall(r"[-+]?(?:\d*\.\d+|\d+\.?)(?:[eE][-+]?\d+)?", body)]
        T = np.eye(3)
        if name == "translate":
            T[0, 2], T[1, 2] = v[0], v[1] if len(v) > 1 else 0
        elif name == "scale":
            T[0, 0], T[1, 1] = v[0], v[-1]
        elif name == "matrix":
            T[:2] = np.array(v).reshape(3, 2).T
        elif name == "rotate":
            c, s = math.cos(math.radians(v[0])), math.sin(math.radians(v[0]))
            T[:2, :2] = [[c, -s], [s, c]]
            if len(v) == 3:
                T[:2, 2] = np.array(v[1:]) - T[:2, :2] @ np.array(v[1:])
        M = M @ T
    return M


def read_svg(path):
    """Every filled shape of an SVG: [{"outlines": [points, ...], "fill": "#rrggbb"}, ...]. Strokes, text, gradients and
    clips are not read: outline them in your drawing app first."""
    out = []

    def shapes(e, f):
        tag = e.tag.split("}")[-1]
        v = lambda k, d=0.0: float(re.match(r"[-+.\deE]+", e.get(k, str(d))).group())
        if tag == "path":
            return path_points(e.get("d", ""))
        if tag in ("polygon", "polyline"):
            n = [float(t) for t in re.findall(r"[-+]?(?:\d*\.\d+|\d+\.?)(?:[eE][-+]?\d+)?", e.get("points", ""))]
            return [list(zip(n[::2], n[1::2]))]
        if tag in ("circle", "ellipse"):
            rx, ry = (v("r"), v("r")) if tag == "circle" else (v("rx"), v("ry"))
            return [[(v("cx") + rx * math.cos(2 * math.pi * k / 96), v("cy") + ry * math.sin(2 * math.pi * k / 96)) for k in range(96)]]
        if tag == "rect":
            w, h = v("width"), v("height")
            r = min(v("rx", e.get("ry", 0)), w / 2, h / 2)
            pts = rounded_rect(w, h, r) if r > 0 else [(w / 2, h / 2), (-w / 2, h / 2), (-w / 2, -h / 2), (w / 2, -h / 2)]
            return [[(v("x") + w / 2 + a, v("y") + h / 2 + b) for a, b in pts]]
        return []

    def walk(e, M, fill):
        if e.tag.split("}")[-1] in ("defs", "clipPath", "mask", "symbol", "metadata", "style"):
            return
        style = dict(p.split(":", 1) for p in e.get("style", "").replace(" ", "").split(";") if ":" in p)
        fill = style.get("fill", e.get("fill", fill))
        M = M @ transform(e.get("transform"))
        found = [] if fill == "none" else shapes(e, fill)
        if found:
            flat = [[tuple(M[:2, :2] @ p + M[:2, 2]) for p in np.array(s, float)] for s in found]
            m = re.fullmatch(r"#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})", fill or "")
            h = m.group(1) if m else "222222"
            out.append({"outlines": flat, "fill": "#" + (h if len(h) == 6 else "".join(c * 2 for c in h))})
        for child in e:
            walk(child, M, fill)

    walk(ET.parse(path).getroot(), np.eye(3), None)
    if not out:
        raise SystemExit(f"{path} has no filled shapes")
    return out


# ---------------------------------------------------------------- flat shapes to solids
def fit(points, height, width):
    """A function that moves SVG points (y down) to metres in the XZ plane, centred, no larger than height x width."""
    lo, hi = points.min(0), points.max(0)
    k = min(height / (hi[1] - lo[1]), width / (hi[0] - lo[0]))
    mid = (lo + hi) / 2
    return lambda p: (np.asarray(p, float) - mid) * (k, -k), k


def slab(svg, depth=0.012, bevel=0.0015, height=HEIGHT, width=0.2):
    """Any flat SVG as solids with a soft edge, holes kept: one object per filled shape, its colour in ob["fill"].
    The bevel eats inwards, so the silhouette stays the logo's own."""
    shapes = read_svg(svg)
    place, _ = fit(np.concatenate([np.array(o) for s in shapes for o in s["outlines"]]), height, width)
    made = []
    for i, s in enumerate(shapes):
        ob = cutout(f"mark{i}", [place(o) for o in s["outlines"]], depth, bevel)
        ob["fill"] = s["fill"]
        made.append(ob)
    return made


def sphere(n):
    """A ball of 6 n x n quads with no poles: points (unit vectors) and faces."""
    a = np.tan(np.linspace(-math.pi / 4, math.pi / 4, n + 1))
    U, V = np.meshgrid(a, a)
    one = np.ones_like(U)
    sides = [(one, U, V), (-one, -U, V), (-U, one, V), (U, -one, V), (U, V, one), (-U, V, -one)]
    P = np.concatenate([np.stack(s, -1).reshape(-1, 3) for s in sides])
    P /= np.linalg.norm(P, axis=1, keepdims=True)
    i = np.arange((n + 1) ** 2).reshape(n + 1, n + 1)
    quad = np.stack([i[:-1, :-1], i[:-1, 1:], i[1:, 1:], i[1:, :-1]], -1).reshape(-1, 4)
    F = np.concatenate([quad + k * (n + 1) ** 2 for k in range(6)])
    _, first, back = np.unique(np.round(P, 6), axis=0, return_index=True, return_inverse=True)
    return P[first], back.reshape(-1)[F]


def inflate(name, outline, depth, n=160, square=2.35, lumps=0.05, seed=0):
    """A river stone around a closed outline (m, XZ plane, around its own centre). Seen from the front its edge is the
    outline: the stone only swells towards and away from the camera. `square` above 2 makes it fuller than an egg,
    `lumps` is how uneven the swelling is. The vertex attribute "wear" is 0 on flat parts and 1 where the stone curves
    most, which is where paint goes first."""
    S, F = sphere(n)
    o = np.asarray(outline, float)
    ang = np.arctan2(o[:, 1], o[:, 0])
    order = np.argsort(ang)
    ang, rad = ang[order], np.linalg.norm(o, axis=1)[order]
    flat = np.hypot(S[:, 0], S[:, 2])
    th = np.arctan2(S[:, 2], S[:, 0])
    R = np.interp(th, ang, rad, period=2 * math.pi)
    N = (flat ** square + np.abs(S[:, 1]) ** square) ** (1 / square)
    r = flat / N
    P = np.stack([R * r * np.cos(th), depth * S[:, 1] / N, R * r * np.sin(th)], -1)
    rng = np.random.default_rng(seed)
    w = np.abs(o).max()
    for wave in (1.6, 1.1, 0.7, 0.45):  # swells, in stone widths
        k = rng.normal(size=3)
        k *= 2 * math.pi / (wave * w * np.linalg.norm(k))
        P[:, 1] += depth * lumps * wave * np.sin(P @ k + rng.uniform(0, 6.28))
    ob = mesh(name, P, F)
    a, b, c = np.ptp(o[:, 0]) / 2, depth, np.ptp(o[:, 1]) / 2
    bend = 1 / (P[:, 0] ** 2 / a ** 4 + P[:, 1] ** 2 / b ** 4 + P[:, 2] ** 2 / c ** 4) ** 2
    bend = np.clip((bend / (a * b * c) ** 2) / (max(a, b) / (min(a, b) * c)) ** 2, 0, 1) ** 0.5
    ob.data.attributes.new("wear", "FLOAT", "POINT").data.foreach_set("value", bend.astype(np.float32))
    return ob


def pebbles(path, height=HEIGHT, width=0.2, depth=0.42, touch=True, **shape):
    """The stones of a mark.json ({"stones": [{"id", "d", "fill"}, ...]}, base first), each with its origin at its own
    centre. depth is front to back against width. touch lowers each stone onto the ones under it: a flat mark may
    leave a gap there, real stones cannot."""
    with open(path, encoding="utf8") as fh:
        stones = json.load(fh)["stones"]
    outlines = [np.array(path_points(s["d"])[0]) for s in stones]
    place, _ = fit(np.concatenate(outlines), height, width)
    made = []
    for i, (s, o) in enumerate(zip(stones, outlines)):
        o = place(o)
        mid = (o.min(0) + o.max(0)) / 2
        ob = inflate(s["id"], o - mid, depth * np.ptp(o[:, 0]) * (1.0 if i == 0 else 1.08), seed=11 + i, **shape)
        ob.location = (mid[0], 0, mid[1])
        ob["fill"] = s["fill"]
        ob["round"] = True
        OUTLINES[ob.name] = [o - mid]
        bpy.context.view_layer.update()
        if touch and made:
            rest_on(ob, made)
        made.append(ob)
    return made


def rest_on(ob, under, sink=0.0002):
    """Lower (or lift) ob until it just touches the meshes under it. Returns the point where they meet."""
    V, F, n = [], [], 0
    for u in under:
        co = verts(u, True)
        f = np.empty(len(u.data.polygons) * 4, np.int32)
        u.data.polygons.foreach_get("vertices", f)
        V.append(co)
        F.append(f.reshape(-1, 4) + n)
        n += len(co)
    tree = BVHTree.FromPolygons(np.concatenate(V).tolist(), np.concatenate(F).tolist())
    co = verts(ob, True)
    low = co[co[:, 2] < co[:, 2].mean()]
    gap, spot = 1e9, None
    for p in low[::max(1, len(low) // 30000)]:
        hit = tree.ray_cast(Vector((p[0], p[1], 10)), Vector((0, 0, -1)))[0]
        if hit and p[2] - hit.z < gap:
            gap, spot = p[2] - hit.z, hit.copy()
    if spot:
        ob.location.z -= gap + sink
        bpy.context.view_layer.update()
    return spot


# ---------------------------------------------------------------- a still of any logo
def main():
    import materials as M
    a = args(svg=None, json=None, material="felt", depth=0.014, bevel=0.0022, ground=None)
    if not (a.svg or a.json):
        raise SystemExit("give --svg path/to/logo.svg (or --json path/to/mark.json), and --material " + " | ".join(M.WORLDS))
    if a.material not in M.WORLDS:
        raise SystemExit(f"no material {a.material!r}; there are: {', '.join(M.WORLDS)}")
    sc = reset()
    cycles(sc, samples=96)
    obs = slab(a.svg, a.depth, a.bevel) if a.svg else pebbles(a.json)
    look = dict(M.PALETTE, ground=hexcol(a.ground)) if a.ground else M.PALETTE
    cam = M.WORLDS[a.material](sc, obs, look)
    if a.still is None:
        a.still = 0
    stem = os.path.splitext(os.path.basename(a.svg or a.json))[0]
    run(sc, f"{stem}-{a.material}", a, 1, setup=lambda fmt: M.frame_mark(sc, cam, obs))


if __name__ == "__main__":
    os.environ.setdefault("LF_OUT", os.path.join(REPO, "out", "3d", "mark"))
    film(__file__)
    main()
