# Picture: the Remotion edit

Remotion is the backbone. Every shot is a React component on a fixed beat grid. Photographs, recordings of the product and the mix
are assets that the shots read, and so are Blender sequences when the owner asked for 3D. Anything still missing draws a labelled stand-in, so the film always renders.

## What you need before starting

- An approved `brief.md` and a `timing.ts` with no timing problems (`01-intake.md`).
- `npm run new -- <id>` has made `films/<id>/` from the starter film.
- The fonts in `fonts.json` (skill [set-film-type](../.agents/skills/set-film-type/SKILL.md)), and the brand colours as hex.

## The files

`src/engine/` is shared by every film. Do not edit it for one film's look: a film's own device is a file in that film's folder, and most good films have one.

| File | What it gives you |
| --- | --- |
| `grid.ts` | `makeGrid(bpm, bars)`, `at(bar, beats)`, `timingProblems`, `filmEvents` |
| `motion.ts` | `ease`, `ramp`, `keyed` (a camera from rest to rest), springs `sp` `snap` `settle` `pop`, `knock`, `press`, `rand`, `grid(f)` |
| `assets.tsx` | `assets(film)` gives `Shot3D`, `side`, `photo`, `Photo`, `Mix`; also `Missing`, `RateContext` |
| `type.tsx` | How words arrive, from the studied films: `Line` (cut, rise, blur, mask), `Beat`, `Edit`, `Typed` with `keystrokes`, `Decode`, `arrival`; and the joins `zoomOut`/`zoomIn`, `landIn`, `whipOut`/`whipIn`, `flashed`. See [craft-motion.md](craft-motion.md#type-moves-in-the-engine) |
| `fonts.ts` | `filmFonts`: loads the film's own font files and knows each one's weights and baseline |
| `fontGate.ts`, `measure.ts` | `useWidths`: text measuring that waits for every font |
| `Cuts.tsx` | The edit: each shot of `timing.ts` as a `<Sequence>`, joined to the one before by its `join` (zoom, pull, whip, carry, seam, bands, front or pixels; see craft-edit.md) |
| `Handoff.tsx` | The four joins that take the old picture apart over the new one |
| `stretch.ts`, `shapes.ts`, `Reveal.tsx`, `Shutter.tsx` | Moves with no look of their own: letters that take any width, things that push each other, one outline becoming another, moving fronts, live miniatures, motion blur. [Parts](parts.md) shows each one |
| `Ink.tsx` | `Ink`: a value that turns into the next out of its own ink (a time, a price, a name in another language). Real text at rest |

`films/<id>/` is yours: `timing.ts` (frame numbers), `product.tsx` (colours, fonts, words, the control, the things, the mark),
`Film.tsx` (maps shot ids to components), `index.ts` (registers the film), `shots/` for places the [acts](parts.md#acts) do not cover, `ui/` (product UI and
the stills Blender prints on paper). `src/Root.tsx` finds every `films/*/index.ts` by itself and makes the
compositions `<id>` (30 fps) and `<id>-60` (60 fps), plus one still per entry in `stills`.

Every command runs `scan` first. It reads `public/<id>/` and writes `src/engine/assets.generated.json`:

- `3d/<shot>/0001.jpg` (or `.webp` with transparency) and `3d/<shot>.json` side files.
- `photos/*.jpg|png|webp`.
- `audio/mix.wav` (or `.flac`, `.m4a`).
- `textures/` is for Blender, and the scan ignores it.

## Steps

1. **Fill product.tsx.** Colours, fonts, words, and every line marked PLACEHOLDER. (The two example films are older and keep colours and fonts in `theme.ts`.) The fonts are files in `public/<id>/fonts`,
   put there by `npm run fonts -- use`; each has its name in `fonts.json`:

   ```ts
   const F = filmFonts('hourfold', fonts); // F.voice, F.worker, F.detail, and any name of your own
   export const {Shot3D, side, photo, Photo, Mix} = assets('hourfold');
   ```

2. **Change `Film.tsx`.** It comes with the acts in an order; keep the ones this idea needs. A `Record<ShotId, React.FC>` of components, rendered by `<Cuts timing={TIMING} shots={shots}
   />`. A shot with no component yet shows its id, so the film plays end to end on day one.
3. **Build one component per shot.** Each reads `useCurrentFrame()` counted from the shot's own start, and takes its
   key frames from `timing.ts`, never from numbers typed into the component. Hourfold's `Clocks` does
   `const E = T.clocks.events;` and animates from `E.line`, `E.shift`, `E.move`. The sound tools read the same numbers,
   so picture and sound cannot drift apart.
4. **Look at every shot as you go:** `npm run stills -- <id> title:6,15,24 --sheet 3` renders those shot-relative frames
   and a contact sheet to `out/<id>/stills/`. At 120 BPM `every:15` gives one frame a beat; at 100 BPM it is `every:18`. `npm run studio` plays it live.

## The grid is law

- Every shot starts and ends on a beat. `timing.ts` enforces it.
- Name every frame that gets a sound, in `events`. Hourfold's window tries an hour on each frame of
  `hop: [45, 60, 75, 90]`, so each step gets its own cue.
- Stepped motion (a typed letter, a flap, a 12 fps mascot pose) reads `grid(f)`. Smooth motion (springs, eases, camera)
  reads raw `f`. In the 60 fps composition `f` is fractional, so smooth motion gets its extra frames and stepped motion
  lands on the same frames as at 30 fps.
- Springs (damping, stiffness, mass): `sp` 14/170/0.7, `snap` 12/260/0.6, `settle` 26/140/0.9, `pop` 13/320/0.55. Eases:
  `out` (0.16, 1, 0.3, 1), `inOut` (0.65, 0, 0.35, 1), `snap` (0.2, 0.9, 0.1, 1). Use these before inventing more.
- Use `rand(seed)`, never `Math.random()`, so every render matches.

## Moves that worked

[Parts](parts.md) first. These are smaller, and came from the first film's references.

- **Type cards.** Words arrive on the beat where the finished line will stand: cut in, or risen a fraction of their
  height out of nothing. They never fall into place. A signal-colour rail may draw under the key word.
- **A mark built from parts,** then the name rising letter by letter, with a stagger of about 1.3 frames.
- **Oversized cursor.** 2.5 to 3 times normal size, a press scale on click.
- **Camera push into typed text,** 1.3 to 1.6 times. It goes there and lands, and the caret types inside the frame: a camera
  that drifts along with it is a slow creep ([lessons](lessons.md#picture)).
- **Popover.** Scale 94% to 100% with `pop`.
- **Punch-in** from a 3D object to the flat UI, about 230%.
- **Match cuts on a centre-locked subject,** 6 frames each, for a material run.
- **A front instead of a wipe:** `Reveal`, with its slope taken from something in the picture, from a different side each time.

## Type that reads on a phone

- The smallest sizes are in [Type](craft-motion.md#type): main lines 8% of the frame height, quiet lines 4.5%, measured on a capital.
- Keep the signal colour for marks: rails, squares, an eye, the primary button. Never for text on a pale ground.
- Obey the brand's corner radii. Never pills unless the brand uses them.
- **Measure text only through `useWidths`.** A browser adds a face only after it loads. Measuring
  before that cost the first film a second 4K master ([lessons](lessons.md#picture)).
- **Moving text.** A browser draws level text on whole pixels, so a line that is scaled or slid slowly trembles by a pixel.
  `Line`, `Beat` and `Unit` already prevent it. Text a shot draws itself needs `transform: STEADY` from `type.tsx`.

## The product, for real

- If UI code exists, import the real component with its CSS into `films/<id>/ui/` and feed it invented data. Its fonts
  and spacing make it read as real.
- If it does not, design the key screens as components first and get them signed off.
- Strip the chrome: show the UI alone on a ground, scaled up.
- Invented names and domains only. A real domain and a false number ("41 sources" where the facts file said 6) both
  reached the first film's picture. Check every number on screen against `brief.md`.
- For a 3D phone, card or sheet of paper, declare the UI as a `stills` entry in `index.ts` and run
  `npm run textures -- <id>`. It writes `public/<id>/textures/<name>.png`, which Blender reads. A still's size is the
  texture's size, so declare it large enough for 4K or the texture goes soft in the master.
- Real brand logos only when the owner asks. Credit them.

## Blender shots and photos inside a shot

```tsx
<Shot3D name="stack" i={Math.min(f, LAST)} />      // a labelled stand-in until public/<id>/3d/stack exists
<Photo name="desk" w={W} h={H} fx={0.5} fy={0.3} />
```

- `Shot3D` clamps past the last image, so a still shot can be held. In the 60 fps film it plays the `-4k60` render,
  two images per film frame, once that render is complete.
- Transparent sequences sit on a ground Remotion paints, so the brand colour stays exact.
- Overlays pinned to 3D read the side file with `side<T>(name)`: per-frame pixel positions that the Blender script
  wrote. Never guess a position.

## Renders

```bash
npm run demo -- <id> --from title --to field  # 720p30 with sound, fast, for a look
npm run render -- <id>                        # 1080p30, out/<id>/<id>-1080p.mp4
```

For one change by hand, `npx remotion render src/index.ts <id> out/clip.mp4 --frames=600-680
--scale=0.6666666666666666`. Write the scale as a full fraction: 0.6667 gives a height of 720.036 and fails.

## Gate

The film renders at 1080p30 end to end, placeholders allowed. `npm run check` reports no timing or missing-component
errors. You pulled a frame at every cut and every half second (`npm run stills -- <id> every:15 --sheet 8`) and looked
at each.

**Stills are not the film.** Each still starts the page fresh, so a fault that builds up while a film plays (a line laid out
with the last line's widths, for one) never shows in them. Before you call a film done, look at the rendered `demo.mp4`
itself: `npm run inspect -- board`, a `zoom` at every join, and at the end `npm run frames -- <id>`.
