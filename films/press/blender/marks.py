"""One shot: the pick comes down and goes on flipping, and every time it lands it is made of something else and the ground
takes a new colour outwards from where it hit. The last landing is the
wedge of melon the film began with.

    blender -b --factory-startup -P films/press/blender/marks.py -- --pct 50 --samples 32
"""
import os
import sys

sys.path[:0] = [os.path.dirname(os.path.abspath(__file__)), os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..", "tools", "blender")]
import common
from common import *

common.film(__file__)
from props import *

a = args()
TEXD = common.TEX
sc = reset()
cycles(sc, samples=72, bounces=8, blur=0.7)
SIDE, R, T = 2.0, 0.15, 0.17


def photo(name, path, scale, at=(0.5, 0.5), rough=0.5, bump=0.35, **v):
    """A photograph laid flat over the mark: scale is how much of the picture the mark is wide."""
    m, t, b = mat(name, Roughness=rough, **v)
    uv = t.nodes.new("ShaderNodeUVMap")
    mp = t.nodes.new("ShaderNodeMapping")
    im = bpy.data.images.load(path, check_existing=True)
    asp = im.size[0] / im.size[1]
    mp.inputs["Scale"].default_value = (scale, scale * asp, 1)
    mp.inputs["Location"].default_value = (*at, 0)
    t.links.new(uv.outputs[0], mp.inputs[0])
    p = picture(t, path, mp.outputs[0])
    t.links.new(p.outputs[0], b.inputs["Base Color"])
    bp = t.nodes.new("ShaderNodeBump")
    bp.inputs["Strength"].default_value, bp.inputs["Distance"].default_value = bump, 0.02
    t.links.new(p.outputs[0], bp.inputs["Height"])
    t.links.new(bp.outputs[0], b.inputs["Normal"])
    return m


raw = os.path.join(common.REPO, "photos", "raw")
find = lambda k: next(os.path.join(raw, f) for f in os.listdir(raw) if f.startswith(k) and f.endswith(".jpg"))
fold = lambda *p, **v: surface(*p, coords="UV", **v)
# what each landing is made of, the ground it brings, and the ink of the words on it: (frame it lands, material, ground, ink)
# The film comes in at frame 48, leaves at 120 for the shot of the kit at work, and is back for the name.
LANDS = [
    (60, tortoiseshell(), "#0A8089", None),
    (72, photo("orange", find("slices_"), 0.66, (0.5, 0.5), 0.45, 0.4), "#DE2F78", "#FFE14A"),
    (78, fold("check", "gingham_check", 0.9, 0.35, 1.6), "#173A8C", "#FF8A3D"),
    (84, photo("peak", find("peaka_"), 0.36, (0.56, 0.60), 0.8, 0.3), "#D9420F", "#FFD9E6"),
    (90, photo("sea", find("zz-sea"), 0.5, (0.5, 0.5), 0.2, 0.3), "#5B1FD6", "#5DF2C0"),
    (96, photo("parrot", find("parrot_"), 0.30, (0.49, 0.62), 0.6, 0.3), "#0B66B8", "#FFE14A"),
    (102, photo("balloon", find("balloon_"), 0.44, (0.40, 0.58), 0.6, 0.2), "#0A7A48", "#FFB3D1"),
    (108, photo("sand", find("zz-sand"), 0.6, (0.5, 0.5), 0.9, 0.5), "#D4127A", "#BFF4FF"),
    (120, photo("melon", os.path.join(TEXD, "face.jpg"), 0.554, (0.18, 0.5), 0.3, 0.5, Coat_Weight=0.5), "#FFD000", None),
]
LAST = 288
TURN = 144  # the mark takes its place beside the name

rig = link(bpy.data.objects.new("rig", None))
PTS = mark_points(SIDE, R, 12)


def body(name, face, under, side):
    ob = prism(name, PTS, -T, T, bevel=0.0)
    add_bevel(ob, 0.045, 5, 40)
    ob.data.materials.clear()
    for m in (face, under, side):
        ob.data.materials.append(m)
    uv = ob.data.uv_layers[0] if ob.data.uv_layers else ob.data.uv_layers.new(name="UVMap")
    for p in ob.data.polygons:
        up = p.normal.z
        p.material_index = 0 if up > 0.5 else 1 if up < -0.5 else 2
        for li in p.loop_indices:
            c = ob.data.vertices[ob.data.loops[li].vertex_index].co
            # turned over about its long axis, the lower face must show the same picture the right way up
            uv.data[li].uv = (c.x / 2, (c.y if up > -0.5 else -c.y) / 2) if abs(up) > 0.5 else (c.x / 2 + c.y / 2, c.z / 2)
    ob.parent = rig
    for m, z in ((face, T), (under, -T)):
        if m.name == "melon":
            seeds(ob, z)
    return ob


pip, *_ = mat("pip", Base_Color=(0.012, 0.006, 0.004, 1), Roughness=0.16, Coat_Weight=0.8)


def seeds(ob, z):
    """The same five as in the first shot, on whichever face is melon. They are part of the body, so they come and go with it."""
    for x, y, turn in ((-0.30, 0.42, 0.5), (-0.38, 0.05, 0.1), (-0.28, -0.36, -0.4), (0.10, 0.16, 0.2), (0.16, -0.17, -0.2)):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=14, radius=1)
        s = bpy.context.object
        for v in s.data.vertices:
            k = 1 - 0.45 * max(0, v.co.x)
            v.co.y *= k
            v.co.z *= k
        s.scale, s.location, s.rotation_euler = (0.066, 0.040, 0.022), (x, y, z), (0, 0, turn)
        bpy.ops.object.shade_smooth()
        assign(s, pip)
        s.parent = ob


