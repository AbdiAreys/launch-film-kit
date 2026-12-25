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
| Learn a move from a film you admire | [Rebuild it](docs/rebuild.md) |
| Build the product's screens | [A real screen, as code](docs/app.md) |
| Design a move, a transition or a slow stretch | [Cinetic](.agents/skills/make-launch-film/cinetic/GUIDE.md), another author's work, bundled whole. Where it and this kit disagree, the kit's rules win |

## Ask first

**No film is designed before the person has been asked how it should feel and has picked a direction from pictures.** `npm run ask -- <film>` prints the questions, `npm run explore -- <film>` draws the three directions, and `new`, `demo`, `render`, `master` and `check` stop until both are done.
[The start](docs/start.md) says how, also when you were told to run alone.

## Look at a video one way

`npm run inspect -- shots <video>` (Gemini Helium watches it all and flags two or three moments), then `board` (the arc on one or two sheets), then `zoom` on a flagged moment (twenty frames at most). Never turn a video into pictures with ffmpeg or a script of your own. [Why, and how](docs/02-reference-study.md#look-at-a-video).

## Read in the order you need it

The skill [make-launch-film](.agents/skills/make-launch-film/SKILL.md#what-to-read-and-when) says what to open before the directions, what after, and what at each step. Do not read everything at once.

Each rule has one home and the other pages link to it. If two pages disagree, the one that is linked to is right: fix the other.

## Files

| Path | What is there |
| --- | --- |
| `films/<film>/` | One film: `brief.md` with the person's answers, `kit/` (the brand), `explore/` (the directions and the pick), `frames.md` (every frame, looked at), `timing.ts` (every frame number), `product.tsx` (everything that belongs to the product), `Film.tsx`, `shots/` for what the acts do not cover, `sound/`, and `blender/` with rendered 3D. `index.ts` registers it; there is no list to edit |
| `films/press/` | The standard: pace, motion, joins and sound. Match how it moves, never reuse its look. Its soda and guitar are rendered 3D, an extra no film needs |
| `films/hourfold/` and the rest | [Examples](docs/examples.md) for invented products, each another direction, taste and kind of business. Each has an `example.json` that says what to learn from it |
| `public/<film>/` | What the film loads: `photos/`, `clips/` (footage), `captures/` (the real product), `audio/`, `fonts/`; `3d/` and `textures/` only with rendered 3D |
| `src/engine/` | Shared code with no look of its own: beat grid, easings, text measuring, fonts, asset loading, captures, joins between shots, the [acts](docs/parts.md#acts), the [parts](docs/parts.md) and, in `app/`, [the product's screens](docs/app.md) |
| `templates/film/` | What `npm run new` copies: a whole film at the level, in four shapes, with everything to replace in `product.tsx` |
| `assets/` | What the kit gives a film: fonts, samples to play a score on, idea cards, and one real place to start in (`pictures/starter/`) |
| `tools/` | `cli/` holds the npm commands; the folders beside it do the work |
| `memory/` | The ideas and cards earlier films used, and what owners picked or turned down, so no film repeats one |
| `docs/` | The pages of each step, [tastes](docs/taste.md#3-take-one-taste-and-go-all-the-way) (a point of view each, with code), [assets](docs/assets.md) (where to get footage, pictures, sounds and fonts), a guide for each kind of work (`01` to `09`), [craft](docs/craft.md) and its pages, [briefs](docs/briefs.md) for other agents, [lessons](docs/lessons.md) |
| `references/`, `out/` | Other people's films, and everything generated. Never committed |

## Commands

`npm run <command> -- --help` says what each one takes.

| | |
| --- | --- |
| Start | `doctor` `ask` `explore` `new` `capture` |
| Go round again | `round` keeps the version they saw and what they said, then shows approved, last and now on one picture |
| Learn | `examples` `inspect` `study` `watch` |
| Find the idea | `cards` `direct` `sketch` `pick` |
| Build | `studio` `stills` `photos` `footage` `sounds` `icons` `fonts` `beats` `voice` `sound` `demo`, and with rendered 3D `textures` `3d` |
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
