"""Materials and worlds to put a mark in. All procedural: no image files, no downloads.

Materials: stone, painted_stone, felt, chrome, terracotta, paper, brass, limestone, honed_slate.
Worlds:    WORLDS[name](sc, mark_objects, palette) builds ground, light and camera around a mark and dresses it.
"""
from common import *
from nodes import Nodes

# The default colours of the worlds. A film passes its own dict with the same keys.
PALETTE = {
    "ground": None,  # None lets each world pick its own from the colours below
    "light": hexcol("#DFE2DB"),
    "dark": hexcol("#1C2023"),
    "mid": hexcol("#8A908C"),
    "accent": hexcol("#FF5A1F"),
}


# ---------------------------------------------------------------- stone
# A stone's seams: where each one sits (mm), how wide it is at most (mm), and how broken up (0 whole, 0.6 in pieces).
SEAMS = ((-17, 1.0, 0.5), (-4.5, 2.6, 0.36), (-1.2, 0.7, 0.42), (9, 1.1, 0.48), (21, 2.0, 0.4))


def stone(name, colour, seed=0.0, wet=0.0, vein=0.5, vein_colour=None, pores=1.0, speckle=0.5, relief=1.0, macro=False):
    """A river stone: worn smooth, with grain, pores and mineral veins. wet 0..1 darkens it and lays a film of water
    over it. macro adds the detail only a very close camera sees, and needs a dense mesh."""
    g = Nodes(name, seed)
    cloud = g.noise(34, 5, 0.6, 0.8)
    tone = g.noise(7, 6, 0.65, 0.3)
    grain = g.noise(0.55, 3, 0.7)
    c = g.blend(g.band(cloud, 0.32, 0.68), shade(colour, 0.66), mix(colour, (1, 1, 1, 1), 0.07))
    c = g.blend(g.mul(g.band(tone, 0.42, 0.72), 0.5), c, shade(colour, 0.5))
    # crystals: pale and dark grains of two sizes
    pale = mix(colour, (1, 1, 1, 1), 0.45)
    c = g.blend(g.mul(g.band(grain, 0.58, 0.74), 0.45 * speckle), c, pale)
    c = g.blend(g.mul(g.band(g.noise(1.3, 2, 0.6), 0.36, 0.24), 0.6 * speckle), c, shade(colour, 0.25))
    c = g.blend(g.mul(g.band(g.cells(2.3), 0.13, 0.08), 0.5 * speckle), c, pale)
    # veins: flat seams that were there before the river was, so they cross the stone in near-parallel bands
    vc = vein_colour or mix(colour, (0.9, 0.9, 0.86, 1), 0.75)
    lay = g.axis(2, g.move(g.mm, turn=(24 + 31 * seed, 17 - 23 * seed, 0)))
    lay = g.add(lay, g.add(g.mul(g.noise(30, 3, 0.5), 26), g.mul(g.noise(3.5, 4, 0.6), 1.6)))
    line = None
    for at_mm, wide, broken in SEAMS:
        d = g.math("ABSOLUTE", g.math("SUBTRACT", lay, at_mm + 14.7))
        w = g.mul(g.noise(9, 3, 0.6), wide)
        one = g.mul(g.band(g.math("SUBTRACT", d, w), 0.12, -0.12), g.band(g.noise(21, 3), broken - 0.05, broken + 0.07))
        line = g.both(line, one) if line else one
    line = g.mul(line, g.band(grain, 0.2, 0.55, 0.55, 1.0))
    c = g.blend(g.mul(line, vein), c, vc)
    # pores: pits of two sizes, only in patches
    pits = g.mul(g.band(g.cells(1.7), 0.21, 0.1), g.band(g.noise(11, 3), 0.44, 0.62))
    pits = g.both(pits, g.mul(g.band(g.cells(0.7), 0.26, 0.12), g.mul(g.band(g.noise(6, 3), 0.45, 0.6), 0.6)))
    pits = g.mul(pits, pores)
    c = g.blend(g.mul(pits, 0.75), c, shade(colour, 0.2))
    if wet:
        c = g.blend(wet * 0.62, c, g.blend(1.0, c, c, "MULTIPLY"))  # water fills the grain: darker and richer
        film = g.band(g.noise(19, 3, 0.5, 0.4), 0.3, 0.62, 0.55, 1.0)
        g.set(Coat_Weight=g.mul(film, wet), Coat_Roughness=g.lerp(film, 0.22, 0.045), Coat_IOR=1.33)
        g.bump(g.add(g.noise(5.5, 3), g.mul(grain, 0.25)), 0.11 * relief, into="Coat Normal")
    g.set(Base_Color=c, Roughness=g.band(grain, 0.3, 0.7, 0.5, 0.72), Specular_IOR_Level=0.45)
    g.bump(g.noise(13, 5, 0.6), 0.5 * relief)
    g.bump(g.noise(2.6, 6, 0.7), 0.24 * relief)
    g.bump(grain, 0.06 * relief)
    g.bump(g.flip(pits), 0.22 * relief)
    g.bump(line, 0.03 * relief)
    if macro:
        h = g.add(g.mul(g.noise(4.5, 6, 0.6), 0.6), g.mul(g.noise(0.9, 4, 0.6), 0.16))
        g.displace(g.math("SUBTRACT", h, g.mul(pits, 0.42)), 0.55, mid=0.38)
        g.bump(g.noise(0.14, 3, 0.7), 0.012)
    return g.mat


