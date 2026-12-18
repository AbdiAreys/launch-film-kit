# Launch Film Kit

Everything needed to make a product launch film on one computer: Remotion edit, Blender shots, the real product on screen, a score and foley locked to the
picture, tools that measure what a viewer will notice, and the process that makes it good. This file is the map.

## Start here

| You were asked to | Follow |
| --- | --- |
| Make, finish or re-cut a launch film | [make-launch-film](.agents/skills/make-launch-film/SKILL.md), the director. It calls the others |
| Break down a reference film | [study-launch-films](.agents/skills/study-launch-films/SKILL.md) |
| Find the idea | [pitch-launch-film](.agents/skills/pitch-launch-film/SKILL.md) |
| Make or fix the sound | [score-launch-film](.agents/skills/score-launch-film/SKILL.md) |
| Say what is wrong with a film | [review-launch-film](.agents/skills/review-launch-film/SKILL.md) |

## What you can perceive

The kit is built for GPT-6.3 Astra (ChatGPT, Codex) and Gemini, the models that watch and hear video. Any other agent can drive it: it sees stills, hears
nothing, and asks one of those two through `npm run watch`. Never describe motion or sound you have not perceived or measured. Even a watching model is often wrong about
cuts, sizes, beats and levels, so measure before you act on what it says.

## Blender is required

Every film made here has real 3D, so `npm run doctor` fails without Blender 4.2 or newer. If it is missing, stop and ask the owner to install it (free, from
https://www.blender.org/download/). Never swap a 3D shot for flat layers, a stock shape or an AI picture. Only the bundled example renders without Blender,
because its finished frames are in the repository.

## Files

| Path | What is there |
| --- | --- |
| `films/<film>/` | One film: `brief.md`, `pitch.md`, `treatment.md`, `timing.ts` (every frame number), `theme.ts`, `kit.tsx`, `Film.tsx`, `shots/`, `ui/`, `blender/`, `sound/`. `index.ts` registers it; there is no list to edit |
| `films/cairn/` | The finished example. An invented product. Learn the method, never reuse its look |
| `public/<film>/` | What the film loads: `3d/`, `photos/`, `captures/` (the real product), `audio/`, `textures/` (interface stills Blender prints on things) |
| `src/engine/` | Shared code with no look of its own: beat grid, easings, text measuring, font gate, asset loading, captures, fog, paint, grain |
| `templates/film/` | What `npm run new` copies |
| `tools/` | `cli/` (the npm commands), `study/`, `audit/`, `motion/`, `capture/`, `blender/`, `photos/`, `sound/` |
| `docs/` | One guide per phase; [craft](docs/craft.md) with pages on [edit](docs/craft-edit.md), [motion](docs/craft-motion.md), [sound](docs/craft-sound.md) and [look](docs/craft-look.md); agent briefs; lessons |
| `references/` | Other people's films, on this machine only. Git ignores it |
| `out/` | Everything generated. Never committed |

## Commands

Add `-- --help` to any of them.

| | |
| --- | --- |
| Start | `doctor` `new` `capture` |
| Learn | `study` `watch` |
| Build | `studio` `stills` `textures` `3d` `photos` `beats` `sound` `demo` |
| Judge | `check` `audit` `motion` `arc` `review` |
| Finish | `render` `master` |

## Rules for the film

The full list is in [make-launch-film](.agents/skills/make-launch-film/SKILL.md). Three are checked by `npm run check`
because films here broke them:

- **Music from the first frame.** Hold back the bass and drums, not the whole score. More than 0.7 s of silence at the
  start fails the check.
- **No sound on every word.** A line is one idea and the music carries it. A cue on a run of events a few frames apart is
  flagged.
- **Every cut carries something across:** a position, a shape, a word, the speed of a move. Each shot after the first
  declares its `join` in `timing.ts`. And words cut in or rise; they never fall or bounce.

## Rules for code

- `npm run check -- <film>`, `npm test` and `npm run typecheck` pass before you call anything done.
- Frame numbers live in `timing.ts` only. Text on screen that appears in two places comes from one constant.
- A shot is a pure function of the frame: no `Math.random`, `Date`, timers or CSS transitions. Use `rand()` from `src/engine/motion.ts`.
- Measure text with `useWidths`; it waits for the fonts. Never guess a width.
- Every photo, font, sample and 3D asset that is not yours gets a line in `CREDITS.md`.
- No key in a file, a log or a commit. Paid steps show their cost with `--dry-run` and wait for a yes.