def show(ob, f0, f1):
    for o in (ob, *ob.children):
        for f, hid in ((-1, True), (f0, False), (f1, True)):
            o.hide_render = hid
            o.keyframe_insert("hide_render", frame=f + 1)


mats = [m for _, m, *_ in LANDS]
none = bpy.data.materials.new("none")
none.use_nodes = True
none.node_tree.links.new(none.node_tree.nodes.new("ShaderNodeBsdfTransparent").outputs[0], none.node_tree.nodes["Material Output"].inputs[0])


def passing(m, f0, f1, comes):
    """A copy of a material that is only on one side of a line, which crosses the mark from its flat side to its point. Two
    of them on the edge of the mark, one going and one coming, are how the edge changes without a frame where it flips."""
    c = m.copy()
    c.name = f"{m.name}-pass"
    t = c.node_tree
    tc, sep, lt = (t.nodes.new("ShaderNode" + k) for k in ("TexCoord", "SeparateXYZ", "Math"))
    clear, ms, out = t.nodes.new("ShaderNodeBsdfTransparent"), t.nodes.new("ShaderNodeMixShader"), t.nodes["Material Output"]
    lt.operation = "LESS_THAN" if comes else "GREATER_THAN"
    src = out.inputs[0].links[0].from_socket
    for a_, b_ in ((tc.outputs["Object"], sep.inputs[0]), (sep.outputs["X"], lt.inputs[0]), (lt.outputs[0], ms.inputs[0]), (clear.outputs[0], ms.inputs[1]), (src, ms.inputs[2]), (ms.outputs[0], out.inputs[0])):
        t.links.new(a_, b_)
    for f, x in ((f0 - 1, -1.6), (f0, -1.6), (f1, 1.6), (f1 + 1, 1.6)):
        lt.inputs[1].default_value = x
        lt.inputs[1].keyframe_insert("default_value", frame=f + 1)
    linear(t)
    return c


def turning(name, before, m, half, n):
    """The mark while it turns over: what was, on top; what comes, under it; and the edge going from one to the other."""
    w = max(1.0, n * 0.22)
    pair = [body(name + "a", before, m, passing(before, half - w, half + w, False)), body(name + "b", none, none, passing(m, half - w, half + w, True))]
    pair[1].scale = (1.004,) * 3  # two surfaces in exactly the same place, and only the first is seen
    return pair
