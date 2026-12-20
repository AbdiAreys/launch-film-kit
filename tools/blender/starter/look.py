"""The film's 3D look: its palette and its one light. Every shot starts here, so every shot is lit from the same side.

Copy this folder to films/<film>/blender/ and change the colours to the ones in theme.ts."""
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "..", "..", "tools", "blender"))
from common import *
from nodes import Nodes

PAPER = hexcol("#F3F1EC")  # the ground Remotion paints: the render is transparent and only adds a shadow to it
INK = hexcol("#23262B")
ACCENT = hexcol("#2A52FF")


def satin(name, colour, roughness=0.38, coat=0.35):
    """Coated metal or good plastic: one soft highlight, no texture."""
    g = Nodes(name)
    g.set(Base_Color=colour, Roughness=roughness, Coat_Weight=coat, Coat_Roughness=0.12)
    return g.mat


def studio(sc, target=(0, 0, 0.1)):
    """One big key from the upper left, a wide weak fill, and a thin strip behind for the far edge. The key decides every
    shadow. Make it larger for a softer shadow, not weaker."""
    world(sc, mix(PAPER, (1, 1, 1, 1), 0.4), 0.45)
    area_light((-0.75, -0.55, 0.95), target, 15, size=0.55, size_y=0.75, color=(1.0, 0.985, 0.96), name="key")
    fill = area_light((0.95, -0.9, 0.45), target, 3.2, size=1.1, color=(0.94, 0.97, 1.0), name="fill")
    fill.data.use_shadow = False
    rim = area_light((0.5, 0.6, 0.5), target, 5, size=0.08, size_y=0.9, name="rim")
    rim.data.use_shadow = False  # one shadow in the picture, and it is the key's
    # a pale card the camera never sees, reflected across the front: without it a dark face is a flat shape
    area_light((-0.9, -1.0, 0.35), target, 5, size=0.5, size_y=1.2, name="card").data.use_shadow = False
    ground = plane(6)
    ground.is_shadow_catcher = True
    assign(ground, satin("ground", PAPER, 1.0, 0))
