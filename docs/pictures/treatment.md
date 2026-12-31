# The plan: a page and a timing

Two files hold the whole plan. `films/<film>/brief.md` says what the film is for, what it shows and the chain. `timing.ts` says when. Nothing else
is written before the eight-second proof. (The `direction/` folder belongs to [`npm run direct`](direct.md), a longer way to look for an idea.
Leave it empty unless you use that.)

## 1. The page

`npm run new -- <film> --picture` makes it. Fill in the answers, the six to ten things and ten chains ([chains](chains.md)). Then, for the chain
you chose, one line for each place in the film:

| Seconds | The thing, and what it does | What the viewer learns about the product | Ground and ink | Light or dark | Made of | Turns into the next by | Instruments, bass in or out |
| --- | --- | --- | --- | --- | --- | --- | --- |

Read the third column on its own, top to bottom. It should be the sales pitch. An empty box there is a section to cut.
Read each other column down: two neighbours that match are one long shot.

If the owner is there, they see this page. If they asked you to run without stopping, go on.

## 2. The grid

- The picture runs at 30 fps, and a beat is a whole number of frames: 90 BPM is 20, 100 is 18, 112.5 is 16, 120 is 15, 1800 / 14 (128.57) is 14, 150 is 12.
  `makeGrid` refuses any other tempo.
- Lively films sit at 120 to 150. A bar is then about two seconds, which is a good length for one thing.
- 30 to 45 seconds is enough for most products. Length is a whole number of bars, or ends on a half: 24 bars at 150 BPM is 38.4 s, 12.5 at 120 is 25 s.
- Shots start on a beat, most of them on a bar. Inside a shot [the hit is on the beat](../craft-sound.md#the-hit-is-on-the-beat), not the start of the move, so take a beat that halves.

## 3. timing.ts

One entry for each shot, with `from`, `to`, its `events` (frames counted from the shot's own start) and its `join`:

```ts
outage: {from: at(9), to: at(12), events: {line: 24, drop: 60, back: 90}, join: {how: 'carry', what: 'the flat red line becomes the horizon'}},
```

An event is a frame where a sound or a word lands. Shots, Blender scripts and the mix all read them here. `npm run check` finds gaps, overlaps,
shots off the beat and events outside their shot.

## Common mistakes

- An arc from a formula: problem, logo, features, people, logo. Everybody has seen it.
- A place that is in the film because it was fun to make.
- Starting with the name. It means nothing yet.
- Two changes in the same bar, then three seconds of nothing.
