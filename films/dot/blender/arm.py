"""One shot: the robot arm that the slider has turned into. It holds the ball, swings it past the lens and sets it into the gap in its own
name. Transparent, with its shadow on the wall behind it.

    npm run 3d -- dot arm --still 50 --samples 48
"""
import math
import os
import sys

sys.path[:0] = [os.path.dirname(os.path.abspath(__file__)), os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..", "tools", "blender")]
import common
from common import *

common.film(__file__)
a = args()
sc = reset()
cycles(sc, samples=96, transparent=True, bounces=8, blur=0.6, view="Standard")
E = events("elbow")
FRAMES = 124
PI = math.pi

# 100 pixels of the frame are one unit at the wall where y = 0
U = lambda x, y: ((x - 960) / 100, (540 - y) / 100)
S = U(1600, 760)
L1, L2 = 5.6, 5.0
HAND = 1.7  # from the wrist down to the middle of the ball
R = 0.96
GAP = U(905, 790)
HOLD = U(905, 480)


def mat(name, **v):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    for k, x in v.items():
        b.inputs[k.replace("_", " ")].default_value = x
    return m


SHELL = mat("shell", Base_Color=(0.92, 0.92, 0.92, 1), Roughness=0.34, Coat_Weight=0.35, Coat_Roughness=0.12)
DARK = mat("dark", Base_Color=(0.012, 0.013, 0.018, 1), Roughness=0.42, Coat_Weight=0.2)
STEEL = mat("steel", Base_Color=(0.75, 0.77, 0.8, 1), Metallic=1.0, Roughness=0.22)
RUBBER = mat("rubber", Base_Color=(0.02, 0.02, 0.024, 1), Roughness=0.75)
BALL = mat("ball", Base_Color=hexcol("#FA4108"), Roughness=0.45, Specular_IOR_Level=0.15, Coat_Weight=0.5, Coat_Roughness=0.03, Emission_Color=hexcol("#FF4B12"), Emission_Strength=0.2)


def disc(name, r, y0, y1, m, bevel=0.05, seg=96, parent=None):
    """A round part whose axis is the joint's: across the arm, along y."""
    ob = prism(name, [(r * math.cos(2 * PI * k / seg), r * math.sin(2 * PI * k / seg)) for k in range(seg)], y0, y1, plane="XZ", bevel=bevel, segments=5)
    assign(ob, m)
    if parent:
        ob.parent = parent
    return ob


def bone(name, length, r0, r1, half, m, bevel, grow=0.0, y=0.0, trim=(0.0, 0.0)):
    """The side of a link: two circles of different size and the straight lines that touch both. It lies along +x from the joint."""
    x0, x1 = trim[0], length - trim[1]
    d = x1 - x0
    lean = math.asin((r0 - r1) / d)
    pts = []
    for k in range(33):
        t = PI / 2 - lean + (PI + 2 * lean) * k / 32
        pts.append((x0 + (r0 + grow) * math.cos(t), (r0 + grow) * math.sin(t)))
    for k in range(33):
        t = -PI / 2 - lean + (PI + 2 * lean) * k / 32
        pts.append((x1 + (r1 + grow) * math.cos(t), (r1 + grow) * math.sin(t)))
    # keep the outline convex and in order round its middle
    cx = (x0 + x1) / 2
    pts.sort(key=lambda p: math.atan2(p[1], (p[0] - cx) / max(1.0, d / 2)))
    ob = prism(name, pts, y - half, y + half, plane="XZ", bevel=bevel, segments=6)
    return assign(ob, m)


def empty(name, parent=None, loc=(0, 0, 0)):
    o = link(bpy.data.objects.new(name, None))
    o.parent = parent
    o.location = loc
    return o


def screws(parent, r, y, n=6, size=0.055):
    for k in range(n):
        t = 2 * PI * k / n + 0.3
        s = disc("screw", size, y - 0.02, y + 0.02, STEEL, bevel=0.012, seg=24, parent=parent)
        s.location = (r * math.cos(t), 0, r * math.sin(t))


# ---------------------------------------------------------------- the arm: turntable, shoulder, elbow, wrist, hand
turn = empty("turn", loc=(S[0], 0, S[1]))
shoulder = empty("shoulder", turn)
elbow = empty("elbow", shoulder)
elbow.location = (L1, 0, 0)
wrist = empty("wrist", turn)  # the hand hangs straight down whatever the arm does

post = []
for r, z in [(0.0, 0.42), (0.52, 0.42), (0.8, 0.2), (0.92, -0.25), (0.96, -1.2), (1.35, -1.34), (1.42, -1.46), (1.42, -4.2), (0.0, -4.2)]:
    post.append((r, z))
seg = 96
verts_, faces_ = [], []
for r, z in post:
    for k in range(seg):
        verts_.append((max(r, 0.001) * math.cos(2 * PI * k / seg), max(r, 0.001) * math.sin(2 * PI * k / seg), z))
for i in range(len(post) - 1):
    for k in range(seg):
        j = (k + 1) % seg
        faces_.append((i * seg + k, i * seg + j, (i + 1) * seg + j, (i + 1) * seg + k))
column = mesh("column", verts_, faces_)
add_bevel(column, 0.05)
assign(column, SHELL)
column.parent = turn
collar = disc("collar", 1.0, -0.001, 0.001, DARK)
bpy.data.objects.remove(collar)
band = prism("band", [(1.445 * math.cos(2 * PI * k / seg), 1.445 * math.sin(2 * PI * k / seg)) for k in range(seg)], -1.9, -1.72, plane="XY", bevel=0.02)
assign(band, DARK).parent = turn

upper = bone("upper", L1, 0.74, 0.6, 0.46, SHELL, 0.16)
upper.parent = shoulder
slot = bone("slot", L1, 0.3, 0.22, 0.475, DARK, 0.03, trim=(1.25, 1.1))
slot.parent = shoulder
for y0, y1 in ((-1.1, -0.4), (0.4, 1.1)):
    disc("sj", 0.62, y0, y1, DARK, 0.06, parent=shoulder)
    disc("sk", 0.4, y0 - 0.05 if y0 < 0 else y0, y1 if y0 < 0 else y1 + 0.05, SHELL, 0.05, parent=shoulder)
screws(shoulder, 0.51, -1.105)

fore = bone("fore", L2, 0.56, 0.42, 0.34, SHELL, 0.13)
fore.parent = elbow
slot2 = bone("slot2", L2, 0.2, 0.15, 0.355, DARK, 0.03, trim=(1.1, 0.9))
slot2.parent = elbow
for y0, y1 in ((-0.66, -0.3), (0.3, 0.66)):
    disc("ej", 0.52, y0, y1, DARK, 0.06, parent=elbow)
    disc("ek", 0.32, y0 - 0.05 if y0 < 0 else y0, y1 if y0 < 0 else y1 + 0.05, STEEL, 0.04, parent=elbow)
screws(elbow, 0.42, -0.665, 6, 0.045)

for y0, y1 in ((-0.52, -0.3), (0.3, 0.52)):
    disc("wj", 0.4, y0, y1, DARK, 0.05, parent=wrist)
disc("wk", 0.22, -0.56, -0.5, SHELL, 0.03, parent=wrist)
neck = prism("neck", [(0.3 * math.cos(2 * PI * k / 64), 0.3 * math.sin(2 * PI * k / 64)) for k in range(64)], -0.62, 0.0, plane="XY", bevel=0.02)
assign(neck, STEEL).parent = wrist
palm = prism("palm", rounded_rect(1.5, 0.42, 0.16, 12), -0.42, 0.42, plane="XZ", bevel=0.1, segments=6)
palm.location = (0, 0, -0.72)
assign(palm, SHELL).parent = wrist
stripe = prism("stripe", rounded_rect(0.7, 0.1, 0.05, 8), -0.43, -0.4, plane="XZ", bevel=0.01)
stripe.location = (0, 0, -0.72)
assign(stripe, DARK).parent = wrist

fingers = []
for d in (-1, 1):
    f = empty("finger", wrist, (d * 0.62, 0, -0.78))
    out, inn = [], []
    for k in range(25):  # a claw that follows the ball
        t = k / 24
        ang = math.radians(62 - 100 * t)
        ro, ri = R + 0.40 - 0.10 * t, R + 0.15
        out.append((d * ro * math.cos(ang), ro * math.sin(ang)))
        inn.append((d * ri * math.cos(ang), ri * math.sin(ang)))
    pts = [(x - d * 0.62, z - HAND + 0.78) for x, z in out + inn[::-1]]
    if d > 0:
        pts = pts[::-1]
    c = prism("claw", pts, -0.26, 0.26, plane="XZ", bevel=0.05, segments=4)
    assign(c, SHELL).parent = f
    pad = []
    for k in range(13):
        ang = math.radians(8 - 44 * k / 12)
        pad.append((d * (R + 0.16) * math.cos(ang), (R + 0.16) * math.sin(ang)))
    for k in range(12, -1, -1):
        ang = math.radians(8 - 44 * k / 12)
        pad.append((d * (R + 0.02) * math.cos(ang), (R + 0.02) * math.sin(ang)))
    pts = [(x - d * 0.62, z - HAND + 0.78) for x, z in pad]
    if d > 0:
        pts = pts[::-1]
    p = prism("pad", pts, -0.22, 0.22, plane="XZ", bevel=0.02, segments=3)
    assign(p, RUBBER).parent = f
    k = disc("fk", 0.2, -0.36, 0.36, DARK, 0.04, parent=f)
    fingers.append((f, d))

bpy.ops.mesh.primitive_uv_sphere_add(segments=128, ring_count=64, radius=R)
ball = bpy.context.object
bpy.ops.object.shade_smooth()
assign(ball, BALL)

# ---------------------------------------------------------------- the wall takes the shadow, and nothing else
wall = plane((60, 40), loc=(0, 2.3, 0), rot=(PI / 2, 0, 0), name="wall")
wall.is_shadow_catcher = True

# ---------------------------------------------------------------- light: a big window from the left, a cool edge from the right
world(sc, (0.42, 0.5, 1.0, 1), 0.5)
area_light((-9, -13, 11), (1, 0, 0), 2900, 8, 6, (1.0, 0.97, 0.93), name="window")
area_light((13, -5, 7), (5, 0, 0), 900, 2.2, 9, (0.82, 0.88, 1.0), name="edge")
area_light((2, -14, -5), (2, 0, 0), 700, 10, 5, (0.88, 0.92, 1.0), name="fill")

LENS = 60
cam = camera(lens=LENS, loc=(0, -19.2 * LENS / 36, 0), target=(0, 0, 0))


# ---------------------------------------------------------------- the move
def keyed(t, keys, p=3):
    if t <= keys[0][0]:
        return keys[0][1]
    for (t0, v0), (t1, v1) in zip(keys, keys[1:]):
        if t <= t1:
            u = (t - t0) / (t1 - t0)
            u = u * u * u * (u * (6 * u - 15) + 10)
            return v0 + (v1 - v0) * u
    return keys[-1][1]


SW, PL, OP = E["swing"], E["place"], E["open"]
over = U(905, 600)


def pose(t):
    """Where the hand's ball is in the arm's own plane, how far the turntable has gone, and how far the hand is open."""
    x = keyed(t, [(SW, HOLD[0]), (SW + 14, HOLD[0] + 1.5), (PL - 10, GAP[0]), (PL, GAP[0]), (OP + 2, GAP[0]), (OP + 18, GAP[0] + 1.9)])
    z = keyed(t, [(SW - 6, HOLD[1]), (SW + 1, HOLD[1] - 0.35), (SW + 15, HOLD[1] + 1.35), (PL - 9, HOLD[1] - 0.3), (PL, GAP[1]), (OP + 1, GAP[1]), (OP + 18, HOLD[1] + 0.9)])
    yaw = keyed(t, [(SW, 0.0), (SW + 15, 62.0), (PL - 7, 0.0), (OP + 4, 0.0), (OP + 20, 9.0)])
    grip = keyed(t, [(OP - 1, 0.0), (OP + 4, 1.0)])
    return x, z, math.radians(yaw), grip


def reach(x, z):
    """The two angles that put the wrist over the ball, elbow up."""
    wx, wz = x - S[0], z + HAND - S[1]
    d = min(math.hypot(wx, wz), L1 + L2 - 0.01)
    base = math.atan2(wz, wx)
    inner = math.acos((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d))
    a1 = base - inner
    ex, ez = L1 * math.cos(a1), L1 * math.sin(a1)
    # Kept in one turn from 0 to 360 degrees: at 180, atan2 jumps to -180, and a 60 fps frame halfway between the two keys
    # would find the forearm swung right round.
    a2 = math.atan2(wz - ez, wx - ex) % (2 * PI)
    return a1, a2, wx, wz


def set_pose(t):
    x, z, yaw, grip = pose(t)
    a1, a2, wx, wz = reach(x, z)
    turn.rotation_euler = (0, 0, yaw)
    shoulder.rotation_euler = (0, -a1, 0)
    elbow.rotation_euler = (0, -(a2 - a1), 0)
    wrist.location = (wx, 0, wz)
    for f, d in fingers:
        f.rotation_euler = (0, -d * math.radians(26) * grip, 0)
    if t < OP:
        px, pz = wx, wz - HAND
        ball.location = (S[0] + px * math.cos(yaw), px * math.sin(yaw), S[1] + pz)
    else:
        ball.location = (GAP[0], 0, GAP[1])
    return a1, a2


everything = [turn, shoulder, elbow, wrist, ball] + [f for f, _ in fingers]
for t in steps(FRAMES):
    set_pose(float(t))
    for o in everything:
        o.keyframe_insert("location", frame=t + 1)
        o.keyframe_insert("rotation_euler", frame=t + 1)
for o in everything:
    linear(o)


def where():
    dg = bpy.context.evaluated_depsgraph_get()
    pos = lambda o: o.evaluated_get(dg).matrix_world.translation.copy()
    pts = [pos(turn), pos(elbow), pos(wrist), pos(ball)]
    right = cam.matrix_world.to_3x3() @ Vector((1, 0, 0))
    q = project(sc, cam, pts + [pts[3] + right * R])
    t = sc.frame_current + sc.frame_subframe - 1
    a1, a2 = reach(*pose(t)[:2])[:2]
    px = lambda p: [round(float(p[0]), 2), round(float(p[1]), 2)]
    return {"S": px(q[0]), "E": px(q[1]), "W": px(q[2]), "ball": px(q[3]) + [round(math.hypot(q[4][0] - q[3][0], q[4][1] - q[3][1]), 2)],
            "bend": round(180 - math.degrees(abs((a2 - a1 + PI) % (2 * PI) - PI)), 2), "lift": round(180 - math.degrees(a1) % 360, 2)}


run(sc, "arm", a, FRAMES, where, hold=OP + 21)
