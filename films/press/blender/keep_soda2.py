"""One shot, no cut: a wedge of melon, right way round to be a play button, is pressed; five more fan out of it; the whole
melon spins and comes out of the spin as the lid of a can; the can stands up out of the ground, shows its name, is
put through three more flavours, climbed, opened, and the camera goes in through the mouth. Shot frames are film frames.
--pen 1 renders the same frames flat and quick, for board.py to draw over in marker.

    blender -b --factory-startup -P films/press/blender/soda.py -- --pct 50 --samples 32
"""
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..", "tools", "blender"))
import common
from common import *

common.film(__file__)
PI = math.pi
a = args(pen=0)
E = dict(land=5, flip=18, down=28, press=48, up=53, fan=[60, 64, 68, 72, 76], spin=76, pop=96, tilt=100, stand=127, turn=132, hits=[156, 180, 204], home=222, crane=234, tab=264, dive=268, end=288)
LAST = E["end"]
TOP, THICK, CAN = 0.0, 0.3, 3.35
sc = reset()
cycles(sc, samples=64, view="Khronos PBR Neutral", bounces=10, blur=0.5)
PINK = "#FF7FAE"


def mat(name, **v):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    for k, x in v.items():
        b.inputs[k.replace("_", " ")].default_value = x
    return m, m.node_tree, b


def tex(t, name, vector=None, data=False):
    n = t.nodes.new("ShaderNodeTexImage")
    n.image = bpy.data.images.load(os.path.join(common.TEX, name), check_existing=True)
    if data:
        n.image.colorspace_settings.name = "Non-Color"
    if vector:
        t.links.new(vector, n.inputs[0])
    return n


def key(owner, path, fn):
    for t in steps(LAST):
        target, _, prop = path.rpartition(".")
        o = owner.path_resolve(target) if target else owner
        setattr(o, prop, fn(float(t)))
        owner.keyframe_insert(path, frame=t + 1)
    linear(owner)


# ---------------------------------------------------------------- what moves, in numbers
def fan(i, t):
    """How far wedge i has swung from the first one, in sixths of a turn."""
    if i == 0:
        return 0.0
    f0 = E["fan"][i - 1] - 4
    u = ramp(t, f0, f0 + 5)
    return (i - 1) * float(t >= f0) + ease_in_out(u, 1.5) if t >= f0 else 0.0


def spin(t):
    """The whole disc's turn, in radians: half a turn while it becomes a can, the other half while the can stands up and
    brings its name round, and then it swings from side to side a little, to be looked at. Every frame can be read."""
    half, rest = ease_in_out(ramp(t, E["spin"], E["pop"] + 4), 1.8), ease_in_out(ramp(t, E["pop"] - 8, E["stand"] + 8), 1.8)
    u = ramp(t, E["stand"] + 6, E["crane"] + 10)
    return -PI * (half + rest) + 0.42 * math.sin(2 * PI * u) * math.sin(PI * u)


def front(t):  # how much of the circle has become metal
    return ease_in_out(ramp(t, E["spin"] + 1, E["pop"] + 1), 1.6)


# four sets side by side, and the first one again at the far end: (when the camera leaves, when it is there)
SET = 11.0
WHIPS = [(137, 149), (162, 173), (186, 197), (209, 221)]
camx = lambda t: SET * sum(ease_in_out(ramp(t, f0, f1), 2.0) for f0, f1 in WHIPS)
MOVED = 170  # nobody is looking at the first set: it is carried to the far end


def ground(t):  # the floor drops away as the can stands up
    u = clamp01((t - E["pop"]) / 14)
    return -THICK - (CAN - THICK) * (ease_out(u, 3) + 0.045 * math.sin(PI * u) * (1 - u))


# ---------------------------------------------------------------- the melon
R0, G0 = 1.0, math.radians(1.1)
wm, wt, wb = mat("flesh", Roughness=0.30, Subsurface_Weight=0.35, Subsurface_Scale=0.05, Coat_Weight=0.55, Coat_Roughness=0.10)
wb.inputs["Subsurface Radius"].default_value = (1.0, 0.25, 0.15)
geo = wt.nodes.new("ShaderNodeUVMap")
im = tex(wt, "face.jpg", geo.outputs[0])
bump = wt.nodes.new("ShaderNodeBump")
bump.inputs["Strength"].default_value, bump.inputs["Distance"].default_value = 0.55, 0.018
wt.links.new(im.outputs[0], wb.inputs["Base Color"])
wt.links.new(im.outputs[0], bump.inputs["Height"])
wt.links.new(bump.outputs[0], wb.inputs["Normal"])
wt.links.new(bump.outputs[0], wb.inputs["Coat Normal"])
sm, st, sb = mat("skin", Roughness=0.32, Coat_Weight=0.4, Coat_Roughness=0.12)
st.links.new(tex(st, "skin.jpg", st.nodes.new("ShaderNodeUVMap").outputs[0]).outputs[0], sb.inputs["Base Color"])


