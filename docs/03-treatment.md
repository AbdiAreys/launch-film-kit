# The treatment: one file that every builder obeys

`films/<id>/treatment.md` is the single source of truth. Every builder reads it, and nothing is built that is not in
it. Write it yourself: taste matters here. A model may help you explore one shot's look, but give it
`reference-analysis.md` and an originality rule, never "make something similar", and never one reference film's frame
grid. On the first film a draft made that way copied the film it was shown, and the owner saw it at once.

The worked example is `films/hourfold/treatment.md`, for an invented product. Read it for the level of detail, not its
content.

## What you need before starting

- `films/<id>/reference-analysis.md` from `npm run study`, with its transition vocabulary checked
  (`02-reference-study.md`).
- `brief.md` and `brand/` from intake.
- `pitch.md` with the idea the owner chose ([pitch-launch-film](../.agents/skills/pitch-launch-film/SKILL.md)). If there is none, stop and pitch first.

## Steps

### 1. Choose the grid

- The picture runs at 30 fps. Pick a BPM whose beat is a whole number of frames: 90 BPM is 20 frames, 100 is 18, 112.5
  is 16, 120 is 15. `makeGrid` in `src/engine/grid.ts` refuses any other tempo. A bar is four beats.
- Start from the tempos measured in the references, never the model's guess.
- Length is a whole number of bars: 21 bars at 100 BPM is 1512 frames, 50.4 s.
- At 90 BPM a bar is 2666.67 ms, which matters when you write music chunks (`07-sound.md`).
- Every cut sits on a beat, most on a bar line. Every visual event that gets a sound sits on a frame you can name.

### 2. Pick the arc

Adapt it to the product. Plan lengths by section, not by average: [craft-edit](craft-edit.md) has typical lengths, reading times and eight pacing plans. [craft](craft.md) has four other
shapes for the story.

| Act | Bars (of about 21) | Job |
| --- | --- | --- |
| 1. Hook | 2 | The problem as a thesis in type |
| 2. Brand drop | 2 | The music drops; the logo or mascot assembles |
| 3. Input | 3 | How you use it: live UI, a large cursor, typed words |
| 4. The engine | 3 | What happens unseen, as a physical metaphor |
| 5. Output | 3 | The product big, then a punch-in to the flat UI |
| 6. For anyone | 2 | Real people, one line each about what it does for them |
| 7. Character | 2 to 3 | The mascot, or the signature object, or a last line about the people served |
| 8. Sign-off | 2 | Wordmark, line, address. Nothing after it |

**This table is a check that nothing is missing, not a shot list.** The first cut of the example film followed it line by
line, and a fresh reviewer who saw it beside another film made with this kit called it a copy: same acts, same order, same kinds of
shot. So before the shot list, write down:

- the one image that only this product could have. In the example six people's days are six strips of real sky, and they turn
  until nobody is in the dark. Give it the most time and the peak of the music;
- which two acts you are merging, dropping or moving, and why the product asks for it;
- for every other shot, the swap test: put a rival's logo on it. If it still works, change the shot.

Nothing comes after the brand moment. Shots tagged on after it were cut on the first film, and four rounds of polish on
them were lost. Show the owner a rough cut on the grid, with placeholders, before you polish any tail shot.

### 3. Write the vocabulary

List the moves you will use and where each one comes from: a reference, with a time from `reference-analysis.md`. The
brand's own devices (its logo, mascot, signature line) need no reference; say they are the brand's own. Everything
else must trace. Take **at most two** moves from [the craft pages](craft.md), and invent **at least one** that comes from this product's idea and that you have not seen in any film:
that is the one people will ask about. Never take an order of shots, from a reference or from Hourfold. No crossfades or dissolves unless a reference has them. The ending is however a reference ends: a
hold, a cut, or a fade, and for how long.

### 4. Fill in the template

```markdown
# <Product>: treatment

Frame numbers live in timing.ts; this file says what they are for.

**The product.** One or two sentences, from brief.md.
**The idea.** The one metaphor the whole film is built on, and what it makes everything look like.
**The device.** "___ is ___, and it changes when ___." The one shape that runs through the film, the photographs in it and where they come from, how it becomes the mark, and what no other film here shares with it.

## Binding rules
The owner's rules from brief.md, word for word.

## Format
16:9, 1920x1080 at 30 fps, native 4K60 master. <BPM> BPM: beat = <n> frames, bar = <4n>. <bars> bars = <frames> frames
= <seconds> s. The drop is on bar <k> (<s> s). The film ends on a <hold | cut | N-frame fade>.

## Look
- Grounds and palette in hex, and what each colour may be used for (and may not).
- Type: each font, its job and its reason (skill [set-film-type](../.agents/skills/set-film-type/SKILL.md)). Two sizes far apart, as a share of frame height. Thesis type at 8% of the short side or more.
- The photographs: what each shows, the light they share, the simple shape they sit in, and the search that finds them.
- Corner radii, the brand device, how product UI is shown.
- 3D (Blender, only if the owner asked for it in brief.md): the objects, their materials, light direction and softness, depth of field.
- People: how photos are treated.

## Moves (only these)
| Move | Where it comes from (reference, time) | Shots |

## Shots
| # | Bars (frames) | Picture | Words | Built in | Sound |
One row per shot. Frames on beat lines, matching timing.ts. "Built in" is Remotion, Blender, Photo or a mix.

## Sound
Tempo, key, instruments. The arrangement bar by bar: where it drops, thins, stops. Foley families (dry, close, tuned
to the key). The sonic logo. Loudness: -14 LUFS, true peak at or under -1 dBTP.

## Rules for everyone building this
- No AI video, no AI faces. No crossfades. Cuts on beats.
- One sound per visual moment; a move may be silent.
- Only claims from the list in brief.md. Invented UI data. No real brands or domains unless listed here.
- Every asset has a line in credits.md.
- A placeholder is better than waiting: the film must always render.
- Look at frames; do not assume.
```

### 5. Turn it into timing.ts

Copy the shot table into `films/<id>/timing.ts`: `makeGrid(bpm, bars)`, then one entry per shot with `from`, `to` and
named `events`, the frames (counted from the shot's own start) where a sound or an overlay must land. Hourfold's looks like
this:

```ts
clocks: {from: at(9), to: at(12), events: {line: 24, shift: 60, move: 90}, join: {how: 'front', from: [0.5, 0.56]}},
```

`timingProblems` in `src/engine/grid.ts` finds gaps, overlaps, cuts off the beat and events outside their shot. Fix
every problem it reports before anyone builds. `npm run check` runs it too.

## Gate

The film's idea fits in one sentence. Read the first five seconds of the shot list to someone who knows nothing about the product: they can say what it does. The plan says where the
film rests and what the loudest moment is.

**One finished still exists**, with the film's own photographs ([craft-world](craft-world.md)), and holds up beside the best frame of the best film you have
([craft-look](craft-look.md#clean-real-lit)). No second shot is built before it does.

The owner approves the treatment, or pre-authorised you and the treatment follows every rule in `brief.md`. If the owner
asked for rendered 3D, its shot has a job you can say in one sentence and gets its own still approved first. Every move
in the vocabulary has a reference time or is named as the brand's own. `timing.ts` has no timing problems.

## Common mistakes

- Reference films described to a model as "something like this". Describe moves and measurements instead.
- A shot list with no frames, so every builder picks their own lengths.
- A BPM chosen for the music, whose beat is not a whole number of frames.
- Ending differently from every reference without saying why.
