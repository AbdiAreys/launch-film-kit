# Plates: a whole film of old pictures

> For [films made of pictures](README.md). A film about a product follows [make-launch-film](../../.agents/skills/make-launch-film/SKILL.md), which asks for calm words and rests, and wins where the two disagree.

**This is the exception.** A film about a product stands on the product ([kinetic](kinetic.md)), and an old picture in it is [half a second long](flashes.md). The owner of the example below, about using this look for a product: "impractical if the entire film is around it". It worked for Moons because Moons is about this kit. Choose it only when old pictures are what the product is about (an archive, a museum, a tool for scans, prints or maps), or when the owner asks for it, and write which of the two it is after `**Look:** plates`.

Old pictures of one kind, round one shape that keeps its place, taken apart by the product's own control, and moved the way [Press](../../films/press/README.md) moves. `**Look:** plates` in `brief.md` chooses it.

**Open two pictures before you design anything:** [Moons](../media/moons.jpg), the example for the design ([frame by frame](../../films/moons/README.md)), and [Press](../media/press.jpg), the example for the movement. The owner of our films
liked the direction of the first "much more" than nearly every other film we made for them, and the second is what they want the kit to make again and again.

A plate is a picture of something, that somebody engraved, printed or painted long ago. Its line and its ink are real, so nothing has to be imitated, and it looks
neither like stock nor generated. [Where taste comes from](taste.md) has the five steps that lead to a film in this look; this page says what it is.

## What stays, and what has to be yours