def sweep_out(m, t, b, keep_after, driver):
    """Hide a material on one side of a line that goes round the circle like a clock hand."""
    tc, mp, gr, lt = (t.nodes.new("ShaderNode" + k) for k in ("TexCoord", "Mapping", "TexGradient", "Math"))
    tc.object = driver
    gr.gradient_type = "RADIAL"
    noise = t.nodes.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = 5
    add = t.nodes.new("ShaderNodeMath")
    add.operation, add.inputs[1].default_value = "MULTIPLY_ADD", 0.05
    t.links.new(tc.outputs["Object"], gr.inputs[0])
    t.links.new(tc.outputs["Object"], noise.inputs["Vector"])
    t.links.new(noise.outputs[0], add.inputs[0])
    t.links.new(gr.outputs[1], add.inputs[2])
    lt.operation = "GREATER_THAN" if keep_after else "LESS_THAN"
    t.links.new(add.outputs[0], lt.inputs[0])
    clear, ms, out = t.nodes.new("ShaderNodeBsdfTransparent"), t.nodes.new("ShaderNodeMixShader"), t.nodes["Material Output"]
    src = out.inputs[0].links[0].from_socket
    t.links.new(lt.outputs[0], ms.inputs[0])
    t.links.new(clear.outputs[0], ms.inputs[1])
    t.links.new(src, ms.inputs[2])
    t.links.new(ms.outputs[0], out.inputs[0])
    v = lambda f: -0.02 + 1.10 * front(f)
    for f in steps(LAST):
        lt.inputs[1].default_value = v(float(f))
        lt.inputs[1].keyframe_insert("default_value", frame=f + 1)
    linear(t)


home = link(bpy.data.objects.new("home", None))
for f_, x_ in ((0, 0.0), (MOVED, 4 * SET)):
    home.location = (x_, 0, 0)
    home.keyframe_insert("location", frame=f_ + 1)
linear(home, "CONSTANT")
disc = link(bpy.data.objects.new("disc", None))   # turns, carries everything round
press = link(bpy.data.objects.new("press", None))  # the first wedge arriving and being pressed
bev = 0.022


def wedge(i):
    A, n = PI / 3 - 2 * G0, 40
    ring = [(0.0, 0.0)] + [(R0 * math.cos(-A / 2 + A * k / n), R0 * math.sin(-A / 2 + A * k / n)) for k in range(n + 1)]
    o = 0.03 / math.sin(A / 2)
    ring = [(0.03, 0.0)] + ring[1:]
    ob = prism(f"wedge{i}", ring, -THICK, 0.0, bevel=0.0)
    ob.data.materials.append(wm)
    ob.data.materials.append(sm)
    uv = ob.data.uv_layers.new(name="UVMap") if not ob.data.uv_layers else ob.data.uv_layers[0]
    turn = PI + i * PI / 3
    for p in ob.data.polygons:
        rim_side = abs(p.normal.z) < 0.5 and math.hypot(p.center.x, p.center.y) > 0.9
        p.material_index = 1 if rim_side else 0
        for li in p.loop_indices:
            c = ob.data.vertices[ob.data.loops[li].vertex_index].co
            if rim_side:
                uv.data[li].uv = ((math.atan2(c.y, c.x) + turn) / (2 * PI) % 1.0001, 0.35 + c.z)
            elif abs(p.normal.z) > 0.5:
                q = Vector((c.x, c.y)).to_2d()
                q.rotate(__import__("mathutils").Matrix.Rotation(turn, 2))
                uv.data[li].uv = (0.5 + q.x / 2, 0.5 + q.y / 2)
            else:  # the two cut sides: the same photograph, from the middle out
                uv.data[li].uv = (0.5 + math.hypot(c.x, c.y) / 2 * 0.99, 0.5 + 0.35 * c.z + 0.05 * i)
    return ob


seedm, *_ = mat("seed", Base_Color=(0.012, 0.006, 0.004, 1), Roughness=0.16, Coat_Weight=0.8)
import random
rnd = random.Random(4)
holders = []
for i in range(6):
    h = link(bpy.data.objects.new(f"h{i}", None))
    h.parent = press if i == 0 else disc
    w = wedge(i)
    add_bevel(w, bev, 5, 40)
    w.parent = h
    holders.append(h)
    spots = [(0.60, -0.26), (0.66, 0.05), (0.58, 0.30), (0.42, -0.10), (0.44, 0.22), (0.74, -0.33), (0.73, 0.27)]
    # the first wedge is turned over, so it has seeds on both faces
    for r, an, under in [(*q, False) for q in spots[: 5 + i % 3]] + ([(q[0], q[1], True) for q in spots[:5]] if i == 0 else []):
        if not under:
            r, an = r + rnd.uniform(-0.04, 0.04), an + rnd.uniform(-0.05, 0.05)
        bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=14, radius=1)
        s = bpy.context.object
        for v in s.data.vertices:  # one end drawn to a point
            k = 1 - 0.45 * max(0, -v.co.x)
            v.co.y *= k
            v.co.z *= k
        s.scale = (0.040, 0.024, 0.014)
        s.location = (r * math.cos(an), r * math.sin(an), -THICK - 0.002 if under else 0.002)
        s.rotation_euler = (0, 0, an + rnd.uniform(-0.3, 0.3))
        bpy.ops.object.shade_smooth()
        assign(s, seedm)
        s.parent = h
