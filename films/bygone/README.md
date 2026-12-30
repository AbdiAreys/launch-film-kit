# Bygone

[Watch with sound](../../docs/media/bygone-720p.mp4) · [twelve frames](../../docs/media/bygone.jpg)

The second example of a film about a product. 28 seconds, 120 beats a minute, for a tool that does not exist: it knows why every line of your code is the way it is, and says so before you delete one. [brief.md](brief.md) has the story and the decisions.

The film follows one line, `await sleep(2000)`. Somebody deletes it because it looks useless, and a shop in Oslo can sell nothing for three hours. The product finds the letter from the bank that explains it. When somebody wants to delete the line again, it is kept.

The idea was there in the first cuts, and the owner of the kit said of the fourth that "the motions were too stiff". It was made again as one stage, and they called that cut "definitely more fluid". Then they called two of three films "too jagged", and the things that flew to their lines one by one became one sheet. This is the twelfth cut, and **they have not judged it yet.** In it the middle has less on the screen: [what went](#what-went-out-of-it).

## How it is built

Learn this from it: there is **one stage**, and nothing is swapped for the next scene. The bar with the line of code is one thing for the whole film. It is a telephone, then the line, then the upper half of the logo, and at the end an alarm clock.

[How one picture becomes the next](brief.md#how-one-picture-becomes-the-next) lists the twelve large changes, with what stays on screen in each. [stage.tsx](stage.tsx) draws every thing from the frame it first comes in until it has become something else, and one function of the frame says where it is, over the whole film. `flow` hands the speed of one move on to the next, so a thing that is still moving can already turn to where it goes next.

| File | What is in it |
| --- | --- |
| [timing.ts](timing.ts) | Every frame number, with what happens there. The frame of an event is the one on which its movement is fastest |
| [stage.tsx](stage.tsx) | The whole film. `white` and `orange` are the places of the two bars, from the first line to the mark in the window. Then the window, the question, the answer, the end, and one hand for all of it |
| [cells.tsx](cells.tsx) | The shop as one sheet: `PartOne` lifts it off the file, opens it round the telephone and parts it, and `PartTwo` brings it up again at the end. Then the file under it, and the reasons that come from behind the things |
| [scenes.tsx](scenes.tsx) | What stands round the line: the keyboard, the plan of the wall, the row of papers, the strip with the years, the shop |
| [docs.tsx](docs.tsx) | The four papers: an order, a review, a ticket and the bank's letter, each with as few words as it needs |
| [screen.tsx](screen.tsx) | The product's window: its place, its head, and the ten years at its foot. The code in it belongs to the stage |
| [lines.ts](lines.ts) | The old file, line by line, and the reason behind every thing |
| [parts.tsx](parts.tsx) | Where line 214 stands when it is large. It is always the same place, so the eye does not have to look for it |
| [kit.tsx](kit.tsx) | Colours, letters, the shape of the bar, the mark, the hand, and the eighteen things. `Say` shows a word whole or not at all |
| [sound/make.py](sound/make.py) | One piece of music, made in code from the numbers in `timing.ts` |
| [sound/sfx-plan.json](sound/sfx-plan.json) | No effects, by the wish of the owner ([nothing strikes](../../docs/craft-sound.md#nothing-strikes)) |

`flow`, `flowBox` and `go` come from [src/engine/flow.ts](../../src/engine/flow.ts). The film has a `Say` and a `Cursor` of its own, because its words never fade and its hand has a darker shadow than the one in [product.tsx](../../src/engine/product.tsx).

## Frame by frame

Frames at 30 a second. A beat is 15. Learn the reason in the last column.

| Frames | What happens, exactly | Why it works |
| --- | --- | --- |
| 0 to 24 | A wall of old things in three sizes runs off all four edges. Under each stands who bought it and "Paid". Now and then something is sold and the next thing takes its place | A full and colourful first frame, and it shows what the code is for before there is any code |
| 25 to 51 | The shop is lifted off as one sheet, and an old file lies under it. One thing does not go along: the orange telephone. It gets flat on its place, draws back to the right, and leaves line 214 behind it | One move for a hundred things, and one thing that goes against it. So everybody looks at the one that matters |
| 52 to 89 | A hand picks line 214 and a white bar grows over it, letter by letter. The line grows until it fills the width, its neighbours make room, and a keyboard comes up. "Looks useless." | The case is named, and everything else goes dim. The viewer would delete it too |
| 90 to 104 | Delete is pressed. The line goes letter by letter from its end, and takes the sentence with it | The bar always ends where the letters end, so it is never white and empty |
| 105 to 134 | What is left of the bar is the orange telephone. Round it a window opens with the shop in it, and grows until it is the frame. People buy | The line was an order all the time, and nobody had to say it |
| 135 to 174 | The light goes out from the left. "Failed" stands under every thing, and now and then one says "Trying" and has its colour back for a moment. The upper half of the wall moves up, and in the gap stands "Nobody in Oslo can pay." | The cost of the mistake is seen on the same wall that was full of colour. The sentence gets its room from the picture |
| 175 to 194 | The two halves of the wall go all the way up and down, and the file is behind them. The telephone stays, gets wider, and on frame 189 it is the white line again, whole | The same sheet as at the start, so the eye knows it already and it can go faster |
| 195 to 224 | "It had a reason." comes down from behind the line, on an orange bar | The product's whole idea in one move: under a line there is a reason |
| 225 to 264 | The two bars draw together and grow taller. More lines appear in the white one, and their reasons in the orange one. It is a B. The name comes letter by letter, and then "Knows why every line is there." | The logo is made of the story, so nobody has to be told what it means |
| 265 to 299 | The mark shrinks to the corner of a window that comes out from behind it: one file of code, and at its foot ten years. Behind it stands the shop. A hand chooses line 214, and an orange "Why?" comes out from behind its end | The whole product, with nothing in it that the film does not use. Then the one control, in the one colour |
| 300 to 344 | The window grows until its edges are outside. The line grows on the place where it was, and the others only make room. A press on "Why?" opens three questions, and "Why is it here?" is chosen | The line stood in the window on the height on which it is large later. So nothing has to fly, and the eye stays on it |
| 345 to 438 | The line lies down in a review of 2024: "Why do we sleep here?" "No idea. Do not touch it." It is one paper in a row of them, and only the one in the middle has all of its light. The question has become the label with the year. The hand pulls it to 2021, the row runs along, and there is the ticket "Nobody can pay". One more click, on 2019 | The hand causes every step, and the row runs exactly as fast as the hand pulls. Between the three papers lie orders with their photographs, so ten years go by in colour |
| 439 to 494 | The letter from the bank comes so near, in front of the years, that it is the ground. Two of its sentences are marked in orange | After the run it is quiet. There is time to read |
| 495 to 575 | The second sentence lifts off the letter and is the answer. "two seconds" stays, and the words round it change. The white line it answers comes in above it. The letter gets small in the middle, and from behind it come the orange telephone, "Paid, but it never came.", and Ingrid Moe, who still works here. "Ask her" becomes "Yes, still needed." | The answer is seen to come out of the source, so it is believed. Under it are three things: what broke, who says so, and somebody to ask |
| 576 to 629 | The three drop out of the frame. The line grows back over the answer. "Looks useless." again, and delete again. After a few letters "1,204 payments failed last time." comes down from behind it, and the letters come back. Under it: who deleted it, and "Keep it" | The first scene once more, with the product in it. The difference is what one buys |
| 630 to 689 | The upper edge of a dark shop has come up under the note. A press on "Keep it" lights it, and it goes on up over the note, the warning and the line until it is the frame. "Paid" spreads from the button | It waited there while somebody decided. The hand is the cause of the light |
| 690 to 742 | From behind the orange telephone comes its reason, and then from behind every other thing, outwards. They grow together until all of the frame is orange | One line had a reason. Now all of them have one, and the film gets louder without a new idea |
| 743 to 839 | The words go, and the orange closes into the lower half of the mark. The shop behind it is the upper half. Five of the reasons are there again as a list, line after line. "Bygone", "Every line has a reason." On 795 the orange telephone slides over the toy car, and its reason is chosen under it | It ends on the case it began with. Then it holds, and the words stand for two seconds |

## What went out of it

Cut 11 met every number of `npm run bar`, and beside films people love its middle was a heap. These went, and nothing came in their place:

- **The heap of papers behind each stop,** small, dark, one over the other. Now there is one row with nine papers in it, all of about one height, on black.
- **Two of the three columns of the window:** a list of files, four counters, four questions that somebody else had asked. It was on the screen for one second.
- **Two of five cards under the answer,** and the five names over them.
- Many of the words on the papers. The review has three lines of code where it had five.

A crowd is good when it is one thing many times, like the wall of the shop. It is a heap when each thing in it wants to be read.

## In numbers

It has no hard cut at all. The cut that was too stiff had 4.5 of them in ten seconds, and the middle one of 71 studied films has 1.4. Of the large changes in that older cut 37% travelled from one picture to the next, and here all of them do.

It rests 5.4 times in ten seconds, and nearly nothing changes in 31% of its frames, against 47% to 69% in five films that software companies paid for. The longest rest is 0.7 seconds.

So it holds still less than those films do, and that is where the next cut could go.
