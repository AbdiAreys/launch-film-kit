# 3D: Blender shots

Rendered 3D goes in only when the owner asks for it. The default film is type, the real product on screen, photographs
and flat motion graphics. When the owner does ask for one:
1. It has a job you can say in one sentence, and a viewer gets it with the sound off.
2. It lives in the film's world: same ground, light direction, palette and type as the shots around it, joined to both.
3. One still is designed and approved by the owner before any sequence is rendered: real materials, real light, real
   detail, a considered crop. Plain primitives with a flat colour are a sketch, not a shot.
4. If it is not clearly better than the flat version, the flat version stays.

When a film has rendered 3D, Blender gives it its physical moments: the product as an object, the "engine" metaphor, a mascot in
materials. It costs nothing and runs headless. Each shot is one Python script on a shared harness. It renders a PNG sequence that
Remotion plays, plus a JSON side file of pixel positions that Remotion pins overlays to.

## What you need before starting

- Blender 4.2 or newer (`npm run doctor` finds it; set `BLENDER` if it does not).
- The treatment's list of Blender shots, and `timing.ts` with their events.
- The brand's hex colours. UI textures are optional on day one: a missing texture draws a placeholder and prints a
  warning, so render the shot, then render it again when `npm run textures -- <id>` has made the real one.

## Where things live

| Path | Holds |
| --- | --- |
| `tools/blender/common.py` | The harness: Cycles setup, camera, lights, easing, baking, projection, the render loop |
| `tools/blender/mark.py` | Turns a flat mark or SVG logo into 3D without changing its silhouette |
| `tools/blender/materials.py`, `nodes.py` | Procedural materials (stone, felt, chrome, paper, brass...) and worlds |
| `films/<id>/blender/look.py` | Your film's palette and shared scene pieces. Copy `tools/blender/starter/` and change the hex values |
| `tools/blender/starter/` | A palette, one good light and one object, ready to copy |
| `films/<id>/blender/<shot>.py` | One script per shot |
| `out/3d/<id>/<shot>/0001.png ...` | Raw renders (never committed) |
| `public/<id>/3d/<shot>/` | Packed sequences that Remotion plays |

Environment variables: `LF_OUT` (where renders go), `LF_TEX` (where textures are read), `LF_DEVICE` (`OPTIX`, `CUDA`,
`HIP`, `METAL`, `ONEAPI` or `CPU`; the default is the first the machine has, then CPU).

## Steps

1. **Write one script per shot.** Shot frames count from 0 and match `timing.ts`. Image files count from 1, so shot
   frame k is `k+1.png`. Read event frames with `events("<shot>")["<event>"]`, so a landing frame is written down once.
   Start from the starter, which is one object lit properly:

   ```bash
   cp tools/blender/starter/*.py films/<id>/blender/
   npm run 3d -- <id> object --still 48 --quick
   ```

2. **Start from a light.** [craft-3d](craft-3d.md) has twelve set-ups with lights, lens and what ruins each. **Build with real materials.** Roughness, a little sheen, subsurface for soft things. Light like the references: one
   key area light, a large fill, a gobo for window light, depth of field where a reference has it. Use `mark.py` to
   lift the brand's own SVG to 3D, so the mark is the real mark.
3. **Animate in Python,** with the easing helpers or a frame handler. Keep motion slow and settled. Pushes stay small,
   5 to 7%. Stop the motion early and pass `hold=` to `run()`: the still frames are rendered once and copied.
4. **Write side files.** Pass `side=fn` to `run()`. For every frame, return the projected pixel positions of anything
   Remotion overlays: card corners, a sphere's centre and radius, a bounding box (`project`, `bbox`). `common.py`
   writes `<shot>.json` next to the frames.
5. **Transparent or full frame.** Render RGBA with a shadow catcher when the ground is a brand colour that Remotion
   paints. Render full-frame worlds for macro and material shots.
