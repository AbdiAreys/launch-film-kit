"""The mark in six materials, six frames each, dead centre: same silhouette, same camera, another world.

    --variant slate | felt | chrome | terracotta | paper | brass      (no variant: all six, one after another)

The worlds themselves are in tools/blender/materials.py, because they work for any mark. Opaque. No JSON: every variant
puts the mark in the same place."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from look import *
import materials

film(__file__)
a = args()
LAST, PUSH = 6, 0.035
# Each world stands on one of Cairn's own colours. Dark, light, blaze, mid, light, dark: no two neighbours alike.
GROUND = {"slate": SLATE, "felt": LICHEN, "chrome": BLAZE, "terracotta": GREY, "paper": LICHEN, "brass": SLATE}


def build(material):
    OUTLINES.clear()
    sc = reset()
    cycles(sc, samples=96, blur=0)
    stones = pebbles(MARK, lumps={"slate": 0.05, "felt": 0.05}.get(material, 0.008))  # metal and thrown clay are even
    cam = materials.WORLDS[material](sc, stones, dict(PALETTE, ground=GROUND[material]))

    def frame_up(fmt):
        aim, dist = materials.frame_mark(sc, cam, stones)
        ahead = (aim - cam.location).normalized()
        turn, home, focus = cam.rotation_euler.copy(), cam.location.copy(), cam.data.dof.focus_distance
        bake(cam, lambda t: (home + ahead * dist * PUSH * t / (LAST - 1), turn), LAST)
        bake_value(cam.data, "dof.focus_distance", lambda t: focus - dist * PUSH * t / (LAST - 1), LAST)

    run(sc, f"barrage-{material}", a, LAST, setup=frame_up)


for m in [a.variant] if a.variant else materials.WORLDS:
    build(m)
