# Douse

Sixteen seconds for an invented lid that goes over a phone. A phone buzzes beside an open book, and the table sinks round it.

| File | What it is |
| --- | --- |
| `timing.ts` | Every frame number |
| `state.ts` | What is true on a frame: how hard the phone pulls, the camera, the lid |
| `bend.ts` | The rule. What lies here, and where is this thing now |
| `paint.ts` | The cloth, the book and the light, pixel by pixel |
| `solid.ts`, `things.ts` | What lies on the table: a height for each point, lit once, with its shadow |
| `steam.ts` | The steam over the tea, and its shadow on the page |
| `page.ts` | Letters that are bent, fall and come back, and pages that turn |
| `Table.tsx` | Puts one moment together, and several of them into a frame that moves fast |

- **It has its own open shutter.** A fast frame is up to 16 moments (`moments` in `state.ts`), laid over each other. Do not wrap it in `<Shutter>`.
- **What the render costs.** Nearly all of it is `paint`, which works out two million pixels for every moment: about a quarter of a second each, and the film asks for some 1960. The lid that shuts (frames 224 to 270) and the pages that turn (341 to 417) are most of that. While only letters fly, the table is painted once a frame (`slowTable`).
- **To draw it lighter,** for looking: `npm run render -- douse --scale 0.5` is a quarter of the pixels, and `moments` that always returns 1 is about a quarter of the work, without the blur. For keeping, leave both alone.
- **The words are drawn on a canvas,** so `check --picture`, `audit` and `--no-words` do not see them. Look at them yourself.
- **While somebody reads, the page is not still.** The line that is read gives a little under the reader (`gazeAt` in `state.ts`): attention has weight there too, and it is light. It fills the wait between the lid and the first page that turns.
- **To use the bend in another film,** take `bend.ts` and give it another middle and another reason. Do not take the table.
