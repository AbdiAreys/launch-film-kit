"""One object, lit well: a slab with a button on it, turning slowly to the light. Replace the object, keep the light.

Design one still first and show it to the owner:  npm run 3d -- <film> object --still 48
RGBA: the object and its shadow only. object.json has its box in every frame, to pin type to."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from look import *

film(__file__)
a = args()
FRAMES, REST = 72, 56  # it stops at REST and Remotion holds the last frame
sc = reset()
cycles(sc, samples=96, transparent=True)

# ---------------------------------------------------------------- the object: 24 x 16 x 3 cm, standing on the ground
body = prism("body", rounded_rect(0.24, 0.16, 0.026, 24), -0.015, 0.015, plane="XZ", bevel=0.005, segments=8)
assign(body, satin("body", INK))
button = prism("button", rounded_rect(0.052, 0.052, 0.0259, 48), -0.023, -0.010, plane="XZ", bevel=0.0035, segments=8)
assign(button, satin("button", ACCENT, 0.3))
button.parent = body
button.location = (0.066, 0, 0)

studio(sc, (0, 0, 0.08))


def pose(t):
    p = ease_out(ramp(t, 0, REST), 3)
    return Vector((0, 0, 0.08)), (0, 0, math.radians(-42 + 18 * p))


bake(body, pose, FRAMES)
cam = camera(lens=85, loc=(0, -1.25, 0.2), target=(0, 0, 0.078), fstop=11)
run(sc, "object", a, FRAMES, lambda: {"object": bbox(sc, cam, [body])}, hold=REST)
