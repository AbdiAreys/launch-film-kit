# Launch Film Kit

Make a launch film for software on one computer (an app, an AI agent, a developer tool, a platform; never a thing you can hold): motion design in Remotion, real photographs, the real product on screen, a
score and foley locked to the picture. This file is the map; the skills hold the method.

**Every film is made at [enterprise level](docs/standard.md#enterprise-level-always), whether or not anybody asks for it: what a company would pay a studio for.** Good enough is not finished. A film is finished when `npm run qa -- <film>` says `READY TO SHOW`, or when its owner says so. Until then it is a cut, and you
say so when you send it.

## Start here

On a cloud machine (Claude Code on the web, a container), run `bash tools/cloud/setup.sh` before anything else, then read [On a cloud machine](docs/cloud.md).

| You were asked to | Follow |
| --- | --- |
| Make, finish or re-cut a launch film | [make-launch-film](.agents/skills/make-launch-film/SKILL.md), the director. It calls the others |
| Break down a reference film | [study-launch-films](.agents/skills/study-launch-films/SKILL.md) |
| Find the idea | [pitch-launch-film](.agents/skills/pitch-launch-film/SKILL.md) |
| Choose or fix the type | [set-film-type](.agents/skills/set-film-type/SKILL.md) |
| Make or fix the sound | [score-launch-film](.agents/skills/score-launch-film/SKILL.md) |
| Say what is wrong with a film | [review-launch-film](.agents/skills/review-launch-film/SKILL.md) |
| Design a move, a transition or a slow stretch | [Cinetic](.agents/skills/make-launch-film/cinetic/GUIDE.md), another author's work, bundled whole. Where it and this kit disagree, the kit's rules win |

## Read these first

For a film, seven files before the first frame, about 96 KB in all, and the pages of the two example films, 21 KB. Everything else waits until its step.

1. [make-launch-film](.agents/skills/make-launch-film/SKILL.md): the method, its gates, room to play, and the rules. It has a table of
   [what to open at each step](.agents/skills/make-launch-film/SKILL.md#what-to-read-and-when).
2. [Explain it first](docs/explain.md): what the film has to say, and how a picture says it. Nothing is designed before this.
3. [Where taste comes from](docs/taste.md): find the look, never invent it. Leave the average, then five steps with a command behind each. No film longer than 14 seconds is drawn before they came to something, and `check` fails a brief that does not say what was found. With it, for the frame itself, goes [where things stand](docs/balance.md).
4. [The level](docs/level.md): what a finished film does, second by second and in numbers. Its heart is [overload the eye](docs/level.md#overload-the-eye): five things move at once, all the time.
5. [Chains](docs/chains.md): the idea, and how one thing becomes the next.
6. The look, which is [art or flat motion and never a texture](docs/level.md#art-or-flat-never-a-texture). A new film starts from [kinetic](docs/kinetic.md): the product's one control and the things it works on, made many, moved like [Press](docs/media/press.jpg). The other one is [tech](docs/tech.md). An old picture is [a flash](docs/flashes.md), half a second on a word that means something else too. A whole film of them is [for the few products that are about them](docs/plates.md).
7. [Parts](docs/parts.md): the moves that are ready as code.

Before you show a film to anybody: [the standard](docs/standard.md) it is graded on, and [the round](docs/08-review-loop.md) that grades it.

**[Nothing comes from your head](.agents/skills/make-launch-film/SKILL.md#nothing-comes-from-your-head).** Pictures, shape, colours, moves, letters and the level each have a place to look and a command that opens it. The commands count what was opened, and a film for which nobody looked is not graded, so it cannot be rendered long either.

Each rule has one home and the other pages link to it. If two pages disagree, the one that is linked to is right: fix the other.

## Files

| Path | What is there |
| --- | --- |
| `films/<film>/` | One film: `brief.md`, `timing.ts` (every frame number), `theme.ts`, `kit.tsx`, `Film.tsx`, `shots/`, `sound/`, and `blender/` with rendered 3D. `index.ts` registers it; there is no list to edit |
| `films/press/` | The example, about this kit: [what it does, frame by frame](films/press/README.md#frame-by-frame). It is the level for explaining and for movement. Learn how it is made, never reuse its look |
| `films/moons/` | The example for care in a frame, also about this kit: [frame by frame](films/moons/README.md#frame-by-frame). It stands on old pictures from end to end, and a film about a product does not |
| `films/dot/` | A second film about the kit, only to see how a product's screen is drawn in code. It does not explain its product, so it is no example of a film |
| `films/hourfold/` | An older example, for an invented product: one device on plain ground |
| `public/<film>/` | What the film loads: `photos/`, `audio/`, `fonts/`, `captures/` (the real product, to draw its screens from); `3d/` and `textures/` only with rendered 3D |
| `src/engine/` | Shared code with no look of its own: beat grid, easings, text measuring, fonts, asset loading, captures, joins between shots, and the [parts](docs/parts.md) |
| `src/cinetic/` | 192 finished moves by [Leonxlnx](https://github.com/Leonxlnx/cinetic): type, joins, camera, interface, objects. `npm run pieces` finds one by its job. Take the move and never its look, one or two in a film ([how](docs/parts.md#pieces)) |
| `templates/film/` | What `npm run new` copies |
| `tools/` | `cli/` holds the npm commands; the folders beside it do the work |
| `memory/` | The devices earlier films used and what owners picked, so no film repeats one |
| `docs/` | The pages above, a guide for each kind of work (`01` to `09`), [the product's screen in code](docs/ui.md), [craft](docs/craft.md) and its pages, [briefs](docs/briefs.md) for other agents, [lessons](docs/lessons.md) |
| `references/`, `out/` | Other people's films, and everything generated. Never committed |

## Commands

`npm run <command> -- --help` says what each one takes.

| | |
| --- | --- |
| Start | `doctor` `new` `capture` |
| Learn | `study` `watch` |
| Find the idea | `spark` `direct` `sketch` `pick` |
| Build | `studio` `stills` `photos` `fonts` `pieces` `beats` `sound` `demo`, and with rendered 3D `textures` `3d` |
| Judge | `qa` (new agents look at every frame, take the sound apart and grade the film), `listen` (what the sound is like, in words, for an agent that cannot hear), `check` `bar` `pace` `smooth` `audit` `motion` `arc` `review` |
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
- A new rule or check has to let `films/press` pass. Its owner approved that film, so if it fails, the rule is wrong (`tools/qa/verdicts.test.mjs`).
- Before the kit itself is called better, make three proofs for three products that have nothing in common, and lay twelve frames of each side by side. If they look like one film in three colours, the kit has a look of its own, and that is a fault.
- The bar only goes up. Never write a verdict, an answer of a reviewer or a word of the owner yourself.
- A check that fails is about the film, so change the film. Never add movement, words or a comment only to get past a check or a number, and never change a check while you make a film. If one is wrong, say so in your report.
- No key in a file, a log or a commit. Paid steps show their cost with `--dry-run` and wait for a yes.
