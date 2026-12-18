"""Three matte dark-slate mail-slot boxes on a dark floor, 09:00 / 12:30 / 18:00. Eight thin frosted slabs with an
amber edge strip slide in from frame-left into the 12:30 slot on one straight axis, one per beat, then the 12:30 louvre
shutter opens 90 degrees on its top hinge over eight frames and warm amber light spills out over the bevels and floor.

Opaque, procedural, baked keyframes only. Slab events and the open frame come from films/hush/timing.ts."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from look import *

film(__file__)
a = args()
E = events("slots")
SLIDE, OPEN = E["slide"], E["open"]
FRAMES = 216
LAST = FRAMES - 1

sc = reset()
cycles(sc, samples=36, exposure=0.0, view="Standard", blur=0.4)
sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = 1920, 1080, 100

# ---------------------------------------------------------------- dimensions
BOX_W, BOX_H = 2.2, 3.0
BOX_X = [-2.75, 0.0, 2.75]
FRONT_Y, BODY_FRONT_Y, BACK_Y = -0.62, -0.52, 0.58
ZSLOT = 1.25
OPEN_W, OPEN_H = 1.68, 0.52
COLLAR_W, COLLAR_H = 1.86, 0.70
SH_W, SH_H = 1.86, 0.70
SLAB_W, SLAB_H = 1.50, 0.40
SLAB_Y = -0.72
COLLAR_FRONT_SIDE, SHUTTER_Y_SIDE = -0.66, -0.68
COLLAR_FRONT_MID, SHUTTER_Y_MID = -0.78, -0.81
SLOT_PLANE_Y_MID = -0.77


def rect_pts(w, h):
    return [(-w / 2, -h / 2), (w / 2, -h / 2), (w / 2, h / 2), (-w / 2, h / 2)]


def slab_box(name, cx, cz, w, h, y0, y1, mat, bevel=0.018, r=0.035, segments=2):
    """A beveled slab in the XZ plane, w by h, extruded in y from y0 to y1."""
    ob = prism(name, rounded_rect(w, h, r), y0, y1, plane="XZ", bevel=bevel, segments=segments)
    ob.location.x, ob.location.z = cx, cz
    assign(ob, mat)
    return ob


# ---------------------------------------------------------------- floor and world
floor_mat = matte_slate("floor slate", hexcol("#0A0D13"), rough=0.46, bump=0.07, seed=7.0, spec=0.42)
floor = plane((44, 36), loc=(0, 2.0, -0.002), name="floor")
assign(floor, floor_mat)
world(sc, NIGHT, 0.85)

# ---------------------------------------------------------------- the three boxes, collars, shutters and labels
dark_slot = Nodes("slot dark")
dark_slot.set(Base_Color=hexcol("#07090D"), Roughness=0.72, Specular_IOR_Level=0.1)

glow_strength = lambda t: 1.25 * smooth(ramp(t, OPEN, OPEN + 8))
glow_mat = glow_panel("slot glow", glow_strength, LAST)

bone = bone_ink("bone labels")
shutter_mat = matte_slate("louvre slate", mix(SLATE, EDGE, 0.45), rough=0.62, bump=0.10, seed=4.0, spec=0.36)

LABELS = ["09:00", "12:30", "18:00"]
shutters = []

for k, cx in enumerate(BOX_X):
    boxmat = matte_slate(f"box slate {k}", SLATE, rough=0.78, bump=0.16, seed=1.0 + k, spec=0.32)
    body = prism(f"body {k}", rounded_rect(BOX_W, BOX_H, 0.09), BODY_FRONT_Y, BACK_Y, plane="XZ", bevel=0.045, segments=3)
    body.location.x, body.location.z = cx, BOX_H / 2
    assign(body, boxmat)

    # front frame around the slot opening: four beveled panels over the recessed body front
    ow, oh = OPEN_W / 2, OPEN_H / 2
    z0, z1 = ZSLOT - oh, ZSLOT + oh
    slab_box(f"front bottom {k}", cx, z0 / 2, BOX_W, z0, FRONT_Y, BODY_FRONT_Y, boxmat, bevel=0.012, r=0.02)
    slab_box(f"front top {k}", cx, (z1 + BOX_H) / 2, BOX_W, BOX_H - z1, FRONT_Y, BODY_FRONT_Y, boxmat, bevel=0.012, r=0.02)
    side_w = (BOX_W - OPEN_W) / 2
    slab_box(f"front left {k}", cx - (ow + side_w / 2), ZSLOT, side_w, OPEN_H, FRONT_Y, BODY_FRONT_Y, boxmat, bevel=0.012, r=0.02)
    slab_box(f"front right {k}", cx + (ow + side_w / 2), ZSLOT, side_w, OPEN_H, FRONT_Y, BODY_FRONT_Y, boxmat, bevel=0.012, r=0.02)

    # protruding slot collar, open in the middle. The middle box's hood stands further out: the slabs slide across
    # the outside of the side boxes' shutters and disappear in behind the middle louvre.
    mid = k == 1
    cw, ch = COLLAR_W / 2, COLLAR_H / 2
    cy0, cy1 = (COLLAR_FRONT_MID if mid else COLLAR_FRONT_SIDE), FRONT_Y
    cbev = 0.024 if mid else 0.012
    slab_box(f"collar top {k}", cx, ZSLOT + (oh + ch) / 2, COLLAR_W, ch - oh, cy0, cy1, boxmat, bevel=cbev, r=0.03, segments=3)
    slab_box(f"collar bottom {k}", cx, ZSLOT - (oh + ch) / 2, COLLAR_W, ch - oh, cy0, cy1, boxmat, bevel=cbev, r=0.03, segments=3)
    slab_box(f"collar left {k}", cx - (ow + cw) / 2, ZSLOT, cw - ow, OPEN_H, cy0, cy1, boxmat, bevel=cbev, r=0.03, segments=3)
    slab_box(f"collar right {k}", cx + (ow + cw) / 2, ZSLOT, cw - ow, OPEN_H, cy0, cy1, boxmat, bevel=cbev, r=0.03, segments=3)

    # the slot plane sits just behind the collar lip: dark while closed, amber-lit when the middle one opens
    slot = plane((OPEN_W, OPEN_H), loc=(cx, SLOT_PLANE_Y_MID if mid else -0.64, ZSLOT), rot=(math.radians(90), 0, 0), name=f"slot plane {k}")
    assign(slot, glow_mat if mid else dark_slot.mat)

    # shutter hinged at its top edge
    shut_y = SHUTTER_Y_MID if mid else SHUTTER_Y_SIDE
    hinge = link(bpy.data.objects.new(f"hinge {k}", None))
    hinge.location = (cx, shut_y, ZSLOT + SH_H / 2)
    shutters.append(hinge)
    panel = prism(f"shutter {k}", rounded_rect(SH_W, SH_H, 0.035), -0.0175, 0.0175, plane="XZ", bevel=0.015, segments=2)
    panel.parent = hinge
    panel.location = (0, 0, -SH_H / 2)
    assign(panel, shutter_mat)
    for r in range(4):
        rib = prism(f"louvre {k}.{r}", rounded_rect(SH_W - 0.16, 0.065, 0.015), -0.009, 0.009, plane="XZ", bevel=0.008, segments=2)
        rib.parent = hinge
        rib.location = (0, -0.0265, -0.11 - r * 0.13)
        assign(rib, shutter_mat)

    # bone label on the box front, above the slot
    cu = bpy.data.curves.new(f"label {k}", "FONT")
    cu.body = LABELS[k]
    cu.align_x, cu.align_y = "CENTER", "CENTER"
    cu.size = 0.40
    cu.extrude = 0.005
    cu.bevel_depth = 0.0015
    txt = link(bpy.data.objects.new(f"label {k}", cu))
    txt.location = (cx, -0.632, 2.18)
    txt.rotation_euler = (math.radians(90), 0, 0)
    assign(txt, bone)

# ---------------------------------------------------------------- the eight frosted slabs
slab_mat = frosted_slate("frosted slab slate")
strip_mat = amber_strip("amber edge strip", 1.3)
slabs = []

for i, ev in enumerate(SLIDE):
    root = link(bpy.data.objects.new(f"slab {i}", None))
    root.empty_display_size = 0.1
    main = prism(f"slab body {i}", rounded_rect(SLAB_W, SLAB_H, 0.045), -0.0175, 0.0175, plane="XZ", bevel=0.014, segments=2)
    main.parent = root
    main.location = (0, 0, 0)
    assign(main, slab_mat)
    strip = prism(f"slab strip {i}", rounded_rect(0.030, SLAB_H, 0.008), -0.027, 0.027, plane="XZ", bevel=0.006, segments=2)
    strip.parent = root
    strip.location = (SLAB_W / 2 - 0.008, 0, 0)
    assign(strip, strip_mat)
    slabs.append((root, ev))

TRAVEL = 16
X_START = -6.0
for root, ev in slabs:
    def pose(t, ev=ev):
        p = ease_in_out(ramp(t, ev - TRAVEL, ev), 3)
        x = X_START * (1.0 - p)
        return Vector((x, SLAB_Y, ZSLOT)), (0.0, 0.0, 0.0)
    bake(root, pose, LAST)

# ---------------------------------------------------------------- shutters: the middle one opens on OPEN over 8 frames
for k, hinge in enumerate(shutters):
    if k != 1:
        continue
    def hinge_pose(t, hinge=hinge):
        p = smooth(ramp(t, OPEN, OPEN + 8))
        return hinge.location.copy(), (math.radians(-90.0) * p, 0.0, 0.0)
    bake(hinge, hinge_pose, LAST)

# ---------------------------------------------------------------- camera: low and frontal, slow dolly-in to the middle box
cam = camera(lens=38, loc=(0, -9.4, 1.05), target=(0, 0, 1.38))


def cam_pose(t):
    p = smooth(t / LAST)
    loc = Vector((0.0, -9.4 + 1.5 * p, 1.05))
    target = Vector((0.0, 0.0, 1.38))
    eul = (target - loc).to_track_quat("-Z", "Y").to_euler()
    return loc, eul


bake(cam, cam_pose, LAST)

# ---------------------------------------------------------------- one cool key light and the amber light inside 12:30
area_light((-4.2, -5.2, 4.8), (0, 0, 1.5), 450, size=4.2, size_y=3.2, color=(0.70, 0.80, 1.0), spread=130, name="cool key")
amber = area_light((0.0, -1.0, 1.22), (0.0, -2.8, 0.1), 0, size=2.0, size_y=0.5, color=(1.0, 0.46, 0.10), spread=145, name="amber spill")
bake_value(amber.data, "energy", lambda t: 90.0 * smooth(ramp(t, OPEN, OPEN + 8)), LAST)

# ---------------------------------------------------------------- render
if __name__ == "__main__":
    run(sc, "slots", a, FRAMES)
