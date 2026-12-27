# Plates: old pictures, taken apart

A way to give a film a look of its own, for a product with nothing to photograph. A plate is a picture somebody engraved, printed or painted long ago. Its line, its ink and its paper are real, so nothing has to be imitated. Taken apart and
moved by the product, it does not look like stock and it does not look generated.

It is one choice beside [photographs, scans and the product's own screen](worlds.md#choose-the-cheapest-way-that-looks-real), not a house style. The owner of our films saw one short film in two versions. In the version with a room and a desk made by an image model
they lost interest after the third second. With real plates to the end they liked the design.

## Find them

```sh
npm run photos -- art tides "tide table diagram"      # Wikimedia Commons and the Cleveland Museum of Art. Public domain and CC0 only, no key
npm run photos -- sheet tides                          # look at them
npm run photos -- get tides 4 dial                     # then bw --keep-colour and credits, as with any photo
```

Commons is often too busy for a moment. Run it again. Other open collections (the Metropolitan Museum, the Rijksmuseum, the Biodiversity Heritage Library, the Library of Congress) are worth a visit by hand: check the licence on the picture's own page.

**Ask for the instrument that once did what your product does.** Not "old technology" and not a mood.

| The product is about | Ask for |
| --- | --- |
| Order, builds, dependencies | Gear trains, weaving drafts, exploded engines, railway diagrams |
| Routes, requests, logistics | Canal and river maps, currents, harbour charts, sewing patterns |
| Search, sorting, data | Shell, moth and seed plates, colour charts, printers' type sheets |
| Watching, alarms | Seismograph rolls, barometer plates, semaphore and lighthouse drawings |
| Robots, hardware | Patent drawings, joints and clockwork, ship sections, anatomy of a hand |
| Access, secrets | Lock and key plates, seals, cipher wheels |

- **Five to nine plates of one kind,** from a few hands or one book. A botanical print between two star maps is a mistake.
- **Drawn faces** (a sun with a face, a wind blowing) are allowed when the work is older than photography. Portraits of people are not: nobody speaks for the product who did not agree to.
- **Crop inside the paper's edge.** White margins, stamps, captions and library marks stay out of frame, also while the plate turns.
- **Turn it whole and size it whole.** Never bend, stretch or warp it.

## Put them round one thing

1. **One shape keeps its place.** The disc, the bar, the slot: same middle, same size, through every plate. Each plate is laid so that its own circle or edge falls on it. That is what turns pictures from four centuries into one film.
2. **The product is the only new thing on screen.** Its control is [drawn in code](ui.md), small and exact, across the middle of all this, from the first press to the name. The plates are layers behind it and answer to it.
3. **Pitch black between them,** `#000000`, and nothing drawn to fill it.
4. **One ink is the product's.** Print the shape that matters in it (`ink`). A second ink arrives only when there is a second thing to tell apart.

## Take them apart

[`Plate`](../src/engine/Plate.tsx) cuts a picture into discs and rings on one centre and gives each its own turn, size and height.

```tsx
const back = ramp(f, E.rewind, E.stop, (t) => t ** 1.9 * (1.9 - 0.9 * t)); // starts gently, flies, stops dead on the beat
<Plate photo={photo('dial')} cx={0.489} cy={0.592} x={960} y={540} w={1300}
  rings={[{to: 0.47, turn: 125 * (1 - back)}, {to: 0.35, turn: 215 * (1 - back), lift: 5}, {to: 0.19, turn: 330 * (1 - back), lift: 5}]} />
```

- **Measure the centre,** in the picture's own pixels, and look at the ring after half a turn. One percent off and it wobbles.
- **The inner one leads and the outer ones follow,** a frame or two later each. The way they turn says something: undoing goes back, so it turns back.
- Things that are not round come apart too: bands of a chart slide, a drawing's parts leave along their own dotted lines. Cut them out like any photograph.

## Its rhythm

- **A burst:** four or five plates, four frames each. They swap in place, on the beat, while one slow turn runs through all of them. The eye reads one movement, not five cuts.
- **Then one plate stays** for two seconds or more and does something: it opens, winds, counts, stops.
- **In every hold one part goes on turning,** slowly. The thing in the middle is still.
- **At the end they all come back at once,** small, round the name. The film has earned that wall because the viewer has met each one.

The [ways to join](chains.md#ways-one-thing-becomes-another) and [the fault shown on the thing itself](explain.md#show-what-goes-wrong-on-the-thing-itself) hold here as anywhere.

## What gives it away

- Sepia, torn edges, film scratches, a wax seal: decoration that says "old". The plate is there because of what it does.
- Plates sliding past behind a caption. If the product did not move it, take it out.
- Moons, star maps and paper dials. That was the first film made this way. Yours has an instrument of its own.
