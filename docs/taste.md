# Where taste comes from: find it, never invent it

The films made with this kit that looked good on the first try had one thing in common, and it was not a style. **Almost nothing in them was made up.** The colours, the shape and the layout were read off pictures that somebody better had made long ago, so only a few things were left to decide.
The films that looked cheap were the other way round: a theme thought of in words, colours typed in as hex, a layout made from boxes, and then forty seconds of it.

So taste is a way of working here, and anybody can repeat it. Five steps, in this order, each with something to look at at the end. Do them after [the four plain lines](explain.md#1-four-plain-lines-before-any-idea) and before you write a chain, a layout or a list of shots.

## 1. Look before you think

```sh
npm run photos -- art signals "railway signal diagram"     # the instrument that once did the product's job (docs/plates.md has more to ask for)
npm run photos -- sheet signals                            # open the picture this makes, and look
```

Search for **three different kinds** of picture, not one. Open every sheet. Take the kind that you would hang on a wall, not the one that fits the argument best, and `get` five to nine from it. If nothing on the sheets stops you, the search was wrong and not the method: ask for another instrument.
For something people eat, wear, play or hold, look at photographs of the real thing in the same way (`search`).

*Look at:* the sheet, once as a stranger. Which one would you click?

## 2. One shape, one place, one size

The pictures already share a shape: a disc, an arm, a balloon, an arch. Find it, and lay every picture so that it stands in the same place at the same size.

```sh
npm run photos -- look lamp                                          # a grid over the picture: read the centre and the radius off it
npm run photos -- place acme lamp 0.47,0.36,0.23 --at 1180,540,430   # the first one says where it stands in the film
npm run photos -- place acme arm 0.52,0.41,0.30                      # the others follow
```

It has to be large, a third of the height or more. When the command says that a picture ends too early, it also says how large the shape has to be, or take a wider picture. It is not in the middle unless the product puts it there.

*Look at:* two of them, one after the other. Only the picture changes. The shape does not move by a pixel.

## 3. Take the colours out of the pictures

```sh
npm run photos -- inks acme        # out/acme/inks.jpg: each picture with the colours that are in it
```

Two or three for the whole film. One light, one dark, and one that acts, usually a small strong ink that the command lists by itself. The brand's own colour may be one of them. **No colour comes from your head.** What else is colourful in a frame is in a picture.

*Look at:* the three beside the pictures. They look as if they were printed together.

## 4. One frame you would print

One still, at full size, before anything moves: one picture fills it. The shape is in its place. The product's one control sits on it, half to two thirds of the frame wide, on something in the picture that could carry it. Six words or fewer, medium weight, 40 to 60 px. Then take away everything that nobody would miss.

*Look at:* your frame beside [Moons](media/moons.jpg), at the same size. If yours is the one that looks like a page of an app, go back to step 1. Do not add anything to rescue it.

## 5. Eight seconds from that frame

Start on it, and let [every thing be made out of the last one](chains.md#ways-one-thing-becomes-another): asked, done, had. `npm run new` gives you a film of ten seconds that is built exactly this way, to see how little there is in it. Then open every frame of yours (`npm run stills -- acme every:1 --sheet 10`) and write down ten small things that are wrong. Cure them. Do it
once more. Most of what people call taste happens here, and there is no time for it when the film is forty seconds long.

```sh
npm run demo -- acme
npm run qa -- acme --early         # two new reviewers. The proof holds when something is great, and look, motion and flow are not `not yet`
```

**Until it holds, `demo` and `render` draw nothing longer than 14 seconds.** The same half hour buys eight seconds that somebody watches twice, or forty that nobody finishes. When it does hold, the rest of the film is made of the same pictures, shape, inks and control. Nothing new is invented after this either.

## When it looks cheap, find what was invented

| What you see | What was made up | Go back to |
| --- | --- | --- |
| Coloured bars, cards or panels, with words on them | The layout | 4: one picture fills the frame, and it is the layout |
| Many bright flat colours that fight | The colours | 3 |
| Every shot looks designed, and none belongs to the next | The shape, once for each shot | 2 |
| A clever theme that has to be explained | The theme, in words | 1 |
| Lists, tables, a dozen words at once | An explanation, instead of a picture that does it | [Explain it first](explain.md) |
| Fine in stills, dead when it moves | The rest of the film, before the first eight seconds were good | 5 |

[Taste in the level](level.md#taste) is the list to judge a finished frame by. This page is how to get one.