press.parent = disc
disc.parent = home


def drop(t):
    """The first wedge. It comes down from the lens, never quite lies still, turns over once, and is pressed."""
    x = dict(z=0.0, rx=0.0, ry=0.0, rz=0.0, sq=1.0)
    ring = lambda g, much: 1 - much * math.exp(-g / 2.8) * math.cos(2 * PI * g / 8) if g >= 0 else 1.0
    # afloat: a slow roll and tilt, that dies away before each thing that happens to it
    up = lambda a_, b_: ease_in_out(ramp(t, a_, a_ + 10), 2) * (1 - ease_in_out(ramp(t, b_ - 8, b_), 2))
    air = up(E["land"] + 2, E["down"]) + up(E["down"] + 2, E["press"])
    x["z"] += air * (0.30 + 0.07 * math.sin(2 * PI * (t - 12) / 36))
    x["rx"] += air * 0.24 * math.sin(2 * PI * (t - 12) / 40)
    x["ry"] += air * 0.17 * math.sin(2 * PI * (t - 12) / 52 + 0.9)
    x["rz"] += air * 0.05 * math.sin(2 * PI * (t - 12) / 60)
    if t < E["land"]:
        u = (t + 7) / (E["land"] + 7)
        x.update(z=4 * 2.3 * u * (1 - u), rx=PI * (u - 1), rz=0.7 * (1 - u))
    else:
        x["sq"] = ring(t - E["land"], 0.20)
    if t >= E["flip"]:  # over once, as the second line of words comes in
        u = ramp(t, E["flip"], E["down"])
        x["z"] += 4 * 1.05 * u * (1 - u)
        x["rx"] += PI * ease_in_out(u, 1.12)
        x["sq"] = ring(t - E["down"], 0.16)
    if t >= E["press"]:
        d = ease_in_out(ramp(t, E["press"] - 1, E["press"] + 5), 1.6) * (1 - ease_out(ramp(t, E["up"], E["up"] + 3), 1.6))
        x["sq"] = (1 - 0.42 * d) * ring(t - E["up"] - 3, 0.14)
    return x


key(disc, "rotation_euler", lambda t: (0, 0, spin(t)))
CX = -0.56  # the wedge's middle
# the first wedge turns about its own middle, so it is flown by a parent placed there
key(press, "location", lambda t: Vector((CX, 0, drop(t)["z"] - THICK + THICK / 2 * drop(t)["sq"])))
key(press, "rotation_euler", lambda t: (drop(t)["rx"], drop(t)["ry"], drop(t)["rz"]))
key(press, "scale", lambda t: (drop(t)["sq"] ** -0.45, drop(t)["sq"] ** -0.45, drop(t)["sq"]))
for i, h in enumerate(holders):
    if i == 0:
        h.location, h.rotation_euler = (-CX, 0, THICK / 2), (0, 0, PI)
        continue
    # it slides out from under the first wedge a hair lower, then comes level
    key(h, "rotation_euler", lambda t, i=i: (0, 0, PI - fan(i, t) * PI / 3))
    key(h, "location", lambda t, i=i: (0, 0, (-0.32 if t < E["fan"][i - 1] - 4 else -0.05 * (1 - ramp(t, E["fan"][i - 1] - 4, E["fan"][i - 1] + 2)) + 0.05 * math.sin(PI * ramp(t, E["fan"][i - 1] - 4, E["fan"][i - 1] + 2)))))
    for ob in [h, *h.children]:
        for f, hid in ((0, True), (E["fan"][i - 1] - 4, False)):
            ob.hide_render = hid
            ob.keyframe_insert("hide_render", frame=f + 1)

# ---------------------------------------------------------------- the can
al, at_, ab = mat("aluminium", Base_Color=(0.86, 0.87, 0.89, 1), Metallic=1.0, Roughness=0.22, Anisotropic=0.55)
tan = at_.nodes.new("ShaderNodeTangent")
tan.direction_type, tan.axis = "RADIAL", "Z"
at_.links.new(tan.outputs[0], ab.inputs["Tangent"])
lm, lt_, lb = mat("label", Roughness=0.27, Metallic=0.25, Coat_Weight=1.0, Coat_Roughness=0.05)
lt_.links.new(tex(lt_, "label.jpg", lt_.nodes.new("ShaderNodeUVMap").outputs[0]).outputs[0], lb.inputs["Base Color"])


def lathe(name, prof, seg=160, v0=None, v1=None):
    vs, fs = [], []
    for r, z in prof:
        vs += [(r * math.cos(2 * PI * k / seg), r * math.sin(2 * PI * k / seg), z) for k in range(seg)]
    n = len(prof)
    for j in range(n - 1):
        fs += [(j * seg + k, j * seg + (k + 1) % seg, (j + 1) * seg + (k + 1) % seg, (j + 1) * seg + k) for k in range(seg)]
    ob = mesh(name, vs, fs)
    if v0 is not None:
        uv = ob.data.uv_layers.new(name="UVMap")
        for p in ob.data.polygons:
            ks = [ob.data.loops[li].vertex_index % seg for li in p.loop_indices]
            wrap = max(ks) - min(ks) > seg / 2
            for li, k in zip(p.loop_indices, ks):
                z = ob.data.vertices[ob.data.loops[li].vertex_index].co.z
                uv.data[li].uv = ((k + (seg if wrap and k == 0 else 0)) / seg, clamp01((z - v0) / (v1 - v0)))
    return ob


