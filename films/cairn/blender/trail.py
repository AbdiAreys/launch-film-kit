"""A path in thick mountain fog, marked by five stone cairns. One slow move passes four cairns close at the frame edge
on the beats, then comes to rest in front of the last one exactly where the flat mark stands in the next shot.

Opaque. Fog is a depth mix in the materials and the world, no volume. trail.json has every label's place on every frame:
the four decisions come out of the fog with their cairns."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from look import *
from mark import path_points
from materials import inflate_egg
from nodes import Nodes

film(__file__)
a = args()
E = events("trail")
PASS, ARRIVE = E["pass"], E["arrive"]
LAST, STILL = 143, 74
sc = reset()
cycles(sc, samples=64, exposure=0.0, view="Standard")
sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = 1920, 1080, 100

# ---------------------------------------------------------------- the settled mark's box, from mark.json and Marks.tsx
BIG, AT_X, AT_Y = 760, 580, 60  # the flat mark in the settled shot: size, left, top
outlines = [np.array(path_points(s["d"])[0]) for s in json.load(open(MARK))["stones"]]
FLAT = np.concatenate(outlines)
TALL_PX = float(np.ptp(FLAT[:, 1]) * BIG / 100)
FLOOR_PX = float(AT_Y + FLAT[:, 1].max() * BIG / 100)
CENTER_X = float(AT_X + (FLAT[:, 0].min() + FLAT[:, 0].max()) / 2 * BIG / 100)
TALL_FRAC, FLOOR_FRAC = TALL_PX / 1080, FLOOR_PX / 1080

# ---------------------------------------------------------------- the five cairns, the last one built first so the rest camera can fit it
CROWN = {"id0": (1.00, 0), "id3": (1.20, 28), "id2": (0.86, -42), "id1": (1.08, 55), "extra": (0.80, -64)}
DETAIL = {"id0": 140, "id3": 84, "id2": 84, "id1": 84, "extra": 72}
CAIRNS = {}


def make_cairn(name, loc=(0, 0, 0)):
    """A cairn from look.py, parented to a root so it can be scaled and turned as one object."""
    scale, yaw = CROWN[name]
    stones = cairn(n=DETAIL[name])
    root = link(bpy.data.objects.new("cairn " + name, None))
    for ob in stones:
        ob.parent = root
    root.location = loc
    root.rotation_euler = (0, 0, math.radians(yaw))
    root.scale = (scale, scale, scale)
    CAIRNS[name] = {"root": root, "stones": stones, "scale": scale}
    bpy.context.view_layer.update()


make_cairn("id0")

# ---------------------------------------------------------------- camera rest: fit the last cairn to the flat mark's box
LENS, FSTOP, EL = 45.0, 9.0, math.radians(8.0)
cam = camera(lens=LENS, loc=(0, -1, 0.2), target=(0, 0, 0.05), fstop=FSTOP)


def fit_rest():
    """The same iterative back-off as stack.py's frame_up: height, base line and centre of the flat mark."""
    aim, dist = Vector((0, 0, 0.055)), 0.70
    for _ in range(10):
        cam.location = aim + Vector((0, -math.cos(EL), math.sin(EL))) * dist
        look_at(cam, aim)
        bpy.context.view_layer.update()
        x0, y0, x1, y1 = bbox(sc, cam, CAIRNS["id0"]["stones"])
        w, h = size(sc)
        m = dist * 36 / cam.data.lens / max(w, h)
        aim += Vector((((x0 + x1) / 2 - CENTER_X) * m, 0, -(y1 - FLOOR_FRAC * h) * m))
        dist *= (y1 - y0) / (TALL_FRAC * h)
    cam.location = aim + Vector((0, -math.cos(EL), math.sin(EL))) * dist
    look_at(cam, aim)
    bpy.context.view_layer.update()
    print("FRAMED", [round(v) for v in bbox(sc, cam, CAIRNS["id0"]["stones"])], [round(v) for v in (TALL_PX, FLOOR_PX)],
          "distance", round(dist, 3))
    return aim.copy(), dist


REST_AIM, REST_DIST = fit_rest()
REST_POS = cam.location.copy()
REST_X, REST_Y, REST_Z = REST_POS

# ---------------------------------------------------------------- the trail: a gentle winding path through the fog
L_PATH, A_WIG, B_WIG = 2.45, 0.085, 0.032
LOOK = -REST_Y


