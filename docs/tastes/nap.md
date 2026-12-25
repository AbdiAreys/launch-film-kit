# Nap: the ground is the product, and everything that passes leaves its mark on it

The nap of a cloth is the way its hairs lie. Draw a finger over velvet and you can read where it went, though nothing was added and no colour changed. This taste builds a film on that. The ground is made of
thousands of the product's own marks, one for each payment, row, message or request. Whatever happens in front turns them, and words are written by turning them too.

It is one viewer's taste after fourteen launch films, read frame by frame. It is not a fourth [look](../level.md): name `colour` or `tech` in `brief.md`, whichever is nearer, and use this for how the picture is made.

## What it loves

- **A ground with a job.** Marks that lie every way are work not done. Marks that lie one way are done. The one that stands up is the reason for the film.
- **One thing that will not lie down.** One mark out of sixty thousand, in the only warm colour. It grows, opens, says what is wrong, is put right, and lies down with the rest.
- **Light that finds things.** Nothing glows. A mark is dark along the light and bright across it, so one turn of a few degrees shows a word.
- **Colour deep enough to be dark.** Bottle green, madder, ink blue, tobacco. Dark films do not have to be black.
- **One place.** The camera goes close and comes back. There is no cut to hide.
- **A number that can be counted.** If the film says 63,360 payments, there are 63,360 marks.

## What it refuses

- A ground that waits behind the action. If nothing in front can change it, draw another one.
- Near-black with a glow, beams, haze, blurred glass. A light needs something to fall on.
- Words laid over a picture. A word is in the cloth, on the slip, or not in the film.
- A bounce. Cloth has weight and no spring.
- A dashboard. The month is the cloth and one payment is a slip. There is nothing between them to click through.
- Texture for its own sake. When a mark stands for nothing, this is wallpaper.

## How it does each thing

| | |
| --- | --- |
| **Picture** | Flat. One cloth, one mark that becomes one sheet. The sheet shows a single thing the product knows and draws the reason, not a message about it: two rows of figures, a thread from each to its twin, and the threads cross where two are swapped |
| **Type** | One plain sans at 500. In the cloth, 300 px and larger, three to eleven letters a line: the size is needed because a letter is only some marks wide, and it stays quiet because it has the ground's own colour. On the sheet, print, 44 to 54 px, with figures at 150. Small lines in the cloth go up to 600 and not under 120 px |
| **Colour** | One deep hue in three steps, for the marks. One opposite colour, for the thing that is out, and it is gone when that is put right. A bone white for the pointer. No filter: the marks *are* the colour |
| **Motion** | One hand. It combs across in 28 to 44 frames with a ragged edge, and the pointer drags a wake. A mark turns the long way, through its brightest, so every change is a bright line that travels. Then rest: only the light moves, five degrees and back |
| **Sound** | Cloth is heard when it is touched: a brush, a sheet, one key. Plucked strings, felt piano, a shaker that is the comb. The band leaves while the sheet is read and returns with the last ring. Something is already brushing on frame 1 |

## Where things stand

Measured in fourteen films, best against worst. The good ones keep the *subject* in the middle from cut to cut and stand the *words* beside it.

- **The words are the neighbour of the thing they speak of.** One capital away, a line above or below it or beside it, never through it. In the best films words spend half their time in the middle ninth of the frame, in the worst five sixths.
- **The next thing begins where the eye is.** The comb ends where the mark stands, the mark opens where it stood, the ring starts at its foot and runs back over the words. Under a sixth of the frame's width is a glance. Over .30, let the comb or the ring lead.
- **Heavy and soft against small and sharp.** The words are large and have the ground's colour, the mark is a hundredth of their area and has the only other one. They stand at opposite corners of one empty stretch, and the mark's shadow crosses it.
- **On the sheet, letters are for reading:** capitals of .035 of the frame's height for what matters, never under .025. The sheet is about .70 of the frame wide, so the cloth is still a place.
- **Light goes where the eye should go first, and never behind a word:** there the letters would be as bright as their ground.
- **An empty stretch is used within a second.** If nothing comes into it, the frame is the wrong one.

## Which products

**Good for** anything that goes through many small things and finds the few that matter: accounts, logs, inboxes, claims, tests, stock, moderation, search. Also for a product whose promise is calm.

**Wrong for** a product that is one object, one picture or one conversation. Wrong for something people buy on impulse, and for a promise of *more*: this film is about things settling. A brand that lives on black and
neon will look borrowed in it.

## The code

