"""One shot: the button at the end. A ball with a play sign on it rolls across the frame, stops with the sign the right way up, and is
pressed. Transparent, with its shadow on the wall behind it.

    npm run 3d -- dot ball --still 60 --samples 64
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
cycles(sc, samples=96, transparent=True, bounces=8, blur=0.5, view="Standard")
E = events("name")
PI = math.pi

# the same four numbers as BALL in shots/Name.tsx; 100 pixels of the frame are one unit at the wall
R, X0, X1, Y = 0.88, (236 - 960) / 100, (1688 - 960) / 100, (540 - 418) / 100


def mat(name, **v):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    for k, x in v.items():
        b.inputs[k.replace("_", " ")].default_value = x
    return m


BALL = mat("ball", Base_Color=hexcol("#FF5206"), Roughness=0.38, Specular_IOR_Level=0.3, Coat_Weight=1.0, Coat_IOR=1.5, Coat_Roughness=0.0, Emission_Color=hexcol("#FF4B12"), Emission_Strength=0.24)
SIGN = mat("sign", Base_Color=(0.95, 0.95, 0.95, 1), Roughness=0.3, Coat_Weight=0.4, Coat_Roughness=0.08, Emission_Color=(1, 1, 1, 1), Emission_Strength=0.34)

bpy.ops.mesh.primitive_uv_sphere_add(segments=160, ring_count=80, radius=R)
ball = bpy.context.object
bpy.ops.object.shade_smooth()
assign(ball, BALL)


def triangle(size):
    """The play sign of kit.tsx: a triangle with soft corners, pointing right."""
    r = size * 0.2
    pts = []
    for a0 in (0, 2 * PI / 3, 4 * PI / 3):
        ox, oy = (size - 2 * r) * math.cos(a0), (size - 2 * r) * math.sin(a0)
        pts += [(ox + r * math.cos(a0 - PI / 3 + 2 * PI / 3 * k / 16), oy + r * math.sin(a0 - PI / 3 + 2 * PI / 3 * k / 16)) for k in range(17)]
    dense = []
    for (x0, y0), (x1, y1) in zip(pts, pts[1:] + pts[:1]):
        n = max(1, int(math.hypot(x1 - x0, y1 - y0) / 0.02))
        dense += [(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n) for k in range(n)]
    return dense


# the sign lies on the ball like a pad: rings of the same outline, pushed out to the surface, with a round edge
edge = triangle(R * 0.56)
levels = [(1.0, -0.03), (1.0, 0.012), (0.985, 0.03), (0.955, 0.042), (0.91, 0.047)] + [(s, 0.047) for s in np.linspace(0.8, 0.02, 14)]
vs, fs = [], []
for s, up in levels:
    for x, z in edge:
        x, z = x * s + 0.03, z * s
        k = (R + up) / math.sqrt(x * x + z * z + (R * R - x * x - z * z))
        vs.append((x * k, -math.sqrt(R * R - x * x - z * z) * k, z * k))
n = len(edge)
for i in range(len(levels) - 1):
    for k in range(n):
        j = (k + 1) % n
        fs.append((i * n + k, i * n + j, (i + 1) * n + j, (i + 1) * n + k))
fs.append(tuple((len(levels) - 1) * n + k for k in range(n)))
sign = mesh("sign", vs, fs)
bpy.context.view_layer.objects.active = sign
sign.select_set(True)
sign.data.polygons.foreach_set("use_smooth", np.ones(len(sign.data.polygons), bool))
assign(sign, SIGN)
sign.parent = ball

wall = plane((60, 40), loc=(0, 1.35, 0), rot=(PI / 2, 0, 0), name="wall")
wall.is_shadow_catcher = True

world(sc, (0.96, 0.95, 0.93, 1), 0.4)
window = area_light((-7, -13, 15), (1, 0, 0), 2500, 11, 9, (1.0, 0.98, 0.95), name="window")
window.visible_glossy = False
# lacquer is what it reflects: one clean soft box beside the sign, and a warm strip that draws the far edge. Neither casts a shadow
box = area_light((-11, 1.5, 17), (0, 0, 1), 3400, 17.0, 9.0, (1.0, 1.0, 1.0), name="box")
strip = area_light((15, 4, -10), (0, 0, 1), 700, 7.0, 16, (1.0, 0.72, 0.55), name="strip")
for extra in (box, strip):
    extra.data.use_shadow = False
    extra.visible_diffuse = False

LENS = 60
cam = camera(lens=LENS, loc=(0, -19.2 * LENS / 36, 0), target=(0, 0, 0))

TURNS = (X1 - X0) / R


def pose(t):
    u = min(1.0, max(0.0, (t - E["roll"]) / (E["stop"] - E["roll"])))
    k = u * u * u * (u * (6 * u - 15) + 10)
    # it goes a little past, and rocks back into its place
    rock = 0.0 if t < E["stop"] - 5 else 0.075 * math.exp(-(t - E["stop"] + 5) / 5.0) * math.sin((t - E["stop"] + 5) / 9.0 * PI)
    x = X0 + (X1 - X0) * k + rock
    down = 0.0
    for at in (E["press"], E["last"]):
        d = t - at
        if -3 <= d <= 14:
            down += (1 - math.cos(PI * (d + 3) / 3)) / 2 if d < 0 else math.exp(-d / 3.2)
    return x, (x - X0) / R - TURNS, (1 - k) * math.radians(58), down


for t in steps(E["last"] + 14):
    x, turn, yaw, down = pose(float(t))
    ball.location = (x, 0.55 * down, Y)
    ball.rotation_mode = "QUATERNION"
    face = -math.atan2(x, 19.2 * LENS / 36)  # the sign looks into the lens wherever the ball is
    q = Matrix.Rotation(yaw + face, 4, "Z") @ Matrix.Rotation(turn, 4, "Y")
    ball.rotation_quaternion = q.to_quaternion()
    ball.scale = (1 - 0.07 * down,) * 3
    for ch in ("location", "rotation_quaternion", "scale"):
        ball.keyframe_insert(ch, frame=t + 1)
linear(ball)


def where():
    t = sc.frame_current + sc.frame_subframe - 1
    p = ball.evaluated_get(bpy.context.evaluated_depsgraph_get()).matrix_world.translation.copy()
    q = project(sc, cam, [p, p])[0]
    return {"ball": [round(float(q[0]), 2), round(float(q[1]), 2), 88], "turn": round(pose(t)[1], 4)}


run(sc, "ball", a, E["last"] + 14, where, same=[(0, E["roll"]), (E["press"] + 15, E["last"] - 4)])
