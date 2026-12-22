"""One shot: the play button takes off from the yellow table, turns over, and the melon runs off it as chrome. It hangs beside
the name with a photo studio in its skin, and turns over once more on the last chord.

    python tools/blender/polyhaven.py public/press/textures studio_small_09:4k
    blender -b --factory-startup -P films/press/blender/chrome.py -- --pct 50 --samples 96
"""
import os
import sys

sys.path[:0] = [os.path.dirname(os.path.abspath(__file__)), os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..", "tools", "blender")]
import common
from common import *

common.film(__file__)
from props import *

a = args()
sc = reset()
cycles(sc, samples=128, bounces=8, blur=0.7)
LAST = 144
R, T = 0.15, 0.17  # the button of marks.py: how round its corners are, and half of how thick it is
FLOOD = (4, 18)  # the chrome runs over it, from its flat side to its point
RING = 8  # the table turns grey, outwards from where the button lay
AGAIN = (77, 101)  # and once more round, into the last chord

rig = link(bpy.data.objects.new("rig", None))
rig.rotation_mode = "XZY"  # it turns over about its own long axis, whichever way it points


# ---------------------------------------------------------------- the button, twice: melon, and chrome inside it
def flood(m, comes):
    """The part of a material on one side of a wet edge that crosses the button. Both sides use the same edge."""
    t = m.node_tree
    N = lambda k: t.nodes.new("ShaderNode" + k)
    tc, sep, noise, wet, gate, clear, ms, out = N("TexCoord"), N("SeparateXYZ"), N("TexNoise"), N("Math"), N("Math"), N("BsdfTransparent"), N("MixShader"), t.nodes["Material Output"]
    tc.object = rig
    noise.inputs["Scale"].default_value, noise.inputs["Detail"].default_value = 2.6, 1.0
    wet.operation = "MULTIPLY_ADD"
    wet.inputs[1].default_value = 0.75
    gate.operation = "LESS_THAN" if comes else "GREATER_THAN"
    src = out.inputs[0].links[0].from_socket
    for x, y in ((tc.outputs["Object"], sep.inputs[0]), (tc.outputs["Object"], noise.inputs["Vector"]), (noise.outputs[0], wet.inputs[0]), (sep.outputs["X"], wet.inputs[2]), (wet.outputs[0], gate.inputs[0]),
                 (gate.outputs[0], ms.inputs[0]), (clear.outputs[0], ms.inputs[1]), (src, ms.inputs[2]), (ms.outputs[0], out.inputs[0])):
        t.links.new(x, y)
    for f in steps(LAST):
        gate.inputs[1].default_value = -0.55 + 2.3 * ease_in_out(ramp(f, *FLOOD), 1.3)
        gate.inputs[1].keyframe_insert("default_value", frame=f + 1)
    linear(t)
    return m


def melon():
    m, t, b = mat("melon", Roughness=0.3, Coat_Weight=0.5)
    uv, mp = t.nodes.new("ShaderNodeUVMap"), t.nodes.new("ShaderNodeMapping")
    path = os.path.join(common.TEX, "face.jpg")
    w, h = bpy.data.images.load(path, check_existing=True).size
    mp.inputs["Scale"].default_value, mp.inputs["Location"].default_value = (0.554, 0.554 * w / h, 1), (0.18, 0.5, 0)
    t.links.new(uv.outputs[0], mp.inputs[0])
    p, bp = picture(t, path, mp.outputs[0]), t.nodes.new("ShaderNodeBump")
    bp.inputs["Strength"].default_value, bp.inputs["Distance"].default_value = 0.5, 0.02
    t.links.new(p.outputs[0], b.inputs["Base Color"])
    t.links.new(p.outputs[0], bp.inputs["Height"])
    t.links.new(bp.outputs[0], b.inputs["Normal"])
    return m


fruit = prism("fruit", mark_points(2.0, R, 12), -T, T, bevel=0.0)
add_bevel(fruit, 0.045, 5, 40)
assign(fruit, flood(melon(), False))
uv = fruit.data.uv_layers[0] if fruit.data.uv_layers else fruit.data.uv_layers.new(name="UVMap")
for p in fruit.data.polygons:
    up = p.normal.z
    for li in p.loop_indices:
        c = fruit.data.vertices[fruit.data.loops[li].vertex_index].co
        uv.data[li].uv = (c.x / 2, (c.y if up > -0.5 else -c.y) / 2) if abs(up) > 0.5 else (c.x / 2 + c.y / 2, c.z / 2)
fruit.parent = rig
pip = flood(mat("pip", Base_Color=(0.012, 0.006, 0.004, 1), Roughness=0.16, Coat_Weight=0.8)[0], False)
for x, y, turn in ((-0.30, 0.42, 0.5), (-0.38, 0.05, 0.1), (-0.28, -0.36, -0.4), (0.10, 0.16, 0.2), (0.16, -0.17, -0.2)):
    for z in (T, -T):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=14, radius=1)
        s = bpy.context.object
        for v in s.data.vertices:
            v.co.y *= 1 - 0.45 * max(0, v.co.x)
            v.co.z *= 1 - 0.45 * max(0, v.co.x)
        s.scale, s.location, s.rotation_euler = (0.066, 0.040, 0.022), (x, y, z), (0, 0, turn)
        bpy.ops.object.shade_smooth()
        assign(s, pip)
        s.parent = rig