can = link(bpy.data.objects.new("can", None))
can.parent = disc
RB = 1.24
label = lathe("body", [(1.035, -0.10), (1.05, -0.16), (1.10, -0.26), (1.17, -0.38), (1.215, -0.47), (RB, -0.58), (RB, -1.4), (RB, -2.2), (RB, -3.0), (1.21, -3.1), (1.12, -3.2), (1.03, -3.29), (0.99, CAN * -1 + 0.01), (0.9, -3.3)], v0=-3.25, v1=-0.12)
assign(label, lm)
rim = lathe("rim", [(1.035, -0.105), (1.047, -0.06), (1.045, -0.02), (1.025, 0.004), (1.0, 0.0), (0.985, -0.03), (0.975, -0.1), (0.955, -0.145), (0.925, -0.15), (0.90, -0.12), (0.885, -0.10)])
lid = lathe("lid", [(0.885, -0.10), (0.86, -0.098), (0.62, -0.098), (0.60, -0.108), (0.0001, -0.108)])
for o in (rim, lid):
    assign(o, al)
# the mouth: a hole, and the flap that was in it
mouth = [(0.47 + 0.27 * math.cos(k / 64 * 2 * PI), 0.36 * math.sin(k / 64 * 2 * PI)) for k in range(64)]
cut = prism("cut", mouth, -0.5, 0.3)
cut.hide_render = True
solid = lid.modifiers.new("t", "SOLIDIFY")
solid.thickness = 0.02
bo = lid.modifiers.new("b", "BOOLEAN")
bo.operation, bo.object = "DIFFERENCE", cut
flap = prism("flap", [(x * 0.985 + 0.007, y * 0.985) for x, y in mouth], -0.122, -0.104, bevel=0.004)
assign(flap, al)
flap_h = link(bpy.data.objects.new("flap hinge", None))
flap_h.location = (0.70, 0, -0.112)
flap.parent = flap_h
flap.location = (-0.70, 0, 0.112)
# the tab, with its finger hole
outer = rounded_rect(0.80, 0.50, 0.23, 14)
inner = rounded_rect(0.34, 0.30, 0.14, 12)
tab = cutout("tab", [outer, [(x - 0.15, y) for x, y in inner]], 0.045, bevel=0.014)
assign(tab, al)
co = verts(tab)
tab.data.vertices.foreach_set("co", np.c_[co[:, 0], co[:, 2], -co[:, 1]].astype(np.float32).ravel())
tab.data.update()
tab_h = link(bpy.data.objects.new("tab hinge", None))
tab_h.location = (0.17, 0, -0.085)
tab.parent = tab_h
tab.location = (-0.24, 0, 0.012)
rivet = lathe("rivet", [(0.075, -0.10), (0.075, -0.045), (0.06, -0.03), (0.0001, -0.028)], 48)
rivet.location = (0.06, 0, 0)
assign(rivet, al)
for o in (label, rim, lid, flap_h, tab_h, rivet, cut):
    o.parent = can
for o in (label, rim, lid, flap, tab, rivet):
    o.hide_render = True
    o.keyframe_insert("hide_render", frame=1)
    o.hide_render = False
    o.keyframe_insert("hide_render", frame=E["spin"] + 1)
lift = lambda t: ease_out(ramp(t, E["tab"] - 5, E["tab"]), 2) - 0.75 * ease_in_out(ramp(t, E["tab"] + 2, E["tab"] + 9), 2)
key(tab_h, "rotation_euler", lambda t: (0, math.radians(38) * lift(t), 0))
key(flap_h, "rotation_euler", lambda t: (0, -math.radians(82) * ease_in_out(ramp(t, E["tab"] - 4, E["tab"] + 4), 1.6), 0))
inside = lathe("inside", [(0.90, -0.13), (1.0, -0.6), (1.0, -3.0), (0.0001, -3.0)], 64)
blk, *_ = mat("black", Base_Color=(0, 0, 0, 1), Roughness=1, Specular_IOR_Level=0)
assign(inside, blk)
inside.parent = can
inside.hide_render = True
inside.keyframe_insert("hide_render", frame=1)
inside.hide_render = False
inside.keyframe_insert("hide_render", frame=E["spin"] + 1)

sweep_out(wm, wt, wb, True, disc)
sweep_out(sm, st, sb, True, disc)
sweep_out(seedm, seedm.node_tree, None, True, disc)
# the metal is not there yet either, or it would show through the gaps between the slices before the change reaches them
sweep_out(al, at_, ab, False, disc)
sweep_out(lm, lt_, lb, False, disc)
sweep_out(blk, blk.node_tree, None, False, disc)

