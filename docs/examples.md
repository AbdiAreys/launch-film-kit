# Examples

Films for products that do not exist. They stand in for the references most people never bring: open the pictures, say what you would take as a principle, and put your own frames beside them. They differ on purpose. **None of them is a template.** A film that looks like one of these has failed
([taste](taste.md)).

```sh
npm run examples                                  # the list. --direction practical, --kind app, --taste nap
npm run examples -- --beside acme                 # your film above the nearest two, to choose between
npm run stills -- <example> every:4 --sheet 10    # read one closely, and its source beside it
```

| | For | Direction | Taste | Kind |
| --- | --- | --- | --- | --- |
| [Eel](#eel) | a night train and the page that shows you your night, invented | motion | one-line | service |
| [Hourfold](#hourfold) | An app that finds a meeting time across time zones. | motion | none | app |
| [Nodalong](#nodalong) | an app that finds the smoothest way to walk home with a pram, invented | practical | the real street, one sun | app |

## Eel

a night train and the page that shows you your night, invented **motion**, taste [one-line](tastes/one-line.md), 12 seconds. [Source](../films/eel).

**Take from it**

- Open inside the action and stand back: the first frame is four lit windows, so close that nobody sees it is a line, and the sentence comes in with the braking train (Picture.tsx, windows and CLOSE, frames 0 to 34).
- A rest has one thing in it that is not yet finished: the windows shut like eyes from the ends to the middle, and one stays awake until the line lies still (timing.ts, shut and last, frames 29 to 72).
- The product's own chart is one of the things the line becomes, with true facts on it, and a use of it runs from start to end (Picture.tsx, Timetable, and trip.ts, frames 90 to 193).
- Go into a thing by following something that already moves in it: the carriages run ahead, close up and are the line of the next place, so there is nothing new to bring in (Picture.tsx, train, frames 192 to 219).
- Write a name by running along it. A loop that grows from nothing is a lump until it is wider than the line. A line whose end runs through the letters is right on every frame, and it brings the last words with it (Picture.tsx, Morning, frames 246 to 298).

**Its own, never yours:** The train as one vermilion line, and the line as a sleeper under a blanket; Green, vermilion and pink that change places; The name eel written with one line on a road; Fall asleep here, wake up there.

## Hourfold

An app that finds a meeting time across time zones. **motion**, no named taste, 28 seconds. [Source](../films/hourfold).

**Take from it**

- One real material for the whole film, and here it is the product's own subject: the sky at each of the 24 hours. Nothing else needs a colour
- The answer has one sound, and it is used nowhere else
- The first shot breaks the headline with the product's one fact: "Your 9:00" is cut into six, and each piece slides to its own city
- Between two shots the pictures stay on the same pixels and only the camera changes
- The mark is folded from what we have been looking at all along

**Its own, never yours:** the drum of skies; the bands of hours; the outline that opens into the next hour; the lettering of six cities.

## Nodalong

an app that finds the smoothest way to walk home with a pram, invented **practical**, taste the real street, one sun, 14 seconds. [Source](../films/nodalong).

**Take from it**

- Photographed materials belong together when one sun lights them all: bake.mjs takes the colour and the relief of each and relights it once, so nothing needs a filter (every frame).
- Depth without 3D: each layer has a height in metres and one division gives its size, so a phone rushes up while the street hardly grows (walk.ts, seenAt, frames 58 to 108).
- One cause, three effects: the list of knocks shakes the bar, draws the line on the phone and is the drum part of the score (walk.ts, KNOCKS, frames 0 to 183).
- The product acts and the place obeys: the switch is pulled, the way on the map bends, the pram turns, the ground changes, in that order and without a cut (Phone.tsx and walk.ts, frames 130 to 200).
- The place is laid out from the timing: kerb, painted words and doormat are put where the pram is on a given frame, so nothing slides in and the end card is somewhere we arrive (Street.tsx, frames 183, 247 and 345).

**Its own, never yours:** The pram seen from above, with the yellow blanket, the coffee and the phone on a leather bar; Words painted on the road, first white on cobbles, then yellow on asphalt; A name printed on a doormat; Quick against Quiet.