# The chrome: a film of soap over the same triangle, blown up. Over a triangle with equal sides that shape is the product of
# the distances to the three sides, so it is exact, and there is no crease in it anywhere.
SIDES = [(math.cos(k), math.sin(k)) for k in (PI / 3, PI, 5 * PI / 3)]
IN = 1 / math.sqrt(3)
CUT = 0.034  # where it is cut off, which is what rounds the corners
soap = lambda x, y: math.prod(IN - x * n[0] - y * n[1] for n in SIDES) - CUT
AROUND, OVER = 288, 160


def rim(k):
    lo, hi = 0.0, 1.1547
    for _ in range(40):
        md = (lo + hi) / 2
        inside_ = min(IN - md * (math.cos(k) * n[0] + math.sin(k) * n[1]) for n in SIDES) > 0 and soap(md * math.cos(k), md * math.sin(k)) > 0
        lo, hi = (md, hi) if inside_ else (lo, md)
    return lo


def edge_of(pts, k):
    """How far the outline is from the middle, in one direction."""
    d = Vector((math.cos(k), math.sin(k)))
    best = 0.0
    for p, q in zip(pts, pts[1:] + pts[:1]):
        p, e = Vector(p), Vector(q) - Vector(p)
        den = d.x * e.y - d.y * e.x
        if abs(den) > 1e-9:
            along, u = (p.x * e.y - p.y * e.x) / den, (p.x * d.y - p.y * d.x) / den
            if -1e-6 <= u <= 1 + 1e-6:
                best = max(best, along)
    return best


rims = [rim(2 * PI * i / AROUND) for i in range(AROUND)]
outline = mark_points(2.0, R, 12)
cuts = [edge_of(outline, 2 * PI * i / AROUND) for i in range(AROUND)]
GROWN = 1.15  # blown up, it is as tall as the fruit was
flat_, blown = [(0, 0, T * 0.97)], [(0, 0, 0.63 * math.sqrt(soap(0, 0)))]
for j in range(1, OVER):
    side = PI * j / OVER
    for i, r in enumerate(rims):
        k, d = 2 * PI * i / AROUND, math.sin(side)
        x, y = r * d * math.cos(k), r * d * math.sin(k)
        fx, fy = cuts[i] * d * math.cos(k), cuts[i] * d * math.sin(k)
        up = 1 if side < PI / 2 else -1
        blown.append((x * GROWN, y * GROWN, up * 0.63 * math.sqrt(max(0.0, soap(x, y)))))
        e = clamp01(cuts[i] * (1 - d) / 0.045)
        flat_.append((fx * 0.985, fy * 0.985, up * T * 0.97 * math.sqrt(1 - (1 - e) ** 2)))