# cold: beads of water on the can
# a bead is clear in the middle and bright at its edge: true refraction this small only shows the dark side of the room
wat, wn, _ = mat("water")
clear, shine, rim_, both = (wn.nodes.new("ShaderNode" + k) for k in ("BsdfTransparent", "BsdfGlossy", "Fresnel", "MixShader"))
clear.inputs[0].default_value = (0.90, 0.93, 0.90, 1)
shine.inputs["Roughness"].default_value = 0.03
rim_.inputs[0].default_value = 1.45
wn.links.new(rim_.outputs[0], both.inputs[0])
wn.links.new(clear.outputs[0], both.inputs[1])
wn.links.new(shine.outputs[0], both.inputs[2])
wn.links.new(both.outputs[0], wn.nodes["Material Output"].inputs[0])
bpy.ops.mesh.primitive_uv_sphere_add(segments=16, ring_count=10, radius=1)
bead = bpy.context.object
bpy.ops.object.shade_smooth()
assign(bead, wat)
for n in range(1300):
    an, z = rnd.uniform(0, 2 * PI), rnd.uniform(-2.98, -0.62)
    s = 0.007 + 0.030 * rnd.random() ** 5
    b = bpy.data.objects.new("bead", bead.data)
    link(b)
    b.parent = can
    b.location = (RB * math.cos(an), RB * math.sin(an), z)
    b.rotation_euler = (0, 0, an)
    b.scale = (s * 0.55, s, s * rnd.uniform(1.0, 1.35))
    for f, hid in ((0, True), (E["pop"], False)):
        b.hide_render = hid
        b.keyframe_insert("hide_render", frame=f + 1)
bead.hide_render = True
for n in range(26):  # and some that have grown too heavy: each lets go, runs, holds, and runs again while the camera climbs past
    an, z0, f0 = -PI / 2 + rnd.uniform(-0.75, 0.75), rnd.uniform(-2.5, -0.62), rnd.uniform(E["home"] - 6, E["crane"] + 14)
    s = rnd.uniform(0.032, 0.052)
    b = link(bpy.data.objects.new("runner", bead.data))
    b.parent = can
    b.rotation_euler, b.scale = (0, 0, an), (s * 0.6, s, s * 1.5)
    far = rnd.uniform(0.5, 1.1)
    key(b, "location", lambda t, an=an, z0=z0, f0=f0, far=far: (RB * math.cos(an), RB * math.sin(an), max(-3.0, z0 - far * (0.45 * ease_in_out(ramp(t, f0, f0 + 10), 2) + 0.55 * ease_in_out(ramp(t, f0 + 12, f0 + 26), 2)))))
    for f, hid in ((0, True), (E["pop"], False)):
        b.hide_render = hid
        b.keyframe_insert("hide_render", frame=f + 1)

# ---------------------------------------------------------------- the room: pink floor, pink wall, the name painted on it
def paper(name, seen, felt):
    """seen: what the eye gets. felt: what lights the things that stand on it, much paler."""
    fm, ft, fb = mat(name, Base_Color=hexcol(seen), Roughness=0.9, Specular_IOR_Level=0.15)
    ray, tint = ft.nodes.new("ShaderNodeLightPath"), ft.nodes.new("ShaderNodeMix")
    tint.data_type = "RGBA"
    tint.inputs[6].default_value, tint.inputs[7].default_value = hexcol(felt), hexcol(seen)
    ft.links.new(ray.outputs["Is Camera Ray"], tint.inputs[0])
    ft.links.new(tint.outputs[2], fb.inputs["Base Color"])
    return fm


# pink to the eye, much paler to everything standing on it: otherwise the greens go olive and the aluminium goes pink
WY = 2.9
ROOMS = [("pink", PINK, "#F6E3E8"), ("lime", "#9BE01E", "#EEF6DC"), ("plum", "#8A45E6", "#E9DFF6"), ("yuzu", "#FFC414", "#FBF0D2"), ("pink again", PINK, "#F6E3E8")]
# the ground the wedge falls on is yellow; every time it hits, another colour runs out from under it
# and the words are painted on the ground it brings: (frame, first ground, the ground that comes, its words, their ink)
HITS = [(E["land"], "#FFC414", "#19B8F0", "ground-made.png", "#12207E"), (E["down"], None, "#7A3FF0", "ground-film.png", "#D6FF3D"), (E["press"] + 2, None, PINK, "ground-film.png", "#5A0FC8")]
WIDE = (3.75 + THICK) * 36 / 62  # how much of the ground is in the picture while the wedge is the only thing there


