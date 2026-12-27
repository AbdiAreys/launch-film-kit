"""The film's 3D look: its palette, its scanned surfaces and its one light. Every shot starts here, so every shot is lit from the same side.

Copy this folder to films/<film>/blender/ and change the colours to the ones in theme.ts.

Nothing here makes a plain-coloured surface, on purpose. A rendered thing is made of something: a scan (`scan`), a photograph
wrapped on it, or the product's own screen (`texture` in common.py). If you have none of the three, draw it flat instead (docs/worlds.md)."""
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "..", "..", "tools", "blender"))
import common
from common import *
from nodes import Nodes

PAPER = hexcol("#F3F1EC")  # the ground Remotion paints: the render is transparent and only adds a shadow to it


def scan(name, tile=0.5, turn=0.0, bump=1.0, tint=None, coat=0.0):
    """A scanned surface from public/<film>/textures/<name>/. tile is how many metres one copy of the scan covers: use its real size.
    tint multiplies its colour, for a dyed cloth or a painted board. The grain stays."""
    folder = os.path.join(common.TEX, name)
    if not os.path.exists(os.path.join(folder, "Diffuse.jpg")):
        raise SystemExit(f"There is no scan in {folder}. Fetch it (free, public domain): python tools/blender/polyhaven.py public/{common.FILM}/textures {name}")
    g = Nodes(name)
    at = g.node("ShaderNodeMapping")
    at.inputs["Scale"].default_value = (1 / tile,) * 3
    at.inputs["Rotation"].default_value = (0, 0, turn)
    g.nt.links.new(g.node("ShaderNodeTexCoord").outputs["Object"], at.inputs[0])

    def layer(file, data=True):
        n = g.node("ShaderNodeTexImage", projection="BOX", projection_blend=0.1)
        n.image = bpy.data.images.load(os.path.join(folder, file), check_existing=True)
        if data:
            n.image.colorspace_settings.name = "Non-Color"
        g.nt.links.new(at.outputs[0], n.inputs[0])
        return n.outputs[0]

    colour = layer("Diffuse.jpg", data=False)
    g.set(Base_Color=g.blend(1.0, colour, hexcol(tint), "MULTIPLY") if tint else colour, Coat_Weight=coat, Coat_Roughness=0.15)
    if os.path.exists(os.path.join(folder, "Rough.jpg")):
        g.set(Roughness=layer("Rough.jpg"))
    relief = g.node("ShaderNodeNormalMap")
    relief.inputs["Strength"].default_value = bump
    g.nt.links.new(layer("nor_gl.jpg"), relief.inputs["Color"])
    g.set(Normal=relief.outputs[0])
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
    g = Nodes("ground")
    g.set(Base_Color=PAPER, Roughness=1.0)
    assign(ground, g.mat)
