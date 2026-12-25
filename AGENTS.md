# Launch Film Kit

Make a product launch film on one computer: motion design in Remotion, the real product on screen, type, light and colour, a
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

## Ask first

**No film is designed before the person has been asked how it should feel and has picked a direction from pictures.** `npm run ask -- <film>` prints the questions, `npm run explore -- <film>` draws the three directions, and `new`, `demo`, `render`, `master` and `check` stop until both are done.
[The start](docs/start.md) says how, also when you were told to run alone.

## Read these first

For a film, seven files before the first frame. Everything else waits until its step.

1. [make-launch-film](.agents/skills/make-launch-film/SKILL.md): the method, its gates and the rules. It has a table of
   [what to open at each step](.agents/skills/make-launch-film/SKILL.md#what-to-read-and-when).
2. [The start](docs/start.md) and [the directions](docs/directions.md): surreal, practical, motion or tech.
3. [The level](docs/level.md): what a finished film does, second by second and in numbers.
4. [Chains](docs/chains.md): the idea, and how one thing becomes the next.
5. The look: [tech](docs/tech.md) for software, AI and hardware, [collage](docs/collage.md) for a dark, strange film made of pictures, or [worlds](docs/worlds.md) for the colour look. [Relief](docs/tastes/relief.md) is a taste of its own, for a product that measures something.
6. [Native](docs/native.md): nothing is pasted on.
7. [Parts](docs/parts.md): the moves that are ready as code.

Each rule has one home and the other pages link to it. If two pages disagree, the one that is linked to is right: fix the other.

## Files

| Path | What is there |
| --- | --- |
| `films/<film>/` | One film: `brief.md` with the person's answers, `kit/` (the brand), `explore/` (the directions and the pick), `frames.md` (every frame, looked at), `timing.ts` (every frame number), `product.tsx` (everything that belongs to the product), `Film.tsx`, `shots/` for what the acts do not cover, `sound/`, and `blender/` with rendered 3D. `index.ts` registers it; there is no list to edit |
| `films/press/` | The standard: pace, motion, joins and sound. Match how it moves, never reuse its look. Its soda and guitar are rendered 3D, an extra no film needs |
| `films/hourfold/` | An older example, for an invented product: one device on plain ground |
| `public/<film>/` | What the film loads: `photos/`, `clips/` (footage), `captures/` (the real product), `audio/`, `fonts/`; `3d/` and `textures/` only with rendered 3D |
| `src/engine/` | Shared code with no look of its own: beat grid, easings, text measuring, fonts, asset loading, captures, joins between shots, the [acts](docs/parts.md#acts) and the [parts](docs/parts.md) |
| `templates/film/` | What `npm run new` copies: a whole film at the level, in three shapes, with everything to replace in `product.tsx` |
| `tools/` | `cli/` holds the npm commands; the folders beside it do the work |
| `memory/` | The ideas and cards earlier films used, and what owners picked or turned down, so no film repeats one |
| `docs/tastes/` | Tastes: one page each, with a point of view, the products it suits and code of its own |
| `docs/` | The seven above, [assets](docs/assets.md) (where to get footage, pictures, sounds and fonts), a guide for each kind of work (`01` to `09`), [craft](docs/craft.md) and its pages, [briefs](docs/briefs.md) for other agents, [lessons](docs/lessons.md) |
| `references/`, `out/` | Other people's films, and everything generated. Never committed |

## Commands

`npm run <command> -- --help` says what each one takes.

| | |
| --- | --- |
| Start | `doctor` `ask` `explore` `new` `capture` |
| Learn | `study` `watch` |
| Find the idea | `cards` `direct` `sketch` `pick` |
| Build | `studio` `stills` `photos` `footage` `sounds` `fonts` `beats` `voice` `sound` `demo`, and with rendered 3D `textures` `3d` |
| Judge | `check` `frames` `bar` `pace` `smooth` `audit` `motion` `arc` `review` |
| Finish | `render` `master` |
| The kit itself | `assets` (what each film has in `public/`) `typecheck`, and `npm test` |

## Rules for code

- `npm run check -- <film>`, `npm test` and `npm run typecheck` pass before you call anything done.
- Frame numbers live in `timing.ts` only. Text on screen that appears in two places comes from one constant.
- A shot is a pure function of the frame: no `Math.random`, `Date`, timers or CSS transitions. Use `rand()` from
  `src/engine/motion.ts`.
- Load fonts with `filmFonts`, never from a web address. Measure text with `useWidths`, which waits for them; never guess
  a width.
- Every photo, clip, font, sample and 3D asset that is not yours gets a line: a film's in `films/<film>/credits.md`, the kit's own in `CREDITS.md`.
- No key in a file, a log or a commit. Paid steps show their cost with `--dry-run` and wait for a yes.
