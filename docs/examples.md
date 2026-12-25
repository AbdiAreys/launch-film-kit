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
- Look straight down when you draw a real object in code: from above, a flat drawing with one light, true parts and true shadows is not a cartoon (Parts.tsx, frames 0 to 48)
- Give a thing weight by leaving the ground: it rises, its shadow goes wide and soft, it comes down on its place, and nothing slides (poseOf in movement.ts, frames 56 to 126 and 208 to 330)
- Save the biggest change of the picture for the moment the product is needed: the whole mat turns dark in a ring from the one part that was forgotten (Film.tsx, frames 354 to 376)
- Take the tempo from the product: this watch ticks five times a second, so the film is at 150, and the tune stops one note short until the last screw is in (timing.ts and sound/score.json, frames 228 to 432)

**Its own, never yours:** the bench mat that draws round things; the pocket watch, its nineteen parts and how they are laid out; the sentence with one screw left, and the mat that turns dark round it; the name Setdown, the pale paper on a dark blue bench.
