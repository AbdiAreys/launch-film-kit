# Relief: the ground is the product's own numbers

**In one line:** nothing stands on a background. The film is one piece of land, its height is what the product measures, and everything is cut into it, printed on it or walked across it.

A town as loud as it is at 8:40: red ridges where the traffic is, dark green where nobody drives. The land levels itself into a shelf and the app is standing on it. Somebody pulls one line down, and
the walk slides off the hills. The camera goes along with it, down in the green, until the valley it is in turns out to be the first letter of the name.

## Why

In fourteen launch films, looked at frame by frame, 406 grounds were given a mark for how easily a rival could use them. More than a third of the running time stood on something anybody could have: plain black most
of all, then plain white. Grounds that stood still came out at 7.8 of 10, and grounds that answered what happened on them at 4.9. (Our own marks, so a hint and not a law.) The ones that stayed in mind were not prettier. They had a job.

| What it takes | Seen in |
| --- | --- |
| The ground shows the value the product shows: a floor is lit by the slider on the screen | a film for an assistant that makes working models |
| The ground keeps what was done: finished answers stay lying on the map, small | a film for a language model |
| The empty part of the drawing is the figure: the streets of a town plan are the numeral | a film for another language model |
| Something is worked out in bands, and you watch it happen | a film for an open model |
| A field of marks whose form follows a value you can hear | a film for a phone service |
| The thing you stood in is a small part of the next thing | films for a design tool and for a component library |

The combination is ours, and so is the code. No film in the study does this.

## What it loves

- **A ground with a job.** Ask of every ground: what would go wrong on screen if it were plain? If nothing, it is wallpaper.
- **Colour that is a scale.** Twelve flat inks from low to high, dark and cool to hot to white. No ink is there because it is pretty, so no colour needs explaining after the first three seconds.
- **Edges and shadows, not glow.** Every layer has a cut edge and throws a shadow from one light. That is all the depth there is.
- **Words that lie on something.** A street name runs along its street. An interface stands on a shelf the land made for it. The name is a valley.
- **One place, no cuts.** The camera moves over the land, or the land changes under it.
- **The numbers on screen are the picture's own.** The chart is the section through the land under the walk, read from the same function. Move a hill and the chart, the decibels and the minutes move.

## What it refuses

A dark ground with light falling on it for atmosphere. A card floating over a picture. A gradient. Grain or paper laid over everything. A line of height that means nothing: **contour lines as decoration are the cheapest form of this, and as empty as a glow.** Bold display type.

## Picture, type, colour, motion, sound

- **Picture.** The land first. On it a second, quiet drawing that says what kind of place it is: blocks of houses, seats, shelves, days of a year. Without it the land is a lava lamp.
- **Type.** One plain sans, 420 to 600, small, set as on a map. One very large number in the interface, light in weight. The name is the only thing larger than that, and it is land.
- **Colour.** Neighbouring inks close, the ends far apart. Low is where words go. The top ink is almost white and is what an interface stands on.
- **Motion.** The land swells on a beat, levels itself, and turns into other land: heights are mixed, so layers flow and nothing dissolves. One thing is pulled by a person and the rest follows. No bounce.
- **Sound.** The same value drives it. In the sample the loud street is the music, the pulled line closes a filter over it, and on foot there is a piano, shoes and a bird.

## Suits, and does not

| Suits | Does not |
| --- | --- |
| Anything that measures and then chooses: routes, prices, energy, sleep, noise, load, risk, traffic, time | A product whose value is a face, a voice or a taste |
| Tools with one strong control that changes everything | A tool with ten equal features |
| Something calm to say, loudly | A joke, a fast list, a crowd of brands |

**It goes against the kit in two places.** [Tech](../tech.md) allows strong colour a tenth of the picture and here it is most of it: a brief for this says `**Look:** colour`. And [the level](../level.md) asks for a new
place every 4 to 6 seconds: here the place stays and is seen from somewhere new, or becomes something else.

## Where things stand

[Balance](../balance.md) has the rules for every film. On land they come out like this, and the first two are settled before the land is built.

- **The highest hill is the heavy thing, and it stands off the middle.** Its answer is the one thing in the colour that no layer has, small and alone, on the far side of the low ground. Two hills of one height are two first things: lower one.
- **About half of the picture is low ground, on one side.** Quiet does not mean flat: the grid, the streets or the seats go on there, a shade off the ground. When the hill sinks at the end, that half is where the last thing stands.
- **Words lie on low ground beside what they speak of,** in line with it. On a slope an edge runs through every letter. The top of the hill holds one number and no more.
- **What is read has capitals of 32 px at 1920.** In a plain sans that is a size of about 48, so an interface on a shelf has room for some eight lines and not for fifteen. Street names and days may be paler, not smaller.
- **When the eye has to go far, the thing that is pulled goes there with it.** Then the land may change behind it.

