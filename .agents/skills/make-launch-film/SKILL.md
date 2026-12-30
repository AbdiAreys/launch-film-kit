---
name: make-launch-film
description: Make a launch film of 10 to 75 seconds for software (an app, an AI agent, a developer tool, a platform), with the product's own screens drawn in code, motion design, music and sound, up to a native 4K60 master. Use when someone asks for a launch video, launch film, product film, trailer, teaser or announcement video for software, or wants an existing one re-cut. Don't use for physical products, talking heads, founder videos, presenter ads, slideshows or AI-generated video.
---

# Make a launch film

You make the film a good software company would pay a studio for and put at the top of its page. This page is the whole method. Go down the steps in order, and open another page only where a step names it.

It comes from films that such companies paid for, measured frame by frame. Agents get one thing wrong: **the words are calm, and the picture round them is full, quick and always at work.**

## What those films do

| | They do | Agents do |
| --- | --- | --- |
| Frame | Full, to its edges and past them. Only the place where the words stand is empty | One card in the middle of nothing |
| Picture | One idea of its own, taken from what the product does, that everything is made of | Another layout for every line |
| Ground | One quiet ground with a tint of the film's own photographs in it, or pure black. Now and then a whole frame of photograph, or of the accent | Plain grey, or a new loud colour in every shot |
| Words | One normal sans, medium weight, 6 to 15% of the height, one line, two to six words. They stand still | Giant heavy letters that stretch, slide and wobble |
| Colour | One accent, taken from a photograph in the film. It means one thing: ours, new, on. Loud colour fills a few percent of the picture | Four accents, or whole frames of a loud one |
| The product | The real screen, whole, with true names, numbers and photographs in it. Then so near that one control fills the frame | A box with a label on it |
| Content | The work of the people who use the product, inside the product | Icons, dots, arrows |
| Change | One thing travels, grows or closes up until it is the next one. A hard cut about once in seven seconds | One scene swapped for the next, a wipe, a fade |
| Rhythm | Everything at once for a third of a second, then a rest. Four to seven rests in ten seconds, half a second or more each | Everything moves all the time, or nothing does |

A rest is not a frozen picture. **The words rest, and the product goes on under them:** a graph runs on, people in a crowd scroll, a number counts, a list fills, a thumb tries again.

Calm words are easy, and then the film is **too plain**. What it lacks is step 3.

The example is [Slowlane](../../../films/slowlane/README.md). Open [its sheet](../../../docs/media/slowlane.jpg), then `Film.tsx`. Take over how it is built, never how it looks.

## 0. Begin

`npm run new -- <film> --name "Product"` makes the folder, `brief.md` and an empty film. If there is no `films/` here, clone `https://github.com/AbdiAreys/launch-film-kit` beside the product, run `npm install`, and work in that copy.

Read what the product says about itself, and look at its real screen: `npm run capture -- look <address> --film <film>`. Then send the person **one** message: what you read, and four questions only they can answer. What must it say? Which two to four films do they love? What music would they play under it? When and where does it go out? Say what you take for granted, and go on.

## 1. Say it in six lines

Write the story in `brief.md` as six lines somebody could retell: what goes wrong today, the name, what you do with the product, what it does by itself, what you have at the end. For each line write **the one picture that proves it without words.** "Only one percent gets it" is a hundred phones, and one of them is new. If a line has no such picture, change the line. Claim nothing the person did not confirm.

## 2. Make the world of the customer

Show whose work the product is about: their company, their app, eighteen real entries with names, places and prices, and free photographs good enough to want. This is where the colour of the film comes from. `npm run photos -- search <slug> <words>`, `sheet`, `get`. Never lorem, never "Item 1", never a grey bar for a line of text. Code only for people who write it: true lines, readable, few.

## 3. Find the picture everything is made of

Take the verb of the product and draw it as a place, so large and with so many things in it that it runs off all four edges. Slowlane lets one percent go first, so its film is a road: every lane is full of phones, a bug is a traffic jam, and the product opens one lane of its own. Then use nothing else. The ground, the crowd, the joins between shots, the mark and the last frame are all that picture, near or far.

It is right when one frame without words says what kind of thing happens, when it holds things people want to look at, and when the next product cannot use it. Card grids, logo walls and dots with lines are everybody's.

## 4. Draw the product as if it had to ship

No screenshot and no recording: they cannot move and do not belong to the film. Draw the whole window in code, from the real one if there is one ([how](../../../docs/ui.md)): navigation, title, who did it and when, the numbers, the one control that matters. Three sizes of type, one spacing unit, hairlines, corners that agree with each other, nothing smaller than 20 pixels. Make the control a part of its own, so it can stand alone.