def painted_stone(name, paint, rock, seed=0.0, worn=0.5, gloss=0.42):
    """A stone with a coat of trail paint on it, gone where the stone has been knocked: at its ends and on its bumps."""
    g = Nodes(name, seed)
    grain = g.noise(0.6, 3, 0.7)
    r = g.blend(g.band(g.noise(17, 5, 0.6), 0.3, 0.7), shade(rock, 0.7), mix(rock, (1, 1, 1, 1), 0.2))
    r = g.blend(g.mul(g.band(grain, 0.55, 0.75), 0.5), r, mix(rock, (1, 1, 1, 1), 0.5))
    # where the paint is gone: more of it the more the stone curves ("wear"), broken up by the stone's own grain
    knock = g.add(g.mul(g.attr("wear"), 0.62), g.mul(g.noise(8, 6, 0.68, 0.4), 0.55))
    knock = g.add(knock, g.mul(g.noise(1.4, 4, 0.7), 0.16))
    edge = 0.93 - 0.2 * worn
    gone = g.band(knock, edge - 0.012, edge + 0.012)
    nick = g.mul(g.band(g.cells(4.6), 0.1, 0.07), g.band(g.noise(19, 2), 0.5, 0.58))  # small chips on the flats
    gone = g.both(gone, g.mul(nick, 1.0 if worn else 0.0))
    thin = g.band(knock, edge - 0.1, edge)  # rubbed thin around the bare patches
    p = g.blend(g.band(g.noise(24, 4, 0.6, 0.4), 0.3, 0.7), shade(paint, 0.9), mix(paint, (1.0, 0.35, 0.1, 1), 0.12))
    p = g.blend(g.mul(thin, 0.4), p, shade(paint, 0.62))
    dust = g.mul(g.band(g.noise(3.2, 5, 0.7), 0.56, 0.8), 0.16)
    p = g.blend(dust, p, mix(paint, (0.9, 0.85, 0.8, 1), 0.5))
    g.set(Base_Color=g.blend(gone, p, r), Roughness=g.lerp(gone, g.band(g.noise(3, 4), 0.3, 0.7, gloss - 0.06, gloss + 0.14), 0.75),
          Specular_IOR_Level=0.45)
    g.bump(g.noise(13, 5, 0.6), 0.45)
    g.bump(g.noise(2.4, 5, 0.65), 0.1)
    g.bump(g.noise(0.9, 2, 0.5, at=g.move(g.at, scale=(1, 1, 2.2))), 0.02)  # the brush
    g.bump(g.flip(gone), 0.11)  # the edge of the paint film
    return g.mat


# ---------------------------------------------------------------- soft, metal, clay and paper
def felt(name, colour, seed=0.0):
    """Wool felt: matted fibres lying every way, a soft edge to the light. Add real loose fibres with fuzz()."""
    g = Nodes(name, seed)
    fibres = None
    for turn in (10, 47, 81, 128, 162):
        lie = g.move(g.at, turn=(0, turn, turn * 0.3), scale=(1, 11, 11))
        f = g.band(g.noise(8, 2, 0.6, 0.9, at=lie), 0.52, 0.7)
        fibres = g.both(fibres, f) if fibres else f
    lump = g.noise(9, 4, 0.6)
    c = g.blend(g.band(lump, 0.3, 0.7), shade(colour, 0.82), mix(colour, (1, 1, 1, 1), 0.04))
    c = g.blend(g.mul(fibres, 0.6), c, mix(colour, (1, 1, 1, 1), 0.13))
    g.set(Base_Color=c, Roughness=1.0, Specular_IOR_Level=0.15, Sheen_Weight=0.4, Sheen_Roughness=0.5,
          Sheen_Tint=mix(colour, (1, 1, 1, 1), 0.2))
    g.bump(lump, 0.5)
    g.bump(fibres, 0.22)
    g.bump(g.noise(0.35, 3, 0.7), 0.05)
    return g.mat


def yarn(name, colour):
    """Waxed cotton thread."""
    g = Nodes(name)
    twist = g.noise(0.5, 2, 0.6, at=g.move(g.at, turn=(0, 45, 0), scale=(3, 3, 0.6)))
    g.set(Base_Color=g.blend(twist, shade(colour, 0.6), colour), Roughness=0.65, Sheen_Weight=0.3)
    g.bump(twist, 0.12)
    return g.mat


def fuzz(ob, count, length=0.0016, colour=(0.5, 0.5, 0.5, 1), keep=None, seed=0, thick=0.000016):
    """Loose fibres standing off a surface, curled, most of them lying down. keep(points, normals) picks where."""
    me = ob.data
    if not hasattr(bpy.data, "hair_curves"):
        return None
    me.calc_loop_triangles()
    tri = np.empty(len(me.loop_triangles) * 3, np.int32)
    me.loop_triangles.foreach_get("vertices", tri)
    P = to_world(ob, verts(ob))[tri.reshape(-1, 3)]
    N = np.cross(P[:, 1] - P[:, 0], P[:, 2] - P[:, 0])
    area = np.linalg.norm(N, axis=1)
    N /= np.maximum(area, 1e-16)[:, None]
    weight = area * (keep(P.mean(1), N) if keep else 1)
    rng = np.random.default_rng(seed)
    t = rng.choice(len(P), count, p=weight / weight.sum())
    u, v = rng.random((2, count))
    flip = u + v > 1
    u[flip], v[flip] = 1 - u[flip], 1 - v[flip]
    root = P[t, 0] + u[:, None] * (P[t, 1] - P[t, 0]) + v[:, None] * (P[t, 2] - P[t, 0])
    n = N[t]
    side = np.cross(n, rng.normal(size=(count, 3)))
    side /= np.linalg.norm(side, axis=1, keepdims=True)
    curl = np.cross(n, side)
    L = length * rng.gamma(2.5, 0.4, count)[:, None]
    up = rng.beta(1.2, 3.0, count)[:, None]
    bend = rng.uniform(-1, 1, count)[:, None]
    k = 6
    pts = np.stack([root + L * s * (side + n * up * (1.6 - s) + curl * bend * s) for s in np.linspace(0, 1, k)], 1)
    hc = bpy.data.hair_curves.new("fuzz")
    if not hasattr(hc, "add_curves"):
        print("NOTE: this Blender cannot add hair curves from Python: felt without loose fibres")
        return None
    hc.add_curves([k] * count)
    hc.attributes["position"].data.foreach_set("vector", pts.astype(np.float32).ravel())
    rad = hc.attributes.get("radius") or hc.attributes.new("radius", "FLOAT", "POINT")
    rad.data.foreach_set("value", np.tile(np.linspace(thick, thick * 0.4, k), count).astype(np.float32))
    g = Nodes("fibre")
    g.set(Base_Color=mix(colour, (1, 1, 1, 1), 0.12), Roughness=0.7, Sheen_Weight=0.4, Specular_IOR_Level=0.25)
    hc.materials.append(g.mat)
    return link(bpy.data.objects.new("fuzz", hc))


