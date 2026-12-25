# Parts: moves you can build on

## Acts

Whole shots that already move at [the level](level.md), in `src/engine/acts/`. You give one its content and its frames; it has no colour, no font and no subject of its own. Each starts from what the act before
leaves behind, so their joins are done. `npm run new -- <film> --shape screen`, `words` or `things` puts them together three ways. `--shape tour` is a fourth film, made of whole screens and a real place instead ([in place](tastes/in-place.md#the-whole-film)).

| Act | What happens | Give it |
| --- | --- | --- |
| **Press** | The product's one real control, most of the frame, is already going down on frame 1. The change runs out of it | The control, in its states |
| **Pile** | Lines push each other so that the frame is always full. Each acts once, then stands | Three to five short lines, each with its ground, ink and one behaviour |
| **Opens** | A letter or a shape grows, its outline becomes the outline of the next thing, and a front makes that real | A letter, an outline, and what is behind it |
| **Dive** | The camera goes into a real screen, lands where something happens, and pulls back as the rest arrives | A screen as a component, and the place where it happens |
| **Swap** | One place, one size: on each beat the thing in it is another | Four to eight things people bring or make |
| **Taut** | A line that belongs to the screen pulls tight, everything else leaves, and it is plucked | The line, and what hangs on it next |
| **Wall** | The film's own shots, small and playing | The shots |
| **Close** | The last thing becomes the mark, the name opens beside it, and a trace of the film stays | The mark, the name, the line, the address |

- **Change the order, drop some, add one.** A film with all eight in this order is the starter, not a film. At least one place is new, made for this product: that is the one people remember.
- **An act is a floor, not a limit.** Open its file and change it when your thing wants to move another way.

## The parts

The moves in [the example film](../films/press/README.md) that kept working, as shared code with no look. Each one is a way for *your*
thing to act. Use one only when your product already behaves that way: two or three in a film at most, never the same one twice, and always
with your own colours, letters and pictures. A film that uses them the way the example does is a copy.

## What can act

What moves in a film comes from the product, out of the [brand kit](brand.md). These are ways for it to act, and each is in the films we studied. Pick two or
three that your product already has. None of them is a picture until something real from the product is in it.

| | What it does | It fails when |
| --- | --- | --- |
| **One real part of the screen** | Leaves its window and stands alone, very large: the button, the row, the message, the toggle. Pressed, it changes the whole frame | It is a made-up card with grey bars |
| **The cursor, or the caret** | Is the person. It arrives, points, drags, draws a line, becomes the full stop | It wanders |
| **A line** | Draws a route, a waveform, a horizon that something stands on. Bends, goes flat, becomes the name | It is there to decorate, or it is all there is |
| **A field of the same thing** | A hundred of the product's own things: keys, rows, tickets, thumbnails. One is different, and the change spreads out from it | They are plain dots, bars or cells |
| **A word that holds a picture** | A sentence with a real icon, a key or a tiny screen in place of a word | Every line has one |
| **A shape from the mark** | Its cut, its angle, its curve becomes the mask, the wipe, the grid | It could be any circle |
| **Layers coming apart** | A screen lifts into the planes it is made of, each named, and closes again | Three of them float in a row |
| **Light** | Falls on the thing that matters and leaves the rest. A state changes and the light changes with it | It is a glow behind everything |
| **Scale** | From inside one pixel to the whole, or from the whole into one word, and it lands | It creeps |

## Shared code

| Part | Use it when | File |
| --- | --- | --- |
| [A drawing made of grains](#a-drawing-made-of-grains) | the brand itself is drawn loose and light, and one thing has to become the next | `Grains.tsx` |
| [A moment of depth](#a-moment-of-depth) | the flat picture opens or tips back, once, for a second or two | `space.ts` |
| [One sun over the page](#one-sun-over-the-page) | a shadow can say what the thing itself does not: how long, how much, what comes next | `Sunlit.tsx`, `sun.ts` |
| [One set of lines](#one-set-of-lines) | many of one thing have to find an order: a crowd, a table and a seal out of the same threads | `Threads.tsx` |
| [Things that push each other](#things-that-push-each-other) | several things arrive fast and the frame has to stay full | `stretch.ts` |
| [One outline becomes another](#one-outline-becomes-another) | a letter, a mark, a chart or a drawing turns into a real thing | `shapes.ts` |
| [A line that bends, carries words and can be gone into](tastes/one-line.md#the-code) | one thick line leads from place to place: a route, a thread, a wave, a word | `Ribbon.tsx`, `stroke.ts` |
| [A screen in parts](software.md#the-screen-gives-way-to-the-film) that wear the film | the product is software: its parts walk out of the window and are laid out again in the scene | `Pieces.tsx`, `look.ts` |
| [Whole screens, rows, tables, pages, a phone](app.md) | the product is software, and it should look like software somebody uses | `app/` |
| [The brand's own live mark or a shader, inside the scene](rebuild.md#a-shader-when-it-helps) | the brand already draws something with code | `Live.tsx` |
| [A wall that turns into the screen, and doors to the next place](tastes/in-place.md#the-code) | the film starts in a real place | `Doors.tsx`, `doors-math.ts` |
| [Photographs with another hour, in cells, with words behind things](rebuild.md#how-the-hard-ones-are-made) | one picture has to be several, or turn into the next | `picture.tsx` |
| [Woven labels, falling apart, ribbons, glass](rebuild.md#how-the-hard-ones-are-made) | one change in the film should be strange, and it means something | `Weave.tsx`, `Crumble.tsx`, `Ribbons.tsx`, `Slab.tsx` |
| [A front that makes it real](#a-front-that-makes-it-real) | the drawing becomes the working product, or one state becomes the next | `Reveal.tsx` |
| [Letters that take the room they are given](#letters-that-take-the-room-they-are-given) | one word, once in the film, acts out what it says | `stretch.ts` |
| [Letters as windows](#letters-as-windows) | one word has to carry a moving picture | `stretch.ts` |
| [The film shows its own shots](#the-film-shows-its-own-shots) | the product makes things, and you want them all at once | `Reveal.tsx` |
| [Played like strings](#played-like-strings) | a row of things answers the music | `motion.ts` |
| [Lamps, a filmed screen, cells, a plot](tech.md#parts) | the film should look like technology | `tech.tsx` |
| [Pictures made into something else](collage.md#parts), a run of them, thin marks, spoken words | the film is a collage, or one second of it is | `collage.tsx`, `passes.ts` |
| [A ground that can be combed](tastes/nap.md#the-code), and written on by combing | the product goes through thousands of one thing | `lean.ts`, `Nap.tsx` |
| [A ground made of numbers](tastes/relief.md#the-code), with words, lines and an interface on it | the product measures something, and the ground can show it | `land.ts`, `Relief.tsx` |
| [One place, one camera, and words that stand in it](native.md#one-place) | the film is one continuous world, which is the default | `place.ts`, `Planted.tsx` |
| [A stretch of footage](assets.md#footage) | something real moves in the film | `assets.tsx` |
| [An open shutter](#an-open-shutter) | anything flat moves fast | `Shutter.tsx` |

## A drawing made of grains

One way of drawing, and one of the quickest to fill a kit with. Draw a thing once on a small canvas, with flat shapes and gradients: ten lines for a megaphone, a parcel, a parrot. `makePic` turns it into thousands of
grains that know their place and their colour, so it can pour out of a point of light, stand with its shadowed side hanging loose, and leave as the next thing.

```tsx
const cast = () => ({parcel: makePic(420, 420, drawParcel), horn: makePic(420, 420, drawHorn, {seed: 2})});

<Grains cast={cast} at={({parcel, horn}, f) => {
  const k = ramp(f, E.open, E.open + 22, ease.linear);
  const gone = ramp(f, E.turn, E.turn + 16, ease.linear);
  return [
    [parcel, {x: 600, y: 800, k: k * (1 - gone), from: gone ? [1300, 560, 60] : [600, 420, 24]}],
    [horn, {x: 1300, y: 800, k: ramp(f, E.turn + 4, E.turn + 24, ease.linear), from: [600, 560, 120]}],
  ];
}} />
```

- **It is a hand, so it is for the whole film or not at all.** One grain drawing among flat icons is a sticker. Take it only when loose grains suit the product, and give it your own light, colours and subject.
- The light comes from the right here, because grains hang off the left. `hot` and `cool` are the colours a grain has on its way: take them from the thing it comes out of.
- Move `k` at an even speed (`ease.linear`); every grain eases by itself. 16 to 24 frames is enough.
- Grains cost bits. Look at the busiest second of the finished file, not only at stills.

## One set of lines

*Very close, a line is small writing: one payment. We pull back and it is one of 84, tangled. They part for a sentence, run into the rows of a table, and wind up into a seal with the name standing on the last one.*

`lines.ts` says where every thread is and how thick; `Threads.tsx` draws it on one canvas, with the small print and the motion blur. The page [Engraved](tastes/engraved.md) has the code, the traps and the look it belongs to.

- **A thread is one real thing** and its width is that thing's number. As decoration this is a screensaver.
- **It is the hand of the whole film or not in it.** The rules of the table are the same threads as the crowd.

## A moment of depth

*A word stands on the ground line, flat, with somebody waiting at a door in one of its letters. The door swings out towards us and has an edge and a back with crossbars. Later the whole street
tips back for two seconds: the letters have sides with windows in them, the queue stands about like cards on a table. Then it is flat again.*

The film is flat, and this is the one second when it is not. `space.ts` is arithmetic that ends in SVG paths, so there is no model, no WebGL and nothing a weak computer cannot draw. With `yaw` and `pitch` at 0 it gives
the flat drawing back exactly, so the whole scene can go through it and only two numbers move.

```tsx
const t = ramp(f, tilt, tilt + 26, ease.inOut) - ramp(f, back, back + 18, ease.inOut);   // 0 flat, 1 tipped back
const space = makeSpace({x: middle, y: 150, k: 0.62, ox: 960, oy: lerp(790, 700, t), yaw: 0.56 * t, pitch: 0.46 * t});

{sidesOf(space, letter, 250 * t).map((side, i) => <Wall key={i} side={side} space={space} />)}   {/* windows, planks, pages: never one plain colour */}
<path d={letter.map((line) => space.face(line.map(([x, y]) => [x, y, 0]))).join('')} fill={ink} />
<g transform={space.stand([x, 0, -430])}><Guest /></g>
```

- **Once or twice in a film,** two seconds at most, and it comes back to flat. Tilted all the time it is a 3D film.
- **Give the sides a surface** from the kit: a side in one plain colour is the plastic letter everybody has seen.
- **Farthest first.** `sidesOf` sorts the sides of one thing; draw the things themselves from the far end of the street to the near one.
- **The film works without it.** Set the thickness and both angles to 0 and watch it: the story must still be whole.

## One sun over the page

Things stand up out of a flat page and one sun lights them all. The page is seen from straight above, so an interface printed on it stays as readable as it was. Shadows have the right length, climb onto the next thing, start sharp and go
soft with distance, and turn when the sun does. A wall outside the picture can have a sentence cut out of it, so that the words on the page are light.

```tsx
<Sunlit sun={sunFrom(24, 5)} view={{x: 960, y: 540, zoom: 1, lift: 0.35}} ground="#FF9E85" shade="#5C40D6" rim="#FF6A3D"
  things={[{id: 'sync', shape: slab(700, 400, 360, 44, 6), box: [700, 400, 360, 44], tall: 60, top: '#FFFBF2', side: '#8C6CC4', face: <Face />}]}>
  <Page />
</Sunlit>
```

It is arithmetic and one canvas, with no WebGL. [Low sun](tastes/low-sun.md) is the look built on it, with every option.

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
- This is for the outline of a filled shape. A thick line that bends keeps its length with [`bend`](tastes/one-line.md#a-line-that-bends-and-does-not-shrink).
- Holes close to a point while it happens. Add one flat shade on the side away from the light just before the photograph
  comes: a flat shape that waits for its picture looks unfinished.

## A front that makes it real

`<Reveal p={0..1}>` brings its children in behind a moving edge (`straight`, `chevron`, `slant`, `roll`) from any side, with bands of flat
colour running ahead. The two pictures are lined up first, so what the edge passes over is the same thing changed: a wireframe
and the product, before and after, night and day.

```tsx
<Wireframe />
<Reveal p={ramp(f, E.real, E.real + 20)} shape="slant" from="left" slope={0.3} bands={[C.hot, C.sun]}>
  <Dashboard f={f} />
</Reveal>
```

Take the slope of the edge from something in the picture, such as the side of the letter or the angle of the mark. Use two bands at most, in colours of the shot before.

## Letters that take the room they are given

**One word, one moment in the film, and it ends at rest in its true shape. Never a sentence:** a line that stretches while it is read is not read.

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
<svg width={W} height={H} data-word={word}>
  {[...word].map((ch, i) => (
    <path key={i} fill={C.ink} d={letterPath(FONT, ch, {x: parts[i].at + 8, y: 200, w: parts[i].size - 16, h: 680}, 500 + 400 * pluck(f, E.land + 3 * i))} />
  ))}
</svg>
```

- `data-word` tells the checks that these shapes are a word. Without it they cannot see it.
- Without `uv`, copy `assets/fonts/starter/letters.json` to `films/acme/`: every letter of Anybody, ready drawn. Credit it like any font.
- Draw the letters from the film's own voice when it goes from narrow to wide (`width` in `assets/fonts/catalog.json`). `npm run check` warns when the
  two are different designs; `--why "..."` says it is meant.
- `of` is how tall the box is in font units: `FONT.cap` for capitals, so they fill it. Leave it out when there is lower case.
- A box wider than twice its height turns an l or an i into a block. Make the word narrower as it gets taller.

## Letters as windows

A word is the biggest shape you have, so let the shot play inside it: put the letters' paths in a clip-path over the moving picture,
on a flat ground.

```tsx
const word = [...'films'].map((ch, i) => letterPath(FONT, ch, {x: parts[i].at + 8, y: 60, w: parts[i].size - 16, h: 460}, 900)).join('');
<AbsoluteFill style={{clipPath: `path(evenodd, '${word}')`}}><Shot3D name="can" i={f * 2} /></AbsoluteFill>
```

Heavy letters, one short word, and a picture with strong colour that moves inside them. If the picture is grey the word is lost.

## The film shows its own shots

`<Live Shot={Outage} at={40 + f} w={592} />` is a whole shot, small, playing. When the product makes things, end on all of
them at work: a row of cards where each is drawn, then filmed, then scored. It is the strongest proof there is, because
the viewer has just seen each one full size. Show the parts moving, never a wall of still pictures. Pick frames with one clear thing in them.

## Played like strings

`pluck(f, at)` goes from 0 to 1 and dies away; `swell(f, at)` passes by. Give each letter, bar or card its own `at`, three frames
after the last one, and add it to a size or a weight. The row is played instead of appearing. In the score, give the instrument the same
frames (`on` in `score.json`), so the notes are what the picture plucks.

## An open shutter

`<Shutter when={[[36, 50]]}>` draws the fast stretches as a camera would. Put it round every flat shot in which something crosses more
than about 3% of the frame in one frame. Without it fast flat motion stutters, and beside a rendered shot it looks like a slide.

## What none of them replace

- Something to look at that people can name. These are for the changes. The things are your product and [what can act](#what-can-act).
- A reason. "The A is the mountain" works because the next thing is a mountain.
