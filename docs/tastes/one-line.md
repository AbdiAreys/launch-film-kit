# One line

**The taste:** one thick line is the whole film. It carries the words, bends into the product's own screen, and is wide enough to go into, where its colour is the next place.

This is a poster that moves: three or four flat colours that fight a little, very few shapes, very large. It is warm, dry and sure of itself. It is the opposite of a dark screen with a soft light on it.

## What it loves

- **A line with a job.** In the thirteen launch films this comes from, seen frame by frame, the good lines lived: a guide opened, held a sentence, then became the edge of a sheet. The weak ones were thin frames round boxes. So here there is one line and it always works.
- **One thickness.** In a film for a sales tool, the stem of a letter became a sound wave at exactly the letter's thickness, and everybody believed it. In a film for a drawing tool, a sign bent into another sign and kept its weight. The change is believed because the thickness does not change. Only the camera may make the line thinner, by standing back.
- **Few shapes, very large.** The most confident film of the set, for a drink, was a flat ribbon, a bottle and nothing that explained them.
- **A ground with a cause.** We counted 357 grounds. What makes one generic is not that it is plain or dark. It is generic when nothing in the product explains it and nothing in front changes it. A ground that answers the action was the hardest to copy. One that only drifts was as generic as one that stands still.
- **An end that is still the film.** The middle end card of the set was a sign on a plain ground with nothing left of what came before. Here the line writes the name, and keeps running.

## What it refuses

- Thin lines, crosshairs, corner marks and tiny numbers that decorate. If a line can go without anybody asking why, it goes.
- Glow, gradients, glass, grain, shadows. Depth is one line passing over itself, with a gap.
- Cards, windows and pills. The product's page fills the frame, and a strip of a second tone is the most it gets for furniture.
- A second line. Two are a diagram.
- Round ends. A thick line with round ends is a pill, and with flat ends it is a road, a tape or a train.
- A cut. The film is one place, and the next place is inside it.

## What each part does

| | |
| --- | --- |
| **Picture** | One line, 8 to 12% of the frame's height when it is near and 4 to 6% when the whole screen is there. It becomes three things at the most, and one of them is **the product's real chart, route, row, wave or thread**, on the product's own page with true content |
| **Type** | One plain sans at medium weight, small, inside the line. The words are passengers: they come in with it, bend with it and leave along it. The one large word is the name, and that is the line itself |
| **Colour** | Three or four flat colours that are clean and far apart, and a pale one for small text on the dark. **They change places:** the ground of the first half is the line of the second, and the line's end is the next ground. No colour is only decoration |
| **Motion** | Everything travels along the line or bends with it. It bends in 12 to 22 frames, then rests long enough to read. No bounce |
| **Sound** | The line is the instrument. Things in it tick as they pass, its height is a pitch when it bends, a loop is a slide up to a note. Kick and bass under that, so that it still hits |

## Where things stand

Measured on the thirteen films, best against weakest. The general rules are in [balance](../balance.md).

- **The line keeps its row and the words travel along it.** In the best films the next line of text starts at the same height 85% of the time, in the weakest 62%. When the row does change, the line has bent there.
- **Cut it or clear it.** The line runs out of the frame on both sides, or its end is far inside. Things that almost touch the edge are five times as common in weak films.
- **Short words, large.** About nine letters a line and capitals of 60 px or more, so the line has to be thick enough for them, or the camera near enough.
- **In the product, one row is lit.** What is read has capitals of 32 px or more. The other rows are there and pale, and the light goes from row to row with whatever travels on the line.
- **Symmetry is allowed.** These are flat pictures with few things in them, and the best were symmetric as often as the weak. What answers the line is a change of colour, not a second object.

## Where it disagrees