def chrome(name, tint=(0.93, 0.94, 0.95, 1), melt=0.0, seed=0.0):
    """Polished chrome. melt (mm) makes a flat face roll like liquid metal, so it finds something to reflect."""
    g = Nodes(name, seed)
    g.set(Base_Color=tint, Metallic=1.0, Roughness=g.band(g.noise(3, 4), 0.35, 0.75, 0.02, 0.045))
    if melt:
        g.bump(g.noise(42, 1, 0.5, 0.5), melt)
    g.bump(g.noise(34, 1), 0.1)  # poured metal is never quite even
    return g.mat


def brass(name, seed=0.0, along=0):
    """Brushed brass. along is the axis the brush ran along (0 x, 1 y, 2 z)."""
    g = Nodes(name, seed)
    stretch = [1.0, 1.0, 1.0]
    stretch[along] = 0.012
    hair = g.noise(0.16, 3, 0.7, at=g.move(g.at, scale=tuple(stretch)))
    deep = g.noise(0.6, 2, 0.6, at=g.move(g.at, scale=tuple(stretch)))
    gold, red = hexcol("#E3BC7A"), hexcol("#B9824A")
    c = g.blend(g.band(g.noise(24, 4, 0.6), 0.35, 0.75), gold, mix(gold, red, 0.35))
    c = g.blend(g.mul(g.band(hair, 0.45, 0.7), 0.35), c, red)
    g.set(Base_Color=c, Metallic=1.0, Roughness=g.band(deep, 0.3, 0.7, 0.2, 0.34), Anisotropic=0.6)
    g.bump(hair, 0.02)
    g.bump(g.band(deep, 0.5, 0.75), 0.016)
    return g.mat


def terracotta(name, seed=0.0, colour=hexcol("#A5573F"), rings=11.0):
    """Unglazed fired clay: matte, gritty, a few pinholes, and two or three faint finger rings, one every `rings` mm."""
    g = Nodes(name, seed)
    wander = g.mul(g.add(g.noise(60, 2, 0.5), -0.5), 2.0)
    wave = g.math("SINE", g.mul(g.add(g.add(g.axis(2, g.mm), wander), seed * 2.3), 2 * math.pi / rings))
    groove = g.mul(g.band(wave, 0.72, 1.0), g.band(g.noise(40, 2), 0.25, 0.5))  # a finger presses harder here than there
    grit = g.noise(0.42, 4, 0.75)
    sand = g.cells(0.85)
    c = g.blend(g.band(g.noise(34, 4, 0.55, 0.4), 0.28, 0.75), shade(colour, 0.74), mix(colour, hexcol("#C98A6F"), 0.22))
    c = g.blend(g.mul(g.band(g.noise(3.5, 5, 0.7), 0.45, 0.75), 0.3), c, shade(colour, 0.62))
    c = g.blend(g.mul(g.band(grit, 0.5, 0.75), 0.45), c, mix(colour, hexcol("#D9A98A"), 0.5))
    c = g.blend(g.mul(g.band(sand, 0.2, 0.1), 0.5), c, shade(colour, 0.42))
    c = g.blend(g.mul(g.band(g.cells(2.3, at=g.move(g.at, shift=(5, 5, 5))), 0.085, 0.05), 0.5), c, hexcol("#D8BCA8"))
    dust = g.mul(g.band(g.noise(26, 6, 0.72, 0.6), 0.42, 0.75), g.band(g.noise(0.9, 4, 0.75), 0.3, 0.65))
    c = g.blend(g.mul(dust, 0.38), c, hexcol("#CDA893"))  # the pale bloom an old flowerpot has
    hole = g.mul(g.band(g.cells(3.6, at=g.move(g.at, shift=(9, 2, 4))), 0.11, 0.07), g.band(g.noise(9, 2), 0.56, 0.64))
    c = g.blend(g.mul(hole, 0.85), c, shade(colour, 0.12))
    c = g.blend(g.mul(groove, 0.18), c, shade(colour, 0.5))
    g.set(Base_Color=c, Roughness=0.95, Specular_IOR_Level=0.12)
    g.bump(g.flip(groove), 0.28)
    g.bump(g.noise(5, 4, 0.6), 0.09)
    g.bump(grit, 0.10)
    g.bump(g.flip(g.band(sand, 0.22, 0.1)), 0.04)
    g.bump(g.flip(hole), 0.35)
    return g.mat


def paper(name, colour, picture=None, grain=1.0, press=0.0):
    """Uncoated stock. picture prints an image on the object's UVs; press sinks the dark parts of it into the sheet by
    that many millimetres, the way a letterpress does."""
    g = Nodes(name)
    pulp = g.noise(0.5, 5, 0.7)
    fibre = g.noise(1.6, 3, 0.6, 0.6, at=g.move(g.at, turn=(0, 0, 30), scale=(0.35, 1, 1)))
    flat = g.picture(picture) if picture else colour
    tone = g.blend(g.band(g.noise(40, 3), 0.3, 0.7), (0.965, 0.96, 0.95, 1), (1, 1, 1, 1))
    c = g.blend(1.0, flat, tone, "MULTIPLY")
    c = g.blend(g.mul(g.band(fibre, 0.6, 0.8), 0.04 * grain), c, shade(colour, 0.7))
    g.set(Base_Color=c, Roughness=0.86, Specular_IOR_Level=0.28, Sheen_Weight=0.08)
    g.bump(pulp, 0.02 * grain)
    g.bump(fibre, 0.025 * grain)
    if picture and press:
        g.bump(g.picture(bite(picture)), press)
    return g.mat


def bite(picture, spread=3.0):
    """How a printing plate dents soft paper: a blurred copy of the ink (1 is untouched paper), so the sheet rolls over
    around every letter. spread is in pixels of the picture."""
    w, h = picture.size
    px = np.empty(w * h * 4, np.float32)
    picture.pixels.foreach_get(px)
    ink = px.reshape(h, w, 4)[::-1, :, :3].min(-1)
    fy, fx = np.fft.fftfreq(h)[:, None], np.fft.rfftfreq(w)[None]
    soft = np.fft.irfft2(np.fft.rfft2(ink) * np.exp(-2 * (math.pi * spread) ** 2 * (fx ** 2 + fy ** 2)), (h, w))
    return image(picture.name + " bite", np.clip(soft, 0, 1), data=True)