def path_x(y):
    """The centre line of the worn path in world X, ending straight at the last cairn."""
    u = np.clip(1 + (np.asarray(y, float) - REST_Y) / L_PATH, 0, 1)
    off = A_WIG * np.sin(2 * math.pi * u) * (1 - u) + B_WIG * np.sin(3 * math.pi * u) * (1 - u) ** 2
    return REST_X + off


def path_u(t):
    """Progress along the trail: steady until the last beat, then easing out to rest on frame ARRIVE."""
    if t <= 0:
        return 0.0
    if t >= ARRIVE:
        return 1.0
    if t <= 54:
        return 0.78 * t / 54
    s = (t - 54) / (ARRIVE - 54)
    return (2 * s**3 - 3 * s**2 + 1) * 0.78 + (s**3 - 2 * s**2 + s) * 0.26 + (-2 * s**3 + 3 * s**2)


def ss(v, a, b):
    t = np.clip((v - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def raw_h(x, y):
    """Gently rolling slope, flat along the path: metres over the ground plane."""
    x, y = np.asarray(x, float), np.asarray(y, float)
    far = 0.36 * np.sin(0.11 * x + 0.35) * np.cos(0.085 * y - 0.15) + 0.18 * np.sin(0.07 * y + 0.09 * x + 0.8)
    roll = 0.035 * np.sin(0.7 * x + 0.3) * np.cos(0.55 * y + 0.1) + 0.018 * np.sin(1.15 * x - 0.9 * y + 0.7)
    d = np.abs(x - path_x(y))
    open_ = ss(d, 0.18, 1.15)
    h = roll * (0.4 + 0.6 * open_) + far * (0.25 + 0.75 * open_)
    h = h - 0.006 * (1 - ss(d, 0.07, 0.24))
    return h


H0 = float(raw_h(0, 0))


def ground_h(x, y):
    return raw_h(x, y) - H0


EYE = REST_Z - float(ground_h(REST_X, REST_Y))
REL_Z = REST_AIM.z - float(ground_h(REST_AIM.x, 0))


def frame_at(t):
    """Camera location, target and roll at shot frame t. Exact rest pose from ARRIVE on."""
    if t >= ARRIVE:
        return REST_POS.copy(), REST_AIM.copy(), 0.0
    t = max(t, 0.0)
    u = path_u(t)
    y = REST_Y - L_PATH * (1 - u)
    x = float(path_x(y))
    damp = (1 - u) ** 1.2
    tx0 = float(path_x(y + LOOK))
    ty = y + LOOK
    fx, fy = tx0 - x, ty - y
    n = math.hypot(fx, fy) or 1.0
    rx, ry = fy / n, -fx / n
    sway = 0.016 * math.sin(2 * math.pi * t / 47 + 0.6) * damp + 0.006 * math.sin(2 * math.pi * t / 23 + 1.9) * damp
    bob = 0.004 * math.sin(2 * math.pi * t / 31 + 0.4) * damp + 0.0015 * math.sin(2 * math.pi * t / 17) * damp
    loc = Vector((x + rx * sway, y + ry * sway, float(ground_h(x, y)) + EYE + bob))
    tx = tx0 + 0.008 * math.sin(2 * math.pi * t / 53 + 1.2) * damp
    tz = REL_Z + float(ground_h(tx, ty)) + 0.002 * math.sin(2 * math.pi * t / 29) * damp
    target = Vector((tx, ty, tz))
    roll = math.radians(0.45) * math.sin(2 * math.pi * t / 38 + 0.8) * damp
    return loc, target, roll


def cam_pose(t):
    loc, target, roll = frame_at(t)
    eul = (target - loc).to_track_quat("-Z", "Y").to_euler()
    if roll:
        eul.rotate_axis("Z", roll)
    if cam_pose.last is not None:
        eul.make_compatible(cam_pose.last)
    cam_pose.last = eul.copy()
    return loc, eul


cam_pose.last = None


def focus_at(t):
    loc, target, _ = frame_at(t)
    return max(0.05, (target - loc).length - 0.022)


bake(cam, cam_pose, LAST)
bake_value(cam.data, "dof.focus_distance", focus_at, LAST)

# ---------------------------------------------------------------- place the passing cairns at the frame edges on the beats
PASS_IDS = ["id3", "id2", "id1", None]  # last beat is the unlabelled trail cairn; id0 is the one reached at rest
SIDES = [-1, 1, -1, 1]  # alternates left, right, left, right
NEAR_R, NEAR_ANGLE = 0.44, math.radians(20.0)
for k, t in enumerate(PASS):
    loc, target, _ = frame_at(t)
    fwd = Vector((target.x - loc.x, target.y - loc.y, 0)).normalized()
    right = Vector((fwd.y, -fwd.x, 0))
    p = loc + fwd * (NEAR_R * math.cos(NEAR_ANGLE)) + right * (SIDES[k] * NEAR_R * math.sin(NEAR_ANGLE))
    name = PASS_IDS[k] or "extra"
    make_cairn(name, (p.x, p.y, float(ground_h(p.x, p.y)) - 0.0008))

# ---------------------------------------------------------------- list of the four labelled cairns, in id order
LABEL_SIDE = {0: 1, 1: 1, 2: -1, 3: 1}  # +1 right of the cairn, -1 left; constant for each cairn
TEXT_EM = {
    "No annual plan": 6.15,
    "One database": 5.78,
    "Support on Fridays": 7.77,
    "Keep the old API": 6.77,
}
NAMES = {0: "id0", 1: "id1", 2: "id2", 3: "id3"}
for i, name in NAMES.items():
    rec = CAIRNS[name]
    pts = []
    for ob in rec["stones"]:
        co = verts(ob, True)
        step = max(1, len(co) // 500)
        pts.append(co[::step])
    rec["pts"] = np.concatenate(pts)
    rec["id"] = i
    rec["side"] = LABEL_SIDE[i]

# ---------------------------------------------------------------- ground: pale grass and gravel with a faint worn path
ground = grid("ground", 50, 70, 190, 266, height=ground_h)
g = Nodes("pale slope", seed=4.0)
X, Y = g.axis(0, g.mm), g.axis(1, g.mm)
Xm, Ym = g.mul(X, 0.001), g.mul(Y, 0.001)


def clamp01_node(v):
    n = g.node("ShaderNodeClamp")
    g.plug(n.inputs["Value"], v)
    n.inputs["Min"].default_value = 0.0
    n.inputs["Max"].default_value = 1.0
    return n.outputs[0]


u = clamp01_node(g.add(1.0, g.mul(g.add(Ym, -REST_Y), 1.0 / L_PATH)))
om = g.math("SUBTRACT", 1.0, u)
s1 = g.math("SINE", g.mul(u, 2 * math.pi))
s2 = g.math("SINE", g.mul(u, 3 * math.pi))
xoff = g.add(g.mul(g.mul(A_WIG, s1), om), g.mul(g.mul(B_WIG, s2), g.mul(om, om)))
warp = g.mul(g.add(g.noise(260, 2, 0.58, 0.5), -0.5), 0.08)
centre_mm = g.mul(g.add(g.add(REST_X, xoff), warp), 1000.0)
dist_mm = g.math("ABSOLUTE", g.math("SUBTRACT", X, centre_mm))
path = g.band(dist_mm, 46, 92, 1.0, 0.0)
path = g.mul(path, g.band(g.noise(190, 2, 0.65, 0.4), 0.22, 0.52, 0.78, 1.0))

lichen, cool = hexcol("#DFE2DB"), hexcol("#A9B6B8")
n1 = g.noise(1500, 3, 0.6, 0.4)
n2 = g.noise(390, 3, 0.62, 0.5)
n3 = g.noise(95, 3, 0.65, 0.4)
n4 = g.noise(34, 2, 0.68, 0.4)
fine = g.noise(9, 2, 0.7)
blade = g.noise(2.2, 1, 0.75)
pebbles_n = g.cells(26)
c = g.blend(g.band(n1, 0.28, 0.72), mix(lichen, cool, 0.16), mix(lichen, cool, 0.40))
c = g.blend(g.mul(g.band(n2, 0.36, 0.68), 0.62), c, mix(cool, hexcol("#8A9792"), 0.42))
c = g.blend(g.mul(g.band(n3, 0.40, 0.72), 0.6), c, mix(hexcol("#96AA96"), lichen, 0.35))
c = g.blend(g.mul(g.band(n4, 0.46, 0.76), 0.5), c, mix(hexcol("#87988F"), cool, 0.35))
c = g.blend(g.mul(g.band(pebbles_n, 0.09, 0.03), 0.45), c, mix(cool, hexcol("#6E7E7B"), 0.55))
c = g.blend(g.mul(g.band(fine, 0.5, 0.74), 0.26), c, mix(lichen, (1, 1, 1, 1), 0.12))
c = g.blend(g.mul(g.band(blade, 0.52, 0.76), 0.22), c, shade(mix(lichen, cool, 0.35), 0.72))
pathc = g.blend(g.band(fine, 0.38, 0.68), mix(cool, hexcol("#5F6F6E"), 0.58), mix(cool, lichen, 0.22))
c = g.blend(g.mul(path, 0.86), c, pathc)
near = g.band(Ym, 0.16, -0.08, 0.0, 1.0)
near_on = g.value("near_on", lambda t: smooth(ramp(t, 54, 72)), LAST)
deep = hexcol("#4E5854")
c = g.blend(g.mul(g.mul(near, near_on), 0.97), c, deep)
g.set(Base_Color=c, Roughness=0.94, Specular_IOR_Level=0.18)
g.bump(g.mul(blade, g.add(1.0, g.mul(path, -0.6))), 0.055)
g.bump(fine, 0.085)
g.bump(n4, 0.10)
assign(ground, g.mat)

# ---------------------------------------------------------------- small stones scattered near the path, 96 instances of five shapes
rng = np.random.default_rng(17)
tones = ["#A8AFA9", "#8C9692", "#B8BEB5", "#737E7B", "#5E6966"]
protos = []
for k in range(5):
    p = inflate_egg(k)
    assign(p, stone(f"trail pebble {k}", hexcol(tones[k]), seed=31 + k, wet=0.0, vein=0.35, speckle=0.55, relief=0.8))
    p.hide_render = True
    protos.append(p)
cairn_xy = [(CAIRNS[n]["root"].location.x, CAIRNS[n]["root"].location.y, CAIRNS[n]["scale"]) for n in CAIRNS]
placed = 0
tries = 0
while placed < 96 and tries < 4000:
    tries += 1
    if placed < 54:
        y = rng.uniform(REST_Y - L_PATH - 0.35, 0.35)
    else:
        y = rng.uniform(REST_Y - 0.95, 0.45)
    cx = float(path_x(y))
    side = -1 if rng.random() < 0.5 else 1
    off = side * (0.045 + rng.gamma(2.0, 0.16))
    x = cx + off
    if any((x - px) ** 2 + (y - py) ** 2 < (0.13 * ps + 0.025) ** 2 for px, py, ps in cairn_xy):
        continue
    r = float(rng.uniform(0.006, 0.023) * (1.35 if rng.random() < 0.15 else 1.0))
    proto = protos[placed % 5]
    s = link(bpy.data.objects.new("pebble", proto.data))
    s.scale = (r, r * float(rng.uniform(0.76, 1.05)), r * float(rng.uniform(0.42, 0.7)))
    s.location = (x, y, float(ground_h(x, y)) + s.scale.z * 0.72)
    s.rotation_euler = (float(rng.uniform(-0.22, 0.22)), float(rng.uniform(-0.22, 0.22)), float(rng.uniform(0, 6.28)))
    placed += 1
print("PEBBLES", placed)

# ---------------------------------------------------------------- soft overcast from the upper left, depth fog to one flat colour
FOG = hexcol("#B9C1BE")
fogged = set()


def fog_into(mat, start=0.35, depth=3.3):
    """Mix a material to flat fog emission by camera distance. Cheap, exact, and the fog never casts a shadow."""
    if mat.name in fogged or mat.node_tree is None:
        return
    nt = mat.node_tree
    bsdf = next((n for n in nt.nodes if n.type == "BSDF_PRINCIPLED"), None)
    out = next((n for n in nt.nodes if n.type == "OUTPUT_MATERIAL"), None)
    if bsdf is None or out is None:
        return
    cd = nt.nodes.new("ShaderNodeCameraData")
    mr = nt.nodes.new("ShaderNodeMapRange")
    mr.clamp = True
    mr.inputs["From Min"].default_value = start
    mr.inputs["From Max"].default_value = depth
    mr.inputs["To Min"].default_value = 0.0
    mr.inputs["To Max"].default_value = 1.0
    nt.links.new(cd.outputs["View Distance"], mr.inputs["Value"])
    em = nt.nodes.new("ShaderNodeEmission")
    em.inputs["Color"].default_value = FOG
    em.inputs["Strength"].default_value = 1.0
    mx = nt.nodes.new("ShaderNodeMixShader")
    nt.links.new(mr.outputs[0], mx.inputs[0])
    nt.links.new(bsdf.outputs[0], mx.inputs[1])
    nt.links.new(em.outputs[0], mx.inputs[2])
    nt.links.new(mx.outputs[0], out.inputs["Surface"])
    fogged.add(mat.name)


for mat in bpy.data.materials:
    fog_into(mat)

# world: camera rays see the flat fog with a soft lighter zone up left; lighting is soft cool overcast
w = world(sc, (0.70, 0.80, 0.90, 1.0), 0.80)
nt = w.node_tree
for n in list(nt.nodes):
    if n.type == "BACKGROUND":
        nt.nodes.remove(n)
outw = next(n for n in nt.nodes if n.type == "OUTPUT_WORLD")
light_bg = nt.nodes.new("ShaderNodeBackground")
light_bg.inputs[0].default_value = (0.70, 0.80, 0.90, 1.0)
light_bg.inputs[1].default_value = 0.80
tc = nt.nodes.new("ShaderNodeTexCoord")
dot = nt.nodes.new("ShaderNodeVectorMath")
dot.operation = "DOT_PRODUCT"
nt.links.new(tc.outputs["Generated"], dot.inputs[0])
v = Vector((-0.55, 0.80, 0.25)).normalized()
dot.inputs[1].default_value = (v.x, v.y, v.z)
zone = nt.nodes.new("ShaderNodeMapRange")
zone.clamp = True
zone.inputs["From Min"].default_value = 0.82
zone.inputs["From Max"].default_value = 0.98
zone.inputs["To Min"].default_value = 0.0
zone.inputs["To Max"].default_value = 1.0
nt.links.new(dot.outputs["Value"], zone.inputs["Value"])
fogmix = nt.nodes.new("ShaderNodeMixRGB")
fogmix.blend_type = "MIX"
fogmix.inputs[1].default_value = FOG
fogmix.inputs[2].default_value = hexcol("#D0D7D4")
nt.links.new(zone.outputs[0], fogmix.inputs[0])
fog_bg = nt.nodes.new("ShaderNodeBackground")
fog_bg.inputs[1].default_value = 1.0
nt.links.new(fogmix.outputs[0], fog_bg.inputs[0])
lp = nt.nodes.new("ShaderNodeLightPath")
pick = nt.nodes.new("ShaderNodeMixShader")
nt.links.new(lp.outputs["Is Camera Ray"], pick.inputs[0])
nt.links.new(light_bg.outputs[0], pick.inputs[1])
nt.links.new(fog_bg.outputs[0], pick.inputs[2])
nt.links.new(pick.outputs[0], outw.inputs["Surface"])

sun_light((-0.55, -0.45, 0.78), 2.4, angle=32.0, color=(1.0, 0.975, 0.94))

# ---------------------------------------------------------------- side file: where each label belongs in frame
def side():
    w, h = size(sc)
    M = np.array(cam.matrix_world.inverted())
    f = cam.data.lens / cam.data.sensor_width * max(w, h)
    margin = 24.0
    rows = []
    for i in range(4):
        rec = CAIRNS[NAMES[i]]
        pts = rec["pts"]
        c = pts @ M[:3, :3].T + M[:3, 3]
        front = c[:, 2] < -0.03
        x = y = w * 0.5
        s = 0.0
        visible = False
        if front.mean() > 0.15:
            p = np.stack([w / 2 + f * c[front, 0] / (-c[front, 2]), h / 2 - f * c[front, 1] / (-c[front, 2])], -1)
            l, t, r, b = p[:, 0].min(), p[:, 1].min(), p[:, 0].max(), p[:, 1].max()
            s = float(np.clip((b - t) / (TALL_FRAC * h), 0.0, 1.15))
            px_size = 104.0 * s
            width = TEXT_EM[rec["text"]] * px_size
            gap = 15.0 * s
            mid = (t + b) / 2.0
            y = mid + 0.10 * px_size
            if rec["side"] > 0:
                x = r + gap
            else:
                x = l - gap - width
            x = max(margin, min(x, w - margin - width))
            y = max(px_size * 0.76 + margin, min(y, h - margin - px_size * 0.60))
            root_pt = np.array(rec["root"].location) + (0, 0, 0.057 * rec["scale"])
            cc = root_pt @ M[:3, :3].T + M[:3, 3]
            centre_depth = float(cc[2])
            cx = w / 2 + f * cc[0] / max(-cc[2], 1e-3)
            visible = bool(s > 0.24 and centre_depth < -0.10 and r > 8 and l < w - 8 and b > 8 and t < h - 8 and 0 <= cx <= w)
        rows.append({"id": i, "x": round(float(x), 1), "y": round(float(y), 1), "scale": round(s, 3), "visible": visible})
    return {"cairns": rows}


TEXTS = ["No annual plan", "One database", "Support on Fridays", "Keep the old API"]
for i, name in NAMES.items():
    CAIRNS[name]["text"] = TEXTS[i]

if __name__ == "__main__":
    run(sc, "trail", a, LAST + 1, side, hold=STILL)
