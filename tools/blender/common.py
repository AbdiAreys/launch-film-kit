"""The Blender harness: everything a shot script needs that is not the shot itself.

A shot script lives in films/<film>/blender/<shot>.py and runs headless from anywhere:

    blender -b --factory-startup -P films/my-film/blender/object.py -- --still 41 --samples 32    # look at one frame
    blender -b --factory-startup -P films/my-film/blender/object.py -- --samples 64               # render the sequence

Frame numbers are shot frames, counted from 0, the same numbers as films/<film>/timing.ts. Files count from 1, so shot
frame k is file k + 1 (0001.png is frame 0).

Environment:
    LF_OUT     where renders go              default <repo>/out/3d/<film>
    LF_TEX     where textures are read from  default <repo>/public/<film>/textures
    LF_DEVICE  OPTIX | CUDA | HIP | METAL | ONEAPI | CPU   default: the first one this machine has

Works on Blender 4.2 LTS and newer.
"""
import argparse
import json
import math
import os
import re
import shutil
import struct
import sys
import time

import bmesh
import bpy
import numpy as np
from mathutils import Matrix, Vector

REPO = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
FORMATS = {"16x9": (1920, 1080), "9x16": (1080, 1920), "1x1": (1080, 1080)}
FPS = 30

# Set by film() and args().
FILM = "film"
OUT = os.path.join(REPO, "out", "3d", FILM)
TEX = os.path.join(REPO, "public", FILM, "textures")
OUTLINES = {}  # object name -> its flat outlines (XZ, metres), for anything that needs the 2D shape again
HI = False  # 4K60 mode: twice the size, and a frame at every half


# ---------------------------------------------------------------- the film
def film(script):
    """Say which film this is, from the shot script's own path: film(__file__)."""
    global FILM, OUT, TEX
    folder = os.path.dirname(os.path.abspath(script))
    FILM = os.path.basename(os.path.dirname(folder)) if os.path.basename(folder) == "blender" else "film"
    OUT = os.environ.get("LF_OUT") or os.path.join(REPO, "out", "3d", FILM)
    TEX = os.environ.get("LF_TEX") or os.path.join(REPO, "public", FILM, "textures")
    return FILM


def events(shot):
    """The shot's events from films/<film>/timing.ts, so a landing frame is written down once and never copied."""
    path = os.path.join(REPO, "films", FILM, "timing.ts")
    with open(path, encoding="utf8") as fh:
        src = fh.read()
    m = re.search(rf"^\s*{re.escape(shot)}:\s*\{{.*?events:\s*\{{(.*?)\}}", src, re.M | re.S)
    if not m:
        raise SystemExit(f"{path} has no events for the shot '{shot}'")
    return json.loads("{" + re.sub(r"(\w+)\s*:", r'"\1":', m.group(1)) + "}")


def texture(name, draw):
    """<LF_TEX>/<name>, or a placeholder image made by draw() (an h x w x 3 array, 0..1) when it is missing."""
    path = os.path.join(TEX, name)
    if os.path.exists(path):
        return bpy.data.images.load(path, check_existing=True)
    print(f"WARNING: no texture {path}: using a placeholder")
    return image(name, draw())


def args(**extra):
    """The options after `--`. Pass extra options as name=default."""
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    p = argparse.ArgumentParser(prog="shot")
    p.add_argument("--fmt", default="16x9", choices=FORMATS)
    p.add_argument("--still", type=float, default=None, help="render one shot frame (halves allowed) into stills/")
    p.add_argument("--stills", default=None, help="several shot frames at once: 14,110,200")
    p.add_argument("--frames", default=None, help="a-b: only these shot frames of the sequence")
    p.add_argument("--samples", type=int, default=None)
    p.add_argument("--variant", default=None)
    p.add_argument("--pct", type=int, default=100, help="render at this percentage of the full size")
    p.add_argument("--hi", action="store_true", help="4K60: twice the size, a frame at every half, into <shot>-4k60/")
    p.add_argument("--tag", default="", help="added to a still's file name")
    p.add_argument("--save", action="store_true", help="also save the scene as <shot>.blend, to look at in Blender")
    for k, v in extra.items():
        p.add_argument("--" + k, default=v, type=type(v) if v is not None else str)
    a = p.parse_args(argv)
    global HI
    HI = a.hi
    return a