flat_.append((0, 0, -T * 0.97))
blown.append((0, 0, -0.63 * math.sqrt(soap(0, 0))))
ring_ = lambda j, i: 1 + (j - 1) * AROUND + i % AROUND
faces = [(0, ring_(1, i), ring_(1, i + 1)) for i in range(AROUND)]
faces += [(ring_(j, i), ring_(j + 1, i), ring_(j + 1, i + 1), ring_(j, i + 1)) for j in range(1, OVER - 1) for i in range(AROUND)]
faces += [(len(blown) - 1, ring_(OVER - 1, i + 1), ring_(OVER - 1, i)) for i in range(AROUND)]
drop = mesh("drop", flat_, faces)
steel, *_ = mat("chrome", Base_Color=(0.93, 0.94, 0.96, 1), Metallic=1.0, Roughness=0.03)
assign(drop, flood(steel, True))
drop.parent = rig
drop.shape_key_add(name="flat")
big = drop.shape_key_add(name="blown")
big.data.foreach_set("co", np.asarray(blown, np.float32).ravel())
for t in steps(LAST):
    big.value = ease_in_out(ramp(t, FLOOD[0] + 1, FLOOD[1] + 4), 1.6)
    big.keyframe_insert("value", frame=t + 1)
linear(drop.data.shape_keys)

# ---------------------------------------------------------------- how it moves
HOME = (0.86, -0.10, 0.55)


def pose(t):
    go_ = ease_in_out(ramp(t, 0, 25), 2)
    high = 1.05 * math.sin(PI * clamp01(t / 25)) ** 1.5 + 0.55 * math.sin(PI * clamp01((t - AGAIN[0]) / (AGAIN[1] - AGAIN[0]))) ** 2
    on = ramp(t, 14, 40)  # it never quite hangs still
    on = on * on * (3 - 2 * on)
    a1, a2 = math.sin(2 * PI * (t - 14) / 66), math.sin(2 * PI * (t - 20) / 90)
    turn = 2 * PI * (ease_in_out(ramp(t, 0, 27), 2) + ease_in_out(ramp(t, *AGAIN), 2.2))
    return ((HOME[0] * go_, HOME[1] * go_ + 0.035 * on * a2, HOME[2] * go_ + high),
            (turn + math.radians(-7 * go_ + 7 * on * a1), math.radians(-20 * go_ + 7 * on * a2), math.radians(9 * go_ + 2.5 * on * a1)))


bake(rig, pose, LAST)

# ---------------------------------------------------------------- the table: yellow, then grey
fm, ft, fb = mat("table", Roughness=0.92, Specular_IOR_Level=0.15)
N = lambda k: ft.nodes.new("ShaderNode" + k)
tc, ln, edge, mx = N("TexCoord"), N("VectorMath"), N("MapRange"), N("Mix")
ln.operation, mx.data_type = "LENGTH", "RGBA"
mx.inputs[6].default_value, mx.inputs[7].default_value = hexcol("#FFD000"), hexcol("#B9BBBF")
edge.inputs[3].default_value, edge.inputs[4].default_value = 1, 0
for x, y in ((tc.outputs["Object"], ln.inputs[0]), (ln.outputs["Value"], edge.inputs[0]), (edge.outputs[0], mx.inputs[0]), (mx.outputs[2], fb.inputs["Base Color"])):
    ft.links.new(x, y)
# the melon must not mirror the yellow and turn green, the chrome has to mirror its table: the reflection comes up with the chrome
path, seen, thru, ms = N("LightPath"), N("Math"), N("BsdfTransparent"), N("MixShader")
seen.operation = "MULTIPLY"
ft.links.new(path.outputs["Is Glossy Ray"], seen.inputs[0])
ft.links.new(seen.outputs[0], ms.inputs[0])
ft.links.new(fb.outputs[0], ms.inputs[1])
ft.links.new(thru.outputs[0], ms.inputs[2])
ft.links.new(ms.outputs[0], ft.nodes["Material Output"].inputs[0])
for t in steps(LAST):
    rad = -0.1 if t < RING else 0.2 + 0.26 * (t - RING + 0.6) + 0.035 * (t - RING) ** 2
    edge.inputs[1].default_value, edge.inputs[2].default_value = rad, rad + 0.012
    seen.inputs[1].default_value = 1 - ramp(t, 2, 9)
    for s in (edge.inputs[1], edge.inputs[2], seen.inputs[1]):
        s.keyframe_insert("default_value", frame=t + 1)