def splashes(m):
    t = m.node_tree
    n = lambda k, **v: (lambda x: ([setattr(x, p_, q_) for p_, q_ in v.items()], x)[1])(t.nodes.new("ShaderNode" + k))
    geo, sub, flat_, ln = n("NewGeometry"), n("VectorMath", operation="SUBTRACT"), n("VectorMath", operation="MULTIPLY"), n("VectorMath", operation="LENGTH")
    sub.inputs[1].default_value, flat_.inputs[1].default_value = (-0.56, 0, 0), (1, 1, 0)
    t.links.new(geo.outputs["Position"], sub.inputs[0]); t.links.new(sub.outputs[0], flat_.inputs[0]); t.links.new(flat_.outputs[0], ln.inputs[0])
    # every hit pushes the words outwards, and the melon wipes them off when it fans out
    put, shove, off, gone = n("Mapping"), n("Value"), n("Value"), n("Math", operation="GREATER_THAN")
    put.inputs["Scale"].default_value = (1 / WIDE, 1920 / 1080 / WIDE, 1)
    xyz = n("CombineXYZ")
    for f in steps(LAST):
        k = sum(math.exp(-(f - h[0]) / 3.2) for h in HITS if f >= h[0])
        shove.outputs[0].default_value = 0.5 + 1.08 / WIDE - 0.085 * k
        off.outputs[0].default_value = -0.1 + 4.6 * ease_in(ramp(float(f), E["fan"][0] - 4, E["fan"][0] + 14), 1.3)
        for v in (shove, off):
            v.outputs[0].keyframe_insert("default_value", frame=f + 1)
    xyz.inputs[1].default_value = 0.5
    t.links.new(shove.outputs[0], xyz.inputs[0]); t.links.new(xyz.outputs[0], put.inputs["Location"])
    t.links.new(geo.outputs["Position"], put.inputs[0]); t.links.new(ln.outputs["Value"], gone.inputs[0]); t.links.new(off.outputs[0], gone.inputs[1])
    last = None
    for f0, first, to, words, ink in HITS:
        r_ = n("Value")
        for f in steps(LAST):
            r_.outputs[0].default_value = -0.1 + 5.2 * ease_in(ramp(float(f), f0 - 0.5, f0 + 14), 1.25)
            r_.outputs[0].keyframe_insert("default_value", frame=f + 1)
        d_, k_ = n("Math", operation="SUBTRACT"), n("MapRange")
        t.links.new(r_.outputs[0], d_.inputs[0]); t.links.new(ln.outputs["Value"], d_.inputs[1]); t.links.new(d_.outputs[0], k_.inputs[0])
        k_.inputs[1].default_value, k_.inputs[2].default_value = 0.0, 0.03
        mx_ = n("Mix", data_type="RGBA")
        if last:
            t.links.new(last.outputs[2], mx_.inputs[6])
        else:
            mx_.inputs[6].default_value = hexcol(first)
        w_, on, dye = tex(t, words, put.outputs[0], data=True), n("Math", operation="MULTIPLY"), n("Mix", data_type="RGBA")
        w_.extension = "CLIP"
        t.links.new(w_.outputs[0], on.inputs[0]); t.links.new(gone.outputs[0], on.inputs[1]); t.links.new(on.outputs[0], dye.inputs[0])
        dye.inputs[6].default_value, dye.inputs[7].default_value = hexcol(to), hexcol(ink)
        t.links.new(dye.outputs[2], mx_.inputs[7])
        t.links.new(k_.outputs[0], mx_.inputs[0])
        last = mx_
    linear(t)
    ray_mix = next(l.from_node for l in t.links if l.to_socket.name == "Base Color")
    t.links.new(last.outputs[2], ray_mix.inputs[7])


floors = link(bpy.data.objects.new("floors", None))
key(floors, "location", lambda t: (0, 0, ground(t)))
for k, (n_, seen, felt) in enumerate(ROOMS):
    m_ = paper(n_, seen, felt)
    if k == 0:
        splashes(m_)
    x0, x1 = (k - 0.5) * SET if k else -40, (k + 0.5) * SET if k < 4 else 90
    fl_ = mesh(f"floor{k}", [(x0, -40, 0), (x1, -40, 0), (x1, WY, 0), (x0, WY, 0)], [(0, 1, 2, 3)])
    fl_.parent = floors
    assign(fl_, m_)
    assign(mesh(f"wall{k}", [(x0, WY, -10), (x1, WY, -10), (x1, WY, 70), (x0, WY, 70)], [(0, 1, 2, 3)]), m_)
font = bpy.data.fonts.load(os.path.join(common.REPO, "out/press/fonts/chango.ttf"))
red, *_ = mat("red", Base_Color=hexcol("#E8112D"), Roughness=0.75, Specular_IOR_Level=0.2)
gap, room = 0.10, 1.66
TALL = 1.75
REACH, REACH0 = 4.22, 4.22  # how far from the middle the word may go
OFF = 0.06 if a.pen else 0.01  # how far the letters stand off the wall


