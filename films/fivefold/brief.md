# Fivefold

The method is [an act film](../../docs/act-film.md). This page is what was decided on the way.

## What they said

"create a film from scratch using this repo, start at the readme". No product was named, so one was invented, as for the kit's own examples.

Taken for granted: a product that does not exist, the kit's default music, no sound effects, a wide film for a website, no paid step.

**Look:** act

**Music:** dark techno

Nobody was asked yet, so it is the default, played softly: nothing strikes.

**Code on screen:** no

## Claims allowed on screen

The product does not exist, so these are its rules.

- Fivefold keeps a database in five places at once, and each of the five holds everything.
- Lose any four, and the fifth goes on alone. The other four grow back from it by themselves.
- You can practise it on your own database: "Unplug four".
- The one case: Tern Ferries sells tickets from it. Four places are cut off, 41 seconds later all five are there again, and no ticket is lost. The prices that run along the arms, the number and "Two seats, last ferry home." are made up for it.

## What it does, in one act

**The fact:** some sea stars of the genus Linckia grow a whole new animal from a single arm. While it does, the one long arm with four small ones is called a comet. [Western Australian Museum](https://museum.wa.gov.au/explore/articles/amazing-sea-stars), [Florida Museum](https://www.floridamuseum.ufl.edu/iz/2012/11/07/from-the-field-in-the-sea-comets-become-stars/). The star on screen is a Linckia. In life it takes months.

**Eight things:** ~~a lizard's tail~~, ~~a tree cut back to its stump~~, ~~a hydra with new heads~~, a sea star that is whole again from one arm, a sourdough that is fed from a spoonful, a strawberry plant on its runner, a flatworm cut in five, a bell choir that goes on when four stop

**The act:** it grows back. A sea star loses one arm, then two, then four, and each time it is whole again. Five arms are five places, and each carries the name of one.

| The line | What proves it, without words | Seconds |
| --- | --- | --- |
| Your database, in five places. Lose one. | The words stand on the arms. Frankfurt turns white and breaks off, and "one." goes with it. A new arm pushes the old one out | 0 to 2 |
| Lose two. | "two." has come up on the new arm. Tokyo and Frankfurt go, with both words, and are back | 2 to 4 |
| Lose four. Keep one. | Four arms fly off with what stood on them. São Paulo runs from edge to edge with the middle and four stumps, and carries the line | 4 to 7 |
| Two seats, last ferry home. | The number goes on under the last arm, and somebody gets home. Then it goes along to the product's screen, which is the star itself: every arm is a place, and what is sold runs in along it. A hand unplugs four, the last arm takes all the sales, and the number takes all the room | 5.5 to 11.5 |
| Always up. | Four arms fail one after another. Each has its successor under it already, and the words do not move | 11.5 to 13 |
| Fivefold | It comes apart into its five arms and each becomes a whole star, then each of those does it again, until living stars cover the frame, and the name lies among them | 13 to 16 |

## How one picture becomes the next

There is no cut. The frames are in [timing.ts](timing.ts).

| At | What is there | What of it stays | What it becomes |
| --- | --- | --- | --- |
| `back1` | Four arms on coral, the white one beside them with its word | The star | Five arms on shell. The new arm pushes the old one out and brings the next word |
| `snap2` | Five arms on shell, two words on two of them | Three of them | Coral, which opens from the breaks. The words leave on their arms |
| `back2` | Three arms on coral | The star | Five arms on shell, with "four." |
| `snap4` | Five arms on shell | One arm and the middle | That arm from edge to edge, with four stumps, on coral. The others leave in four directions |
| `screen` | One arm with four small ones, what biologists call a comet, and the number under it | The arm and the number | The whole star, as large as before, on the product's screen, with the number beside it |
| `cut` | The star, the number and the button | One arm and the number | The arm along the bottom with every sale on it, and the number across the top |
| `claim` | The screen | The star | The promise, standing on the star |
| `name` | One star | Each of its arms | Five stars, on the colour of the sea |
| `many` | Five stars | Each arm of each of them | Twenty-five, and hardly any sea |

## The look

**The star** is one photograph of a living blue Linckia on a beach, by Joshua Eckert, and its white skin is a dried one photographed on black by Conal Gallagher. Both came at 1024 pixels and were enlarged four times ([Real-ESRGAN](https://github.com/xinntao/Real-ESRGAN)). [skin.py](skin.py) lays each arm out straight along its own middle, so that it can bend, turn white from its tip, break off and grow.

**Colour is state.** Coral is lost, shell is whole. White is dead, blue is alive. The colour of the sea comes once, at the end. One ink, the darkest blue of the star.

**How it moves in life:** slowly, each arm by itself, the tip first. So only what breaks and what grows is fast.

**Letters:** Host Grotesk, one large size for what is said. The names of the places are painted on the arms and bend with them.

What would make somebody think another film came from this kit: Chameleon has three flat grounds in a row, an animal from the left and a word on the right. Here there are two grounds and each means something, the words stand at the lower left, and the animal has no face and no side.

## Cuts

**Cut 1**, 20 seconds. Bar: movement 7.8, 4.3 in the first second and a half, 17% of the picture at once. Four faults:

1. Frames 0 to 165: arms fly off, and the star they leave does nothing. Instead: it opens like a hand on the first frame, draws its arms in before a loss, throws them open when one breaks off, and is pushed back by it. Each arm a few frames after the other.
2. Frames 266 to 282 and 432 to 441: the edge of the panel cuts through the number and the tickets. Instead: the panel pushes the page in and out, and nothing stands behind it.
3. Frames 478 to 538: the star is small, an arm of it touches the edge of the frame, and then nothing moves for over a second. It is the weakest place of the film. Instead: a larger asterisk further in, and the arm that stays is as large above the words as it was in the first half, and is alive.
4. Frames 372, 373 and 538 to 546: the new star hangs beside the arm it grows out of, and the sea stands empty for five frames before the name comes. Instead: it grows out of the end of the arm, and the name is there as soon as the sea is.

**Cut 2.** Those four are mended. Bar: movement 9.7, 12.4 in the first second and a half, 23% of the picture at once. Four faults:

1. Frames 496 to 536: the arm above "Always up" has no name on it, and is only a blue shape. Instead: it says Sydney. One place is up.
2. Frames 286, 320, 347, 377, 401 and 426: when a ticket is sold the list has three rows and a hole for a quarter of a second. Instead: the new one comes in from above while the others make room.
3. Frames 390 to 430: the star is whole again, the best news of the film, and lies there. Instead: it stretches, one arm after the other, all the way round.
4. The sound has less above 6 kHz than any film the bar was measured on. Instead: the hats a little louder, and still soft.

**Cut 3.** Those four are mended. Bar: nothing below on the general rows, movement 9.8, 24% of the picture at once. A new agent, which had not read this page, opened every frame and found eight faults. The worst, taken together as four:

1. Frames 183 to 210 and 478 to 536: one smooth arm alone, upright over "Always up", is a dirty joke that nobody here had seen. And where the new star starts it is loose crumbs beside the arm. Instead: an arm never stands alone. It keeps the middle of the star and four stumps, and what grows, grows out of the stumps.
2. Frames 443 to 599: the third loss of four says nothing new and is smaller than the first two, the sea runs over the words, and a film called Fivefold ends on a star that is cut off, with "One is enough." under it. Instead: "Always up." stands beside the whole star and is gone before the sea comes. Then the star comes apart, and every arm becomes a whole star: five, round the name. The film is a bar shorter.
3. Frames 22 to 43 and 95 to 116: the film rests where the gap between the lost arm and the star is smallest, and it looks like a bad joint. Instead: an arm's width away, turned, with a stump left behind.
4. Frames 318 to 329 and 379 to 384: "Up in five places." while four are dead, and "Whole again" while they are still short. Instead: the line says what the star shows. The control says "Places to unplug".

And one small one from the same list: calm came back over the ground in four frames, almost a flash. It takes about ten.

**Cut 4.** Bar: nothing below on the general rows. Of the nine for an act film one is short: 26% of the picture moves at once, and it asks for 35. The product's page takes five of the eighteen seconds, and on it only the star's panel moves. No movement was added for the number. Four faults, all small:

1. Frames 165 to 171 and 331 to 336: the middle of the star is a bare ball on the end of the arm before the stumps come. Instead: they are there when the arms leave.
2. Frames 480 to 484: the same, five times, when it comes apart. Instead: the same.
3. Frames 442 to 479: "Always" touches Sydney. Instead: the star stands further to the right.
4. Frames 20 to 34: Tokyo comes down to the top of "Lose". Instead: the star is pushed up, not down.

**Cut 5.** Those four are mended. `check`, `npm test` and `typecheck` pass.

**Cut 6.** the same picture with new music. `npm run listen` was run for the first time, on cut 5, and heard "ambient synth pad", "inspirational corporate background" and "warm and cozy", where this page asks for dark techno. So the pads, the sevenths and the tune are gone. In their place are a driven bass, struck metal and one old voice: she is alone while there is one arm, and there five times under the name. It now hears "minimal electronic", "techno", "futuristic" and "dark and tense". 

`npm run qa`, round 1, on this cut: go again. The idea is great; the product, the look and the flow are not there yet, and it does not hold its own beside Chameleon ([qa.json](qa.json)). What was mended, in the order of its weight:

1. The words stood in the lower left corner like a caption, seven frames of twelve. Instead: they stand on the arms, and come and go with them. The one arm that is left is the largest thing so far.
2. Nine seconds without the product, and the same break told four times. Instead: each round is a bar, and the number of tickets sold goes on under the last arm from 5.5 seconds and takes the picture along to the page.
3. "Always up." and nothing did it. Instead: four arms fail under it, and it stands.
4. The end was five small copies round a name. Instead: five become twenty-five, the largest picture of the film.

And what was broken: words that went in one frame, the button that was red before the hand was there, the line on the page that was twelve frames late, the arm cut off at the end. "Up in one" was read as "in one go", and "Places to unplug: 4" as place number four: both say it otherwise now.

**Cut 7.** Bar: nothing below, nothing short. `npm run qa`, round 2, by six new agents that had not read the kit's notes: ready to show. Both strangers say what the product is within 1.6 seconds. The idea is great, "they could not agree" whether it or Chameleon is better, and feeling is not yet there ([qa.json](qa.json)). What was mended after it:

1. Frames 230 to 360: on the product's page the star was a small picture beside a table, "a slide", for a third of the film. Instead: the star is the screen, at the size it had before. What is sold runs in along its arms, and there is no table.
2. Frames 276 to 286: the arm that was torn off flew across the number, in the moment in which the number is the proof. Instead: it goes out below it, and then the number takes the room that the four have left.
3. "Nobody is there for whom it matters that the ferry can still be booked." Instead: while one arm lies there alone, somebody buys "Two seats, last ferry home."
4. The dividing, "the great scene of the film", took one second. Instead: it takes nearly two, and the name lies among the stars and not on top of them.

Two of them read "Lose Oregon one.", because that arm stands between the words. Its name has moved towards the tip, and the names are paler than the headline. The arm is still there.

**Cut 8,** this one. Bar: nothing below, nothing short. `check`, `audit`, `npm test` and `typecheck` pass, without a warning. The reviewers saw cut 7 and not this one. No person has heard it, and the person has not said anything about any cut.
