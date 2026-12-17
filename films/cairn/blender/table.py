"""Nine pages slide onto a slate table. Three stones come down on three of them, the wind takes the rest.

Opaque. table.json has every card's four corners (tl, tr, br, bl) and each stone's box in every frame, so Remotion can
draw on the pages that stay."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from look import *
from materials import honed_slate, paper
from paper import Pile, Sheet, bilinear, curl, roll, spin, turn
from mathutils.bvhtree import BVHTree

film(__file__)
a = args()
E = events("table")
LAST = 144
CARDS, HITS, WIND = E["cards"], E["stone"], E["wind"]
W, H, THICK = 0.148, 0.1924, 0.00032  # A5 wide, cut to the textures' 10:13
sc = reset()
cycles(sc, samples=96, exposure=0.0)

# ---------------------------------------------------------------- where everything goes (metres and degrees)
# number: (x, y, turn, slides in from, corners that stand up (tl, tr, br, bl) in mm). Laid down in this order.
PAGES = {
    5: ((0.002, 0.004), -2.5, (0.02, 0.42), (3.0, 5.0, 2.0, 6.0)),
    2: ((-0.186, 0.000), 3.8, (-0.52, -0.06), (5.0, 3.0, 2.5, 8.0)),
    8: ((0.189, 0.003), -4.6, (0.50, -0.10), (4.0, 7.0, 2.5, 6.0)),
    3: ((-0.098, 0.139), -9.0, (-0.20, 0.46), (4.0, 6.0, 3.0, 5.0)),
    9: ((0.147, -0.190), 7.5, (0.24, -0.46), (6.0, 4.0, 4.0, 3.0)),
    1: ((-0.283, 0.112), 11.5, (-0.60, 0.22), (4.0, 3.0, 7.0, 5.0)),
    6: ((0.287, 0.108), -12.5, (0.62, 0.20), (5.0, 4.0, 4.0, 7.0)),
    7: ((-0.052, -0.184), -10.5, (-0.16, -0.48), (7.0, 5.0, 3.0, 4.0)),
    4: ((0.098, 0.146), 8.5, (0.16, 0.48), (4.0, 5.0, 7.0, 4.0)),
}
KEPT = [2, 5, 8]  # these get a stone, each near its lower right corner, where the page is empty
COVERED = {2: (1, 1, 0, 0), 5: (1, 1, 1, 1), 8: (1, 1, 0, 1)}  # their corners (tl, tr, br, bl) that lie under other pages
SPOT = (0.046, -0.077)
STONE_WIDE, STONE_TURN = [0.052, 0.047, 0.043], [-14, 11, -8]
LEAVE = {1: 0, 7: 1, 3: 1, 9: 2, 4: 2, 6: 3}  # the wind takes them left to right, but those ahead fly off faster

# ---------------------------------------------------------------- stones
stones = cairn(depth=0.32)
places = []
for i, ob in enumerate(stones):
    ob.scale = [STONE_WIDE[i] / ob.dimensions.x] * 3
    (x, y), deg = PAGES[KEPT[i]][:2]
    places.append(np.array([x, y]) + turn(math.radians(deg)) @ np.array(SPOT))
    ob.location = (*places[i], 0)
    ob.rotation_euler = (0, 0, math.radians(STONE_TURN[i]))
bpy.context.view_layer.update()


def belly(ob):
    """The underside of a stone: how high it is over the table at points (x, y), when its lowest point touches z = 0."""
    co = verts(ob, True)
    ob["low"] = float(co[:, 2].min())
    f = np.empty(len(ob.data.polygons) * 4, np.int32)
    ob.data.polygons.foreach_get("vertices", f)
    tree = BVHTree.FromPolygons(co.tolist(), f.reshape(-1, 4).tolist())
    c, r, n = np.array(ob.location[:2]), 0.034, 60
    g = np.linspace(-r, r, n)
    Z = np.full((n, n), 1.0)
    for j, dy in enumerate(g):
        for k, dx in enumerate(g):
            hit = tree.ray_cast(Vector((c[0] + dx, c[1] + dy, -1)), Vector((0, 0, 1)))[0]
            if hit:
                Z[j, k] = hit.z - ob["low"]
    return lambda P: bilinear(Z, (P[..., 0] - c[0] + r) / (2 * r) * (n - 1), (P[..., 1] - c[1] + r) / (2 * r) * (n - 1), 1.0)


bellies = [belly(ob) for ob in stones]
REST = 2 * THICK + 0.0002  # a stone stands on its page


def stone_pose(i):
    def at(t):
        d = t - HITS[i]
        z, rx, ry = 0.0, 0.0, 0.0
        if d < 0:  # from above the camera to the page in eight frames
            z = 0.034 * -d + 0.0055 * d * d
            rx, ry = -2.2 * d, (1.4, -1.8, 1.6)[i] * d
        else:
            z = 0.0011 * math.sin(math.pi * ramp(d, 0, 3))
            rx, ry = 1.5 * ring(d, 7, 3.5), (-1.2, 1.4, -1.6)[i] * ring(d, 8, 3.5)
        return (*places[i], REST - stones[i]["low"] + z), (math.radians(rx), math.radians(ry), math.radians(STONE_TURN[i]))
    return at


for i, ob in enumerate(stones):
    bake(ob, stone_pose(i), LAST)

# ---------------------------------------------------------------- pages
sheet = Sheet(W, H)
order = list(PAGES)
rng = np.random.default_rng(4)
bow = {n: rng.uniform(0.0004, 0.0016) for n in order}  # no sheet is perfectly flat
start = {n: CARDS - 1.5 + 1.55 * k for k, n in enumerate(order)}
SLIDE = 13.5


def gust(t):
    """How hard the wind blows: a hard gust that dies to a breath."""
    d = t - WIND
    return smooth(ramp(d, 0, 5)) * (0.16 + 0.84 * (1 - smooth(ramp(d, 16, 40))))


def lying(n, t):
    """A page on the table at frame t: where, how it is turned, and its own shape before it meets what is under it."""
    (x, y), deg, came, lifts = PAGES[n]
    e = ease_out((t - start[n]) / SLIDE, 3.2)
    rush = (1 - clamp01((t - start[n]) / SLIDE)) ** 1.6
    at = np.array([x, y]) * e + np.array(came) * (1 - e)
    angle = math.radians(deg + (1 - e) * (-1) ** n * 22)
    lifts = np.array(lifts) / 1000
    air = 0.016 * rush + 0.0016 * ring(t - start[n] - SLIDE, 9, 4)  # it rides in on a cushion of air
    z = sheet.flat[..., 0] ** 2 / (W / 2) ** 2 * bow[n]
    if n in KEPT:  # the stone presses the page flat, and the far corners hop
        i = KEPT.index(n)
        d = t - HITS[i]
        near = np.exp(-(((sheet.flat - SPOT) ** 2).sum(-1)) / 0.055 ** 2)
        pressed = smooth(ramp(d, -0.5, 1.5))
        free = smooth(ramp(t, WIND + 13, WIND + 24))  # until the wind comes, other pages lie on the top corners
        lifts = lifts * (1 - 0.6 * pressed) * np.where(COVERED[n], 0.08 + 0.92 * free, 1)
        hop = 0.005 * max(0, ring(d + 0.6, 9, 4.5))
        far = np.clip(1 - near * 1.05, 0, 1) ** 2
        z = z * (1 - 0.7 * pressed) + hop * far
        for k, hit in enumerate(HITS):  # a knock on the table is felt by its neighbours too
            if k != i:
                z = z + 0.0007 * max(0, ring(t - hit, 6, 3)) * far
        g = gust(t - 9 - 2 * i) if t > WIND else 0
        if g > 0:  # the free corners flutter: hardest upwind, at the left
            u, v = sheet.flat[..., 0] / W, sheet.flat[..., 1] / H
            beat = 0.62 + 0.38 * math.sin(t * 1.25 + i * 1.7) + 0.10 * math.sin(t * 2.9 + i)
            wave = 1 + 0.35 * np.sin(6.0 * u - t * 1.25 + 3 * v)
            upwind = np.clip(0.55 - u, 0, 1) ** 1.8
            z = z + g * far * (0.0125 * beat * wave * upwind * (0.45 + np.abs(v) * 1.1) + 0.003 * np.clip(v * 2, 0, 1) ** 2)
    else:
        for hit in HITS:
            lifts = lifts * (1 + 0.25 * ring(t - hit, 6, 3))
    return at, angle, curl(sheet.flat, W, H, lifts) + z + air


def flying(n, t, ground, floor):
    """A page in the wind. ground is how it lay; floor(P) is the height of what is under it."""
    d = t - WIND - LEAVE[n]
    (x, y), deg = PAGES[n][:2]
    up = 1 if y > 0 else -1
    heading = -math.radians(deg) - up * 0.5  # the bend runs from the upwind corner across the page
    front = 1.15 * ease_in_out(ramp(d, -0.5, 10), 1.7)  # how far the curl has got
    flight = smooth(ramp(d, 5, 13))

    def slope(s):
        peel = np.clip((front - s) / 0.42, 0, 1) ** 1.25 * 2.15
        sail = 0.75 * np.sin(5.2 * s + 0.6 - 0.42 * d + n) + 0.35
        return peel * (1 - flight) + sail * flight

    P = roll(sheet.flat, heading, slope)
    lie = ground[..., 2] - THICK
    P[..., 2] += lie * (1 - smooth(ramp(d, 0, 7)))
    gone = max(0.0, d - 3.0)
    push = 0.00105 * (1 + 0.14 * LEAVE[n]) * gone ** 2  # metres: all out of the picture by about frame 120
    rise = (0.072 + 0.016 * (n % 4)) * smooth(ramp(d, 3, 16)) + 0.0022 * gone
    P[..., :2] = P[..., :2] @ turn(math.radians(deg) + 0.012 * up * gone).T + np.array([x + push, y + up * (0.0011 if up > 0 else 0.0022) * gone])
    P[..., 2] += rise
    mid = P.reshape(-1, 3).mean(0)
    P = spin(P, mid, (0.25 * up, 1, 0.1), 1.15 * ease_in(ramp(d, 4, 24), 1.5))
    clear = floor(P) + 2 * THICK + 0.0016 * smooth(ramp(d, 0, 4))
    P[..., 2] += max(0, (clear - P[..., 2]).max()) * smooth(ramp(d, 2, 6))
    P[..., 2] = np.maximum(P[..., 2], clear)
    return P


def solve(t):
    """Every page's points at frame t, bottom page first."""
    pile, out = Pile(0.95, 0.75), {}
    for n in order:
        at, angle, z = lying(n, t)
        press = None
        if n in KEPT:
            i = KEPT.index(n)
            height = stone_pose(i)(t)[0][2] + stones[i]["low"]
            press = lambda P: np.maximum(bellies[i](P) + height - 0.0002, 2 * THICK)
        if n in LEAVE and t > WIND + LEAVE[n] - 0.5:
            still = Pile(0.95, 0.75)
            still.H = pile.H.copy()
            out[n] = flying(n, t, still.lay(sheet, at, angle, z, THICK), pile.under)
        else:
            out[n] = pile.lay(sheet, at, angle, z, THICK, ceiling=press)
    return out


