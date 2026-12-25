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
| [Douse](#douse) | A weighted lid for your phone, so that the evening is yours. Invented. | surreal | one impossible rule, kept by everything in the frame | thing |
| [Hourfold](#hourfold) | An app that finds a meeting time across time zones. | motion | none | app |
| [Lowroad](#lowroad) | A walking app that finds the way with the least noise. Invented. | motion | relief | app |

## Douse

A weighted lid for your phone, so that the evening is yours. Invented. **surreal**, taste one impossible rule, kept by everything in the frame, 16 seconds. [Source](../films/douse).

**Take from it**

- One rule is the whole film: attention has weight. The cloth, the page, the letters, the pencil, the camera and in the end the product itself obey it, and all of them ask the same function (bend.ts, state.ts, frames 0 to 264).
- The product arrives because of the problem. Nobody puts the lid on: the phone pulls at everything, so it pulls its own lid shut (lidAt in state.ts, frames 210 to 240).
- The ground is a scale. A checked cloth is a normal thing to have on a table, and it is also the grid that shows how hard the pull is (paint.ts, frames 84 to 240).
- The words are the before and the after. The page says one line over and over, loses it letter by letter, and comes back as a story (drawLetters in page.ts, frames 98 to 280).
- Pages that turn, drawn flat: 44 strips, each at its own angle, lit by the same lamp as the page they land on (drawLeaves in page.ts, frames 345 to 414).

**Its own, never yours:** The table that sinks round a phone, and the checked cloth that shows it; The line 'You have read this line before.' and the story of the tide; The red lid with the beech knob, and its name.

## Hourfold

An app that finds a meeting time across time zones. **motion**, no named taste, 28 seconds. [Source](../films/hourfold).

**Take from it**

- One real material for the whole film, and here it is the product's own subject: the sky at each of the 24 hours. Nothing else needs a colour
- The answer has one sound, and it is used nowhere else
- The first shot breaks the headline with the product's one fact: "Your 9:00" is cut into six, and each piece slides to its own city
- Between two shots the pictures stay on the same pixels and only the camera changes
- The mark is folded from what we have been looking at all along

**Its own, never yours:** the drum of skies; the bands of hours; the outline that opens into the next hour; the lettering of six cities.

## Lowroad

A walking app that finds the way with the least noise. Invented. **motion**, taste [relief](tastes/relief.md), 12 seconds. [Source](../films/lowroad).

**Take from it**

- The ground is the product's own numbers. How loud the town is at 8:40 is the height of the land, and the picture, the walk, the chart and the figures are all read from that one function (town in city.ts, frames 0 to 150).
- One pull changes both sides at once. The line goes down in the app and the walk slides off the hills in the town, because both are the same number (wayAt and section in city.ts, frames 81 to 120).
- The app is not laid over the picture. The land levels itself, then rises from its middle as a shelf, and the interface is printed on the top layer (sceneAt in Film.tsx, frames 36 to 68).
- A line carries the join. The first letter opens along the footpath while the path is still bent, and both are pulled straight together, so the eye never lets go of it (besideOf in Film.tsx, frames 209 to 243).
- The end is the promise kept and not a card that stands still: the hills round the name go down through every colour until they are green (frames 285 to 315).

**Its own, never yours:** Noise as hills in red, quiet as valleys in green, and the twelve inks; The walk that is pulled off the hills; The name as a valley, with the footpath as the stem of its first letter.
