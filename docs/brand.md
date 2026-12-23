# The brand kit: drawn before the film

A film can only show what somebody has drawn. When nothing has been drawn, everything on screen becomes a rectangle, a line, a circle or a box with words in it, however well it
moves. So the first thing you make is not a shot. It is a folder of pictures, letters, colours and light that belong to this product, and the film is made out of that folder.

If the brand has a kit, use it as it is and fill only what is missing. Never redraw somebody's mark. If it has a name and nothing else, make all of it: half a day, and every shot after it is
quicker. Put it in `films/<film>/kit/`, with a `KIT.md` that a stranger could work from.

## What goes in it

1. **The idea, in one line,** as a thing that happens: "a tide goes out and leaves the few things worth keeping". Not a value, not a feature.
2. **A subject.** One drawn thing the product is known by with its name covered: a creature, a tool, a plant, a machine, a place, a letter with a life of its own. It has a silhouette
   you can recognise at the size of a stamp, and **parts that can act**. A circle, a square, a bar or a gradient is not a subject: what makes it this one and no other?
3. **How it is drawn.** One hand for everything: loose grains of colour, fine hatching, engraved lines, two inks a little out of register, soft light with one hard edge, dots seen close. And one light, with
   a direction. Two drawings made a week apart then belong together. It is a way of drawing and never an imitation: cloth, sand, water or glass faked in a shader [looks old](lessons.md).
4. **Its states.** At least six, each one a thing the product does: waiting, noticing, taking, refusing, changing, finished. Very close, and very small. And how it becomes the name.
   This is the film's supply of pictures.
5. **The cast.** Write down every noun the film will say or show. Beside each, how it looks *drawn that way*. This is the list that keeps boxes out:

   | The film says | The lazy answer | Drawn from the kit |
   | --- | --- | --- |
   | a message | a white card with grey bars | one spark that lands, and opens into the words themselves |
   | a slow job | a black bar in a chart | a fuse that is still burning |
   | five versions | five rectangles in a row | five hands, each in its own ink, making the same thing differently |
   | time passing | a line with ticks | the light moving across the thing that waits |
   | a report, a list, an answer | a white sheet with rows of text | no sheet: the words stand on the place itself, each beside the drawn thing it is about, the first one largest |
   | a button | a box with a word in it | the real control, or the word with the subject resting on it |

6. **Grounds with weather.** Two or three places, not two or three flat colours: a sky at an hour, a table under a lamp, deep water. Say where the light is in each.
7. **Colours with jobs.** Five to eight, from dark to light, with the road between any two that meet (blue to orange goes through violet and pink, or it goes grey). Which one means
   something, and what?
8. **Letters.** What the brand says, and what a person or a machine says ([the skill](../.agents/skills/set-film-type/SKILL.md)). What each size and weight means.
9. **The name and the mark:** as small as a browser tab, so large that it leaves the frame, on each ground. Which part of it moves?
10. **How things move here.** Four to six moves with their lengths: how it arrives, how it leaves, how one line gives way to the next, the one bounce that is allowed. Things move because of something.
11. **Words.** The sentence it would put on a wall, what may be claimed, and the words it never uses.
12. **What was tried and dropped, and why.** The next person will have the same bad ideas.

## Draw it so it can move

- **The subject is code, not a picture:** a function from a time to a frame, `draw(pose, t)`, with a pose for each state. Canvas or WebGL for grains, light and paint; SVG paths for line and cut paper. A still
  cannot blink.
- **One hand is ready to use:** [grains](parts.md#a-drawing-made-of-grains). Any other is as good, if one hand draws everything.
- **The same time gives the same frame, in every tab.** Rendering runs several at once. Use a seeded random and nothing that remembers the last frame, or the film flickers.
- **Render one frame early** on the machine that will make the film. Then one of each state, on each ground.
- An image model may help you find the idea. What goes in the film is drawn by you, so it can act and it is the brand's own. A photograph or a render belongs here only when it is
  [the product itself](level.md#what-carries-it).

## The sheet

Before any chain, put the kit on **one sheet of twelve pictures**: four states of the subject, one very close, three of the cast, two grounds, the name, the wall sentence. Look at it the size
of a phone.

- **Cover the name.** Do the twelve belong together, and to nobody else?
- **Name what you see.** Say what is in each picture without the words "box", "line", "circle", "bar" or "card". Where you cannot, it is not drawn yet.
- **Take the subject away.** If nothing is missed, it was decoration.
- **At the size of a stamp** the subject, the ground and the colour that means something are still there.
- **Put it beside a sheet of the films the owner loves.** Would you know at once which one is yours, because it is poorer? Then go on drawing.

## What the film takes from it

- Every place has something from the kit in it, doing something. If a place has only words and shapes, it is waiting for a drawing.
- The film's one rule ([chains](chains.md)) comes from what the subject does.
- The key picture, the first or the last frame, is the subject at its most itself.
- When a film shows several made-up products, each gets its own subject, its own hand and its own letters. If two could swap names, one is not finished.