# ---------------------------------------------------------------- colour and easing
def hexcol(h, a=1.0):
    """'#FF5A1F' as the linear RGBA that Blender wants."""
    h = h.lstrip("#")
    lin = [(c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4) for c in (int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))]
    return (*lin, a)


def mix(c1, c2, t):
    return tuple(a * (1 - t) + b * t for a, b in zip(c1, c2))


def shade(c, k):
    """Multiply a colour's light by k (under 1 is darker)."""
    return (c[0] * k, c[1] * k, c[2] * k, 1.0)


def clamp01(t):
    return max(0.0, min(1.0, t))


def ramp(t, a, b):
    """0 before a, 1 after b, straight in between."""
    return clamp01((t - a) / (b - a))


def smooth(t):
    t = clamp01(t)
    return t * t * (3 - 2 * t)


def ease_out(t, p=3):
    return 1 - (1 - clamp01(t)) ** p


def ease_in(t, p=2):
    return clamp01(t) ** p


def ease_in_out(t, p=3):
    t = clamp01(t)
    return 0.5 * (2 * t) ** p if t < 0.5 else 1 - 0.5 * (2 - 2 * t) ** p


def ring(t, period, decay):
    """A damped wobble that starts at 0 when t = 0: what a knock leaves behind. Zero before the knock."""
    return 0.0 if t <= 0 else math.sin(2 * math.pi * t / period) * math.exp(-t / decay)


# ---------------------------------------------------------------- scene
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.fps = FPS
    sc.frame_start = 1
    return sc


def put(owner, **props):
    """Set properties that may not exist in every Blender version: missing ones are skipped."""
    for k, v in props.items():
        try:
            setattr(owner, k, v)
        except (AttributeError, TypeError):
            pass


def device():
    """Turn on the best render device this machine has, and say which one it is."""
    prefs = bpy.context.preferences.addons["cycles"].preferences
    want = os.environ.get("LF_DEVICE", "").upper()
    for kind in ([want] if want else ["OPTIX", "CUDA", "HIP", "METAL", "ONEAPI"]):
        if kind == "CPU":
            break
        try:
            prefs.compute_device_type = kind
            prefs.get_devices()
        except TypeError:  # this build has no such backend
            continue
        found = [d for d in prefs.devices if d.type == kind]
        if found:
            for d in prefs.devices:
                d.use = d.type == kind
            print(f"DEVICE {kind}: {', '.join(d.name for d in found)}")
            return "GPU"
    print("DEVICE CPU" + (f" ({want} was asked for but not found)" if want not in ("", "CPU") else ""))
    return "CPU"


def cycles(sc, samples=64, transparent=False, view="Khronos PBR Neutral", exposure=0.0, bounces=8, blur=0.5):
    """Cycles with OIDN denoising. blur is the motion blur shutter in frames (0 turns it off). The shutter opens on the
    frame, so the frame where something lands is already sharp. The view keeps brand colours true; "AgX" is softer."""
    sc.render.engine = "CYCLES"
    c = sc.cycles
    c.device = device()
    c.samples = samples
    c.use_adaptive_sampling = True
    c.adaptive_threshold = 0.01
    c.use_denoising = True
    put(c, denoiser="OPENIMAGEDENOISE", denoising_input_passes="RGB_ALBEDO_NORMAL", denoising_prefilter="ACCURATE",
        denoising_use_gpu=c.device == "GPU", use_animated_seed=False)
    c.max_bounces = bounces
    c.diffuse_bounces = 4
    c.glossy_bounces = 6
    c.transmission_bounces = 8
    c.transparent_max_bounces = 16
    c.sample_clamp_indirect = 8.0
    c.blur_glossy = 0.5
    c.caustics_reflective = c.caustics_refractive = False
    r = sc.render
    r.film_transparent = transparent
    r.use_motion_blur = blur > 0
    r.motion_blur_shutter = max(blur, 0.01)
    put(r, motion_blur_position="START")
    r.image_settings.file_format = "PNG"
    r.image_settings.color_mode = "RGBA" if transparent else "RGB"
    r.image_settings.color_depth = "8"
    r.image_settings.compression = 40
    r.dither_intensity = 1.0
    r.filter_size = 1.2
    # Persistent data is faster, but it once left a black rectangle in a single frame of a sequence.
    r.use_persistent_data = False
    sc.view_settings.view_transform = view
    sc.view_settings.exposure = exposure


