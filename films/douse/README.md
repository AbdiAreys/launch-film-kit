# Douse

Sixteen seconds for an invented lid that goes over a phone. A phone buzzes beside an open book, and the table sinks round it.

| File | What it is |
| --- | --- |
| `timing.ts` | Every frame number |
| `state.ts` | What is true on a frame: how hard the phone pulls, the camera, the lid |
| `bend.ts` | The rule. What lies here, and where is this thing now |
| `paint.ts` | The cloth, the book and the light, pixel by pixel |
| `solid.ts`, `things.ts` | What lies on the table: a height for each point, lit once, with its shadow |
| `page.ts` | Letters that are bent, fall and come back, and pages that turn |
| `Table.tsx` | Puts one moment together, and several of them into a frame that moves fast |

- **It has its own open shutter.** A fast frame is up to 16 moments (`moments` in `state.ts`), so it takes several seconds. Do not wrap it in `<Shutter>`.
- **The words are drawn on a canvas,** so `check --picture`, `audit` and `--no-words` do not see them. Look at them yourself.
- **To use the bend in another film,** take `bend.ts` and give it another middle and another reason. Do not take the table.
