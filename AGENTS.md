# Launch Film Kit

Launch films for software (an app, an AI agent, a developer tool, a platform; never a thing you can hold), made by a coding agent on one computer: the product's own screens drawn in code, motion design in Remotion, music and sound.

**To make, finish or re-cut a film, open [make-launch-film](.agents/skills/make-launch-film/SKILL.md). It is short, it is the whole method, and it says when to open anything else.** Do not read the rest of the kit first.

| You were asked to | Follow |
| --- | --- |
| Make a film that stands on pictures instead of a screen | [Films made of pictures](docs/picture-film.md), the other kind, with rules of its own |
| Break down a reference film | [study-launch-films](.agents/skills/study-launch-films/SKILL.md) |
| Find the idea, when the ideas are all ordinary | [pitch-launch-film](.agents/skills/pitch-launch-film/SKILL.md) |
| Choose or fix the type | [set-film-type](.agents/skills/set-film-type/SKILL.md) |
| Make or fix the sound | [score-launch-film](.agents/skills/score-launch-film/SKILL.md) |
| Say what is wrong with a film | [review-launch-film](.agents/skills/review-launch-film/SKILL.md) |

On a cloud machine (Claude Code on the web, a container), run `bash tools/cloud/setup.sh` first, then read [On a cloud machine](docs/cloud.md).

## Five things that always hold

1. **[What a company would pay a studio for](docs/standard.md#enterprise-level-always), whether or not anybody asks for it.** A film is finished when the person who asked for it says so. Until then it is a cut, and you say so when you send it.
2. **Show it early.** Twelve stills before anything moves, then rough cuts. The person's words beat every number and every reviewer.
3. **Each rule has one home,** and the other pages link to it. If two pages disagree, the one that is linked to is right: fix the other.
4. **Eight things hold in a product film, and the rest is free** ([which](.agents/skills/make-launch-film/SKILL.md#what-holds-and-what-is-yours)). Hold them, then surprise.
5. **Two kinds of film, two sets of rules.** A product film is calm and quick by turns. A film made of pictures moves everywhere at once. `**Look:**` in `brief.md` says which one it is, and `check`, `bar` and `qa` measure it by its own rules.

## Files

| Path | What is there |
| --- | --- |
| `films/<film>/` | One film: `brief.md`, `timing.ts` (every frame number), `theme.ts`, `kit.tsx`, `Film.tsx`, `shots/`, `sound/`, and `blender/` with rendered 3D. `index.ts` registers it; there is no list to edit |
| `films/slowlane/`, `films/bygone/` | **The examples of a product film**, for invented products: [how they and a third one were built](docs/three-films.md), and [Slowlane](films/slowlane/README.md) and [Bygone](films/bygone/README.md) frame by frame. Take over how they are made, never their look |
| `films/press/` | The example of a film made of pictures, about this kit: [what it does, frame by frame](films/press/README.md#frame-by-frame). Learn how it is made, never reuse its look |
| `films/moons/` | Another one, made of old pictures: [frame by frame](films/moons/README.md#frame-by-frame) |
| `films/dot/` | A second film about the kit, only to see how a product's screen is drawn in code. It does not explain its product, so it is no example of a film |
| `films/hourfold/` | An older example, for an invented product: one device on plain ground |
| `public/<film>/` | What the film loads: `photos/`, `audio/`, `fonts/`, `captures/` (the real product, to draw its screens from); `3d/` and `textures/` only with rendered 3D |
| `src/engine/` | Shared code with no look of its own: beat grid, easings, text measuring, fonts, asset loading, captures, joins between shots, the parts of a product film (`product.tsx`) and the [others](docs/parts.md) |
| `src/cinetic/` | 192 finished moves by [Leonxlnx](https://github.com/Leonxlnx/cinetic): type, joins, camera, interface, objects. `npm run pieces` finds one by its job. Take the move and never its look, one or two in a film ([how](docs/parts.md#pieces)) |
| `templates/` | What `npm run new` copies: `film/` for a product film, `picture/` with `--picture` |
| `tools/` | `cli/` holds the npm commands; the folders beside it do the work |
| `memory/` | The devices earlier films used and what owners picked, so no film repeats one |
| `docs/` | A guide for each kind of work (`01` to `09`), [the product's screen in code](docs/ui.md), [craft](docs/craft.md) and its pages, [briefs](docs/briefs.md) for other agents, [lessons](docs/lessons.md) |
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
- A new rule or check has to let the example of its kind pass: `films/slowlane`, `films/bygone` or `films/press`. If it fails, the rule is wrong (`tools/qa/verdicts.test.mjs`).
- Before the kit itself is called better, make three proofs for three products that have nothing in common, and lay twelve frames of each side by side. If they look like one film in three colours, the kit has a look of its own, and that is a fault.
- The bar only goes up. Never write a verdict, an answer of a reviewer or a word of the owner yourself.
- A check that fails is about the film, so change the film. Never add movement, words or a comment only to get past a check or a number, and never change a check while you make a film. If one is wrong, say so in your report.
- No key in a file, a log or a commit. Paid steps show their cost with `--dry-run` and wait for a yes.