def link(obj, coll=None):
    (coll or bpy.context.scene.collection).objects.link(obj)
    return obj


def look_at(obj, target, roll=0.0):
    # written out, not to_track_quat().to_euler(): that one comes back upside down for a frame when it looks exactly along -Y,
    # which is where a camera is half way round a circle. The turn goes on from the last one, never the long way back
    d = (Vector(target) - obj.location).normalized()
    turn = math.atan2(-d.x, d.y) if math.hypot(d.x, d.y) > 1e-6 else 0.0
    turn += 2 * math.pi * round((obj.rotation_euler.z - turn) / (2 * math.pi))
    obj.rotation_euler = (math.acos(max(-1.0, min(1.0, -d.z))), 0.0, turn)
    if roll:
        obj.rotation_euler.rotate_axis("Z", roll)


def camera(lens=85, loc=(0, -1, 0), target=(0, 0, 0), fstop=None, focus=None):
    """A 36 mm camera. Give fstop and a focus point for depth of field."""
    cd = bpy.data.cameras.new("camera")
    cd.lens = lens
    cd.sensor_width = 36
    cd.clip_start = 0.001
    cam = link(bpy.data.objects.new("camera", cd))
    cam.location = loc
    look_at(cam, target)
    if fstop:
        cd.dof.use_dof = True
        cd.dof.aperture_fstop = fstop
        cd.dof.aperture_blades = 9
        cd.dof.focus_distance = (Vector(focus or target) - cam.location).length
    bpy.context.scene.camera = cam
    return cam


def area_light(loc, target, watts, size=1.0, size_y=None, color=(1, 1, 1), spread=180, name="light", seen=False):
    """A window or softbox. It lights the scene but the camera does not see it."""
    ld = bpy.data.lights.new(name, "AREA")
    ld.energy = watts
    ld.shape = "RECTANGLE"
    ld.size, ld.size_y = size, size_y or size
    ld.color = color[:3]
    ld.spread = math.radians(spread)
    o = link(bpy.data.objects.new(name, ld))
    o.location = loc
    look_at(o, target)
    o.visible_camera = seen
    return o


def sun_light(direction, strength, angle=0.5, color=(1, 1, 1)):
    """The sun, shining from `direction`. angle is its width in degrees: 0.5 is a clear day, 5 is haze."""
    ld = bpy.data.lights.new("sun", "SUN")
    ld.energy = strength
    ld.angle = math.radians(angle)
    ld.color = color[:3]
    o = link(bpy.data.objects.new("sun", ld))
    o.location = Vector(direction).normalized() * 2
    look_at(o, (0, 0, 0))
    return o


def world(sc, color, strength=1.0):
    w = bpy.data.worlds.new("world")
    sc.world = w
    put(w, use_nodes=True)
    bg = w.node_tree.nodes["Background"]
    bg.inputs[0].default_value = color
    bg.inputs[1].default_value = strength
    return w


def assign(obj, *mats):
    obj.data.materials.clear()
    for m in mats:
        obj.data.materials.append(m)
    return obj


def image(name, rgb, data=False):
    """A Blender image from an h x w x 3 (or h x w) array, top row first, values 0..1. data=True skips colour handling."""
    rgb = np.asarray(rgb, np.float32)
    if rgb.ndim == 2:
        rgb = np.repeat(rgb[..., None], 3, axis=2)
    h, w = rgb.shape[:2]
    img = bpy.data.images.new(name, w, h, alpha=False, float_buffer=data)
    if data:
        img.colorspace_settings.name = "Non-Color"
    px = np.concatenate([rgb, np.ones((h, w, 1), np.float32)], axis=2)
    img.pixels.foreach_set(np.ascontiguousarray(px[::-1]).ravel())
    img.update()
    img.pack()
    return img


