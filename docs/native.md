# Native: nothing is pasted on

The films in this kit that were turned down all had the same fault, whatever they were about: **things that did not belong to the picture they were in.** A word laid over a photograph. A white window stuck to an old machine. A mascot cut out and put on
top. One orange filter on everything, to hide that none of it matched. This page is the rule against that. It holds for every look and every [direction](directions.md).

**The test for any thing in the frame:** move the camera. Does it move with the place? Turn the light down. Does it get darker? Take away what it stands on. Does it fall? If not, it is on top of the film and not in it.

## Words

- **Every word stands on, in or behind something in the shot:** the horizon, the edge of a table, a row of the product, the rim of a moon, the side of a building.
- **It shares the shot.** The same camera, the same perspective, the same light and grain, the same blur when the camera moves. In code: the words are inside the world that the camera moves, and inside its shutter, never on a layer above it.
- **It comes from there too.** It rises out of the edge it stands on, is uncovered by the thing that passes, lights up as the lamp does. It does not fade in over the picture.
- **Beside the thing, not over the middle:** [where words sit](balance.md).
- **Small.** 50 to 90 px at 1080 lines for most of what is said. A word that belongs is read at that size, and it leaves the picture whole. Large letters are an [event](../.agents/skills/set-film-type/SKILL.md#size). A word that is made of the ground itself, combed, cut or grown, needs about 200 px before its strokes hold enough marks to be read: that is one short word, once or twice in a film.
- **A normal face at a medium weight,** unless the brand has its own: [the skill](../.agents/skills/set-film-type/SKILL.md).

`<Planted>` in `src/engine/Planted.tsx` stands a line on an edge, word by word, on the frames of the voice.

## The product's screen

The screen is the hardest thing to make belong, and the first thing people see is wrong.

- **Never stick a screen on footage.** Not on a found television, not on a photographed laptop, not floating in front of a landscape. The angle, the light and the grain never match, and everybody sees it. *One exception:* a flat wall, window or page in a still photograph, with its corners measured, that turns to face us and **becomes** the screen ([in place](tastes/in-place.md)).
- **Build it from what is already there.** The line that was the horizon becomes the line between two rows. The moon becomes the dot of the first item. The words that stood in the landscape are the headline when the camera arrives. Then nothing has to be put on.
- **Or go into it.** The camera falls into the thing and the screen is the new place, filling the frame, with its own ground.
- **Let it give way.** What it says is fixed, what it is made of is the film's: [the parts, laid out again](software.md#the-screen-gives-way-to-the-film) in the material and the light of the place.
- **Design it as if it ships tomorrow.** Real content, the brand's own spacing and letters, one clear thing to look at, nothing grey standing in. In a dark film it is the dark version of the product, even if you have to design that one. A plain card with a title and three
  lines is the default of every template: if you would not put it in the product, do not put it in the film.
- **The other app too.** Where the product's work ends up (the chat it is pasted into, the inbox it lands in) belongs to the same place: the film's ground and material, framed close on the one spot that changes, two seconds or so. A whole flat app filling the frame there is the
  moment a good film goes plain.
- **Few parts, each alive:** something is read, chosen, changed or closed while we look.

## The mark, the mascot, the character

- **Use the brand's own, whole, as they made it.** Take the live version from the brand kit when there is one: the moving one, not a picture of it. Never a crop, a silhouette or your own drawing of it.
- **It stands in the place.** Its feet are on the ground, it is lit from the side the light comes from, it has the grain of the picture, it casts what it should, and the ground answers when it lands.
- **It has weight and wants something.** It looks at a thing before it goes there. It does only what its own version can do: one that has no wings hops in an arc. Never add a part, mirror it or squash it to turn it round.
- A cut-out with a clean edge over a photograph is a sticker. If you cannot make it belong, build the place in the material the character is made of.

## Colour

- **No filter over everything.** Not a duotone, not a tint, not one gradient map that turns every source into the same two inks. It hides the pictures and looks like a preset.
- **Clean colours that differ.** Each source keeps its own colour, cleaned: a true black, a true white, the cast taken out, one hue allowed to be strong. Then the family comes from what you **chose**, from one light and one brightness, and not from paint on top.
- One treatment on one thing is a move (the half of the picture that the machine is reading). On everything it is wallpaper.

## One place

- **By default a film is one continuous place with one camera.** Things are in it from the start and we get to them. Picture and sound run over every boundary: something is already moving when a section begins and still moving when it ends.
- **No jumps.** `npm run smooth` lists them, and [every frame](08-review-loop.md#every-single-frame) shows the ones it misses. Quick cuts belong to [a run](collage.md#the-run), only when the person asked for that kind of film, once, with something carried in and something carried out.
- **The sound does not stop and start** at a boundary either. A tail rings over, a note is held, the voice ends its sentence in the next place.

`src/engine/place.ts` is the camera for it: `glide` passes along a line of things and never turns back, `visits` lands at views, `worldAt` moves the whole world.

```tsx
const World = () => {
  const f = useCurrentFrame();
  const c = visits(f, WIDE, [[FIND.from, FIND.from + 34, ROW], [END.from, END.from + 40, NAME]]);
  return (
    <div style={{position: 'absolute', transformOrigin: '0 0', transform: worldAt(c)}}>
      <Horizon /><Planted f={f} text="While you slept." style={say(64)} x={200} y={0} at={SAID.slept} />
    </div>
  );
};
<Shutter when={[[FIND.from, FIND.from + 34], [END.from, END.from + 40]]}><World /></Shutter>
```

## Footage

- **Cut the thing out of its film** when it can be: the moon, the hand, the eye. Then it stands in your place and not in a rectangle.
- **Hide its edge** when it cannot: it fades into a ground of its own colour, or a thing in your place is its frame.
- **One picture for every frame, and no cut inside.** `<Clip>` plays it that way, there and back when it is short ([how to get one](assets.md#footage)).
- **Clean it alone.** Every clip gets its own black, white and colour before it meets the others.
