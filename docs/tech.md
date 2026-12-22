# Tech: a film that looks like the product was built by people who know what they are doing

For developer tools, AI, infrastructure, apps for work and hardware. `**Look:** tech` in `brief.md` chooses it, and it is what `npm run new` starts with. The other look is
`colour`: many strong grounds, for things people eat, wear, play or give. Choose from the product and its viewers, never from habit.

We measured twelve launches of this kind. In the middle one, strong colour fills **3%** of the picture. Bright grounds are the quickest way to make a serious product look
like a snack. Everything else in [the level](level.md) still holds: moving on frame 1, clear by second 2, something new every second, no bare cuts.

## What it is made of

1. **A ground that is a place.** Near-black with a little light falling on it from one side ([`Night`](../src/engine/tech.tsx)), or a clean near-white. Pure `#000` is a hole, and a glow
   behind everything is a template. Two or three grounds in a film: dark, light, and one shock of the signal colour, once.
2. **One signal colour, and it means something.** Found, failing, live, yours. It is on screen when that is true and gone when it is not. Under a tenth of the picture until the one
   moment it takes all of it. Choose it from the brand. Purple into blue is nobody's.
3. **The real screen, filmed like an object.** So close that letters are as tall as a hand, at an angle, sharp where something happens and falling into the dark at the edges
   ([`Filmed`](../src/engine/tech.tsx)). The camera flies from one real thing on it to the next and lands. One action at a time. Never the whole window, flat, in the middle.
4. **Real objects on black.** A wafer, a lens, a connector, a cooling fan, a satellite dish: macro photographs with one hard light. Ask for the thing: "silicon wafer macro", "fiber optic
   cable dark", "server rack blue light". They are the texture this look is otherwise short of.
5. **Small, exact type.** One neutral sans or one mono with a character of its own ([the skill](../.agents/skills/set-film-type/SKILL.md)), two sizes, medium weight, set on a grid you can feel. The big moment is one
   line across the whole frame. A phone still has to read it: 5% of the height or more for anything that matters.
6. **One material that everything is made of.** Lamps, pixels, a line, a grid of cells. Words, pictures and numbers all turn into each other through it, and that is the film's rule
   ([chains](chains.md)).

## Parts

In `src/engine/tech.tsx`. None has a colour, and none is a look by itself.

| Part | What it does |
| --- | --- |
| `<Night light={[x, y]}>` | The dark that is a place. Move the light slowly behind something fast, and the room is alive |
| `<Filmed size={[w, h]} shot={{x, y, zoom, tilt, turn, roll}}>` | Your interface as a component or a capture, filmed close. Feed `shot` from `track` or `keyed`, with the camera at rest while somebody reads |
| `<Lamps from={[...]} to={[...]} front={sweep(f, 30, 14)}>` | A screen of lamps that shows words or photographs, and turns one into the other lamp by lamp. `spread` starts the change at a point: the click, the alarm |
| `<Cells text="03:12:07">` | What a machine says: each letter has a cell and turns up in it |
| `plot(values, box, p)` | A measurement being drawn in one ink. It gives you the last point: hang the light, the label or the next shot on it |

```tsx
// the alarm: the photograph of the rack becomes the word, from the lamp that failed
<Night light={[0.3 + 0.1 * Math.sin(f / 40), 0.15]}>
  <Lamps f={f} from={[{photo: 'acme/photos/rack.jpg'}]} to={[{text: 'down', font: SAY, size: 620}]} front={spread(f, E.fail, [1310, 420])} hot={C.signal} />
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
- **The shock.** Eight seconds of near-black, then the frame is the signal colour, for one word.

## What gives it away as a template

A globe of dots. Particles in space. Neon on a grid floor. Purple gradients. A glowing orb. Glass cards floating. Lines joining dots on a map. Green rain of letters. A brain. Three screens in a row at an
angle. Made-up code scrolling by. A wall of numbers counting up. If the frame would suit any other AI company, it is not finished.

Code stays off screen unless the people watching write it (`**Code on screen:**` in `brief.md`), and then it is one real line, large.

## Numbers

`npm run bar -- <film>` holds a tech film to these instead of the colourful ones.

| | A tech film | The twelve we measured, middle one |
| --- | --- | --- |
| Movement in the first 1.5 s | 8 or more | 2.1 |
| Movement, whole film | 8 or more | 8.7 |
| Longest wait for something new | 4 s or less | 7 s |
| Time standing still | 5% or less | 13% |
| Changes of ground in 30 s | 2 or more | 2.3 |
| Strong colour | 25% or less | 3% |
| Dark to light over the film | 0.25 or more | 0.52 |

They are quicker than most of the films we measured, on purpose.