def honed_slate(name, colour, scratches=None):
    """A slate table top: rubbed flat, faintly layered, with whatever chalk scratches you hand it."""
    g = Nodes(name)
    cloud = g.noise(150, 5, 0.55, 0.4)
    layer = g.noise(30, 7, 0.68, 0.5, at=g.move(g.at, turn=(0, 0, 14), scale=(0.22, 1, 1)))
    c = g.blend(g.band(cloud, 0.25, 0.75), shade(colour, 0.86), mix(colour, (0.5, 0.56, 0.6, 1), 0.035))
    c = g.blend(g.mul(g.band(layer, 0.5, 0.7), 0.6), c, mix(colour, (0.5, 0.55, 0.56, 1), 0.07))
    c = g.blend(g.mul(g.band(g.noise(0.9, 4, 0.75), 0.5, 0.8), 0.25), c, mix(colour, (0.5, 0.55, 0.56, 1), 0.25))
    c = g.blend(g.mul(g.band(g.cells(5.5), 0.06, 0.03), 0.4), c, hexcol("#8A908C"))
    if scratches:
        c = g.blend(g.picture(scratches), c, hexcol("#C9CEC8"))
    g.set(Base_Color=c, Roughness=g.band(layer, 0.3, 0.7, 0.38, 0.55), Specular_IOR_Level=0.45)
    g.bump(layer, 0.10)
    g.bump(g.noise(1.1, 5, 0.65), 0.05)
    return g.mat


def limestone(name, colour=hexcol("#D5D2C8")):
    """A pale sawn limestone: cloudy, with shell fragments, a little iron and fine pits."""
    g = Nodes(name)
    c = g.blend(g.band(g.noise(110, 6, 0.6, 0.5), 0.3, 0.7), shade(colour, 0.84), mix(colour, (1, 1, 1, 1), 0.12))
    c = g.blend(g.mul(g.band(g.noise(38, 6, 0.7, 1.0), 0.54, 0.8), 0.3), c, hexcol("#B9A98C"))
    crumb = g.noise(1.5, 5, 0.75)  # the grain of the stone itself
    c = g.blend(g.mul(g.band(crumb, 0.5, 0.72), 0.35), c, shade(colour, 0.62))
    c = g.blend(g.mul(g.band(crumb, 0.46, 0.3), 0.35), c, mix(colour, (1, 1, 1, 1), 0.5))
    for turn_, size_ in ((25, 4.2), (-50, 3.1)):  # shell fragments: thin pale slivers lying every way
        lie = g.move(g.at, turn=(0, 0, turn_), scale=(1, 3.4, 1))
        shell = g.mul(g.band(g.cells(size_, at=lie), 0.17, 0.13), g.band(g.noise(13, 3), 0.5, 0.58))
        c = g.blend(g.mul(shell, 0.4), c, mix(colour, (1, 1, 1, 1), 0.65))
    pit = g.both(g.mul(g.band(g.cells(2.1), 0.17, 0.11), g.band(g.noise(19, 3), 0.55, 0.66)),
                 g.mul(g.band(g.cells(0.9), 0.22, 0.12), g.band(g.noise(11, 3), 0.5, 0.64)))
    c = g.blend(g.mul(pit, 0.42), c, shade(colour, 0.4))
    g.set(Base_Color=c, Roughness=0.78, Specular_IOR_Level=0.35)
    g.bump(g.noise(9, 6, 0.7), 0.10)
    g.bump(crumb, 0.035)
    g.bump(g.flip(pit), 0.2)
    return g.mat


def plaster(name, colour):
    g = Nodes(name)
    trowel = g.noise(60, 6, 0.6, 0.4, at=g.move(g.at, turn=(0, 30, 0), scale=(0.6, 1, 1)))
    c = g.blend(g.band(trowel, 0.25, 0.75), shade(colour, 0.95), mix(colour, (1, 1, 1, 1), 0.02))
    g.set(Base_Color=c, Roughness=0.92, Specular_IOR_Level=0.2)
    g.bump(trowel, 0.35)
    g.bump(g.noise(2.2, 6, 0.7), 0.14)
    return g.mat


# ---------------------------------------------------------------- helpers for the worlds
def spread(obs):
    """The mark's outline points in the world (XZ), and its box: points, lowest z, centre."""
    pts = [np.concatenate(OUTLINES[o.name]) + (o.location.x, o.location.z) for o in obs]
    p = np.concatenate(pts)
    return p, p[:, 1].min(), (p.min(0) + p.max(0)) / 2