# ---------------------------------------------------------------- meshes
def mesh(name, verts, faces, smooth_shade=True):
    me = bpy.data.meshes.new(name)
    me.from_pydata(np.asarray(verts).tolist(), [], np.asarray(faces).tolist() if isinstance(faces, np.ndarray) else faces)
    me.update()
    if smooth_shade:
        me.polygons.foreach_set("use_smooth", np.ones(len(me.polygons), bool))
    return link(bpy.data.objects.new(name, me))


def grid(name, w, h, nx, ny, height=None):
    """A flat w x h sheet in XY with UVs 0..1, nx by ny quads. height(X, Y) lifts it (numpy arrays in, array out)."""
    X, Y = np.meshgrid(np.linspace(-w / 2, w / 2, nx + 1), np.linspace(-h / 2, h / 2, ny + 1))
    Z = height(X, Y) if height else np.zeros_like(X)
    i = np.arange((nx + 1) * (ny + 1)).reshape(ny + 1, nx + 1)
    faces = np.stack([i[:-1, :-1], i[:-1, 1:], i[1:, 1:], i[1:, :-1]], -1).reshape(-1, 4)
    ob = mesh(name, np.stack([X, Y, Z], -1).reshape(-1, 3), faces)
    uv = ob.data.uv_layers.new(name="UVMap")
    corner = np.stack([X / w + 0.5, Y / h + 0.5], -1).reshape(-1, 2)[faces.reshape(-1)]
    uv.data.foreach_set("uv", corner.astype(np.float32).ravel())
    return ob


def plane(size, loc=(0, 0, 0), rot=(0, 0, 0), name="plane"):
    s = size if isinstance(size, (tuple, list)) else (size, size)
    ob = grid(name, s[0], s[1], 1, 1)
    ob.location, ob.rotation_euler = loc, rot
    return ob


def rounded_rect(w, h, r, seg=12):
    """Outline points, counter-clockwise, of a w x h rectangle with corner radius r, centred on 0."""
    pts = []
    for cx, cy, a0 in ((w / 2 - r, h / 2 - r, 0), (-w / 2 + r, h / 2 - r, 90), (-w / 2 + r, -h / 2 + r, 180), (w / 2 - r, -h / 2 + r, 270)):
        for i in range(seg + 1):
            a = math.radians(a0 + 90 * i / seg)
            pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    return pts


def prism(name, pts, z0, z1, plane="XY", bevel=0.0, segments=6):
    """Extrude a closed outline from z0 to z1. plane "XY" lies on the table; "XZ" stands up, with depth along y."""
    P = (lambda x, y, d: (x, y, d)) if plane == "XY" else (lambda x, y, d: (x, d, y))
    bm = bmesh.new()
    lo = [bm.verts.new(P(x, y, z0)) for x, y in pts]
    hi = [bm.verts.new(P(x, y, z1)) for x, y in pts]
    bm.faces.new(hi)
    bm.faces.new(lo[::-1])
    for i in range(len(pts)):
        j = (i + 1) % len(pts)
        bm.faces.new([lo[i], lo[j], hi[j], hi[i]])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    ob = link(bpy.data.objects.new(name, me))
    if bevel:
        add_bevel(ob, bevel, segments)
    return ob


