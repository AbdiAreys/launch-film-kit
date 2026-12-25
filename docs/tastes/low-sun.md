# Low sun

**One hard sun, and the shadow knows more than the thing does.**

A meeting is thirty minutes long. Late in the day its shadow reaches from half past two to twenty to five, and that is what it really costs. Nothing on the page explains this. You see it.

This is a look for films about what a thing does to everything around it. The product's own page is the ground. What matters stands up out of it. One sun lights all of it, and the sun is the main character: it sinks, climbs and turns, and each time it
moves, the page says something new. It is bright, warm and a little unreal, like an empty square at six in the evening.

## Before you choose it

Finish this sentence: **"In this film a shadow is ___."** What it costs. What comes after. What it hides. Who else it touches. What it will be when it is finished. If the shadow is only a shadow, choose another look, because then it is a style, and a style can sell anything.

| It suits | It does not suit |
| --- | --- |
| Calendars, planning, anything about time | Products about night, sleep or secrets |
| Money, energy, risk: small now, large later | Code editors and dense tables: the shade fights the small type |
| Monitoring and security: what is behind this? | Things people choose for their softness: food on a plate, toys, care. (A baker's planning tool is work, so the starter below may be one) |
| Before and after, cause and effect, hidden work | A product with nothing that could stand on a page |

## What it loves

- **One cause.** A single sun moves every shadow, the colour of the page and the length of the echo. Nobody has to match them by hand.
- **Being right.** Shadow lengths are measurements. If a shadow ends on 4:40, the arithmetic says 4:40.
- **The shadow arriving first.** Something enters as shade on the page, and the thing itself comes after it, or never.
- **An empty, lit page** as the reward. The best frame of the film can be the one with the most sun and the fewest things.

## What it refuses

- The flat 45 degree shadow with one length for everything, which was a fashion once. It has no sun, so it says nothing.
- A soft grey blur under every card. That is an interface style, and it makes the page look unfinished rather than lit.
- Beams, haze, flares and glow. We never see the sun or its rays, only what they do.
- A colour laid over the finished picture. The page changes colour because it is late. The things on it keep theirs.
- A second light. Two directions of shadow in one frame break the whole thing.

## Picture

- **The page is never tilted.** It is seen from straight above, and height goes straight up the frame. So the interface stays exactly as designed, and yet it is a place.
- **Height means one thing** in the film, and always the same: how much of the day it takes, what it costs, how urgent it is. Say which in `brief.md`.
- **The sun stands behind things.** The sides we see are in shade, in one flat colour. Shadows fall towards the viewer and lead the eye down the frame.
- **Build the screen for this.** Wide spaces, few lines, large names. A shadow needs room to fall into, so half of the page is empty on purpose.

## Colour

Two states and the way between them. `blend` and `lateness` in `sun.ts` do it from the sun itself.

| | Noon | Evening |
| --- | --- | --- |
| Page | warm paper, `#FFF3DF` | coral, `#FF9E85` |
| Shade, multiplied | light violet, `#7F74E6` | deep violet, `#5C40D6` |
| Soft edge | orange-red, `#FF6A3D`, in a thin band | the same, and wider, because the shadows are longer |

- Shade is a colour, and it is never grey or black. It lies across the wheel from the page.
- One thing has the signal colour, `#FFE03D` here, and keeps it from the first frame to the mark.
- Take the page and the signal from the product's own brand. The rule that holds is warm light and cool shade, or the other way round for a cold brand.

## Type

- A normal sans at medium weight, 500, with open counters. Letters here are often holes that light comes through, and tight ones close up.
- **Words are part of the light.** There are three ways to say something:
  1. **Light through a wall.** A wall we never see has the sentence cut out of it, and its shade falls on the page. The wall tips up, so the letters grow and lean until they stand and can be read. The bottom line is softer than the top one, because it falls from higher up.
  2. **Shade on a lit page.** Solid letters come down out of the sky: a haze first, then a sharp word.
  3. **Printed on the page or on a thing,** like any other label. Small, and only what the product would say.
- A line made of light needs 1.2 seconds standing still. It is slower to read than ink.
- Words that leave go straight from the colour of shade to the colour of the page. Half a shade is as warm as the edge of one, so words that thin out turn red on the way: take `warmth` to 0 while they do, as `warmthAt` in `films/noonward/week.ts` does.
- Never more than two lines, and never small. Under about 90 px on a 1080p frame, the soft edge eats the letter. For words that fall through a wall, set `size` to 0.0047, the sun as it is in the sky, and give them a third of the frame: with
  a larger sun they are hard work on a phone.
- **Keep a word when the rest goes.** The next line, or the name, can grow from one that is already lying there. It costs nothing and there is no empty page between them.

## Where things stand

Measured in the thirteen films this look comes from, 679 seconds of them. Shares are of the frame's width or height.

- **The shade is a weight, and it can answer.** A shadow is the darkest and often the largest thing here. Let the sun throw it into the half that would be bare: the thing stands high and to one side, its shade falls down and across. If one half of the frame has nothing in it for a
  second, turn the sun or move the thing. In the best films a heavy side went unanswered for 4% of the time, in the weakest for 13%.
- **About half is empty, and the empty part is lit.** The best films leave 0.45 bare with a thing in the picture, the weakest 0.75. Only words that stand alone, and the one noon frame that is the reward, may have more.
- **Words have two seats:** the middle, or a left edge at 0.06 to 0.20 with the thing beginning after 0.36. First sentences never begin on the right. Capitals of a claim are 0.055 to 0.09 of the height, with 10 to 27 letters in a line, and light through a wall needs the upper end of that.
- **The place is free first.** The page under a sentence has been bare, or evenly in shade, since before the sentence came. A meeting, a line of the table or a second shadow that crosses the letters is in the wrong place, not the letters.
- **Know where the eye is when the camera draws back.** It is on the one thing in the signal colour. Put that thing within half a frame of the first word, or let something cross from one to the other.
- **The screen takes the sun, not the other way round.** Its rows are slabs of one height for each meaning, its cards take the page's colour a step lighter, its shade is the sun's, its lines are the ink at a fifth. Letters somebody should read have capitals of 0.02 or more. The rest is
  texture: leave half of it out, and print the lengths, dates and prices only while the camera is close.
- **What stays as the product has it:** the order of the rows, the names, the arithmetic, and what a state means.

## Motion

- **Move the sun, not the thing.** Most of what happens in this look is one light moving, and twenty shadows answering at once.
- **While somebody reads, the camera rests and the sun creeps** a little to the side. The frame lives without a drift or a zoom.
- **It stands still once.** At noon there is no shadow to move, so the film holds its breath. Put the promise there.
- What a hand presses goes down, and its shadow goes with it. A thing that leaves sinks into the page and takes the colour of the page.
- Cuts are not needed. Changes of hour do their work. The sample is ten seconds in one place with one camera.

## Sound

- **The echo is as long as the shadow.** Late in the day every note has a long tail. At noon the room is dry. One ride on the reverb does it: `{"what": "send.plate", "points": [["1:3", 0], ["3:4", -26]]}` in `score.json`.
- One plucked or struck instrument from frame 1. The bass waits for the moment the sun starts to climb.
- Light makes no sound. A shadow makes one when it reaches something.

## In code

`Sunlit` draws the page, the things on it and all of the shade. `sun.ts` has the arithmetic.

```tsx
import {Sunlit, type Thing} from '../../src/engine/Sunlit';
import {blend, lateness, slab, type Sun} from '../../src/engine/sun';

const World = () => {
  const f = useCurrentFrame();
  // where the shadow of something 1 px tall ends: to the right, down the page
  const sun: Sun = [keyed(f, [[0, -0.5], [38, 0.1, ease.sway]]), keyed(f, [[0, 0.2], [38, 2.6, ease.sway]])];
  const late = lateness(sun);
  const box = [700, 400, 360, 44] as const;
  const sync: Thing = {id: 'sync', shape: slab(...box, 6), box, tall: 60, top: '#FFFBF2', side: '#8C6CC4', face: <Label />};
  return (
    <Sunlit sun={sun} view={{x: 960, y: 540, zoom: 1, lift: 0.35}} things={[sync]}
      ground={blend('#FFF3DF', '#FF9E85', late)} shade={blend('#7F74E6', '#5C40D6', late)} rim="#FF6A3D"
      walls={[{at: [0, 0], w: 1500, h: 330, reach: 2.6, up: ramp(f, 40, 70, ease.travel),
        cuts: [{text: 'A meeting is longer', font: `500 134px ${F.voice}`, x: 120, y: 170}]}]}>
      <Page />
    </Sunlit>
  );
};
```

| Prop | What it does |
| --- | --- |
| `things` | What stands on the page. `tall` is in page pixels, and `face` is what is printed on top. To let one go, bring `tall` to 0 first and then `flat` to 1: a thing that is nearly flat and nearly gone leaves its outline on the page |
| `walls` | The light through a sentence. `reach` is the sun at which the shade is as large as you drew it: a lower sun makes the letters longer. One wall over one place |
| `plates` | Letters or shapes that hang over the page. Bring `high` down from thousands to about 20, and the haze becomes a word. `thin` fades the haze in and out |
| `view` | The camera: the point in the middle, the zoom, and `lift`, how much of a thing's side we see |
| `rays` | How many points of the sun are averaged: 51 for the film, 17 while you work |
| `size` | How large the sun is. A larger sun is a softer evening |

- To make a shadow end somewhere exact, solve for the height: `tall = (end - foot) / sun[1]`.
- Shapes are closed lines, so a mark, a letter or a chart can stand on the page as well as a box. `sweep` turns any outline into its shadow or its side.
- It is one canvas and plain arithmetic, with no WebGL. Each frame costs `rays` passes for the page, and as many again for every top, inside that top's own box. A page with fifteen things on it is fine.

- A pointer or a finger over the page has a shadow too. Keep it low, or its shadow falls so far away that it looks like a second one.
- A whole film to read: [Noonward](../../films/noonward), twelve seconds in one place.

## Where it comes from

Thirteen launch films, read frame by frame. The moves are theirs, and the combination is new.

| What was in the film | What it became here |
| --- | --- |
| A film for an app that tracks time: patches of sun cross a room, and you know the hour without a clock | The sun tells the time, and the page is the clock |
| A film for a desktop agent: the room goes half dark while a question waits, and light again on the tap | Light is a state. It changes because somebody did something |
| A film for a character people chat with: the light moves over a shape that stands still | Move the sun, not the thing |
| A film for a conference: only the edges that face the light are drawn | One flat colour for every side in shade |
| Films whose ground is the product's own page | The page is the ground, and it is never covered by a backdrop |

And one gap. In 679 seconds of those films, light alone was the ground for 5. Grounds that stood still could have belonged to nearly any rival: we scored them 8.4 out of 10 for that. Those that answered the action scored 3.8. A ground that
answers everything, all the time, is what this look is made of.

## Where it disagrees with the kit

[The level](../level.md#depth) says to leave soft shadows off, because they make a flat film read as 3D. That is right about shading, and this look has none: every colour on the page is flat. What it has is one shadow, with a direction, a length and a cause. A shadow that tells
the viewer something is not decoration, so the level now has that exception.

## The scene to start from

[`templates/boards/low-sun.tsx`](../../templates/boards/low-sun.tsx), copied with `npm run explore -- <film> --start A=low-sun`. **Keep** the one thing that stands in the way, the shadow that says what it costs, and the same place with the shade gone. **Change** the shelf and the cards for your product's own place
and shape, both sentences, what height means, where the sun stands and why it is that hour, and the two colours. If yours still has a row of cards with one of them standing, it is this bakery again.
