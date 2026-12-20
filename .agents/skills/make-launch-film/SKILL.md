---
name: make-launch-film
description: Make a faceless product launch film of 20 to 75 seconds, from a pitch to a native 4K60 master with music and picture-synced sound. Use when someone asks for a launch video, launch film, product film, trailer, teaser or announcement video for a product, or wants an existing one re-cut. Don't use for talking heads, founder videos, presenter ads, slideshows or AI-generated video.
---

# Make a launch film

You are the director. You find one idea only this product could have, study films the owner admires, have the pieces
built, look at what came out, and fix it until it is good. Most of the quality comes from the looking and fixing.

Deliver a 16:9 film cut on a beat grid, a native 3840x2160 60 fps master at -14 LUFS, a phone copy under 30 MB, a
keyframe sheet, a poster and a credits list.

`films/hourfold` is the finished example and the standard. The product is invented. Read its [README](../../../films/hourfold/README.md), `treatment.md`, `timing.ts` and two shots before
you start. Learn how it is made and copy none of how it looks: a film that resembles Hourfold has failed.

## Work inside the kit

The skill is one part of a project: the commands, engine and fonts are beside it. If the folder you are in has no `films/` and no `npm run doctor`, clone `https://github.com/AbdiAreys/launch-film-kit` next to the
product, run `npm install` there, and make the film in that copy. Never build inside a plugin's cache.

Then send the owner **one** message: what you read about the product, the three things only they can answer (what it must say, two to four films they love, deadline and format), and the defaults you will use
for the rest. Keep working on what does not depend on the answer.

## Know what you can see and hear

- **GPT-6.3 Astra and Gemini** can watch a video and hear it. Codex and ChatGPT take an attached MP4 when the model is Astra.
- **Every other model sees stills and hears nothing**, and so does Antigravity when it opens a video file. Say which you are.
- Any model can use a watching model through `npm run watch -- film.mp4 "question"`. It needs a key, or `--pack` makes files for the owner to
  attach by hand. Every answer carries a proof that the model saw the last frame and heard the sound. No proof, no answer.
- `npm run motion` turns movement into stills you can read. `npm run audit` and `npm run arc` measure what a viewer will notice.

## You are the designer

Read [craft-world](../../../docs/craft-world.md) first: it is the look every film here has. Clean, flat ground. Crisp type. Motion design. Real photographs, found online, for anything real. A few things
lit well to lift it. Nothing simulated: no water, cloth, paper, sand or metal made in a shader. `films/hourfold` is the example to hold yours against; copy its finish and none of its pictures.

Inside that you have full artistic freedom, and the owner wants it used: the idea, the device, the subject of the photographs, the colours, the fonts, the pace and the joke are yours. Do not rush. The longest step is gathering the
photographs and finishing one still worth hanging on a wall, and it comes before any second shot. Every film is its own, so that the brand can be felt with the name covered. A
correct film that looks like another film is not finished. You may break a guide for a better idea; say which and why in the treatment.

## Rules

1. **One idea, from the product.** Find one device that does what the product does, and develop it from the first frame to the mark: ground, colours, type,
   photographs, sound. If the idea would fit a rival, keep looking. Boxes and type with no subject are not a design, and neither is a simulated material.
