# Tech: a film that looks like the product was built by people who know what they are doing

For developer tools, AI, infrastructure, apps for work and hardware. `**Look:** tech` in `brief.md` chooses it, and it is what `npm run new` starts with. The other looks are
[collage](collage.md), dark and strange and made of pictures, and `colour`: many strong grounds, for things people eat, wear, play or give. Choose from the product and its viewers, never from habit.

We measured twelve launches of this kind. In the middle one, strong colour fills **3%** of the picture. Bright grounds are the quickest way to make a serious product look
like a snack. How data acts and how a flat frame gets depth: [software in motion](software.md). Everything else in [the level](level.md) still holds: moving on frame 1, clear by second 2, no bare cuts. This page is a place to start, never a
house style: your [product](brand.md) decides the ground, the light and the shape.

## What it is made of

1. **A ground that is a place, and has a job.** Near-black or a clean near-white, and something in it that belongs to the product: a value it shows, the marks of its own material, what was done a moment ago.
   Light needs a cause you can point at (a screen, a lamp, a button that was pressed). [`Night`](../src/engine/tech.tsx) with nothing in it is a start and not a ground: light falling on black for atmosphere is what
   every other film has. Pure `#000` is a hole, and a glow behind everything is a template. Two or three grounds in a film.
2. **One signal colour, and it means something.** Found, failing, live, yours. It is on screen when that is true and gone when it is not. Under a tenth of any one picture. (The [limit](level.md#in-numbers) for the whole film also counts the colour in your screens.) Choose it from the brand. Purple into blue is nobody's.
3. **The real screen, filmed like an object.** So close that letters are as tall as a hand, at an angle while it arrives and square when it has to be read, sharp where something happens and falling into the dark at the edges
   ([`Filmed`](../src/engine/tech.tsx)). The camera flies from one real thing on it to the next and lands. One action at a time. Never the whole window, flat, in the middle with a margin. Build it with [the parts](app.md), as full as it really is.
   **No screen to show? Do not invent apps.** Made-up windows are white boxes with words in them. (One exception: a product that works on somebody's app needs an app to work on. Draw one, whole enough to use, and keep to it.) Show what the product acts on, or the person's thing that changes: the message, the waveform, the row, the number.
4. **One real part, very large.** Dark and quiet is not empty. The control from the [brand kit](brand.md), a key, a field, a switch, fills most of the frame and does its work there. A tech film made of
   discs, bars and cards is a diagram, and one with an invented creature in it is a cartoon.
5. **One gesture that is the product.** What does it do to a thing: sort it, catch it, split it, wake it, undo it? Draw that as a move, once, large, and let it come back in every place. It is
   worth more than any picture of an office or a server room. [What can act](parts.md#what-can-act) has the cast.
6. **Exact type, not thick type.** One neutral sans or one mono with a character of its own ([the skill](../.agents/skills/set-film-type/SKILL.md)), set on a grid you can feel. Use its
   [whole range, with a meaning for each step](../.agents/skills/set-film-type/SKILL.md#range): most of it small and medium, and once or twice one word at three times that size, when it does something. What a machine wrote is in a mono. A phone still has to read it: [the smallest sizes](craft-motion.md#type).
7. **One material that everything is made of,** in the hand of the kit: grains, engraved lines, lamps seen close, pixels. Words, pictures and numbers all turn into each other through it, and that is the film's rule
   ([chains](chains.md)).

## Parts

In `src/engine/tech.tsx`. None has a colour, and none is a look by itself.

| Part | What it does |
| --- | --- |
| `<Night light={[x, y]}>` | The dark that is a place. Move the light slowly behind something fast, and the room is alive |
| `<Filmed size={[w, h]} shot={{x, y, zoom, tilt, turn, roll}}>` | Your interface as a component or a capture, filmed close. Feed `shot` from `track` or `keyed`, with the camera at rest while somebody reads |
| `<Lamps from={[...]} to={[...]} front={sweep(f, 30, 14)}>` | A screen of lamps that shows words, shapes or a picture, and turns one into the other lamp by lamp. `spread` starts the change at a point: the click, the alarm |
| `<Cells text="03:12:07">` | What a machine says: each letter has a cell and turns up in it |
| `plot(values, box, p)` | A measurement being drawn in one ink. It gives you the last point: hang the light, the label or the next shot on it |

```tsx
// the alarm: the word goes over, lamp by lamp, from the one that failed
<Night light={[0.3 + 0.1 * Math.sin(f / 40), 0.15]}>
  <Lamps f={f} from={[{text: 'up', font: SAY, size: 620}]} to={[{text: 'down', font: SAY, size: 620}]} front={spread(f, E.fail, [1310, 420])} hot={C.signal} />
</Night>
```

A camera over the product, that lands where the words are:

```tsx
const [x, y, zoom, tilt, turn, roll] = track(f, [[0, 300, 200, 5, 38, -14, 8], [22, 980, 420, 2.6, 18, -6, 2], [60, 1010, 430, 2.6, 16, -5, 2]]);
<Shutter when={[[0, 22]]}><Filmed size={[1920, 1200]} shot={{x, y, zoom, tilt, turn, roll}}><Incident f={f} /></Filmed></Shutter>
```

## Moves that belong here

- **From one pixel to the whole.** Begin inside one lit pixel, one letter, one light on a rack, and snap back until it is part of something.
- **The line that was the alarm becomes something calm:** a horizon, a rule under the name, the edge of a door.
- **A state changes and everything answers.** One word goes from failing to fixed, and the change runs out from it across the frame.
- **Fast, then dead still for a beat, in the dark,** with one cursor alive. Silence is louder here than in a colourful film.

## What gives it away as a template

A globe of dots. Particles in space. Neon on a grid floor. Purple gradients. A glowing orb. Glass cards floating. Lines joining dots on a map. Green rain of letters. A brain. Three screens in a row at an
angle. Made-up code scrolling by. A wall of numbers counting up. If the frame would suit any other AI company, it is not finished.

Code stays off screen unless the people watching write it (`**Code on screen:**` in `brief.md`), and then it is one real line, large.

The numbers `npm run bar` holds a tech film to are in [the level](level.md#in-numbers), beside those of the colour look.