def word(text, m):
    """Two letters each side of the can, as if it had been left a place in the word. Gives back the letters and where they stand."""
    out = []
    for ch in text:
        cu = bpy.data.curves.new(ch, "FONT")
        cu.body, cu.font, cu.size, cu.extrude = ch, font, 2.02, 0.0
        ob = link(bpy.data.objects.new("L" + ch, cu))
        assign(ob, m)
        ob.rotation_euler, ob.scale = (PI / 2, 0, 0), (1, TALL, 1)
        out.append(ob)
    bpy.context.view_layer.update()
    wide = [(ob.bound_box[0][0], ob.bound_box[4][0]) for ob in out]
    w_ = [q - p for p, q in wide]
    xs = [-room - w_[1] - gap - w_[0], -room - w_[1], room, room + w_[2] + gap]
    at = []
    for x, q, w, ob, side in zip(xs, wide, w_, out, (-1, -1, 1, 1)):
        k = min(1, (REACH - room) / (max(-xs[0], REACH0) - room if side < 0 else max(xs[3] + w_[3], REACH0) - room))
        ob.scale.x = k  # a wide word is set a little narrower, so all of it is in the picture
        at.append(side * room + (x - side * room) * k - q[0] * k)
    return out, at


letters, xs = word("GLUG", red)
for i, ob in enumerate(letters):
    ob.parent = home
    f0 = E["tilt"] + 9 + [4, 0, 2, 6][i]
    key(ob, "location", lambda t, i=i, f0=f0: (xs[i], WY - OFF, -CAN + 0.30 - 3.9 * (1 - ease_out(ramp(t, f0, f0 + 10), 3.2))))

# ---------------------------------------------------------------- the other flavours: the same can, another label, another word
closed = link(bpy.data.objects.new("closed", None))
for k, (n_, colour) in enumerate((("lime", "#0B5D2A"), ("plum", "#FFD23A"), ("yuzu", "#E8380D")), 1):
    fm_, ft_, fb_ = mat("label " + n_, Roughness=0.27, Metallic=0.25, Coat_Weight=1.0, Coat_Roughness=0.05)
    ft_.links.new(tex(ft_, f"label-{n_}.jpg", ft_.nodes.new("ShaderNodeUVMap").outputs[0]).outputs[0], fb_.inputs["Base Color"])
    im_, *_ = mat("ink " + n_, Base_Color=hexcol(colour), Roughness=0.75, Specular_IOR_Level=0.2)
    stand_ = link(bpy.data.objects.new("can " + n_, None))
    stand_.location = (k * SET, 0, 0)
    hit = E["hits"][k - 1]
    # it is still turning when the camera gets there, shows its name on the beat, and goes on a little
    key(stand_, "rotation_euler", lambda t, hit=hit: (0, 0, -2.6 * (1 - ease_out(ramp(t, hit - 22, hit + 5), 2.2)) + 0.012 * (t - hit) * (t > hit)))
    parts = []
    for o in (label, rim, lid, flap, tab, rivet):
        c = link(bpy.data.objects.new(o.name + n_, o.data.copy()))
        if o is label:
            c.data.materials.clear()
            c.data.materials.append(fm_)
        for md in o.modifiers:
            nm_ = c.modifiers.new(md.name, md.type)
            for at__ in ("thickness", "operation", "object", "width", "segments", "limit_method", "angle_limit", "harden_normals"):
                if hasattr(md, at__):
                    setattr(nm_, at__, getattr(md, at__))
        c.parent = stand_
        c.location = {flap: Vector((0, 0, 0)), tab: Vector((0.17 - 0.24, 0, -0.085 + 0.012))}.get(o, o.location)
        parts.append(c)
    for n in range(420):  # wet on the side that is seen
        an, z = -PI / 2 + rnd.uniform(-1.7, 1.7), rnd.uniform(-2.98, -0.62)
        s_ = 0.008 + 0.030 * rnd.random() ** 4
        b = link(bpy.data.objects.new("bead", bead.data))
        b.parent = stand_
        b.location, b.rotation_euler, b.scale = (RB * math.cos(an), RB * math.sin(an), z), (0, 0, an), (s_ * 0.55, s_, s_ * rnd.uniform(1.0, 1.35))
        parts.append(b)
    ls_, xs_ = word(n_.upper(), im_)
    for ob, x in zip(ls_, xs_):
        ob.location = (k * SET + x, WY - OFF, -CAN + 0.30)
    for ob in (*parts, *ls_):
        for f, hid in ((0, True), (E["turn"], False), (E["crane"], True)):
            ob.hide_render = hid
            ob.keyframe_insert("hide_render", frame=f + 1)

# ---------------------------------------------------------------- light: a clear afternoon
sun_light((-0.62, -0.52, 0.95), 4.6, angle=1.1, color=(1.0, 0.955, 0.88))
world(sc, (1.0, 0.965, 0.96, 1), 0.62)
rig = link(bpy.data.objects.new("rig", None))  # the lamp and the cards go along with the camera
key(rig, "location", lambda t: (camx(t), 0, 0))
# black cards that only the metal sees: aluminium with nothing dark to mirror looks like grey plastic
card, *_ = mat("card", Base_Color=(0.02, 0.02, 0.022, 1), Roughness=1)
for loc, size, turn in (((-2.6, 1.2, 7.5), (1.5, 9), 0.5), ((2.9, 0.4, 8.5), (1.0, 9), 0.5), ((-6, -7, 0), (1.6, 9), 0), ((7.5, -4.5, 0), (1.0, 9), 0)):
    q = plane(1, loc)
    q.scale = (*size, 1)
    q.rotation_euler = (0, 0, turn) if loc[2] > 1 else (PI / 2, 0, math.atan2(loc[1], loc[0]) + PI / 2)
    assign(q, card)
    q.parent = rig
    q.visible_camera = q.visible_diffuse = q.visible_shadow = False
