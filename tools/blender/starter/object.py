"""One real thing, lit well, doing something flat paint cannot: a wooden box whose lid opens. Replace the box, keep the light.

It needs two scans (free, public domain):
    python tools/blender/polyhaven.py public/<film>/textures black_walnut_veneer_01 denim_fabric_05
Design one still first and show it to the owner:  npm run 3d -- <film> object --still 40
RGBA: the box and its shadow only. object.json has its place in every frame, to pin type to."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from look import *

film(__file__)
a = args()
FRAMES, REST = 72, 48  # it stops at REST and Remotion holds the last frame
sc = reset()
cycles(sc, samples=96, transparent=True)

# ---------------------------------------------------------------- the box: 26 x 17 x 8 cm, boards 9 mm thick, lined with cloth
W, D, H, T = 0.26, 0.17, 0.08, 0.009
wood = scan("black_walnut_veneer_01", tile=0.5, tint="#D9A87C", coat=0.25)
lining = scan("denim_fabric_05", tile=0.25, tint="#C9D2FF")


def board(name, w, d, h, x=0.0, y=0.0, z=0.0, mat=wood, bevel=0.0012):
    ob = prism(name, rounded_rect(w, d, 0.0012, 4), 0, h, bevel=bevel, segments=3)
    ob.location = (x, y, z)
    assign(ob, mat)
    return ob


box = [
    board("floor", W, D, T),
    board("front", W, T, H, y=-(D - T) / 2),
    board("back", W, T, H, y=(D - T) / 2),
    board("left", T, D - 2 * T, H, x=-(W - T) / 2),
    board("right", T, D - 2 * T, H, x=(W - T) / 2),
    board("lining", W - 2 * T, D - 2 * T, 0.004, z=T, mat=lining),
]
lid = board("lid", W + 0.004, D + 0.004, T)
for v in lid.data.vertices:  # it turns on its back edge
    v.co.y -= D / 2
under = board("under", W - 2 * T, D - 2 * T, 0.002, y=-D / 2, z=-0.002, mat=lining)
under.parent = lid
turn = bpy.data.objects.new("turn", None)
link(turn)
for ob in (*box, lid):
    ob.parent = turn

studio(sc, (0, 0, 0.06))
bake(turn, lambda t: (Vector((0, 0, 0)), (0, 0, math.radians(-34 + 12 * ease_out(ramp(t, 0, REST), 3)))), FRAMES)
bake(lid, lambda t: (Vector((0, D / 2, H)), (math.radians(-104 * ease_in_out(ramp(t, 6, REST), 3)), 0, 0)), FRAMES)
cam = camera(lens=70, loc=(0, -1.3, 0.62), target=(0, 0.02, 0.105), fstop=11)
run(sc, "object", a, FRAMES, lambda: {"object": bbox(sc, cam, [*box, lid])}, hold=REST)
