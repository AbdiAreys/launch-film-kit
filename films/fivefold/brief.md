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
- You can practise it on your own database: "Places to unplug", 1, 2, 3 or 4 of them.
- The one case: Tern Ferries sells tickets from it. Four places are cut off, 41 seconds later all five are there again, and no ticket is lost.

## What it does, in one act

**The fact:** some sea stars of the genus Linckia grow a whole new animal from a single arm. While it does, the one long arm with four small ones is called a comet. [Western Australian Museum](https://museum.wa.gov.au/explore/articles/amazing-sea-stars), [Florida Museum](https://www.floridamuseum.ufl.edu/iz/2012/11/07/from-the-field-in-the-sea-comets-become-stars/). The star on screen is a Linckia. In life it takes months.

**Eight things:** ~~a lizard's tail~~, ~~a tree cut back to its stump~~, ~~a hydra with new heads~~, a sea star that is whole again from one arm, a sourdough that is fed from a spoonful, a strawberry plant on its runner, a flatworm cut in five, a bell choir that goes on when four stop

**The act:** it grows back. A sea star loses one arm, then two, then four, and each time it is whole again. Five arms are five places, and each carries the name of one.

| The line | What proves it, without words | Seconds |
| --- | --- | --- |
| Your database, in five places. Lose one. | The arm called Frankfurt turns white and breaks off, and a new one pushes it out of the picture | 0 to 2.5 |
| Lose two. | Oregon and Tokyo go, and are back | 2.5 to 5 |
| Lose four. Keep one. | Four arms fly off in four directions. São Paulo lies there with the middle and four stumps. They grow, and it is whole | 5 to 9 |
| Tickets sold today | The frame is a panel of the product. A hand pulls the plug on four, and the tickets go on being sold from one | 9 to 14.5 |
| Always up. | The whole star, large, with all five names | 14.5 to 16 |
| Fivefold | It comes apart into its five arms, and every arm becomes a whole star. Five of them stand round the name | 16 to 18 |

## How one picture becomes the next

There is no cut. The frames are in [timing.ts](timing.ts).

| At | What is there | What of it stays | What it becomes |
| --- | --- | --- | --- |
| `back1` | Four arms on coral, the white one beside them | The star | Five arms on shell. The new arm pushes the old one out, and calm spreads from the star |
| `snap2` | Five arms on shell | Three of them | Coral, which opens from the breaks |
| `back2` | Three arms on coral | The star | Five arms on shell |
| `snap4` | Five arms on shell | One arm and the middle | That arm with four stumps, on coral. The white arms leave in four directions |
| `whole` | One arm with four small ones, what biologists call a comet | All of it | The star, on shell |
| `screen` | The whole frame | The star on its ground, as one picture | The large panel of the product |
| `claim` | The panel | The panel, which is the frame again, and the star | The promise beside the star |
| `name` | One star | Each of its arms | Five stars, on the colour of the sea |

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

**Cut 6,** this one: the same picture with new music. `npm run listen` was run for the first time, on cut 5, and heard "ambient synth pad", "inspirational corporate background" and "warm and cozy", where this page asks for dark techno. So the pads, the sevenths and the tune are gone. In their place are a driven bass, struck metal and one old voice: she is alone while there is one arm, and there five times under the name. It now hears "minimal electronic", "techno", "futuristic" and "dark and tense". No person has heard it yet, and the person has not said anything about any cut.
