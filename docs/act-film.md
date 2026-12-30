# An act film

One real thing acts out what the product does, with its own body. A chameleon takes a word, changes its skin, and gives the word back in another language: that is live translation, and nobody had to explain it. Ten to twenty seconds, no presenter, no diagram.

[Chameleon](../films/chameleon/README.md) is the example. [Look at it](media/chameleon.jpg) before you go on. [Rooster](../films/rooster/README.md) was made for the same invented product by another agent from the same half page, and nothing in one could stand in the other. Yours is as far from both. The person they were made for called the first cut of each "fire", liked the idea of both, and wanted them "just without the constant motion". Rooster never rested then. [What gave it its rests](../films/rooster/README.md#from-never-to-five-rests).

Take this kind when what the product does is **one verb that a body could do**: say again, split, carry, undo, guard, wait, sort. A product that is a place where people work wants a [screen film](../.agents/skills/make-launch-film/SKILL.md). An act can also be the first ten seconds of one.

`npm run new -- <film> --act --name "Product"` makes the folder. What you decide goes into its `brief.md`.

## 1. The verb, and eight things

Write what the product does as one verb, and [something true that already says it](../.agents/skills/pitch-launch-film/SKILL.md#something-that-was-true-before-the-product). Then write down **eight real things that do this verb to themselves**, where one can see it, from eight corners of life: an animal, food, a tool, a plant, a toy, an instrument, a sport, something in the sea. Cross out the first three. They are everybody's.

Of the rest take the one that

- has a skin worth looking at: scales, wet flesh, fur, bark, feathers, dough, scratched metal,
- does the verb with **its own body**, so that nothing has to be drawn on it,
- has two or three parts that move by themselves: a jaw, an eye, a comb, a tail, a lid. A tree or a rock has none, however good its skin is,
- can do most of the film without help.

Round, smooth and plain is out. So is anything that only stands for the product, like a bridge for "connects".

## 2. Its photograph

One large picture carries the film, so it has to be worth looking at with no words on it. There are two ways to it:

- **Take it:** `npm run photos -- shoot hero "..."` asks an image model on this computer. If you can make pictures yourself, do that.
- **Find it:** `npm run photos -- search`, free photographs. The rooster was found.

Say what one can see. This is the hero of Chameleon, word for word. The dog and the clam that were tried beside it were asked for in the same way:

> Studio photograph, extreme close side profile of a panther chameleon facing right, jaws open and its long thick wet pink tongue shooting out across the whole picture to the right edge, every scale and bead of the green and turquoise skin visible, turret eye. Its head and body enter from the left edge, cut off by it, and fill 85 percent of the height. Background: a perfectly flat, seamless, saturated hot orange studio wall, one single flat colour. One hard studio light from the upper left, a crisp dark shadow on the wall to the lower right. High-end advertising photograph, razor sharp. No text, no branch, no people, nothing else.

**What will close later is photographed open.** Nobody can invent the inside of a mouth. **What will come off is a photograph of its own:** the branch that falls, the leaf, the lid. Ask for it alone, and for the body once more without it. Take three different things before you choose, and open each at full size. If it is dull, change the thing and not the words.

Then everything else with `--like` the hero, so that it is the same animal in the same light. For another state of the same picture, "Edit the reference picture. Keep exactly the same animal, the same pose, the same position and size in the frame, the same outline, the same camera, light and shadow. Change only this: ...". Two such pictures lie exactly on each other, so one can turn into the other scale by scale (`turn` in the engine). `npm run photos -- cut` takes a thing off its ground. Then finish all the states in one go, `npm run photos -- bw hero,hero-blue <film> --keep-colour`: each on its own is cropped to its own edge, and they no longer fit.

## 3. The act, three times

The heart of both films, and most of what makes them clear:

**The same act, in the same place, three times, with one thing changed.** The chameleon says はい, Oui, Sim. The rooster crows in Japanese, French and English. Animal, size and place stay. The ground, the word and the skin change. After the second time the viewer knows the rule, and enjoys the third.

| Share of the film | What happens |
| --- | --- |
| First third | The act, three times. It is under way on frame 0 |
| Middle | The product does it. The frame turns into its real screen, small, with three of them in it. It is drawn whole ([step 4](../.agents/skills/make-launch-film/SKILL.md#4-the-product-as-if-it-had-to-ship)), and the thing is the largest part of it: no empty panel, no empty half of a page. **One control, a hand, and the act goes through the whole screen.** Then the second thing the product does, if there is one |
| Last fifth | The name. The thing says it, carries it, or turns into it |

## 4. Words that live with it

One word at a time, huge, and something happens to it: it is swallowed, called out, pushed up by the comb, wrapped by the tail. One typeface with a face of its own that has every letter you need. `npm run fonts -- outlines <film> "<all of it>"` gives the letters as shapes, and [letters.ts](../src/engine/letters.ts) lets them come out of a mouth (`shout`) or turn into each other (`turned`). The only small words are the ones that say who and where. They stand still.

## 5. What becomes what

Fill in the table in `brief.md`, at least four rows. The frame becomes a tile of the call. The branch becomes the name. The comb becomes the mark on the button. **One edge of this picture is an edge of the next.** It never cuts, fades or wipes. **What opens has everything in it already:** the product's page is never bare and filled afterwards, not for one frame. A change takes 8 to 17 frames.

Then twelve stills: `npm run stills -- <film> <twelve frames> --sheet 3`. The thing fills 60 to 90% of the height in at least eight of them, and the edge of the frame cuts it off. The product is in at least three. Show them before anything moves.

## 6. Alive

[puppet.tsx](../src/engine/puppet.tsx) lays a photograph on a fine mesh and bends it, frame by frame. This is a head that opens its mouth, looks somewhere and breathes:

```tsx
const HERO = 'acme/photos/hero.webp';
const SIZE = [1344, 756] as const;                                    // the photograph, in pixels
const at = {k: 1.5, x: -200, y: -27};                                 // where it stands in the frame, and how large
const bend = bends(
  look(552, 226, 60, 20 * eye, 8 * eye),                              // the eye, 60 pixels wide, goes to the word
  jaw({at: [455, 376], up: -31, low: 15, shut, reach: 390}),          // the corner of the mouth, and its two edges in degrees
  breath(60, 470, 330, 0.03 * Math.sin(f / 7)));                      // the chest
const body = photo(SIZE, bend, at);
const mouth = put(at, bend([628, 392]));                              // so the word starts where the mouth is now

<Pictures names={[HERO]}>
  <Puppets layers={[{mesh: moved(body, 52, 128), tex: HERO, flat: rgb('#A83A00')}, {mesh: body, tex: HERO}]} />
</Pictures>
```

`npm run photos -- look <photo>` shows it with a grid, to read the places off. The first layer is its shadow: the same mesh, moved the way the light falls, in a darker tone of the ground.

- **It moves as it does in life, and only that far.** A bend is for a part that stays joined to the rest. Drag it further, or sway the whole picture, and the skin smears into stripes. Learn how it moves: a rooster gathers itself, throws its head up, holds the cry while the comb trembles with it, and lets go. A chameleon's eye arrives before its head does.
- **Every part has a clock of its own.** Eye, jaw, throat, skin, word and ground never start on one frame. The eye goes first.
- **Cause before effect.** The tongue touches the word, then the word bends, then it is gone.
- **Burst, then rest.** The act is fast, 8 to 17 frames with a long tail. Then nothing new comes for half a second or more, and the thing only breathes, looks or blinks, so that somebody can read the word and enjoy the picture. Two to four rests in ten seconds.
- The thing stays where it is. The camera does not move. Nothing bounces, shakes or slides up into place.
- Fast stretches lie in [`Shutter`](../src/engine/Shutter.tsx).

## 7. Tear it down twice

`npm run motion -- <film> --changes` lays out every frame of every change. Find the weakest two seconds and put them beside the strongest two. Build the weak ones again, from the picture up. Then once more. [What to look for, and how to write it down](../.agents/skills/make-launch-film/SKILL.md#8-three-rounds), is the same for every film, and so are its music and [what always holds](../.agents/skills/make-launch-film/SKILL.md#always).

Then ask somebody who has not read the brief what the product does. If the answer is about the animal, the middle is too weak.

`npm run bar -- <film>` holds it to what Chameleon does: it moves from the first frame, at least a third of the picture moves at once, the ground changes with the thing, and there is no cut. It also rests, twice or more in ten seconds. Chameleon has 17 for movement and rests four times, and the least that passes is 10.
