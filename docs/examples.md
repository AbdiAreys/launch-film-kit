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
| [Farsill](#farsill) | A service that plays live sound from far-away places, to fall asleep to. | surreal, tech | collage | service |
| [Hourfold](#hourfold) | An app that finds a meeting time across time zones. | motion | none | app |

## Farsill

A service that plays live sound from far-away places, to fall asleep to. **surreal, tech**, taste collage, 20 seconds. [Source](../films/farsill).

**Take from it**

- The interface is made of what the scene already has: the panes of a painted window are the choices and the board between them is the status line. The bars were measured once and everything is placed on them (room.ts, Window.tsx, frames 120 to 205)
- One impossible rule, kept to the end: what the product plays fills the room. Each press in the window changes the floor, so every surreal picture is the product doing its job (Floor.tsx, frames 204 to 244 and 390 to 430)
- Things change where nobody is looking, or by their own shape: the storm comes in behind the camera's draw back, and it leaves through its own eye (Floor.tsx, `mask`)
- Footage needs no bending when it was taken at the angle at which we see a floor: a sea from the beach and a hurricane from orbit both lie in a room as they are, each in its own clean colour (Floor.tsx, frames 46 and 260)
- The last picture was there all along: the same wall, on the same pixels, and only the camera goes back. The hole in the music comes first (camera.ts, sound/score.json, frames 390 to 540)

**Its own, never yours:** the painted room with a window as the interface; a sea or a storm for a floor; the wall that stands alone on the Moon with the Earth in its window; "Or to nothing at all".

## Hourfold

An app that finds a meeting time across time zones. **motion**, no named taste, 28 seconds. [Source](../films/hourfold).

**Take from it**

- One real material for the whole film, and here it is the product's own subject: the sky at each of the 24 hours. Nothing else needs a colour
- The answer has one sound, and it is used nowhere else
- The first shot breaks the headline with the product's one fact: "Your 9:00" is cut into six, and each piece slides to its own city
- Between two shots the pictures stay on the same pixels and only the camera changes
- The mark is folded from what we have been looking at all along

**Its own, never yours:** the drum of skies; the bands of hours; the outline that opens into the next hour; the lettering of six cities.
