# Chains: the idea and the joins

A launch film is remembered as one thing turning into another. A list of features with a cut between each is forgotten,
however well each picture is made. So the idea is written as a chain, and the joins are the idea.

## Write the chain first

1. **List six to ten specific things** the product lets somebody have. Not features: things. "A night with no
   alarm", "the bug that is gone", "Friday's demo, working". If a caption would name a part of the product, strike it. A thing can be a message, a cursor, a key, a voice:
   it does not have to be an object somebody could photograph. It does have to be [drawn](brand.md#what-goes-in-it), so say beside each one what it looks like.
2. **Look at their shapes, colours, darkness and movement,** and find what two of them already share. A wedge of melon is
   a play button. Six wedges are a lid. The inside of a can is black, and so is a night.
3. **Write ten chains, one line each:** "A becomes B becomes C, becomes the mark". Write the best three out with the
   frame in the middle of each change described: that frame has to be a picture worth stopping on.
4. **Read it to somebody who has not seen the product.** They can say each link back, and why it follows. A link they
   forget is a cut in disguise.

One rule can run under the whole chain, and films that have one hold together with any subjects at all: every change goes
through the same grid of tiles; the same sentence keeps being typed while the worlds behind it swap; the same shape is
there in every place. One rule, kept from the first frame to the mark.

`films/press` is written this way: a wedge of melon, pressed, is a melon, is a can's lid; inside the can it is black, and
in the black a line of type opens; one of its letters grows into a mountain; the route up it pulls tight into a
guitar string; the pick that plays it is the play button again. Learn how it is made, from [its parts](parts.md). Never use its chain.

Most chains for software need no object at all: the red cell that failed is a full stop, the full stop is the cursor, the cursor draws the line that stays flat all night, and the line is the
rule under the name. Five changes, all flat, and each says something about the product.

## Ways one thing becomes another

| Way | What makes it work | Costs |
| --- | --- | --- |
| **Same outline** | Line up the edge of A with the edge of B, hold the pose for 2 frames, change the material on the hit | Cheap |
| **Same darkness or same colour** | A ends filling the frame with one colour, B begins inside it. Black into night, paper into snow | Cheap |
| **A hole** | The camera goes through a mouth, a window, a letter. B is already moving behind it | One matte |
| **One line** | A line from A (a route, a horizon, a wire) straightens, and everything else leaves. B grows from the line | Cheap |
| **Multiply** | One becomes six, and the six are something else | One rig |
| **Turn over** | The back of A is B. The change is hidden in the four frames when it is edge-on | Cheap |
| **Too close** | A comes at the lens until only its surface is there. Fall away from the surface and it is on B | Two shots, one material |
| **The place changes** | The subject stands still, the camera circles, and behind it day is night or summer is winter | One long shot |
| **A front** | A new material eats across the old one along a ragged edge that follows the old one's cracks | A shader |

Every boundary in the film gets one of these or a move of its own. In `timing.ts` the join is
`carry` and `what` names the thing that visibly crosses: "the route has pulled tight and is a string". If the sentence only
says that two shots share a colour or a position, nothing is moving and it is a hard cut.

- **The change happens on a hit in the music,** and is over in 4 to 12 frames. The way in is longer than the change.
- **Look at the middle frame of every join, large.** This is where a film shows whether it was made by hand.
- **Then rest.** After a change the new thing keeps its place long enough to be looked at: 20 frames or more, and
  [longer](level.md#fast-and-still-clear) when there is something to read. Two changes in a row without a rest are one blur.
- **Nothing pops.** A turn of more than about 20 degrees a frame strobes, and a colour that fills the frame at once is a hard
  cut. Slow it down until each frame can be read as a step from the last. A new colour runs out across the ground; a new
  material comes up as the thing turns.
- **Vary the way.** The same join twice in a film is a template, unless it is the film's one rule.

## The words

- One short sentence for each thing, said as a person says it. "I made a font."
- A sentence is already there while its thing moves, and leaves before the change.
- Words cut in, rise or are typed, then stand. One word in the film may jump or stretch, if that is what it means.
- The thing's own lettering belongs to the thing: painted on the can, made of the bulbs, cut around the sound hole.
  It is the best lettering in the film because nobody reads it as a caption.

## Words off

The one check that comes before polishing. `npm run stills -- <film> every:4 --no-words --sheet 10` hides everything set as
type. Give the sheet to an agent or a person who has been told nothing and ask what they see.

- **Passes:** they name five or more specific things, or one real product being used.
- **Fails:** "shapes on coloured backgrounds", "some kind of technology", "a logo changing". Change the idea, not the finish.
