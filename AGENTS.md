# Launch Film Kit

Launch films for software (an app, an AI agent, a developer tool, a platform; never a thing you can hold), made by a coding agent on one computer: many layered worlds that become each other, the product's own screens drawn in code, real photographs, motion design in Remotion, music and sound. Each one is the best thing anybody has made for that person, and could belong to nobody else.

**To make, finish or re-cut a film, open [make-launch-film](.agents/skills/make-launch-film/SKILL.md). It is short, it is the whole method, and it says when to open anything else.** A new film is a world film: one shape of the product goes through six whole places or more, the way [Moons](docs/media/moons.jpg) and [Press](docs/media/press.jpg) do. [The scope](docs/scope.md) is what it shares with the best films, and never how they look. Do not read the rest of the kit first.

| You were asked to | Follow |
| --- | --- |
| Show the product on its own screen, step by step | [A screen film](docs/screen-film.md) |
| Let one real thing or animal act it out | [An act film](docs/act-film.md). Only when they ask for it |
| Break down a reference film | [study-launch-films](.agents/skills/study-launch-films/SKILL.md) |
| Find the idea, when the ideas are all ordinary | [pitch-launch-film](.agents/skills/pitch-launch-film/SKILL.md) |
| Choose or fix the type | [set-film-type](.agents/skills/set-film-type/SKILL.md) |
| Make or fix the music and the mix | [score-launch-film](.agents/skills/score-launch-film/SKILL.md) |
| Take sound effects out, or make the few somebody asked for | [launch-sfx](.agents/skills/launch-sfx/SKILL.md) |
| Say what is wrong with a film | [review-launch-film](.agents/skills/review-launch-film/SKILL.md) |

On a cloud machine (Claude Code on the web, a container), run `bash tools/cloud/setup.sh` first, then read [On a cloud machine](docs/cloud.md).

## Five things that always hold

1. **[What a company would pay a studio for](docs/standard.md#enterprise-level-always), whether or not anybody asks for it.** A film is finished when the person who asked for it says so. Until then it is a cut, and you say so when you send it.
2. **Show it early.** Three ideas as pictures, one finished scene, twelve stills, and only then rough cuts. The person chooses. Their words beat every number and every reviewer.
3. **Each rule has one home,** and the other pages link to it. If two pages disagree, the one that is linked to is right: fix the other.
4. **A few things hold, and the rest is free:** six worlds, each built another way and three layers deep, in [a world film](.agents/skills/make-launch-film/SKILL.md), eight in [a screen film](docs/screen-film.md#what-holds-and-what-is-yours), seven steps in [an act film](docs/act-film.md), and in every kind [burst, then rest](docs/pictures/level.md#burst-then-rest): much moves, and then nothing new comes until it has been seen, by [a plan of fast and slow parts](docs/rhythm.md) that is written first. Hold them, then surprise.
5. **Each kind of film is measured by its own rules.** `**Look:**` in `brief.md` says which one it is, `world` for a new film, `product` for a screen film, `act` for an act film, `kinetic` and three more for the older [films made of pictures](docs/pictures/README.md), and `check`, `bar` and `qa` read it there.

## Files

| Path | What is there |
| --- | --- |
| `films/<film>/` | One film: `brief.md`, `timing.ts` (every frame number), `kit.tsx` (colours, letters, parts; a film of pictures keeps its colours in `theme.ts`), `Film.tsx`, `shots/`, `sound/`, and `blender/` with rendered 3D. `index.ts` registers it; there is no list to edit |
| `films/moons/`, `films/press/` | **The examples of a new film**, both about this kit: [Moons](films/moons/README.md#frame-by-frame), one shape in about twenty old pictures and the balance of movement and rest to aim for, and [Press](films/press/README.md#frame-by-frame), four products that each grow out of the one before. Learn how they are made, never reuse their look |
| `films/slowlane/`, `films/bygone/` | The examples of a screen film, for invented products: [how they and a third one were built](docs/three-films.md), and [Slowlane](films/slowlane/README.md) and [Bygone](films/bygone/README.md) frame by frame. Take over how they are made, never their look |
| `films/sayso/` | A screen film without a window: calm lines set its pace, four cursors are its actors, and the product is one sentence. [Why and how](films/sayso/brief.md) |
| `films/chameleon/` | The example of an act film, for an invented product: [frame by frame](films/chameleon/README.md) |
| `films/rooster/` | A second act film for the product of Chameleon, with another animal. [Its idea](films/rooster/README.md) is worth reading |
| `films/dot/` | A second film about the kit, only to see how a product's screen is drawn in code. It does not explain its product, so it is no example of a film |
| `films/hourfold/` | An older example, for an invented product: one device on plain ground |
| `public/<film>/` | What the film loads: `photos/`, `audio/`, `fonts/`, `captures/` (the real product, to draw its screens from); `3d/` and `textures/` only with rendered 3D |
| `src/engine/` | Shared code with no look of its own: beat grid, easings, text measuring, fonts, asset loading, captures, joins between shots, and the [parts](docs/parts.md): how everything moves (`flow.ts`), a picture with depth and the way into the next one (`world.tsx`), a product's screen (`product.tsx`), cursors with a character (`hands.tsx`), a photograph that acts (`puppet.tsx`), letters as shapes (`letters.ts`) |
| `src/cinetic/` | 192 finished moves by [Leonxlnx](https://github.com/Leonxlnx/cinetic): type, joins, camera, interface, objects. `npm run pieces` finds one by its job. Take the move and never its look, one or two in a film ([how](docs/parts.md#pieces)) |
| `templates/` | What `npm run new` copies: `world/` for a new film, `film/` with `--screen`, `act/` with `--act`, `picture/` with `--picture` |
| `tools/` | `cli/` holds the npm commands; the folders beside it do the work |
| `memory/` | The devices earlier films used and what owners picked, so no film repeats one |
| `docs/` | A guide for each kind of work (`01` to `09`), [the product's screen in code](docs/ui.md), [craft](docs/craft.md) and its pages, [rhythm](docs/rhythm.md), [lessons](docs/lessons.md), [the scope](docs/scope.md) of a new film and [examples](docs/examples.md) from the films it was drawn from. `docs/pictures/` goes deeper into chains, plates, flashes and rests |
| `references/`, `out/` | Other people's films, and everything generated. Never committed |

## Commands

`npm run <command> -- --help` says what each one takes.

| | |
| --- | --- |
| Start | `doctor` `new` `capture` |
| Learn | `study` `watch` |
| Find the idea | `spark` `direct` `sketch` `pick` |
| Build | `studio` `stills` `photos` `fonts` `pieces` `music` `beats` `sound` `demo`, and with rendered 3D `textures` `3d` |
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
- A new rule or check has to let the example of its kind pass: `films/slowlane` or `films/bygone`, `films/chameleon`, `films/moons` and `films/press`. If it fails, the rule is wrong (`tools/qa/verdicts.test.mjs`).
- Before the kit itself is called better, make three proofs for three products that have nothing in common, and lay twelve frames of each side by side. If they look like one film in three colours, the kit has a look of its own, and that is a fault.
- The bar only goes up. Never write a verdict, an answer of a reviewer or a word of the owner yourself.
- A check that fails is about the film, so change the film. Never add movement, words or a comment only to get past a check or a number, and never change a check while you make a film. If one is wrong, say so in your report.
- No key in a file, a log or a commit. Paid steps show their cost with `--dry-run` and wait for a yes.
