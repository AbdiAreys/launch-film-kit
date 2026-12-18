"""The oak cutting board, seen from above at a steep three-quarter angle in low warm afternoon sun from frame-right.
Seven matte ceramic tiles sit on it with printed labels. On the snap beats the four matching tiles slide rigidly into a
tight 2x2 grid in the middle of the board; at clear the three tomato extras slide straight off to the right, out of frame.

Full-frame render (opaque). 240 frames, shot frames 0..239; Remotion plays <Shot3D name="board" i={f} />."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from look import *

film(__file__)
a = args()
E = events("board")
SNAP = E["snap"]
CLEAR = E["clear"]
LAST = 239

sc = reset()
cycles(sc, samples=48, exposure=0.0, view="Khronos PBR Neutral")
sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = 1920, 1080, 100

BOARD_W, BOARD_H, BOARD_T = 4.4, 3.2, 0.16
TILE_W, TILE_H, TILE_D = 1.0, 0.6, 0.12
Z = BOARD_T + TILE_D / 2

# ---------------------------------------------------------------- table and board
table = plane(60.0, loc=(0, 0, 0), name="oat table")
assign(table, oat_table())

board = prism("cutting board", rounded_rect(BOARD_W, BOARD_H, 0.18, seg=12), 0.0, BOARD_T, plane="XY", bevel=0.035, segments=5)
assign(board, oak())

# ---------------------------------------------------------------- ceramic tiles with printed labels
OAT, INK, TOMATO, GREEN = OAT, INK, TOMATO, GREEN
mats = {
    "oat": ceramic("oat ceramic", OAT),
    "green": ceramic("green ceramic", GREEN),
    "tomato": ceramic("tomato ceramic", TOMATO),
    "ink": ink_print("ink print", INK),
    "oat_print": ink_print("oat print", OAT),
}
LABELS = {
    "eggs": dict(text="3 EGGS", tile="oat", print="ink", start=(-1.55, 1.06), rot=11, final=(-0.5, 0.3)),
    "lemon": dict(text="½ LEMON", tile="oat", print="ink", start=(1.52, 1.02), rot=-8, final=(0.5, 0.3)),
    "spinach": dict(text="SPINACH", tile="green", print="oat_print", start=(-1.50, -1.00), rot=-13, final=(-0.5, -0.3)),
    "rice": dict(text="RICE", tile="oat", print="ink", start=(1.52, -0.98), rot=9, final=(0.5, -0.3)),
    "mustard": dict(text="MUSTARD", tile="tomato", print="oat_print", start=(-0.15, 1.18), rot=-5),
    "carrot": dict(text="1 CARROT", tile="tomato", print="oat_print", start=(0.05, -1.12), rot=6),
    "oats": dict(text="OATS", tile="tomato", print="oat_print", start=(1.58, 0.02), rot=-9),
}
SNAP_ORDER = ["eggs", "lemon", "spinach", "rice"]
TILES = {}

for name, d in LABELS.items():
    ob = prism(name, rounded_rect(TILE_W, TILE_H, 0.07, seg=10), -TILE_D / 2, TILE_D / 2, plane="XY", bevel=0.028, segments=4)
    assign(ob, mats[d["tile"]])
    ob.location = (d["start"][0], d["start"][1], Z)
    ob.rotation_euler = (0, 0, math.radians(d["rot"]))

    cu = bpy.data.curves.new("label " + name, "FONT")
    cu.body = d["text"]
    cu.align_x = "CENTER"
    cu.align_y = "CENTER"
    cu.size = 0.20
    cu.extrude = 0.0012
    txt = link(bpy.data.objects.new("label " + name, cu))
    assign(txt, mats[d["print"]])
    bpy.context.view_layer.update()
    w = txt.dimensions.x
    if w > 1e-6:
        cu.size *= min(1.0, 0.68 / w)
    bpy.context.view_layer.update()
    txt.parent = ob
    txt.matrix_parent_inverse = Matrix.Identity(4)
    txt.location = (0.0, 0.0, TILE_D / 2 + 0.0025)
    txt.rotation_euler = (0.0, 0.0, 0.0)
    TILES[name] = ob

bpy.context.view_layer.update()

# ---------------------------------------------------------------- motion: snaps, clears, slow push-in
CLEAR_DIST = 7.5


def slide_ease(u):
    """Rigid slide: eases out of rest and comes to rest on the landing frame."""
    return ease_in_out(u, 3)


def tile_pose(name):
    d = LABELS[name]
    x0, y0 = d["start"]
    r0 = math.radians(d["rot"])
    if "final" not in d:
        def at(t):
            u = ramp(t, CLEAR, CLEAR + 12)
            dx = CLEAR_DIST * (u * u)
            return Vector((x0 + dx, y0, Z)), (0.0, 0.0, r0)
        return at
    at_frame = SNAP[SNAP_ORDER.index(name)]
    x1, y1 = d["final"]

    def at(t):
        u = clamp01((t - (at_frame - 14)) / 14.0)
        e = slide_ease(u)
        return Vector((x0 + (x1 - x0) * e, y0 + (y1 - y0) * e, Z)), (0.0, 0.0, r0 * (1 - e))

    return at


for name, ob in TILES.items():
    bake(ob, tile_pose(name), LAST)

# ---------------------------------------------------------------- camera: steep three-quarter angle, slow push-in
TARGET = Vector((0.18, -0.24, 0.10))
START = TARGET + Vector((-0.93, -5.29, 6.05))
LENS = 50.0


def cam_at(t):
    # a slow, nearly constant push-in of about 6% across the shot
    s = 1.0 - 0.062 * (t / LAST)
    return TARGET + (START - TARGET) * s


def cam_pose(t):
    loc = cam_at(t)
    eul = (TARGET - loc).to_track_quat("-Z", "Y").to_euler()
    if cam_pose.last is not None:
        eul.make_compatible(cam_pose.last)
    cam_pose.last = eul.copy()
    return loc, eul


cam_pose.last = None
cam = camera(lens=LENS, loc=START, target=TARGET, fstop=None)
bake(cam, cam_pose, LAST)

# ---------------------------------------------------------------- light: low warm sun from frame-right, soft sky fill
sun_light((1.0, -0.16, 0.34), 3.6, angle=1.4, color=(1.0, 0.84, 0.64))
world(sc, (0.82, 0.87, 0.96, 1.0), 0.55)

if __name__ == "__main__":
    run(sc, "board", a, LAST + 1)
