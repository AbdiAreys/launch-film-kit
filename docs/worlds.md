# Worlds: making things that look real

Every thing in the chain stands in a place, and is made of something. The place is clean, and the thing has the texture: [never the other way round](level.md#art-or-flat-never-a-texture). Flat colour behind crisp type is one good place among
many, and it needs real things on it: a whole film of flat colour alone looks empty. [The ground takes part](level.md#art-or-flat-never-a-texture) in what happens on it. Software, AI, robots and products for companies start from [plates](plates.md), and
this page is for everything beside them: the colour look, and any real thing that comes into a film.

## Choose the cheapest way that looks real

1. **A photograph,** whenever one exists. Search for the light and the angle, not only the subject. With a cut-out
   (`tools/photos/cutout.py`) it becomes two or three planes, and lettering can stand between them.
2. **An old plate,** when there is nothing to photograph: an engraving, a chart, a drawing of an instrument, [taken apart and moved by the product](plates.md).
3. **The real product,** rebuilt large [in code](ui.md).
4. **A photograph wrapped on a shape.** A disc of cut melon on a wedge, a painted label on a can, a tulip field on the mark.
   This is most of what good small 3D is.
5. **Scanned surfaces and plants** in Blender: free and public domain at [Poly Haven](https://polyhaven.com). Grass, rock,
   canvas, wood, a whole sky as the light. `python tools/blender/polyhaven.py <folder> <id>` downloads them.
6. **A made material,** last. It has to survive being put beside a photograph of the real thing.

## The rule for rendered 3D

Its owner's words, when plain blocks and extruded letters were in the first film: "renders should be textured and make sense, not plain colored 3d renders", and "id rather no 3d" than those. So a thing is rendered only when all three hold:

1. **It has a texture that was not painted by hand:** a scan, a photograph wrapped on it, or the product's own screen. Never a plain-coloured shape: no glossy triangle, clay hand, plastic letter, extruded icon or gradient blob. One
   scan on the table does not excuse a plain thing standing on it.
2. **It makes sense:** somebody can name it and what it is made of in one second, and it is in the film because of the product. Not a xylophone because there is music.
3. **It makes a movement possible,** one that flat shapes cannot do: it turns over, opens, is flown through, comes at you. If the camera and the thing both stand still, use a photograph.

If one is missing, draw it flat. A film is whole without 3D, and most need none. `npm run check` stops a film with a rendered shot that loads no picture at all; whether it makes sense, you have to see.

## What makes a render look like a photograph

- **One big soft light and a real sky.** An area light the size of the scene at 45 degrees, and an HDRI for what is
  reflected. A second, warm or cool, only to lift an edge.
- **Coloured ground lights the thing from below** and turns greens olive. Let the camera see the colour and the thing see
  white: mix the ground's shader on `Is Camera Ray`.
- **Real sizes and thicknesses.** Bevel every edge by a millimetre or two. A label is 0.1 mm proud of the can. Paint is flat:
  lettering "painted" on a wall has no depth, and as soon as it has some it looks like plastic.
- **Something small and wet or worn:** drops, seeds, a scratch, grain, a stray thread. Drops are glass with a Fresnel edge;
  solid ones look like holes.
- **Depth of field from a real lens:** 50 to 85 mm, f/2.8 to f/5.6, focus on the thing, moved during the shot if the
  subject changes.
- **Motion blur on,** half a frame. The scene is judged moving.
- **AgX, and a brighter exposure than feels right.** Check the picture at the size of a phone.

## Work order

1. **One still, at the frame people will remember,** at 40% size with 20 samples: `blender -b -P <shot>.py -- --still 84 --pct 40
   --samples 20`. Fix light, then scale, then material. Nothing else until it is good.
2. **Six stills through the movement:** `--stills 0,20,44,84,120,144`. The middles of the changes are the ones to look at.
3. **The whole move at 25%, played with the music.** Timing is wrong the first time, always.
4. **Full size, once.** 40 to 48 samples with the denoiser. `run(..., same=((30, 35),))` copies frames that do not change.
   One Blender at a time: two share the card's memory and each takes six times as long.

The scripts are plain Python with one dictionary of frame numbers at the top, the same numbers as `timing.ts`. Shared
helpers are in `tools/blender/common.py`.

## Flat scenes keep up with the rendered ones

Rendered shots have motion blur, so a flat scene beside them looks like a slide unless it has it too. Wrap it in
[`Shutter`](../src/engine/Shutter.tsx) and name the fast stretches. It averages 24 moments inside each frame, and stays sharp where
nothing moves.

Photographs in a flat scene need twice the frame's size if the camera goes into them, and at least three layers moving at
different speeds: sky, lettering, the cut-out in front.

## Before it goes in

- Put the frame beside the best photograph in the film. The weaker one is redone.
- Could somebody name the thing, and what it is made of, in one second?
- Does it have a line in `CREDITS.md`? Every photograph, scan, sky and font does.
