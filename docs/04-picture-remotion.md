# Picture: the Remotion edit

Remotion is the backbone. Every shot is a React component on a fixed beat grid. Blender sequences, photos and the mix
are assets that the shots read. Anything still missing draws a labelled stand-in, so the film always renders.

## What you need before starting

- An approved `treatment.md` and a `timing.ts` with no timing problems (`03-treatment.md`).
- `npm run new -- <id>` has made `films/<id>/` from the starter film.
- The fonts the treatment names, and the brand colours as hex.

## The files

`src/engine/` is shared by every film. Do not edit it for one film's look.

| File | What it gives you |
| --- | --- |
| `grid.ts` | `makeGrid(bpm, bars)`, `at(bar, beats)`, `timingProblems`, `filmEvents` |
| `motion.ts` | `ease`, `ramp`, springs `sp` `snap` `settle` `pop`, `knock`, `press`, `rand`, `grid(f)` |
| `assets.tsx` | `assets(film)` gives `Shot3D`, `side`, `photo`, `Photo`, `Mix`; also `Missing`, `RateContext` |
| `type.tsx` | How words arrive, from the studied films: `Line` (cut, rise, blur, mask), `Beat`, `Edit`, `Typed` with `keystrokes`, `Decode`, `arrival`; and the joins `zoomOut`/`zoomIn`, `landIn`, `whipOut`/`whipIn`, `flashed`. See [craft-motion.md](craft-motion.md#type-moves-in-the-engine) |
| `fontGate.ts`, `measure.ts` | `registerFontLoad` and `useWidths`: text measuring that waits for every font |
| `Cuts.tsx` | The edit: each shot of `timing.ts` as a `<Sequence>`, joined to the one before by its `join` (zoom, pull, whip or carry; see craft-edit.md) |
| `Grain.tsx`, `Paint.tsx`, `Fog.tsx`, `contours.ts` | Optional building blocks |

`films/<id>/` is yours: `timing.ts` (frame numbers), `theme.ts` (colours, fonts, size), `kit.tsx` (helpers shared by
your shots), `Film.tsx` (maps shot ids to components), `index.ts` (registers the film), `shots/`, `ui/` (product UI and
the stills Blender prints on paper). `src/Root.tsx` finds every `films/*/index.ts` by itself and makes the
compositions `<id>` (30 fps) and `<id>-60` (60 fps), plus one still per entry in `stills`.

Every command runs `scan` first. It reads `public/<id>/` and writes `src/engine/assets.generated.json`:

- `3d/<shot>/0001.jpg` (or `.webp` with transparency) and `3d/<shot>.json` side files.
- `photos/*.jpg|png|webp`.
- `audio/mix.wav` (or `.flac`, `.m4a`).
- `textures/` is for Blender, and the scan ignores it.

## Steps

1. **Write theme.ts.** Colours, fonts, `W` and `H`. Load each font through `@remotion/google-fonts` and register it, as
   Cairn does:

   ```ts
   [familjen, inter, mono, serif].forEach((f) => registerFontLoad(f.waitUntilDone()));
   export const {Shot3D, side, photo, Photo, Mix} = assets('cairn');
   ```

2. **Fill `Film.tsx`.** A `Record<ShotId, React.FC>` of components, rendered by `<Cuts timing={TIMING} shots={shots}
   />`. A shot with no component yet shows its id, so the film plays end to end on day one.
3. **Build one component per shot.** Each reads `useCurrentFrame()` counted from the shot's own start, and takes its
   key frames from `timing.ts`, never from numbers typed into the component. Cairn's stack shot does
   `const E = T.stack.events;` and animates from `E.word`, `E.glide`, `E.line`. The sound tools read the same numbers,
   so picture and sound cannot drift apart.
4. **Look at every shot as you go:** `npm run stills -- <id> ask:8,20,108 --sheet 3` renders those shot-relative frames
   and a contact sheet to `out/<id>/stills/`. `every:18` gives one frame a beat. `npm run studio` plays it live.

## The grid is law

- Every shot starts and ends on a beat. `timing.ts` enforces it.
- Name every frame that gets a sound, in `events`. Cairn types its question one frame per character from a `KEYS`
  array, so each key gets its own cue.
- Stepped motion (a typed letter, a flap, a 12 fps mascot pose) reads `grid(f)`. Smooth motion (springs, eases, camera)
  reads raw `f`. In the 60 fps composition `f` is fractional, so smooth motion gets its extra frames and stepped motion
  lands on the same frames as at 30 fps.
- Springs (damping, stiffness, mass): `sp` 14/170/0.7, `snap` 12/260/0.6, `settle` 26/140/0.9, `pop` 13/320/0.55. Eases:
  `out` (0.16, 1, 0.3, 1), `inOut` (0.65, 0, 0.35, 1), `snap` (0.2, 0.9, 0.1, 1). Use these before inventing more.
- Use `rand(seed)`, never `Math.random()`, so every render matches.

## Moves that worked

These came from the first film's references. Your vocabulary decides which you use, and each must trace to yours.

- **Type cards.** Words arrive on the beat where the finished line will stand: cut in, or risen a fraction of their
  height out of nothing. They never fall into place. A signal-colour rail may draw under the key word.
- **Full-bleed flash.** 0.6 s (one beat at 100 BPM) of a macro 3D shot with a focus rack, straight cut in and out.
- **A mark built from parts,** then the name rising letter by letter, with a stagger of about 1.3 frames.
- **Oversized cursor.** 2.5 to 3 times normal size, a press scale on click.
- **Camera push that follows typed text,** 1.3 to 1.6 times, drifting with the caret.
- **Popover.** Scale 94% to 100% with `pop`.
- **Punch-in** from a 3D object to the flat UI, about 230%.
- **Match cuts on a centre-locked subject,** 6 frames each, for a material run.
- **One wipe in the whole film,** and only if a reference has one.

## Type that reads on a phone

- Thesis type about 8% of the short side or more (about 85 px at 1080 high). The first pass at about 5.8% was too small.
- Keep the signal colour for marks: rails, squares, an eye, the primary button. Never for text on a pale ground.
- Obey the brand's corner radii. Never pills unless the brand uses them.
- **Measure text only through `useWidths`.** `@remotion/google-fonts` adds a face only after it loads. A render chunk
  that began mid-shot measured the fallback font, and the wordmark came out squeezed in the first film's 4K master. Only
  the owner's eye caught it, and it cost a second master.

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
<Photo name="person-api" w={W} h={H} fx={0.5} fy={0.3} />
```

- `Shot3D` clamps past the last image, so a still shot can be held. In the 60 fps film it plays the `-4k60` render,
  two images per film frame, once that render is complete.
- Transparent sequences sit on a ground Remotion paints, so the brand colour stays exact.
- Overlays pinned to 3D read the side file with `side<T>(name)`: per-frame pixel positions that the Blender script
  wrote. Never guess a position.

## Renders

```bash
npm run demo -- <id> --from ask --to answer   # 720p30 with sound, fast, for a look
npm run render -- <id>                        # 1080p30, out/<id>/<id>-1080p.mp4
```

For one change by hand, `npx remotion render src/index.ts <id> out/clip.mp4 --frames=600-680
--scale=0.6666666666666666`. Write the scale as a full fraction: 0.6667 gives a height of 720.036 and fails.

## Gate

The film renders at 1080p30 end to end, placeholders allowed. `npm run check` reports no timing or missing-component
errors. You pulled a frame at every cut and every half second (`npm run stills -- <id> every:15 --sheet 8`) and looked
at each.

## Common mistakes

- Typing a frame number into a shot instead of reading it from `timing.ts`.
- Animating a typed or flapping thing from raw `f`, so the 60 fps master steps on different frames.
- Measuring text with anything but `useWidths`.
- Reusing an old bundle folder for a render after changing source (`09-master-deliver.md`).