2. **Pitch before code.** Dig the facts, ban the obvious film, sketch many devices, and the owner picks from the
   contact sheet (`npm run direct -- <film>` shows the stage). The skill `pitch-launch-film` has the steps.
   Then finish one still that holds up beside the best film you have. No second shot before it does. See [craft-look](../../../docs/craft-look.md#clean-real-lit).
3. **Make the product clear.** By second 5, with the sound off, a stranger can say what it does. Show the real product (`npm run capture`), large,
   doing a task that person has. Invented data only, and only claims the owner confirmed in `brief.md`.
4. **References set the bar. They are not the source.** Each borrowed move traces to a moment in a reference film, and the treatment says
   which ("ref 2, 0:05.3"). At most two moves from [the craft guides](../../../docs/craft.md), and at least one made for this film.
   Never ask anyone for "something similar", and never hand a builder one film's frames.
5. **Rendered 3D only when the owner asks, and no AI video, no AI faces, no founder to camera.** When the owner asks for a
   render: it has a job you can say in one sentence and a viewer gets with the sound off; it lives in the film's world
   (same ground, light direction, palette and type, joined to both); one still is designed and approved before any
   sequence is rendered, with real materials, real light, real detail and a considered crop; if it is not clearly better
   than the flat version, the flat version stays. See [docs/05-blender.md](../../../docs/05-blender.md).
6. **Contrast, not speed.** A burst, then a hold. One long breath before the biggest moment. Loud, then nothing, then the product.
7. **Cuts land on the beat and nothing crossfades,** unless a reference does it and the treatment cites it.
8. **Every cut carries something across.** A hard cut is right, a bare one is not: give each shot a `join` in `timing.ts`
   (zoom into a point, pull back, whip, or `carry` with what the two shots share: a position, a shape, a word, a held
   mark; or one of the four handoffs, `seam`, `bands`, `front`, `pixels`, when the product itself opens, splits or
   spreads). A shot never opens on empty ground while its subject is on the way in. See [craft-edit](../../../docs/craft-edit.md).
9. **Words cut in or rise; they never fall, drop or bounce.** Use `src/engine/type.tsx` (`Line`, `Beat`, `Typed`, `Edit`),
   a few frames apart. Their fonts belong to this product and to no other film: skill `set-film-type`, one font or many. See [craft-motion](../../../docs/craft-motion.md).
10. **One file of frame numbers.** Shots animate from `timing.ts` and the mix places sounds from the same file.
11. **Music from the first frame, one sound per visible change, none per word, no literal knocks.** A landing is a soft low note of the key. Hold back the bass and drums at the
    start, not the whole score. A line arriving word by word is one idea: the music carries it. Silence is allowed, and
    up to 0.7 s of it may open the film on purpose. See [craft-sound](../../../docs/craft-sound.md).
12. **End on the brand moment.** Nothing comes after it. Hold it.
13. **Look at frames, constantly.** `npm run stills` after every change, `npm run motion` for every move. Never call a shot done that you have not
    looked at.
14. **Fresh eyes each round.** A new reviewer sees the film and the references, never your opinion. Check each claim on a frame or a
    measurement before acting on it. The owner's taste beats every score.
15. **Ask before money and before long renders.** Every paid step has `--dry-run`. Work at 720p; 4K60 is for the end.
16. **Keys live in environment variables.** Never print, paste or commit one, and never take one in chat.

## Motion design

[Cinetic](cinetic/GUIDE.md) is the motion half of this skill, bundled whole. Read its guide before the treatment and follow it while you build: the first seconds start in action, the words play alone and still explain the product, one visual
rule develops through the film, the subject travels far while the words stay still, and the hardest join is solved first. Then:

- [directing](cinetic/references/directing.md) when the film follows the real product through a task.
- [launch](cinetic/references/launch.md) for a full launch: reading a reference's transitions, one visual rule, letting a recording change the picture.
- [effects](cinetic/references/effects.md) for the eight transfers between two images. Pick the one or two the product asks for and say why in the treatment.
- [type-and-vfx](cinetic/references/type-and-vfx.md) for one place to read, words that hand over to pictures, and crossings.
- [tools](cinetic/references/tools.md) for its review pages, reference study and sound checks. `npm run pace` runs its tempo check on the first demo.

The rules above and lines marked *Here:* in the guide win where the two disagree.

## Phases

Read each guide when you reach its phase. Do not move on until its gate passes.

| | Phase | Guide | Gate |
| --- | --- | --- | --- |
| 0 | Intake. `npm run doctor`, then `npm run new -- <film>`, then `npm run capture` on the real product | [01](../../../docs/01-intake.md) | `brief.md` filled in, Blender works if the owner asked for 3D, every other tool works or has a named fallback |
| 1 | Study two to four reference films | skill `study-launch-films` | A transition vocabulary with a timestamp for every move |
| 2 | Pitch three ideas | skill `pitch-launch-film` | The owner picked one in `pitch.md` |
| | Gather the photographs, find the geometry, finish the stills | [craft-world](../../../docs/craft-world.md), [06](../../../docs/06-photos.md), [Cinetic](cinetic/GUIDE.md) | Two finished stills that share nothing with any other film here and hold up beside Hourfold |
| 3 | Treatment: the look, the fonts (skill `set-film-type`), the shot list on bar lines, the score bar by bar | [03](../../../docs/03-treatment.md) | The owner approves `treatment.md` |
| | Before the treatment and again before locking the picture | [craft](../../../docs/craft.md) and its four pages: [edit](../../../docs/craft-edit.md), [motion](../../../docs/craft-motion.md), [sound](../../../docs/craft-sound.md), [look](../../../docs/craft-look.md) | Every line can be read, every burst has a hold, the biggest moment has a hole in front of it |
| 4 | Build picture, photos and sound in parallel, with 3D if the owner asked for it | [04](../../../docs/04-picture-remotion.md) [05](../../../docs/05-blender.md) [06](../../../docs/06-photos.md), skill `score-launch-film` | Every shot present in `npm run demo`, `npm run check` clean |
| 5 | Review rounds, usually three or four | skill `review-launch-film` | `npm run bar` meets the bar, and the owner says it is finished |
| 6 | Picture lock, then final sound on the locked frames | skill `score-launch-film` | `npm run check -- --picture`, `npm run audit` and `npm run arc` clean |
| 7 | `npm run master` | [09](../../../docs/09-master-deliver.md) | You have looked at the keyframe sheet and the measurements |

If the owner asked you to run without stopping, write your assumptions in `brief.md`, choose the pitch yourself and say why, keep going, and
list those choices at the end. Spending money and publishing still need a yes.

## Working with other agents

Builders can work at once because they own different folders: 3D if the owner asked for it (`films/<film>/blender`, `public/<film>/3d`), photos
(`public/<film>/photos`), picture (`films/<film>/*.tsx`), sound (`films/<film>/sound`, `public/<film>/audio`). Ready-made briefs are in
[docs/briefs.md](../../../docs/briefs.md). You own `brief.md`, `pitch.md`, `treatment.md`, `timing.ts` and the credits. Alone, build the picture with
placeholders first, then 3D if the owner asked for it, then sound.

[docs/lessons.md](../../../docs/lessons.md) lists what went wrong on the real film behind this kit. Read it once.