def contours(obs, gaps, n=420, wander=0.0, seed=0):
    """Rings around the mark at the given distances, like height lines on a map. wander (m) makes them drift."""
    p, _, mid = spread(obs)
    p = p[::max(1, len(p) // 500)]
    a = np.linspace(0, 2 * math.pi, n, endpoint=False)
    far = np.abs(p - mid).max() * 1.5 + max(gaps) + wander * 3
    r = np.linspace(0, far, 700)
    d = np.empty((n, len(r)), np.float32)
    for i, t in enumerate(a):
        q = mid + np.outer(r, (math.cos(t), math.sin(t)))
        d[i] = np.sqrt(((q[:, None] - p[None]) ** 2).sum(-1)).min(1)
    rng = np.random.default_rng(seed)
    waves = [(k, rng.uniform(0, 6.28), rng.uniform(0.3, 1) / k ** 0.6) for k in (2, 3, 5, 7)]
    out = []
    for j, gap in enumerate(gaps):
        drift = sum(w * np.sin(k * a + f + 0.25 * j) for k, f, w in waves) * wander * (0.4 + 0.6 * gap / max(gaps))
        inside = d < gap
        last = len(r) - 1 - np.argmax(inside[:, ::-1], axis=1)
        R = r[last] + drift
        soft = np.fft.rfft(R)  # height lines have no corners, and fewer the further they are from the hill
        soft *= np.exp(-(np.arange(len(soft)) / (15 / (1 + gap * 14))) ** 2)
        R = np.maximum(np.fft.irfft(soft, n), r[last] - gap * 0.35)
        out.append(mid + np.stack([R * np.cos(a), R * np.sin(a)], -1))
    return out


def along(path, step, dash, start=0.0):
    """Cut a closed path into dashes: a list of (points, length) pieces, `dash` long, one every `step`."""
    p = np.vstack([path, path[:1]])
    s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]
    count = max(3, round(s[-1] / step))
    at = (np.arange(count) + start) * s[-1] / count
    half = np.linspace(-dash / 2, dash / 2, 9)
    q = (at[:, None] + half) % s[-1]
    return np.stack([np.interp(q, s, p[:, 0]), np.interp(q, s, p[:, 1])], -1)


def stitches(name, path, surface, mat, step=0.0052, dash=0.0034, radius=0.00038):
    """A running stitch along a path on a surface: surface(points) gives the depth y under each (x, z)."""
    d = along(path, step, dash)
    y = surface(d.reshape(-1, 2)).reshape(d.shape[:2])
    ok = np.isfinite(y).all(1)
    rise = np.sin(np.linspace(0, math.pi, d.shape[1])) ** 0.5 * radius * 2.0 - radius * 1.1  # both ends dive into the cloth
    lines = [np.stack([c[:, 0], yy - rise, c[:, 1]], -1) for c, yy in zip(d[ok], y[ok])]
    ob = thread(name, lines, radius)
    ob.data.materials.append(mat)
    return ob


def front(obs):
    """A function that finds the front surface (smallest y) of the meshes under points (x, z); nan where there is none."""
    from mathutils.bvhtree import BVHTree
    dg = bpy.context.evaluated_depsgraph_get()
    trees = [(BVHTree.FromObject(o, dg), o.matrix_world.inverted(), o.matrix_world) for o in obs]

    def at(points):
        out = np.full(len(points), np.nan)
        for i, (x, z) in enumerate(points):
            for tree, inv, M in trees:
                hit = tree.ray_cast(inv @ Vector((x, -5, z)), (inv.to_3x3() @ Vector((0, 1, 0))).normalized())[0]
                if hit:
                    y = (M @ hit).y
                    out[i] = y if np.isnan(out[i]) else min(out[i], y)
        return out
    return at


def inset(outline, gap, n=240):
    """A closed outline moved inwards by gap (outwards if it is negative), dropping the bits that would cross."""
    p = np.vstack([outline, outline[:1]])
    s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]
    q = np.linspace(0, s[-1], n, endpoint=False)
    o = np.stack([np.interp(q, s, p[:, 0]), np.interp(q, s, p[:, 1])], -1)
    t = np.roll(o, -2, 0) - np.roll(o, 2, 0)
    t /= np.linalg.norm(t, axis=1, keepdims=True)
    area = np.sum(o[:, 0] * np.roll(o[:, 1], -1) - np.roll(o[:, 0], -1) * o[:, 1])
    i = o + np.stack([-t[:, 1], t[:, 0]], -1) * gap * np.sign(area)
    d = np.sqrt(((i[:, None] - o[None]) ** 2).sum(-1)).min(1)
    return i[d > abs(gap) * 0.93]


def flatten(obs, k):
    """Squash inflated stones front to back, so they sit on a wall like cushions. Slabs are left alone."""
    for o in obs:
        if o.get("round"):
            o.scale.y = k
    bpy.context.view_layer.update()


def sweep(colour_mat, floor, back=0.35, bend=0.22, width=3.0):
    """A studio sweep: a floor that curves up into a wall."""
    prof = [(-2.0, floor), (back - bend, floor)]
    prof += [(back - bend + bend * math.sin(a), floor + bend * (1 - math.cos(a))) for a in np.linspace(0, math.pi / 2, 40)[1:]]
    prof += [(back, floor + 3.0)]
    v = [(x, y, z) for y, z in prof for x in (-width / 2, width / 2)]
    f = [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(len(prof) - 1)]
    return assign(mesh("sweep", v, f), colour_mat)


def card(loc, target, size, colour, strength, name="card"):
    """A glowing card that only reflections see: the shape of a light in chrome or brass."""
    p = plane(size, loc=loc, name=name)
    look_at(p, target)
    p.rotation_euler.rotate_axis("X", math.pi)
    g = Nodes(name)
    g.set(Base_Color=(0, 0, 0, 1), Roughness=1.0, Specular_IOR_Level=0.0, Emission_Color=colour, Emission_Strength=strength)
    assign(p, g.mat)
    p.visible_camera = p.visible_diffuse = p.visible_shadow = False
    return p


LENS, UP = 85, 3.0


def stage_camera(fstop=5.6):
    """The camera every world shares: straight on, three degrees up. frame_mark() sets the distance."""
    return camera(lens=LENS, loc=(0, -0.5, 0.03), target=(0, 0, 0), fstop=fstop)


def frame_mark(sc, cam, obs, tall=0.58, wide=0.64, closer=1.0):
    """Back the camera off until the mark is dead centre and `tall` of the frame height (or `wide` of its width)."""
    p, _, mid = spread(obs)
    o = np.array([(x, 0, z) for x, z in p])
    aim, dist, el = Vector((mid[0], 0, mid[1])), 0.5, math.radians(UP)
    w, h = size(sc)
    for _ in range(8):
        cam.location = aim + Vector((0, -math.cos(el), math.sin(el))) * dist
        look_at(cam, aim)
        bpy.context.view_layer.update()
        q = project(sc, cam, o)
        lo, hi = q.min(0), q.max(0)
        m = dist * 36 / LENS / max(w, h)
        aim += Vector((((lo[0] + hi[0]) / 2 - w / 2) * m, 0, -((lo[1] + hi[1]) / 2 - h / 2) * m))
        dist *= max((hi[1] - lo[1]) / (tall * h), (hi[0] - lo[0]) / (wide * w))
    dist *= closer
    cam.location = aim + Vector((0, -math.cos(el), math.sin(el))) * dist
    look_at(cam, aim)
    near = min((o.matrix_world @ Vector(c)).y for o in obs for c in o.bound_box)
    cam.data.dof.focus_distance = dist + near * 0.75
    return aim, dist


