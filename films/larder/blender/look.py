"""Larder's 3D look: the palette, the oak board, oat table and matte ceramic tiles. Every shot starts here."""
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "..", "..", "tools", "blender"))
from common import *
from nodes import Nodes

OAT = hexcol("#EFE7DA")
INK = hexcol("#1E1B16")
TOMATO = hexcol("#D8432B")
GREEN = hexcol("#1F4D36")
WHITE = hexcol("#FFFFFF")


def plain(name, colour, rough=0.6, spec=0.3):
    g = Nodes(name)
    g.set(Base_Color=colour, Roughness=rough, Specular_IOR_Level=spec)
    return g.mat


def oat_table():
    """The warm oat table under the board: matte, with the faintest tooth so the light does not go plastic."""
    g = Nodes("oat table")
    tooth = g.noise(1.6, 3, 0.6)
    g.set(Base_Color=g.blend(g.band(g.noise(120, 3, 0.55), 0.3, 0.72), shade(OAT, 0.97), mix(OAT, (1, 1, 1, 1), 0.03)),
          Roughness=g.band(tooth, 0.3, 0.7, 0.84, 0.94), Specular_IOR_Level=0.22)
    g.bump(tooth, 0.04)
    return g.mat


def oak(name="light oak"):
    """A warm light-oak board: long grain running along X, softened by two scales of noise."""
    g = Nodes(name)
    along = g.move(g.mm, scale=(0.045, 1.0, 1.0))
    grain = g.noise(18.0, 5, 0.62, 0.5, at=along)
    broad = g.noise(190.0, 4, 0.55, 0.3)
    fine = g.noise(3.2, 3, 0.6, 0.2, at=along)
    light, mid, dark = hexcol("#DEB77C"), hexcol("#C69A5E"), hexcol("#A27341")
    c = g.blend(g.band(broad, 0.30, 0.72), shade(mid, 0.86), mix(mid, light, 0.55))
    c = g.blend(g.mul(g.band(grain, 0.36, 0.66), 0.72), c, mix(mid, dark, 0.55))
    c = g.blend(g.mul(g.band(fine, 0.42, 0.70), 0.32), c, mix(light, mid, 0.32))
    g.set(Base_Color=c, Roughness=g.band(grain, 0.3, 0.7, 0.44, 0.60), Specular_IOR_Level=0.38)
    g.bump(grain, 0.11)
    g.bump(fine, 0.035)
    return g.mat


def ceramic(name, colour):
    """A matte glazed tile: one flat colour held almost true, with a very quiet tooth and soft sheen."""
    g = Nodes(name, seed=2.0)
    tooth = g.noise(1.4, 3, 0.55)
    c = g.blend(g.band(g.noise(26.0, 3, 0.5), 0.32, 0.7), shade(colour, 0.965), mix(colour, (1, 1, 1, 1), 0.035))
    g.set(Base_Color=c, Roughness=g.band(tooth, 0.3, 0.7, 0.50, 0.64), Specular_IOR_Level=0.34)
    g.bump(tooth, 0.025)
    return g.mat


def ink_print(name, colour):
    """Flat printed lettering on a tile."""
    g = Nodes(name)
    g.set(Base_Color=colour, Roughness=0.58, Specular_IOR_Level=0.28)
    return g.mat
