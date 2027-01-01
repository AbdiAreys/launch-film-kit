# How the three films were built

Three products that do not exist, three films, one method. Two were made by agents that had only a page of rules and ten lines about the product. The person they were made for liked the idea of all three at once, and none of them was good at its first cut. This page says what carried them and what had to be mended, so that the next film starts where these ended.

| | [Slowlane](../films/slowlane/README.md) | [Bygone](../films/bygone/README.md) | Twinbase |
| --- | --- | --- | --- |
| It does | Gives a new version to 1% first, and takes it back by itself | Knows why every line of code is the way it is | Gives every pull request its own copy of the real database |
| The one case | A checkout that failed for 400 people | `await sleep(2000)`, a wait that a bank still needs | Row 8,214,067, a price written with a comma |
| The picture | A road. People are phones in its lanes | Lines of code that open into the things they were written for | A picture in two halves, the thing and its copy |
| The world | Houses to stay in for a weekend | A shop for old things | A shop for chairs |
| Ground, accent | Plum, apricot: has the new version | Black, orange: the reason | Paper, sky blue: the copy |
| The mark is | A piece of the lane | The line and its reason, one above the other | The name itself, half on production and half on the copy |
| Twelve frames | [sheet](media/slowlane.jpg) | [sheet](media/bygone.jpg) | [sheet](media/twinbase.jpg) |

## What was right from the start

The case, the picture and the world. They were decided in an hour, in words, before anything was drawn, and no later round touched them. In each film somebody could say the picture in one sentence, and it could not have been about another product.

So spend your first hour there. When the six lines are ordinary, no amount of movement saves the film.

## What was wrong, every time

| Said or seen | Cause | What mended it |
| --- | --- | --- |
| "Right, but too plain" | Correct words, one card, and nothing round them | The film's own picture, running off all four edges, in every frame |
| "I would like better color design" | An accent chosen because it was loud | Every colour read out of one photograph of the film, and the accent means one thing |
| "the motions were too stiff" | A list of scenes. Each was swapped for the next, 4 to 8 times in ten seconds, and every move started and stopped by itself | One stage, the table of changes, plain blocks first, and `flow`. After that the films cut hard once in ten seconds, or never |
| "try to get a flow without screens like this", about a page whose lines were half wiped away | Edges that uncovered words | Words that travel whole. No page, tile or card is half anything |
| Next to films people love, a sheet full of layouts: a table, a window, a card with numbers, a panel, a wall, each with small text | Every still was made to be different, so each got a design of its own | [One thing at every size](#the-same-film-with-less-in-it) |
| "slow and unstructured, they dont have good balance either", about all of them | Nobody had planned the time. Slowlane had nothing fast in it for 20 seconds, and Bygone for 28 | [A plan of fast and slow parts](rhythm.md), written before anything is cut. Slowlane and Bygone were cut again by one |
| "too jagged", about two films out of three | Thirty things that each flew their own way, moves that were too quick for 30 frames, and places rounded to whole pixels | [One sheet, a calmer hand, and 60 frames](parts.md#smooth) |
| A sentence that lost its first words and then said the opposite | Words that left one by one | The whole sentence leaves in one go |
| A hand on top of a title | A path from button to button | The hand goes through the gaps |
| Two pictures swapped in one frame, which a small sheet did not show | Looking at every eighth frame | `npm run motion -- <film> --changes`, and somebody else looking |

The quotes are the owner's. The rest was found by a second pair of eyes.

## How the rounds went

Slowlane has had fourteen cuts, Bygone seventeen and Twinbase eleven. The first whole cut had the idea. The next one or two were built again on one stage. Then came three or four rounds that were all alike: the film was drawn, somebody who had not made it looked at every change large, wrote down two to four faults with their frames and what should be there instead, and only those were mended.

Two things made that work. The list was short, so nothing good was broken on the way. And each fault said what will be there instead, because "smoother" is no instruction.

## The same film with less in it

Twinbase was built twice, for the same case and from the same photographs. [Cut 10](media/twinbase-cut10.jpg) meets every number of `npm run bar`, so no number shows this fault. [Cut 11](media/twinbase.jpg) tells the same with much less on the screen:

- **One card is the whole film.** A photograph, a name, a price. It stands in a row, alone, as large as half of the picture, in a wall, in two tables and in eight. Cut 10 had a table, a window, a pull request, a panel with numbers and two shelves, and the eye began again at each of them.
- **The place says what a label said.** Left is production and right is the copy, from the name to the end. So a sentence needs only two or three words: "It breaks here." "Not here."
- **The ground was changed because of the film beside it.** Bygone and cut 10 were near relatives: black, old furniture, one bright accent. Nobody had laid the two side by side. Look at the three sheets before you choose a ground and a subject, and leave what is already there.

It is one component, one card and one list of places for it: 300 lines, where cut 10 had more than 1,000.

Bygone had the same fault in its middle and met every number too. There [only things were taken out](../films/bygone/README.md#what-went-out-of-it): a heap of small papers became one row with one of them lit, and a window with three columns became a window with one file. Two things to take over from it:

- **A crowd has to be one thing many times.** A wall of goods is a picture. A heap of different papers is small text.
- **Put the thing in the window where it will be large.** Then the window only has to grow, and nothing flies.

Whether the two are the better films, the owner has not said.

## The numbers

In ten seconds of film, measured on their last cuts (`npm run bar`):

| | Slowlane | Bygone | Twinbase | Studied films, the middle one |
| --- | --- | --- | --- | --- |
| Hard cuts | 1.6 | 1.2 | 1.1 | 1.4 |
| Rests | 3.5 | 5.3 | 3.9 | |
| Frames in which nearly nothing moves | 35% | 36% | 34% | |
| The name comes at | 7.0 s | 8.3 s | 8.2 s | |
