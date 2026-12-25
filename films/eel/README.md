# Inside Eel

[Brief](brief.md) · [Timing](timing.ts) · [Credits](credits.md) · [The taste: one line](../../docs/tastes/one-line.md)

An invented night train. Twelve seconds, one line, no cut, no photograph: only SVG.

## Follow five decisions

| Time | What to follow | Where |
| --- | --- | --- |
| 00:00 | Four windows fill the frame. The camera stands back and it was a line all along | [Picture.tsx](Picture.tsx), `CLOSE` |
| 00:01 | The windows shut from the ends to the middle. One stays awake | [Picture.tsx](Picture.tsx), `windows` |
| 00:03 | The sleeper is unrolled into the timetable, and each station's strip runs out from the point the line lands on | [Picture.tsx](Picture.tsx), `nightLine` and `Timetable` |
| 00:06.5 | The train runs on into the pink, and its carriages are the next line | [Picture.tsx](Picture.tsx), `train` |
| 00:08 | The line backs out to where the name begins, turns, and writes it. It has one end, so the name is never in two pieces | [Picture.tsx](Picture.tsx), `Morning` |

## Change it

- **The journey:** the stops in [trip.ts](trip.ts). The line, the clock, the strips and the wake-up colour follow.
- **When things happen:** [timing.ts](timing.ts), then `node films/eel/sound/score.mjs`.
- **The name:** `LETTERS` in [Picture.tsx](Picture.tsx). Each letter is one stroke that starts and ends on the road. `OVER` says where it passes over itself.