f0 = -1
for i, (f, m, *_) in enumerate(LANDS):
    before = mats[i - 1] if i else m
    # in the air it turns once: what was up goes under
    start = LANDS[i - 1][0] if i else 48
    n = f - start
    pair = turning(f"mark{i}", before, m, start + n / 2, n) if i else [body("mark0", m, m, m)]
    for ob in pair:
        show(ob, start if i else -1, f)

    def pose(t, start=start, f=f, n=n, i=i):
        u = clamp01((t - start) / n)
        if i == 0:  # it comes down from the lens, still turning
            return (0, 0, 7.2 - 1.09 * (7.2 / 1.09) ** ease_in_out(u, 1.05)), (PI * ease_in_out(ramp(u, 0.3, 1), 1.25), 0, 0)
        high = {24: 2.8, 12: 1.55, 6: 0.95}[n]
        return (0, 0, 4 * high * u * (1 - u)), (PI * u, 0, 0)
    for ob in pair:
        bake(ob, pose, LAST)
rest = body("rest", mats[-1], mats[-1], mats[-1])  # after the last landing: a rock that dies away
show(rest, LANDS[-1][0], TURN)


def settle(t):
    g = max(0, t - LANDS[-1][0])
    k = math.exp(-g / 5) * math.sin(2 * PI * g / 7) * 0.09
    up = math.sin(PI * clamp01((g - 4) / (TURN - LANDS[-1][0] - 4))) ** 2  # and one breath before it goes to its place
    return (0, 0, abs(k) * 0.5 + 0.32 * up), (k - 0.20 * up, 0.16 * up, 0)


bake(rest, settle, LAST)

# beside the name it never lies still: it lifts and rolls on, slowly, and is something else each time its edge goes by
named = {m.name: m for m in mats}
ROLLS = [(TURN, 48, 2, "parrot", False), (TURN + 48, 24, 1, "sea", False), (TURN + 72, LAST - TURN - 72, 3, "melon", True)]  # from, frames, power, what comes up, slowing down?
before = mats[-1]
afloat = lambda t: 1.15 * ease_in_out(ramp(t, TURN, TURN + 30), 2) * (1 - ease_in_out(ramp(t, TURN + 88, LAST - 4), 2))
for i, (f, n, p_, up_, slow) in enumerate(ROLLS):
    m = named[up_]
    share = (lambda u, p_=p_, slow=slow: 1 - (1 - u) ** p_ if slow else u ** p_)
    half = next(k for k in range(n) if share(k / n) >= 0.5)
    pair = turning(f"roll{i}", before, m, f + half, 40)
    for ob in pair:
        show(ob, f, f + n if i < 2 else LAST + 5)
        bake(ob, lambda t, f=f, n=n, share=share: ((0, 0, afloat(t)), (PI * share(clamp01((t - f) / n)), 0, 0)), LAST)
    before = m

# ---------------------------------------------------------------- the ground: each landing's colour runs out from under it
fm, ft, fb = mat("ground", Roughness=0.92, Specular_IOR_Level=0.15)
tc, ln, nz = ft.nodes.new("ShaderNodeTexCoord"), ft.nodes.new("ShaderNodeVectorMath"), None
ln.operation = "LENGTH"
ft.links.new(tc.outputs["Object"], ln.inputs[0])
last_col = None
# the words run round the ground for ever in four rows, every other one the other way
ROW = 0.86
pos = ft.nodes.new("ShaderNodeSeparateXYZ")
ft.links.new(tc.outputs["Object"], pos.inputs[0])


def sums(op, x, y):
    k = ft.nodes.new("ShaderNodeMath")
    k.operation = op
    for sock, v in zip(k.inputs, (x, y)):
        if isinstance(v, (int, float)):
            sock.default_value = v
        else:
            ft.links.new(v, sock)
    return k.outputs[0]


