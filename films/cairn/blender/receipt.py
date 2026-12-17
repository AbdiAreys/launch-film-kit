"""The decision, printed on a heavy card and held down by the cairn. The camera starts low across the headline and settles
straight above the card, so the cut to the flat interface has nothing left to hide.

Opaque. receipt.json has the card's four corners (tl, tr, br, bl) in every frame. From frame STILL on nothing moves and the
card is a perfect upright rectangle, 88% of the frame height."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from look import *
from materials import limestone, paper

film(__file__)
a = args()
LAST, SETTLE, STILL = 72, events("receipt")["settle"], 66
W, H, THICK = 0.160, 0.200, 0.0015
TALL = 0.88  # the card's share of the frame height at the end
sc = reset()
cycles(sc, samples=96, exposure=0.0)


# ---------------------------------------------------------------- the card
def blank():
    """Stands in for receipt.png: a headline, three lines, and the empty corner for the stones."""
    img = np.ones((1500, 1200, 3)) * 0.985
    img[260:340, 96:840] = img[370:450, 96:680] = 0.12
    for y in (630, 850, 1070):
        img[y:y + 40, 190:980] = 0.2
    return img


NX, NY = 64, 80
card = grid("card", W, H, NX, NY)
FLAT = verts(card)
CORNER = np.array([W / 2 - 0.0135, H / 2 - 0.0115])  # where the stones stand, inside the empty top right corner
away = np.linalg.norm(FLAT[:, :2] - CORNER, axis=1)
away = np.clip((away - 0.02) / (away.max() - 0.02), 0, 1) ** 2


def slap(t):
    """The stones hold one corner; the rest springs down and slaps the desk on the frame `settle`."""
    d = t - SETTLE
    lift = 0.015 * (1 - ((t + 1.5) / (SETTLE + 1.5)) ** 2.2) if d < 0 else 0.0011 * math.sin(math.pi * ramp(d, 0, 3.5))
    P = FLAT.copy()
    P[:, 2] = THICK + away * lift
    return P


ink = paper("card", (0.95, 0.95, 0.93, 1), picture=texture("receipt.png", blank), grain=1.6, press=0.65)
assign(card, ink, paper("card edge", hexcol("#E2E2DF"), grain=2.5))
bake_shape(card, slap, LAST)
m = card.modifiers.new("thickness", "SOLIDIFY")
m.thickness, m.offset, m.material_offset_rim, m.material_offset = THICK, -1, 1, 1
m = card.modifiers.new("edge", "BEVEL")
m.width, m.segments, m.limit_method, m.angle_limit = 0.00012, 2, "ANGLE", math.radians(60)
card.modifiers.new("crisp", "EDGE_SPLIT").split_angle = math.radians(50)

# ---------------------------------------------------------------- the stones
stones = cairn(lumps=0.018, depth=0.36)  # seen from above, so calmer stones than in the stack
k = 0.043 / stones[0].dimensions.x
hold = link(bpy.data.objects.new("cairn", None))
mid = stones[0].location.x
for ob in stones:
    ob.parent = hold
    ob.location.x -= mid
hold.scale = (k, k, k)
bake(hold, lambda t: ((*CORNER, THICK + 0.00005), (math.radians(0.5) * ring(t - SETTLE, 6, 3), math.radians(-0.7) * ring(t - SETTLE, 7, 3), math.radians(-16))), LAST)

# ---------------------------------------------------------------- the desk, and the sun through a window with glazing bars
desk = assign(plane(1.6, name="desk"), limestone("limestone"))
SUN = Vector((-0.80, 0.34, 0.60))
sun_light(SUN, 5.2, angle=0.42, color=(1.0, 0.965, 0.91))
world(sc, (0.66, 0.80, 1.0, 1), 0.42)

WALL = -0.95  # the window stands in the plane x = WALL
bars = []


def bar(y0, y1, z0, z1):
    bars.append(prism("bar", [(y0, z0), (y1, z0), (y1, z1), (y0, z1)], 0, 0.004))


def height(x):
    """The height on the window whose shadow falls at x on the desk."""
    return (x - WALL) * SUN.z / -SUN.x


def across(y):
    """The place along the window whose shadow crosses the middle of the desk (x = 0) at y."""
    return y + height(0) * SUN.y / SUN.z


for x in (-0.139, 0.158):  # the shadows that run up the picture, either side of the card
    bar(-1.2, 1.8, height(x) - 0.0042, height(x) + 0.0042)
for y in (-0.137, 0.168):  # and the ones that cross it
    bar(across(y) - 0.0048, across(y) + 0.0048, 0.0, 1.6)
for x0, x1 in ((-0.95, -0.43), (0.46, 1.2)):  # the frame around the panes
    bar(-1.2, 1.8, height(x0), height(x1))
bar(across(0.475), 1.8, 0, 1.6)
bar(-1.2, across(-0.44), 0, 1.6)
for b in bars:  # prism() lays its outline on the floor: stand it up in the window
    b.matrix_world = Matrix(((0, 0, 1, WALL), (1, 0, 0, 0), (0, 1, 0, 0), (0, 0, 0, 1)))
    b.visible_camera = b.visible_diffuse = b.visible_glossy = False

# ---------------------------------------------------------------- camera: on a sphere around the card, from low to straight above
cam = camera(lens=60, loc=(0, -0.3, 0.2), target=(0, 0, 0), fstop=4.5)


def view(t):
    """Where the camera is at frame t: matrix, lens, f-stop, focus distance."""
    e = ease_in_out(t / STILL, 2.3)
    late = ease_in_out(t / STILL, 2.9)
    up, side = math.radians(21 + 69 * e), math.radians(-33 * (1 - e))
    lens = 62 * (150 / 62) ** late
    tall = 0.122 * ((H / TALL) / 0.122) ** (e ** 0.8)  # height of the picture at the target, metres
    aim = Vector((0.018, 0.043, 0.012)) * (1 - e ** 1.8) + Vector((0, 0, THICK)) * e ** 1.8
    back = Vector((math.cos(up) * math.sin(side), -math.cos(up) * math.cos(side), math.sin(up)))
    right = Vector((math.cos(side), math.sin(side), 0))
    far = tall * lens / (36 * 9 / 16)
    M = Matrix((right, back.cross(right), back)).transposed().to_4x4()
    M.translation = aim + back * far
    f = smooth(ramp(t, 2, 26))
    point = Vector((CORNER[0] - 0.01, CORNER[1] - 0.012, 0.013)) * (1 - f) + Vector((0, 0.02 * (1 - e), THICK)) * f
    return M, lens, 4.5 * (11 / 4.5) ** e, (M.translation - point).dot(back)


def cam_pose(t):
    M = view(min(t, STILL))[0]
    cam_pose.last = M.to_euler("XYZ", cam_pose.last) if cam_pose.last else M.to_euler("XYZ")
    return M.translation, cam_pose.last


cam_pose.last = None
bake(cam, cam_pose, LAST)
for path, i in (("lens", 1), ("dof.aperture_fstop", 2), ("dof.focus_distance", 3)):
    bake_value(cam.data, path, lambda t: view(min(t, STILL))[i], LAST)

TL, TR, BR, BL = NY * (NX + 1), (NY + 1) * (NX + 1) - 1, NX, 0


def side():
    t = sc.frame_current + sc.frame_subframe - 1
    q = project(sc, cam, slap(t)[[TL, TR, BR, BL]])
    return {"corners": [[round(float(v), 1) for v in p] for p in q], "stones": bbox(sc, cam, stones)}


run(sc, "receipt", a, LAST, side, hold=STILL)
