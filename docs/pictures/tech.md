# Tech: a film that looks like the product was built by people who know what they are doing

> For [films made of pictures](README.md). A film about a product follows [make-launch-film](../../.agents/skills/make-launch-film/SKILL.md), which asks for calm words and rests, and wins where the two disagree.

`**Look:** tech` in `brief.md` chooses it. A new film starts from [kinetic](kinetic.md). Take this look instead when the best thing you have is the real screen, and the owner wants to see it: an interface
people already know. It [moves like Press](plates.md#move-it-like-press) too.

We measured twelve launches of this kind. In the middle one, strong colour fills **3%** of the picture. Bright grounds are the quickest way to make a serious product look
like a snack. Everything else in [the level](level.md) still holds: moving on frame 1, clear by second 2, something new every second, no bare cuts.

## What it is made of

1. **A ground that is a place.** Black, or a clean near-white. Black is `#000000`: a grey that is nearly black looks like a mistake beside it. What makes it a place is what stands in it and the light on that
   ([`Night`](../../src/engine/tech.tsx)), never beams, a haze or a glow behind everything. Two or three grounds in a film: dark, light, and one shock of the signal colour, once.
2. **One signal colour, and it means something.** Found, failing, live, yours. It is on screen when that is true and gone when it is not. Under a tenth of any one picture, until the one
   moment it takes all of it. (The [limit](level.md#in-numbers) for the whole film also counts the colour in your screens and photographs.) Choose it from the brand. Purple into blue is nobody's.
3. **The real screen, filmed like an object.** So close that letters are as tall as a hand, at an angle, sharp where something happens and falling into the dark at the edges
   ([`Filmed`](../../src/engine/tech.tsx)). The frame holds, and the thing in it acts: a control is dragged, a line is written, a part comes loose and becomes the next picture. One action at a time. Never the whole window, flat, in the middle.
4. **Real objects on black.** A wafer, a lens, a connector, a cooling fan, a satellite dish: macro photographs with one hard light. Ask for the thing: "silicon wafer macro", "fiber optic
   cable dark", "server rack blue light". They are the texture this look is otherwise short of. When the product has no object at all, make [its control many](kinetic.md#one-thing-made-many).
5. **Small, exact type.** One neutral sans or one mono with a character of its own ([the skill](../../.agents/skills/set-film-type/SKILL.md)), two sizes, medium weight, set on a grid you can feel. The big moment is one
   line across the whole frame. A phone still has to read it: [the smallest sizes](../craft-motion.md#type).
6. **One small part that everything is made of,** drawn flat and never [a texture](level.md#art-or-flat-never-a-texture). Lamps, pixels, a line, a grid of cells. Words, pictures and numbers all turn into each other through it, and that is the film's rule
   ([chains](chains.md)).

## Parts

In `src/engine/tech.tsx`. None has a colour, and none is a look by itself.

| Part | What it does |
| --- | --- |
| `<Night light={[x, y]}>` | Black, with a little light on one side for something to stand in |
| `<Filmed size={[w, h]} shot={{x, y, zoom, tilt, turn, roll}}>` | Your interface, [rebuilt as a component](../ui.md), filmed close. Feed `shot` from `track` or `keyed`, with the camera at rest while somebody reads |
| `<Lamps from={[...]} to={[...]} front={sweep(f, 30, 14)}>` | A screen of lamps that shows words or photographs, and turns one into the other lamp by lamp. `spread` starts the change at a point: the click, the alarm |
| `<Cells text="03:12:07">` | What a machine says: each letter has a cell and turns up in it |
| `plot(values, box, p)` | A measurement being drawn in one ink. It gives you the last point: hang the light, the label or the next shot on it |

```tsx
// the alarm: the photograph of the rack becomes the word, from the lamp that failed
<Night light={[0.3 + 0.1 * Math.sin(f / 40), 0.15]}>
  <Lamps f={f} from={[{photo: 'acme/photos/rack.jpg'}]} to={[{text: 'down', font: SAY, size: 620}]} front={spread(f, E.fail, [1310, 420])} hot={C.signal} />
</Night>
```

A camera over the product is a rare accent, once in a film. When you use it, it lands where the words are:

```tsx
const [x, y, zoom, tilt, turn, roll] = track(f, [[0, 300, 200, 5, 38, -14, 8], [22, 980, 420, 2.6, 18, -6, 2], [60, 1010, 430, 2.6, 16, -5, 2]]);
<Shutter when={[[0, 22]]}><Filmed size={[1920, 1200]} shot={{x, y, zoom, tilt, turn, roll}}><Incident f={f} /></Filmed></Shutter>
```

## Moves that belong here

- **From one pixel to the whole.** Begin inside one lit pixel, one letter, one light on a rack, and snap back until it is part of something.
- **The line that was the alarm becomes something calm:** a horizon, a rule under the name, the edge of a door.
- **A state changes and everything answers.** One word goes from failing to fixed, and the change runs out from it across the frame.
- **Fast, then dead still for a beat, in the dark,** with one cursor alive. Silence is louder here than in a colourful film.
- **The shock.** Eight seconds of near-black, then the frame is the signal colour, for one word.

## What gives it away as a template

A globe of dots. Particles in space. Neon on a grid floor. Purple gradients. A glowing orb. Glass cards floating. Lines joining dots on a map. Green rain of letters. A brain. Three screens in a row at an
angle. Made-up code scrolling by. A wall of numbers counting up. Corner brackets, slashes and serial numbers round a picture. If the frame would suit any other AI company, it is not finished.

Code stays off screen unless the people watching write it (`**Code on screen:**` in `brief.md`), and then it is one real line, large.

The numbers `npm run bar` holds a tech film to are in [the level](level.md#in-numbers), beside those of the colour look.