frames = {t: solve(t) for t in steps(LAST)}
blank = paper("back of the page", hexcol("#F3F2EB"))
pages = {}


def placeholder(n):
    """A neat stand-in page: a title bar, lines of text and the page's number as dots."""
    img = np.ones((1300, 1000, 3)) * 0.97
    img[110:150, 90:620] = 0.12
    for k in range(12):
        img[240 + 55 * k:252 + 55 * k, 90:910 - 90 * (k % 4)] = 0.62
    for k in range(n):
        img[1150:1180, 90 + 50 * k:120 + 50 * k] = 0.3
    return img


for n in range(1, 10):
    ob = grid(f"page {n}", W, H, sheet.nx, sheet.ny)
    img = texture(f"card-{n}.png", lambda: placeholder(n))
    assign(ob, paper(f"page {n}", (0.94, 0.94, 0.92, 1), picture=img, grain=0.8), blank)
    bake_shape(ob, lambda t: frames[t][n].reshape(-1, 3), LAST)
    thick = ob.modifiers.new("thickness", "SOLIDIFY")
    thick.thickness, thick.offset = THICK, -1
    thick.material_offset = thick.material_offset_rim = 1  # plain paper on the back and the edges
    ob.modifiers.new("crisp edge", "EDGE_SPLIT").split_angle = math.radians(60)  # a cut edge, not a pillow
    pages[n] = ob


