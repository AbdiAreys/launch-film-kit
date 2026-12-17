"""A shader as plain expressions, instead of forty lines of node.inputs[...].default_value.

    g = Nodes("slate")
    grain = g.noise(0.6)                                  # a value 0..1, features about 0.6 mm wide
    g.set(Base_Color=g.blend(grain, DARK, LIGHT), Roughness=g.band(grain, 0.4, 0.6, 0.3, 0.5))
    g.bump(grain, 0.05)                                   # 0.05 mm deep
    ob.data.materials.append(g.mat)

Every function takes numbers, colours or the result of another function, and all sizes are millimetres on the object
itself, so a material keeps its scale when the object moves.
"""
from common import *


class Nodes:
    def __init__(self, name, seed=0.0, at="Object"):
        self.mat = bpy.data.materials.new(name)
        put(self.mat, use_nodes=True)
        self.nt = self.mat.node_tree
        self.bsdf = next(n for n in self.nt.nodes if n.type == "BSDF_PRINCIPLED")
        self.out = next(n for n in self.nt.nodes if n.type == "OUTPUT_MATERIAL")
        self.normal = None
        # coordinates in millimetres; the seed moves the pattern, so two stones are never the same stone
        p = self.node("ShaderNodeTexCoord").outputs[at]
        self.mm = self.move(p, scale=1000)
        self.at = self.move(p, scale=1000, shift=(seed * 371.0, seed * -233.0, seed * 117.0))

    # ------------------------------------------------ plumbing
    def node(self, kind, **props):
        n = self.nt.nodes.new(kind)
        for k, v in props.items():
            setattr(n, k, v)
        return n

    def plug(self, socket, v):
        if isinstance(v, bpy.types.NodeSocket):
            self.nt.links.new(v, socket)
        elif isinstance(v, (tuple, list)) and socket.type == "VECTOR":
            socket.default_value = v[:3]
        else:
            socket.default_value = v
        return socket

    def set(self, **inputs):
        """Principled BSDF inputs, with _ for spaces: set(Base_Color=..., Roughness=0.4)."""
        for k, v in inputs.items():
            self.plug(self.bsdf.inputs[k.replace("_", " ")], v)
        return self

    # ------------------------------------------------ values
    def math(self, op, a, b=0.0, c=None):
        n = self.node("ShaderNodeMath", operation=op)
        self.plug(n.inputs[0], a)
        self.plug(n.inputs[1], b)
        if c is not None:
            self.plug(n.inputs[2], c)
        return n.outputs[0]

    def mul(self, a, b):
        return self.math("MULTIPLY", a, b)

    def add(self, a, b):
        return self.math("ADD", a, b)

    def both(self, a, b):
        return self.math("MAXIMUM", a, b)

    def flip(self, a):
        return self.math("SUBTRACT", 1.0, a)

    def band(self, v, lo, hi, a=0.0, b=1.0):
        """a where v is under lo, b where it is over hi, and a soft step between. lo may be above hi."""
        if not isinstance(lo, bpy.types.NodeSocket) and not isinstance(hi, bpy.types.NodeSocket) and lo > hi:
            lo, hi, a, b = hi, lo, b, a
        n = self.node("ShaderNodeMapRange", interpolation_type="SMOOTHSTEP")
        for i, x in enumerate((v, lo, hi, a, b)):
            self.plug(n.inputs[i], x)
        return n.outputs[0]

    def blend(self, t, a, b, mode="MIX"):
        """Colour a where t is 0, b where it is 1."""
        n = self.node("ShaderNodeMix", data_type="RGBA", blend_type=mode)
        self.plug(n.inputs[0], t)
        self.plug(n.inputs[6], a)
        self.plug(n.inputs[7], b)
        return n.outputs[2]

    def lerp(self, t, a, b):
        n = self.node("ShaderNodeMix", data_type="FLOAT")
        self.plug(n.inputs[0], t)
        self.plug(n.inputs[2], a)
        self.plug(n.inputs[3], b)
        return n.outputs[0]

    def attr(self, name):
        return self.node("ShaderNodeAttribute", attribute_name=name).outputs[2]

    def value(self, name, at_frame, last):
        """A number that changes over the shot: at_frame(t) for every shot frame t."""
        n = self.node("ShaderNodeValue")
        n.name = name
        bake_value(self.nt, f'nodes["{name}"].outputs[0].default_value', at_frame, last)
        return n.outputs[0]

    def axis(self, i, at=None):
        n = self.node("ShaderNodeSeparateXYZ")
        self.plug(n.inputs[0], at or self.at)
        return n.outputs[i]

    # ------------------------------------------------ patterns
    def move(self, v, scale=1, turn=(0, 0, 0), shift=(0, 0, 0)):
        """Turn the pattern (degrees), then squeeze it: scale (1, 9, 9) makes streaks along the turned x axis."""
        if turn != (0, 0, 0) and scale != 1:
            v, turn = self.move(v, turn=turn), (0, 0, 0)
        n = self.node("ShaderNodeMapping")
        self.plug(n.inputs[0], v)
        n.inputs[1].default_value = shift
        n.inputs[2].default_value = [math.radians(a) for a in turn]
        n.inputs[3].default_value = scale if isinstance(scale, (tuple, list)) else (scale,) * 3
        return n.outputs[0]

    def add_vec(self, v, push):
        """Push a pattern's coordinates along z by a value: it wanders."""
        x = self.node("ShaderNodeCombineXYZ")
        self.plug(x.inputs[2], push)
        n = self.node("ShaderNodeVectorMath", operation="ADD")
        self.plug(n.inputs[0], v)
        self.plug(n.inputs[1], x.outputs[0])
        return n.outputs[0]

    def noise(self, mm, detail=4.0, rough=0.55, warp=0.0, at=None):
        n = self.node("ShaderNodeTexNoise")
        self.plug(n.inputs["Vector"], at or self.at)
        n.inputs["Scale"].default_value = 1 / mm
        n.inputs["Detail"].default_value = detail
        n.inputs["Roughness"].default_value = rough
        n.inputs["Distortion"].default_value = warp
        return n.outputs[0]

    def cells(self, mm, at=None, jitter=1.0):
        """Distance to the nearest of a scatter of points: 0 at the point, about 0.7 far from all of them."""
        n = self.node("ShaderNodeTexVoronoi")
        self.plug(n.inputs["Vector"], at or self.at)
        n.inputs["Scale"].default_value = 1 / mm
        n.inputs["Randomness"].default_value = jitter
        return n.outputs["Distance"]

    def veins(self, mm, width=0.02, warp=0.6, at=None, detail=3.0):
        """Thin wandering lines: 1 on the line. width is against mm."""
        n = self.noise(mm, detail, 0.45, warp, at)
        return self.band(self.math("ABSOLUTE", self.math("SUBTRACT", n, 0.5)), width, 0.0)

    def picture(self, img, at=None, colour=True):
        """An image on the object's UVs."""
        n = self.node("ShaderNodeTexImage", image=img, interpolation="Cubic", extension="EXTEND")
        if at:
            self.plug(n.inputs[0], at)
        return n.outputs[0]

    # ------------------------------------------------ relief
    def bump(self, height, mm, into="Normal", over=None):
        """Raise the surface by height (0..1) times mm. Calls add up. into="Coat Normal" dents only the wet or lacquered
        top layer."""
        n = self.node("ShaderNodeBump")
        n.inputs["Strength"].default_value = 1.0
        n.inputs["Distance"].default_value = mm / 1000
        self.plug(n.inputs["Height"], height)
        before = over if over is not None else (self.normal if into == "Normal" else None)
        if before:
            self.plug(n.inputs["Normal"], before)
        self.plug(self.bsdf.inputs[into], n.outputs[0])
        if into == "Normal":
            self.normal = n.outputs[0]
        return n.outputs[0]

    def displace(self, height, mm, mid=0.5):
        """Really move a dense mesh, for macro shots."""
        n = self.node("ShaderNodeDisplacement")
        self.plug(n.inputs["Height"], height)
        n.inputs["Midlevel"].default_value = mid
        n.inputs["Scale"].default_value = mm / 1000
        self.plug(self.out.inputs["Displacement"], n.outputs[0])
        put(self.mat, displacement_method="BOTH")
        put(self.mat.cycles, displacement_method="BOTH")
