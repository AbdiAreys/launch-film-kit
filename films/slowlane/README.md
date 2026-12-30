# Slowlane

[Watch with sound](../../docs/media/slowlane-720p.mp4) · [twelve frames](../../docs/media/slowlane.jpg)

The example of a film about a product. 26.5 seconds, 120 beats a minute, for a tool that does not exist: it gives a new version of an app to one percent of its people first, and takes it back by itself when something breaks. [brief.md](brief.md) has the story and the decisions.

**It has not been judged yet.** The six cuts before it were calm and correct, and the owner of the kit called them "Right, but too plain". This one was made again round one picture, a road. Learn how it is built. Another product has another picture.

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

`Say`, `Cursor` and `quiet` come from [src/engine/product.tsx](../../src/engine/product.tsx).

## Frame by frame

Frames at 30 a second. A beat is 15. Learn the reason in the last column.

| Frames | What happens, exactly | Why it works |
| --- | --- | --- |
| 0 to 59 | Eight photographs, as large as the frame, change in place every half beat. The buttons of the app stay on them. "4,000,000 people" is there from the first frame, and "use your app" is added | Things people want, at once, and it is already the product's world. The words are the part that does not change |
| 60 to 104 | In 8 frames the last photograph shrinks into a phone, and the phone is one of many in the lanes of a road. In the middle stands the change that is to go out, and its three checks turn green one by one | Near to far in one move says "one of four million". While the card is read, the road goes on |
| 105 to 149 | A hand presses "Ship to everyone". Phones turn red from the button outwards and close up until nothing moves. "One bug." "Everyone has it." | The hand is the cause. For the first time in the film everything stands still, and that is what a jam is |
| 150 to 179 | A plain cut to the whole road, twenty lanes wide. The red runs through it from the middle in ten frames | The largest crowd of the film comes in one frame |
| 180 to 239 | One lane is pulled out, yellow, and becomes the whole frame. The name is painted on it like a word on a road | The product arrives as the thing that solves the picture, so nobody has to be told what it is |
| 240 to 314 | The window is put together on the lane in 20 frames. The camera goes in once. A hand presses 1%, then "Start rollout" | The whole product once, with true numbers in it, and then the one control |
| 315 to 389 | Yellow on the left with the words, the control four times as large on the right. 1% fills, then the rule is switched on | The words name what the hand does, while it does it |
| 390 to 434 | Back on the road: one yellow lane, slow, between two sentences and two fast lanes | The slow thing is in the middle, and the eye can compare |
| 435 to 554 | One phone from that lane, large. Beside it the errors, the people and the line of code. Payment fails, the number runs up, and after 30 frames, a second, everything is as before | The longest scene, because it is the reason to buy. Three things tell it at the same time, and they agree |
| 555 to 629 | 400 phones, no longer red, become smaller until all of them are one dot in a picture made of ten thousand | The number is seen and not read |
| 630 to 704 | The fixed version goes to 1, 5 and 25 percent and to everybody, one stop on each beat. Yellow spreads from the one dot over the picture like a sun | The same control and the same colour as before, now without a fault |
| 705 to 794 | The yellow is the lane, with traffic on both sides. The mark, the name, one line | The end is the picture of the film, whole and moving, and the words stand in it for two seconds |

## In numbers

Nearly nothing changes in 36% of its frames, and it rests four and a half times in ten seconds. In five films that software companies paid for, it was 47% to 69%, and three to five and a half times. While something moves, 28% of the picture moves at once, against 15% to 24% in four of them. The first six cuts had 11%.

It holds still a little less than those films do, and that is where the next cut could go.