# ---------------------------------------------------------------- the worlds
def world_slate(sc, obs, look):
    """River slate, wet, on a wet bed, with the light coming low from behind."""
    dark, mid = look["dark"], look["mid"]
    tones = [hexcol(h) for h in ("#4E595F", "#87948F", "#6B7874")]
    for i, o in enumerate(obs):
        assign(o, stone(f"river {i}", tones[i % 3], seed=1.1 + i, wet=1.0, vein=0.85, speckle=0.8))
    _, floor, _ = spread(obs)
    g = Nodes("river bed")
    ledge = g.noise(60, 7, 0.62, 0.9, at=g.move(g.at, scale=(0.6, 1.5, 1)))
    pool = g.band(ledge, 0.5, 0.43)
    c = g.blend(g.band(g.noise(16, 6, 0.65), 0.3, 0.7), shade(dark, 0.5), shade(mix(dark, mid, 0.3), 0.9))
    c = g.blend(pool, c, shade(dark, 0.22))
    g.set(Base_Color=c, Roughness=0.6, Coat_Weight=1.0, Coat_IOR=1.33, Coat_Roughness=g.lerp(pool, 0.16, 0.0))
    g.bump(g.math("MAXIMUM", ledge, 0.46), 14)
    g.bump(g.mul(g.noise(3.2, 6, 0.7), g.flip(pool)), 0.9)
    g.bump(g.mul(g.noise(3.2, 6, 0.7), g.flip(pool)), 0.6, into="Coat Normal")
    bed = assign(plane((3, 3), loc=(0, 0.6, floor)), g.mat)
    rng = np.random.default_rng(6)
    shells = [inflate_egg(k) for k in range(5)]
    for k in range(60):  # smaller stones around, out of focus, never in front of the mark
        x, y = rng.uniform(-0.34, 0.34), rng.uniform(-0.22, 0.5)
        r = rng.uniform(0.008, 0.026) * (1.5 if y > 0.2 else 1)
        if (abs(x) < 0.1 + 0.3 * max(0, -y) and y < 0.12) or y > 0.12 and abs(x) < 0.03:
            continue
        s = link(bpy.data.objects.new("pebble", shells[k % 5].data))
        s.scale = (r, r * rng.uniform(0.7, 1), r * rng.uniform(0.4, 0.7))
        s.location = (x, y, floor + s.scale.z * 0.75)
        s.rotation_euler = (rng.uniform(-0.2, 0.2), rng.uniform(-0.2, 0.2), rng.uniform(0, 6))
    world(sc, (0.30, 0.36, 0.40, 1), 0.16)
    area_light((-0.30, 0.55, 0.42), (0, 0, 0), 8, size=0.5, size_y=0.16, color=(0.93, 0.97, 1), name="sky behind")
    area_light((-0.45, -0.32, 0.5), (0, 0, 0), 8, size=0.12, size_y=0.3, color=(1, 0.98, 0.95), name="window")
    area_light((0.6, -0.5, 0.1), (0, 0, 0), 1.2, size=0.5, color=(0.8, 0.9, 1), name="fill")
    return stage_camera(4.0)


def inflate_egg(k):
    """One of a few small round stones to scatter."""
    from mark import sphere
    S, F = sphere(40)
    rng = np.random.default_rng(50 + k)
    for _ in range(4):
        n = rng.normal(size=3) * 1.6
        S = S * (1 + 0.07 * np.sin(S @ n + rng.uniform(0, 6)))[:, None]
    ob = mesh("egg", S, F)
    ob.hide_render = True
    tone = [hexcol(h) for h in ("#2B3135", "#49524F", "#3A4145", "#5E6662", "#33393D")][k]
    # the egg is about 2 units across, so the stone's millimetres have to grow with it
    m = stone(f"pebble {k}", tone, seed=20 + k, wet=0.9, vein=0.4)
    for n in m.node_tree.nodes:
        if n.type == "MAPPING" and n.inputs[3].default_value[0] == 1000:
            n.inputs[3].default_value = (18, 18, 18)
        if n.type == "BUMP":
            n.inputs["Distance"].default_value *= 1000 / 18
    return assign(ob, m)


def world_felt(sc, obs, look):
    """Felt cushions sewn onto a felt ground, with contour lines in running stitch."""
    ground = look["ground"] or look["light"]
    flatten(obs, 0.42)
    back = plane((1.4, 1.0), loc=(0, 0.004, 0), rot=(math.radians(90), 0, 0), name="felt ground")
    assign(back, felt("felt ground", ground))
    bright = sum(ground[:3]) > 0.5
    line = yarn("line", look["dark"] if bright else look["light"])
    wall = lambda pts: np.full(len(pts), 0.004)
    for i, ring_ in enumerate(contours(obs, [0.013, 0.027, 0.044, 0.064, 0.088, 0.116], wander=0.004, seed=2)):
        stitches(f"contour {i}", ring_, wall, line, step=0.0062, dash=0.0039, radius=0.00042)
    cloth = [hexcol(o["fill"]) for o in obs]
    for i, (o, c) in enumerate(zip(obs, cloth)):
        dull = mix(c, (0.5, 0.5, 0.5, 1), 0.04)
        assign(o, felt(f"felt {i}", dull, seed=i + 1))
        pale = sum(c[:3]) / 3 < 0.16 or c[0] > 0.8
        sew = yarn(f"thread {i}", look["light"] if pale else look["dark"])
        for path in OUTLINES[o.name]:
            p = inset(np.asarray(path) + (o.location.x, o.location.z), 0.0042)
            if len(p) > 12:
                stitches(f"stitch {i}", p, front([o]), sew, step=0.0054, dash=0.0034, radius=0.00042)
        fuzz(o, 42000, 0.0019, dull, keep=lambda P, N: (N[:, 1] < 0.4 * np.linalg.norm(N, axis=1)) * 1.0, seed=i)
    near = lambda P, N: np.ones(len(P))
    patch = grid("patch", 0.42, 0.26, 60, 40)
    patch.rotation_euler, patch.location = (math.radians(90), 0, 0), (0, 0.0039, 0)
    bpy.context.view_layer.update()
    fuzz(patch, 70000, 0.0021, ground, keep=near, seed=9)
    bpy.data.objects.remove(patch)
    world(sc, (0.86, 0.92, 1.0, 1), 0.32)
    area_light((-0.55, -0.42, 0.5), (0, 0, 0), 8.5, size=0.16, size_y=0.24, color=(1, 0.97, 0.92), name="window")
    area_light((0.5, -0.8, -0.1), (0, 0, 0), 2.2, size=0.6, color=(0.9, 0.95, 1), name="fill")
    return stage_camera(5.6)