row = sums("ADD", sums("DIVIDE", pos.outputs[1], ROW), 100)
odd = sums("SUBTRACT", sums("MULTIPLY", sums("MODULO", sums("FLOOR", row, 0), 2), 2), 1)
run_ = ft.nodes.new("ShaderNodeValue")
for t in steps(LAST):
    run_.outputs[0].default_value = 0.0062 * (t - 60) + 0.03 * sum(1 - math.exp(-(t - l[0]) / 2.5) for l in LANDS[:-1] if t >= l[0])
    run_.outputs[0].keyframe_insert("default_value", frame=t + 1)
at_ = ft.nodes.new("ShaderNodeCombineXYZ")
im_ = bpy.data.images.load(os.path.join(TEXD, "ground-whatever.png"))
im_.colorspace_settings.name = "Non-Color"
LONG = ROW * im_.size[0] / im_.size[1]
ft.links.new(sums("ADD", sums("DIVIDE", pos.outputs[0], LONG), sums("ADD", sums("MULTIPLY", run_.outputs[0], odd), sums("MULTIPLY", odd, 0.27))), at_.inputs[0])
ft.links.new(sums("FRACT", row, 0), at_.inputs[1])
words = ft.nodes.new("ShaderNodeTexImage")
words.image = im_
ft.links.new(at_.outputs[0], words.inputs[0])


def painted(g, ink):
    """The ground's colour, with the words on it if they have an ink."""
    k = ft.nodes.new("ShaderNodeMix")
    k.data_type = "RGBA"
    k.inputs[6].default_value, k.inputs[7].default_value = hexcol(g), hexcol(ink or g)
    ft.links.new(words.outputs[0], k.inputs[0])
    return k.outputs[2]


for i, (f, _, g, ink) in enumerate(LANDS):
    if last_col is None:
        rgb = ft.nodes.new("ShaderNodeRGB")
        rgb.outputs[0].default_value = hexcol(g)
        last_col = rgb.outputs[0]
        g, ink = "#BDF3E4", "#0A8089"
    lt, mx = ft.nodes.new("ShaderNodeMapRange"), ft.nodes.new("ShaderNodeMix")
    mx.data_type = "RGBA"
    ft.links.new(ln.outputs["Value"], lt.inputs[0])
    lt.inputs[3].default_value, lt.inputs[4].default_value = 1, 0
    for t in range(f - 1, f + 61):
        # it runs out at a pace the eye can follow: ten frames to the corner, so one ring is still going when the next starts
        rad = -0.1 if t < f else 0.45 + 0.27 * (t - f + 0.6)
        lt.inputs[1].default_value, lt.inputs[2].default_value = rad, rad + 0.012
        lt.inputs[1].keyframe_insert("default_value", frame=t + 1)
        lt.inputs[2].keyframe_insert("default_value", frame=t + 1)
    ft.links.new(lt.outputs[0], mx.inputs[0])
    ft.links.new(last_col, mx.inputs[6])
    ft.links.new(painted(g, ink), mx.inputs[7])
    last_col = mx.outputs[2]
linear(ft)
ft.links.new(last_col, fb.inputs["Base Color"])
floor = plane(60, (0, 0, -T))
assign(floor, fm)
# the edge and the coat of the mark would mirror a coloured ground and turn the melon purple: they mirror the light room instead
floor.visible_glossy = floor.visible_transmission = False

# ---------------------------------------------------------------- light and camera
world(sc, (1.0, 0.97, 0.95, 1), 0.40)
sun_light((-0.5, 0.55, 1.0), 3.3, angle=1.3, color=(1.0, 0.96, 0.9))
cam = camera(lens=50, loc=(0, 0, 7.2), target=(0, 0, 0))


def eye(t):
    u = ease_in_out(ramp(t, TURN - 4, TURN + 14), 2.4)
    # while there are words on the ground, the camera stands back from the mark so that they can be read
    back = 2.3 * (ease_in_out(ramp(t, 60, 73), 2) - ease_in_out(ramp(t, 108, 120), 2))
    return (0, -1.02 * u, 7.2 + 4.4 * u + back), (0, 0, 0)


bake(cam, eye, LAST)
run(sc, "marks", a, LAST)
