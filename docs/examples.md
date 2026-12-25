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
| [Greylag](#greylag) | A small iron for the one good shirt in a suitcase. | practical | none | thing |
| [Hourfold](#hourfold) | An app that finds a meeting time across time zones. | motion | none | app |
| [Noonward](#noonward) | A calendar that moves the week's meetings before noon. | motion | low-sun | app |

## Greylag

A small iron for the one good shirt in a suitcase. **practical**, no named taste, 14 seconds. [Source](../films/greylag).

**Take from it**

- The words are made of the product's problem and get well with it: a stripe of the shirt turns into writing, and it can only be read easily where the iron has been (cloth.ts and ROWS in place.ts, frames 0 to 176)
- Before and after share one frame, and the product is the line between them. The change happens under the sole, so nobody sees a switch (creasedAt in place.ts, frames 45 to 182)
- The place is measured in millimetres. A shirt button is 11 across and the iron 150 long, so the size is right in every shot without tuning, and the camera is one view with a turn in it (viewAt in place.ts, frames 204 to 244)
- A drawn object belongs because it obeys the scene: one light from the top left for cloth, enamel and cork, a shadow that goes further away when the iron is lifted, steam from under its edge (Iron.tsx, frames 317 to 375)
- The name is found, not shown: the product does its job once more, on the label in the collar, and moves away from it (Label in Shirt.tsx, frames 339 to 375). The turns of the iron fall on the beats of the tune (whole.turn in timing.ts)
- Crumpled cotton is a net of long ridges that meet in points, not noise, and the stripes move with its height and never with its slope: that bends a letter and cannot tear it (crumple in cloth.ts, frames 5 to 60)

**Its own, never yours:** stripes that turn into writing, and a name on a label in a collar; the striped shirt with a white collar on a pink towel; the grey iron with an orange nose, and the goose in its name.

## Hourfold

An app that finds a meeting time across time zones. **motion**, no named taste, 28 seconds. [Source](../films/hourfold).

**Take from it**

- One real material for the whole film, and here it is the product's own subject: the sky at each of the 24 hours. Nothing else needs a colour
- The answer has one sound, and it is used nowhere else
- The first shot breaks the headline with the product's one fact: "Your 9:00" is cut into six, and each piece slides to its own city
- Between two shots the pictures stay on the same pixels and only the camera changes
- The mark is folded from what we have been looking at all along

**Its own, never yours:** the drum of skies; the bands of hours; the outline that opens into the next hour; the lettering of six cities.

## Noonward

A calendar that moves the week's meetings before noon. **motion**, taste [low-sun](tastes/low-sun.md), 10 seconds. [Source](../films/noonward).

**Take from it**

- A picture can be a measurement: the meeting is half an hour long, and its shadow ends on 4:40 because the height was solved for that line (LATE and BACK_AT in week.ts, frames 0 to 60)
- One cause moves everything. The key is pressed, the sun climbs, and fourteen shadows, the colour of the page and the echo of the guitar all answer it (sunAt in week.ts and the ride in score.json, frames 141 to 187)
- The first line is light, not ink: it falls through a wall we never see and folds away when the sun moves. It is one third of the frame high, because light is slower to read than ink (wallAt in week.ts, frames 68 to 165)
- The name is already in the sentence before it. "Nothing after" leaves, "noon" stays where it is, and "ward" lands beside it, so there is no empty second between the product and its name (platesAt in week.ts, frames 187 to 259)
- The pointer stops beside the words on the key and stays low over the page. When it hung high, its shadow looked like a second pointer (pointerAt in week.ts, frames 110 to 166)

**Its own, never yours:** the week whose shadows show what meetings cost; noon as the hour without a shadow; the yellow half hour that becomes the mark; a name that grows out of the word noon.