def world_chrome(sc, obs, look):
    """Polished chrome on a seamless sweep of the accent colour. What you see in it is a drawn studio: the sweep, a hard
    dark horizon, a pale sky and two long windows."""
    ground = look["ground"] or look["accent"]
    for i, o in enumerate(obs):
        assign(o, chrome(f"chrome {i}", melt=0 if o.get("round") else 11, seed=0 if o.get("round") else 3.0 + i))
    _, floor, _ = spread(obs)
    sc.view_settings.view_transform = "Standard"  # keeps a saturated ground exactly its own colour
    g = Nodes("sweep")
    g.set(Base_Color=ground, Roughness=0.6, Specular_IOR_Level=0.2)
    # The chrome sees a small floor, not the wall: behind the mark it finds dark instead, which draws its edges.
    sweep(g.mat, floor, back=0.55, bend=0.3).visible_glossy = False
    p = Nodes("floor in the chrome")
    n = p.node("ShaderNodeVectorMath", operation="LENGTH")
    p.plug(n.inputs[0], p.move(p.mm, scale=(0.72, 1, 1)))
    far = n.outputs["Value"]  # mm from the middle: dark under the stones, then the full colour, then falling off to the horizon
    glow = p.mul(p.band(far, 18, 78, 0.10, 1.0), p.band(far, 80, 165, 1.0, 0.14))
    p.set(Base_Color=(0, 0, 0, 1), Specular_IOR_Level=0.0, Emission_Color=ground, Emission_Strength=p.mul(glow, 1.0))
    patch = assign(plane((0.5, 0.5), loc=(0, -0.02, floor + 0.0002)), p.mat)
    patch.visible_camera = patch.visible_diffuse = patch.visible_shadow = False
    w = bpy.data.worlds.new("studio")
    sc.world = w
    put(w, use_nodes=True)
    nt = w.node_tree
    N = nt.nodes.new
    out = next(n for n in nt.nodes if n.type == "OUTPUT_WORLD")
    sky, plain, pick, ray = N("ShaderNodeBackground"), N("ShaderNodeBackground"), N("ShaderNodeMixShader"), N("ShaderNodeLightPath")
    sep, rampn, co = N("ShaderNodeSeparateXYZ"), N("ShaderNodeValToRGB"), N("ShaderNodeTexCoord")
    nt.links.new(co.outputs["Generated"], sep.inputs[0])
    mp, behind, dim = N("ShaderNodeMapRange"), N("ShaderNodeMapRange"), N("ShaderNodeMix")
    mp.inputs[1].default_value, mp.inputs[2].default_value = -1, 1
    nt.links.new(sep.outputs[2], mp.inputs[0])
    nt.links.new(mp.outputs[0], rampn.inputs[0])
    dark, light = look["dark"], look["light"]
    stops = [(0.0, shade(dark, 0.5)), (0.44, shade(dark, 1.2)), (0.493, shade(ground, 0.75)), (0.5, shade(dark, 0.12)), (0.56, shade(dark, 0.5)),
             (0.61, shade(look["mid"], 0.9)), (0.70, light), (0.82, (1.5, 1.55, 1.6, 1)), (1.0, shade(look["mid"], 0.6))]
    els = rampn.color_ramp.elements
    while len(els) > 1:
        els.remove(els[-1])
    els[0].position, els[0].color = stops[0]
    for pos, col in stops[1:]:
        e = els.new(pos)
        e.color = col
    behind.inputs[1].default_value, behind.inputs[2].default_value = 0.1, 0.75
    nt.links.new(sep.outputs[1], behind.inputs[0])
    dim.data_type = "RGBA"
    nt.links.new(behind.outputs[0], dim.inputs[0])
    nt.links.new(rampn.outputs[0], dim.inputs[6])
    dim.inputs[7].default_value = shade(dark, 0.35)
    nt.links.new(dim.outputs[2], sky.inputs[0])
    sky.inputs[1].default_value = 0.9
    plain.inputs[0].default_value = (0.9, 0.93, 1, 1)
    plain.inputs[1].default_value = 0.5
    nt.links.new(ray.outputs["Is Glossy Ray"], pick.inputs[0])
    nt.links.new(plain.outputs[0], pick.inputs[1])
    nt.links.new(sky.outputs[0], pick.inputs[2])
    nt.links.new(pick.outputs[0], out.inputs[0])
    card((-0.55, -0.45, 0.35), (0, 0, 0), (0.10, 0.6), (1, 1, 1, 1), 9, "window left")
    card((-0.42, -0.52, 0.38), (0, 0, 0), (0.03, 0.6), (1, 1, 1, 1), 9, "window bar")
    card((0.65, -0.3, 0.25), (0, 0, 0), (0.12, 0.5), (0.85, 0.93, 1, 1), 5, "window right")
    key = area_light((-0.5, -0.3, 0.8), (0, 0, 0), 5.5, size=0.3, color=(1, 0.98, 0.95), name="key")
    key.visible_glossy = False
    lift = area_light((0.2, 0.1, 0.9), (0, 0.5, 0.1), 2.5, size=0.7, name="wall")
    lift.visible_glossy = False
    return stage_camera(8)


def world_terracotta(sc, obs, look):
    """Thrown clay in front of a plaster wall, in hard afternoon sun."""
    ground = look["ground"] or look["mid"]
    clays = [hexcol("#8F4A37"), hexcol("#A5573F"), hexcol("#B0664B")]
    for i, o in enumerate(obs):
        assign(o, terracotta(f"clay {i}", seed=2.0 + i, colour=clays[i % 3], rings=11.0 if o.get("round") else 38.0))
    _, floor, _ = spread(obs)
    wall = plaster("plaster", ground)
    sweep(wall, floor, back=0.13, bend=0.06)
    sun_light((-0.72, -0.62, 0.56), 5.0, angle=0.7, color=(1.0, 0.965, 0.91))
    world(sc, (0.72, 0.84, 1.0, 1), 0.36)
    return stage_camera(8)


def torn(outline, seed, rough=0.0005, wave=0.0):
    """A cut outline with the edge of torn paper."""
    rng = np.random.default_rng(seed)
    p = np.vstack([outline, outline[:1]])
    s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]
    n = int(s[-1] / 0.00035)
    q = np.linspace(0, s[-1], n, endpoint=False)
    o = np.stack([np.interp(q, s, p[:, 0]), np.interp(q, s, p[:, 1])], -1)
    t = np.roll(o, -3, 0) - np.roll(o, 3, 0)
    t /= np.maximum(np.linalg.norm(t, axis=1, keepdims=True), 1e-12)
    out = np.stack([t[:, 1], -t[:, 0]], -1)
    if np.sum(o[:, 0] * np.roll(o[:, 1], -1) - np.roll(o[:, 0], -1) * o[:, 1]) < 0:
        out = -out
    f = np.fft.rfftfreq(n, d=0.00035)  # noise that closes on itself: big tears, small tears, fibres
    amp = np.where(f > 0, 1 / np.maximum(f, 60) ** 1.05, 0) * (f < 900)
    z = np.fft.irfft(amp * np.exp(2j * math.pi * rng.random(len(f))), n)
    z /= z.std()
    return o + out * (rough * np.clip(z, -2.4, 2.4) + wave)[:, None]


