---
name: make-launch-film
description: Make a launch film of 10 to 75 seconds for software (an app, an AI agent, a developer tool, a platform), with the product's own screens drawn in code, motion design, music and sound, up to a native 4K60 master. Use when someone asks for a launch video, launch film, product film, trailer, teaser or announcement video for software, or wants an existing one re-cut. Don't use for physical products, talking heads, founder videos, presenter ads, slideshows or AI-generated video.
---

# Make a launch film

You make the film a good software company would pay a studio for. Go down the steps in order. Open another page only where one names it.

## First: which film

| | Act film | Picture film | Screen film |
| --- | --- | --- | --- |
| Stands on | One real thing that does what the product does, with its own body | One shape of the product, found in many real pictures | The product's screen, and the world of the people who use it |
| Take it when | It is one verb: say again, split, carry, undo | What people get is worth looking at | It is a place where work happens |
| Length | 10 to 20 seconds | 10 to 35 | 20 to 30 |
| Look at these | [Chameleon](../../../docs/media/chameleon.jpg) | [Moons](../../../docs/media/moons.jpg), [Press](../../../docs/media/press.jpg) | [Slowlane](../../../docs/media/slowlane.jpg), [Bygone](../../../docs/media/bygone.jpg) |
| Method | [An act film](../../../docs/act-film.md), then steps 7, 8 and "Always" here | [Films made of pictures](../../../docs/pictures/README.md) | This page |

