# Inside Nodalong

[Brief](brief.md) · [Timing](timing.ts) · [Credits](credits.md)

An invented app for walking with a pram. Fourteen seconds, one walk, no cut and no rendered 3D: nine photographed materials, a phone drawn in code, and arithmetic.

## Follow five decisions

| Time | What to follow | Where | How to try it in another film |
| --- | --- | --- | --- |
| 00:00 | The bar, the phone and the coffee knock, and you hear each knock | [walk.ts](walk.ts), `KNOCKS` | Work out one real cause, and let picture, screen and sound read it from the same list |
| 00:02 | The eye goes down to the phone. The phone rushes up and the street hardly grows | [walk.ts](walk.ts), `seenAt` | Give every layer a height in metres. The size is `lens / (eye - height)`, and that is all the depth a flat film needs |
| 00:04.5 | The thumb pulls, the way on the map bends over, then the pram turns, and the map turns with the street | [Phone.tsx](Phone.tsx), [Street.tsx](Street.tsx) | Draw the map from the walk itself, so that screen and place cannot disagree |
| 00:08 | Words are painted on the road, and the leaves' shade falls over them, over the path and over the blanket | [Street.tsx](Street.tsx), `Painted` | Cut the letters out of the photograph they lie on, and put the paint over that |
| 00:10 | The mat was at the door from the first frame. We walk up to it | [Street.tsx](Street.tsx), `Mat` | Do not bring the end card in. Put it in the place, and arrive |
| 00:12 | The eye is down at the phone, its answer can be read, and nothing travels any more. Two branches stir, the coffee settles, the blanket breathes | [walk.ts](walk.ts), `wind`, `slosh`, `breath` | Let the last picture live from what is already in it. Turn a shade round its trunk; do not slide it |

## Change it

- **The turn:** `TURN` in [walk.ts](walk.ts). The streets, the map, the sun and the shadows follow. The materials are lit for one turn: run `node films/nodalong/bake.mjs out/nodalong/raw` after it.
- **When we leave the cobbles:** `smooth` in [timing.ts](timing.ts). The kerb is laid where the front wheels are on that frame.
- **The time of day:** `SUN` in [walk.ts](walk.ts), then `bake.mjs`.
- **The sound:** `node films/nodalong/sound/score.mjs` after any change of timing. It takes a few seconds.

## Borrow the method, not the look

The pram, the yellow blanket, words painted on a road and the doormat belong to this film. One sun over all materials, heights in metres, and a street laid out from the timing are for everybody.
