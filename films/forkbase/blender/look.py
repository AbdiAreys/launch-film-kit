"""Forkbase's 3D look: paper, ink and one signal orange, plus the box and text builders every shot shares."""
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "..", "..", "tools", "blender"))
from common import *

PAPER = hexcol("#F2F1EC")
INK = hexcol("#111214")
ORANGE = hexcol("#FF4F00")


def material(name, colour, roughness=0.4, coat=0.0, coat_rough=0.1, spec=0.5):
    """A simple principled material: paper matte, ink slightly glossy, orange signal paint."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    b.inputs["Base Color"].default_value = colour
    b.inputs["Roughness"].default_value = roughness
    for key, value in (("Specular IOR Level", spec), ("Coat Weight", coat), ("Coat Roughness", coat_rough)):
        if key in b.inputs:
            b.inputs[key].default_value = value
    return m


def box(name, sx, sy, sz, loc=(0, 0, 0), bevel=0.0, mat=None, segments=3):
    """A beveled box centred at loc."""
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.scale(bm, vec=(sx, sy, sz), verts=bm.verts)
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    ob = link(bpy.data.objects.new(name, me))
    ob.location = loc
    if bevel:
        add_bevel(ob, bevel, segments)
    if mat:
        assign(ob, mat)
    return ob


def text_obj(name, body, size, loc, mat, extrude=0.012):
    """3D text from Blender's built-in font, lying flat on XY and centred on loc. Readable from the front-right camera."""
    cu = bpy.data.curves.new(name, "FONT")
    cu.body = body
    cu.size = size
    cu.align_x = "CENTER"
    cu.align_y = "CENTER"
    cu.extrude = extrude
    cu.resolution_u = 5
    ob = link(bpy.data.objects.new(name, cu))
    ob.location = loc
    assign(ob, mat)
    return ob
