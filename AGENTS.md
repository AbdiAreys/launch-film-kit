# Launch Film Kit

Everything needed to make a product launch film on one computer: motion design in Remotion, type, the real product on screen, real photographs, a score and foley locked to the picture, tools that measure what
a viewer will notice, and the process that makes it good. This file is the map. The standard is [Hourfold](films/hourfold/README.md): look at `docs/media/hourfold.jpg` before anything else.

## Start here

| You were asked to | Follow |
| --- | --- |
| Make, finish or re-cut a launch film | [make-launch-film](.agents/skills/make-launch-film/SKILL.md), the director. It calls the others |
| Break down a reference film | [study-launch-films](.agents/skills/study-launch-films/SKILL.md) |
| Find the idea | [pitch-launch-film](.agents/skills/pitch-launch-film/SKILL.md) |
| Make or fix the sound | [score-launch-film](.agents/skills/score-launch-film/SKILL.md) |
| Say what is wrong with a film | [review-launch-film](.agents/skills/review-launch-film/SKILL.md) |
| Design motion: an effect, a transition, words that hand over to pictures, a slow stretch | [Cinetic](.agents/skills/make-launch-film/cinetic/GUIDE.md), inside make-launch-film |

Cinetic is another author's work (MIT), bundled whole with a few lines added. It is how films here move. Where it and this kit's rules disagree, the rules win. Four of its effects
are already joins in `timing.ts`, and one is `Ink` in `src/engine/`.

## Design it. Do not fill it in

Every film here has one look: clean, flat ground, crisp type, motion design, real photographs found online for anything real, and a few things lit well. Never simulate a material.

Inside that you have full artistic freedom, and using it is the job. Each film is its own: its idea, its device, its photographs, its colours, its type, its sound, its ending. Gather the
assets it needs. Take your time over the photographs and the first still; a rushed film looks like every other one. Cover the name, and the brand should still be felt. Start with
[craft-world](docs/craft-world.md).

## What you can perceive

The kit is built for GPT-6.3 Astra (ChatGPT, Codex) and Gemini, the models that watch and hear video. Any other agent can drive it: it sees stills, hears
nothing, and asks one of those two through `npm run watch`. Never describe motion or sound you have not perceived or measured. Even a watching model is often wrong about
cuts, sizes, beats and levels, so measure before you act on what it says.

## 3D is opt-in

Rendered 3D goes in only when the owner asks for it. The default film is type, the real product on screen, photographs
and flat motion graphics. Never add a render to fill a slot, show off a tool or stand in for an idea that a drawing, a
photo or the product says better. When the owner does ask for one:
1. It has a job you can say in one sentence, and a viewer gets it with the sound off.
2. It lives in the film's world: same ground, light direction, palette and type as the shots around it, joined to both.
3. One still is designed and approved by the owner before any sequence is rendered: real materials, real light, real
   detail, a considered crop. Plain primitives with a flat colour are a sketch, not a shot.
4. If it is not clearly better than the flat version, the flat version stays.

## Files

| Path | What is there |
| --- | --- |
| `films/<film>/` | One film: `brief.md`, `pitch.md`, `treatment.md`, `timing.ts` (every frame number), `theme.ts`, `kit.tsx`, `Film.tsx`, `shots/`, `ui/`, `blender/`, `sound/`. `index.ts` registers it; there is no list to edit |
| `films/hourfold/` | The finished example, and the standard. An invented product. Learn the method, never reuse its look |
| `public/<film>/` | What the film loads: `photos/`, `captures/` (the real product), `audio/`, `fonts/`; `3d/` and `textures/` only with rendered 3D |
| `src/engine/` | Shared code with no look of its own: beat grid, easings, text measuring, fonts, asset loading, captures, joins between shots |
| `templates/film/` | What `npm run new` copies |
| `tools/` | `cli/` (the npm commands), `study/`, `audit/`, `motion/`, `capture/`, `blender/`, `photos/`, `sound/` |
| `docs/` | One guide per phase; [craft](docs/craft.md) with pages on [edit](docs/craft-edit.md), [motion](docs/craft-motion.md), [sound](docs/craft-sound.md), [look](docs/craft-look.md), [the standard](docs/craft-world.md) and, for owners who ask, [3D](docs/craft-3d.md); agent briefs; lessons |
| `references/` | Other people's films, on this machine only. Git ignores it |
| `out/` | Everything generated. Never committed |

## Commands

Add `-- --help` to any of them.

| | |
| --- | --- |
| Start | `doctor` `new` `capture` |
| Learn | `study` `watch` |
| Build | `studio` `stills` `textures` `3d` `photos` `beats` `sound` `demo` |
| Judge | `check` `bar` `pace` `audit` `motion` `arc` `review` |
| Finish | `render` `master` |

## Rules for the film

The full list is in [make-launch-film](.agents/skills/make-launch-film/SKILL.md). Some are checked by `npm run check`
because films here broke them:

- **The bar is the studied films, in picture and in sound.** Every film is measured against them with `npm run bar` and
  looked at beside them before the owner sees it. Passing the checks is not the bar. A film below it is not finished.
- **Clean, and nothing simulated.** Anything real is a photograph with a credit. No water, cloth, paper, sand, metal or film grain made in code.
- **No two films alike.** Different photographs, device, voice font, way of arriving and ending. Two films that could swap frames means one of them is not designed yet.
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
- Choose fonts with the skill `set-film-type`: one or many, each with a reason in `fonts.json`. Load them with `filmFonts`, never from a web address.
- Measure text with `useWidths`; it waits for the fonts. Never guess a width.
- Every photo, font, sample and 3D asset that is not yours gets a line in `CREDITS.md`.
- No key in a file, a log or a commit. Paid steps show their cost with `--dry-run` and wait for a yes.
