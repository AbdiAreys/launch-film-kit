"""Fourteen ink plates in a tall stack under an orange prod pointer, in a paper world. At detach a second orange
pointer slides out sideways along a rail and stops under its own label, fix-billing. Two orange delta plates drop
onto a small stack beneath it (frames 75 and 105, eased, no bounce). At tether two thin ink bars grow from the new
stack back to the tall stack, showing the shared plates. The tall stack never moves. Orthographic, three-quarter
isometric, a slow 10 degree orbit over the shot."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from look import *

film(__file__)
a = args()
E = events("plates")
DETACH = E["detach"]
DELTA = E["delta"]
TETHER = E["tether"]
LAST = 179

sc = reset()
cycles(sc, samples=48, exposure=0.0, view="Standard", blur=0.5)
sc.render.resolution_x, sc.render.resolution_y = 1920, 1080
sc.render.resolution_percentage = 100

# ---------------------------------------------------------------- materials
ink_mat = material("ink plates", INK, roughness=0.30, coat=0.16, coat_rough=0.12, spec=0.5)
orange_mat = material("signal orange", ORANGE, roughness=0.32, coat=0.12, coat_rough=0.15, spec=0.45)
floor_mat = material("paper floor", PAPER, roughness=0.94, spec=0.12)

# ---------------------------------------------------------------- dimensions (metres)
TALL_X, NEW_X = -2.0, 3.0
Y_PTR = 0.88
PW, PD, PT = 2.4, 1.2, 0.14  # plate footprint and thickness
PITCH = 0.20  # 0.14 plate + 0.06 gap
TOP_Z = 13 * PITCH + PT  # 2.74: top of the 14th plate
PTR_Z = TOP_Z + 0.13  # centre of the first pointer bar (bottom sits on the top plate)

# ---------------------------------------------------------------- the tall stack: never moves
for i in range(14):
    z = PT / 2 + i * PITCH
    box(f"ink plate {i + 1:02d}", PW, PD, PT, (TALL_X, 0.0, z), bevel=0.022, mat=ink_mat)

# ---------------------------------------------------------------- the rail and the two pointers
rail_len = NEW_X - TALL_X
box("rail", rail_len, 0.055, 0.055, ((TALL_X + NEW_X) / 2, Y_PTR, PTR_Z), bevel=0.012, mat=ink_mat, segments=2)

# first pointer: sits on the top plate at its back edge, sized to hold the word prod
ptr1 = box("pointer prod", 3.4, 0.55, 0.26, (TALL_X, Y_PTR, PTR_Z), bevel=0.03, mat=orange_mat)
text_obj("label prod", "prod", 0.44, (TALL_X, Y_PTR, PTR_Z + 0.13 + 0.008), ink_mat)

# second pointer: starts completely inside the first one, then slides out along the rail
NEW_PTR_W, NEW_PTR_D, NEW_PTR_T = 3.0, 0.45, 0.20
ptr2 = box("pointer fix-billing", NEW_PTR_W, NEW_PTR_D, NEW_PTR_T, (TALL_X, Y_PTR, PTR_Z), bevel=0.028, mat=orange_mat)
text2 = text_obj("label fix-billing", "fix-billing", 0.36, (TALL_X, Y_PTR, PTR_Z + NEW_PTR_T / 2 + 0.008), ink_mat)


def slide_x(t):
    u = clamp01((t - DETACH) / 12.0)
    return TALL_X + (NEW_X - TALL_X) * ease_in_out(u, 2)


def pose_ptr(t):
    return (slide_x(t), Y_PTR, PTR_Z), (0.0, 0.0, 0.0)


def pose_text2(t):
    return (slide_x(t), Y_PTR, PTR_Z + NEW_PTR_T / 2 + 0.008), (0.0, 0.0, 0.0)


bake(ptr2, pose_ptr, LAST)
bake(text2, pose_text2, LAST)

# ---------------------------------------------------------------- the two orange delta plates
DELTA_Z = [PT / 2, PT / 2 + PITCH]
DROP_FROM = 9.0
delta = []
for i, land in enumerate(DELTA):
    ob = box(f"delta plate {i + 1}", PW, PD, PT, (NEW_X, 0.0, DELTA_Z[i] + DROP_FROM), bevel=0.022, mat=orange_mat)
    delta.append(ob)

    def make_pose(z0, hit):
        def at(t):
            u = clamp01((t - (hit - 12.0)) / 12.0)
            z = z0 + DROP_FROM * (1.0 - u * u)
            return (NEW_X, 0.0, z), (0.0, 0.0, 0.0)
        return at

    bake(ob, make_pose(DELTA_Z[i], land), LAST)

# ---------------------------------------------------------------- the two ink tethers: grow from the new stack to the tall stack
X_ANCHOR = NEW_X - PW / 2
X_END = TALL_X + PW / 2
TETHER_L = X_ANCHOR - X_END
THICK, WIDE = 0.07, 0.16


def make_tether(name, z):
    x, y, h = TETHER_L, WIDE / 2, THICK / 2
    verts = [(-x, -y, -h), (0.0, -y, -h), (0.0, y, -h), (-x, y, -h), (-x, -y, h), (0.0, -y, h), (0.0, y, h), (-x, y, h)]
    faces = [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]
    ob = mesh(name, verts, faces, smooth_shade=False)
    ob.location = (X_ANCHOR, 0.0, z)
    assign(ob, ink_mat)
    return ob


def grow(t):
    u = clamp01((t - TETHER) / 10.0)
    return max(1e-4, ease_out(u, 2))


for i, z in enumerate(DELTA_Z):
    bar = make_tether(f"tether {i + 1}", z)
    for t in steps(LAST):
        bar.scale = (grow(t), 1.0, 1.0)
        bar.hide_render = bool(t < TETHER)
        bar.keyframe_insert("scale", frame=t + 1)
        bar.keyframe_insert("hide_render", frame=t + 1)
    linear(bar)

# ---------------------------------------------------------------- paper world, floor and soft daylight
floor = plane(80, loc=(0, 0, 0), name="floor")
assign(floor, floor_mat)

w = bpy.data.worlds.new("world")
sc.world = w
w.use_nodes = True
nt = w.node_tree
for n in list(nt.nodes):
    if n.type == "BACKGROUND":
        nt.nodes.remove(n)
outw = next(n for n in nt.nodes if n.type == "OUTPUT_WORLD")
light_bg = nt.nodes.new("ShaderNodeBackground")
light_bg.inputs[0].default_value = (0.94, 0.96, 1.0, 1.0)
light_bg.inputs[1].default_value = 0.72
cam_bg = nt.nodes.new("ShaderNodeBackground")
cam_bg.inputs[0].default_value = PAPER
cam_bg.inputs[1].default_value = 1.0
lp = nt.nodes.new("ShaderNodeLightPath")
mixsh = nt.nodes.new("ShaderNodeMixShader")
nt.links.new(lp.outputs["Is Camera Ray"], mixsh.inputs[0])
nt.links.new(light_bg.outputs[0], mixsh.inputs[1])
nt.links.new(cam_bg.outputs[0], mixsh.inputs[2])
nt.links.new(mixsh.outputs[0], outw.inputs["Surface"])

sun_light((-0.45, -0.55, 0.85), 1.30, angle=27.0, color=(1.0, 0.98, 0.95))

# ---------------------------------------------------------------- orthographic camera: three-quarter isometric, 10 degree orbit
cam_data = bpy.data.cameras.new("camera")
cam_data.type = "ORTHO"
cam_data.ortho_scale = 10.4
cam_data.clip_start = 0.1
cam_data.clip_end = 100.0
cam = link(bpy.data.objects.new("camera", cam_data))
sc.camera = cam

TARGET = Vector((0.35, 0.15, 1.42))
EL = math.radians(33.0)
AZ0 = math.radians(30.0)
ORBIT = math.radians(10.0)
DIST = 20.0


def cam_pose(t):
    az = AZ0 + ORBIT * clamp01(t / float(LAST))
    pos = TARGET + Vector((math.sin(az) * math.cos(EL), -math.cos(az) * math.cos(EL), math.sin(EL))) * DIST
    eul = (TARGET - pos).to_track_quat("-Z", "Y").to_euler()
    return pos, eul


bake(cam, cam_pose, LAST)

run(sc, "plates", a, LAST + 1)