`src/engine/lean.ts` is the arithmetic and `src/engine/Nap.tsx` draws it. Neither has a colour or a subject. A whole film with it: [Teasel](../../films/teasel/brief.md).

```tsx
const cloth = clothOf(384, 165, 1920, 1080);                       // 63,360 marks: the number the film says
const words = useBrushed([{text: '63,360', style: say(330), x: 190, y: 520}]);

<Nap
  cloth={cloth} inks={[C.dark, C.cloth, C.bright]} ground={C.under}
  rest={(x, y, own) => 25 + 130 * own}                               // before: every way at once
  turns={[
    {by: comb(ramp(f, 0, 44, ease.sway), [0, 480], [1920, 600], {teeth: 46, bow: 0.12}), to: (x, y) => (words(x, y, 0) ? 66 : 4)},
    wake(pointerSoFar, 26),                                         // the pointer runs through it
    {by: ring(2100 * ramp(f, 220, 260, ease.sway), [1610, 540]), to: 364},   // and all of it lies down
  ]}
  light={5 * Math.sin(f / 26)} look={lookTo(HOME, CLOSE, t)}
/>
```

| | |
| --- | --- |
| `clothOf` | The marks. Choose `cols` and `rows` so that their product is true |
| `comb` `ring` `wake` | Who turns them: an edge, a press, a thing that moves. A turn has a `by` (how far) and a `to` (the angle). Later turns win |
| `useBrushed` | Words as places on the cloth. Inside a letter give a mark about 60 degrees more than outside |
| `blade` `slab` | The one mark, and the sheet it becomes, with the same points: put them through `morph` |
| `nest` `outside` | A sheet that lies *in* the pile: flat under it, standing up against its edge. Draw the marks nearest the edge again on top, with a second `Nap` whose `ground` is `transparent` |
| `lookTo` `onFrame` `onCloth` | The camera, and the way between the frame and the cloth. Close up a mark is drawn as a blade |

- **Angles go the way you write them.** From 4 to 184 a mark goes right over and flashes. From 4 to 10 nobody sees it. `wake` takes the short way.
- **A word needs marks.** A stem under about four marks wide falls apart: bigger letters, or more marks.
- **The light can cross the cloth.** Give `light` a field. From along the marks to across them, about 70 degrees, dark becomes bright and the words change places with the ground, though no mark has moved. Once in a film.
- **Change the mark.** `long` and `thick` make it hair, straw, a tally or a hyphen. Take the one your product's rows look like from far away.
- Sixty thousand marks are a canvas and one path for each brightness, with no WebGL. Put `Shutter` only round the camera's fast stretches: the marks do not need it, and it draws the cloth once for every sample.

## Where it comes from

| Point | Seen in |
| --- | --- |
| A ground only this product could have **answers** | 14 films, 328 grounds, 896 seconds, scored by eye. Grounds few rivals could use answer the action 43% of the time and stand still 6%. Grounds anybody could use answer 4% and stand still 90% |
| The ground is made of the product's unit | A film for a network company: a sun of small upright marks, read as requests |
| Something passes and the floor keeps it | A film for a small computer: a car leaves dry-brush tracks. A film for a design tool: a pointer pulls a sheet out until it is the ground |
| Light with a dark hollow for the words | A studio's own reel, where light is made of typed letters |
| Not done, being done, done, as strength | A film for a site builder: a flat tint over each page says how far the work is |
| Colour held back, then once | A film for a car: an orange dial after two minutes of black |
| Dark that keeps its hue as it falls | The same site builder: blue to deep blue to black, never through grey |
| The sheet that says why | Ours. The threads that cross are a bookkeeper's way of finding two swapped figures: the difference divides by nine |

The moves are those of the films. The cloth that reads as light and carries the words is our combination, and none of the fourteen does it.

## Where it argues with the kit

- **"Never simulate a material in code"** ([worlds](../worlds.md)). Still right for a picture of cloth. This is not one: there is no weave, no fold and no shadow, only marks that turn. The test is whether a mark can be named. A
  payment can. A fibre cannot.
- **Big words.** The kit has learned to keep them small, and it is right when they are the brightest thing on an empty ground. Here the largest word is made of the ground and weighs as much as it does.
- **Plain ground.** The kit called it right. In what we measured it is where films become each other's, so [that page](../craft-look.md#ground-and-colour) now has a test for a ground.

**The scene to start from** is [templates/boards/nap.tsx](../../templates/boards/nap.tsx). Keep the count that is true, the one mark that stands up and what its fall does to the words; change the hue, the product, the drawing on the sheet, where the mark stands and what turns the marks, until nobody would think of parcels.