# ---------------------------------------------------------------- the table
def scratches(w, h, n=1500, seed=7):
    """Fine chalk scratches and a few wiped smears, drawn into an array: white on black."""
    out, rng = np.zeros((h, w), np.float32), np.random.default_rng(seed)

    def stroke(x, y, length, angle, bend, wide, strong):
        k = int(length * 1.6)
        s = np.linspace(0, 1, k)
        th = angle + bend * s
        px = x + np.cumsum(np.cos(th)) * length / k
        py = y + np.cumsum(np.sin(th)) * length / k
        skip = np.interp(s * length / 9, np.arange(int(length / 9) + 2), rng.random(int(length / 9) + 2))  # chalk catches and skips
        v = strong * np.clip(skip * 1.7 - 0.35, 0, 1) * np.sin(np.pi * np.clip(s, 0.02, 0.98)) ** 0.4
        for o in np.arange(-wide, wide + 0.1, 0.6):
            qx, qy = px - np.sin(th) * o, py + np.cos(th) * o
            i, j = np.floor(qx).astype(int), np.floor(qy).astype(int)
            ok = (i >= 0) & (j >= 0) & (i < w - 1) & (j < h - 1)
            i, j, fx, fy, vv = i[ok], j[ok], (qx - np.floor(qx))[ok], (qy - np.floor(qy))[ok], v[ok] * (1 - abs(o) / (wide + 0.6))
            for dj, di, f in ((0, 0, (1 - fx) * (1 - fy)), (0, 1, fx * (1 - fy)), (1, 0, (1 - fx) * fy), (1, 1, fx * fy)):
                np.maximum.at(out, (j + dj, i + di), (vv * f).astype(np.float32))

    for _ in range(n):  # most run roughly the same way: years of things pushed across
        fine_ = rng.random() ** 2
        stroke(rng.uniform(-200, w), rng.uniform(0, h), rng.uniform(40, 900) * (1 - 0.5 * fine_), rng.normal(0.35, 0.5) + (math.pi / 2) * (rng.random() < 0.2),
               rng.normal(0, 0.25), 0.2 + 0.9 * fine_, rng.uniform(0.15, 0.8) * (0.5 + 0.5 * fine_))
    return out