def inside(point, outline):
    """Is the point within the closed outline?"""
    x, y = point
    a, b = np.asarray(outline), np.roll(outline, -1, 0)
    cross = (a[:, 1] > y) != (b[:, 1] > y)
    with np.errstate(divide="ignore", invalid="ignore"):
        at = a[:, 0] + (y - a[:, 1]) / (b[:, 1] - a[:, 1]) * (b[:, 0] - a[:, 0])
    return np.count_nonzero(cross & (x < at)) % 2 == 1


def sheet(name, outlines, y, colour, seed, thick=0.00028):
    """A torn sheet at depth y: the coloured face, and just behind it the white core that shows along the tear, around
    the outside and inside every hole."""
    holes = [sum(inside(o[0], q) for q in outlines if q is not o) % 2 for o in outlines]
    face = [torn(o, seed + k, 0.00042, 0.00075 if h else -0.00075) for k, (o, h) in enumerate(zip(outlines, holes))]
    ob = assign(cutout(name, face, thick), paper(name, colour, grain=2.2))
    ob.location.y = y
    rim = [torn(o, seed + 40 + k, 0.00026) for k, o in enumerate(outlines)]
    core = assign(cutout(name + " core", rim, thick), paper(name + " core", hexcol("#F4F3EC"), grain=3.0))
    core.location.y = y + thick
    return ob


def world_paper(sc, obs, look):
    """Torn paper in layers, like a relief map: the ground steps down to the mark, and each shape steps back up."""
    ground = look["ground"] or look["light"]
    step = 0.0021
    rings = contours(obs, [0.010, 0.026, 0.046, 0.070, 0.098], wander=0.006, seed=5)
    box = np.array([(0.5, 0.4), (-0.5, 0.4), (-0.5, -0.4), (0.5, -0.4)])
    floor = assign(plane((1.2, 1.0), loc=(0, 0.001, 0), rot=(math.radians(90), 0, 0)), paper("floor", shade(ground, 0.74), grain=2.2))
    for i, r in enumerate(rings):
        sheet(f"ground {i}", [box, r], -step * (i + 0.5), shade(ground, 0.80 + 0.055 * i), 100 + 7 * i)
    for i, o in enumerate(obs):
        o.hide_render = True
        c = hexcol(o["fill"])
        paths = [np.asarray(p) + (o.location.x, o.location.z) for p in OUTLINES[o.name]]
        if o.get("round"):
            p = paths[0]
            mid = (p.min(0) + p.max(0)) / 2
            half = np.ptp(p, axis=0) / 2
            rng = np.random.default_rng(60 + i)
            count = 6 if half[0] > 0.035 else 5
            for k in range(count):
                cut = k * half[1] / (count + 0.35)  # the same step all round, as height lines have
                q = mid + (p - mid) * (1 - cut / half) + rng.uniform(-1, 1, 2) * cut * 0.10
                tone = mix(shade(c, 0.86), mix(c, (1, 1, 1, 1), 0.3) if c[0] < 0.8 else mix(c, hexcol("#FF9A4D"), 0.6), k / (count - 1))
                sheet(f"layer {i}.{k}", [q], -step * (k + 1), tone, 200 + 31 * i + k)
        else:
            for k in range(3):  # a flat logo steps up too, and ends in its own colour
                q = [inset(p_, -0.0019 * (2 - k) * (-1 if sum(inside(p_[0], r) for r in paths if r is not p_) % 2 else 1)) if k < 2 else p_
                     for p_ in paths]
                sheet(f"layer {i}.{k}", q, -step * (k + 1), mix(c, (1, 1, 1, 1), (0.6, 0.25, 0)[k]), 200 + 31 * i + k)
    world(sc, (0.85, 0.92, 1.0, 1), 0.42)
    area_light((-0.75, -0.42, 0.72), (0, 0, 0), 17, size=0.09, size_y=0.12, color=(1, 0.975, 0.93), name="window")
    area_light((0.4, -0.9, 0.0), (0, 0, 0), 2.0, size=0.6, color=(0.92, 0.96, 1), name="fill")
    return stage_camera(8)


def world_brass(sc, obs, look):
    """Brushed brass let into a slate panel, with the contour lines inlaid in the same metal."""
    ground = look["ground"] or look["dark"]
    flatten(obs, 0.55)
    for i, o in enumerate(obs):
        assign(o, brass(f"brass {i}", seed=i + 1.0))
    back = plane((1.4, 1.0), loc=(0, 0.002, 0), rot=(math.radians(90), 0, 0), name="slate panel")
    assign(back, honed_slate("panel", ground))
    wire = brass("inlay", seed=7)
    for i, r in enumerate(contours(obs, [0.011, 0.024, 0.040, 0.060, 0.084, 0.112, 0.145], wander=0.005, seed=2)):
        c = np.vstack([r, r[:1]])
        t = thread(f"inlay {i}", [np.stack([c[:, 0], np.full(len(c), 0.00235), c[:, 1]], -1)], 0.00058)
        t.data.materials.append(wire)
    world(sc, (0.5, 0.55, 0.6, 1), 0.16)
    area_light((-0.45, -0.5, 0.55), (0, 0, 0), 12, size=0.3, size_y=0.6, color=(1, 0.95, 0.87), name="window")
    area_light((0.6, -0.35, 0.1), (0, 0, 0), 2.4, size=0.08, size_y=0.6, color=(0.75, 0.88, 1), name="edge")
    card((0.05, -0.8, 0.5), (0, 0, 0), (1.4, 0.34), (1, 0.95, 0.88, 1), 2.2, "strip")
    card((0.0, -0.7, -0.45), (0, 0, 0), (1.4, 0.4), (0.75, 0.72, 0.7, 1), 0.5, "floor")
    return stage_camera(8)


WORLDS = {"slate": world_slate, "felt": world_felt, "chrome": world_chrome, "terracotta": world_terracotta,
          "paper": world_paper, "brass": world_brass}
