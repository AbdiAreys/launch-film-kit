# __NAME__: treatment

The single source of truth for the film. Frame numbers live in [timing.ts](timing.ts); this file says what they are for.
Fill in every section before building a shot.

**The product.** One sentence: what it does, for whom, and what changes in their day.

**The idea.** The one metaphor the whole film plays out. Everything on screen should be an instance of it.

**The device.** "___ is ___, and it changes when ___." The one shape that runs through the film and becomes the mark. The photographs in it, and where they come from. Which still proved it
(`out/__ID__/...`). What it shares with no other film in `films/`. Nothing is simulated. See docs/craft-world.md, and take your time over this part.

## Format

16:9, 1920x1080 at 30 fps, with a native 4K60 master. __BPM__ BPM: a beat is __BEAT__ frames, a bar is __BAR__. __BARS__ bars = __FRAMES__ frames
= __SECONDS__ s. Say where the music drops and how the film ends (on a hold, not a fade).

## Look

- **Grounds.** The colours, with hex, and what each is for.
- **Type.** Each font, its job, and what it has to do with __NAME__ (skill `set-film-type`). One quiet size, one size at least
  three times that, and where the jump between them happens.
- **Corners.** One radius for everything (8 px at most). No pills.
- **People.** Real photographs, how they are treated. No generated faces.
- **3D.** Only if the owner asked for it: what is made in Blender, the light, the materials.

## Moves (only these)

| Move | Where it comes from | Shots |
| --- | --- | --- |
| Hard cut on a beat | every reference film | all |

List every motion idea the film uses and the reference film (and time) it comes from. Say what is not allowed
(crossfades, dissolves, AI video).

## Shots

| # | Bars (frames) | Picture | Words | Built in | Sound |
| --- | --- | --- | --- | --- | --- |
| title | 1 to 2 (0-__TITLE_END__) | What the viewer sees, frame by frame. | The words on screen. | Remotion | What is heard, on which event. |

One row per shot in timing.ts, in order.

## Sound

The score by bar: what plays where, where it drops, where it stops. Foley: which sounds, on which events. Loudness:
-14 LUFS, true peak at or under -1 dBTP.

## Words that must not appear

See banned.txt.
