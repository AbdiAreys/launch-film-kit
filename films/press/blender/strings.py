"""One shot: six strings over a sound hole that is the O in the song's name. It starts down among the strings, swings up to
look straight down on the first strum, and the pick, which is the play mark, plays the line the score plays.

    blender -b --factory-startup -P films/press/blender/strings.py -- --pct 50 --samples 32
"""
import os
import sys

sys.path[:0] = [os.path.dirname(os.path.abspath(__file__)), os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..", "tools", "blender")]
import common
from common import *

common.film(__file__)
from props import *

a = args()
LAST = 144
# (frame, strings from low to high, +1 down or -1 up): the same line is written in films/press/sound/score.py
STRUMS = [(12, 1), (24, -1), (72, -1), (84, 1), (96, -1)]
PICKED = [(36 + 3 * k, s) for k, s in enumerate((0, 3, 4, 5, 4, 3, 1, 3, 0, 4, 5, 4))]
OUT = 120
sc = reset()
cycles(sc, samples=72, bounces=8, blur=0.7)
GAP, HOLE, HX = 0.40, 1.02, -1.42
SY = [-(2.5 - i) * GAP * -1 for i in range(6)]  # low string at the top of the frame, as the player sees it
SZ = 0.34

# ---------------------------------------------------------------- the body
top = plane(1, (0, 0, -0.06))
top.scale = (16, 10, 1)
bpy.context.view_layer.objects.active = top
top.select_set(True)
bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
sol = top.modifiers.new("t", "SOLIDIFY")
sol.thickness, sol.offset = 0.09, -1
ring_ = [(HX + HOLE * math.cos(2 * PI * k / 128), HOLE * math.sin(2 * PI * k / 128)) for k in range(128)]
cut = prism("cut", ring_, -1, 1)
cut.hide_render = True
bo = top.modifiers.new("b", "BOOLEAN")
bo.operation, bo.object = "DIFFERENCE", cut
wood = surface("wood", "oak_veneer_01", 0.13, 0.0, 0.5, tint="#1FB4F5", gain=2.0, Roughness=0.5)
assign(top, wood)
inside = plane(9, (0, 0, -1.7))
assign(inside, surface("inside", "oak_veneer_01", 0.3, 0, 0.6, Roughness=0.8))
for k in range(-3, 4):  # braces, seen through the hole
    br = prism("brace", [(-0.07, -4), (0.07, -4), (0.07, 4), (-0.07, 4)], -1.7, -1.4)
    br.location.x = HX + k * 0.72 + 0.3
    br.rotation_euler.z = 0.12
    assign(br, inside.data.materials[0])
cream, ct, cb = mat("paint", Base_Color=hexcol("#FFF0D6"), Roughness=0.42, Coat_Weight=0.4)
black, *_ = mat("ebony", Base_Color=(0.012, 0.010, 0.009, 1), Roughness=0.3)


def band(r0, r1, m, z):
    n = 160
    vs = [(HX + r * math.cos(2 * PI * k / n), r * math.sin(2 * PI * k / n), z) for r in (r0, r1) for k in range(n)]
    ob = mesh("band", vs, [(k, (k + 1) % n, n + (k + 1) % n, n + k) for k in range(n)])
    return assign(ob, m)


band(1.00, 1.06, black, -0.0565)
band(1.06, 1.40, cream, -0.057)
band(1.40, 1.44, black, -0.0565)
n = 44
for k in range(n):  # the rosette: small play marks run round the hole
    o = prism("tick", [(x * 0.058, y * 0.058) for x, y in mark_points(2.0, 0.05, 3)], -0.058, -0.0535)
    an = 2 * PI * k / n
    o.location = (HX + 1.23 * math.cos(an), 1.23 * math.sin(an), 0)
    o.rotation_euler = (0, 0, an + PI / 2)
    assign(o, black if k % 2 else surface("r", "rosewood_veneer1", 1, 0, 0.3, Roughness=0.3) if False else black)
font = bpy.data.fonts.load(os.path.join(common.REPO, "out/press/fonts/alfa.ttf"))
for ch, x, w in (("L", -4.55, 1.52), ("U", 0.18, 1.98), ("D", 2.36, 1.98)):
    cu = bpy.data.curves.new(ch, "FONT")
    cu.body, cu.font, cu.size = ch, font, 1
    ob = link(bpy.data.objects.new("L" + ch, cu))
    bpy.context.view_layer.update()
    (x0, y0, _), (x1, y1, _) = ob.bound_box[0], ob.bound_box[6]
    sx, sy = w / (x1 - x0), 2.88 / (y1 - y0)
    ob.scale = (sx, sy, 1)
    ob.location = (x - x0 * sx, -1.44 - y0 * sy, -0.057)
    pm, pt_, pb_ = mat("paint " + ch, Roughness=0.42, Coat_Weight=0.4)
    # every stroke across the strings turns the letters over to other colours
    shades = [hexcol(c) for c in {"L": ("#FFF0D6", "#FFD21F", "#FF4F9A", "#FFF0D6", "#FFD21F", "#FFF0D6"), "U": ("#FFF0D6", "#FF4F9A", "#FF6A13", "#FFD21F", "#FFF0D6", "#FF4F9A"), "D": ("#FFF0D6", "#FF6A13", "#FFD21F", "#FF4F9A", "#FF6A13", "#FFD21F")}[ch]]
    sock = pb_.inputs["Base Color"]
    for t in steps(LAST):
        c = shades[0]
        for (f, _), nxt in zip(STRUMS, shades[1:]):
            c = mix(c, nxt, ease_in_out(ramp(float(t), f - 1, f + 4), 2))
        sock.default_value = (*c[:3], 1)
        sock.keyframe_insert("default_value", frame=t + 1)
    linear(pt_)
    assign(ob, pm)

# ---------------------------------------------------------------- the strings
L, NX, NR = 13.0, 420, 10
hits = [[] for _ in range(6)]  # (frame, how hard, which way)
for f, d in STRUMS:
    for i in range(6):
        hits[i].append((f + 0.55 * (i if d > 0 else 5 - i), 0.105, d))
for f, i in PICKED:
    hits[i].append((f, 0.12, -1 if i % 2 else 1))
hits[2].append((0, 0.10, 1))  # the line that arrives from the last shot is still ringing
PERIOD = (3.7, 3.4, 3.1, 2.8, 2.6, 2.4)
bronze, bt, bb = mat("bronze", Base_Color=hexcol("#FFBE6E"), Metallic=1.0, Roughness=0.26)
wv, tc, bp = (bt.nodes.new("ShaderNode" + k) for k in ("TexWave", "UVMap", "Bump"))
wv.wave_type, wv.bands_direction, wv.wave_profile = "BANDS", "X", "SIN"
wv.inputs["Scale"].default_value = 105
bp.inputs["Strength"].default_value, bp.inputs["Distance"].default_value = 0.9, 0.02
bt.links.new(tc.outputs[0], wv.inputs[0]); bt.links.new(wv.outputs[0], bp.inputs["Height"]); bt.links.new(bp.outputs[0], bb.inputs["Normal"])
steel, *_ = mat("steel", Base_Color=(0.86, 0.87, 0.88, 1), Metallic=1.0, Roughness=0.14)
RAD = (0.043, 0.036, 0.030, 0.024, 0.017, 0.014)
X = np.linspace(-L / 2, L / 2, NX)


def offset(i, t):
    y = np.zeros(NX)
    past = [h for h in hits[i] if h[0] <= t]
    if past:
        f, amp, d = past[-1]
        g = t - f
        w = amp * math.exp(-g / 17)
        y = d * w * (np.sin(PI * (X / L + 0.5)) * math.cos(2 * PI * g / PERIOD[i]) + 0.45 * np.sin(3 * PI * (X / L + 0.5)) * math.cos(2 * PI * g * 2.6 / PERIOD[i]) * math.exp(-g / 9))
    return y


def string(i):
    an = np.arange(NR) / NR * 2 * PI
    r = RAD[i]

    def shape(t):
        y = SY[i] + offset(i, t)
        P = np.zeros((NX, NR, 3))
        P[..., 0] = X[:, None]
        P[..., 1] = y[:, None] + r * np.cos(an)
        P[..., 2] = SZ + r * np.sin(an)
        return P.reshape(-1, 3)
    fs = [(k * NR + j, k * NR + (j + 1) % NR, (k + 1) * NR + (j + 1) % NR, (k + 1) * NR + j) for k in range(NX - 1) for j in range(NR)]
    ob = mesh(f"string{i}", shape(-1).tolist(), fs)
    uv = ob.data.uv_layers.new(name="UVMap")
    for p in ob.data.polygons:
        for li in p.loop_indices:
            c = ob.data.vertices[ob.data.loops[li].vertex_index].co
            uv.data[li].uv = (c.x, 0)
    assign(ob, bronze if i < 4 else steel)
    bake_shape(ob, shape, LAST)


for i in range(6):
    string(i)

# ---------------------------------------------------------------- the pick
pick = prism("pick", mark_points(1.62, 0.20), -0.03, 0.03, bevel=0.022, segments=4)
assign(pick, tortoiseshell(0.14))  # the same piece the next shot opens on, which is 0.17 thick to its face and not 0.03
PX = 1.62


def where(t):
    """The pick's middle and turn: it works in from the right, crosses the strings, hops between them, and at the end is thrown up."""
    marks = [(0, 3.3, 2.6, 0.9), (7, PX, 1.9, 0.62)]
    for f, d in STRUMS:
        marks += [(f - 3, PX, 1.9 * d, 0.60), (f + 4, PX, -1.85 * d, 0.52)]
    y_up = lambda s: SY[s] + 0.20
    for f, s in PICKED:
        marks += [(f - 0.75, PX, y_up(s) - 0.76 + 0.10, 0.52), (f + 0.75, PX, y_up(s) - 0.76 - 0.18, 0.50)]
    marks.sort()
    for (f0, x0, y0, z0), (f1, x1, y1, z1) in zip(marks, marks[1:]):
        if f0 <= t <= f1:
            u = (t - f0) / (f1 - f0)
            e = u * u * (3 - 2 * u)
            return x0 + (x1 - x0) * e, y0 + (y1 - y0) * e, z0 + (z1 - z0) * e + 0.16 * math.sin(PI * u) * min(1, (f1 - f0) / 8)
    return marks[-1][1:] if t > marks[-1][0] else marks[0][1:]


def pose(t):
    x, y, z = where(min(t, OUT - 8))
    v = (where(min(t, OUT - 8) + 0.5)[1] - where(min(t, OUT - 8) - 0.5)[1])
    lean = max(-0.75, min(0.75, v * 1.1))
    rx, ry, rz = 0.18 + lean, 0.10, 0.0
    go_ = ramp(t, OUT - 8, LAST)
    if go_ > 0:
        e, up = ease_in_out(ramp(t, OUT - 8, OUT + 6), 2), ease_in_out(ramp(t, OUT - 2, LAST - 1), 1.35)
        x, y = x * (1 - e) - 0.1 * e, y * (1 - e)  # the middle of the lens is at -0.1
        # it comes up to the lens so that it grows by the same share every frame: at an even speed it would jump at the end
        far = 13.75 - (z + 0.4 * e)
        z = 13.75 - far * (0.95 / far) ** up
        rx, ry, rz = rx * (1 - e) + 2 * PI * ease_in_out(ramp(t, OUT - 8, OUT + 11), 1.2), ry * (1 - e), 0
    return (x, y, z), (rx, ry, rz)


bake(pick, pose, LAST)

# ---------------------------------------------------------------- light and camera
world(sc, (1.0, 0.93, 0.85, 1), 0.60)
sun_ = sun_light((-0.45, 0.75, 0.95), 3.6, angle=1.6, color=(1.0, 0.93, 0.82))
sun_.visible_glossy = False
for l_ in (area_light((4, -3, 5), (0, 0, 0), 190, size=1.2, size_y=6, color=(1, 0.96, 0.9)),):
    l_.visible_glossy = False
cam = camera(lens=50, loc=(0, 0, 8), target=(0, 0, 0), fstop=2.0, focus=(0, 0, 0))
cam.rotation_mode = "QUATERNION"
from mathutils import Matrix

for t in steps(LAST):
    t = float(t)
    u = ease_in_out(ramp(t, 3, 17), 2.4)
    el_ = math.radians(20 + 70 * u)
    d = 2.15 + 11.6 * u
    look = Vector((-1.2 * (1 - u) - 0.1 * u, SY[2] * (1 - u), SZ * (1 - u)))
    p = look + Vector((0, -math.cos(el_), math.sin(el_))) * d
    z = (p - look).normalized()
    up = Vector((0, math.sin(el_), math.cos(el_)))
    x_ = up.cross(z).normalized()
    cam.location, cam.rotation_quaternion = p, Matrix((x_, z.cross(x_), z)).transposed().to_quaternion()
    cam.data.dof.focus_distance = d - SZ * u
    cam.data.dof.aperture_fstop = 2.2 + 3 * u
    for path in ("location", "rotation_quaternion"):
        cam.keyframe_insert(path, frame=t + 1)
    cam.data.keyframe_insert("dof.focus_distance", frame=t + 1)
    cam.data.keyframe_insert("dof.aperture_fstop", frame=t + 1)
linear(cam)
linear(cam.data)
run(sc, "strings", a, LAST)
