"""0.6 s of macro: one river stone comes down on another. Contact on the frame `hit`; dust lifts off the dry stone and
drifts; focus moves from the near edge of the slate back to the point where they meet. Opaque."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from look import *
from mathutils.noise import noise_vector
from mark import inflate, path_points
from nodes import Nodes

film(__file__)
a = args()
LAST, HIT = 18, events("flash")["hit"]
sc = reset()
cycles(sc, samples=128, exposure=0.35)

# ---------------------------------------------------------------- the two stones, far bigger in frame than in the stack
outlines = [np.array(path_points(s["d"])[0]) for s in json.load(open(MARK))["stones"]]


def boulder(name, i, wide, deep, **shape):
    o = outlines[i] * (1, -1)
    o = (o - (o.min(0) + o.max(0)) / 2) / np.ptp(o[:, 0]) * wide
    return inflate(name, o, deep, n=260, **shape)


slate = boulder("slate", 1, 0.094, 0.025, seed=5)
pale = boulder("pale", 2, 0.080, 0.024, seed=8)
pale.location.z = 0.1
pale.rotation_euler = TURN = (math.radians(-4), math.radians(-5), math.radians(16))
bpy.context.view_layer.update()
MEET = rest_on(pale, [slate])
for ob in (slate, pale):  # put the point of contact on the origin
    ob.location -= MEET
assign(slate, stone("wet slate", shade(DARK, 0.8), seed=1.3, wet=0.75, vein=0.5, speckle=0.6, pores=1.0, macro=True))
assign(pale, stone("pale stone", hexcol("#A9ADA6"), seed=2.2, vein=0.55, speckle=0.8, pores=1.1, macro=True))
for ob in (slate, pale):
    fine(ob, pixels=1.6)
HOME = pale.location.copy()


def drop(t):
    d = t - HIT
    if d < 0:
        z, rx, ry = 0.021 * (1 - ((t + 1) / (HIT + 1)) ** 2), -2.2 * -d / HIT, 1.4 * -d / HIT
    else:
        z, rx, ry = 0.00035 * math.sin(math.pi * ramp(d, 0, 2.5)), 0.5 * ring(d, 5, 2.4), -0.35 * ring(d, 5, 2.4)
    return HOME + Vector((0, 0, z)), (TURN[0] + math.radians(rx), TURN[1] + math.radians(ry), TURN[2])


bake(pale, drop, LAST)

# ---------------------------------------------------------------- dust: grains thrown outwards, then hanging in the light
rng = np.random.default_rng(4)
chips = []
for k in range(4):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=1)
    chip = bpy.context.object
    for v in chip.data.vertices:
        v.co += Vector(noise_vector(v.co * 1.3 + Vector((k * 7, 0, 0)))) * 0.45
    chip.hide_render = True
    g = Nodes(f"dust {k}")
    lit = hexcol("#D9DBD2")
    g.set(Base_Color=lit, Roughness=0.9, Emission_Color=lit, Emission_Strength=0.35)  # grains glow against the light
    chips.append(assign(chip, g.mat).data)


def throw(p0, way, reach, rise, born, spin):
    def at(t):
        d = t - born
        if d <= 0:
            return p0, (0, 0, 0)
        spent = 1 - math.exp(-d / 2.6)  # air stops a small grain almost at once
        p = p0 + way * reach * spent + Vector((0.00012 * d, 0, rise * spent + 0.00009 * d))
        return p, tuple(s * d for s in spin)
    return at


for k in range(2200):
    phi, out = rng.uniform(0, 2 * math.pi), rng.uniform(0.002, 0.019)
    way = Vector((math.cos(phi), math.sin(phi), 0))
    r = 0.000028 + 0.00013 * rng.random() ** 6
    grain = link(bpy.data.objects.new("grain", chips[k % 4]))
    grain.scale = (r,) * 3
    quick = rng.gamma(2.0, 0.5)
    bake(grain, throw(way * out + Vector((0, 0, -out * out * 5)), way, 0.013 * quick, 0.0008 + 0.009 * rng.random() * quick,
                      HIT + rng.uniform(0, 0.6), rng.uniform(-0.8, 0.8, 3)), LAST)
    for t in (-1, HIT - 1):  # nothing is in the air before the hit
        grain.hide_render = True
        grain.keyframe_insert("hide_render", frame=t + 1)
    grain.hide_render = False
    grain.keyframe_insert("hide_render", frame=HIT + 1)

# the dust too fine to see as grains: a low ring of haze that widens, rises and thins
g = Nodes("haze")
since = g.value("since", lambda t: max(0.0, t - HIT), LAST)
grown = g.value("grown", lambda t: 4 + 26 * ease_out((t - HIT) / 14, 2), LAST)
x, y, z = (g.axis(i, g.mm) for i in range(3))
away = g.math("SQRT", g.add(g.mul(x, x), g.mul(y, y)))
roll = g.noise(7, 5, 0.6, 1.2, at=g.move(g.mm, shift=(3, 8, 1)))
ringed = g.mul(g.band(away, g.mul(grown, 0.55), grown, 1.0, 0.0), g.band(away, 0.0, g.mul(grown, 0.5), 0.35, 1.0))
low = g.math("EXPONENT", g.math("DIVIDE", g.math("ABSOLUTE", g.add(z, g.mul(since, -0.25))), g.add(-1.6, g.mul(since, -0.22))))
thin = g.value("thin", lambda t: 0 if t < HIT else 900 * math.exp(-(t - HIT) / 7.0), LAST)
vol = g.node("ShaderNodeVolumeScatter")
vol.inputs["Color"].default_value = (0.86, 0.88, 0.85, 1)
vol.inputs["Anisotropy"].default_value = 0.35
g.plug(vol.inputs["Density"], g.mul(g.mul(g.mul(ringed, low), g.band(roll, 0.4, 0.75)), thin))
g.nt.nodes.remove(g.bsdf)
g.nt.links.new(vol.outputs[0], g.out.inputs["Volume"])
bpy.ops.mesh.primitive_cube_add(size=0.075)
haze = assign(bpy.context.object, g.mat)
put(sc.cycles, volume_step_rate=1.5, volume_max_steps=128)

# ---------------------------------------------------------------- dark ground, hard light from the upper left
world(sc, (0.10, 0.12, 0.14, 1), 0.35)
wall = plane(1.2, loc=(0, 0.45, 0), rot=(math.radians(90), 0, 0))
w = Nodes("dark")
w.set(Base_Color=SLATE, Roughness=0.9)
glow = w.band(w.math("SQRT", w.add(w.math("POWER", w.add(w.axis(0, w.mm), 60), 2), w.math("POWER", w.add(w.axis(1, w.mm), 10), 2))), 190, 0)
w.set(Emission_Color=mix(SLATE, GREY, 0.35), Emission_Strength=w.mul(glow, 0.5))
assign(wall, w.mat)
area_light((-0.20, -0.03, 0.22), (0, -0.02, 0), 1.5, size=0.035, size_y=0.07, color=(1.0, 0.98, 0.95), name="window")
area_light((-0.12, 0.24, 0.10), (0, 0, 0), 0.55, size=0.05, color=(0.9, 0.96, 1.0), name="behind")
area_light((-0.1, -0.45, 0.1), (0, -0.02, 0), 0.95, size=0.4, color=(0.86, 0.93, 1.0), name="sky")
area_light((0.3, -0.05, 0.12), (0, 0, 0), 0.35, size=0.12, color=(0.82, 0.9, 1.0), name="edge")

# ---------------------------------------------------------------- camera
EYE, AIM = Vector((0.02, -0.265, 0.045)), Vector((0.001, 0, 0.0))
cam = camera(lens=100, loc=EYE, target=AIM, fstop=9)
NEAR = Vector((0.0, -0.023, -0.012))  # the near shoulder of the slate


def shot(t):
    push = 0.94 - 0.05 * smooth(t / LAST)
    jolt = Vector((0.00012, 0, 0.00030)) * ring(t - HIT, 3.2, 1.8)
    cam.location = AIM + (EYE - AIM) * push
    look_at(cam, AIM)
    return cam.location + jolt, cam.rotation_euler.copy()


def focus(t):
    ahead = (AIM - EYE).normalized()
    at = NEAR.lerp(Vector((0, 0, 0)), smooth(ramp(t, 1, HIT + 4)))
    return (at - (AIM + (EYE - AIM) * (0.94 - 0.05 * smooth(t / LAST)))).dot(ahead)


bake(cam, shot, LAST)
bake_value(cam.data, "dof.focus_distance", focus, LAST)
run(sc, "flash", a, LAST)
