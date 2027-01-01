# Bygone

[Watch with sound](../../docs/media/bygone-720p.mp4) · [twelve frames](../../docs/media/bygone.jpg)

The second example of a film about a product. 24.5 seconds, 120 beats a minute, for a tool that does not exist: it knows why every line of your code is the way it is, and says so before you delete one. [brief.md](brief.md) has the story and the decisions.

The film follows one line, `await sleep(2000)`. Somebody deletes it because it looks useless, and a shop in Oslo can sell nothing for three hours. The product finds the letter from the bank that explains it. When somebody wants to delete the line again, it is kept.

The idea was there in the first cuts, and the owner of the kit said of the fourth that "the motions were too stiff". It was made again as one stage, and they called that cut "definitely more fluid". Then they called two of three films "too jagged", and the things that flew to their lines one by one became one sheet. In the twelfth cut the middle got less on the screen: [what went](#what-went-out-of-it). Of all the films together they said "slow and unstructured, they dont have good balance either", so this one was planned again, by [its rhythm](brief.md#the-rhythm). This is the sixteenth cut, and **they have not judged it yet.**

## How it is built

Learn two things from it.

**One stage.** Nothing is swapped for the next scene. The bar with the line of code is one thing for the whole film: it is a telephone, then the line, then the upper half of the logo, and at the end the telephone again. [How one picture becomes the next](brief.md#how-one-picture-becomes-the-next) lists the thirteen large changes, with what stays on screen in each. [stage.tsx](stage.tsx) draws every thing from the frame it first comes in until it has become something else, and one function of the frame says where it is, over the whole film. `flow` hands the speed of one move on to the next, so a thing that is still moving can already turn to where it goes next.

**A plan of fast and slow parts.** The paces are `5 2 5 1 3 2 5 1 3 2 5 2`. Each of the four fast parts is one idea that gets quicker. Three of them go by a count (one, two, four, eight, all), and one is a row of papers that runs. After it stands one sentence, or one letter, or the name. The fast parts are fast because much of the picture changes, not because many different things fly.

| File | What is in it |
| --- | --- |
| [timing.ts](timing.ts) | Every frame number, with what happens there. The frame of an event is the one on which its movement is fastest |
| [stage.tsx](stage.tsx) | The whole film. `white` and `orange` are the places of the two bars, from the first line to the mark in the window. Then the window, its one control, the answer, the end, and one hand for all of it |
| [cells.tsx](cells.tsx) | The shop as one sheet: the count at the start, how it is lifted off the file, opens round the telephone and goes dark, and how it comes up again at the end. Then the file under it, and the reasons that come from behind the things |
| [past.ts](past.ts) | The run through ten years: the 55 papers in their order, each with its day, and how fast the row goes on each frame |
| [docs.tsx](docs.tsx) | The four papers: an order, a review, a ticket and the bank's letter, each with as few words as it needs |
| [scenes.tsx](scenes.tsx) | What stands round the line: the keyboard, the strip with the years, and the shop as its customers see it |
| [screen.tsx](screen.tsx) | The product's window: its place, its head, and the ten years at its foot. The code in it belongs to the stage |
| [lines.ts](lines.ts) | The old file, line by line, and the reason behind every thing |
| [parts.tsx](parts.tsx) | Where line 214 stands when it is large. It is always the same place, so the eye does not have to look for it |
| [kit.tsx](kit.tsx) | Colours, letters, the shape of the bar, the mark, the hand, the small words "Buy", "Paid" and "Failed", and the eighteen things. `wholeAt` is how a name comes: whole, with the last fiftieth of its size still to go |
| [sound/track.json](sound/track.json) | The song, by a real artist, and in `conform.json` the bar it begins with |
| [sound/sfx-plan.json](sound/sfx-plan.json) | No effects, by the wish of the owner ([why](../../docs/craft-sound.md#no-effects-unless-they-ask)) |

`flow`, `flowBox` and `go` come from [src/engine/flow.ts](../../src/engine/flow.ts). The film has a `Cursor` of its own, because its hand has a darker shadow than the one in [product.tsx](../../src/engine/product.tsx).

## Frame by frame

Frames at 30 a second. A beat is 15. Learn the reason in the last column.

| Frames | What happens, exactly | Why it works |
| --- | --- | --- |
| 0 to 53 | The shop is dark, and so near that one telephone fills the middle. On 7 somebody buys it: it has its colour, and "Buy" is "Paid". Then there are two, four, eight, sixteen and thirty-two, on 19, 28, 35, 41 and 45, and with each of them the view takes a step back | A count that gets quicker is the simplest kind of speed: one rule, and everybody knows at once how it goes on. It shows what the code is for before there is any code |
| 54 to 79 | The shop is lifted off as one sheet, and an old file lies under it. One thing does not go along: the orange telephone. It gets flat on its place, draws back to the right, and leaves line 214 behind it | One move for a hundred things, and one thing that goes against it. So everybody looks at the one that matters |
| 80 to 119 | A hand picks line 214. The line grows until it fills the width, its neighbours make room, and a keyboard comes up. On 100 "Looks useless." is there | The case is named, and everything else goes dim. The viewer would delete it too |
| 120 to 133 | Delete is pressed, and the line goes letter by letter from its end. The sentence goes in one go | The bar always ends where the letters end, so it is never white and empty |
| 134 to 156 | What is left of the bar is the orange telephone. Round it a window opens with the shop in it, and is the frame by 145. The light goes out from the telephone outwards, by the same count as it came, and "Paid" turns into "Failed" | The line was an order all the time, and nobody had to say it. The loss is the first scene backwards, in a quarter of its time |
| 157 to 204 | The shop parts, and in the gap stands "Nobody in Oslo can pay." Nothing else moves for a second and a half | After the fastest part comes the stillest one, and the sentence gets its room from the picture |
| 205 to 224 | The telephone has its colour again. The two halves of the shop go all the way up and down, and the file is behind them. The telephone gets wider, and on 215 it is the white line, whole | The same sheet as at the start, so the eye knows it already and it can go faster |
| 225 to 238 | "It had a reason." comes down from behind the line, on an orange bar | The product's whole idea in one move: under a line there is a reason |
| 239 to 275 | The two bars draw together and grow taller. More lines appear in the white one, and their reasons in the orange one. It is a B. When it has left the right half of the frame, on 248, the name stands there whole, and on the next beat "Knows why every line is there." | The logo is made of the story, so nobody has to be told what it means |
| 276 to 314 | The mark shrinks to the corner of a window that comes out from behind it: one file of code, and at its foot ten years. Behind it stands the shop. A hand chooses line 214, and an orange "Why?" comes out from behind its end | The whole product, with nothing in it that the film does not use. Then the one control, in the one colour |
| 315 to 340 | The window grows until its edges are outside. The line grows on the place where it was, and the others only make room. "Why?" is pressed | The line stood in the window on the height on which it is large later. So nothing has to fly, and the eye stays on it |
| 341 to 389 | The line gets small and is the label with the year, and ten years run past over it in one row: what was sold, what broke, what somebody asked in a review, what a letter said. It gets quicker until 370, and brakes on 14 March 2021: "Nobody can pay". That one keeps its light for half a second | One cause, the press, and one direction. Nobody can read 55 papers, and nobody has to: it is the amount that is shown. The stop is on the day the viewer has just seen |
| 390 to 426 | It runs on to November 2019 and stops at a letter from the bank. The letter comes nearer until it is the ground | The second run is shorter than the first, because the rule is known |
| 427 to 472 | Two of its lines are marked in orange, each on a beat | After the run it is quiet. There is time to read |
| 473 to 533 | The second line lifts off the letter and is the answer. "two seconds" stays, and the words round it change. The white line it answers comes in above it. The letter gets small in the middle, and on 495 the orange telephone, "Paid, but it never came.", and Ingrid Moe, who still works here, stand beside it. "Ask her" becomes "Yes, still needed." | The answer is seen to come out of the source, so it is believed. Under it are three things: what broke, who says so, and somebody to ask |
| 534 to 592 | The answer and the three things fall out of the frame as one sheet, and the line grows back to its old place, over the keyboard. Delete is pressed once. On that key "1,204 payments failed last time." comes down from behind it, and the letter comes back. Under it: who deleted it, and "Keep it" | The first scene once more, with the product in it. The difference is what one buys |
| 593 to 614 | The upper edge of a dark shop has come up under the note. A press on "Keep it" lights it, and it goes on up over the note, the warning and the line until it is the frame. "Paid" spreads from the button | It waited there while somebody decided. The hand is the cause of the light |
| 615 to 659 | From behind the orange telephone comes its reason, then two more, then four, by the count of the beginning, until every thing has one. On 645 they grow together and all of the frame is orange | One line had a reason. Now all of them have one. It is the first scene again, so the film gets louder without a new idea |
| 660 to 734 | In one cut five of the reasons are left, as large as the frame, and the one of this film is black. The orange closes into the lower half of the mark and takes them along. The telephone behind it is the upper half. On 682 the name is there, whole, and on 690 "Every line has a reason." | It ends on the thing it began with. Then it holds, and the words stand for a second and a half |

## What went out of it

Cut 11 met every number of `npm run bar`, and beside films people love its middle was a heap. These went, and nothing came in their place:

- **The heap of papers behind each stop,** small, dark, one over the other. Now there is one row, all of about one height, on black.
- **Two of the three columns of the window:** a list of files, four counters, four questions that somebody else had asked. It was on the screen for one second.
- **Two of five cards under the answer,** and the five names over them.
- Many of the words on the papers. The review has three lines of code where it had five.

In the thirteenth cut three more went: the stop in the review of 2024, the three questions that opened under "Why?", and the last change of picture, in which the telephone slid over a toy car.

A crowd is good when it is one thing many times, like the wall of the shop or the row of papers. It is a heap when each thing in it wants to be read.

## In numbers

Measured on the seventeenth cut with `npm run pace` and `npm run bar`. In the fast parts 6.7%, 7.2%, 23.2% and 7.9% of the picture change in a thirtieth of a second, in the two parts that rest 0.5% and 3.9%. Two parts are not what was planned: the letter moves more than a rest should while it comes near, and the last part moves less than its pace.

It rests 5.3 times in ten seconds, and nearly nothing changes in 36.1% of its frames, where the twelfth cut had 31%, and five films that software companies paid for have 47% to 69%. The longest still is 1.3 seconds.

The program counts three hard cuts. None is one from a scene to the next: on 7 the first telephone gets its light, on 495 two cards stand beside the letter, and on 660 five of all the reasons are left.
