"""Cairn's 3D look: the palette (the same colours as ../treatment.md) and the three stones. Every shot starts here."""
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "..", "..", "tools", "blender"))
from common import *
from mark import pebbles, rest_on
from materials import painted_stone, stone

LICHEN = hexcol("#DFE2DB")
SLATE = hexcol("#1C2023")
BLAZE = hexcol("#FF5A1F")
DARK = hexcol("#33393D")
GREY = hexcol("#8A908C")
PALETTE = {"ground": None, "light": LICHEN, "dark": SLATE, "mid": GREY, "accent": BLAZE}
MARK = os.path.join(HERE, "..", "mark.json")


def cairn(**shape):
    """The mark in real stone, touching, base on z = 0: [dark, grey, blaze]."""
    base, middle, top = pebbles(MARK, **shape)
    lift = -min(verts(base, True)[:, 2])
    for ob in (base, middle, top):
        ob.location.z += lift
    assign(base, stone("dark stone", shade(DARK, 1.1), seed=1, vein=0.35, speckle=0.45))
    assign(middle, stone("grey stone", GREY, seed=2, vein=0.7, speckle=0.6))
    assign(top, painted_stone("blaze stone", BLAZE, GREY, seed=3, worn=0.5))
    bpy.context.view_layer.update()
    return [base, middle, top]