def cutout(name, outlines, thick, bevel=0.0, inset=0.0):
    """A flat shape with holes, cut from a sheet that stands in the XZ plane with its front at y = -thick. The bevel eats
    inwards, so the silhouette stays what the outlines say. Outlines inside others become holes."""
    cu = bpy.data.curves.new(name, "CURVE")
    cu.dimensions = "2D"
    cu.fill_mode = "BOTH"
    cu.extrude = thick / 2 - bevel
    cu.bevel_depth = bevel
    cu.bevel_resolution = 5
    cu.offset = -bevel - inset
    for o in outlines:
        p = np.asarray(o, float)
        p = p[np.r_[True, np.linalg.norm(np.diff(p, axis=0), axis=1) > 1e-7]]
        if np.linalg.norm(p[0] - p[-1]) < 1e-7:
            p = p[:-1]
        sp = cu.splines.new("POLY")
        sp.points.add(len(p) - 1)
        sp.points.foreach_set("co", np.c_[p, np.zeros(len(p)), np.ones(len(p))].ravel())
        sp.use_cyclic_u = True
    tmp = link(bpy.data.objects.new(name, cu))
    bpy.context.view_layer.update()
    me = bpy.data.meshes.new_from_object(tmp.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    bpy.data.objects.remove(tmp)
    me.transform(Matrix.Translation((0, -thick / 2, 0)) @ Matrix.Rotation(math.pi / 2, 4, "X"))
    me.polygons.foreach_set("use_smooth", np.ones(len(me.polygons), bool))
    ob = link(bpy.data.objects.new(name, me))
    ob.modifiers.new("split", "EDGE_SPLIT").split_angle = math.radians(40)
    OUTLINES[ob.name] = [np.asarray(o, float) for o in outlines]
    return ob


def thread(name, paths, radius):
    """Round wires or threads through lists of 3D points."""
    cu = bpy.data.curves.new(name, "CURVE")
    cu.dimensions = "3D"
    cu.bevel_depth = radius
    cu.bevel_resolution = 3
    cu.use_fill_caps = True
    for p in paths:
        sp = cu.splines.new("POLY")
        sp.points.add(len(p) - 1)
        sp.points.foreach_set("co", np.c_[np.asarray(p, float), np.ones(len(p))].ravel())
        sp.use_smooth = True
    return link(bpy.data.objects.new(name, cu))


def add_bevel(ob, width, segments=6, angle=30):
    ob.data.polygons.foreach_set("use_smooth", np.ones(len(ob.data.polygons), bool))
    m = ob.modifiers.new("bevel", "BEVEL")
    m.width = width
    m.segments = segments
    m.limit_method = "ANGLE"
    m.angle_limit = math.radians(angle)
    m.harden_normals = True
    m.use_clamp_overlap = True
    w = ob.modifiers.new("normals", "WEIGHTED_NORMAL")
    w.keep_sharp = True
    return m


def fine(ob, pixels=1.5, deepest=7):
    """Split ob at render time until its faces are about this many pixels wide, so displacement has something to move."""
    m = ob.modifiers.new("fine", "SUBSURF")
    m.subdivision_type = "SIMPLE"
    sc = bpy.context.scene
    if hasattr(m, "use_adaptive_subdivision"):  # Blender 5
        m.use_adaptive_subdivision = True
        put(m, adaptive_pixel_size=pixels)
    else:  # Blender 4 keeps it behind a switch
        sc.cycles.feature_set = "EXPERIMENTAL"
        put(ob.cycles, use_adaptive_subdivision=True)
        sc.cycles.dicing_rate = pixels
    m.levels, m.render_levels = 0, 2
    put(sc.cycles, max_subdivisions=deepest)


def verts(ob, world_space=False):
    """The mesh's points as an n x 3 array."""
    co = np.empty(len(ob.data.vertices) * 3, np.float32)
    ob.data.vertices.foreach_get("co", co)
    co = co.reshape(-1, 3).astype(np.float64)
    return to_world(ob, co) if world_space else co


def to_world(ob, co):
    M = np.array(ob.matrix_world)
    return np.asarray(co) @ M[:3, :3].T + M[:3, 3]


# ---------------------------------------------------------------- animation
def steps(last):
    """Every shot frame from one before the shot to one after it (every half frame in 4K60 mode)."""
    return np.arange(-1, last + 1.5, 0.5 if HI else 1)


def bake(ob, pose, last):
    """Keyframe ob for shot frames 0..last: pose(t) returns (location, rotation). Straight lines between frames, so a
    hit is as hard as it should be, and motion blur is right."""
    for t in steps(last):
        ob.location, ob.rotation_euler = pose(t)
        ob.keyframe_insert("location", frame=t + 1)
        ob.keyframe_insert("rotation_euler", frame=t + 1)
    linear(ob)


def bake_value(owner, path, value, last):
    """The same for one number, such as a camera's focus: bake_value(cam.data, "dof.focus_distance", fn, 72)."""
    target, _, prop = path.rpartition(".")
    o = owner.path_resolve(target) if target else owner
    for t in steps(last):
        setattr(o, prop, value(t))
        owner.keyframe_insert(path, frame=t + 1)
    linear(owner)


def bake_shape(ob, shape, last):
    """The same for a whole mesh: shape(t) returns its n x 3 points. Blender interpolates them, so paper and cloth get
    true motion blur."""
    times = steps(last)
    for t in times:
        key = ob.shape_key_add(name=f"{t:g}", from_mix=False)
        key.data.foreach_set("co", np.asarray(shape(t), np.float32).ravel())
        key.interpolation = "KEY_LINEAR"
    keys = ob.data.shape_keys
    keys.use_relative = False
    for i in (0, -1):
        keys.eval_time = keys.key_blocks[i].frame
        keys.keyframe_insert("eval_time", frame=times[i] + 1)
    linear(keys)


def linear(owner, how="LINEAR"):
    act = owner.animation_data.action
    curves = getattr(act, "fcurves", None)
    if curves is None:  # Blender 5: an action's curves sit in layers
        curves = [c for layer in act.layers for strip in layer.strips for bag in strip.channelbags for c in bag.fcurves]
    for c in curves:
        for k in c.keyframe_points:
            k.interpolation = how


def flat(sc):
    """No light, no blur, only what each thing is painted with: a quick pass for a program to find the outlines in.
    Set it last: a material shows its picture if it has one, and its base colour if it does not."""
    for m in bpy.data.materials:
        b = m.node_tree.nodes.get("Principled BSDF") if m.node_tree else None
        if not b:
            continue
        m.diffuse_color = b.inputs["Base Color"].default_value
        pic = next((n for n in m.node_tree.nodes if n.type == "TEX_IMAGE"), None)
        if pic:
            m.node_tree.nodes.active = pic
    sc.render.engine = "BLENDER_WORKBENCH"
    sc.render.use_motion_blur = False
    sc.view_settings.view_transform, sc.view_settings.look, sc.view_settings.exposure = "Standard", "None", 0
    sh = sc.display.shading
    sh.light, sh.color_type, sh.show_cavity, sh.show_shadows, sh.show_object_outline = "FLAT", "TEXTURE", False, False, False
    sc.display.render_aa = "8"


def go(sc, t):
    """Move the scene to shot frame t (halves allowed)."""
    f = t + 1
    sc.frame_set(math.floor(f), subframe=float(f - math.floor(f)))


# ---------------------------------------------------------------- from 3D to pixels
def size(sc):
    k = sc.render.resolution_percentage / 100
    return round(sc.render.resolution_x * k), round(sc.render.resolution_y * k)


def project(sc, cam, points):
    """World points to pixels, from the top left corner. One point in, one [x, y] out; a list in, an array out."""
    P = np.atleast_2d(np.asarray(points, np.float64))
    cam = cam.evaluated_get(bpy.context.evaluated_depsgraph_get())
    w, h = size(sc)
    M = np.array(cam.matrix_world.inverted())
    c = P @ M[:3, :3].T + M[:3, 3]
    f = cam.data.lens / cam.data.sensor_width * max(w, h)
    out = np.stack([w / 2 + f * c[:, 0] / -c[:, 2], h / 2 - f * c[:, 1] / -c[:, 2]], -1)
    return out if np.ndim(points) > 1 else out[0]


def bbox(sc, cam, obs):
    """[left, top, right, bottom] in pixels around the given meshes, as they stand on the current frame."""
    dg = bpy.context.evaluated_depsgraph_get()
    pts = []
    for ob in obs if isinstance(obs, (list, tuple)) else [obs]:
        co = verts(ob)
        pts.append(project(sc, cam, to_world(ob.evaluated_get(dg), co[::max(1, len(co) // 20000)])))
    p = np.concatenate(pts)
    return [round(float(v), 1) for v in (*p.min(0), *p.max(0))]


# ---------------------------------------------------------------- rendering
def png_ok(path, wh):
    """A finished PNG of the right size. A write cut off by a shutdown has no IEND chunk at its end."""
    try:
        with open(path, "rb") as fh:
            head = fh.read(24)
            fh.seek(-12, 2)
            return fh.read()[4:8] == b"IEND" and struct.unpack(">II", head[16:24]) == tuple(wh)
    except OSError:
        return False


def render_to(sc, path):
    """Render to a side file, then rename, so a stopped run never leaves half a picture behind."""
    part = path[:-4] + ".part.png"
    sc.render.filepath = part
    bpy.ops.render.render(write_still=True)
    os.replace(part, path)


def run(sc, shot, a, frames, side=None, setup=None, hold=None, same=()):
    """The end of every shot script: render one still, or the sequence. Finished frames are kept, so a stopped run
    picks up where it was. Delete the folder to start again.

    side(): called on every frame, returns a dict for <shot>.json: where things are, for Remotion to pin overlays to.
    setup(fmt): called once the picture size is known, for anything that frames the camera.
    hold: nothing moves from this shot frame on, so it is rendered once and copied.
    same: [(first, last), ...], stretches in the middle where nothing moves: the first frame is copied over the rest."""
    w, h = FORMATS[a.fmt]
    sc.render.resolution_x, sc.render.resolution_y = w, h
    sc.render.resolution_percentage = a.pct * (2 if HI else 1)
    if a.samples:
        sc.cycles.samples = a.samples
    if setup:
        setup(a.fmt)
    name = shot + ("" if a.fmt == "16x9" else f"-{a.fmt}") + ("-4k60" if HI else "")
    os.makedirs(os.path.join(OUT, "stills"), exist_ok=True)
    if a.save:
        bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, name + ".blend"))

    step = 0.5 if HI else 1
    sc.render.motion_blur_shutter *= step  # at 60 fps a frame is open for half as long
    wanted = [float(x) for x in a.stills.split(",")] if a.stills else [a.still] if a.still is not None else []
    for t in wanted:
        go(sc, t)
        path = os.path.join(OUT, "stills", f"{name}-{t:g}{a.tag}.png")
        t0 = time.time()
        render_to(sc, path)
        print(f"STILL {path} {time.time() - t0:.1f}s")
        if side:
            print("SIDE", json.dumps(side())[:600])
    if wanted:
        return

    f0, f1 = map(int, a.frames.split("-")) if a.frames else (0, frames - 1)
    times = np.arange(0, frames, step)
    if side:
        rows = []
        for t in times:
            go(sc, t)
            rows.append(side())
        sw, sh = size(sc)
        with open(os.path.join(OUT, name + ".json"), "w") as fh:
            json.dump({"shot": shot, "width": sw, "height": sh, "fps": round(FPS / step),
                       "note": "frames[k] is shot frame k (file k + 1). Pixels from the top left corner.", "frames": rows},
                      fh, separators=(",", ":"))
    folder = os.path.join(OUT, name)
    os.makedirs(folder, exist_ok=True)
    t0, done = time.time(), 0
    for i, t in enumerate(times):
        path = os.path.join(folder, f"{i + 1:04d}.png")
        if not f0 <= t < f1 + 1 or png_ok(path, size(sc)):
            continue
        still = next((f for f, l in [*same, *([(hold, math.inf)] if hold is not None else [])] if f < t <= l), None)
        held = os.path.join(folder, f"{int(still / step) + 1:04d}.png") if still is not None else None
        if held and png_ok(held, size(sc)):
            shutil.copyfile(held, path)
            continue
        go(sc, t)
        render_to(sc, path)
        done += 1
    dt = time.time() - t0
    line = f"{name}: {done} frames, {sc.cycles.samples} samples, {dt:.0f}s, {dt / max(done, 1):.1f}s a frame"
    print("SEQ", line)
    with open(os.path.join(OUT, "render-log.txt"), "a") as fh:
        fh.write(time.strftime("%Y-%m-%d %H:%M ") + line + "\n")
