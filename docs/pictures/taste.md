# Where taste comes from: find it, never invent it

> For [films made of pictures](README.md). A film about a product follows [make-launch-film](../../.agents/skills/make-launch-film/SKILL.md), which asks for calm words and rests, and wins where the two disagree.

The films made with this kit that looked good on the first try had one thing in common, and it was not a style. **Almost nothing in them was made up.** The colours, the shape and the layout were read off something that was already good, a product's own control or a picture by somebody better, so only a few things were left to decide.
The films that looked cheap were the other way round: a theme thought of in words, colours typed in as hex, a layout made from boxes, and then forty seconds of it.

So taste is a way of working here, and anybody can repeat it. First leave the average behind, then five steps, in this order, each with something to look at at the end. Do them after [the four plain lines](explain.md#1-four-plain-lines-before-any-idea) and before you write a chain, a layout or a list of shots.

What this page says about good films was counted: 69 launch films, taken apart frame by frame, and 66 short clips that somebody with strong taste had saved over the years, few of them for a product. Nothing in it is a look to copy. It is what to ask of your own frame.

## First, leave the average

Your first idea is everybody's first idea. You have seen a million launch pages, and what comes to mind first is their average: never bad, and nobody remembers it. So write it down in `brief.md`, in one honest line: **the film that nine agents of ten would make for this product,** with its ground, its type and its first shot. Yours may share one thing with it.

These give the average away. Two of them in one frame, and nobody made it:

- A headline in the middle with a smaller line under it. Every place centred, every thing the same size.
- Near-black with a glow, a grid, dust or glass.
- The other default, which looks like taste and is on every second page now: a cream ground, black, one warm orange or red, an italic serif for the clever word, small spaced capitals in a typewriter face, pills. `npm run check` stops those colours unless they are the brand's.
- Everything fades up a little, one after the other, on one curve.
- A window with three grey lines, a chart without numbers, a name nobody has.
- Things that float: nothing touches anything, nothing has weight.
- **Plain rectangles and plain lines.** Words on coloured bars, panels or cards, and the bars are the layout. An owner about twelve frames of such a film: "the amount of plain rectangles and plain lines across this photo is genuinely sickening, this is horrible work". So they are counted: `npm run qa` does not start on a film with three or more of them in most of its frames.
- Page furniture: "01 / 05", a timecode, REC, brackets in the corners, a progress bar, small capitals over a headline. Nobody would miss it. `npm run check` finds the words, and a reviewer finds the rest.
- A cut-out on a plain ground with words beside it, like a slide.
- One heavy sans, one size, one left edge, in one shot after the other.
- A thing that was chosen because it is pretty. Nobody can say what it has to do with the product.

## 1. Look before you think

Three things to look at, in this order. Each of them is there before you have an idea.

1. **The product.** Open the real one (`npm run capture -- look <url> --film acme`) and go close to the one part that acts, as if it lay on a table. What is its smallest whole piece, the thing you could have forty of? [That piece is most of the film](kinetic.md#one-thing-made-many).
2. **What somebody has with it.** The poster, the map, the song, the clean desk at five o'clock. Photographs of those, large and real.
3. **The words.** Go through every line the film will say and ask what else each word has meant to people. Reaching for the top is also Icarus. One of them, at most two, gets [half a second of an old picture](flashes.md).

```sh
npm run photos -- search posters "printed poster drying rack"   # what somebody has: photographs
npm run photos -- art icarus "fall of icarus painting"          # what a word means as well: five museums
npm run photos -- sheet icarus                                  # open the picture this makes, and look
```

Search for **three different kinds** of picture, not one. Open every sheet. Take what you would hang on a wall, not what fits the argument best. If nothing on the sheets stops you, the search was wrong and not the method: ask for another thing.
**Something people want to look at.** Invention, craft, light, distance, play, wealth, a thing that opens. Never the inside of a body, an illness, a wound or a dead animal, however well it is engraved and however well it fits the word: for a translator that listens, an ear trumpet and not an ear cut open. The search leaves out what it can tell by its title.

**Where to look.** The strongest pictures in the films we studied came from inside the business: the smallest real part of the product, made huge; its mark, with one limb of it doing the product's job; the thing its customer has in their hands, or what did the job before it. The weakest came from a general idea of the subject: a chrome robot for AI, padlocks for safety, a galaxy for scale.

**The rival's test.** Put a rival's name on the picture. If it is just as true, it is decoration. Ask it again of the shape, the ground, the main move and the last frame. Of all the questions in the study it is the one that worked in every group of films.

*Look at:* the sheet, once as a stranger. Which one would you click?

## 2. One shape, one place, one size

The product has a shape: the disc of a send button, the arm of a slider, the notch in a tab. Find it. It keeps its place and its size while everything round it changes, and every picture is laid so that the same shape in it (the sun, the wheel, the globe) stands exactly there.

```sh
npm run photos -- look lamp                                          # a grid over the picture: read the centre and the radius off it
npm run photos -- place acme lamp 0.47,0.36,0.23 --at 1180,540,430   # the first one says where it stands in the film
npm run photos -- place acme arm 0.52,0.41,0.30                      # the others follow
```

It has to be large, a third of the height or more. When the command says that a picture ends too early, it also says how large the shape has to be, or take a wider picture. It is not in the middle unless the product puts it there.

**Then give it more than one job.** It is the button, and the number's ring, and the hole that the next picture comes through, and at the end the dot in the name. Of the 29 kinds of idea we counted, this is the only one that clearly stood out: the 25 films with one shape or mark that does many jobs were marked 0.9 out of ten above the rest. (The marks came from the readers who also named the ideas, so take it as a strong hint and not as proof.)
The same goes for a line. Say its job in one sentence (dashed is not settled yet, solid is held, thicker is more), and it keeps its thickness when it turns into something else. A hairline round every card has no job.

*Look at:* two of them, one after the other. Only the picture changes. The shape does not move by a pixel.

## 3. Take the colours out of the pictures

```sh
npm run photos -- inks acme        # out/acme/inks.jpg: each picture with the colours that are in it
```

Two or three for the whole film. One light, one dark, and one that acts, usually a small strong ink that the command lists by itself. The brand's own colour may be one of them. **No colour comes from your head.** What else is colourful in a frame is in a picture.

**The one that acts means one thing, and it waits.** It is on what is pressed, chosen or changed and nowhere else, it stays small or away for the first third of the film, and once it gets the whole frame. A strong colour that is everywhere from the first second has nothing left to say.

*Look at:* the three beside the pictures. They look as if they were printed together.

## 4. One frame you would print

One still, at full size, before anything moves: the frame is full, and one thing in it is the largest by far. The shape is in its place, and it is the product's control or the thing it has just made. Six words or fewer, medium weight, 40 to 60 px. Then take away everything that nobody would miss.

- **One thing is loud, and the rest is quiet.** This is about colour, size and framing, and never about movement: there [everything goes](level.md#overload-the-eye). One colour, or one shape, or one framing is held still and plain, so that something else can run hot. Frames look cheap because five things ask for attention, and hardly ever because there was too little. Calm in everything is dull, and heat in everything is a mess.
- **Something heavy, and something that answers it.** A large quiet mass, and across from it one small thing that is sharper or brighter. [Where things stand](balance.md) has the rules, with their numbers: read it now, it is short.
- **Words are small, or they are the picture.** On a thing, small, as if they belonged to it. Alone, as large as the frame lets them be. The size between the two is for captions, and that is what it looks like.
- **Make two, and choose.** Asked "is this good?", every model says yes. Asked "which of these two would you keep, and what does the other one lack?", it sees. So never judge one frame alone: two versions side by side, one goes, and you say in a sentence what it lacked.

*Look at:* your frame beside [Moons](../media/moons.jpg), at the same size. If yours is the one that looks like a page of an app, or like a pattern of equal pieces, go back to step 1. Do not add anything to rescue it.

## 5. Eight seconds from that frame

Start on it, and let [every thing be made out of the last one](chains.md#ways-one-thing-becomes-another): asked, done, had. `npm run new` gives you a film of ten seconds that is built exactly this way, to see how one thing comes out of another. It is one idea from its first frame to its last, and it meets the numbers that yours is held to.

- **Fill it with movement before you polish anything.** Five things at once, against each other, a new layout every two seconds: [overload the eye](level.md#overload-the-eye). Write the table "What moves at once" in `brief.md` first, then draw. A proof that is short of it is not graded.
- **Both ends of size, close together.** Within five seconds something is so near that it runs over the edges, and something is small and alone in a lot of room. A film that keeps one distance is a slide show, however well it moves.
- **Say each move first, as you would tell an actor.** "The slip is stiff paper: the corner lifts, it bends, the rest follows, it drops flat and the edge taps." Then code that. What was touched goes first and the rest is dragged after it. Heavy starts slowly and stops late. What stands on something does not slide on it.
- **Watch four finished moves before you design one:** `npm run pieces -- --job join`, then `see` them and open the pictures ([how](../parts.md#pieces)). You know what a good one does in frame three only after you have seen it. Then make yours out of your own thing.

Then open every frame of yours (`npm run stills -- acme every:1 --sheet 10`) and write down ten small things that are wrong. Cure them. Do it once more: hold the weakest second beside the best one, and mend the weakest. Most of what people call taste happens here, and there is no time for it when the film is forty seconds long.

```sh
npm run demo -- acme
npm run qa -- acme --early         # four new reviewers. The proof holds when something is great, and look, motion and flow are not `not yet`
```

Two of the four see no movement and hear nothing. They get twelve still frames of yours beside twelve of [Moons](../media/moons.jpg), and say for each frame what fills it and which [marks of the average](#first-leave-the-average) it has. **When both say that most would have made it like this, or most frames carry such a mark for both, the look is `not yet`,** whatever else is good.
You do not have to beat Moons. You have to be able to hang beside it. The command also asks what you looked at: three kinds of pictures, four moves, one sheet of letters, and colours that are in your pictures. It counts what was opened, not what the brief says.

**Until it holds, `demo` and `render` draw nothing longer than 14 seconds.** The same half hour buys eight seconds that somebody watches twice, or forty that nobody finishes. When it does hold, the rest of the film is made of the same pictures, shape, inks and control. Nothing new is invented after this either.

## The feeling has a cause

Write one word in `brief.md`: what somebody feels when the product has done its job. It is not a mood that is laid over the film with music. Each of these had the same cause in film after film, so build the cause, once, at the moment it belongs to:

| To feel | Build |
| --- | --- |
| Relief | Many become few, in steps that can be followed. Or a long dark hold, and then light |
| Awe | Something very large beside something very small, dark, with one light |
| Delight | A plain, exact thing does one thing it should not be able to do. Once |
| Wanting to touch it | One control, the size of a hand or larger, that gives way when it is pressed |
| Tenderness | One lit thing on black, near, with nothing done to it. The rush stops for it |
| Trust | True names, sums that agree, and nothing that boasts |

And two that nobody orders. **Boredom** is equal cards, one size, a whole window of tiny text, a long still card at the end. **Distrust** is one wrong sum, one misspelt word, one number that was made up.

**The trap:** eyes, silhouettes and sunsets that have nothing to do with what is sold. That is a mood reel with a product stapled to it. Find the near thing, the lone thing and the strange thing in the product's own world.

## When it looks cheap, find what was invented

| What you see | What was made up | Go back to |
| --- | --- | --- |
| Coloured bars, cards or panels, with words on them. Lines that only divide | The layout | 4: one picture fills the frame, and it is the layout. Other colours for the bars change nothing |
| Many bright flat colours that fight | The colours | 3 |
| Every shot looks designed, and none belongs to the next | The shape, once for each shot | 2 |
| A clever theme that has to be explained | The theme, in words | 1 |
| Beautiful, and it could sell anything | The subject | 1: the rival's test |
| Everything in the middle, small, with room all round | The place | 4: what answers it? |
| Lists, tables, a dozen words at once | An explanation, instead of a picture that does it | [Explain it first](explain.md) |
| Fine in stills, dead when it moves | The rest of the film, before the first eight seconds were good | 5 |

[Taste in the level](level.md#taste) is the list to judge a finished frame by. This page is how to get one.