linear(ft)
assign(plane(60, (0, 0, -T)), fm)

# ---------------------------------------------------------------- light: the room of marks.py, and a real studio for the chrome to mirror
w = world(sc, (1.0, 0.97, 0.95, 1), 0.40)
wt = w.node_tree
N = lambda k: wt.nodes.new("ShaderNode" + k)
tc, sep, com, mp, env, bg, path, on, ms = N("TexCoord"), N("SeparateXYZ"), N("CombineXYZ"), N("Mapping"), N("TexEnvironment"), N("Background"), N("LightPath"), N("Math"), N("MixShader")
env.image = bpy.data.images.load(os.path.join(common.TEX, "studio_small_09_4k.hdr"))
flip, on.operation = N("Math"), "MULTIPLY"
flip.operation, flip.inputs[1].default_value = "MULTIPLY", -1
mp.inputs["Rotation"].default_value = (0, 0, math.radians(60))
room = wt.nodes["Background"]
for x, y in ((tc.outputs["Generated"], sep.inputs[0]), (sep.outputs[0], com.inputs[0]), (sep.outputs[2], flip.inputs[0]), (flip.outputs[0], com.inputs[1]), (sep.outputs[1], com.inputs[2]), (com.outputs[0], mp.inputs[0]),
             (mp.outputs[0], env.inputs[0]), (env.outputs[0], bg.inputs[0]), (path.outputs["Is Glossy Ray"], on.inputs[0]), (on.outputs[0], ms.inputs[0]), (room.outputs[0], ms.inputs[1]), (bg.outputs[0], ms.inputs[2]),
             (ms.outputs[0], wt.nodes["World Output"].inputs[0])):
    wt.links.new(x, y)
for t in steps(LAST):
    on.inputs[1].default_value = ramp(t, 2, 9)
    on.inputs[1].keyframe_insert("default_value", frame=t + 1)
linear(wt)
sun = sun_light((-0.5, 0.55, 1.0), 3.3, angle=1.3, color=(1.0, 0.96, 0.9))
for t, seen_ in ((0, True), (8, False)):  # once it is soft it would be a white ball in the chrome, so it goes while the button is on edge
    sun.visible_glossy = seen_
    sun.keyframe_insert("visible_glossy", frame=t + 1)
for t in steps(LAST):  # the hard light of the table goes soft with it
    sun.data.angle = math.radians(1.3 + 34 * ease_in_out(ramp(t, 8, 30), 2))
    sun.data.keyframe_insert("angle", frame=t + 1)
linear(sun.data)
tube = area_light((0.5, 1.75, 2.4), (HOME[0], 0, 0.3), 1, size=3.4, size_y=0.26, name="tube")
for t in steps(LAST):
    tube.data.energy = 46 * ramp(t, 5, 14)
    tube.data.keyframe_insert("energy", frame=t + 1)
    tube.location.y = 1.75 + 0.35 * math.sin(2 * PI * (t - 20) / 74)
    tube.keyframe_insert("location", frame=t + 1)
linear(tube)
linear(tube.data)

cam = camera(lens=50, loc=(0, 0, 7.2), target=(0, 0, 0))


def eye(t):
    # marks.py has just begun to draw back when this shot takes over: carry on from there, and come to rest over the table
    u = ease_in_out(ramp(t + 144, 140, 158), 2.4) * (1 - ease_in_out(ramp(t, 0, 22), 2))
    return (0, -1.02 * u, 7.2 + 4.4 * u - 0.3 * ease_in_out(ramp(t, 0, 22), 2)), (0, 0, 0)


bake(cam, eye, LAST)
run(sc, "chrome", a, LAST)
