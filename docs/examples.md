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
| [Hourfold](#hourfold) | An app that finds a meeting time across time zones. | motion | none | app |
| [Setdown](#setdown) | A mat for a repairer's bench that draws round every part set down on it, invented | practical | nap | thing |
| [Teasel](#teasel) | A service that goes through a firm's payments overnight and finds the one that is wrong. | motion | nap | service |

## Hourfold

An app that finds a meeting time across time zones. **motion**, no named taste, 28 seconds. [Source](../films/hourfold).

**Take from it**

- One real material for the whole film, and here it is the product's own subject: the sky at each of the 24 hours. Nothing else needs a colour
- The answer has one sound, and it is used nowhere else
- The first shot breaks the headline with the product's one fact: "Your 9:00" is cut into six, and each piece slides to its own city
- Between two shots the pictures stay on the same pixels and only the camera changes
- The mark is folded from what we have been looking at all along

**Its own, never yours:** the drum of skies; the bands of hours; the outline that opens into the next hour; the lettering of six cities.

## Setdown

A mat for a repairer's bench that draws round every part set down on it, invented **practical**, taste [nap](tastes/nap.md), 17.6 seconds. [Source](../films/setdown).

**Take from it**

- Let the product be the ground: the mat is the stage, the screen and the place where the film speaks, so no word is laid on top (Mat.tsx, every frame)
- Look straight down when you draw a real object in code: from above, a flat drawing with one light, true parts and true shadows is not a cartoon (Parts.tsx, frames 0 to 76)
- Give a thing weight by leaving the ground: it rises, its shadow goes wide and soft, it comes down on its place, and nothing slides (poseOf in movement.ts, frames 74 to 171 and 196 to 336)
- Save the biggest change of the picture for the moment the product is needed: the whole mat turns dark in a ring from the one part that was forgotten (Film.tsx, frames 354 to 376)
- Take the tempo from the product: this watch ticks five times a second, so the film is at 150, and the tune stops one note short until the last screw is in (timing.ts and sound/score.json, frames 216 to 432)
- Let the words be made the way the product makes its own marks: this mat draws outlines, so it draws each letter and then fills it (Print in Mat.tsx, frames 31 to 60)

**Its own, never yours:** the bench mat that draws round things; the pocket watch, its nineteen parts and how they are laid out; the sentence with one screw left, and the mat that turns dark round it; the name Setdown, the pale paper on a dark blue bench.

## Teasel

A service that goes through a firm's payments overnight and finds the one that is wrong. **motion**, taste [nap](tastes/nap.md), 12 seconds. [Source](../films/teasel).

**Take from it**

- Build the ground from the thing the product counts: 63,360 payments are 63,360 marks, so the number on screen is true (CLOTH in product.tsx, frames 0 to 60)
- Let the product show its reason and not a message: a thread from each figure to its twin, and the threads cross where two are swapped (Slip.tsx, frames 143 to 200)
- Put a flat thing into its ground: the marks stand up against it, a few lean over its edge, and it leaves a print when it goes (nest in src/engine/lean.ts, frames 123 to 240)
- Change every word of a screen that an act makes untrue, in the same frames as the act: the figures, the line and the button turn over together (Roll in Slip.tsx, frames 184 to 198)
- Keep one change of light for the end and let it say the promise: the light crosses the cloth, night becomes morning, and nothing else moves (Film.tsx, frames 270 to 306)

**Its own, never yours:** the green cloth that is combed; the coral mark that will not lie down and opens into a slip; the crossed threads between two rows of figures; the name Teasel and the morning that turns it dark on bright.