6. **Test one frame first,** and look at it:

   ```bash
   npm run 3d -- <id> object --still 48 --samples 32     # one frame, low samples
   npm run 3d -- <id> object                              # the sequence, then packed into public/<id>/3d/
   ```

   The command finds Blender, runs `films/<id>/blender/object.py`, then packs with `tools/blender/pack.mjs`. Packing
   makes JPEGs (WebP when the shot has transparency) and a contact sheet, `out/3d/<id>/<shot>-sheet.jpg`. Look at the
   sheet.

The command takes `--still N`, `--frames a-b`, `--samples N`, `--quick` (half size, few samples) and `--hi`. The scripts
know a few more: `--pct N` (a percentage of the full size), `--variant`, `--tag` and `--save` (also keep a `.blend`). For
those, run Blender yourself: `blender -b --factory-startup -P films/<id>/blender/object.py -- --still 48 --save`.

Runs are resumable. A finished frame is kept, a stopped run picks up where it was, and `png_ok` rejects a half-written
file. Delete the shot's folder to start again.

## 4K60: `--hi`

`--hi` renders at twice the size, with a frame at every half. Image k shows 30 fps time k/2, the motion-blur shutter is
halved, and output goes to `<shot>-4k60/` with a `-4k60.json` side file at 4K pixels and twice the rows. Remotion's
60 fps film plays that render once it is complete (`04-picture-remotion.md`). Run `--hi` only after the 30 fps picture
is locked. `09-master-deliver.md` has the order of work.

## How long it takes

The first film ran on a laptop with an RTX 5070 and 8 GB of video memory. Every shot fit. At 96 samples per 4K frame:

| Shot | Seconds a frame |
| --- | --- |
| Card fan | 7 |
| Phone on paper | 16 |
| Sphere on a shadow catcher | 18 |
| Mascot in six materials | 20 to 45 |
| Clock shot, with a game running beside it | 34 |

All the 4K60 3D came to about 3 h 53 m of GPU time. At 1080p30 with 160 to 256 samples, a frame took 4 to 9 s. To
estimate a shot, multiply seconds a frame by its frame count, and by 2 for 4K60. A 72-frame phone shot is about
16 s x 144 = 38 minutes (arithmetic from the table, not a measurement).

- **No GPU, or a Mac.** Blender falls back to the CPU, or to Metal on a Mac. The first film has no timings for either.
  Render one 1080p frame of your heaviest shot, multiply, and decide how many 3D shots you can afford. Fewer samples
  and fewer, shorter shots are the levers. Do not fake a 3D shot with flat layers: cut it and give its time to type.
- **Nothing else on the GPU.** A game took one shot from about 20 s to 40 to 250 s a frame. If the GPU sits at its
  thermal limit, turn CPU boost off on mains power (`01-intake.md`).
- **Samples.** 64 to 96 for most shots, 128 for macro depth of field. The denoiser does the rest.
- **Cloud GPUs.** An A100 has no ray-tracing cores and free notebook runtimes often hand out a CPU or a T4. Check what
  you got before you plan around it.
- Per-frame times are appended to `out/3d/<id>/render-log.txt`.

## Things only 4K shows

- **Cards clipping through each other.** A real overlap sat in the 1080p cut, hidden at that size. Before any 4K run,
  render 4K stills of every 3D shot at its key frames and look at them. Keep depth gaps small, 0.05 to 0.06 units. A gap
  of 0.11 pushed cards out of the focus plane and blurred them. Test overlap with a BVH tree, not by eye.
- **Soft textures.** A UI texture made for 1080p goes soft at 4K. Declare the still large enough and re-run textures.

## Gate

Every Blender shot in `timing.ts` has a packed sequence in `public/<id>/3d/` with the right frame count
(`npm run check` verifies it), a contact sheet you have looked at, and a side file wherever an overlay is pinned.

## Common mistakes

- Timing from the treatment's words instead of `events()`.
- Guessing an overlay's position instead of writing a side file.
- Starting `--hi` before the picture is locked.
- Rendering a sequence before looking at one still.
