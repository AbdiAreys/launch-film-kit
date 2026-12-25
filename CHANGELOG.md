# Changelog

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

### Added

- `npm run inspect` is the one way to look at a video. Gemini Helium watches all of it first and writes a timed shot list with two or three moments to look at, `board` puts the whole arc on two sheets at most, and `zoom` shows one flagged moment in twenty frames at most. A hook stops ffmpeg commands that turn a video into pictures.
- `npm run photos -- tidy <film>` puts the pictures the film does not use aside and writes its credits again.
- [Sorrel](films/sorrel), an example made of photographs, for an invented bakery whose shelves turn into its app.
- [Halyard](films/halyard/README.md), an example film for an invented app that finds a sailing boat its crew: one camera, no cut, and the water carries the words, the wakes and the screen.
- `npm run check` names the stretches in which `timing.ts` starts nothing new, before anything is drawn.
- `npm run sound` ends with the arc of the mix and fails a score that never builds.
- `npm run demo` ends with the stretches in which the film stands still, so that the next thing can start before them.
- `npm run explore` measures how long each moving board stands still at its start, its end and between.
- `src/engine/Live.tsx` puts a mark or a shader the brand already draws with WebGL inside a film.
- `npm run fonts -- use` takes several files of your own at once, one for each weight, and reads the weight from the file.
- [In place](docs/tastes/in-place.md), a taste with a scene to start from: a lit wall in a photograph turns to face us and is the product's screen. `src/engine/doors-math.ts` and `Doors.tsx` lay a screen on any wall whose corners you know, dive into a picture, open the next place out of a tab, and stand words behind what is nearer.
- `npm run new -- <film> --shape tour`: a whole film for an app or a site, 28 seconds, seven places, each opening into the next, with full screens, a phone, a real sky and its sound.
- `npm run photos -- place`, `look`, `view` and `corners`: a real place photographed all the way round, flat views cut out of it, and a grid to prove the corners of a wall.
- [A real screen, as code](docs/app.md): `src/engine/app/` has rows, tiles, tables, pages, charts, a phone and some forty other parts of a product's screen, with no look of their own, and the page says how much a real screen holds and how fast it moves.
- [Learn a move by rebuilding it](docs/rebuild.md): how to measure a film, lay your frames beside it, and how the hard moves are made.
- [What well-liked clips have in common](docs/taste.md#what-well-liked-clips-have-in-common), counted over 66.
- [Churr](films/churr/README.md), an example film for an invented app that says which bird sang. Every screen is drawn from one recording, and `cues.json` takes such a [recording under the whole film](docs/07-sound.md#a-recording-under-the-whole-film).
- `picture.tsx`: photographs through a colour ramp, one picture turning into another in cells, words between the things in a picture. `Weave`, `Crumble`, `Ribbons` and `Slab` for a change that should be strange.
- `npm run explore` and `npm run check -- <film> --picture` name two lines that run into each other, a line that fills its button or card to the side, and a heading whose feet are covered.
- The [examples](docs/examples.md) have their pictures and a small copy of each film.
- `npm run check -- <film> --picture` says when the last line of a film arrives too late to be read before it stops, and `npm run footage -- get ... --faster 8` takes a stretch as a time-lapse.
- [Balance](docs/balance.md): where the thing stands, where the words sit, what stays empty and where the eye is, from 2,500 arrangements in 68 launch films. Every direction now says what is heavy and what answers it, `npm run explore` reads the place of the words off the boards, and `npm run check -- <film> --picture` names words that are too small, stuck to the side, always in the middle or a long way from the last.
- [Leggio](films/leggio/brief.md), an example film for software: an invented tool that keeps the parts of an orchestra the same. Its interface is the sheet music itself, so eight cut bars fold out of every part, the parts sort into a score, and the score leaves for 29 music stands. All drawn in code, notes included.
- [The slate](docs/start.md#5-the-slate): what the person approves is the first code of the film. Every board file exports its `LOOK`, `npm run new` copies the picked boards to `films/<film>/slate` and plays them in time with a score, and the shots take every colour, letter and line from there. The three other shapes stay, to learn from.
- `npm run icons` finds a shape in about 200 open icon sets and writes its outline and its credit into the film, and `npm run photos -- material` finds paper, cloth and wood to stand things on. Neither needs a key. `photos` also searches the Rijksmuseum and the Smithsonian.
- `npm run round`: keeps the version they saw and what they said about it, point by point, and puts what was approved, the last version and the new one on one picture. [What they said, and what they meant](docs/08-review-loop.md#what-they-said-and-what-they-meant).
- [The screen gives way to the film](docs/software.md#the-screen-gives-way-to-the-film): what of a real interface stays true and what the film may change, with `<Pieces>`, which takes a screen apart and lays its parts out again in the scene's material.
- [Teasel](films/teasel/brief.md), an example film in the taste [nap](docs/tastes/nap.md), with what was wrong in its first render and what was done about it. `nest` lays a sheet into the pile, and `Nap` takes a light that crosses the cloth.
- [Setdown](films/setdown/brief.md), an example film: a practical one, for an invented bench mat that draws round every part of a watch and turns dark round the screw that was forgotten. One place, one camera, everything drawn in code, and `example.json` says what to take from it.
- A scene to start from for [relief](docs/tastes/relief.md#the-scene-to-start-from): a week at a clinic, where every booking weighs on the land, and the last words lie under the hill until it has gone.
- `films/lowroad`, an example: the taste [relief](docs/tastes/relief.md) as a whole film, for an invented app that finds the quiet way through a town. A line is pulled down in the app and the walk slides off the hills.
- `films/douse`, an example: a surreal film for an invented lid that goes over a phone. A checked table sinks round the phone, the letters leave the book, and the lid is pulled shut. All of it is arithmetic on a canvas, with no picture that is not ours.
- [Taste](docs/taste.md): how to choose well with no reference film. Write down the average and leave it, take one taste for each direction and go all the way, choose between two and never score one. References are now optional everywhere.
- `npm run explore -- <film> --read` reads the code of the boards and refuses the ones nobody designed: boxes with text, a font that was never loaded, a sheet tilted two degrees, spaced capitals, pills, glows, a word that blinks into another, a taste that is named and not used. Each direction now has its own file. `npm run check` names the same signs in a finished film.
- [In use](docs/placement.md): the product does its real job in its real place, and the place is different afterwards. Every direction answers where, when, what calls for it and what changed, and has a board of it.
- [Software in motion](docs/software.md): how data acts, how a flat frame gets depth, and how a film moves somebody with nobody in it.
- [Examples](docs/examples.md): a shelf of films for products that do not exist, each with what to take from it and what is its own. `npm run examples` lists them, and `--beside <film>` puts your frames next to theirs.
- Two examples: [Greylag](films/greylag), a suitcase iron and a shirt whose stripes turn into sentences where it has passed, and [Noonward](films/noonward), a calendar in low sun.
- [Low sun](docs/tastes/low-sun.md), a taste of its own: one hard sun over a flat page, where the shadow of a thing says what the thing does not. `src/engine/Sunlit.tsx` and `sun.ts` draw it with true lengths, soft far ends, shadows that
  climb onto the next thing, and sentences made of the light that falls through a wall. No WebGL and no Blender.
- [One line](docs/tastes/one-line.md), a taste of its own: flat strong colours and one thick line that carries the words, becomes the product's screen and is the next place when the camera goes into it. `src/engine/stroke.ts` and `Ribbon.tsx` bend a line without
  shrinking it, let loops grow out of it so that it writes a word, and hide the next scene inside it.
- [A test for every ground](docs/craft-look.md#ground-and-colour): what in the product it comes from, and what changes it.
- [Engraved](docs/tastes/engraved.md), a look in which one set of lines draws the whole film: a crowd, the rules of a table, a picture, a seal. `src/engine/lines.ts` and `src/engine/Threads.tsx` do it, with writing inside a line that shows when the camera is close.
- [Nap](docs/tastes/nap.md), a taste with its own code: a ground of thousands of the product's marks that an edge, a pointer or a press can comb, and words written in it by the way the marks lean (`src/engine/lean.ts`, `src/engine/Nap.tsx`). [Three questions](docs/craft-look.md#ground-and-colour) now test any ground.
- [Relief](docs/tastes/relief.md), a taste: the ground is land whose height is what the product measures. `src/engine/land.ts` and `src/engine/Relief.tsx` draw it in flat inks with real shadows, find the low way through it, turn a word into a valley, and print words and an interface on its layers.
- [The start](docs/start.md): no film before somebody was asked. `npm run ask` puts nine questions in one message, `npm run explore` draws three directions with three boards each on one page, and the person picks. `npm run new`, `demo`, `render`, `master` and `check` stop until that is done. Films from before this are left alone.
- [Four directions](docs/directions.md): surreal, practical, motion or tech, and what each changes. The person picks, never the agent.
- [Every single frame](docs/08-review-loop.md#every-single-frame): `npm run frames` lays out all of them, thirty on a sheet, with a page to write down what you saw. After a change only the seconds that changed come back. `master` stops while one has not been looked at.
- [Native](docs/native.md): nothing is pasted on. Words stand on something in the shot, the product's screen is built from what is already there, the brand's character is whole and lit by the scene, footage keeps its own colours, and the film is one place with one camera. `src/engine/place.ts` and `Planted.tsx` are the code.
- [Where to get things](docs/assets.md): every free source of footage, pictures, sounds, music, fonts and icons, with what each licence asks for. `npm run footage` searches the Internet Archive, NASA, Wikimedia Commons, Pexels and Pixabay, shows what is inside a film and takes out one stretch. `npm run sounds` finds recordings and music.
  `npm run photos -- cleveland` and `wellcome` are two more museums. `<Clip>` plays footage one picture a frame.
- [Collage](docs/collage.md), a third look beside tech and colour: dark and surreal, pictures that flash past in one shape, half picture and half characters, quiet type. `src/engine/collage.tsx` has the parts, and `npm run bar` holds it to numbers of its own.
- [A voice-over](docs/07-sound.md#a-voice-over), offered once and never added without a yes: `npm run voice` speaks with ElevenLabs, with files from any other tool or a microphone, or free on this computer. It checks what was said, times every word, and the mix makes room for it.
- [Hype music](docs/craft-sound.md#hype): how to write it at 120 or 150 beats a minute without a key.
- `npm run photos -- art`, `space`, `commons` and `web` find museum art, NASA pictures and free photographs, without a key.
- `npm run render -- <film> --light`: the same film at 720p with a quarter of the blur samples, for a small computer.
- `npm run doctor` says whether this computer should be offered rendered 3D, and `npm run 3d` refuses where it would take a night (`--anyway` insists).
- [A moment of depth](docs/parts.md#a-moment-of-depth): `src/engine/space.ts` tips a flat drawing back, swings a door out of it or gives a word sides, for a second or two. It is arithmetic and SVG, with no WebGL and no Blender, so every computer can draw it.
- The rule is now plain: [films are flat 2D](docs/level.md#what-carries-it) and complete without 3D, which is an extra.
- [Idea cards](docs/chains.md#the-cards): `npm run cards -- <film>` deals three to each thing a film shows, out of 183 moves read off finished launch films, plus two of 17 things none of them tried. Each says why the
  move works and how it is made, and none says how it looked. Used cards and cards an owner turned down are remembered.
- [The join plan](docs/chains.md#the-join-plan) in `brief.md`: what stays over every cut, its job before and after, and why only this product. `npm run check` names the cuts without a line. Older briefs are left alone.
- [A drawing made of grains](docs/parts.md#a-drawing-made-of-grains): draw a thing once and it can pour in, stand and leave as the next thing.
- Eleven electronic voices for the score (`synth-pluck`, `synth-bass`, `synth-pad` and others), made from sums of partials, so there is no recording and no licence behind them.
- `npm run doctor` says when Chrome on Linux cannot find the graphics card, and the phone copy may spend more bits on a busy second.
- `<Cuts world={World} />` for a film that is one continuous place: shots without words of their own need no component, and `check` knows it.
- `npm run render -- <film> --concurrency N`; `npm run sound` says when an effect covers the music and when picked takes are not used; long effect takes no longer stall it.
- A `zoom` and a `whip` now cross the cut at one speed. The zoom used to leave at 12.8% a frame and land at 1.8%; now it is 6.9% and 6.4%, with a longer brake. A film with one of these joins renders a little differently.
- [The brand kit](docs/brand.md) comes before the film, gathered from the product: its one real control, its screens, what people make with it, its mark. It asks for no invented character or scene. Films made without one
  moved well and looked like rectangles and lines. `npm run bar` says when even the richest frames hold little to look at, and the review asks for every thing in a frame by name.
- [Range](.agents/skills/set-film-type/SKILL.md#range): weight, size and face each get a meaning, and a film uses them. `<Runs>` sets one sentence in pieces of different weight, size or face on one
  baseline, and `npm run audit` says `type-flat` when every large line has the same weight.
- [What carries a film](docs/level.md#what-carries-it): motion design. Counted over 80 recent launch films, type, interface and flat graphics carry 52, and a rendered object carries 4.
  [What can act](docs/parts.md#what-can-act) lists the cast of a flat film.
- `npm run audit` finds sentences that never stand still long enough to read, letters that are bold most of the time, and pale boxes with nothing in them. The limits come
  from 82 recent launch films ([the numbers](docs/craft-look.md#measured)).
- `brief.md` asks for the company's own colours, typeface, key picture and what a rival could not show. `npm run check` says which are still blank.
- [The frame at rest](docs/level.md#the-frame-at-rest): what a still moment has to look like.
- `data-word` marks letters drawn as shapes, so `--no-words` hides them and `check --picture` sees when they are cut off or covered.
- [The tech look](docs/tech.md), and `**Look:** tech` or `colour` in `brief.md`. New films start dark, with one signal colour. `npm run bar` holds each look to its own
  numbers, measured on twelve software and AI launches, and no longer pushes every film towards bright grounds.
- The example film ends on its melon wedge turning into a chrome play mark, one move from the shot before (`films/press/blender/chrome.py`).
- The example film's music runs into the can lid without a gap, and the sound guide no longer tells you to stop the band before a drop.
- Tech parts: `Night`, `Filmed`, `Lamps`, `Cells` and `plot` (`src/engine/tech.tsx`).
- No faces from online photos. `npm run photos` turns down a search for people, leaves people out of the results and stops at a photo that shows a face, and
  `npm run check` fails a film with one. A stock licence covers the picture, not the person in it ([photos](docs/06-photos.md#people)).
- [Chains](docs/chains.md) and [worlds](docs/worlds.md): the kit's method is now one thing turning into the next, in real places, instead of a device on plain ground.
- [The level](docs/level.md): what a finished film does second by second, and the numbers it is held to. `npm run bar` now measures how fast a film starts,
  how long you wait for something new, how much colour and how many places it has. `**Energy:** calm` in `brief.md` is for a quiet film.
- [Parts](docs/parts.md): the moves of the example film as shared code. Letters that take any width and push each other, one outline becoming another,
  moving fronts, words as windows, a film showing its own shots.
- `npm run fonts -- stretch` turns any words into letters that can be redrawn at every width and weight. `npm run photos -- outline` finds the outline of a cut-out photograph.
- A new starter film: plain type and one card that crosses every cut, so it moves on frame 1 and suggests no idea. It has a real tune. `npm run check` fails a film that
  still shows its stand-ins.
- `declared` in `timing.ts`: a jump or a half-made word that is meant, with its reason. `npm run smooth` and `npm run audit` still print it, marked. It may cover 15% of a film.
- `**Code on screen:** last card` in `brief.md` allows the one line that installs the thing, and still warns about any other code.
- `npm run check` warns when a film's stretched letters come from another font than its own. `npm run fonts -- stretch --why` says it is meant.
- Anybody, Mona Sans and Roboto Flex in the font catalogue, and the range of widths of every family in it that has one.
- The order to read the docs in, and what an agent that works alone does at a gate that needs somebody else.
- `films/press`, a 38-second film about the kit made this way. It is the example the skills point to.
- `npm run stills -- <film> --no-words` hides all type, to see whether the pictures say anything on their own.
- `npm run photos -- cut --ellipse` cuts a plate or a cup by its shape, `bw --keep-colour` keeps a cut-out's alpha, and `credits` also writes the page to
  post with the film.
- `npm run review` holds a film without reference films to [the level](docs/level.md).
- `npm run smooth` finds every frame that jumps and every stretch where nothing moves.
- [`Shutter`](src/engine/Shutter.tsx): real motion blur for the fast stretches of a flat scene.
- `npm run check` warns when code, a command or a file name is on screen, unless `brief.md` says the viewers write code.
- The sampler has a classical guitar (FreePats, public domain), and `roll` strums a chord.
- A direction engine that finds the film's idea before anything is built. [The method](docs/direct.md): dig sourced facts, have another model write the obvious film so it is banned, write many "X is also Y" ideas, sketch one still each, and a person picks from a contact sheet. `npm run direct`, `npm run sketch` and `npm run pick`. Abstract and product films use the same steps; a dial says how much of the film shows the product working.
- [Moves](docs/moves.md): the eight ways people found the idea in 41 studied launch films.
- `npm run audit` measures a film's fixed region (from `score.md` or `--invariant`) across every cut. A film whose fixed thing holds may flip its ground at every cut; one whose fixed thing breaks fails.
- Printed photographs: halftone, stencil, dot grid and grade through `@remotion/effects`, and two-ink riso, line screen and ordered dither ([craft-look](docs/craft-look.md#printed-photographs)). `npm run check` fails a film that simulates a material with an effect.
- `memory/devices.log`: every idea a film picks is struck for later films.
- `| cut: <reason>` on a line of `devices.md` strikes an idea before anyone draws it, and the contact sheet keeps the reason.
- `npm run photos` and `npm run fonts` work for a film that only has a `direction/` folder, so sketches use real photos and type.
- The sampler can slide between notes, and has vibraphone, upright bass and brushed drums.
- `npm run check -- <film> --picture` reads every word off the page and names the ones that are cut off, covered, or outside their box.

### Changed

- The instructions were read by two other models, and every place where two pages disagreed is settled in one: new places and the one place, the size of words, code on screen, tilted screens, filters on pictures, the last note, and where ideas may come from. Pages are read when they are needed and not all at the start.
- Type is small, in a normal face at a medium weight, unless the brand has its own. `npm run audit` no longer warns when a film keeps to one weight.
- The collage look is one continuous place by default. A run of quick cuts is a choice, one at most, and no filter goes over everything.
- The dark look has [a table of moves](docs/collage.md#moves-that-real-films-use) seen frame by frame in real films, and films take their moves from it, from the chains or from a film they studied. A picture that is swapped never bounces.
- Pictures from the internet are welcome when [their licence allows it](docs/06-photos.md#what-may-be-used), and a person in a photo is a question with an answer, no longer an error. Generated people and AI video stay out.
- The press film is the standard for pace, motion, joins and sound. Agents match how it moves and never copy its look.
- The product leads the picture: rendered 3D and drawn characters are extras no film needs.
- Photographs and rendered 3D are now accents that have to pass a test, not the starting point. The order of choice in [worlds](docs/worlds.md), the skills, the brief and the messages of the checks all say so.
- Things move, sentences stand. The rules that kept everything moving at all times are gone. A line arrives once, settles and is read.
- A film starts from one finished picture that only this company could have, before the chain. The brand's own typeface comes first.
- A tech film needs less movement (5, was 8, and 4 in the first 1.5 seconds). Both looks may stand still for 15.5% of the time, as the studied films do.
- The starter film uses medium letters, turns its card once for each thing, and carries a dashed outline instead of a blank white card. Films made from it had copied both.
- One limit for time standing still in `npm run bar` and the docs. The numbers of both looks are in [one table](docs/level.md#in-numbers), and the smallest sizes of
  type in [another](docs/craft-motion.md#type).
- The Colab guide says how to read the log, bring back one file and check that it arrived whole.
- The example briefs are tech launches: a monitor, a coding agent, a gadget.
- `npm run photos -- cut` always uses the model for objects. `--object` still works and changes nothing.
- The treatment and pitch files are gone. The plan is one page, `brief.md`, and `timing.ts` ([how](docs/03-treatment.md)).
- `npm run new` starts at 120 BPM and 36 seconds, and takes 150.
- A steady bass or level is advice in `npm run bar`, not a failure.
- The make-launch-film skill is six steps, and its main gate is eight finished seconds in motion instead of an approved still.
- Rendered 3D no longer waits for the owner to ask. It has to be textured, nameable and make a movement possible.
- Effects that imitate a material are a warning, not an error: the test is a photograph of the real thing beside it.
- The pitch skill collects things and writes chains. The direction engine stays as the route for films about a name or a mood.
- No slow pushes, pulls or drifts of the frame. The camera goes somewhere and lands, or it stands still ([why](docs/lessons.md#picture)).
- Every command answers `--help`, and a wrong film, shot, frame or flag gets a plain sentence instead of a stack trace. `npm run stills` asks which film when there are several.
- [AGENTS.md](AGENTS.md) is shorter and lists every command. Rules that were told in several guides are told in one.
- Transparent 3D sequences pack faster.
- No more runs of full-screen number cards that flip the ground every beat. [The craft rules](docs/craft.md#showing-the-product) say one number, or numbers inside the picture that proves them, and `npm run audit` warns on a card run.

### Fixed

- `Shutter` no longer darkens a flat pale ground by a few steps on the frames it blurs, and fast moves show fewer separate copies.
- A new film no longer comes with the empty `direction/` and `blender/` folders, which were read as forms to fill in. `npm run direct -- <film> --init` still makes the first.
- `npm run fonts -- use` says which of the starter film's placeholder fonts are still there, and `npm run bar` says what its numbers for sound and stillness count.
- Rendering a film loads the fonts of that film only, so a font missing from another film no longer stops it.
- `ramp` says which numbers it was given when they are not real frames or run backwards.
- `npm run smooth` names the right shot in a 60 fps master.
- `npm run photos -- bw` and `credits` stop on a film name they do not know. They used to write into the only film there was.
- `npm run review`, `audit`, `bar`, `pace` and `motion` look at the newest render of a film, including the 1080p one. `review` never found `demo.mp4`.
- `npm run capture` works for a film that only has a `direction/` folder.
- `edgecheck.py` and `prepare.py` run with `uv run`, as the photo guide says.
- The guides used shot names and an old frame grid from a film that is no longer here.
- The docs said Hourfold is 24 photographs. It is 24 hours of sky cut from 22 photographs.

## [0.2.0] - 2026-12-19

**One look, led by Hourfold.** Plain ground, crisp type, motion design and real photographs. [Watch the film](docs/media/hourfold-720p.mp4) or [follow the cut](films/hourfold).

### Added

- Hourfold, the finished example, with a page that follows it second by second.
- [Cinetic](.agents/skills/make-launch-film/cinetic/GUIDE.md) v3, the motion design skill by Leonxlnx, bundled whole and fitted to this kit.
- [Nine ways to put a photograph in motion](docs/craft-look.md#nine-ways-to-put-a-photograph-in-motion).
- Film type: a catalogue of open fonts, a shortlist by feeling, your real words in each, and as many fonts as the film has voices.
- `npm run bar` and `npm run pace`, which hold a film beside the studied ones.
- A Claude Code plugin.

### Changed

- Photographs are the material of every film. The photo guide starts with gathering them.
- Rendered 3D goes in only when the owner asks. It has [its own page](docs/craft-3d.md) and a [starter scene](tools/blender/starter) that is already lit.
- Every cut declares what it carries across. Words cut in or rise. Music starts on the first frame.

### Removed

- The earlier example films.
- Shaders for light, fog, paint and grain. Nothing real is simulated in code.

### Fixed

- Renders left a copy of the film's bundle, about 120 MB, in the temporary folder each time.

## [0.1.0] - 2026-12-16

The first version.
