# Launch Film Kit

Make a product launch film on one computer: motion design in Remotion, real photographs, the real product on screen, a
score and foley locked to the picture. This file is the map; the skills hold the method.

## Start here

| You were asked to | Follow |
| --- | --- |
| Make, finish or re-cut a launch film | [make-launch-film](.agents/skills/make-launch-film/SKILL.md), the director. It calls the others |
| Break down a reference film | [study-launch-films](.agents/skills/study-launch-films/SKILL.md) |
| Find the idea | [pitch-launch-film](.agents/skills/pitch-launch-film/SKILL.md) |
| Choose or fix the type | [set-film-type](.agents/skills/set-film-type/SKILL.md) |
| Make or fix the sound | [score-launch-film](.agents/skills/score-launch-film/SKILL.md) |
| Say what is wrong with a film | [review-launch-film](.agents/skills/review-launch-film/SKILL.md) |
| Design a move, a transition or a slow stretch | [Cinetic](.agents/skills/make-launch-film/cinetic/GUIDE.md), another author's work, bundled whole. Where it and this kit disagree, the kit's rules win |

## What every film here keeps to

All of it is in the [make-launch-film rules](.agents/skills/make-launch-film/SKILL.md#rules). The six that matter most:

- **Show what people will have, never how the product works.** No code, commands or feature names on screen.
- **Reach [the level](docs/level.md).** Moving on frame 1, what it does by second 2, something new every second, strong colour, no bare
  cuts. It has numbers, and `npm run bar` checks them.
- **Write a chain, not a list.** One specific thing visibly turns into the next, until it is the mark: [chains](docs/chains.md).
- **Real things in real places.** Photographs, the real product, textured renders somebody can name. Never a plain-coloured
  3D shape, never AI video, and never a face, generated or from a photo site: [worlds](docs/worlds.md).
- **Prove it moving first.** Eight finished seconds with music, words hidden, shown to somebody who was told nothing.
- **Never describe motion or sound you have not perceived or measured.** GPT-6.3 Astra and Gemini watch and hear video.
  Every other model sees stills and hears nothing: ask one of those two through `npm run watch`, and measure before you act
  on what they say.

## Files

| Path | What is there |
| --- | --- |
| `films/<film>/` | One film: `brief.md`, `timing.ts` (every frame number), `theme.ts`, `kit.tsx`, `Film.tsx`, `shots/`, `sound/`, and `blender/` with rendered 3D. `index.ts` registers it; there is no list to edit |
| `films/press/` | The finished example, about this kit. Learn how it is made, never reuse its look |
| `films/hourfold/` | An older example, for an invented product: one device on plain ground |
| `public/<film>/` | What the film loads: `photos/`, `captures/` (the real product), `audio/`, `fonts/`; `3d/` and `textures/` only with rendered 3D |
| `src/engine/` | Shared code with no look of its own: beat grid, easings, text measuring, fonts, asset loading, captures, joins between shots, and the [parts](docs/parts.md) |
| `templates/film/` | What `npm run new` copies |
| `tools/` | `cli/` holds the npm commands; the folders beside it do the work |
| `memory/` | The devices earlier films used and what owners picked, so no film repeats one |
| `docs/` | [The level](docs/level.md), [chains](docs/chains.md), [worlds](docs/worlds.md) and [parts](docs/parts.md) first, and [brand](docs/brand.md) when there is only a name. Then a guide for each kind of work (`01` to `09`), [craft](docs/craft.md) and its pages, [briefs](docs/briefs.md) for other agents, [lessons](docs/lessons.md) |
| `references/`, `out/` | Other people's films, and everything generated. Never committed |

## Commands

`npm run <command> -- --help` says what each one takes.

| | |
| --- | --- |
| Start | `doctor` `new` `capture` |
| Learn | `study` `watch` |
| Find the idea | `direct` `sketch` `pick` |
| Build | `studio` `stills` `photos` `fonts` `beats` `sound` `demo`, and with rendered 3D `textures` `3d` |
| Judge | `check` `bar` `pace` `smooth` `audit` `motion` `arc` `review` |
| Finish | `render` `master` |
| The kit itself | `assets` (what each film has in `public/`) `typecheck`, and `npm test` |

## Rules for code

- `npm run check -- <film>`, `npm test` and `npm run typecheck` pass before you call anything done.
- Frame numbers live in `timing.ts` only. Text on screen that appears in two places comes from one constant.
- A shot is a pure function of the frame: no `Math.random`, `Date`, timers or CSS transitions. Use `rand()` from
  `src/engine/motion.ts`.
- Load fonts with `filmFonts`, never from a web address. Measure text with `useWidths`, which waits for them; never guess
  a width.
- Every photo, font, sample and 3D asset that is not yours gets a line: a film's in `films/<film>/credits.md`, the kit's own in `CREDITS.md`.
- No key in a file, a log or a commit. Paid steps show their cost with `--dry-run` and wait for a yes.
