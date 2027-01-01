# Slowlane

[Watch with sound](../../docs/media/slowlane-720p.mp4) · [twelve frames](../../docs/media/slowlane.jpg)

The example of a film about a product. 25.5 seconds, 120 beats a minute, for a tool that does not exist: it gives a new version of an app to one percent of its people first, and takes it back by itself when something breaks. [brief.md](brief.md) has the story, the decisions and the plan.

The first six cuts were calm and correct, and the owner of the kit chose "Right, but too plain" for them. It was made again round one picture, a road, and of that cut they said "good conceptually, I would like better color design", and of the next "I like slowlane". Then, of all the films here: "slow and unstructured, they dont have good balance either". Measured, nothing in this one was fast for 20 seconds. This cut has [a plan of fast and slow parts](../../docs/rhythm.md): `5 4 1 4 3 2 2 3 4 5 1 5 2`. **They have not judged it yet.** Learn how it is built. Another product has another picture.

## How it is built

| File | What is in it |
| --- | --- |
| [timing.ts](timing.ts) | Every frame number, with what happens there. Nearly all of them are on a beat or a half |
| [kit.tsx](kit.tsx) | The ground, the ink, the accent, the mark, and one customer's phone with its three versions: old, new, failed |
| [road.tsx](road.tsx) | The picture everything is made of. `Road` draws lanes of phones, `drive` moves a lane, `cars` lets it close up into a jam, `Paint` is the dashed line |
| [screen.tsx](screen.tsx) | The product: the window, its one control with four stops, graphs, the list of what people do right now, the change in the code |
| [Film.tsx](Film.tsx) | Ten scenes, one after the other. Each is a function of the frame |
| [dots.ts](dots.ts) | Ten thousand people as one photograph, a colour for each |
| [sound/track.json](sound/track.json) | The song, by a real artist, and in `conform.json` the bar it begins with. Its drums leave where the traffic stops and come back on the peak |

`Say`, `Cursor` and `quiet` come from [src/engine/product.tsx](../../src/engine/product.tsx), and `go`, the move that every change is made with, from [src/engine/flow.ts](../../src/engine/flow.ts).

## Frame by frame

Frames at 30 a second. A beat is 15. Learn the reason in the last column.

| Frames | What happens, exactly | Why it works |
| --- | --- | --- |
| 0 to 62 | Eight places to stay, as large as the frame: a beat, half a beat, a quarter, then four frames each, and the last one stands for a whole beat. The buttons of the app stay on their pixels. "4,000,000 people" is there from the first frame, and "use your app" is added | Things people want, at once, and it is already the product's world. It gets faster, so one waits for where it ends |
| 63 to 119 | In 8 frames the last photograph shrinks into a phone, and the phone is one of many in the lanes of a road. A hand presses "Ship to everyone", and phones turn red from the button outwards | Near to far in one move says "one of four million". The hand is the cause |
| 120 to 164 | The window is gone in one frame, and nothing moves any more. "One bug." "Everyone has it." The drums have left the music too | The first rest stands right beside the storm. That is what a jam is |
| 165 to 194 | Four steps back, one on each half beat, until the whole road is seen, and all of it is red | Each step does most of its way in one frame. Equal steps count: how many more? |
| 195 to 235 | One lane is pulled out, apricot, and becomes the whole frame, with the name painted on it like a word on a road | The product arrives as the thing that solves the picture, so nobody has to be told what it is |
| 236 to 352 | The road drives on, takes the name with it, and brings the window from below, complete. The camera goes in once. A hand presses 1%, then "Start rollout", then the rule, and the words beside it name what it does | The calmest stretch has the product. Four seconds, three presses, one control |
| 353 to 404 | The ground under the words drives on with them, phones come behind, and it narrows to one slow lane between two sentences and two fast lanes | The slow thing is in the middle, and the eye can compare |
| 405 to 488 | The lane grows until one of its phones is large. Payment fails, the number runs up, and after 30 frames, a second, everything is as before | The reason to buy. The person, the number and the line of code tell it at the same time, and they agree |
| 489 to 524 | The same phone gets smaller: it was one of 400. They heal from it outwards, and in three steps all of them are one dot in a picture made of ten thousand. Every dot round it is a sheet of phones too, until it is too small to see them | The number is seen and not read. The fastest stretch ends in the longest rest |
| 525 to 599 | "400 people saw it. Not 4,000,000." Then version 49 is ready, and the picture opens | Two seconds and a half for the sentence that sells it |
| 600 to 629 | 1%, 5%, 25%, Everybody, one on each half beat. Apricot spreads from the one dot over the picture like a sun until the frame is empty but for the word | The same four stops as in the product, now without a fault. The drums are back on the first of them |
| 630 to 659 | The first second again: seven places, four frames each, and each of them says "Booked". "Everybody" stands on its pixels | The end answers the beginning. Nothing in the film is larger |
| 660 to 764 | One cut to an empty apricot frame with the name, on the place of the word. It stands alone for a beat, gives way, and traffic comes up on both sides | From the fullest frame to the emptiest. Then the picture of the film, whole and moving, and the words stand in it for two seconds |

## In numbers

Its longest stretch with nothing fast in it takes 7 seconds, and took 20 in the cut before. Five times the speed changes by two steps or more. 27% of it is mostly interface. `npm run pace -- slowlane` lays the plan beside what really moves: the first and the last storm are made of cuts, so they measure a little calmer than they look.
