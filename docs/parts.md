# Parts: moves you can build on

The moves in [the examples](../AGENTS.md#files) that kept working, as shared code with no look. Each one is a way for *your*
thing to act. Pick the ones your chain asks for: two or three in a film, never the same one twice, and always with your own
colours, letters and pictures. A film that uses them the way the example does is a copy.

**Every film uses the first one.** The next four are what [screen films](screen-film.md) and [act films](act-film.md) are built from. The rest came out of [films made of pictures](pictures/README.md), and is there for whoever needs it.

| Part | Use it when | File |
| --- | --- | --- |
| [How a thing gets to its next place](#how-a-thing-gets-to-its-next-place) | always | `flow.ts` |
| [Depth, and the way into the next world](#depth-and-the-way-into-the-next-world) | a picture has layers, and is seen through the shape | `world.tsx` |
| [The product's screen](#the-products-screen) | words, a hand, a number, a graph or a crowd is on it | `product.tsx` |
| [Hands that are somebody](#hands-that-are-somebody) | a cursor does more than press once | `hands.tsx` |
| [A photograph that acts](#a-photograph-that-acts) | a real thing has to open, look, swallow, breathe or turn its colour | `puppet.tsx` |
| [Letters as shapes](#letters-as-shapes) | a word is pulled, shouted, or turns into another word | `letters.ts` |
| [Letters that take the room they are given](#letters-that-take-the-room-they-are-given) | the name or the claim can act out what it says | `stretch.ts` |
| [Things that push each other](#things-that-push-each-other) | several things arrive fast and the frame has to stay full | `stretch.ts` |
| [One outline becomes another](#one-outline-becomes-another) | a letter, a mark, a chart or a drawing turns into a real thing | `shapes.ts` |
| [A front that makes it real](#a-front-that-makes-it-real) | the flat version becomes the photograph or the product | `Reveal.tsx` |
| [Letters as windows](#letters-as-windows) | one word has to carry a moving picture | `stretch.ts` |
| [The film shows its own shots](#the-film-shows-its-own-shots) | the product makes things, and you want them all at once | `Reveal.tsx` |
| [A crowd on the beat](#a-crowd-on-the-beat) | many things land together, in [one burst](pictures/level.md#burst-then-rest) | `motion.ts` |
| [Played like strings](#played-like-strings) | a row of things answers the music | `motion.ts` |
| [Lamps, a filmed screen, cells, a plot](pictures/tech.md#parts) | the film should look like technology | `tech.tsx` |
| [An old picture for half a second](pictures/flashes.md#how-it-is-done) | a word of the film means something else too | `Flash.tsx` |
| [An old picture that comes apart](pictures/plates.md#take-them-apart) | a dial has to turn or wind back, or a drawn arm, gate or key has to move | `Plate.tsx` |
| [An open shutter](#an-open-shutter) | a picture without words moves fast | `Shutter.tsx` |
| [192 finished pieces](#pieces) | you know what a move has to do, and cannot picture it | `npm run pieces` |

## How a thing gets to its next place

Things that start and stop dead are why [three films were called stiff](three-films.md#what-was-wrong-every-time). `go` and `flow` let a move start soft, overlap the next one and pass through its places without stopping in them. A move begins about five frames before its own frame, and is nearly there eight frames after it.

```ts
import {after, flow, flowBox, go} from '../../src/engine/flow';

const open = go(f, E.open);                                              // 0 to 1, and fastest on the frame you name. That is where the ear wants the beat
const x = flow(f, [[0, 120], [E.press, 640], [E.name, 960]]);            // through three places, one after the other
const card = flowBox(f, [[0, ROW], [E.open, WINDOW], [E.name, MARK]]);   // four edges, and the one in front leads
const late = after(p.x, p.y, press.x, press.y);                          // how many frames later something further away hears of it
```

One table of places for everything that lives longer than one scene: that is the whole trick, and [twelve stills](../.agents/skills/make-launch-film/SKILL.md) are drawn from it before anything moves.

### Smooth

Two of three films were called "too jagged", and the third was not. Measured side by side, these made the difference:

- **What belongs together moves together.** A shop with 32 things in it is one sheet that is lifted, and one thing on it goes its own way. Thirty-two things that each fly to their own place, one after the other, are torn paper on every frame in between. A wall, a table, a page of rows: one lateness for all of it, and that is none.
- **What opens out of something is that thing at first, and nothing else.** A photograph in a window opens into a wall of photographs around it. Its words begin at no size at its edge, and are always as large as the room beside it lets them be. So none of them is ever cut through.
- **Quickness 0.34 for something large, 0.38 for the rest, and never above 0.42 over a long way.** At its fastest a thing goes 0.27 times that number of its way in one frame.
- **Place what moves with `abs` from `flow.ts`, never with `left` and `top`.** Those are rounded to whole pixels, so a slow thing goes, waits, and goes again. `src/Root.tsx` turns every film by a twenty-fifth of a degree for the same reason: words that stand exactly level snap from line to line.
- **Send 60 frames a second:** `npm run demo -- <film> --60`. The steps are half as large. The one with 30 is for you and for the tools.

## Depth, and the way into the next world

A world is a whole picture round the one shape that keeps its place: a ground, what is with the shape, what is in front of it. `Layer` puts everything of one depth on one sheet, and near sheets pass faster than far ones. `Through` shows the next world in an opening that is the shape itself at first and the whole frame at the end. The starter film (`npm run new -- <film>`) uses both.

```tsx
import {cast} from '../../src/engine/depth';
import {Layer, Through} from '../../src/engine/world';

const come = go(f, E.harbour + 4, 0.3), leave = go(f, E.map + 4, 0.3);          // 0 to 1, each of them once
<Through p={go(f, E.harbour + 5, 0.3)} shape={mark(100)} turn={45}>            {/* points round (0, 0), or the radius of a circle */}
  <Layer z={0}><Photo name="harbour" w={W} h={H} /></Layer>                     {/* the ground stands still, and runs to all four edges */}
  <Layer z={0.8} come={come} leave={leave} lift={34}><Word /></Layer>          {/* `lift` pixels above it: the shadow has the outline of the word */}
  <Layer z={2.4} come={come} leave={leave} soft={5}><Rope /></Layer>           {/* right before the lens: larger, softer, first to go */}
</Through>
<Button />                                                                     {/* the shape, last and outside of everything */}
```

- **Three layers or more, and they overlap.** A word that is behind the thing and before the ground is in the picture. A word beside the thing is a caption.
- **Take a photograph apart before you write on it.** Cut out what is in front in it (a swimmer, the spray, a rope), lay that back exactly where it was, and put the words and the light between the two. A pool with its words on top was sent back twice by a new agent. The same pool with a diver right through the word was not. Cover one letter at most, and darken the ground behind the others.
- **What could move in a photograph may move.** Two cars on a road are cut out, the road is laid over the gap from beside it, and they drive. In the evening there are twelve of them, with their lights on.
- **A photograph that ends goes into the dark.** Light only its bend, its edge, the part you chose it for. Carried on as in a mirror it turns into a pattern, and everybody sees it.
- **A control that changes its job is never empty on the way.** Its key stays in its round end while the words change.
- **A picture behind the product's screen is out of focus.** Two sharp things are read as one mess. `<OutOfFocus p={go(f, E.ask - 8, 0.35) - go(f, E.gone, 0.35)} />` stands between them, and is soft before the screen is there. It works on whatever was drawn before it: a photograph, a wall, a whole world. [Most worlds need no picture](../.agents/skills/make-launch-film/SKILL.md#a-picture-is-not-wallpaper).
- **One light.** Every shadow comes from `cast(lift)`. The higher a thing is, the wider and paler its shadow.
- **Past us, and never back.** `come` ends at 1 before anybody reads, and then nothing drifts.
- **An opening is one way of many.** Twice in a film is the most. In the starter the others are blades that fly apart, a frame that turns out to be one card of many, letters that grow out of the button, and wheels that close in from outside.

## The product's screen

`Say` puts a line there word by word and then leaves it alone. `Cursor` is a hand that presses. `Count` counts through true numbers. `Graph` draws a live line with its limit, `quiet` is the noise of a normal day, and `own` gives each one of a crowd a clock, so that never two change together. [Slowlane](../films/slowlane/screen.tsx) uses all of them. How the screen itself is drawn is in [the product's screen in code](ui.md).

## Hands that are somebody

A cursor that goes from A to B in the same curve every time is a machine, and one that shakes, jumps or shoots past its place is broken. `hands.tsx` gives each one a temper: how quick it is, how round its way is, how far it leans. Every way is one soft curve, and its name tag hangs behind and comes a little later.

```ts
import {Hand, TEMPER, hop, pose, taps, type Hold, type Way} from '../../src/engine/hands';

const ways: Way[] = [[0, 2100, 620], [E.near, 940, 908], [E.away, 700, 1220, {w: 0.4}]];   // comes slowly, stops short of the button, and is gone
const with_it: Hold = {from: E.take, to: E.name, at: (f) => cornerOf(card(f))};             // while it holds a thing it is where the thing is. End its way there, or it has to run
const p = pose(f, ways, TEMPER.shy, [with_it]);                                             // eager, heavy, dreamy, shy, or numbers of your own
```

- **Write what it wants before where it goes.** "She was first everywhere, and now she is not sure" gives you the places. Without that sentence it only wanders.
- **Personality is in what it does,** never in how much it moves: it stops short, comes back to the same picture, goes away without a word, is glad once. Two of these are a character.
- **It waits by lying still.** A hand that floats is a screen saver.
- **Few ways, and long ones.** Five places in two seconds is a fly.
- **It never lies on a word** that is being read, and two of them never cross. Where they wait, they stand in the order of the places they go to next, from left to right. If two still have to cross, give them each other's picture.
- **It leaves over an edge,** and is out of the frame before it comes in from another one.

[Sayso](../films/sayso/Film.tsx) is made of four of them.

## A photograph that acts

One cut-out photograph on a fine mesh, bent on every frame. `look`, `breath`, `nod` and `jaw` are bends that you put one after the other; `turn` brings a second skin in scale by scale; `strip` lays a photograph along a line, for a tongue, a rope or a cable. The numbers are pixels of your photograph, and `npm run photos -- look <photo>` lays a grid over it to read them from.

[An act film](act-film.md#6-alive) has the code of a head that breathes, looks and shuts its mouth. [Chameleon](../films/chameleon/bends.ts) writes the bends of one animal: throat, chest, eye, feet and tail.

## Letters as shapes

```sh
npm run fonts -- outlines acme "Every word that has to act"
```

writes the letters as points. `word` lays them out, `pathOf` draws them, and because they are points you can bend them, let a tongue pull them, or tie one word to the next with `pairs` and turn it with `turned`: O becomes S without a cut. `shout` sends a word out of a mouth in a cone and makes it as tall as the frame where it has got to, as in [Rooster](../films/rooster/type.tsx).

## Pieces

192 more moves, finished and searchable, by [Leonxlnx](https://github.com/Leonxlnx/cinetic): type, joins, camera, interface, app screens, objects, grounds. Look for the job, never for something to show. Watch four or more before you design a move of your own: `npm run qa -- <film> --early` asks for it.

```sh
npm run pieces -- --job join --on button     # what could carry this boundary
npm run pieces -- show GrowIris              # when to use it, its props, its import
npm run pieces -- see GrowIris WindowOpen    # draw them: a film, and 12 frames of each as one picture to open
```

**Take the move, and never its look.** Every piece is shown in plain demo clothes: a card on near-black, a line in the middle, a house at dusk. That is [the average](pictures/taste.md#first-leave-the-average). Put your own picture, your control and your inks in it, take its frames from `timing.ts`, and change it until it could only be yours. When you cannot, build the move from your own thing:
that is often the better film. One or two pieces in a film, never two of a kind. The search says which films here already use one, and `npm run check` counts them.

These came closest to how the kit's examples move, from six frames of each. They are where to begin looking:

| What has to happen | Look at |
| --- | --- |
| The press causes it | `GrowIris`, `WindowOpen`, `ActionMorph`, `CollapsePill` |
| The thing becomes the next picture | `DiveInto`, `ChipBloom`, `ShapeMatch`, `MorphBox`, `ClipExit` |
| The line makes room, or changes | `PushApart`, `LetterRewrite`, `RollType`, `HingeWord` |
| Many pictures stand in one place | `SlotSwap`, `InlineChip` |
| Very near, or one becomes very many | `CaretFollow`, `GiantTruck`, `FractalPull`. These move the camera, so [one in a film](pictures/README.md#rules) |
| The product works | `PickList`, `PromptAnswer`, `BoardDrag`, `SkeletonSweep` |

About forty of them are named apart in the search, each with the rule of this kit that it breaks: ready-made looks and grounds, glitches, bounces, glows, plain-coloured 3D, a camera that goes in and back out. Moves made of cells or dots are one family, so one in a film is the most.
Import a piece from its own file, never from `src/cinetic/kit`, which brings all 192. The marks in `public/cinetic/logos/` belong to their companies: show one only where your product really works with it. [All of them, by job](../src/cinetic/docs/library.md#pick-by-job).

## Letters that take the room they are given

Real letters from a variable font, redrawn at any width and weight, so a word fills any box and its strokes stay true. Nothing
is scaled. The word can swell, be pulled, get tall by getting narrow, or make room for the next one.

```sh
npm run fonts -- stretch acme "Everything these letters say."
```

```tsx
import {type StretchFont, letterPath, share} from '../../../src/engine/stretch';
import letters from '../letters.json';
const FONT = letters as StretchFont;

// each letter's share of the line; the one that is plucked takes room and the others give it up
const word = 'acme';
const parts = share([...word].map((_, i) => 1 + 2 * pluck(f, E.land + 3 * i)), 60, W - 120);
<svg width={W} height={H}>
  {[...word].map((ch, i) => (
    <path key={i} fill={C.ink} d={letterPath(FONT, ch, {x: parts[i].at + 8, y: 200, w: parts[i].size - 16, h: 680}, 500 + 400 * pluck(f, E.land + 3 * i))} />
  ))}
</svg>
```

- This is an option, not the house style. The starter film does not use it.
- Without `uv`, copy `assets/fonts/starter/letters.json` to `films/acme/`: every letter of Anybody, ready drawn. Credit it like any font.
- Draw the letters from the film's own voice when it goes from narrow to wide (`width` in `assets/fonts/catalog.json`). `npm run check` warns when the
  two are different designs; `--why "..."` says it is meant.
- `of` is how tall the box is in font units: `FONT.cap` for capitals, so they fill it. Leave it out when there is lower case.
- A box wider than twice its height turns an l or an i into a block. Make the word narrower as it gets taller.
- It is for a word somebody should remember, not for sentences to read.

## Things that push each other

`share(parts, from, length)` splits a length by weight, in order. Give a new row a weight that grows from 0 and it gets in by
pushing the others; let one go to 0 and it is squeezed out flat. The frame is full on every frame, there is no cut, and nothing
needs a position. Rows in a frame, columns in a row, cards on a wall, bars in a chart that become the next picture.

```tsx
const rows = share([1 - gone(20), ramp(f, 16, 26, ease.inOut), ramp(f, 40, 50, ease.inOut)], 0, H);
```

Give each row its own ground and letter colour. This is how a film gets a lot of colour without a cut.

## One outline becomes another

`along(points, n)` gives any line the same number of points, `morph(from, to, turn)` moves one to the other, `outline(points)` draws
it. The change can run along the shape, from its top down, because `turn` is asked for each point.

```sh
npm run photos -- outline acme headset     # a cut-out photograph's outline -> films/acme/headset.outline.json
```

```tsx
const [from, to] = [along(letterPoints(FONT, 'O', box, 700), 140), headset.all as Point[]];
<path d={outline(morph(from, to, (u) => ramp(f, 30 + 8 * u, 42 + 8 * u, ease.inOut)))} fill={C.ink} />
```

- **Start both at the same place and go the same way round,** or the shape turns inside out. `all` starts at the highest point and runs
  clockwise; `left` and `right` go down each side, which is easier when the shapes stand on something.
- Choose shapes that already agree: a peaked letter and a mountain, a round one and a lens. Then only the edge changes.
- Holes close to a point while it happens. Add one flat shade on the side away from the light just before the photograph
  comes: a flat shape that waits for its picture looks unfinished.

## A front that makes it real

`<Reveal p={0..1}>` brings its children in behind a moving edge (`straight`, `chevron`, `slant`, `roll`) from any side, with bands of flat
colour running ahead. The two pictures are lined up first, so what the edge passes over is the same thing made real: a drawing
and the photograph, a wireframe and the product, summer and winter.

```tsx
<Drawing />
<Reveal p={ramp(f, E.real, E.real + 20)} shape="slant" from="left" slope={0.3} bands={[C.hot, C.sun]}>
  <Photo name="headset" w={W} h={H} />
</Reveal>
```

Take the slope of the edge from something in the picture, such as the side of the letter or the angle of the mark. Use two bands at most, in colours of the shot before.

## Letters as windows

A word is the biggest shape you have, so let the shot play inside it: put the letters' paths in a clip-path over the moving picture,
on a flat ground.

```tsx
const word = [...'films'].map((ch, i) => letterPath(FONT, ch, {x: parts[i].at + 8, y: 60, w: parts[i].size - 16, h: 460}, 900)).join('');
<AbsoluteFill style={{clipPath: `path(evenodd, '${word}')`}}><Shot3D name="can" i={f * 2} /></AbsoluteFill>
```

Heavy letters, one short word, and a picture with strong colour that moves inside them. If the picture is grey the word is lost.

## A thing that stands in a photograph

`<Stand photo={photo('box')} x={960} floor={820} w={300} light={0.66} left="#5a4433" right="#e6e0ec" wet={0.8} />` puts a cut-out into another photograph: the light of that room on each side, darker towards the floor, a shadow with its own
outline where it touches, and its reflection when the floor is wet. `lift` and `turn` raise and tip it, and the shadow and the reflection follow, so a thing that falls lands. Take the two colours from the wall and the floor beside it.
[When to use it at all](06-photos.md#a-thing-in-a-photograph-of-somewhere-else).

## The film shows its own shots

`<Live Shot={Outage} at={40 + f} w={592} />` is a whole shot, small, playing. When the product makes things, end on all of
them at work: a row of cards where each is drawn, then filmed, then scored. It is the strongest proof there is, because
the viewer has just seen each one full size. Show the parts moving, never a wall of still pictures. Pick frames with one clear thing in them.

## A crowd on the beat

Two helpers turn one picture into a frame full of movement. `clock(f, beat, every, late)` gives a thing its own clock: how many steps it has taken, one every `every` beats, backwards when `every` is negative. `wave(f, at, far)` lets one press run through a crowd: the nearest part
goes first, and the far corner a third of a second later.

```tsx
// forty hands in a wall. The press at TIP turns every one of them over, from the finger outwards; the rows go against each other all the time
{HANDS.map((h, i) => {
  const row = Math.floor(i / 8);
  const x = wrap((i % 8) * 260 + 260 * clock(f, beat, row % 2 ? -1 : 0.5, row / 4), 8 * 260) - 130;   // half the rows go left on the beat, the others right on the half
  const y = row * 230 - 40;
  const over = wave(f, E.press, Math.hypot(x - TIP[0], y - TIP[1]));
  return <Hand key={i} src={over < 0.5 ? h.front : h.back} style={{left: x, top: y, scale: `${Math.abs(1 - 2 * over)} 1`}} />;
})}
<Wheel turn={15 * clock(f, beat, 1)} /> <Wheel turn={-30 * clock(f, beat, 2)} />       {/* two rings, against each other */}
<Near x={lerp(2300, -900, ramp(f, E.press - 4, E.press + 10, ease.inOut))} />         {/* one thing right past the lens */}
```

- `wrap` is `((v % m) + m) % m`. Every row needs one picture more than fits, so that nothing pops at the edge.
- Mix the clocks: 0.5, 1, 2 and 4 beats, and at least one that goes backwards. All of them on 1 is a marching band.
- Put [an open shutter](#an-open-shutter) round it. Forty things that step without blur are forty stutters.
- The shape that keeps its place and the line that is being read are not part of the crowd.
- Load one picture and draw it forty times, or four pictures ten times each. Forty large files make every frame slow.

## Played like strings

`pluck(f, at)` goes from 0 to 1 and dies away; `swell(f, at)` passes by. Give each letter, bar or card its own `at`, three frames
after the last one, and add it to a size or a weight. The row is played instead of appearing. In the score, give the instrument the same
frames (`on` in `score.json`), so the notes are what the picture plucks.

A small wave that never stops (`Math.sin` with a place in the row as its phase) keeps a word alive while it is being read.
Slow is a second or more for each wave. Faster than that is a tremble, and a tremble needs [a cause that can be seen](pictures/level.md#finesse).

## An open shutter

`<Shutter when={[[36, 50]]}>` draws the fast stretches as a camera would. Put it round every flat shot in which something crosses more
than about 3% of the frame in one frame. Without it fast flat motion stutters, and beside a rendered shot it looks like a slide.

Never round words or a product's screen. A line of text that is averaged over a move is a grey smear, and somebody will pause on it
([pause anywhere](screen-film.md#what-holds-and-what-is-yours)). There the move itself gets softer: `go` and `flow` at 0.34 to 0.42 for
anything as large as the frame, and it stays sharp all the way. Slowlane had eight blurred joins, and it is calmer without them.

## What none of them replace

- Something real to look at. These are for the changes. The things are photographs, your product, or renders with a
  real texture ([worlds](worlds.md)).
- A reason. "The A is the mountain" works because the next thing is a mountain.
