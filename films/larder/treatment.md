# Larder: treatment

The single source of truth for the film. Frame numbers live in [timing.ts](timing.ts); this file says what they are for.

**The product.** Larder is an invented kitchen app that plans dinner from what is already in your kitchen, so you buy
nothing. For home cooks: dinner is settled from the shelf, with no shopping list and no waste.

**The idea.** Everything is already in the kitchen. The film shows four real ingredients, one app that ticks them off and
turns them into a recipe, and a real cutting board where the matching tiles snap into a tight square while the things you
do not need slide away. The end line says it: "Dinner's already in there."

## Format

16:9, 1920x1080 at 30 fps (the lead renders the native 4K60 master). 90 BPM: a beat is 20 frames, a bar is 80. 12 bars =
960 frames = 32.0 s. Hard cuts on the beat. Nothing fades in. The film ends on a hold of the wordmark and line, not a fade.
The music drops to piano alone for the cutting board (bars 8-9), brings the full groove back for bar 10, and stops on
`end.word` except the last piano chord ringing out.

## Look

- **Grounds.** Oat `#EFE7DA` (end, app ground, the 3D table, the band behind "Dinner?"), white `#FFFFFF` (the photos'
  studio ground), ink `#1E1B16` (type and app text), tomato `#D8432B` (stamps, "0 to buy", the extra 3D tiles), deep
  green `#1F4D36` (the app's checks, the recipe's kitchen count, the end line, the spinach tile). A 1 px `#E2D8C6` edge
  on the app panel and card; mute `#8B8172` for "20 min". Nothing else.
- **Type.** Fraunces 700 for big type and the recipe title, tracking -0.02em: stamps 140 px in boxes with a 6 px tomato
  border and 4 px radius; "Dinner?" 200 px ink; recipe title 56 px ink; wordmark 240 px ink. DM Sans 500/700 for the app
  UI and end line: panel title 40 px 700, item names 36 px 500, images 96 px square, checkboxes 36 px square, recipe
  stats 34 px 700, steps 32 px 500, end line 60 px 700. All text measured with `useWidths`; nothing closer than 64 px to
  the frame edge.
- **Corners.** Radius 4 on photos, checkboxes and stamp boxes; 8 on the app panel, recipe card and its crops. No pills.
- **People.** None. Four real Unsplash photos on their own studio white, colour kept, credited in
  `public/larder/photos/credits.json`; no generated faces.
- **3D.** One Blender shot (`board`): a bevelled light-oak cutting board with a procedural grain on an oat table, seen
  from above at a steep three-quarter angle. Seven matte ceramic rounded-rect tiles (about 1 x 0.6 x 0.12 units) with
  printed labels: oat tiles "3 EGGS", "½ LEMON", "RICE" with ink lettering; green "SPINACH" and tomato "MUSTARD",
  "1 CARROT", "OATS" with oat lettering. One low warm afternoon sun from frame-right gives crisp long shadows; gentle
  sky fill keeps the colours true. A slow push-in runs over the whole 240 frames.

## Moves (only these)

| Move | Where it comes from | Shots |
| --- | --- | --- |
| Hard cut on a beat | brief / grid rule | all |
| Photo creep (1.0 to 1.04 over its 40 frames) | brief | leftovers |
| Stamp cut in whole on its frame | `Line` cut, `src/engine/type.tsx` | leftovers |
| Grid cut on the beat, "Dinner?" rises on the oat band | brief / `Line` rise | leftovers |
| Check box green fill cuts on, white tick draws in two strokes | brief | app |
| List slides up out of the panel; recipe card slides up into it | brief, `ease.out` | app |
| Recipe steps rise one per beat | `Line` rise | app |
| Rigid 14-frame eased tile slide into a flush 2x2 grid | brief | board |
| Three extras slide straight off to frame-right in 12 frames | brief | board |
| Slow push-in over the whole shot | brief | board |
| Dive into the oat band, cut to the app on the same oat | `join: zoom` (amount 120) | leftovers -> app |
| Whip left from the app to the cutting board | `join: whip` | app -> board |
| The end card starts pulled back at 112% and settles around the name | `join: pull` | board -> end |
| Wordmark cut in on the first frame; green line rises below | brief / `Line` cut + rise | end |

