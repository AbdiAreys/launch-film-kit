---
name: make-launch-film
description: Make a launch film of 10 to 75 seconds for software (an app, an AI agent, a developer tool, a platform), with many layered worlds that become each other, the product's own screens drawn in code, motion design, music and sound, up to a native 4K60 master. Use when someone asks for a launch video, launch film, product film, trailer, teaser or announcement video for software, or wants an existing one re-cut. Don't use for physical products, talking heads, founder videos, presenter ads, slideshows or AI-generated video.
---

# Make a launch film

Somebody built a thing, and they launch it once. You make the film they send to everybody they know. It has to be the best thing anyone has made for them, and it could not have been made for anybody else.

**[Moons](../../../docs/media/moons.jpg) is the kind of film this kit is for.** Its owner: "it was exactly the type I wanted produced consistently". [Press](../../../docs/media/press.jpg) is the other one. Open both sheets now, then read [Moons frame by frame](../../../films/moons/README.md#frame-by-frame). Yours belongs beside them, and nobody could take it for either.

Go down the steps in order. Open another page only where one names it.

## First: which film

**A world film, unless the person asks for something else.** One shape of the product goes through six worlds or more. Each is a whole place, several layers deep and built another way, and each becomes the next.

| They ask for | Make |
| --- | --- |
| A launch film, and nothing more | A world film: this page |
| Their product on its own screen, step by step | [A screen film](../../../docs/screen-film.md) |
| One real thing or animal that acts it out | [An act film](../../../docs/act-film.md). Never your own idea: agent after agent chose it, and it came out as "the same design every single time with different animals" |

**What you share with the best films, and what you never take.** [The scope](../../../docs/scope.md) holds the methods that the 69 studied launch films, Moons and Press have in common: what stays, how one thing becomes the next, how fast, how deep, when it rests. Use them all. Their shapes, pictures, colours, order of scenes and lines are theirs.

## 0. Begin

`npm run new -- <film> --name "Product"` makes the folder, `brief.md` and a small moving starter. No `films/` here? Clone `https://github.com/AbdiAreys/launch-film-kit` beside the product, run `npm install`, and work there.

Read what the product says about itself, and look at its real screen: `npm run capture -- look <address> --film <film>`. Then send the person **one** message: what you read, and four questions. What must it say? Which two to four films do they love? What music would they play under it? When and where does it go out? Say what you assume. Go on.

## 1. What only they have

Write ten facts into `brief.md` that are true of this product or of its people, and of no rival: who uses it, at what hour, with what on the table, what it is named after, what its mark looks like turned round, what people did before it. Then:

- **The shape.** The product's control, its mark, or what it works on has one simple outline: a disc, a wedge, a notch, a tab, a curve. It keeps its place while everything round it changes, and grows only when the film goes into it.
- **The family of pictures,** for the [few worlds](#a-picture-is-not-wallpaper) that have one. Where in *their* world is that shape already? Look at three kinds: `npm run photos -- search` or `art`, then `sheet`. Two words find more than five. [Old paintings only as flashes](../../../docs/pictures/flashes.md), unless the product is about them.
- **`Only for them:`** one line that says what in this film would be false with a rival's name on it. No such line, no film: look again, [in ten places](../pitch-launch-film/SKILL.md#something-that-was-true-before-the-product).

Your first idea is everybody's. Write it down, and leave it.

## 2. Six worlds or more

Fill in "The worlds" in `brief.md` before you draw. One row for each: the seconds, what is seen, how it is built, what is in front, with and behind the shape, and what the product does there. **Every world is built another way.** Ways to build one:

- **Edge to edge:** one picture fills the frame, and the shape is already in it, as the sun, a lamp, a wheel.
- **Rings** that turn inside each other round the shape.
- **A hand of cards:** many small whole pictures over each other, some past the edge.
- **A wall** of forty, running off all four sides.
- **The word is the place:** letters as large as houses, with things behind, between and in front of them.
- **Letters that push each other** until the frame is full.
- **The control as a thing,** as large as a door, lying in the scene, in its light.
- **Inside it:** so near that its skin is the ground.
- **A table from above,** on which things lie and throw shadows.
- **A line that travels:** a route, a wave, a string, through one place into the next.
- **Two of them,** side by side, and somebody chooses.
- **The film's own shots,** small, all playing.
- **One, alone, on black,** lit from one side. Once in a film.

A thing on a plain ground with a word behind it is one world. It is never the film.

### A picture is not wallpaper

"it shouldnt feel the need to have a picture in every background". A photograph is there only when the film uses something in it. Other worlds stand on the product's own page, a strong colour, black, or inside something large you drew. Moons is full of pictures because its product makes pictures.

**Before the product's screen comes up over a picture, the picture [goes out of focus](../../../docs/parts.md#depth-and-the-way-into-the-next-world),** and stays so until the screen has gone.

## 3. Depth

What makes Moons deep is that nothing lies on a page. In every world:

- **Three layers at least,** and they overlap: something nearer than the shape, the shape, something behind it. The nearest is cut off by the frame. A plain bar, box or line is not a layer.
- **One light** for the whole film. Each layer throws its shadow on the one below.
- **Very large beside very small,** in every frame.
- **Words live between the layers,** on the control, on a card, behind the thing. Never a caption in a corner.
- When the world changes, near things move more than far ones: `Layer` and `Through` in [world.tsx](../../../docs/parts.md#depth-and-the-way-into-the-next-world).

## 4. How each becomes the next

Fill in "How one picture becomes the next", a row for every change: the event, what is there, what of it stays, what it becomes, the way. Put each event into `timing.ts` at once, with its beat. Every part gets a new job: the lid of the melon is the lid of the can, the letter is the mountain. [The ways](../../../docs/scope.md#how-one-thing-becomes-the-next), and [nine of the best, second by second](../../../docs/examples.md): answer the question of two or three. No way more than twice, one hard cut at most, and never a slide, a fade or a zoom that could join any two pictures.

**The product causes it.** Somebody types or presses, and the world changes because of that: asked, done, seen. Three requests or more, each about something else. [Would a stranger know what it does?](../../../docs/pictures/explain.md)

## 5. Twelve stills, before anything moves

`npm run stills -- <film> <twelve frames> --sheet 3`. Lay the sheet beside Moons and Press, and hide the words:

1. Are there six or more places, or one place in six colours?
2. Could the main thing be swapped for another, another animal or another object, and the design stay the same? Then the design is a template. Begin again at step 1.
3. Is every frame deep and full, with its own way of being built?
4. Would the person hang one of them up?

Make every still again that is weaker than the worst of Moons. **Show this sheet to the person, and wait for the answer if anybody is there.**

## 6. Then it moves

One component draws the whole film. Plain blocks first, right in size and colour, and run all of it: `npm run demo -- <film>`. Can the eye follow one thing through every change? Then the real parts. Every number is in `timing.ts`, named after what somebody sees.

- **[Burst, then rest](../../../docs/pictures/level.md#burst-then-rest).** Much moves for one reason, over in 6 to 20 frames. Then nothing new for half a second to a second and a half, while one thing goes on. The longest rest comes before the largest change.
- **A run-up and a landing.** It leaves slowly, flies, and stops on the beat. The next picture takes over speed and direction.
- **Movement is the material.** Look at four finished moves before you make one (`npm run pieces -- --job join`), and make up one that no film here has.
- The camera stands and the parts move. Nothing shakes, bounces, bends or drifts. Words stand still and whole while they are read, in [Host Grotesk or the brand's own face](../set-film-type/SKILL.md).
- **Pause anywhere, and it is a whole picture.**
- **The product's screen is drawn in code** ([how](../../../docs/ui.md)) and takes the light and material of the world it lies in.

**[Go out on the climax](../../../docs/pictures/level.md#go-out-on-the-climax):** the worlds come back together in one picture nobody has seen yet, and the name is in it.

## 7. One piece of music

Skill [score-launch-film](../score-launch-film/SKILL.md). [Dark techno](../../../docs/craft-sound.md#which-music) unless they asked for something else: one piece, first frame to last, that never stops or jumps for the picture. [Nothing strikes](../../../docs/craft-sound.md#nothing-strikes), and there are no effects unless they ask.

## 8. Three rounds

A first whole cut is a draft. For each round:

1. `npm run motion -- <film> --changes` lays out **every frame of every change**, large. Look at all, or give the sheets and steps 2 to 6 to a new agent.
2. Look for: half a word, an empty card, a thing that jumps, something before its cause, a hand on a word, a sharp picture behind a screen, a world with one layer, a way of changing for the third time.
3. Write **at most four faults** in `brief.md` under the cut: the frames, what is wrong, what will be there instead. Mend only those. Keep every cut.
4. `npm run bar -- <film>` says whether it is nervous, dead, plain or empty. `npm run check -- <film>` finds what is broken.

Then take the best thing in it, and make it bigger.

Tell the film back without its words. What you cannot tell is missing. Before it goes out, `npm run qa -- <film>` has new agents open every frame. Whether it is good, only the person can say. Until then it is a cut, and you call it one. Send `npm run demo -- <film> --60`. Then `npm run render`, and `npm run master` for 4K60 ([delivery](../../../docs/09-master-deliver.md)).

## Always

- **Crossed out, because films here used it:** a cut-out animal on a flat bright ground, one giant word behind it, a small line at the top left; a chameleon, a rooster, a starfish, ducks; a red disc through old prints; a melon, a can, a guitar; phones on a road; a wall of tiles that parts for the name; a wall of lit windows at night. And all of `memory/devices.log`.
- Say what you can perceive. Most models see stills and hear nothing. Never describe motion or sound you have not seen, heard or measured.
- Ask before money and before publishing. Every paid step has `--dry-run`. No key in a file, a log or a commit.
- Every photograph, font and sample that is not yours gets a line in `credits.md`. No AI video, no recognisable people.