- **With [tech](../tech.md):** strong colour in 3% of the picture is the middle of twelve films, not a law. This one fills the frame with it. It does not look like a snack, because there are few things in it, all with an edge, and because the screen is true and can be read.
- **With [parts](../parts.md#what-can-act),** which says a line fails when it is all there is. It fails when it is only a line. Here it has to be the product's own line at least once, with the product's own facts on it.
- **With [the smallest sizes for type](../craft-motion.md#type):** the sentence is about 5.5% of the height, where a main line should have 8%. It is alone on the frame, on the strongest colour, in the middle. The words on the screen keep to the sizes there.
- **With an owner who wants dark and techy, flashing pictures and collage:** this has none of it. It keeps what matters most to them: things turning into other things, one smooth movement, words that belong to the picture, a designed screen.

## Which products

**Good for** a thing that goes from here to there, or goes on: travel, delivery, payments, sleep, health over time, music, voice, a calendar, a pipeline, a project with a deadline, anything whose best screen has one line in it that people look at first.

**Wrong for** a product that is about many things at once (a library, a shop, a feed), one whose value is in photographs, or one with no line anywhere. If you have to invent the line, take another taste.

**The test, before anything is drawn:** finish the sentence "in this product the line is ___". For a night train it is the night. If the answer is "a line that connects everything", stop.

## The code

[`src/engine/stroke.ts`](../../src/engine/stroke.ts) is the arithmetic and [`src/engine/Ribbon.tsx`](../../src/engine/Ribbon.tsx) draws it, in SVG, with no colours, no timing and nothing a weak computer cannot do.

### A line that bends and does not shrink

`morph` moves each point straight to its new place. That is right for the outline of a filled shape, but a line on its way through a turn gets short and crumpled. `bend` turns every piece of the line and keeps its length, so each frame between is a line somebody could have drawn.

```tsx
const FLAT = bendable([[-2000, 700], [4000, 700]]);          // once, outside the component
const ROUTE = bendable(rounded(stations, 150));               // straight runs with round corners. `curved` makes hills, `centreline` reads an SVG path

const pts = bend(FLAT, ROUTE, (u) => ramp(f, E.bend + 6 * u, E.bend + 22 + 6 * u, ease.inOut));   // the start of the line goes first
<Ribbon pts={pts} weight={120} ink={C.line} riders={[{text: 'Fall asleep in Paris.', at: 3000, size: 84, ink: C.night, font: SAY}]} />
```

- **Both lines run far past the frame,** or an end swings into view. `hold` is the point that travels straight: put it where the camera looks.
- **No turn tighter than the line is thick.** Where a bend is sharper than half the thickness, the inner edge folds and the letters collide.
- `at` is a length along the line. Add to it and the words travel. Words that have run off an end are gone, so nothing needs a fade.
- `runs` colours a stretch of the line, or puts something thinner inside it: a train, the part that is done, the part where it is morning.
- `u` runs over the whole line, the ends outside the frame too. With ends at -2000 and 4000 the frame is only about 0.33 to 0.65 of it, so time the bend by that part, or it is over before anyone sees it.
- Read a sentence while the line is straight or nearly. Let it bend after that.

### Loops, and a word written with one line

A loop cannot come from `bend`, because everything after it would have to spin round. `strung` puts the letters on a road, and the line runs through them.

```tsx
const {pts, at} = strung(letters.map((d) => ({pts: centreline(d), size: 2.5})), {from: -3000, x: 0, to: 5200, y: 540});
// how far the end of the line has run: back to where the first letter begins, then through all of them
const head = f < E.write ? lerp(5100, 2960, ramp(f, E.leave, E.write, ease.inOut)) : lerp(2960, stop + 1100, ramp(f, E.write, E.written, ease.inOut));
<Ribbon pts={pts} weight={120} ink={C.night} ground={C.dawn} to={head} over={at.map(([a, b]) => [lerp(a, b, 0.66), lerp(a, b, 0.97)]).filter(([a]) => head > a)}
  riders={[{text: 'The night, in one line.', at: head - 1100, ...}]} />
```

- **Run through the loops, do not grow them.** `strung` can also make a loop from nothing (`size` from 0), but until it is wider than the line it is a lump. In the first cut of [Eel](../../films/eel/README.md) that was eight ugly frames of a name.
- **The line has one end.** The line that brought the last sentence backs out until its end stands where the name begins, and the same end writes. In the first render of Eel the old line left while a new one came in behind it, and for ten frames the name was in two pieces.
- Each letter starts and ends on the line, going right. Letters made of loops (e, l, o, b, f, h) are easy. One with a sharp turn (i, u, t) needs a rounder drawing.
- `over` is where the line passes over itself, with a gap of the ground's colour. This is what makes it a word and not a knot. The gap goes right across the line below: one that stops halfway leaves a notch.
- The last sentence rides just behind the end of the line, through every letter, and stops where it is read.

### Going into the line

There is no cut and no crossfade. The next place is there from the start, tiny, inside the line, and the camera goes to it.

```tsx
const INSIDE = insideAt(ROUTE.pts, lengthAtX(ROUTE.pts, 3080), 120);
const eye = eyeBetween(FAR, INSIDE, ramp(f, E.dive, E.dive + 24, ease.sway));
<Seen eye={eye}>
  <Night />
  <g transform={waitingIn(INSIDE)}><Morning /></g>
</Seen>
```

- When the camera arrives, `Morning` is exactly the frame. From then on draw only `Morning`, on a ground in the line's colour.
- Go in where the line is straight. `straightFor(weight)` says for how long.
- **Something in the next place is already moving on the way in.** A flat colour that fills the frame is a cut. Best is something that was there before: in Eel the carriages run ahead of the camera, close up and are the next line.
- Put the whole picture in a [`Shutter`](../parts.md#an-open-shutter) for the bends and the dive, and keep `useCurrentFrame` inside it.

## An example of the chain

For a night train that does not exist: the line runs in like a train, with the sentence on board. It lies down and is somebody asleep under a blanket, and breathes. The camera stands back, and the sleeper's
side is the slope of the night's timetable, on the product's own screen, with the times and the stations. The last piece of the line is pink, because the passenger asked to be woken there. The camera goes into
the pink, and it is morning. The night's green is the line now, and it writes the name.

Learn how it is joined. Do not make another sleeper.

**A scene to start from:** [`templates/boards/one-line.tsx`](../../templates/boards/one-line.tsx). Keep the one line, its thickness, the control cut from the same line and the words that ride on it; change the sentence "in this product the line is ___", the case, the colours, the letters and what the edge between the two grounds means.
