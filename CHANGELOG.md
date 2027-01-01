# Changelog

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

### Changed

- **Every film has a plan of fast and slow parts, written before it is built.** The owner of the kit: "i feel our launch films are slow and unstructured, they dont have good balance either". So 56 launch films were measured in every frame and every large move, and short clips of six were built again in code, one to one. In the middle strong film the speed changes by two steps or more three times in half a minute, and once in the middle weak one; its longest stretch with nothing fast in it takes 12 seconds, against 38; and a third of it is interface, against two thirds.
  [Rhythm](docs/rhythm.md) is that in one page: the plan, the move, the middle, the end, and where things stand in the frame. "The rhythm" is a table in every `brief.md`. `check` warns of a plan that runs at one speed, goes to sleep or is mostly interface, and stops one that does two of these. That line was drawn with ten more films that the numbers were not taken from: it stops 16 of 18 weak films and lets 13 of 18 strong ones through. Calm films that are carried by one story are the exception, and the page says how they do it. And `npm run pace -- <film>` lays the plan beside what really moves. The plans and the lengths of shots that stood in [the edit](docs/craft-edit.md) until now are gone.
- **Real music.** The kit used to write its own scores from synths, and held all music to limits that were meant for effects. The owner: "horrible with just claude designed sound". Those limits turned away every one of 31 tracks made by ElevenLabs. Now the music is the person's own, one made by ElevenLabs, or a real track that is free to use: `npm run music` searches for one by tempo, length and how it is built, finds the bars in it that are loud and quiet where the film's plan is fast and slow, and writes the map and the credit. `npm run listen` fails a score that [sounds computed](docs/craft-sound.md#which-music). Slowlane, Bygone, Sayso, Chameleon and Rooster have new music by real artists.
  `soft.py`, which wrote such scores, and the list of blows are gone. There are still [no effects](docs/craft-sound.md#no-effects-unless-they-ask) unless somebody asks for them.
- **A new film is a world film, the way Moons and Press are made.** One shape of the product goes through six whole places or more. Each is built another way, at least three layers deep, and stays five seconds at most; each becomes the next, and no way of changing comes more than twice. [make-launch-film](.agents/skills/make-launch-film/SKILL.md) is that method now, and [the scope](docs/scope.md) is what 69 launch films, Moons and Press have in common: what to take over, and what never.
  The method used to offer an act film first, and to look for ideas in nature. Agent after agent made one cut-out animal on a flat ground with a huge word behind it. The owner of the kit: "i want unique depth, not the same design every single time with different animals", and of Moons: "it was exactly the type I wanted produced consistently".
- **A picture is not wallpaper.** A cold run put a photograph behind nearly every one of its worlds, and the owner of the kit said of it: "it shouldnt feel the need to have a picture in every background". The page about screens had asked for it. Now a photograph is in a world only when the film uses something in it, and it goes out of focus before the product's screen comes up over it: `OutOfFocus` in [world.tsx](src/engine/world.tsx). Reviewers mark a frame where it does not ([the rule](.agents/skills/make-launch-film/SKILL.md#a-picture-is-not-wallpaper)).
- **Three ideas are drawn before one is built, and whoever makes the film does not choose.** A cold run took its first idea after forty seconds, the name of the product drawn as a picture, wrote seven scenes in one piece before it had seen a picture, and praised its own stills. The owner of the kit turned its second cut down at first sight. It had met nearly every number of the kit.
  Now a world film begins with three finished pictures, each round another shape: `npm run stills -- <film> --ideas`. The person picks one, or a new agent when nobody is there. Then one scene is finished before the others are drawn. `stills` draws no more than four frames at once, and `demo` nothing longer than 14 seconds, until `brief.md` says who chose and who saw that scene ([step 1](.agents/skills/make-launch-film/SKILL.md#three-ideas-as-pictures), [step 5](.agents/skills/make-launch-film/SKILL.md#5-one-scene-then-twelve-stills)).
- For a world film, `stills` with `--sheet` or `--ideas` also writes `beside.jpg`: your frames, and as many of Moons under them, at the same size.
- **The shape is a part of every picture and never a badge on top of it** ([the rule](.agents/skills/make-launch-film/SKILL.md#the-shape-is-in-the-picture)). "The worlds" in `brief.md` has a last column that says what the shape is there, `check` wants at least four different things in it, and reviewers mark a badge.
- **`npm run bar` no longer tells a world film to add movement, colour or grounds.** It fails one that never rests or stands still, and prints the other numbers beside those of Moons, to be read. In that cold run "short of movement" had become dashed arcs round every scene.
- `npm run new -- <film>` starts a world film. A film on the product's own screen is `--screen`, and its method has a page of its own, [a screen film](docs/screen-film.md). An [act film](docs/act-film.md) is made only when somebody asks for one.
- `check` asks a world film's brief for its shape, for what is true of no rival, for the six worlds with their layers, and for the way each one becomes the next. The two reviewers of the design are asked whether another thing could take the place of the main one, and how many different places they see. If it could, or if there are fewer than six, the look is `not yet`.
- **An act film shows its one thing in at least four pictures, and none of them for longer than five seconds** ([step 2](docs/act-film.md#2-its-photographs)). The page used to ask for one large picture that keeps its place. An agent that followed it made a film with a good idea and one starfish from above in it, and the person it was made for said: "the image stays too stagnant in this film". It had met every number, because a ground that changes colour counts as movement.
  Now `brief.md` plans the pictures before the first is taken, `check` asks for that plan, `npm run bar` says how long a film shows one and the same photograph, and the reviewers look for it too. Between two pictures the thing still stands and rests.
- [Rooster](films/rooster/README.md#from-never-to-five-rests) rests. Its third cut is 14 seconds long, with the same pictures and moves: every word stands once it is there, and what trembled settles.
- **The method was used once from nothing,** for an invented product and with a new agent as its judge, and what it taught is in the pages: [take a photograph apart before you write on it, let move in it what could move, and never leave a control empty on its way](docs/parts.md#depth-and-the-way-into-the-next-world).
- **`npm run photos -- search` finds clock faces, rock faces and model ships.** It took them for people.

### Added

- [Rebuild five seconds](docs/02-reference-study.md#rebuild-five-seconds) of a film you admire, one to one, as a step of every study.
- `struck` and `stairs` in [flow.ts](src/engine/flow.ts): a move after a cause, which does most of its way in the first frame, and one that goes in steps on the beat.
- [Examples](docs/examples.md): nine changes and three whole films from the studied launch films, second by second, each with the reason nobody sees a cut and a question for your own product. It takes the place of the page about moves.
- [world.tsx](src/engine/world.tsx): layers at a depth, one light, and the next world seen through the shape until it is everywhere ([parts](docs/parts.md#depth-and-the-way-into-the-next-world)).

### Fixed

- The phone copy of `npm run master` has the sound of the 1080p copy. At 128 kb/s the encoder put a blow of 6 dB over full scale into a mix that had none.
- `npm run qa -- <film> --status` stopped with an error on a film whose design had been looked at.

## [0.3.0] - 2026-12-30

**Three kinds of launch film for software, and one short method.** An act film lets one real thing do what the product does, a picture film finds one shape of the product in many real pictures, and a screen film stands on the product's own interface. [Chameleon](films/chameleon/README.md), [Moons](films/moons/README.md), [Press](films/press/README.md), [Slowlane](films/slowlane/README.md) and [Bygone](films/bygone/README.md) are the examples: play them, take them apart, read about them frame by frame. This version was built from 0.2.0 again: the look, the surfaces and the example films that were on `main` after it are in the history up to commit `e007a82`.

### Added

- [Something that was true before the product](.agents/skills/pitch-launch-film/SKILL.md#something-that-was-true-before-the-product): what the ideas of Moons, Chameleon and Rooster have in common, and the first step of every film now.
- Chameleon and Rooster have music. `soft.py` makes such a piece from a film's chords and a few choices, for a `sound/make.py` of twenty lines.
- **Smooth.** [What made two films jagged and one not](docs/parts.md#smooth): what belongs together moves as one sheet, large moves are calmer, places are no longer rounded to whole pixels, words no longer snap from line to line, and `npm run demo -- <film> --60` draws the version to send. Cursors go in one soft curve and lie still.
- **Host Grotesk is the voice of a new film,** and `check` speaks up at a serif that nobody asked for ([set-film-type](.agents/skills/set-film-type/SKILL.md#the-voice-is-host-grotesk)). Sayso and Bygone are set in it now.
- **Nothing strikes.** A film has [one calm piece of music and no effects](docs/craft-sound.md#no-effects-unless-they-ask) unless its owner asks for them, and the kit's own films and starters are mixed again that way. `npm run sound` ends with a list of the blows in a mix. The skill [launch-sfx](.agents/skills/launch-sfx/SKILL.md) takes effects out, and plans the few somebody asked for in `sfx-plan.json`, each with a picture event, a level and a reason.
- **Act films: one real thing acts out what the product does.** A chameleon takes a word, changes its skin and gives it back in another language. [The method](docs/act-film.md) is one page, from the eight things, the first three crossed out, to the photograph, the act three times, and the tearing down. `npm run new -- <film> --act` starts one, and `**Look:** act` has it checked and measured by its own rules.
- [Chameleon](films/chameleon/README.md) and [Rooster](films/rooster/README.md), the two films the method was read from, frame by frame, with the words their photographs were asked for with. They were made by two agents from the same half page, and the person they were made for called the first cut of each "fire".
- [puppet.tsx](src/engine/puppet.tsx) bends a photograph where it lives: a jaw, an eye, a neck, a chest, and a second skin that comes in scale by scale. [letters.ts](src/engine/letters.ts) has letters as points, so a word can be pulled, called out of a mouth, or turned into the next one. `npm run fonts -- outlines` writes them ([parts](docs/parts.md#a-photograph-that-acts)).
- `npm run photos -- shoot` asks an image model on this computer for one photograph, on the plan you have there. `--like` brings the same thing back in the same light.
- [Bygone](films/bygone/README.md), a second screen film, and [how three of them were built](docs/three-films.md): what was right from the start, what was wrong with every first cut, and what mended it.
- [flow.ts](src/engine/flow.ts): a move has no start and no stop frame, and hands its speed on to the next one. `npm run motion -- <film> --changes` lays out every frame of every change, and `npm run bar` says when a film is stiff.
- **Films about a product, with rules of their own.** [make-launch-film](.agents/skills/make-launch-film/SKILL.md) is now one page of 2,000 words and the whole method: six lines, the customer's world, one picture that everything is made of, the product drawn as if it had to ship, twelve stills, then movement in bursts with rests between them. It was written from films that software companies paid for, measured frame by frame.
  Agents that read the seven pages before it (96 KB) made worse films than agents that read one. `npm run new` starts such a film, nearly empty. [What the kit asked for until now](docs/pictures/README.md), everything moving at once, is the other kind: `npm run new -- <film> --picture`.
- [Slowlane](films/slowlane/README.md), the example of such a film, and [src/engine/product.tsx](src/engine/product.tsx) with its parts: words that are simply there, a hand, a number that counts, a graph, a crowd in which everybody has a clock.
- `**Look:** product` in `brief.md`. `check` asks for the six lines, `bar` holds a film to the calm frames and rests of the films it was written from and says when it is nervous, dead or too plain, and `qa` opens the way to a long render when the twelve stills are there.
- The reviewers write down where the words can be read wrong or missed, such as a line that ends in one number above another one, and `npm run qa` lists it as work for the next cut.
- What the studies had found and no page said. `check` fails a palette of cream, black and one warm accent unless the brand brings it, a line in the brief whose picture only appears, and a plan that never says what leads or how full each second is: it swings by five or more, and is fullest in the last third. A reviewer of the design marks the cream page with the italic serif.
  [Kinetic](docs/pictures/kinetic.md), [chains](docs/pictures/chains.md), [motion](docs/craft-motion.md) and [the product's screen](docs/ui.md) have the numbers: how a thing changes its shape into the next place, how a screen builds itself, how few things start or stop dead, how a lap halves.
- `check` fails a film with page furniture on screen: counters like "01 / 05", timecodes, REC, figure numbers. The reviewers of the design count the kind that has no words, such as corner brackets.
- A film whose sound is all in its own `make.py` no longer needs a `foley.json`, and `npm run photos -- inks` leaves out the pictures of the starter film.
- The search for old pictures leaves out the inside of bodies, illness and death, and no longer takes the famous works that one museum adds to every answer.
- **Burst, then rest** ([the rule](docs/pictures/level.md#burst-then-rest)), in every kind of film. Much moves, for one reason, and then nothing new comes until it has been seen. [Moons](films/moons/README.md) is the balance to aim for, `npm run bar` counts the rests, and a brief plans them before anything is drawn. An earlier version of this page asked for five things moving in every frame, and what came out was nervous.
  `brief.md` plans it before a shot is drawn, `npm run qa -- <film> --early` grades no proof that is short of it, and `clock` and `wave` build a crowd that lands on the beat.
- Motion blur (`Shutter`) keeps a flat colour exactly as it is. It used to land a few steps darker, in a block round whatever moved.
- `npm run photos -- crop` takes one part out of a large picture and keeps its credit, and `cut` takes many pictures at once and shows every edge on light, black and a strong colour.
- `npm run listen -- <film>`: ears for an agent that has none. Open models on your own computer say in words what the sound is like, hold it against the brief, and compare the mix with professional launch films. No key. `npm run qa` grades no film whose sound nobody has listened to.
- Effects from plain words without a key: [how to call earshot](docs/07-sound.md#an-effect-that-nobody-recorded-without-a-key) for a sound that is not among the samples.
- `npm run photos -- kinds` and `kind`: whole drawers of one kind of picture, sorted by people (the categories of Wikimedia Commons). An agent alone with this kit wrote this for itself, because words brought it a mixed heap.
- `npm run photos -- art` also asks the Metropolitan Museum of Art, the Art Institute of Chicago and the Wellcome Collection, and puts the strong old pictures first: colour, dark beside light, a large shape. Sheets used to begin with pale pages of small grey lines, and films were made from those.
- `npm run pieces -- "a list sorts itself"` answers a whole sentence with the nearest moves, where it used to find nothing.
- A test of the design alone. Two new reviewers get twelve still frames of a film beside twelve of Moons, without names, movement or sound, and mark what nobody chose: words on bars, a cut-out with a line beside it, one heavy sans in every shot. When both call it average, the look is `not yet`. A film of coloured bars had come out `READY TO SHOW` because its look
  was only ever graded beside Press, which is flat colour itself. Its owner called it sloppy. The new test turns it down, and lets the two films they like through (`tools/qa/design.test.mjs`).
- Plain bars and lines are counted (`tools/audit/stripes.mjs`). "The amount of plain rectangles and plain lines across this photo is genuinely sickening", said the owner about that film: three or more in 74% of its last cut, against 1% in Moons and 34% in Press. `npm run bar` fails above 45%, and `npm run qa` does not ask anybody to look at such a film.
- [Nothing comes from your head](docs/pictures/README.md#nothing-comes-from-your-head): one table of what a film needs, where it is found, and what stops you if you made it up. `photos -- sheet`, `pieces -- see` and `fonts -- sheet` keep a list of what was opened, and `npm run qa -- <film> --early` starts only after three kinds of pictures, four finished moves and one sheet of letters.
- `npm run check` holds the colours in `theme.ts` against the ones that `npm run photos -- inks` read out of the film's pictures, and refuses the colours of the films that come with the kit. The brand's own go in `brief.md`.
- What a study of 69 launch films and 66 well-liked clips found out about taste, as questions to answer and not as looks to pick from. [Taste](docs/pictures/taste.md) begins with the film that everybody would make, so that yours is not it. It asks whether a picture would be true with a rival's name on it, gives the one shape more than one job and the one colour one meaning,
  says which feeling has which cause on screen, and has two frames compared instead of one marked. [Where things stand](docs/pictures/balance.md) is the page about placing, with its numbers. [The product's screen](docs/ui.md#five-ways-it-becomes-the-films-own) has five ways to belong to the film. `brief.md` has a line for each answer, and `npm run check` fails a film that leaves one empty.
- `npm run pieces`: [192 finished moves](docs/parts.md#pieces) by [Leonxlnx](https://github.com/Leonxlnx/cinetic), searched by what they have to do. `show` prints when to use one and its props, `see` draws it. Pieces that break a rule of this kit are named apart, with the rule, and `npm run check` warns when a film leans on more than three.
- [Where taste comes from](docs/pictures/taste.md): five steps, each with a command and something to look at. Two cold films were designed in words and looked cheap. The ones that looked good at first sight had taken their colours, their shape and their layout from pictures that were already good, so that is the method now.
  `npm run photos -- look` and `place` lay every picture so that one shape stands in one place, and `inks` reads the colours out of them.
- A proof before a film. `demo` and `render` draw nothing longer than 14 seconds until `npm run qa -- <film> --early` found something great in a short one, and nothing wrong with its look, motion and flow. The refusal says what to do. The owner's own words open it too. `--early` asks for a filled-in brief first.
- A new starter film, ten seconds: a send button made many, with one flash in it. It meets every number for movement that a new film is held to. `npm run check` fails a film that still has its picture, colours or words.
- `npm run check -- <film> --picture` counts the words that are on screen at once, and warns when half of the film has more than ten.
- [Art or flat, never a texture](docs/pictures/level.md#art-or-flat-never-a-texture). The first film made cold from this kit was woven cloth from its first frame to its name, its screens too, because the page about plates offered weaving and the standard asked for "one material". Its owner: "it should never be a textured main theme". The pages
  no longer say so. `npm run check` stops a `**Look:**` in `brief.md` that is a material, and a reviewer in `npm run qa` lists every stretch in which the ground, the words or the product's screen look made of one: more than six seconds is `not yet` for `look`, whatever they thought of it.
- `**Look:** colour` is described as what it is, flat motion with real things on it, and is open to every product, software too.
- [On a cloud machine](docs/cloud.md): `bash tools/cloud/setup.sh` makes an empty Linux machine ready. The tools go through a proxy where there is one, draw with an installed Chrome when Remotion's cannot be downloaded, and
  `npm run doctor` says when the network keeps fonts and pictures out.
- [Go out on the climax](docs/pictures/level.md#go-out-on-the-climax). In the last quarter of a film everything it took apart comes together, whole, is taken away for a moment, and then comes its largest picture and fullest sound, with the name in it. The owner called one end of Moons "very anti climatic", because it shrank back to a
  small disc, and the next one, which threw its pictures out past us, no better. Moons is 32 seconds now: its wheels close round the moon and an eclipse lights them from behind. Reviewers grade the end under `pace`.
- [Whole things stay whole](docs/pictures/plates.md#take-them-apart). A heart, a face or a mark is never sliced in two so that its halves can meet. Another whole shape becomes it.
- [Enterprise level, always](docs/standard.md#enterprise-level-always): the one level every film is made at, without anybody asking. A film now has to hold its own beside the kit's example, one reviewer is enough to hold it back for `idea`, `product`, `flow` or `look`, and an early look in which nobody
  sees anything great says `START AGAIN`. `npm run master` makes no master of a film that is not `READY TO SHOW`, unless its owner takes it in their own words, and `demo` and `render` say where a film stands.
- [A picture that changes has no sound of its own](docs/craft-sound.md#what-gets-a-sound). `npm run check` stops a cue that sounds on every picture of a declared burst, and a `why` no longer excuses it.
- [Plates](docs/pictures/plates.md), a whole film of old pictures, with its own numbers in `npm run bar`: the look of the new example, [Moons](films/moons/README.md), a film about this kit. A [burst](docs/pictures/plates.md#a-burst) of pictures round a shape that does not move no longer counts against a film's `flow`.
- [One piece of music, never broken](docs/craft-sound.md#one-piece-of-music-never-broken). A film gets one track from the first frame to the last, and the picture is cut to it. An earlier cut of Moons held, stuttered and stopped its music with the picture, and its owner heard it as "choppy and not seamless". The pages, the standard and the listener in
  `npm run qa` say the same now.
- [The picture plays the drums](docs/craft-sound.md#the-picture-plays-the-drums). Moons has a new sound, made from nothing: cards and paper are its drums, one singer of about 1919 is its choir and its melody, and every change that is asked for adds a layer. `npm run sound` plays a film's own `sound/make.py` when it has one. The kit has four
  new recordings of a card that is put down.
- [The hit is on the beat](docs/craft-sound.md#the-hit-is-on-the-beat), not the start of the move. Moons is timed again on a beat of 16 frames, which halves, and `pulse()` pushes what goes on turning. Its dancing disc turns now, where it changed a drawing every second frame.
- Moons is half a minute long, in cherry, wine and rose. Three changes are asked for, how it moves, how it sounds and how it looks, and each is answered by an old picture that was made to do it. [How a film gets longer, and how it changes its mood](docs/pictures/plates.md#longer-than-fifteen-seconds).
- [Plates](docs/pictures/plates.md): old engravings, charts and prints, taken apart and moved by the product. `npm run photos -- art` finds them in two open collections without a key, `Plate` cuts one into rings that turn, and prints it in the product's ink.
  A face that was drawn before photography no longer stops `npm run check`.
- [Show what goes wrong on the thing itself](docs/pictures/explain.md#show-what-goes-wrong-on-the-thing-itself), not on a coupon, a ticket or a red cross.
- [Taste](docs/pictures/level.md#taste): the word and the thing are one picture, no layout comes back, everything on screen has a job. Reviewers grade it under `look`.
- [Finesse](docs/pictures/level.md#finesse): what moves has a cause you can see, things are drawn whole and stand in their place, one thing is the picture. The pages that asked for constant small movement no longer do. `npm run check` stops a shot
  that shakes something without saying what shakes it, and reviewers in `npm run qa` can report `shaking`.
- [`Stand`](docs/parts.md#a-thing-that-stands-in-a-photograph) puts a cut-out into another photograph with the light, the shadow and the wet floor of that room. `npm run check` stops a shot that lays one on top without it, and reviewers can report `pasted`.
- [Which music](docs/craft-sound.md#which-music). The owner is asked, and with no answer a film gets dark, hypnotic techno with a voice you can barely understand. The starter score was marimba and plucked strings, and is now a kick, a
  rolling bass, a drone and metal ticks. New films also get a `music-plan.json` in that sound, a section of a plan can have a `voice`, and `npm run check` warns when a brief asks for dark techno and the score plays cheerful instruments.
- [Explain it first](docs/pictures/explain.md): what a film has to say, and how the picture says it. Every new brief begins with who asks, for what, what the product visibly does and what they have, and a table of the film's lines with what does
  each one on screen. `npm run check` stops a film without it, and one whose lines are mostly only said. Reviewers in `npm run qa` list the same from the film, and are told how often its picture is swapped in one frame.
- [The example, frame by frame](films/press/README.md#frame-by-frame): what each second does, why it explains, and its numbers; and [how it got there](films/press/README.md#how-it-got-there), five rough cuts and what each answer changed.
- [The rule for rendered 3D](docs/worlds.md#the-rule-for-rendered-3d): a real texture, something that makes sense, a movement flat shapes cannot do, or it is drawn flat. `npm run check` stops a film with a rendered shot that loads no
  picture. The Blender starter was a plain-coloured slab and is now a wooden box, lined with cloth, whose lid opens, with `scan()` for free scanned surfaces.
- [Seven questions for a rough cut](docs/pictures/explain.md#6-the-rough-cut-and-seven-questions). The whole film is cut small and early, and thrown out where it does not explain, before anything is rendered large.
- The review answers to two real verdicts (`tools/qa/verdicts.test.mjs`): the film its owner approved comes out ready, and the one they turned down does not, although both reviewers liked it better. `pace`, `feeling` and `surprise` are directions
  now and hold no film back, and a film that does not show its product is never the better one of two.
- `npm run qa`: a round of review by new agents of the same kind as the one that made the film. Between them they open every frame, take the sound apart slowed down, and grade the film against
  [the standard](docs/standard.md) beside its best earlier cut. Faults planted in their copies show whether they looked, and only somebody else can close a finding ([the round](docs/08-review-loop.md)).
- [The standard](docs/standard.md): the ten things that make a launch film great. Two of them have to be, not all.
- `npm run spark` and "Drawn by lot" in every new brief: three limits nobody chose. [Play first](docs/pictures/README.md#play-first) is a step in which nothing is judged.
- [The product's screens, rebuilt in code](docs/ui.md). `npm run check` warns about a screenshot in a film, about a join that is used more than twice, and stops a film whose brief has no chain.
- `films/dot`, a second film about the kit, kept to show how a product's screen is drawn in code. It is not an example of a film: its owner found that it does not explain the product.
- [The tech look](docs/pictures/tech.md), and `**Look:** tech` or `colour` in `brief.md`. New films start dark, with one signal colour. `npm run bar` holds each look to its own
  numbers, measured on twelve software and AI launches, and no longer pushes every film towards bright grounds.
- The example film ends on its melon wedge turning into a chrome play mark, one move from the shot before (`films/press/blender/chrome.py`).
- The example film's music runs into the can lid without a gap, and the sound guide no longer tells you to stop the band before a drop.
- Tech parts: `Night`, `Filmed`, `Lamps`, `Cells` and `plot` (`src/engine/tech.tsx`).
- No faces from online photos. `npm run photos` turns down a search for people, leaves people out of the results and stops at a photo that shows a face, and
  `npm run check` fails a film with one. A stock licence covers the picture, not the person in it ([photos](docs/06-photos.md#no-faces)).
- [Chains](docs/pictures/chains.md) and [worlds](docs/worlds.md): the kit's method is now one thing turning into the next, in real places, instead of a device on plain ground.
- [Brand](docs/brand.md): a one-page set-up for a product that has only a name and a mark.
- [The level](docs/pictures/level.md): what a finished film does second by second, and the numbers it is held to. `npm run bar` now measures how fast a film starts,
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
- `npm run review` holds a film without reference films to [the level](docs/pictures/level.md).
- `npm run smooth` finds every frame that jumps and every stretch where nothing moves.
- [`Shutter`](src/engine/Shutter.tsx): real motion blur for the fast stretches of a flat scene.
- `npm run check` warns when code, a command or a file name is on screen, unless `brief.md` says the viewers write code.
- The sampler has a classical guitar (FreePats, public domain), and `roll` strums a chord.
- A direction engine that finds the film's idea before anything is built. [The method](docs/pictures/direct.md): dig sourced facts, have another model write the obvious film so it is banned, write many "X is also Y" ideas, sketch one still each, and a person picks from a contact sheet. `npm run direct`, `npm run sketch` and `npm run pick`. Abstract and product films use the same steps; a dial says how much of the film shows the product working.
- [Moves](docs/examples.md#how-they-found-the-idea): the eight ways people found the idea in 41 studied launch films.
- `npm run audit` measures a film's fixed region (from `score.md` or `--invariant`) across every cut. A film whose fixed thing holds may flip its ground at every cut; one whose fixed thing breaks fails.
- Printed photographs: halftone, stencil, dot grid and grade through `@remotion/effects`, and two-ink riso, line screen and ordered dither ([craft-look](docs/craft-look.md#printed-photographs)). `npm run check` fails a film that simulates a material with an effect.
- `memory/devices.log`: every idea a film picks is struck for later films.
- `| cut: <reason>` on a line of `devices.md` strikes an idea before anyone draws it, and the contact sheet keeps the reason.
- `npm run photos` and `npm run fonts` work for a film that only has a `direction/` folder, so sketches use real photos and type.
- The sampler can slide between notes, and has vibraphone, upright bass and brushed drums.
- `npm run check -- <film> --picture` reads every word off the page and names the ones that are cut off, covered, or outside their box.

### Changed

- **A new film is a [screen film or an act film](.agents/skills/make-launch-film/SKILL.md#first-which-film)**, and the front page, the map and the method begin with that choice. Everything that belongs to films made of pictures has a shelf of its own, [docs/pictures/](docs/pictures/README.md), and is opened when the person asks for one. There the look to start from is [kinetic](docs/pictures/kinetic.md), and a whole film of old pictures is the exception.
- **Old pictures are [flashes](docs/pictures/flashes.md):** half a second, on a word that means something else too. Reaching for the top is Icarus, live by sunrise is Aurora. The page has 26 of them with their pictures, all free to use. `flashes` in `timing.ts` says when, `Flash` lays the picture so that its sun is the product's button, and `npm run check` stops one that is too long, too close to the next, without a
  second meaning in `brief.md`, or anywhere else in the film.
- The kit is for software, and only for software: apps, AI agents, developer tools, platforms. The pages no longer send an agent to a look for food, toys or machines.
- One limit for time standing still, 10%, in `npm run bar` and the docs. The numbers of both looks are in [one table](docs/pictures/level.md#in-numbers), and the smallest sizes of
  type in [another](docs/craft-motion.md#type).
- The Colab guide says how to read the log, bring back one file and check that it arrived whole.
- The example briefs are tech launches: a monitor, a coding agent, a gadget.
- `npm run photos -- cut` always uses the model for objects. `--object` still works and changes nothing.
- The treatment and pitch files are gone. The plan is one page, `brief.md`, and `timing.ts` ([how](docs/pictures/treatment.md)).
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

- `npm run photos -- cut` works again. The newest numpy took away a function its cutter calls, so it stopped before the first picture.
- `npm run check -- <film> --picture` counts a word in motion blur once, not once for every copy the blur draws.
- A search for old pictures that found nothing because the collections were busy says so, and no longer looks like an answer.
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