**The idea decides, so find it first:** [something true that already says what the product does](../pitch-launch-film/SKILL.md#something-that-was-true-before-the-product). A body that does it is an act film, a shape that is everywhere is a picture film. Neither surprises you? Screen film.

Open the sheets of your kind: that is the level. Take over how they are made, never their look.

For a screen film, read [what was wrong with the first cuts](../../../docs/three-films.md).

## What holds, and what is yours

These eight hold in every screen film. Each has its step below.

1. **One case.** The film follows one thing with a name and a number, from the trouble to the end.
2. **One picture** that everything is made of, taken from what the product does.
3. **The customer's world is real:** photographs, names, places, prices.
4. **The product is drawn in code,** as if it had to ship: whole once, then one control, near. Or only [the least that sells the feeling](../../../docs/ui.md#1-read-the-real-one).
5. **One stage.** Things become the next thing. At most three hard cuts in the film.
6. **Calm words** [set the pace](../set-film-type/SKILL.md#when-the-words-set-the-pace). Host Grotesk at medium weight, two to six words, standing still.
7. **Pause anywhere, and it is a whole picture.**
8. **Three rounds** on the first whole cut, each with a list of faults.

**Everything else is yours,** and it has to come out different every time: the idea, dark or light, the colours, what is in the photographs, how things travel, the order inside a part, the jokes. Strike what the examples used: phones on a road, code lines becoming photographs, a wall of tiles that parts for the name, as the starter's does, name tags on cursors, a black ground with furniture and one bright accent, a screen in two halves.

Break one of the eight for a better idea, and say why in `brief.md`.

## 0. Begin

`npm run new -- <film> --name "Product"` makes the folder, `brief.md` and a small moving starter. No `films/` here? Clone `https://github.com/AbdiAreys/launch-film-kit` beside the product, run `npm install`, and work there.

Read what the product says about itself. Look at its real screen: `npm run capture -- look <address> --film <film>`. Then send the person **one** message: what you read, and four questions only they can answer. What must it say? Which two to four films do they love? What music would they play under it? When and where does it go out? Say what you assume and which film you make. Go on.

## 1. One case, in six lines

Do not tell the product, tell **one case** of it: the two-second wait that somebody in Oslo still needs, row 8,214,067 that broke, the 400 people who saw the bug. Everything on screen belongs to that case, and its numbers agree from the first frame to the last.

Write it in `brief.md` as six lines. Beside each goes **the one picture that proves it without words.** "Only one percent gets it" is a hundred phones, and one of them is new. If a line has no such picture, change the line. Claim nothing the person did not confirm.

This order carried every screen film here. Leave no part out:

| Seconds | Part |
| --- | --- |
| 0 to 6 | The customer's world at work, as large as the frame. Then the case goes wrong in it |
| 6 to 8 | The name. It comes out of the picture |
| 8 to 12 | The product, whole. Then its one control, and a hand presses it |
| 12 to 20 | What it does by itself, step by step, with the numbers of the case |
| 20 to 24 | The whole crowd again, and changed. The largest frame of the film |
| 24 to 27 | The end: the film's own picture, the mark, the name, one short line |

## 2. The world of the customer

Whose work is it? Their company, their app, eighteen real entries, and free photographs good enough to want. The colour of the film comes from here. `npm run photos -- search <slug> <words>`, `sheet`, `get`. Never lorem, never a grey bar for a line of text. Code only for people who write it.

## 3. The picture everything is made of

Take the verb of the product and draw it as a place, with so many things in it that it runs off all four edges. Slowlane lets one percent go first, so its film is a road, and the product is a lane of its own. Twinbase copies, so one chair becomes two. Use nothing else, **drawn once, at every size:** the ground, the crowd, the changes, the mark and the last frame are that picture, near or far.

It is right when a frame without words says what happens, and when the next product cannot use it. Card grids, logo walls and dots with lines are everybody's.

## 4. The product, as if it had to ship

No screenshot, no recording: they cannot move. Draw the whole window in code, from the real one if there is one ([how](../../../docs/ui.md)): navigation, title, who did it and when, the numbers, the one control that matters. Three sizes of type, one spacing unit, hairlines, corners that agree, nothing under 20 pixels. The control is a part of its own, so that it can stand alone.

One ground with a tint of the photographs in it, or pure black. One ink. **One accent, and it means one thing:** ours, new, on. One typeface: Host Grotesk or the brand's own, [never a serif](../set-film-type/SKILL.md). No logo? The mark is a shape that something in the story turns into.

## 5. Twelve stills, before anything moves

`npm run stills -- <film> <twelve frames> --sheet 3`. One brand, twelve different pictures, two for each part of the table. Two are very near: one button, one number. At least nine are full to the edges, and only the place where the words stand is empty. One card in the middle of nothing is "too plain". Five designs with small text are too much ([one film, before and after](../../../docs/three-films.md#the-same-film-with-less-in-it)). Make every still again that you would not put on the company's website.

**Show this sheet to the person, and wait for the answer if anybody is there.**

## 6. The whole movement, in plain blocks

First cuts are stiff because each scene is swapped for the next. So write the table in `brief.md`, seven to twelve rows, before you write a move: **what is there, what of it stays, what it becomes.** The bar with the line is the pill, the pill is the logo. If nothing stays, it is a cut: three at most, each where the story breaks.

Then build one component that draws the whole film. Each thing is on it from the frame it appears until it has become something else. Put plain blocks there first, right in size and colour, and run all of it: `npm run demo -- <film>`. Can the eye follow one thing through each change? Only then put the real parts on.

- 30 frames a second, 120 beats a minute, 15 frames a beat. Every number is in `timing.ts`, named after what somebody sees.
- `flow` and `flowBox` ([flow.ts](../../../src/engine/flow.ts)) move everything. The frame of a key is where the move is fastest: put it on a beat. The next move begins before the last has settled. [What belongs together moves together](../../../docs/parts.md#smooth), as one sheet.
- **Burst, then rest.** A change takes 6 to 14 frames. Then nothing new for 12, or for 20 to 40 where there is something to read. Four or five rests in ten seconds.
- **In a rest the product goes on:** a graph runs, a number counts, a thumb tries again. Never a drift, wobble, pulse or slow zoom.
- **A hand causes it,** and [the hand is somebody](../../../docs/parts.md#hands-that-are-somebody). It presses, and the next thing happens. Crowds change in a wave from there, each one in a single frame, all in 12 to 24.
- **Words are whole.** They come word by word, three frames apart, on their final place (`Say`), and leave as whole words. No edge travels through a word, a tile or a page, unless a solid thing you can see lies over it. What opens has its content in it.
- The camera stands and things move. Nothing bounces, bends or stretches. Pictures are cropped.

## 7. One piece of music

Skill [score-launch-film](../score-launch-film/SKILL.md). [Dark techno](../../../docs/craft-sound.md#which-music) unless they asked for something else: one piece, first frame to last, that never stops or jumps for the picture. [Nothing strikes](../../../docs/craft-sound.md#nothing-strikes), and there are no effects unless they ask.

## 8. Three rounds

A first whole cut is a draft. For each round:

1. `npm run motion -- <film> --changes` lays out **every frame of every change**, large. Look at all, or give the sheets and points 1 to 7 to a new agent, which sees more than the one who drew it.
2. Look for: half a word, an empty card, a thing that jumps, something before its cause, a hand on a word, a sentence that says the opposite when half of it is gone.
3. Write **at most four faults** in `brief.md` under the cut: the frames, what is wrong, what will be there instead. Mend only those. Keep every cut.
4. `npm run bar -- <film>` says whether it is nervous, dead, stiff, plain or empty. `npm run check -- <film>` finds what is broken.

Tell the film back without its words. What you cannot tell is missing. Before it goes out, `npm run qa -- <film>` has new agents open every frame. Whether it is good, only the person can say. Until then it is a cut, and you call it one. Send `npm run demo -- <film> --60`. Then `npm run render`, and `npm run master` for 4K60 ([delivery](../../../docs/09-master-deliver.md)).

## Always

- Say what you can perceive. Most models see stills and hear nothing. Never describe motion or sound you have not seen, heard or measured.
- Ask before money and before publishing. Every paid step has `--dry-run`. No key in a file, a log or a commit.
- Every photograph, font and sample that is not yours gets a line in `credits.md`. No AI video, no recognisable people.
