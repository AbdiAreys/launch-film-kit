# Bygone

The method is [make-launch-film](../../.agents/skills/make-launch-film/SKILL.md). This page is what was decided on the way.

## What they said

The product is invented, to have an example of a film about a product. The order was a film that can be shown to a paying client, and after which somebody who has seen it once knows what the product does.

Of the fourth cut the owner of the kit said: "bygood and twinbase are good, but I want more fluid transitions and motion design, conceptually it was good as well, but the motions were too stiff". Of the fifth: "definitely more fluid, but try to get a flow without screens like this". They had stopped it on a page whose lines were half wiped away.

**Look:** product

**Music:** dark techno

**Code on screen:** yes

## Claims allowed on screen

The product does not exist, so these are its rules, and every number in the film follows from them.

- It reads reviews, tickets, orders and letters back to the first day, ten years ago.
- It answers with the reason, what broke, the letter that says so, and the person to ask.
- It says what broke last time before somebody deletes the line again.
- Line 214 is from 8 November 2019. Jonas Vik deleted it on 14 March 2021. 1,204 payments failed, and Oslo could not pay for 3 hours.

## What it does, in six lines

**The one case:** line 214, `await sleep(2000)`, a wait of two seconds in the payments of a shop. It looks useless, and a bank in Oslo still needs it.

| The line | What proves it, without words | Seconds |
| --- | --- | --- |
| Looks useless. | A wall of things that people buy turns flat and is an old file of code. A hand picks one line, it grows, and it is deleted letter by letter | 0 to 3.5 |
| Nobody in Oslo can pay. | The lines open into the same things again, the light goes out from the left, and "Paid" turns into "Failed" under each of them | 3.5 to 6 |
| It had a reason. Bygone knows why every line is there. | An orange bar slides out from behind the white one. The two draw together and turn into a B, which is the mark | 6 to 9 |
| Why is it here? | The mark shrinks into the corner of a window. A hand chooses the line, presses "Why?", and pulls the year back from 2026 to 2019 | 9 to 15 |
| Bjørvik Bank needs two seconds to answer. | A sentence in the bank's letter lifts off the page and is the answer. From behind the letter come what broke and the person to ask | 15 to 19 |
| 1,204 payments failed last time. | Somebody deletes the line again. The warning pushes out from behind it, the letters come back, a hand presses "Keep it", and the shop lights up | 19 to 23 |
| Every line has a reason. | Each thing in the shop pushes its own reason out from behind it, until the frame is orange, and that orange closes into the mark | 23 to 28 |

## How one picture becomes the next

`flow` in the film moves what stays. The frames are in [timing.ts](timing.ts). There is no hard cut in it.

| At | What is there | What of it stays | What it becomes |
| --- | --- | --- | --- |
| `file` | A wall of things that people in Oslo have bought | The orange telephone in the middle | Line 214 of an old file. The shop is lifted off it as one sheet, and the file was under it all the time |
| `wall` | One line, deleted down to its last letter | What is left of the white bar | The orange telephone. Round it a window opens, with the shop in it, until it is as large as the frame |
| `back` | The dark wall, with the sentence between its halves | The telephone, which gets wider in the middle | Line 214, white. The two halves of the wall go all the way up and down, and the file is behind them |
| `mark` | The white line and, under it, the orange one with its reason | Both bars | The two halves of a B: lines of code above, their reasons below |
| `window` | The mark with its name | The mark, which shrinks as one thing | The small mark in the corner of the product's window |
| `ask` | The window, with one line chosen in it | The chosen line, which grows on its place | The ground: the window grows until its edges are outside, and "Why?" stands at the end of the line |
| `dive1` | The line and the question that was chosen | The white line | The marked line in the review of 2024. The question becomes the label that shows the year |
| `answer` | The bank's letter, so near that it is the ground | Its second marked sentence, and in it the words "two seconds" | The answer. The letter gets small behind it, and two more things come out from behind the letter |
| `again` | The white line and the answer, over three things | The white line, which grows back over the orange one | The line as it was at the start, with a hand at the delete key |
| `lit` | The line, the warning, the note with "Keep it", and the upper edge of a dark shop | The shop, which was waiting there | It is lit, and comes up over everything as one sheet |
| `all` | The shop, with everything paid | The things, each on its place | A wall of reasons. Each comes down from behind its thing |
| `end` | Nothing but orange, with five reasons left on it | The orange and the five reasons | The lower half of the mark. The shop behind it is the upper half |

## The world of the customer

Attic, a shop in Oslo for old things that are still good: telephones, lamps, chairs, radios. Eighteen of them, each with a name, a year, a price in kroner and somebody who buys it. All colour in the film comes from their photographs.

The shop's code is as old as its things and as useful. That is why a thing can be a line, and why nobody wants to see it thrown away. Dana Cole has worked there for three weeks, so she is the one who does not know.

## The look

**The picture everything is made of:** a line of code is a bar, square where it begins and round where it ends. Its reason is a second bar behind it. The two together are the mark, and a bar that opens is one of the things in the shop.

The ground is black, #000000. The line is paper white, #F4F3F0. The one accent is #FF6A2B, taken from the orange telephone, which is the order that everything is about. It means "there is a reason here", and nothing else is drawn in it. Host Grotesk for what a person says, Geist Mono for what the machine says.

What would make somebody think that another film came from this kit: photographs pressed flat into lines, two bars that are a letter, or orange on black. None of them belongs in the next one.

## Cuts

- 1 and 2: without sound. The first opened on the code, the second on the shop, so that something is there to lose.
- 3 and 4: with music. Scenes that were swapped for the next, 4.5 hard cuts in ten seconds, and fast pans between them. Of cut 4: "bygood and twinbase are good, but I want more fluid transitions and motion design, conceptually it was good as well, but the motions were too stiff".
- 5: made again as one stage, without a cut. Words and pages were still wiped on and off. "definitely more fluid, but try to get a flow without screens like this".
- 6: every word and every page is there whole or not at all. The reasons at the end come from behind the things.
- 7: the telephone turns into its line whole, and the five cards stand there dimly before they are lit.
- 8: after "Keep it" the three bars change one after another, each of them whole.
- 9: the words of the answer have left before the white line goes over them.

- 10: "I like slowlane, the other two are too jagged". The owner named no film, so this one is taken to be meant. The shop is one sheet now. It is lifted off the file, a window opens round the telephone and is the shop again, the wall parts all the way, and at the end the whole shop comes up from below. The five reasons of the last picture no longer fly to their list word by word: the words of the wall go, and the list is there line after line. Before, 32 things flew to 32 lines, each on its own. Host Grotesk instead of Schibsted Grotesk.
- 11: Bygone's white line and its neighbours come in whole.
- 12: less on the screen from 9 to 19 seconds. One row of papers instead of a heap, a window with one file in it, and three things under the answer instead of five cards. The air in the sound went to the pull through the years.
- 12, new sound: "the BANG the POP, its so unnecessary, stop it, it hurts to listen to". All thirteen effects, the falls, the clap and the stab are out, and the kick is soft.

The owner has not said anything about cuts 6 to 12 by number.
