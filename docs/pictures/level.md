# The level: what a finished film here does

> For [films made of pictures](README.md). [make-launch-film](../../.agents/skills/make-launch-film/SKILL.md) is the method of a new film, and wins where the two disagree.

`brief.md` names the look: `world` for a new film, [kinetic](kinetic.md) or [tech](tech.md). `colour` is kinetic on many strong grounds, the way Press is made, and [plates](plates.md) is a whole film of old pictures, for the few products that are about them. This page holds for all of them. Where it
asks for strong colour, a film on black or on two grounds reads: strong light, strong contrast, and the product's own ink when it means something.

Every film made with this kit is held to this page, and graded on [the standard](../standard.md). It says what [the example](../../films/press/README.md) does, second by second and in numbers,
and nothing about how yours should look. Read it before the first shot, and again when the film is whole.

## Second by second

| When | What has happened by then |
| --- | --- |
| Frame 1 | Something large is already moving, in strong colour or strong light. No fade in, no logo, no empty ground |
| Second 2 | The viewer knows what the product does, because a person has asked for something and [it is being done](explain.md). Works muted |
| Second 3 | The first thing has turned into something else |
| Every two or three seconds | Something new: the thing acts, the ground changes, the next thing arrives. Then [a rest](#burst-then-rest), long enough to enjoy it |
| Every 4 to 6 seconds | A new place, unlike the one before it. It has its own ground, light and instruments. Where the grounds are few, it is another size, another way for everything to stand, or another state, on one of them |
| Two thirds in | The biggest change so far, on the bar where the music opens up |
| Before the end | The product's own part in all this, plainly: everything the viewer saw, being made |
| The last quarter | It builds, and [the climax](#go-out-on-the-climax) is the largest picture and the fullest sound in the film |
| Last 3 seconds | The name, what it is in about five words, where to get it. It stands inside the climax and not after it. Moving until the last frame, with the last note under it. Nothing comes after |

**A launch film sells one thing.** Motion is how it says it. Never more than four seconds without the request, the work or its result. Take any five seconds: do they show something a person gets
with this product, or what it does for them? A beautiful section that could advertise something else is cut, however long it took.

## Go out on the climax

The last thing people see is what they keep, and what they judge the film by. The owner of Moons liked its third cut, and said of its end: "the final conclusion kind of sucks and its very anti climatic, I want it to go out good". Its picture had peaked five seconds before the end, everything
shrank back to a small disc behind the name, the drums stopped, and nothing more happened for two seconds. Neat, and it threw the film away. The fourth cut was loud and bright, and threw its pictures out past us: the owner would not have "the cut pieces just flying off" as the end of "such good motion design". So an end is not a bang either. It is the same movement the film has had all along, and it arrives somewhere.

1. **Put it together, all through the last quarter.** What the film took apart, sent away or left behind comes back whole, one on every beat, each to a place that was waiting for it, until the frame is full. In Moons four wheels from four shots close round the moon and turn out to be one machine. Nothing is scattered, thrown out or cut up for the end.
2. **Take it away, for less than half a second.** One thing is left, on the plain ground, and the lowest drum is left out once. This is what makes the next frame large.
3. **Let it break, on the first beat of a bar.** The largest change of picture, light and sound in the film, and all three on one frame. It shows what the viewer has just seen put together in a way they have not seen it, and it has a cause that was on screen: in Moons the day goes dark round the moon, so the light comes from behind it, through the paper, and the couples stand dark in front of it.
4. **The name is in it, and it goes on.** The name arrives a beat later on the thing that is lit, large enough to read, while the music is at its fullest. Round it the film does not stop: in Moons every ring goes on by one place on the beat, and the couples take their next step. A burst with a still card after it is over in half a second.
5. **One more on the last chord.** Something small and bright that goes on growing to the last frame, and one last long movement that runs out as the chord does.

An end that shrinks, folds up, goes home or fades to a card is a goodbye. Test it with two frames: put the last one beside the best one from the middle of the film. If you would send somebody the one from the middle, the end is not finished. Then measure it: the bar of the climax is the loudest in the
film, about 2 dB over the one before it.

## Burst, then rest

[Moons](../../films/moons/README.md) is the balance to aim for. In ten seconds it rests twice, and in a fifth of its frames nearly nothing changes. Between the rests two thirds of the picture move at once. Its owner: "I dont want constant motion, moons didnt have constant motion, it had a balance".

Both sides of that were learned the hard way. Of a film that kept one layout for ten of its thirteen seconds and moved one thing in it, they had said: "the film lacks visual complexity, not enough movement". This page then asked for five things moving in every frame. Of two films made under an order like that they said: "its so overtuned, its so sloppy".

This is the balance of ten seconds. The balance of the whole film, which part races and which stands, is [the rhythm](../rhythm.md).

1. **In a burst, much happens for one reason.** Three things or more move, each its own way, and at least one of them is as large as a quarter of the frame. One press sets it off: what was touched goes first, its neighbours a frame later, the far corner a third of a second after it ([`wave`](../parts.md#a-crowd-on-the-beat)). It is over in 6 to 20 frames.
2. **Then a rest: half a second to a second and a half** in which nothing new comes. The eye arrives, reads and enjoys the picture. Two or three in ten seconds. Two bursts in a row without one are a blur.
3. **In a rest one thing goes on,** the one the film is about, slowly and for its own reason: the wheel turns a tooth on the beat, the disc plays, the couples take a step. Never a drift, a wobble or a zoom to fill the time.
4. **Then another picture.** One whole picture, then a wall of forty, then a strip so close that you see the paper. Cover the words and lay a frame of one part beside the next: if they have one shape, the second is not designed yet.
5. **The longest rest comes before the largest change.** It is what makes that one large.

**Where a burst comes from.** Never from more captions, rows, cards or bars. [Make the control many](kinetic.md#one-thing-made-many). Take a picture apart: [the arm, the wheel and the leaf move alone](plates.md#take-them-apart). Let the next picture come through a hole in this one.

**What holds it together.** One kind of picture, two inks, one shape that keeps its place, one line of words at a time. That line stands still and uncovered while it is read.

**What it is not.** A camera that goes in and out, a shake, a ground that drifts, one move six times, or a picture that flashes on and off (`npm run audit` counts flashes, because they can hurt people).

`npm run bar` measures it, and `npm run qa -- <film> --early` grades no proof that is short of it.

## In numbers

`npm run bar -- <film>` holds a film to the column of its look. **A world film has no column:** it fails only when it never rests (under two rests in ten seconds), when nothing new comes for more than 4 s, or when it stands still for more than 20% of its time. The rest is printed beside the numbers of Moons, to be read. A cold film was given arcs that turn round every scene because its movement was short, and it was no better for it. A film that is quiet on purpose says `**Energy:** calm` in its `brief.md`.

| | Kinetic | Tech | Moons (plates) | Press (colour) | Twelve tech launches, the middle one |
| --- | --- | --- | --- | --- | --- |
| Movement in the first 1.5 s | 10 or more | 8 or more | 14 | 22 | 2.1 |
| Movement, whole film | 12 or more | 12 or more | 20 | 27 | 8.7 |
| Rests in ten seconds | 2 or more | 2 or more | 2.2 | 1 | |
| Share of the picture that moves at once | 35% or more | 35% or more | 64% | 54% | |
| Directions at once, of eight | 3 or more | 3 or more | 4.7 | 5.1 | |
| Longest wait for something new | 4 s or less | 4 s or less | 1.2 s | 3.1 s | 7 s |
| Time standing still | 20% or less | 20% or less | 7% | 0.5% | 13% |
| Changes of ground in 30 s | 5 or more | 2 or more | 11 | 11 | 2.3 |
| Strong colour, average over the film | 10% or more | 25% or less | 38% | 61% | 3% |
| Dark to light over the film | 0.3 or more | 0.25 or more | 0.39 | 0.53 | 0.52 |

Plates are held to the column of kinetic. `colour` is too, with 7 changes of ground, 30% strong colour, 0.35 from dark to light, and one rest in ten seconds, as Press has.

In the middle half of all the films we studied, 4.3% to 15.5% of the time stands still.

**Never add something to reach a number.** An extra message, row or card to fill a still moment is noise, and so is a wobble. Take what is there apart and let more of it act in the burst
([how](#burst-then-rest)), or shorten the hold. Numbers find a dull film. They do not find a bad idea, and a film can pass them all and say nothing.

## Finesse

The difference between a film that somebody made by hand and a screen on which things move. Go through every shot with this list before you add anything to it.

- **Whatever moves has a cause you can see, and moves like what it is.** A heavy box leans into the turn, slides, tips and settles. It never trembles. A shake, a jitter or a wobble that stands for danger, for power or for "still
  alive" is the cheapest thing in motion design: draw what does it, the wheel that slips on the wet floor, and let the thing follow.
- **Full is not nervous.** What goes on is what the scene is doing: a counter counts, wheels turn, a cursor is on its way, a wave goes through a wall of pictures. Many things, each with a job. When nothing in a scene would move, it is the wrong scene: put
  something there that works.
- **Draw the whole thing, or leave it out.** A box that rides on nothing, an arrow from nowhere, a robot that is only a label: the viewer asks what it is, and the story stops. Hide the words and ask somebody to name everything they see.
- **It stands in its place.** The same light, lens and grain as the room, a tight dark shadow where it touches, its reflection when the floor is wet. A clean cut-out on a photograph is a sticker
  ([how to do it](../06-photos.md#a-thing-in-a-photograph-of-somewhere-else)).
- **One thing is the picture.** It is large, and the crowd round it moves because of it. Two panels full of small labels are a dashboard, however true each label is: keep the one number the story turns on, and make that the picture.
- **Every move has a shape.** It gets ready, goes, arrives and settles, and what hangs on it follows a little later. When everything starts and stops together on one curve, it looks like a template.
- **Stop on any frame and it is composed:** one clear shape, room that is meant, edges that line up, one accent. If you would not print it, the shot is not finished.

## Taste

Taste is not being quiet. [The example](../../films/press/README.md#frame-by-frame) is as loud as a film gets. It is that somebody chose, in every frame. Lay one frame of each shot side by side and look at them together. This is the list to judge a frame by; [how to get to one](taste.md) is five steps that begin before the first idea.

- **The word and the thing are one picture.** The mountain stands in the name, the sound hole is the O, the can wears its own word. A caption on one side with an object on the other is a slide: once in a film it is a rest, every time it is a
  template. Ask of each line what it could be made of, stand behind, be cut by or be carried on.
- **No frame is built from rectangles.** Bars, rows, panels and lines across the picture are what is left when nobody designed it, and [an owner said so](taste.md#first-leave-the-average) in the strongest words we have heard. The edges in a frame come from the things in it: a wing, a hull, a letter, a hand's width of light. A band is there when it really is one, a road or a river. `npm run bar` counts them.
- **No layout comes back** unless coming back is the point. In [plates](plates.md) the shape and the control stay, so everything round them changes. Cover the words: if two shots have the same shape, one of them is not designed yet.
- **Everything on screen has a job.** Corner brackets, slashes, serial numbers, a status in small capitals, the product's name on its own screen: they only look technical. Take each thing away in turn. What nobody misses stays away.
- **Apart or together, never nearly.** Two things overlap because you meant it, or they have clear room. A full stop that brushes a ticket, or a pointer over the one digit that matters, is an accident.
- **The pictures come from one world.** One light, one warmth, one distance. A warm hand beside a grey one is two photographs.
- **What is heavy has an answer.** Weak films are not crooked: they are small, in the middle, and nothing answers. [Where things stand](balance.md) has the rules.

## Art or flat, never a texture

The look of a whole film is one of two things.

- **Art.** Pictures that somebody drew, engraved, printed or painted, of things you can name: a moon, a ship, an engine. [Moons](../../films/moons/README.md) is made this way, because it is about this kit. In a film for a product they are [flashes](flashes.md).
- **Flat motion.** One clean, plain ground at a time, with one large real thing on it that acts: a photograph, the product's own screen, now and then a rendered thing. [Press](../../films/press/README.md) is made this way. It works for any product, and it needs the real things: coloured bars with words on them are a slide, however well they move.

**A texture is never the look.** Not the ground, not the words, not the product's screen, and not one material that everything is made of: no knitted, woven, wooden, stone, clay or leather film. The owner of our films about one that was woven from its first frame to its name, its screens too:
"it should never be a textured main theme". An old coverlet, a carpet, lace or marbled paper is a texture as well, however beautiful. It is a pattern, and not a picture of anything.

**The ground takes part.** A ground that is only behind things could be anybody's, and one that drifts by itself is not better. It belongs to the film when it is a part of the product, or of the picture it came from, and changes because something in front of it happened: the press runs out across it, the day goes dark on it. Ask whether a rival would have to redraw it.

**A texture is an accent.** One thing at a time, for a few seconds, that really is made of it: the cut melon on the can, the chrome play button. Those are the ones that owner liked. It stands on a clean ground, or it is so close that it fills the frame, like the guitar in Press, and somebody can still name it.

To test it, take the things away. If the ground, the words or the screens still have a surface you could stroke, in one section after another, the film has a texture for a theme: choose again, and do not tone it down.

## Fast and still clear

- **Fast is many changes, not short words.** A line that matters stays 1.2 s or more, and one that answers something 1.5 s. The picture changes round it.
- **One thing leads at a time.** The eye follows what is largest, sharpest or in the ink that acts, and the rest moves with it or stands ([burst, then rest](#burst-then-rest)).
- **Nothing covers the words,** at any frame: not the thing they are about, not an edge going past while they are being read.
- **Vary the move.** Push, turn over, open, pour, grow, swap ([ways](chains.md#ways-one-thing-becomes-another)).
- **Every boundary moves.** `npm run smooth` lists the frames where the picture jumps and the stretches where nothing moves. Fix them all. A wide front
  or a fast turn is on the list too: look at those, slow down the ones that strobe, and [declare](../08-review-loop.md#a-jump-that-is-meant) the ones that are meant.
- **Neighbours differ.** Dark beside light, a photograph beside flat letters, close beside far. Two places in a row at the same
  brightness, made of the same stuff, read as one long shot.

## Depth

3D is a short accent that lets something move in a way it otherwise could not: a slice that turns, a can that opens. It has a real
texture ([the rule](../worlds.md#the-rule-for-rendered-3d)) and stands on a flat, strong colour or in a real place. It is never the subject for more than about four seconds in a row, and
never a plain-coloured shape. If a section starts to look like an advertisement for the 3D itself, replace it.

The product's own screen is [rebuilt in code](../ui.md) and filmed like a thing: very close, one action, the control large enough to press with a thumb. A whole
dashboard, flat and centred, is a slide. A screenshot is a slide with a shadow.

## Sound

- One tune from frame 1 to the last, played on real instruments. Each place has its own.
- Plan the bass and the drums place by place: where they are, and where they leave. Take them out before the biggest change and
  bring them back on it. A film at one level from start to finish has no peak.
- The end has a last note. No silent, frozen tail.
- When the owner likes the music, it stays when the picture changes. Fit the picture to it, or ask.

## Show it early

The owner sees a rough cut with sound as soon as every shot moves, small and grainy, before anything is polished or rendered large. Then come [seven questions](explain.md#6-the-rough-cut-and-seven-questions), and the next cut, by the time on the
clock. When a section is not working, replace it. Do not repair it for a third time.
