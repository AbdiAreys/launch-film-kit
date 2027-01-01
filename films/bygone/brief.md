# Bygone

The method is [a screen film](../../docs/screen-film.md). This page is what was decided on the way.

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
| Looks useless. | A telephone is bought, then two things, four, eight, a whole shop. The shop is lifted off an old file of code. A hand picks one line, it grows, and it is deleted letter by letter | 0 to 4.5 |
| Nobody in Oslo can pay. | What is left of the line is the telephone. Its shop opens round it, the light goes out from there, and "Paid" turns into "Failed" under each thing | 4.5 to 7 |
| It had a reason. Bygone knows why every line is there. | An orange bar slides out from behind the white one. The two draw together and turn into a B, which is the mark | 7 to 9.5 |
| Why? | The mark shrinks into the corner of a window. A hand chooses the line and presses "Why?". Ten years of papers run past in one row, back to the day it was deleted, and on to the day it was written | 9.5 to 13.5 |
| Bjørvik Bank needs two seconds to answer. | Two lines of the bank's letter are marked. The second one lifts off the page and is the answer. From behind the letter come what broke and the person to ask | 13.5 to 18 |
| 1,204 payments failed last time. | Somebody deletes the line again. The warning is there on the first key, the letter comes back, a hand presses "Keep it", and the shop lights up | 18 to 20.5 |
| Every line has a reason. | Each thing in the shop pushes its own reason out from behind it, one, two, four, until the frame is orange, and that orange closes into the mark | 20.5 to 24.5 |

## The rhythm

24.5 seconds, 49 beats, 735 frames. Paces `5 2 5 1 3 2 5 1 3 2 5 2`: what is fast is put right beside what stands.

| Seconds | Part | What is seen | Mostly | Pace |
| --- | --- | --- | --- | --- |
| 0 to 2 | hook | The shop, dark, as near as one telephone. It is bought, has its colour and says "Paid". Then there are two, four, eight, sixteen and thirty-two, each time sooner, and each time the view takes a step back | picture | 5 |
| 2 to 4.5 | problem | The shop is lifted off an old file. Line 214 is picked and is as large as the frame: "Looks useless." It is deleted | words | 2 |
| 4.5 to 5.5 | problem | What is left of it is the telephone, and round it the shop opens. The light goes out from the telephone outwards, in the order in which it came. "Paid" turns into "Failed" | picture | 5 |
| 5.5 to 7 | rest | "Nobody in Oslo can pay." Nothing else moves | words | 1 |
| 7 to 9.5 | reveal | The line comes back, and the orange one comes out from behind it: "It had a reason." The two are the mark. Bygone. Knows why every line is there | mark | 3 |
| 9.5 to 11.5 | show | The product, whole. The line is chosen, it grows, "Why?" is pressed | interface | 2 |
| 11.5 to 13.5 | show | Ten years of orders, reviews, tickets and letters run past in one row, quicker and quicker. It brakes on the day the line was deleted, "Nobody can pay", stands for half a second, and runs on to 2019 | picture | 5 |
| 13.5 to 16 | rest | The bank's letter, so near that it is the ground. The sentence that matters is marked | words | 1 |
| 16 to 18 | show | The sentence lifts off and is the answer. From behind the letter come what broke and the person to ask | interface | 3 |
| 18 to 20 | show | Somebody is about to delete the line again. The warning is there on the first key, and they keep it | interface | 2 |
| 20 to 22 | peak | The shop is lit and everybody pays. Then from behind every thing comes its reason, one, two, four, eight, all of them, until the frame is orange | picture | 5 |
| 22 to 24.5 | sign | The words are gone in one cut. The orange closes into the mark. Bygone. Every line has a reason | mark | 2 |

## How one picture becomes the next

`flow` in the film moves what stays. The frames are in [timing.ts](timing.ts). Nothing is swapped for the next scene. Three things are there from one frame to the next: the light of the first telephone, the two cards beside the letter, and the words of the orange wall, of which five are left in one cut.

