# Craft: ground, colour and light

> For looking things up. Much of it records what 39 films by other people did. Films here are held to [the level](level.md), which is faster and fuller than
> most of those. Where they disagree, the level, [chains](chains.md) and [worlds](worlds.md) win.

Ground, colour, light and photographs, from 39 launch films ([how we studied them](craft.md)), and nine ways to put a photograph in motion. Rendered objects have [their own page](craft-3d.md),
for a film whose owner asked for them.

## Clean, real, lit

The standard for every film here is [the level](level.md). Three things to do before any shot:

1. **Name the device in one line:** "a row of skies is a day, and it turns until everyone is awake." The change in it is the product at work.
2. **Finish one still first,** at full quality, and put it beside the best frame of the best film you have. Build no second shot before it holds up.
3. **Things look like themselves.** A notification has an icon, a sender and words, and can be read for half a second. A dash, a dot or a grey box standing for a thing is a placeholder.

`npm run bar` reports flat colour as a number and does not judge it. Plain ground is right for a rest, or when the thing on it leaves something behind. A film that lives on it looks like the others ([a test for a ground](#ground-and-colour)).

## Ground and colour

- **A test before you draw a ground.** Name the thing in the product it comes from, and the moment in the film that changes it. In 357 grounds of 13 launch films, the ones that answered the action were the hardest to copy, and the ones
  that only drifted were as generic as the ones that stood still. If you cannot name both, use one flat colour and spend the work on what stands in front.
- **Three questions for every ground,** in this order. Where in the product does it come from? What in it changes when something happens in front? Would a rival have to redraw it? Two times no: draw another one. In 14 films (328
  grounds, scored by eye) the ones few rivals could use answer the action 43% of the time and stand still 6%. The ones anybody could use answer 4% and stand still 90%. [Nap](tastes/nap.md) is a whole taste built on this, with code.
- **Give the ground a job.** It shows a value, keeps what was done, answers a click, or is a thing with a name. In fourteen launch films looked at frame by frame, more than a third of the time was on a ground any
  company could use, plain black first. A light with no cause on a dark ground is one of those. [Relief](tastes/relief.md) is this rule taken all the way.
- **Many grounds, each with a reason.** Here every thing brings its own place and its own colour, and one rule holds them together. 22 of the 39 films change at
  most twice, and the ones with many grounds and no rule for them felt weaker: it is the rule that was missing.
- **Light and dark are equally common** (18 and 17). Light grounds are mostly a warm off-white near `#F8F7F4`, not pure white. Pure black means "no place at all". A lifted black near `#141414`
  to `#191918` suits interface.
- **One accent and neutrals.** The strongest use gives the accent a meaning, such as found, active or wrong, and shows it only then.
- **For software and AI, almost none.** Twelve such launches, measured: strong colour fills 3% of the picture in the middle one. See [tech](tech.md).
- **Strong colour stands out.** Average saturation is 0.10 or less in 17 of the 39 films, so a colourful one is seen. Two strong colours that belong to the thing, never a rainbow.
- An accent rarely works on both cream and black. Make two versions.

## Measured

82 recent launch films that did well, read six times a second. `npm run audit` compares yours with these.

| | The middle film | Nine of ten stay under |
| --- | --- | --- |
| Thickness of the largest letters, as a share of their height | 0.14, which is regular to medium (bold is near 0.2) | 0.18 |
| From the thinnest to the thickest large letters | 0.08, regular to bold | (nine of ten are over 0.03) |
| Time the largest words are bold | 8% | 40% |
| Time a pale box with nothing in it is on screen | 0% | 2% |
| Large sentences a minute that never stand still long enough to read | 1.3 | 7.4 |

Text inside a moving screen counts as a sentence too, so a film full of interface sits higher in the last row.

## Light

- **One direction that every shadow obeys.** Upper left at about 45 degrees is the commonest. Large and soft for clay, paper and props. Hard for metal, glass and sun.
- **On black, draw the edge with light behind the object. On a pale ground, draw it with something black:** a dark card out of frame, reflected in the edge. A pale object with no dark edge disappears.
- **Keep metal under white.** The best metal in the study never went above about 85% brightness, and that is why it read as a photograph.
- **Move the light, not the camera.** A sun crossing a room or a sweep over a card is rare and remembered.
- Glow only on things that give light.

## Texture and photographs

- **Texture comes with the photograph.** Never add it to a ground, to type or to interface. (A [collage](collage.md) puts one grain over all its pictures: that is what makes them a family.) A little noise in a smooth gradient stops banding after an upload; nobody should see it.
- **Photographs keep their own grade inside a frame on plain ground.** This is the cheapest way to mix sources. Match their light and their black, one at a time, never with one filter over all.
- White type on a photograph needs the plate darkened by 30 to 45%, or a dark plate.

## Printed photographs

A photograph printed in one or two inks is still a real photograph, and it gives a film a look no other film has. Two
files do it, and every pass renders the same pixels each time:

- `src/engine/print.tsx`: `<Print>` with a `halftone` (dots on paper), a `duotone` (a hard two-ink stencil at a
  threshold), `dots` (a fixed dot grid) or a `grade` (the film's own `.cube` file), through `@remotion/effects`.
- `src/engine/inks.tsx`: `<Inked>` with `riso` (two inks that overprint, one plate a few pixels off), `lineScreen`
  (a line screen that thickens in the dark) and `ordered` (an ordered dither in two inks). Use `riso` for a smooth
  two-ink photograph.

Keep it to the pictures that need it: a whole film under one treatment is [a filter over everything](native.md#colour). Pick one treatment and two or three inks from the brand. Paper, grain, leaks, rain
and every other simulated material stay banned: `npm run check` fails a film that imports one from `@remotion/effects`.

## Expensive or template

| Looks expensive | Looks like a template |
| --- | --- |
| One light that every shadow obeys | A glow behind a floating card |
| Highlights held under white | White highlights on every edge |
| One part of the real product, very large | A stock picture behind a sentence |
| Pictures in one family: the same light and distance, or one treatment over all of them | Pictures from everywhere, each with its own colour |
| One idea through every shot | A new metaphor every few seconds |
| Particular names, dates and numbers in the interface | A dashboard too small to read |
| Empty space around the subject | A purple to orange gradient, a neon grid floor, an android's head |

## Nine ways to put a photograph in motion

For the film whose idea is a photograph ([when that is](level.md#what-carries-it)). The first six are in [Hourfold](../films/hourfold/README.md), at the times listed there. **The sizes are our starting values, not measurements.** Every one is flat, and every one
runs in Remotion with no render farm.

1. **The strip.** Many photographs of one thing, the same width, edge to edge: hours, places, versions, orders. It reads as a chart and as a picture. Each slice is 8 to 12% of the frame's width. *Ruined by* mixed light: grade
   them into one family first.
2. **The slice.** One picture and its words, cut into bands that slide to different places and take their piece with them. 24 to 30 frames, `inOut`, blurred along the move only. *Ruined by* cutting before the words were read.
3. **The turn.** Strips wrapped round a drum: squeeze each slice by its angle and darken the sides. A canvas and one gradient do it. It is one lit thing in a flat film. *Ruined by* a second lit thing.
4. **The window.** A thin outline stands still while photographs move behind it. Whatever is inside is the answer. *Ruined by* moving both.
5. **The opening.** The window grows until its photograph is the whole frame, and the next shot is already inside it. 16 to 20 frames, gaining speed. *Ruined by* a different crop after the cut.
6. **The fold.** The photographs shrink into the mark: the same order, the same colours. *Ruined by* a mark that has nothing to do with them.
7. **The cut-out on plain ground.** One object, a third of the frame high or more, with a tight dark contact shadow and a wide soft one that follow its own light. It moves in one piece. *Ruined by* a halo or a grey shadow.
8. **The held line.** The words stay on the same pixels while photographs cut behind them, every 4 to 8 frames, then one is held for a second and a half. *Ruined by* white type on a white sky: darken the plate.
9. **The still.** One photograph that does not move at all, uncovered by the thing before it, held as long as it takes to read. *Ruined by* a slow push or pull to keep it alive: the camera moves fast and lands, or it does not move ([lessons](lessons.md)).

Join them with the moves in [craft-motion](craft-motion.md) and [Cinetic](../.agents/skills/make-launch-film/cinetic/GUIDE.md). Pick two, and invent the one that belongs to this product.
