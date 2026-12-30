# Slowlane

[Watch with sound](../../docs/media/slowlane-720p.mp4) · [twelve frames](../../docs/media/slowlane.jpg)

The example of a film about a product. 26.5 seconds, 120 beats a minute, for a tool that does not exist: it gives a new version of an app to one percent of its people first, and takes it back by itself when something breaks. [brief.md](brief.md) has the story and the decisions.

The first six cuts were calm and correct, and the owner of the kit chose "Right, but too plain" for them. It was made again round one picture, a road, and of that cut they said "good conceptually, I would like better color design". This one has the new colours, and its scenes move into each other. **They have not judged it yet.** Learn how it is built. Another product has another picture.

## How it is built

| File | What is in it |
| --- | --- |
| [timing.ts](timing.ts) | Every frame number, with what happens there. Nearly all of them are on a beat or a half |
| [kit.tsx](kit.tsx) | The ground, the ink, the accent, the mark, and one customer's phone with its three versions: old, new, failed |
| [road.tsx](road.tsx) | The picture everything is made of. `Road` draws lanes of phones, `drive` moves a lane, `cars` lets it close up into a jam, `Paint` is the dashed line |
| [screen.tsx](screen.tsx) | The product: the window, its one control with four stops, graphs, the list of what people do right now, the change in the code |
| [Film.tsx](Film.tsx) | Nine scenes, one after the other. Each is a function of the frame |
| [dots.ts](dots.ts) | Ten thousand people as one photograph, a colour for each |
| [sound/make.py](sound/make.py) | One piece of music, made in code from the numbers in `timing.ts` |

`Say`, `Cursor` and `quiet` come from [src/engine/product.tsx](../../src/engine/product.tsx), and `go`, the move that every change is made with, from [src/engine/flow.ts](../../src/engine/flow.ts).

## Frame by frame

Frames at 30 a second. A beat is 15. Learn the reason in the last column.

| Frames | What happens, exactly | Why it works |
| --- | --- | --- |
| 0 to 59 | Eight photographs, as large as the frame, change in place every half beat. The buttons of the app stay on them. "4,000,000 people" is there from the first frame, and "use your app" is added | Things people want, at once, and it is already the product's world. The words are the part that does not change |
| 60 to 104 | In 8 frames the last photograph shrinks into a phone, and the phone is one of many in the lanes of a road. The change that is to go out already stands in that road, whole, when it comes into the frame | Near to far in one move says "one of four million". While the card is read, the road goes on |
| 105 to 149 | A hand presses "Ship to everyone". Phones turn red from the button outwards and close up until nothing moves. "One bug." "Everyone has it." | The hand is the cause. For the first time in the film everything stands still, and that is what a jam is |
| 150 to 179 | A plain cut to the whole road, twenty lanes wide. The red runs through it from the middle in ten frames | The largest crowd of the film comes in one frame |
| 180 to 239 | One lane is pulled out, apricot, and becomes the whole frame. The name is painted on it like a word on a road, and gets large with it | The product arrives as the thing that solves the picture, so nobody has to be told what it is |
| 240 to 314 | The road drives on, takes the name with it, and brings the window from below, complete. The camera goes in once. A hand presses 1%, then "Start rollout" | The whole product once, with true numbers in it, and then the one control |
| 315 to 389 | The window slides to the right and gets larger, and the words come in on its left side as part of the same move. 1% fills, then the rule is switched on | The words name what the hand does, while it does it |
| 390 to 434 | The ground under the words drives on with them, phones come behind, and it narrows to one slow lane between two sentences and two fast lanes | The slow thing is in the middle, and the eye can compare |
| 435 to 554 | The lane grows until one of its phones is large, and the traffic beside it leaves under it. Beside it the errors, the people and the line of code. Payment fails, the number runs up, and after 30 frames, a second, everything is as before | The longest scene, because it is the reason to buy. Three things tell it at the same time, and they agree |
| 555 to 629 | The lane opens to the right and the same phone gets smaller: it was one of 400. They heal from it outwards, and shrink until all of them are one dot in a picture made of ten thousand. Every dot round it is a sheet of phones too, until it is too small to see them | The number is seen and not read |
| 630 to 704 | The fixed version goes to 1, 5 and 25 percent and to everybody, one stop on each beat. Apricot spreads from the one dot over the picture like a sun, and the dots it leaves dark are the mark | The same control and the same colour as before, now without a fault |
| 705 to 794 | The field of dots opens until it is the lane, with traffic on both sides. The mark moves aside for the name, and one line follows | The end is the picture of the film, whole and moving, and the words stand in it for two seconds |

## In numbers

In ten seconds it has 1.1 hard cuts, and its cut before this one had 3. The middle one of 71 studied films has 1.4. Two are left on purpose, at 120 and at 150, where the film stops and where the crowd is seen. It rests 4.2 times in ten seconds, and nearly nothing changes in 29% of its frames, against 47% to 69% in five films that software companies paid for.

It still holds still less than those films do, and that is where the next cut could go.