| At | What is there | What of it stays | What it becomes |
| --- | --- | --- | --- |
| `file` | A shop in which everything has just been bought | The orange telephone in the middle | Line 214 of an old file. The shop is lifted off it as one sheet, and the file was under it all the time |
| `wall` | One line, deleted down to its last letter | What is left of the white bar | The orange telephone. Round it a window opens, with the shop in it, until it is as large as the frame |
| `back` | The dark shop, with the sentence between its halves | The telephone, which has its colour again and gets wider | Line 214, white. The two halves of the shop go all the way up and down, and the file is behind them |
| `mark` | The white line and, under it, the orange one with its reason | Both bars | The two halves of a B: lines of code above, their reasons below |
| `window` | The mark with its name | The mark and the name, which shrink as one thing | The small mark in the corner of the product's window |
| `ask` | The window, with one line chosen in it | The chosen line, which grows on its place | The ground: the window grows until its edges are outside, and "Why?" stands at the end of the line |
| `press` | The line and its question | The white line | The label that shows the year. Under it is the strip with ten years, and over it the papers of those years run past |
| `letter` | The row of papers, which has come to its end | The bank's letter, in the middle of the row | The ground. It comes so near that only its sentences are seen |
| `answer` | The letter, with two lines marked | The second marked line, and in it the words "two seconds" | The answer. The letter gets small behind it, and two more things come out from behind the letter |
| `again` | The white line and the answer, over three things | The white line, which grows back to its old place | The line as it was at the start, over a keyboard. The answer and the three things fall out of the frame as one sheet |
| `lit` | The line, the warning, the note with "Keep it", and the upper edge of a dark shop | The shop, which was waiting there | It is lit, and comes up over everything as one sheet |
| `fill` | The shop, with a reason in front of each thing | The reasons, each on its place | One orange ground. They grow until there is nothing between them |
| `close` | Nothing but orange | The orange | The lower half of the mark, with five reasons on it. The telephone behind it is the upper half |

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

Then, of the films of this kit together: "i feel our launch films are slow and unstructured, they dont have good balance either". So this film was planned again by [its rhythm](#the-rhythm), 24.5 seconds where it had 28, with five fast parts and, beside each of them, one that stands.

- 13: the first cut by the new plan. The shop is built up from one telephone instead of being there. The light goes out from that telephone. The wheel of papers with three stops is one run through ten years with one stop. The window has one control, "Why?", and not three questions. The reasons come by the count of the beginning, and the words of the orange wall are gone in one cut. Every frame of every change was looked at, and four faults were found: letters of the returning line stood outside its bar (215 to 219), names were cut in two in the small window of the shop (134 to 145), the orange slab stuck out beside the label with the year and one ticket was there twice (343, 375), and two empty cards showed behind the letter while the answer fell over the keys (489 to 495, 535 to 549).
- 14: the letters have the size of their bar. A name stands inside what can be seen of the shop, or it is not there, and the window opens sooner. The slab gets narrow with the label. The two cards are there from the beat on, and the answer with all that is under it falls as one sheet before the keys come.
- 15: "Looks useless." went word by word, so "Looks" stood alone (126). The name came letter by letter, half behind the bars, in the middle and at the end (247, 675), and the line under it came word by word. Now a sentence comes and goes whole. The two bars are out of the way before the name comes, and it comes with the last fiftieth of its size still to go.
- 16: "Nobody in Oslo can pay." comes whole too (160). One "?" stuck out behind the line after the press (341), the letter went over the label with the year (408 to 410), and for one frame the letter covered the first letter of "Ingrid Moe" (495). None of it is there any more.
- 17: the orange was an empty box for half a second while it closed into the mark (660 to 675), and now five of the reasons stand on it from the first frame, large, and get smaller with it. New music, ["Static" by Practitune](credits.md): it is quiet from 16 to 20 seconds, and comes back on the frame the reasons start to fall out.

The owner has not judged any of cuts 13 to 17.
