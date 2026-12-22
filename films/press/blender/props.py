"""What the film's shots share: materials, keys, scans, and the play mark that every shot turns into."""
import math
import os

import bpy
import numpy as np
from mathutils import Vector

import common
from common import *

PI = math.pi
ASSETS = os.path.join(common.REPO, "out", "press", "assets")


def mat(name, **v):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    for k, x in v.items():
        b.inputs[k.replace("_", " ")].default_value = x
    return m, m.node_tree, b


def key(owner, path, fn, last):
    target, _, prop = path.rpartition(".")
    o = owner.path_resolve(target) if target else owner
    for t in steps(last):
        setattr(o, prop, fn(float(t)))
        owner.keyframe_insert(path, frame=t + 1)
    linear(owner)


def picture(t, path, vector=None, data=False, box=False):
    n = t.nodes.new("ShaderNodeTexImage")
    n.image = bpy.data.images.load(path, check_existing=not data)
    if data:
        n.image.colorspace_settings.name = "Non-Color"
    if box:
        n.projection, n.projection_blend = "BOX", 0.2
    if vector:
        t.links.new(vector, n.inputs[0])
    return n


def surface(name, folder, scale=1.0, turn=0.0, bump=1.0, coords="Object", tint=None, gain=1.0, plain=False, **v):
    """A scanned surface from the downloaded sets, laid over an object."""
    m, t, b = mat(name, **v)
    tc, mp = t.nodes.new("ShaderNodeTexCoord"), t.nodes.new("ShaderNodeMapping")
    mp.inputs["Scale"].default_value = (scale,) * 3
    mp.inputs["Rotation"].default_value = (0, 0, turn)
    t.links.new(tc.outputs[coords], mp.inputs[0])
    f = lambda k: os.path.join(ASSETS, folder, k + ".jpg")
    d = picture(t, f("Diffuse"), mp.outputs[0])
    out = d.outputs[0]
    if tint:
        mx = t.nodes.new("ShaderNodeMix")
        mx.data_type, mx.blend_type = "RGBA", "MULTIPLY"
        mx.inputs[0].default_value = 1.0
        mx.inputs[7].default_value = tuple(c * gain for c in hexcol(tint)[:3]) + (1,)
        t.links.new(out, mx.inputs[6])
        out = mx.outputs[2]
    if plain:  # the colour of the dye alone; the cloth is in the bumps
        b.inputs["Base Color"].default_value = hexcol(tint)
    else:
        t.links.new(out, b.inputs["Base Color"])
    if "Roughness" not in v and os.path.exists(f("Rough")):
        t.links.new(picture(t, f("Rough"), mp.outputs[0], data=True).outputs[0], b.inputs["Roughness"])
    nm = t.nodes.new("ShaderNodeNormalMap")
    nm.inputs["Strength"].default_value = bump
    t.links.new(picture(t, f("nor_gl"), mp.outputs[0], data=True).outputs[0], nm.inputs["Color"])
    t.links.new(nm.outputs[0], b.inputs["Normal"])
    return m


def tortoiseshell(deep=0.0):
    """deep: how far down in the block of shell this piece was cut, so that two pieces of a different thickness can match."""
    m, t, b = mat("shell", Roughness=0.16, Coat_Weight=1.0, Coat_Roughness=0.03, Transmission_Weight=0.25, IOR=1.45)
    tc, n1, n2, cr = (t.nodes.new("ShaderNode" + k) for k in ("TexCoord", "TexNoise", "TexNoise", "ValToRGB"))
    n1.inputs["Scale"].default_value, n1.inputs["Detail"].default_value = 2.1, 3
    n1.inputs["Distortion"].default_value = 1.6
    n2.inputs["Scale"].default_value = 9
    cut = t.nodes.new("ShaderNodeMapping")
    cut.inputs["Location"].default_value = (0, 0, deep)
    t.links.new(tc.outputs["Object"], cut.inputs[0])
    t.links.new(cut.outputs[0], n1.inputs["Vector"])
    t.links.new(n1.outputs[0], cr.inputs[0])
    e = cr.color_ramp.elements
    e[0].position, e[0].color = 0.36, hexcol("#2A0B04")
    e[1].position, e[1].color = 0.66, hexcol("#FFB13A")
    for p, c in ((0.45, "#6B1D07"), (0.54, "#D9651B")):
        k = e.new(p)
        k.color = hexcol(c)
    t.links.new(cr.outputs[0], b.inputs["Base Color"])
    return m


def mark_points(side=2.0, r=0.16, seg=14):
    """The play triangle with softened corners, pointing right, its middle at 0,0."""
    R = side / math.sqrt(3)
    c = [Vector((R * math.cos(a_), R * math.sin(a_))) for a_ in (0, 2 * PI / 3, 4 * PI / 3)]
    pts = []
    for i, p in enumerate(c):
        d = p.normalized()
        o = p - d * (2 * r)
        a0 = math.atan2(d.y, d.x) - PI / 3
        pts += [(o.x + r * math.cos(a0 + 2 * PI / 3 * k / seg), o.y + r * math.sin(a0 + 2 * PI / 3 * k / seg)) for k in range(seg + 1)]
    return pts