soft = area_light((3.4, -4.5, 1.5), (0, 0, -1.4), 160, size=2.2, size_y=4.5, color=(1, 0.98, 0.95))
soft.parent = rig

# ---------------------------------------------------------------- the camera
cam = camera(lens=62, loc=(0, 0, 8), target=(0, 0, 0))
cam.rotation_mode = "QUATERNION"


# when, how high the eye stands (degrees), how far off (as a logarithm, so that things grow evenly), and what it looks at
STOPS = np.array([(E["crane"], 14, math.log(12.8), 0, -1.60), (E["crane"] + 10, 5, math.log(4.9), 0.02, -2.25), (E["crane"] + 18, 12, math.log(3.5), 0.05, -1.35),
                  (E["crane"] + 25, 50, math.log(3.35), 0.30, -0.42), (E["tab"] - 1, 90, math.log(3.3), 0.47, 0.0)])


def climb(t):
    """One curve through all the stops: it leaves the first and reaches the last at rest."""
    T_, V = STOPS[:, 0], STOPS[:, 1:]
    m = np.zeros_like(V)
    m[1:-1] = (V[2:] - V[:-2]) / (T_[2:] - T_[:-2])[:, None]
    t = min(t, T_[-1])
    k = min(len(T_) - 2, int(np.searchsorted(T_, t, "right")) - 1)
    h = T_[k + 1] - T_[k]
    u = (t - T_[k]) / h
    return [float(v) for v in (2 * u**3 - 3 * u**2 + 1) * V[k] + (u**3 - 2 * u**2 + u) * h * m[k] + (3 * u**2 - 2 * u**3) * V[k + 1] + (u**3 - u**2) * h * m[k + 1]]


def eye(t):
    """Where the camera is, what it looks at, and which way is up."""
    wide = ease_in_out(ramp(t, E["fan"][0] - 4, E["fan"][4] + 2), 2.0)
    cx = (CX - 0.52) * (1 - wide)  # the wedge sits right of the middle: the words are on its left
    dist = 3.75 + 2.75 * wide - 0.25 * math.sin(PI * ramp(t, E["press"], E["up"] + 6))
    tilt = ease_in_out(ramp(t, E["tilt"], E["stand"]), 2.4)
    el = 90 - 76 * tilt
    look = Vector((cx, 0, -1.60 * tilt))
    d = dist + 6.3 * tilt
    if t > E["crane"]:  # down to the foot of the can, up its wet side, over the edge, and above the mouth
        el, d, look.x, look.z = climb(t)
        d = math.exp(d)
    el = math.radians(el)
    p = look + Vector((0, -math.cos(el), math.sin(el))) * d
    up = Vector((0, math.sin(el), math.cos(el)))
    look.x += camx(t)
    p.x += camx(t)
    go_in = ease_in(ramp(t, E["dive"], E["end"] - 1), 2.4)
    p.z += (-0.9 - p.z) * go_in
    return p, look, up


for t in steps(LAST):
    p, look, up = eye(float(t))
    z = (p - look).normalized() if (p - look).length > 1e-3 and p.z > look.z else Vector((0, 0, 1))
    if t >= E["dive"]:
        z, up = Vector((0, 0, 1)), Vector((0, 1, 0))
    x_ = up.cross(z).normalized()
    m = __import__("mathutils").Matrix((x_, z.cross(x_), z)).transposed()
    cam.location, cam.rotation_quaternion = p, m.to_quaternion()
    cam.keyframe_insert("location", frame=t + 1)
    cam.keyframe_insert("rotation_quaternion", frame=t + 1)
linear(cam)


def borders():
    """Where the four joins between the sets are in the picture, near edge of the floor to top of the wall."""
    return {"joins": [[[round(float(v), 1) for v in q] for q in project(sc, cam, [((k + 0.5) * SET, -4, -CAN), ((k + 0.5) * SET, WY, -CAN), ((k + 0.5) * SET, WY, 9)])] for k in range(4)],
            "x": round(camx(sc.frame_current + sc.frame_subframe - 1), 4)}


if a.pen:  # every part a grey of its own, so that each has an outline
    for o in bpy.data.objects:
        if o.name.startswith(("bead", "runner")) or {m.name for m in getattr(o.data, "materials", []) if m} & {"flesh", "skin", "seed"}:
            o.hide_render = True
            o.animation_data_clear()
    for n, o in enumerate((rim, lid, flap, tab, rivet)):
        for c in [q for q in bpy.data.objects if q.name.startswith(o.name)]:
            m_ = mat("part", Base_Color=(*[0.12 + 0.17 * n] * 3, 1))[0]
            for sl in c.material_slots:
                sl.link = "OBJECT"
                sl.material = m_
    flat(sc)
run(sc, "soda-pen" if a.pen else "soda", a, LAST, side=borders if a.pen else None)