| Every film in this look has | Yours alone has |
| --- | --- |
| Pictures made by hand, of one kind, filling the frame | Which kind: [the instrument that once did its job](#find-the-plates) |
| One shape that stays, from the first frame to the name | Which shape, and where. It comes from the product's control, its mark or its plates: an arm, a slot, a thread, a hinge, a keyhole. Ours was a disc in the middle, so yours is not |
| One new thing on screen: the product's control, with nearly all the words on it. One part and no window round it, half to two thirds of the frame wide, or the whole width if it is an edge or a thread | What the control is, and what happens when somebody uses it |
| Black that is `#000000`, and two inks that mean something | Which two. The brand's come first |
| One verb, done by a thing that was made to do it | The verb: wind, sort, thread, weigh, unlock, pour, signal |
| [The movement of Press](#move-it-like-press) | One move that nobody has seen |

Lay a frame of yours beside Moons. Moons, paper dials, a red disc in the middle, a heart: then you have copied the film and not the look.

## Find the plates

```sh
npm run photos -- art tides "tide table diagram"      # Commons, the Met, Chicago, Cleveland and Wellcome. Public domain and CC0 only, no key. The strong ones stand first
npm run photos -- kinds "tide tables"                  # or a whole drawer of one kind: people have sorted Commons by hand
npm run photos -- kind tides "Tide tables"
npm run photos -- sheet tides                          # look at them
npm run photos -- get tides 4 dial                     # then bw --keep-colour and credits, as with any photo
```

Commons is often too busy for a moment, and then it finds nothing at all. Wait a minute and run it again. **When words bring a mixed heap, take a drawer:** five plates of one kind lie together in a category, and `kinds` names the drawers next to it. Look at how large the *thing* is inside the scan, not at the size of the scan. Other open collections (the Rijksmuseum, the Biodiversity Heritage Library, the Library of Congress) are worth a visit by hand: check the licence on the picture's own page.

**Ask for the instrument that once did what your product does.** Not "old technology" and not a mood. These are starts, not answers:

| The product is about | Ask for | A shape that could stay | What it could do |
| --- | --- | --- | --- |
| Order, builds, dependencies | Gear trains, exploded engines, railway diagrams, drawings of bridges and cranes | A coupling, a rail, a hook | Couples, switches, lifts, comes apart |
| Routes, requests, logistics | Canal and river maps, currents, harbour charts, sewing patterns | A channel, a gate | Fills, forks, lets through |
| Search, sorting, data | Shell, moth and seed plates, colour charts, printers' type sheets | A pin, a drawer, one empty place in the grid | Sorts itself, lifts one out |
| Watching, alarms | Seismograph rolls, barometer plates, semaphore and lighthouse drawings | A needle, an arm, a beam | Swings, signals, sweeps |
| Agents that do a job for you | Hands at work in old manuals, automata, puppets and stage machinery, dance steps drawn on a floor | A thread, a hand, a step | Follows, repeats, asks |
| Access, secrets | Lock and key plates, seals, cipher wheels | A keyhole, a bolt | Turns, slides, opens |

- **Five to nine plates of one kind,** from a few hands or one book. A botanical print between two star maps is a mistake.
- **Take the strong ones.** Colour, a bold shape, and a subject you can name from across the room. A page of fine grey lines is not a picture.
- **A plate shows something.** Cloth, a carpet, lace, marbled paper or a sheet of ornament is a pattern, and it turns the whole film into [a texture](level.md#art-or-flat-never-a-texture). So does a control or a screen that is cut out of the plate's own material: the control is drawn flat and clean, and that is why it stands out.
- **Drawn faces** (a sun with a face, a wind blowing) are allowed when the work is older than photography. Portraits of people are not: nobody speaks for the product who did not agree to.
- **Crop inside the paper's edge.** White margins, stamps, captions and library marks stay out of frame, also while the plate turns. Look at the corners of every plate at full size.
- **Turn it whole and size it whole.** Never bend, stretch or warp it. And no room, desk or hand from an image model between them: that is where the owner of our films stopped watching.

## Put them round one thing

1. **One shape keeps its place.** Same spot, same size, through every plate. `npm run photos -- look` and `place` measure where it is in each scan and lay the scan so that it falls there ([how](taste.md#2-one-shape-one-place-one-size)). That is what turns pictures from four centuries into one film, and it is most of
   the look.
2. **The product is the only new thing on screen.** Its control is [drawn in code](../ui.md) and stays from the first press to the name. It is born out of the picture, never laid on it. The plates are layers behind it and answer to it.
3. **The words are on the control,** in one medium-weight sans, in the words a person would use, typed the way your owner types. No code, and no boast about the work: the owner had one line of code and "It drew 336 frames" taken out of our example. Say what came back. One word or number of yours may live in the plate itself. In Moons it is the clock on the disc, so find another.
4. **Pitch black between them,** and nothing drawn to fill it.
5. **One ink is the product's.** Print the shape that matters in it (`ink`). A second ink arrives only when there is a second thing to tell apart.

## Take them apart

[`Plate`](../../src/engine/Plate.tsx) cuts a picture into parts and moves each by itself. `rings` for what turns round one centre, `pieces` for anything with another outline: an arm, a gate, a key, a strip of a chart.

```tsx
const back = ramp(f, E.rewind, E.stop, (t) => t ** 1.9 * (1.9 - 0.9 * t)); // starts gently, flies, stops dead on the beat
<Plate photo={photo('dial')} cx={0.489} cy={0.592} x={960} y={540} w={1300}
  rings={[{to: 0.47, turn: 125 * (1 - back)}, {to: 0.35, turn: 215 * (1 - back), lift: 5}, {to: 0.19, turn: 330 * (1 - back), lift: 5}]} />
// a part that is not round: cut along its own line, hung on its own joint. Where it was is a hole, so lay something under the plate
<Plate photo={photo('plate')} x={960} y={540} w={1500} pieces={[{cut: [[0.41, 0.20], [0.72, 0.22], [0.72, 0.27], [0.41, 0.26]], at: [0.42, 0.23], turn: -40 * up, lift: 6}]} />
```

- **Measure the centre,** in the picture's own pixels, and look at the ring after half a turn. One percent off and it wobbles.
- **Whole things stay whole.** A plate comes apart along the parts it was made of: rings, arms, gates. A thing people know at a glance (a heart, a face, a figure, a mark) is never sliced in two so that its halves can meet. The owner said of a heart that did: it "does not look good and takes away from the film". Let another whole shape become it: `morph` in [`shapes.ts`](../../src/engine/shapes.ts) draws a round sheet into a heart in half a second, and it is one sheet of paper on every frame between.
- **The inner one leads and the outer ones follow,** a frame or two later each. The way they turn says something: undoing goes back, so it turns back.
- **Parts that are not round** lift at their joint, slide along their own edge or leave along the drawing's dotted line, a finger's width above the sheet (`lift`). Follow the outline closely, and lay a second copy of the plate, a plain piece of the same paper or black under the hole.

## Move it like Press

The plates are still pictures. Everything that makes them a film is here, and Press does all of it.

1. **Somebody uses the product, and the picture obeys at once.** A press, a drag, a word that is typed. Every large change on screen starts under a fingertip. If the product acts by itself, it starts at the thing that sets it off: the arrival, the alarm, the hour.
2. **Each thing is made of the last one.** The picture is cropped and is a card, the card's moon is the button, the number on the wheel is a word in the sentence. [No cut](chains.md#ways-one-thing-becomes-another), and nothing arrives from outside when it could come out of what is there.
3. **The frame is still and the parts act.** The camera does not move at all.
4. **Get ready, fly, [stop dead on the beat](../craft-sound.md#the-hit-is-on-the-beat).** A gentle start, most of the way in a few blurred frames, a hard stop with its sound. Not an even slide, and no bounce.
5. **Each change is another move.** The product's verb stays the same all through; the way the picture changes does not. Moons crops, deals, floods, winds, flies past, dances, rolls, changes its outline, splits, comes together and lights up: twelve in half a minute, each of them once. Write yours down before you draw a shot. When one comes back, change it.
6. **A hush before the largest change,** once in the film. Half a second to a second in which only the paper creeps.
7. **Outside it, five things move at once** ([overload the eye](level.md#overload-the-eye)): rings against each other, a wall of plates that is dealt, an arm that works, the control and what runs out of it. Only the shape that stays is still, and it is what makes the rest readable.
8. **The end is the largest thing in the film, and it is made of what the viewer has met.** [Go out on the climax](level.md#go-out-on-the-climax). Moons puts its wheels together round the moon that was chosen, lets the day go dark, and lights them all from behind. Yours does something else with its own plates: the whole sheet put back together at last and set going, the wall opened out to its full width, the last part falling into its place and everything it belongs to starting to run.

### A burst

Four to eight plates, four to nine frames each, changed in place on the beat. Beside [a flash](flashes.md) it is the one time a film may swap its picture from one frame to the next, and it holds only when all four are true: the plates are of one kind, the shape does not move by a pixel, something goes on moving through all of
them (one slow turn, a cursor), and the last one stays and does something for two seconds or more. Twice in a film at most. It has [no effect laid on it](../craft-sound.md#what-gets-a-sound): the music carries it, or [its changes are the drums](../craft-sound.md#the-picture-plays-the-drums). [Declare](../08-review-loop.md#a-jump-that-is-meant) it in `timing.ts`.

### Longer than fifteen seconds

A longer film asks again. It does not hold longer. Two or three requests, each with the same steps, [asked, done, had](explain.md#3-the-order-that-works), another plate that does it and another payoff. **Pick each plate for what it once did.** In Moons "make it move more" is answered by a disc of 1893 that makes drawings dance, and "put a love song on it" by a song that was written as a circle and one that was written as a heart. The shape and the control stay through all of them, and the next request is typed while the last one is still going on.

### Another mood, the same film

The owner of Moons liked its first cut in orange and blue, and asked for the next one to feel more romantic with the same idea. What changed: the two inks, the kind of plate (evenings, flowers and carved lacquer for planets) and the music. What did not: the shape, the control, the order of things and the way they move. A mood is chosen in the plates and the inks. It is never a filter over them.

## What gives it away

- Sepia, torn edges, film scratches, a wax seal: decoration that says "old". The plate is there because of what it does.
- Plates sliding past behind a caption. If the product did not move it, take it out.
- A window, a panel or a dashboard across the plates. One control, one line on it.
- A prop that acts out the problem. [Show it on the thing itself](explain.md#show-what-goes-wrong-on-the-thing-itself).
