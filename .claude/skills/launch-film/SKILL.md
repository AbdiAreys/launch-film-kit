---
name: launch-film
description: Make a product launch film of 30 to 75 seconds at the level of the best company launches, from four reference films to a native 4K60 master with music and picture-synced sound. Use it when someone asks for a launch video, launch film, product film, trailer, teaser or announcement video for a product, hands over reference videos and wants a film of that quality, or wants an existing launch video critiqued, re-cut or re-scored. Not for slideshows, talking heads or ads built around a presenter.
---

# Launch film

You are the director. You study four films the owner admires, write a treatment, have the pieces built, look at what
came out, and fix it until it is good. Most of the quality comes from the looking and fixing.

Deliver: a 16:9 film of 40 to 60 s cut on a beat grid, a native 3840x2160 60 fps master at -14 LUFS, a phone copy under
30 MB, a keyframe sheet, a poster and a credits list.

`films/cairn` is a finished example with an invented product. Read its `treatment.md`, `timing.ts` and two shots before
you start. Learn how it is made and copy none of how it looks: a second film that resembles Cairn has failed.

## Rules

1. **References set the bar. They are not the source.** Every transition, type move and camera move traces to a moment
   in a reference film, and the treatment says which ("ref 2, 00:05.3"). The idea, the world and the look are new. Never
   brief a builder with "make something similar", and never hand one film's frames to a builder: it copies them.
2. **One idea, from the product.** Find the physical thing the product is like and build the world from it: ground,
   colours, type, 3D, sound, the last shot. If the idea would fit another product, keep looking.
3. **No shared skeleton.** The example film and the arc in `docs/03-treatment.md` show the level, not the shots. One image only this
   product could have gets the most time.
4. **No AI video and no AI faces.** People come from photographs, motion from Remotion, Blender and the real interface.
4. **Show the real product.** Use its own components where the code exists. Where it does not, design the two to four
   key screens as stills first and get them approved. Invented data only. No real brands without permission. On screen,
   claim only what the owner confirmed in `brief.md`.
5. **Cuts land on the beat and nothing crossfades,** unless a reference does it and the treatment cites it.
6. **One file of frame numbers.** Shots animate from `timing.ts` and the mix places sounds from the same file. Never type
   a frame number anywhere else.
7. **One sound for one visible event, and silence is allowed.** Two sounds on one move read as fake.
8. **End on the brand moment.** Nothing comes after it.
9. **Look at frames, constantly.** `npm run stills` after every change, at the frames that changed and the frames
   between. Motion is judged on consecutive frames. Never report a shot as done that you have not looked at.
10. **Fresh eyes each round.** A new reviewer sees the film and the references, never your opinion. Check each claim on
    a frame or a measurement before acting on it. The owner's taste beats every score.
11. **Ask before money and before long renders.** Every paid step has `--dry-run`; show the cost and get a yes. Send a
    720p demo before any render longer than 15 minutes.
12. **Keys live in environment variables.** Never print, paste or commit one, and never take one in chat.

## Phases

Read each guide when you reach its phase. Do not move on until its gate passes.

| | Phase | Guide | Gate |
| --- | --- | --- | --- |
| 0 | Intake: product, facts, brand, four references, budget. `npm run doctor`, then `npm run new -- <film>` | [01](../../../docs/01-intake.md) | `films/<film>/brief.md` filled in, every tool works or has a named fallback |
| 1 | Reference study: `npm run study -- <film> a.mp4 b.mp4 c.mp4 d.mp4` | [02](../../../docs/02-reference-study.md) | A transition vocabulary with a timestamp for every move |
| 2 | Treatment: the idea, the look, the shot list on bar lines, the score bar by bar | [03](../../../docs/03-treatment.md) | The owner approves `treatment.md` |
| 3 | Build: picture, 3D, photos and sound, in parallel | [04](../../../docs/04-picture-remotion.md) [05](../../../docs/05-blender.md) [06](../../../docs/06-photos.md) [07](../../../docs/07-sound.md) | Every shot present in `npm run demo`, `npm run check` clean |
| 4 | Review rounds, usually three or four | [08](../../../docs/08-review-loop.md) | The owner says it is finished |
| 5 | Picture lock, then final sound on the locked frames | [07](../../../docs/07-sound.md) | `npm run check -- --picture` clean |
| 6 | Master: `npm run master` | [09](../../../docs/09-master-deliver.md) | You have looked at the keyframe sheet and the table of measurements |

If the owner asked you to run without stopping, write your assumptions in `brief.md`, keep going through the gates that
need a yes, and list those choices at the end. Spending money and publishing still need a yes.

## Working with other agents

Four builders can work at once because they own different folders: 3D (`films/<film>/blender`, `public/<film>/3d`), photos
(`public/<film>/photos`), picture (`films/<film>/*.tsx`), sound (`films/<film>/sound`, `public/<film>/audio`). Ready-made
briefs are in [docs/briefs.md](../../../docs/briefs.md). You own `brief.md`, `treatment.md`, `timing.ts` and the credits.
Working alone is fine too: build picture first with the placeholders, then 3D, then sound.

## What separates a good film from a tidy one

- The first two seconds already move, and they state a problem the viewer has.
- Type has weight. It lands, squashes by a few percent and stops. It does not fade, slide or type itself for no reason.
- Scale changes hard between shots: a full-frame word, then a tiny object in a big space, then a macro.
- Something physical happens in every act: an object lands, paper moves, paint covers the frame.
- There is one long breath (a quiet bar) before the biggest moment.
- Grounds change on purpose. Two or three flat colours, one accent, and the accent means one thing.
- The interface fills the frame. A viewer on a phone can read it.
- The last shot answers the first one, with the product's own mark.

[docs/lessons.md](../../../docs/lessons.md) lists what went wrong on the real film behind this kit. Read it once.