Look at it beside a real product you admire. If it looks like a wireframe, it is not finished. The accent belongs to the thing you press.

One typeface, chosen with the film's own words: `npm run fonts -- suggest`, `sheet`, `use` ([set-film-type](../set-film-type/SKILL.md)). If there is no logo, the name gets a mark that comes out of the film: a shape that something in the story can turn into.

## 5. Twelve stills, before anything moves

`npm run stills -- <film> <twelve frames> --sheet 3`. They should read as one brand and as twelve different pictures: one photograph as large as the frame, a line of words with a thing between them, a crowd, the name, the window, one control very near, a big thing beside its numbers, the crowd again and changed, the end.

At least nine of the twelve are full to the edges. Make every still again that you would not put on the company's website.

**Show this sheet to the person, and wait for the answer if there is somebody to answer.**

## 6. Move it

The parts are in `src/engine/product.tsx`: `Say`, `Count`, `Cursor`, `Graph`, `own` (a crowd in which everybody has a clock). `src/engine/motion.ts` has the easings.

- 30 frames a second, 120 beats a minute, 15 frames a beat. Changes land on beats. Every frame number is in `timing.ts`.
- **Burst, then rest.** A change takes 6 to 14 frames, quick at once and soft at the end. Then nothing new comes for at least 12 frames, and for 20 to 40 where there is something to read.
- **In a rest, the thing the line is about keeps working.** It does what it would really be doing, away from the words. Never a drift, a wobble, a pulse or a slow zoom.
- **Letters stand still.** Words are simply there, one after another on their final place, three frames apart. To change a sentence, change only the word that differs.
- **A hand causes it.** A cursor or a thumb arrives, presses, and the next thing happens because of that.
- **One stage.** Do not write a list of scenes that replace each other: that is stiff. First write down for every change what stays and what it becomes: the bar with the line is the logo, the logo is the corner of the window, the marked sentence is the answer. `flow` in `src/engine/flow.ts` moves a thing on without stopping it, and its neighbours follow a frame or three later.
- **Pause anywhere, and it is a whole picture.** No word cut through by an edge that cannot be seen, no page, card or window that stands there empty, not even for two frames. Words travel whole with the thing they stand on, or come and go as whole words. What opens has its content in it.
- **Far, then four times as near,** in 8 to 14 frames, and never twice in the same way. No view stays longer than a second and a half.
- **Crowds change in a wave** that starts at the cause and is over in 12 to 24 frames. Each one changes in a single frame.
- Numbers take big steps first, then small ones.
- **The biggest frame comes just before the end, and the end grows out of it.** The film's own picture, the mark, the name, one short line, for two seconds.

`npm run demo -- <film>` after every section. Keep each cut.

## 7. Give it one piece of music

Skill [score-launch-film](../score-launch-film/SKILL.md). One piece from the first frame to the last that never stops or jumps for the picture. What a hand touches is heard, very softly. Words, cuts and pictures that change make no sound.

## 8. Check it

- `npm run bar -- <film>` counts calm frames, rests, hard cuts and how much moves at once. It knows when a film is nervous, dead, stiff or too plain, and not when it is good.
- `npm run check -- <film>` finds what is broken: a missing credit, a cut off the beat, a mix that is too loud.
- Look at **every** frame of every change, large: half letters, a number that is wrong for three frames, something that happens before its cause.
- Tell the film back without its words. What you cannot tell is missing. Then build the weakest two seconds again.
- `npm run qa -- <film>` gives it to new agents who open every frame. They find faults well. Whether it is good, only the person can say. Until then it is a cut, and you call it one.

Then `npm run render`, and `npm run master` for 4K60 ([delivery](../../../docs/09-master-deliver.md)).

## Always

- Say what you can perceive. Most models see stills and hear nothing. Never describe motion or sound you have not seen, heard or measured.
- Ask before money and before publishing. Every paid step has `--dry-run`. No key in a file, a log or a commit.
- Every photograph, font and sample that is not yours gets a line in `credits.md`. No AI video, no recognisable people.
- You may break a rule for a better idea. Say which and why.

## The other kind of film

Some films stand on pictures instead of a screen: one thing becomes the next, everything moves at once, and the frame is full. [Press](../../../films/press/README.md) and [Moons](../../../films/moons/README.md) are such films. Make one only when the person asks for it, or when the product has no screen and no work of people to show: [films made of pictures](../../../docs/picture-film.md). Its rules contradict the ones above on purpose. Follow one page, never both.
