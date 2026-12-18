"""Hush's 3D look: the night palette and the slate, bone and amber materials Slots is built from."""
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "..", "..", "tools", "blender"))
from common import *
from nodes import Nodes

NIGHT = hexcol("#0D1017")
SLATE = hexcol("#1C212B")
EDGE = hexcol("#2A303C")
BONE = hexcol("#ECE6DA")
QUIET = hexcol("#6B7180")
AMBER = hexcol("#F2A93B")
SCREEN = hexcol("#151922")
PALETTE = {"ground": NIGHT, "light": BONE, "dark": SLATE, "mid": QUIET, "accent": AMBER}


def matte_slate(name, colour=SLATE, rough=0.78, bump=0.16, seed=0.0, spec=0.32):
    """A matte dark-slate box surface: soft clouds, a little fine tooth, no gloss."""
    g = Nodes(name, seed)
    cloud = g.noise(170, 3, 0.55)
    fine = g.noise(11, 3, 0.65)
    c = g.blend(g.band(cloud, 0.32, 0.68), shade(colour, 0.88), mix(colour, (0.28, 0.32, 0.38, 1), 0.05))
    g.set(Base_Color=c, Roughness=g.band(fine, 0.30, 0.70, rough - 0.06, rough + 0.07), Specular_IOR_Level=spec)
    g.bump(fine, bump)
    g.bump(cloud, bump * 0.6)
    return g.mat


def frosted_slate(name, seed=0.0):
    """The thin slabs: darker slate with a frosted, slightly satin face."""
    g = Nodes(name, seed)
    cloud = g.noise(85, 4, 0.6)
    fine = g.noise(4.5, 3, 0.7)
    c = g.blend(g.band(cloud, 0.30, 0.70), shade(EDGE, 0.72), mix(EDGE, SLATE, 0.42))
    g.set(Base_Color=c, Roughness=g.band(fine, 0.25, 0.75, 0.30, 0.48), Specular_IOR_Level=0.5,
          Coat_Weight=0.22, Coat_Roughness=0.24)
    g.bump(fine, 0.045)
    return g.mat


def bone_ink(name):
    """Bone type in the dark scene: a matte bone that holds a little of its own light."""
    g = Nodes(name)
    g.set(Base_Color=BONE, Roughness=0.62, Specular_IOR_Level=0.3, Emission_Color=BONE, Emission_Strength=0.16)
    return g.mat


def amber_strip(name, strength=1.3):
    """The thin amber edge strip of each slab."""
    g = Nodes(name)
    g.set(Base_Color=AMBER, Roughness=0.42, Emission_Color=AMBER, Emission_Strength=strength)
    return g.mat


def glow_panel(name, strength_fn, last):
    """Dark until opened, then the warm amber light inside the 12:30 box."""
    g = Nodes(name)
    glow = g.value("glow", strength_fn, last)
    g.set(Base_Color=hexcol("#12161F"), Roughness=0.62, Specular_IOR_Level=0.2, Emission_Color=AMBER, Emission_Strength=glow)
    return g.mat
