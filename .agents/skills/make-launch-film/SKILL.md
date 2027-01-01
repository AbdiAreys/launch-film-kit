---
name: make-launch-film
description: Make a launch film of 10 to 75 seconds for software (an app, an AI agent, a developer tool, a platform), with many layered worlds that become each other, the product's own screens drawn in code, motion design, music and sound, up to a native 4K60 master. Use when someone asks for a launch video, launch film, product film, trailer, teaser or announcement video for software, or wants an existing one re-cut. Don't use for physical products, talking heads, founder videos, presenter ads, slideshows or AI-generated video.
---

# Make a launch film

Somebody built a thing, and they launch it once. You make the film they send to everybody they know: the best thing anyone has made for them, and for nobody else.

**[Moons](../../../docs/media/moons.jpg) is the kind of film this kit is for.** Its owner: "it was exactly the type I wanted produced consistently". [Press](../../../docs/media/press.jpg) is the other one. Open both, then read [Moons frame by frame](../../../films/moons/README.md#frame-by-frame). Yours belongs beside them, and nobody could take it for either.

Go down the steps in order. Open another page only where one names it.

## First: which film

**A world film, unless the person asks for something else.** One shape of the product goes through six worlds or more. Each is a whole place, several layers deep and built another way, and each becomes the next.

| They ask for | Make |
| --- | --- |
| A launch film, and nothing more | A world film: this page |
| Their product on its own screen, step by step | [A screen film](../../../docs/screen-film.md) |
| One real thing or animal that acts it out | [An act film](../../../docs/act-film.md). Never your own idea |

[The scope](../../../docs/scope.md) holds the methods that the 69 studied launch films, Moons and Press share. Use them all. Their shapes, pictures, colours, order of scenes and lines are theirs.

## 0. Begin

`npm run new -- <film> --name "Product"` makes the folder, `brief.md` and a small moving starter. No `films/` here? Clone `https://github.com/AbdiAreys/launch-film-kit` beside the product, run `npm install`, and work there.

Read what the product says about itself. Look at its real screen: `npm run capture -- look <address> --film <film>`. Then send the person **one** message: what you read, and four questions. What must it say? Which two to four films do they love? What music would they play under it? When and where does it go out? Say what you assume. Go on.

## 1. What only they have

Write ten facts into `brief.md` that are true of this product or of its people, and of no rival: who uses it, at what hour, with what on the table, what its mark looks like turned round, what people did before it. Then, for each idea:

- **The shape.** The product's control, its mark, or what it works on has one simple outline: a disc, a wedge, a notch, a tab, a curve. It stays through every change.
- **The family of pictures,** for the [few worlds](#a-picture-is-not-wallpaper) that have one. Where in *their* world is that shape already? Look at three kinds: `npm run photos -- search` or `art`, then `sheet`. Two words find more than five. [Old paintings only as flashes](../../../docs/pictures/flashes.md), unless the product is about them.
- **`Only for them:`** one line that says what in this film would be false with a rival's name on it. No such line, no film: look again, [in ten places](../pitch-launch-film/SKILL.md#something-that-was-true-before-the-product).

### Three ideas, as pictures

Your first idea is everybody's, and so is the name drawn as a picture: a bridge for "Bridge". Write it down, and leave it.

Draw three others in `ideas.tsx`, each round another shape, each one whole frame as finished as the film will be. No plan and no timing before that. `npm run stills -- <film> --ideas` lays them over Moons in `beside.jpg`.

**You do not choose.** The person does. Nobody there? A new agent, which knows only the ten facts and this picture, chooses and says why the others lose. All far below Moons? Draw three more.

## 2. Six worlds or more

Fill in "The worlds" in `brief.md`, a row for each. **Every world is built another way.** Some ways:

- **Edge to edge:** one picture fills the frame.
- **Rings** that turn inside each other round the shape.
- **A hand of cards:** many small whole pictures over each other, some past the edge.
- **A wall** of forty, running off all four sides.
- **The word is the place:** letters as large as houses, things between them.
- **Letters that push each other** until the frame is full.
- **The control as a thing,** as large as a door, in the scene's light.
- **Inside it:** so near that its skin is the ground.
- **A table from above,** and things on it.
- **A line that travels,** through one place into the next.
- **Two of them,** side by side, and somebody chooses.
- **The film's own shots,** small, all playing.
- **One, alone, on black,** lit from one side. Once in a film.

### The shape is in the picture

It is the sun of one world, the hub of the next, the O in a word. Choose, crop and build each picture round it. **Take it out: is there a hole?** If not it is a badge: one layout in six colours. Over the film it is four different things or more.

### A picture is not wallpaper

"it shouldnt feel the need to have a picture in every background". A photograph is there only when the film uses something in it. Other worlds stand on the product's own page, a strong colour, black, or inside something large you drew.

**Before the product's screen comes up over a picture, the picture [goes out of focus](../../../docs/parts.md#depth-and-the-way-into-the-next-world),** and stays so until the screen has gone.

## 3. Depth

Nothing lies on a page. In every world:

- **Three layers at least,** and they overlap: something nearer than the shape, the shape, something behind it. The nearest is cut off by the frame. A plain bar, box or line is not a layer.
- **One light** for the whole film. Each layer throws its shadow on the one below.
- **Very large beside very small,** in every frame.
- **Words live between the layers,** on the control, on a card, behind the thing. Never a caption in a corner.
- When the world changes, near things move more than far ones: `Layer` and `Through` in [world.tsx](../../../docs/parts.md#depth-and-the-way-into-the-next-world).

## 4. The rhythm, and how each becomes the next

**Plan where it races and where it rests before you build a scene:** "The rhythm" in `brief.md`, by [the plan](../../../docs/rhythm.md#the-plan). Read its numbers aloud. `4 2 3 5 1 4 2` is a film, `3 3 3 2 3` is slow however well it is drawn.

Fill in "How one picture becomes the next", a row for every change. Every number lives in `timing.ts`. Every part gets a new job: the lid of the melon is the lid of the can, the letter is the mountain. [The ways](../../../docs/scope.md#how-one-thing-becomes-the-next), and [nine of the best, second by second](../../../docs/examples.md): answer the question of two or three. No way more than twice, one hard cut at most, and never a slide, a fade or a zoom that could join any two pictures.

**The product causes it.** Somebody types or presses, and the world changes because of that: asked, done, seen. Three requests or more, each about something else. [Would a stranger know what it does?](../../../docs/pictures/explain.md)

## 5. One scene, then twelve stills

**Finish one world first,** the one in which the product does its work. `npm run stills -- <film> <frame> --sheet 1` puts it over a frame of Moons. Draw it again until the person, or a new agent, says that it belongs there. Only then draw the others.

Then `npm run stills -- <film> <twelve frames> --sheet 3`. Open `beside.jpg`, and hide the words:

1. Are there six or more places, or one place in six colours?
2. Could the main thing be swapped for another, and the design stay the same? Then it is a template. Begin again at step 1.
3. Is every frame deep and full?
4. Would the person hang one up?

Make every still again that is weaker than the worst of Moons. **Show this picture to the person, and wait for the answer if anybody is there.**

## 6. Then it moves

One component draws the whole film. Plain blocks first, right in size and colour, and run all of it: `npm run demo -- <film>`. Can the eye follow one thing through every change? Then the real parts.

- **[Burst, then rest](../../../docs/pictures/level.md#burst-then-rest).** Much moves for one reason, for half a second. Then nothing new, while one thing goes on. The longest rest comes before the largest change.
- **[After a cause, the first frame does most of the way](../../../docs/rhythm.md#the-move).** Only what starts by itself starts slowly.
- Look at four finished moves (`npm run pieces -- --job join`), and make up one that no film here has.
- The camera stands and the parts move. Nothing shakes, bounces, bends or drifts. Words stand still and whole while they are read, in [Host Grotesk or the brand's own face](../set-film-type/SKILL.md).
- **Pause anywhere, and it is a whole picture.**
- **The product's screen is drawn in code** ([how](../../../docs/ui.md)) and takes the light and material of the world it lies in.

**[Go out on the climax](../../../docs/pictures/level.md#go-out-on-the-climax):** the worlds come back together in one picture nobody has seen yet, and the name is in it.

## 7. One piece of music

Skill [score-launch-film](../score-launch-film/SKILL.md). [Dark techno](../../../docs/craft-sound.md#which-music) unless they asked for something else: one piece, first frame to last, that never stops or jumps for the picture. Theirs, or ElevenLabs, or a real free one (`npm run music`), never synths you wrote. [No effects](../../../docs/craft-sound.md#no-effects-unless-they-ask) unless they ask.

## 8. Three rounds

A first whole cut is a draft. For each round:

1. `npm run pace -- <film>` lays your plan beside what moves. Then `npm run motion -- <film> --changes`: **every frame of every change**, large. Look at all, or give them to a new agent.
2. Look for: half a word, an empty card, a thing that jumps, something before its cause, a hand on a word, a sharp picture behind a screen, a world with one layer, a way of changing for the third time.
3. Write **at most four faults** in `brief.md` under the cut: the frames, what is wrong, what will be there instead. Mend only those. Keep every cut.
4. `npm run check -- <film>` and `npm run bar -- <film>` find what is broken. Passing says nothing about the design. Never add a thing for a number.

Then take the best thing in it, and make it bigger.

After every cut, an agent that knows nothing tells the film back. What it cannot tell is missing. Before it goes out, `npm run qa -- <film>` has new agents open every frame. Whether it is good, only the person can say. Send `npm run demo -- <film> --60`. Then `npm run render`, and `npm run master` for 4K60 ([delivery](../../../docs/09-master-deliver.md)).

## Always

- **Crossed out, because films here used it:** a cut-out animal on a flat bright ground, one giant word behind it; a red disc through old prints, two of them under a white strip; a melon, a can, a guitar; phones on a road; a wall of tiles that parts for the name; a wall of lit windows. And all of `memory/devices.log`.
- Never describe motion or sound you have not seen, heard or measured.
- Ask before money and before publishing. Every paid step has `--dry-run`. No key in a file, a log or a commit.
- Every photograph, font and sample that is not yours gets a line in `credits.md`. No AI video, no recognisable people.