TABLE = (0.90, 0.56)
table = plane(TABLE, name="table")
assign(table, honed_slate("slate table", shade(SLATE, 1.7), image("scratches", scratches(4096, 2549))))

# ---------------------------------------------------------------- north light from the upper left, low enough to find every curl
world(sc, (0.78, 0.87, 1.0, 1), 0.28)
area_light((-1.70, 1.15, 1.05), (0.05, -0.03, 0), 78, size=0.30, size_y=0.46, color=(1.0, 0.975, 0.94), name="window")
area_light((0.5, -0.9, 0.9), (0, 0, 0), 2.0, size=0.8, color=(0.85, 0.93, 1.0), name="room")

# ---------------------------------------------------------------- camera: over the table, leaning back a little, pushing in 6%
LENS, LEAN, WIDE = 50, math.radians(8), 0.585
cam = camera(lens=LENS, loc=(0, -0.1, 0.8), target=(0, 0, 0), fstop=5.6)


def cam_pose(t):
    far = WIDE * LENS / 36 * (1.06 - 0.06 * ease_in_out(t / (LAST - 1), 1.35))
    aim = Vector((0.004, -0.006, 0))
    shake = sum(ring(t - h, 4.2, 2.6) for h in HITS)
    loc = aim + Vector((0, -math.sin(LEAN), math.cos(LEAN))) * far + Vector((0.0003, 0.0007, 0)) * shake
    return loc, (LEAN, 0, 0.0007 * shake)


bake(cam, cam_pose, LAST)
bake_value(cam.data, "dof.focus_distance", lambda t: cam_pose(t)[0].length - 0.004, LAST)


def side():
    t = round((sc.frame_current + sc.frame_subframe - 1) * 2) / 2
    cards = {}
    for n in range(1, 10):
        q = project(sc, cam, sheet.corners(frames[t if t in frames else math.floor(t)][n]))
        cards[str(n)] = [[round(float(v), 1) for v in p] for p in q]
    return {"cards": cards, "stones": [bbox(sc, cam, s) for s in stones]}


if __name__ == "__main__":
    run(sc, "table", a, LAST, side)
