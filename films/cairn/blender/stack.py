"""The mark, built: three stones fall onto the lichen ground that Remotion paints, one a beat, and stay there.

RGBA: the stones and their shadow only. Completely still from frame 56, so Remotion can hold the last frame and move it.
stack.json has the stack's box and each stone's box in every frame."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from look import *

film(__file__)
a = args()
HITS = events("stack")["stone"]
STILL = 56
sc = reset()
cycles(sc, samples=96, transparent=True, exposure=0.0)
stones = cairn()
home = [ob.location.copy() for ob in stones]

# ---------------------------------------------------------------- the fall
G = 9.81 * 1.5 / FPS ** 2  # m per frame squared. Real gravity looks slow on a thing this small.
TILT = [(0.4, 1.4), (-0.5, -1.7), (0.6, 1.9)]  # degrees each stone rocks as it lands (towards us, sideways)
FALL_TILT = [(2, -5), (-3, 6), (4, -7)]


def settle(t):
    """0 after STILL: kills what is left of every wobble, so the last frames are identical."""
    return 1 - smooth(ramp(t, STILL - 8, STILL))


def pose(i):
    def at(t):
        d = t - HITS[i]
        loc, rx, ry = home[i].copy(), 0.0, 0.0
        if d < 0:  # falling, already at speed when it enters the frame
            loc.z += 0.5 * G * d * d + 0.028 * -d
            k = min(1, -d / 6)
            rx, ry = FALL_TILT[i][0] * k, FALL_TILT[i][1] * k
        else:  # a hop you feel more than see, and a rock that dies in half a second
            loc.z += 0.0016 * math.sin(math.pi * ramp(d, 0, 3)) + 0.0004 * math.sin(math.pi * ramp(d, 3, 5))
            rock = ring(d, 7.5, 4.2) * settle(t)
            rx, ry = TILT[i][0] * rock, TILT[i][1] * rock
        for j in range(i + 1, 3):  # the stones below take the knock of each new one
            knock = ring(t - HITS[j], 6, 2.6) * settle(t)
            loc.x += 0.0004 * (-1) ** j * knock
            ry += 0.32 * (-1) ** (j + i) * knock / (i + 1 if i == 0 else 1)
        return loc, (math.radians(rx), math.radians(ry), 0)
    return at


for i, ob in enumerate(stones):
    bake(ob, pose(i), 72)

# ---------------------------------------------------------------- ground and light: a north window, upper left
ground = plane(6)
ground.is_shadow_catcher = True
g = assign(ground, stone("ground", LICHEN, vein=0, pores=0, speckle=0, relief=0))
world(sc, mix(LICHEN, (0.75, 0.85, 1, 1), 0.3), 0.6)
area_light((-0.5, 0.3, 0.78), (0, 0, 0.04), 12.5, size=0.24, size_y=0.34, color=(1.0, 0.985, 0.96), name="window")
front = area_light((-0.75, -0.75, 0.6), (0, 0, 0.05), 7.5, size=0.7, color=(0.95, 0.98, 1.0), name="sky")
front.data.use_shadow = False  # it only opens up the faces we see; one shadow is enough

# ---------------------------------------------------------------- camera: straight on, a little above
cam = camera(lens=100, loc=(0, -1, 0.2), target=(0, 0, 0.05), fstop=11)


TALL, FLOOR = 0.66, 830 / 1080  # the finished stack: its share of the frame height, and where its base touches down


def frame_up(fmt):
    """Back off until the finished stack fills the frame as it should, centred left to right."""
    go(sc, 71)
    el, aim, dist = math.radians(9), Vector((0, 0, 0.055)), 0.7
    for _ in range(8):
        cam.location = aim + Vector((0, -math.cos(el), math.sin(el))) * dist
        look_at(cam, aim)
        bpy.context.view_layer.update()
        x0, y0, x1, y1 = bbox(sc, cam, stones)
        w, h = size(sc)
        m = dist * 36 / cam.data.lens / max(w, h)  # metres in a pixel
        aim += Vector((((x0 + x1) / 2 - w / 2) * m, 0, -(y1 - FLOOR * h) * m))
        dist *= (y1 - y0) / (TALL * h)
    cam.data.dof.focus_distance = dist - 0.03
    print("FRAMED", [round(v) for v in (x0, y0, x1, y1)], "distance", round(dist, 3))


def side():
    return {"stack": bbox(sc, cam, stones), "stones": [bbox(sc, cam, s) for s in stones]}


run(sc, "stack", a, 72, side, frame_up, hold=STILL)