Not allowed: crossfades, dissolves, opacity fades on type, dropped or bouncing type, zooms other than the 3D push-in
and the oat dive into the app, AI video, stock icons, emoji, pill shapes.

## Shots

| # | Bars (frames) | Picture | Words | Built in | Sound |
| --- | --- | --- | --- | --- | --- |
| leftovers | 1-3 (0-240) | Four photos on white cut on beats at 0, 40, 80, 120: lemon, eggs, spinach, rice, each creeping from 1.0 to 1.04, subject slightly off-centre. A tomato-red stamp is cut in whole 3 frames after each cut in a 6 px tomato box, rotated -3, 2, -2, 3 degrees, with no scale motion. At 160 a hard cut to a 2x2 grid of all four on white with 16 px gutters. At 184 an oat band cuts in across the middle with ink "Dinner?" rising on it. The camera dives into the oat band at the last 12 frames. | "½ LEMON", "3 EGGS", "1 SPINACH LEAF", "SOME RICE", "Dinner?" | Remotion + photos | Cuts silent; `stamp.*` hard rubber thumps (hero); `grid` soft card slap; `ask` one low piano note in the score |
| app | 4-7 (240-560) | Oat ground; one white 760x1000 app panel centred, 8 px radius, 1 px edge. "In your kitchen" at the top; four rows with 96 px photo crops, item names and 36 px checkboxes. At 20, 40, 60, 80 each box fills green on the frame and a white tick draws in two strokes. At 120 the list slides up out of the panel and the recipe card slides up into it. At 180, 200, 220 three steps rise one per beat. | "In your kitchen", "½ lemon", "3 eggs", "1 spinach leaf", "some rice", "Lemon egg rice with spinach", "4 of 4 in your kitchen", "0 to buy", "20 min", three steps | Remotion | `check.*` soft pops; `match` warm ding (hero); `step.*` very soft ticks (secondary) |
| board | 8-10 (560-800) | Enters on a whip left from the app. The Blender shot: light-oak board on oat table in low warm sun from frame-right, crisp long shadows, slow push-in. Seven labelled ceramic tiles scattered. At 40, 80, 120, 160 the matching tiles ("3 EGGS", "½ LEMON", "SPINACH", "RICE") slide rigidly over 14 eased frames, rotating square into a flush 2x2 grid in the board's centre. At 190 the three tomato extras ("MUSTARD", "1 CARROT", "OATS") slide straight off to frame-right and out in 12 frames. | Labels printed on the tiles | Blender `board.py` + Remotion `<Shot3D>` | `snap.*` slider texture then ceramic clack (hero); `clear` one wooden scrape |
| end | 11-12 (800-960) | Oat ground. "Larder." is cut in centred on the first frame of the shot. At 40 the green line rises below. Everything holds to the last frame. | "Larder.", "Dinner's already in there." | Remotion | `word` last open-piano chord in the score, ringing out; `line` silent |

## Sound

Score (`score.json`, samples at 90 BPM in F): bars 1-2 open with the felt-piano motif alone, soft and high-passed, with
the quiet soft-piano melody; the kick and shaker wait until bar 3, when the 2x2 grid lands. From bar 3 the felt piano
plays broken chords over Fmaj9 / Dm9 / Bbmaj9 / C9sus with the melody, a soft kick on 1 and 3 and a little shaker. Cello
pad joins under the app in bars 4-7. The groove drops to piano alone for bars 8-9 under the board; kick, shaker and pad
return with the piano for bar 10. All tracks stop on `end.word` (frame 800) with a short tail, except the open-piano
last chord, which starts on `end.word` and rings to the end. A single low felt-piano note (F2) sounds on
`leftovers.ask`; `end.line` is silent.

Foley (`foley.json`): rubber stamp thumps, soft card slap, soft check pops, warm brass/felt ding, very soft ticks, and
ceramic tile snaps built as a quiet 0.44 s slide into a two-layer stone clack with a small low body (the clack is the
indexed hit). Wooden scrape for the extras leaving. Cues (`cues.json`) carry hero / secondary classes and room sends;
the four photo cuts are listed as silent because the stamp carries each cut. Loudness: -14 LUFS, true peak at or under
-1 dBTP.

## Words that must not appear

See banned.txt (unleash, seamless, revolutionize, game-changing, supercharge).
