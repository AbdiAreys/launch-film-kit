# Examples

Films for products that do not exist. They stand in for the references most people never bring: open the pictures, say what you would take as a principle, and put your own frames beside them. They differ on purpose. **None of them is a template.** A film that looks like one of these has failed
([taste](taste.md)).

```sh
npm run examples                                  # the list. --direction practical, --kind app, --taste nap
npm run examples -- --beside acme                 # your film above the nearest two, to choose between
npm run stills -- <example> every:4 --sheet 10    # read one closely, and its source beside it
```

| | For | Direction | Taste | Kind |
| --- | --- | --- | --- | --- |
| [Churr](#churr) | Recorders that listen to a wood all night and an app that says who sang. | tech | none | app |
| [Douse](#douse) | A weighted lid for your phone, so that the evening is yours. Invented. | surreal | one impossible rule, kept by everything in the frame | thing |
| [Eel](#eel) | a night train and the page that shows you your night, invented | motion | one-line | service |
| [Farsill](#farsill) | A service that plays live sound from far-away places, to fall asleep to. | surreal, tech | collage | service |
| [Greylag](#greylag) | A small iron for the one good shirt in a suitcase. | practical | none | thing |
| [Halyard](#halyard) | An app that finds a sailing boat the crew it is short of, by Saturday. | practical, motion | nap | app |
| [Hourfold](#hourfold) | An app that finds a meeting time across time zones. | motion | none | app |
| [Latchet](#latchet) | a chip in a luggage tag that still knows where the bag is going when the paper label is gone (invented) | tech | nested | thing |
| [Leggio](#leggio) | A tool that keeps every part of an orchestra the same, for the person who looks after them, invented | tech, practical | parts and stage | tool |
| [Lowroad](#lowroad) | A walking app that finds the way with the least noise. Invented. | motion | relief | app |
| [Nodalong](#nodalong) | an app that finds the smoothest way to walk home with a pram, invented | practical | the real street, one sun | app |
| [Noonward](#noonward) | A calendar that moves the week's meetings before noon. | motion | low-sun | app |
| [Quittance](#quittance) | an accounting app that matches every payment that comes in to the invoice it pays (invented) | motion | engraved | app |
| [Setdown](#setdown) | A mat for a repairer's bench that draws round every part set down on it, invented | practical | nap | thing |
| [Sorrel](#sorrel) | A bakery that bakes for a household's week and brings the bread before seven. | practical | in-place | thing |
| [Teasel](#teasel) | A service that goes through a firm's payments overnight and finds the one that is wrong. | motion | nap | service |

## Churr

![Six moments of Churr](media/examples/churr.jpg)

Recorders that listen to a wood all night and an app that says who sang. **tech**, no named taste, 32 seconds. [Watch it](media/examples/churr.mp4). [Source](../films/churr).

**Take from it**

- The product's own subject is the material: every shape on screen is drawn from the sound that you hear at that moment, so picture and sound cannot drift apart
- One picture turns into the next through something they share: trees stretch into columns and come out as sound, the cells of a call turn out to be the owl, a card opens into its page, the map on the page becomes the ground
- Real screens, in full: a running clock, a list that fills, a page that scrolls, a player whose play head is where your ear is. Nothing on them is filler
- One photograph of a wood is every hour of the film. A colour ramp makes it night, dusk, midnight and morning
- Words stand in the gaps between the trunks, and the trees that are nearer cover them

**Its own, never yours:** the sound picture as ink; the owl out of its own call; the whip-poor-will as the beat; the three rising strokes.

## Douse

![Six moments of Douse](media/examples/douse.jpg)

A weighted lid for your phone, so that the evening is yours. Invented. **surreal**, taste one impossible rule, kept by everything in the frame, 16 seconds. [Watch it](media/examples/douse.mp4). [Source](../films/douse).

**Take from it**

- One rule is the whole film: attention has weight. The cloth, the page, the letters, the pencil, the camera and in the end the product itself obey it, and all of them ask the same function (bend.ts, state.ts, frames 0 to 264).
- The product arrives because of the problem. Nobody puts the lid on: the phone pulls at everything, so it pulls its own lid shut (lidAt in state.ts, frames 210 to 240).
- The ground is a scale. A checked cloth is a normal thing to have on a table, and it is also the grid that shows how hard the pull is (paint.ts, frames 84 to 240).
- The words are the before and the after. The page says one line over and over, loses it letter by letter, and comes back as a story (drawLetters in page.ts, frames 98 to 280).
- The wait is filled by the same rule, gently: the line that is read gives a little under the one who reads it (gazeAt in state.ts, frames 272 to 341).
- Pages that turn, drawn flat: 44 strips, each at its own angle, lit by the same lamp as the page they land on (drawLeaves in page.ts, frames 345 to 414).

**Its own, never yours:** The table that sinks round a phone, and the checked cloth that shows it; The line 'You have read this line before.' and the story of the tide; The red lid with the beech knob, and its name.

## Eel

![Six moments of Eel](media/examples/eel.jpg)

a night train and the page that shows you your night, invented **motion**, taste [one-line](tastes/one-line.md), 12 seconds. [Watch it](media/examples/eel.mp4). [Source](../films/eel).

**Take from it**

- Open inside the action and stand back: the first frame is four lit windows, so close that nobody sees it is a line, and the sentence comes in with the braking train (Picture.tsx, windows and CLOSE, frames 0 to 34).
- A rest has one thing in it that is not yet finished: the windows shut like eyes from the ends to the middle, and one stays awake until the line lies still (timing.ts, shut and last, frames 29 to 72).
- The product's own chart is one of the things the line becomes, with true facts on it, and a use of it runs from start to end (Picture.tsx, Timetable, and trip.ts, frames 90 to 193).
- Go into a thing by following something that already moves in it: the carriages run ahead, close up and are the line of the next place, so there is nothing new to bring in (Picture.tsx, train, frames 192 to 219).
- Write a name by running along it. A loop that grows from nothing is a lump until it is wider than the line. A line whose end runs through the letters is right on every frame, and it brings the last words with it (Picture.tsx, Morning, frames 246 to 298).

**Its own, never yours:** The train as one vermilion line, and the line as a sleeper under a blanket; Green, vermilion and pink that change places; The name eel written with one line on a road; Fall asleep here, wake up there.

## Farsill

![Six moments of Farsill](media/examples/farsill.jpg)

A service that plays live sound from far-away places, to fall asleep to. **surreal, tech**, taste collage, 20 seconds. [Watch it](media/examples/farsill.mp4). [Source](../films/farsill).

**Take from it**

- The interface is made of what the scene already has: the panes of a painted window are the choices and the board between them is the status line. The bars were measured once and everything is placed on them. A pane is a hole and not a thumbnail, so a press only lets the rest of the picture in (room.ts, Window.tsx, frames 120 to 205)
- One impossible rule, kept to the end: what the product plays fills the room. Each press in the window changes the floor, so every surreal picture is the product doing its job (Floor.tsx, frames 204 to 244 and 390 to 430)
- Things change by their own shape: the storm grows out of its eye while the camera draws back, and it leaves through it (Hurricane.tsx, `mask`)
- Look for the angle that a picture was taken from. A sea from the beach lies in a room as it is. A hurricane from straight above can be laid down and can turn, so one photograph moves for three seconds (Floor.tsx, Hurricane.tsx, frames 46 and 260)
- Light is not a colour laid over the picture. Take it away with multiply and give it back with color-dodge, and the wall keeps its own colour and its dark edges (Floor.tsx, `Glow`, frames 70 and 276)
- The last picture was there all along: the same wall, on the same pixels, and only the camera goes back. The hole in the music comes first (camera.ts, sound/score.json, frames 390 to 540)

**Its own, never yours:** the painted room with a window as the interface; a sea or a storm for a floor; the wall that stands alone on the Moon with the Earth in its window; a hurricane that turns on the floor of a room; "Or to nothing at all".

## Greylag

![Six moments of Greylag](media/examples/greylag.jpg)

A small iron for the one good shirt in a suitcase. **practical**, no named taste, 14 seconds. [Watch it](media/examples/greylag.mp4). [Source](../films/greylag).

**Take from it**

- The words are made of the product's problem and get well with it: a stripe of the shirt turns into writing, and it can only be read easily where the iron has been (cloth.ts and ROWS in place.ts, frames 0 to 176)
- Before and after share one frame, and the product is the line between them. The change happens under the sole, so nobody sees a switch (creasedAt in place.ts, frames 45 to 182)
- The place is measured in millimetres. A shirt button is 11 across and the iron 150 long, so the size is right in every shot without tuning, and the camera is one view with a turn in it (viewAt in place.ts, frames 204 to 244)
- A drawn object belongs because it obeys the scene: one light from the top left for cloth, enamel and cork, a shadow that goes further away when the iron is lifted, steam from under its edge (Iron.tsx, frames 317 to 375)
- The name is found, not shown: the product does its job once more, on the label in the collar, and moves away from it (Label in Shirt.tsx, frames 339 to 375). The turns of the iron fall on the beats of the tune (whole.turn in timing.ts)
- Crumpled cotton is a net of long ridges that meet in points, not noise, and the stripes move with its height and never with its slope: that bends a letter and cannot tear it (crumple in cloth.ts, frames 5 to 60)

**Its own, never yours:** stripes that turn into writing, and a name on a label in a collar; the striped shirt with a white collar on a pink towel; the grey iron with an orange nose, and the goose in its name.

## Halyard

![Six moments of Halyard](media/examples/halyard.jpg)

An app that finds a sailing boat the crew it is short of, by Saturday. **practical, motion**, taste [nap](tastes/nap.md), 24 seconds. [Watch it](media/examples/halyard.mp4). [Source](../films/halyard).

**Take from it**

- The ground is the product's own place, the water, and it does the film's work: wakes, rings and words are the same marks turned another way
- One camera and no cut: the wake is the road to the screen, two chosen rows become two rowing boats, their initials step into the empty places
- Words combed into the ground need their own room, cleared by the letters' shape and never by a box
- A screen lies in the material: the water is pushed aside round it
- The marks are fixed in the world and fewer of them are drawn as the camera pulls out, so a wide view costs no more than a close one and nothing boils

**Its own, never yours:** the combed sea; the two signal flags that say two short and yes; the rows that turn into hulls; the wake that writes the name; the figure-of-eight knot.

## Hourfold

![Six moments of Hourfold](media/examples/hourfold.jpg)

An app that finds a meeting time across time zones. **motion**, no named taste, 28 seconds. [Watch it](media/examples/hourfold.mp4). [Source](../films/hourfold).

**Take from it**

- One real material for the whole film, and here it is the product's own subject: the sky at each of the 24 hours. Nothing else needs a colour
- The answer has one sound, and it is used nowhere else
- The first shot breaks the headline with the product's one fact: "Your 9:00" is cut into six, and each piece slides to its own city
- Between two shots the pictures stay on the same pixels and only the camera changes
- The mark is folded from what we have been looking at all along

**Its own, never yours:** the drum of skies; the bands of hours; the outline that opens into the next hour; the lettering of six cities.

## Latchet

![Six moments of Latchet](media/examples/latchet.jpg)

a chip in a luggage tag that still knows where the bag is going when the paper label is gone (invented) **tech**, taste nested, 16 seconds. [Watch it](media/examples/latchet.mp4). [Source](../films/latchet).

**Take from it**

- A product with no screen can be shown by the work it causes: the chip is seen for three seconds and its result, a belt that turns, for the rest (timing.ts, frames 120 to 300).
- One plan drawn twice makes a join that needs no trick: `Wiring` and `Hall` in hall.tsx read the same paths, the same bags and the same letters, and a growing circle swaps one for the other on a ground of one colour (frames 180 to 206).
- Places can lie inside each other: plan.ts keeps the hall, the case and the chip as three sizes and one camera, so the film falls from a suitcase into a chip without a cut (frames 54 to 132).
- The thing that does the damage also brings the words: in belt.tsx the words are printed on the rubber and on the case, and the gantry uncovers them as it goes over (frames 6 to 20 and 80 to 88).
- To go along with a moving thing, move its place in the frame evenly and work the camera out from that: `follow` in plan.ts (frames 288 to 364).

**Its own, never yours:** The fall from case to tag to chip to hall, and coming out at the same case.; Belts and bags seen straight from above, with the yellow case among them.; Wiring that becomes a baggage hall.; The three notes for a three-letter place..

## Leggio

![Six moments of Leggio](media/examples/leggio.jpg)

A tool that keeps every part of an orchestra the same, for the person who looks after them, invented **tech, practical**, taste parts and stage, 20 seconds. [Watch it](media/examples/leggio.mp4). [Source](../films/leggio).

**Take from it**

- Build the interface out of the thing it is about, with no window round it, and it can act: one strip of paper is written on, folded, sorted and carried to a music stand as the same drawing (ui/Row.tsx and stage/Sheets.tsx, frames 0 to 357)
- Show an edit as what it does to the material: eight bars are not deleted, they fold up until the bars on both sides meet (the panels in ui/Row.tsx, frames 98 to 120)
- Follow one row. It is changed first, picked up first, goes furthest and lands last, and the camera rides with it (rowAt and camera in plan.ts, frames 244 to 300)
- Give one colour one meaning and let the film end without it: red is the cut, and after the last part has it the only red left is the pencil, put down (theme.ts, frames 0 to 240, then 360 to 440)
- Change the ground once, for the calm picture two thirds in: white paper leaves and a maple stage is under it, with empty chairs instead of people. It runs out of the frame on one side and leaves the other to four words (PODIUM in plan.ts, frames 318 to 420)

**Its own, never yours:** the parts of an orchestra as an interface, and the stage they fly to; eight bars that fold up like a fan; 29 pages that turn at once; the name that runs on into a stave, with a note head for the dot of its i.

## Lowroad

![Six moments of Lowroad](media/examples/lowroad.jpg)

A walking app that finds the way with the least noise. Invented. **motion**, taste [relief](tastes/relief.md), 12 seconds. [Watch it](media/examples/lowroad.mp4). [Source](../films/lowroad).

**Take from it**

- The ground is the product's own numbers. How loud the town is at 8:40 is the height of the land, and the picture, the walk, the chart and the figures are all read from that one function (town in city.ts, frames 0 to 150).
- One pull changes both sides at once. The line goes down in the app and the walk slides off the hills in the town, because both are the same number (wayAt and section in city.ts, frames 81 to 120).
- The app is not laid over the picture. The land levels itself, then rises from its middle as a shelf, and the interface is printed on the top layer (sceneAt in Film.tsx, frames 36 to 68).
- A line carries the join. The first letter opens along the footpath while the path is still bent, and both are pulled straight together, so the eye never lets go of it (besideOf in Film.tsx, frames 209 to 243).
- The end is the promise kept and not a card that stands still: the hills round the name go down through every colour until they are green (frames 285 to 315).

**Its own, never yours:** Noise as hills in red, quiet as valleys in green, and the twelve inks; The walk that is pulled off the hills; The name as a valley, with the footpath as the stem of its first letter.

## Nodalong

![Six moments of Nodalong](media/examples/nodalong.jpg)

an app that finds the smoothest way to walk home with a pram, invented **practical**, taste the real street, one sun, 14 seconds. [Watch it](media/examples/nodalong.mp4). [Source](../films/nodalong).

**Take from it**

- Photographed materials belong together when one sun lights them all: bake.mjs takes the colour and the relief of each and relights it once, so nothing needs a filter (every frame).
- Depth without 3D: each layer has a height in metres and one division gives its size, so a phone rushes up while the street hardly grows (walk.ts, seenAt, frames 58 to 108).
- One cause, three effects: the list of knocks shakes the bar, draws the line on the phone and is the drum part of the score (walk.ts, KNOCKS, frames 0 to 183).
- The product acts and the place obeys: the switch is pulled, the way on the map bends, the pram turns, the ground changes, in that order and without a cut (Phone.tsx and walk.ts, frames 130 to 200).
- The place is laid out from the timing: kerb, painted words and doormat are put where the pram is on a given frame, so nothing slides in and the end card is somewhere we arrive (Street.tsx, frames 183, 247 and 345).

**Its own, never yours:** The pram seen from above, with the yellow blanket, the coffee and the phone on a leather bar; Words painted on the road, first white on cobbles, then yellow on asphalt; A name printed on a doormat; Quick against Quiet.

## Noonward

![Six moments of Noonward](media/examples/noonward.jpg)

A calendar that moves the week's meetings before noon. **motion**, taste [low-sun](tastes/low-sun.md), 12 seconds. [Watch it](media/examples/noonward.mp4). [Source](../films/noonward).

**Take from it**

- A picture can be a measurement: the meeting is half an hour long, and its shadow ends on 4:40 because the height was solved for that line (LATE and BACK_AT in week.ts, frames 0 to 60)
- One cause moves everything. The key is pressed, the sun climbs, and fourteen shadows, the colour of the page and the echo of the guitar all answer it (sunAt in week.ts and the ride in score.json, frames 141 to 187)
- The first line is light, not ink: it falls through a wall we never see and folds away when the sun moves. It is one third of the frame high, because light is slower to read than ink (wallAt in week.ts, frames 68 to 165)
- The name is already in the sentence before it. "Nothing after" leaves, "noon" stays where it is, and "ward" lands beside it, so there is no empty second between the product and its name (platesAt in week.ts, frames 187 to 259)
- The pointer stops beside the words on the key and stays low over the page. When it hung high, its shadow looked like a second pointer (pointerAt in week.ts, frames 110 to 166)

**Its own, never yours:** the week whose shadows show what meetings cost; noon as the hour without a shadow; the yellow half hour that becomes the mark; a name that grows out of the word noon.

## Quittance

![Six moments of Quittance](media/examples/quittance.jpg)

an accounting app that matches every payment that comes in to the invoice it pays (invented) **motion**, taste [engraved](tastes/engraved.md), 10 seconds. [Watch it](media/examples/quittance.mp4). [Source](../films/quittance).

**Take from it**

- One material can be the whole film: the same 84 threads are the payments, the rules of the table and the seal, and `layAt` in Film.tsx only says where they are (frames 0 to 300).
- One coloured thread is followed from the first frame to the last, and it has a new job each time: a record to read, a line to stand on, the outline of a key, the missing payment, the tail of the letter Q (Film.tsx: `taut`, `looped`, `lost`, `tail`).
- A button need not lie on the picture: `looped` takes the thread once round the words, and when the key is pressed that outline becomes the edge of the next ground (frames 85 to 123).
- The table is not a screen that arrives. The threads lie down as its rules, thick where many payments belong to one invoice, and the words are written on them (frames 109 to 141).
- Room for a sentence comes from `split` in src/engine/lines.ts: the crowd goes to both sides of the frame, so there is no box round the words. They stay at the left, and what they lead to is drawn out of the same thread at the right, where the table will be (frames 33 to 123).

**Its own, never yours:** 84 threads that become a ledger.; The orange thread and all it turns into.; The Q made of one ring of payments and one thread.; The seven invoices and the one that was missing..

## Setdown

![Six moments of Setdown](media/examples/setdown.jpg)

A mat for a repairer's bench that draws round every part set down on it, invented **practical**, taste [nap](tastes/nap.md), 17.6 seconds. [Watch it](media/examples/setdown.mp4). [Source](../films/setdown).

**Take from it**

- Let the product be the ground: the mat is the stage, the screen and the place where the film speaks, so no word is laid on top (Mat.tsx, every frame)
- Look straight down when you draw a real object in code: from above, a flat drawing with one light, true parts and true shadows is not a cartoon (Parts.tsx, frames 0 to 76)
- Give a thing weight by leaving the ground: it rises, its shadow goes wide and soft, it comes down on its place, and nothing slides (poseOf in movement.ts, frames 74 to 171 and 196 to 336)
- Save the biggest change of the picture for the moment the product is needed: the whole mat turns dark in a ring from the one part that was forgotten (Film.tsx, frames 354 to 376)
- Take the tempo from the product: this watch ticks five times a second, so the film is at 150, and the tune stops one note short until the last screw is in (timing.ts and sound/score.json, frames 216 to 432)
- Let the words be made the way the product makes its own marks: this mat draws outlines, so it draws each letter and then fills it (Print in Mat.tsx, frames 31 to 60)

**Its own, never yours:** the bench mat that draws round things; the pocket watch, its nineteen parts and how they are laid out; the sentence with one screw left, and the mat that turns dark round it; the name Setdown, the pale paper on a dark blue bench.

## Sorrel

![Six moments of Sorrel](media/examples/sorrel.jpg)

A bakery that bakes for a household's week and brings the bread before seven. **practical**, taste [in-place](tastes/in-place.md), 20 seconds. [Watch it](media/examples/sorrel.mp4). [Source](../films/sorrel).

**Take from it**

- The screen's layout comes out of the first photograph: three lit shelves swing square and are the three ovens (`BAY` in product.tsx)
- Words stand on what is in the picture: a shelf's edge, a bare table, a door, a pale wall. Each has its own four corners in product.tsx
- One press changes a number, a day, a loaf, a weight and a bar, and nothing else on the screen moves
- The film leaves the screen through the photograph of what was ordered
- The last join is a lid that opens: the opening starts at the lid's own size and place, and the loaf inside grows with it (`doorstep` in World.tsx)

**Its own, never yours:** the lit shelves that become ovens; the words on the table beside the loaf; dawn that reaches the lantern; the bottle lid that opens onto the loaf.

## Teasel

![Six moments of Teasel](media/examples/teasel.jpg)

A service that goes through a firm's payments overnight and finds the one that is wrong. **motion**, taste [nap](tastes/nap.md), 12 seconds. [Watch it](media/examples/teasel.mp4). [Source](../films/teasel).

**Take from it**

- Build the ground from the thing the product counts: 63,360 payments are 63,360 marks, so the number on screen is true (CLOTH in product.tsx, frames 0 to 60)
- Let the product show its reason and not a message: a thread from each figure to its twin, and the threads cross where two are swapped (Slip.tsx, frames 143 to 200)
- Put a flat thing into its ground: the marks stand up against it, a few lean over its edge, and it leaves a print when it goes (nest in src/engine/lean.ts, frames 123 to 240)
- Change every word of a screen that an act makes untrue, in the same frames as the act: the figures, the line and the button turn over together (Roll in Slip.tsx, frames 184 to 198)
- Keep one change of light for the end and let it say the promise: the light crosses the cloth, night becomes morning, and nothing else moves (Film.tsx, frames 270 to 306)

**Its own, never yours:** the green cloth that is combed; the coral mark that will not lie down and opens into a slip; the crossed threads between two rows of figures; the name Teasel and the morning that turns it dark on bright.
