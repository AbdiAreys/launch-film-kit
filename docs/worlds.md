# Worlds: what a place is made of

Every link in the chain stands somewhere. For software, AI and hardware start from [tech](tech.md). This page is for the colour look, and for any film that wants a place with more in it.

## Choose in this order

1. **Flat, and full.** One strong ground, one thing on it that acts, one light. Shapes with an edge somebody drew on purpose, a pattern that means something, letters as large as the frame.
   Most places in most films are this. The [cast](parts.md#what-can-act) is the same as in a tech film; the grounds are stronger.
2. **The real product,** captured large (`npm run capture`), or built as a component so its parts can move on their own.
3. **A drawing** of a thing the product is about, never a scene and never a character: one line weight, two or three inks. Draw a thing the way its own craft draws it: music as real notation, a route as a real map.
4. **A photograph,** when it passes [the test](level.md#what-carries-it): the product, what the product makes, or the one real thing the idea is about. Cut out
   (`tools/photos/cutout.py`), it becomes two or three planes, and lettering can stand between them.
5. **A render,** last, for a second or two: a real picture wrapped on a shape that turns, or a scanned surface ([Poly Haven](https://polyhaven.com), free, `python tools/blender/polyhaven.py <folder> <id>`).

A flat place fails when it is only a coloured rectangle with a line of type. It needs something on it that a person can name, doing something.

**Never simulate a material in code:** sand, water, cloth, smoke. (A field of marks that each stand for something real is not a material: [nap](tastes/nap.md).) **Never a plain-coloured 3D shape:** a glossy triangle, a clay hand, a plastic letter, a gradient blob. If there is no
texture, no reason for it to be round and no name for it, draw it flat. If the camera and the thing both stand still, it did not need 3D.

## If there is a render: what makes it look real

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
[`Shutter`](../src/engine/Shutter.tsx) and name the fast stretches. It averages 32 moments inside each frame, and stays sharp where
nothing moves.

Photographs in a flat scene need twice the frame's size if the camera goes into them, and at least three layers moving at
different speeds: sky, lettering, the cut-out in front.

## Before it goes in

- Put the frame beside the best frame in the film. The weaker one is redone.
- Could somebody name the thing, and what it is made of, in one second?
- Does it have a line in the film's `credits.md`? Every photograph, scan, sky and font does.
