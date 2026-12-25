# Learn a move by rebuilding it

Describing a film you admire gives you adjectives. Rebuilding four seconds of it gives you the move. We rebuilt a whole launch film this way, and hard frames from others, and most of the parts in this kit come out of that week. This page is how, for the next time you see something you think cannot be done in code.

It is for learning. The rebuilt frames stay on this computer, and the film you make afterwards uses the move on other things, in another order, with another look.

## Measure, do not describe

1. **Let a model watch first.** `npm run inspect -- shots film.mp4` has Gemini Helium see all of it and flag the two or three moments worth your time, and `board` shows the whole arc on one or two sheets ([how to look at a video](02-reference-study.md#look-at-a-video)). Never turn a film into a folder of pictures.
2. **One close look at the move,** at the film's own rate: `npm run inspect -- zoom film.mp4 --start 3.2 --end 3.8 --fps 30`. Twenty frames is the most, and it is enough. A film at 24 or 60 frames a second read at another rate shows moves that were never there. Mark where each thing starts and stops. Most moves are shorter than you thought: 8 to 12 frames.
3. **Follow one edge.** Write down where it is on each frame, and draw the numbers. The curve is in the list: half of the way in three frames and then a long settling is an ease-out to the third or fourth power. Put the list into `keyed` as it is when no named curve fits.
4. **Sizes from type.** Find the font, set the same words at a known size, compare widths. That gives the size to a pixel. Lines, gaps and corners follow from it.
5. **Colours from flat places,** the middle value of a patch, never one pixel.
6. **Look at twice the size.** The rule that is 1.4 px, the grain that sits only in the shadows and the second shadow are invisible at the size you watch at, and they are the difference between nearly and right.

## Build, then lay it beside

- Build a still first. Put it beside the real one at the same size, and flick between them. What jumps is wrong.
- Compare blocks of both pictures, 16 px each, by their middle colour. The worst blocks tell you where to look.
- Then the motion, at the same five frames in both. Then all the frames.
- **When it is close and still feels cheap, something small is missing**, not something clever: the shade under a card, blur on the two fastest frames, a row that is cut by the edge.

## How the hard ones are made

| What it looks like | What it is |
| --- | --- |
| One picture turns into another in blocks | Every block has its own start time: how far along the front it is, plus some chance. It loses its detail, takes the new colour, then finds the new detail. `Cells` in `picture.tsx` |
| A label that weaves itself out of pixels | Five patterns, each denser than the last, on a small canvas shown large. `Weave` in `Weave.tsx` |
| A card falls apart and streams away | A grid of cells, each with a launch time and a path to one point, sorted by depth. The edge that goes first is ragged. `Crumble.tsx` |
| Ribbons sweep the frame and leave dots behind | Four wavy bands, and a halftone whose dot size depends on how far behind the band it is. `Ribbons.tsx` |
| A slab of glass with a screen inside | A stack of outlines behind each other in CSS 3D, with one bright and one dark edge. No WebGL. `Slab.tsx` |
| One photograph at four hours of the day | The same picture through four colour ramps, by brightness. `toned` in `picture.tsx` |
| Words behind the trees | The word is drawn first, and the dark parts of the photograph over it. `Standing` in `Doors.tsx`, `onPicture` in `picture.tsx` |
| A map that tips into a landscape | Real heights on a grid, and one camera worked out beforehand. Pins are placed in 2D from the same sum |
| A wall that becomes an app | The four corners of the wall, and the one way to lay a rectangle on them. `Facing` in `Doors.tsx` |
| Dots that are a world, a face, a logo | Read the dots out of a picture once, keep them in a file, move them by their own place in it |
| Thermal colours, scan lines, thin marks that track something | One ramp, one line pattern, and [marks](collage.md#parts) that follow what is really in the picture. For two or three frames, or on one thing |

**What the very best ones have in common** is not any one of these. A small family of materials, three or four, runs through every change. A frame has five to seven layers: ground, picture, thing, light, marks, words, grain. There is something new two or three times a second and almost no frame that stands still, and the
speed goes over every join. Each shape has two jobs: the box that held the word is the card, the card is the window.

## A shader when it helps

Remotion shows a picture for each frame, so a shader has to be told the time and never keep its own. Two open collections can be driven that way:

- [Paper Shaders](https://github.com/paper-design/shaders), Apache 2.0, WebGL 2: set `speed={0}` and give `frame` the time in milliseconds. Keep its notice with your credits.
- [Shaders](https://github.com/shader-effects-inc/shaders), MIT, about 200 effects for WebGPU, with [a page for each](https://shaders.com/docs). It needs a computer and a browser with WebGPU, so never build a film that cannot be finished without it.

Neither is part of the kit. They cost an install and a graphics card, and most of what they give (grain, dots, bands, glass) is thirty lines of canvas here. Take one for a single material, never as the ground of a whole film, where it reads as a filter.

**The brand has a live one of its own?** Take it as it is: `live` and `<Live>` in `src/engine/Live.tsx` hold one hidden canvas for it, seed its chance, and copy its picture onto a flat canvas in the frame, so that it stands inside the scene, under the same camera and the same words. Plain `.js` needs a small `.d.ts` beside it. On a computer
with no screen set `LAUNCH_GL=angle-egl`.

## When several agents build it

One lead who has seen the film decides, the others build. What worked, with cheap models too:

- **One part, one file, one worker,** and nobody else opens that file.
- **The lead gives numbers, never taste:** sizes, colours, frames, the curve, the words. "Elegant" comes back as grey boxes.
- **It comes with a picture** of the result beside the brief's picture. The lead looks at it at full size and answers with a list of differences, in pixels and frames.
- **Pure parts.** A frame goes in and a picture comes out: no clock, no chance, no memory.
- **A gallery** with every part on a dark and a light skin, drawn after each change. Broken parts are found there and not in the film.