## The code

`src/engine/land.ts` is the maths and `src/engine/Relief.tsx` puts it on the frame. A land is a function from a place to a height, 0 to 1.

```tsx
import {Relief, maskOf, setAlong} from '../../src/engine/Relief';
import {farFrom, hill, lookUp, lowWay, rgb, ridge, rough, shelf} from '../../src/engine/land.ts';

const INKS = ['#0C2E2C', '#14433D', '#2A6152', '#5E8F74', '#A9C3A0', '#F2E8CB', '#F2B7A0', '#EC7F5C', '#DC4A32', '#B02A2C', '#7C1A2A', '#FAF4E6'].map(rgb);
const town = (x, y) => Math.max(0.3 * rough(x / 200, y / 200), 0.8 * ridge(x, y, [0, 300], [1920, 560], 90)[0]);

<Relief
  cast={() => ({way: lowWay(town, [300, 900], [1700, 120], {x: 0, y: 0, w: 1920, h: 1080})})}
  at={({way}, f) => ({
    land: (x, y, sx, sy) => lerp(town(x, y), 0.999, ramp(f, 40, 60) * shelf(sx, sy, PANEL)),
    eye: {x: 960, y: 540, zoom: 1},
    look: {inks: INKS, light: [-0.75, -0.66], lift: 7, rule: 0.13},
    prints: [
      {draw: (g) => { g.font = `520 34px ${F.voice}`; g.fillStyle = '#fff'; setAlong(g, 'Ring Road', [[500, 368], [900, 422]]); }},
      {on: 'frame', from: 11, draw: (g) => drawApp(g, f)},   // printed on the top layer: it is uncovered as the shelf gets there
    ],
  })}
/>
```

| | |
| --- | --- |
| `hill` `ridge` `rough` `shelf` | What a land is built from. Join two with the higher of them, or with a soft maximum, so that no corner shows where they meet |
| `maskOf`, `farFrom`, `lookUp` | A word or a mark as land: how far every place is from its edge. Make a valley of it, or a hill |
| `lowWay` | The way from a to b that stays low. The product's answer, really worked out |
| `ringAt`, `setAlong` | The line round a hill at one height, and words that run along any line |
| `heightsAlong`, `walk` | The section under a line, for a chart; a place on a line, for a camera or a footprint |
| `prints` | Words, lines and interface, on the layers `from` to `to`. A layer that grows over them covers them, and higher ones shade them |

- **Give the land real measurements when there are any:** put them in a grid, blur it a little, read it with `lookUp`. An invented land is a drawing of the idea and may not be shown as data.
- **From one land to another:** `lerp(landA, landB, t)`. Dive until the frame is one colour in both, then mix: that is the change nobody sees coming.
- **`lift` is the depth.** 7 for hills. 4 where the layers are narrow, as in letters, or a deep cut is all shadow.
- **An interface needs words that are read, so its shelf is flat and still** before the first one matters.
- **A shelf rises from its middle.** Level ground that is lifted all at once changes colour in one frame. Lift the middle first and the edge last, and it opens over eight. Level the ground round it before that, or a road that runs into the shelf bulges its edge.
- **Letters are cut from a mask of one cell for each pixel, evened out,** and with `rule` at 0. A flat top half way between two layers fills with the colour of the fine line: give it a height such as 10.3 layers, never 10.5. A coarse mask shows as steps when the camera is close, and the fine contour lines crowd at small sizes.
- **It is worked out on the processor.** A frame at 1920 took 0.3 to 0.6 seconds on a desktop, and needs no graphics card. A master at twice the size has four times the pixels. Do not put it inside [`Shutter`](../parts.md#an-open-shutter): that draws it 32 times.
- **Words in a print are drawn on a canvas, so `check --picture` and `--no-words` cannot see them.** Look at them yourself, or set a long line as normal text over a shelf that is standing.

## Not proven yet

One film, [Lowroad](../examples.md#lowroad), twelve seconds long. Nobody outside the kit has watched it. Whether it holds for 30 seconds, and whether a product with no measurements can carry it, nobody has tried.

## The scene to start from

[`templates/boards/relief.tsx`](../../templates/boards/relief.tsx), copied with `npm run explore -- <film> --start A=relief`: a week at a clinic, where every booking weighs on the land. **Keep** the land that is worked out from the things on it, the one thing in the held-back colour, the last words
that lie under the hill from the first frame, and the sheet that is the top step of the land and written in its lowest. **Change** what one mark is, both axes, where the crowd is and where the empty place is, the twelve inks, all the words and the sheet. If yours still has a hill over Tuesday morning,
it is this clinic again.
