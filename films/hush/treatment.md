# Hush: treatment

The single source of truth for the film. Frame numbers live in [timing.ts](timing.ts); this file says what they are for.

**The product.** Hush is an invented phone app that holds every notification and delivers them in one calm batch at
times you pick. It gives someone their attention back from a day of interruptions.

**The idea.** The notifications bury a quiet moment; Hush sweeps them into one held count and gives them back on a
clock. Night, slate and bone everywhere; amber only for Hush itself.

## Format

16:9, 1920x1080 at 30 fps, with a native 4K60 master. 100 BPM: a beat is 18 frames, a bar is 72. 13 bars = 936 frames
= 31.2 s. A quiet high pad carries the opening from frame 1, the felt piano and sub arrive on `sweep.name`, and the film
ends on the last chord and a pad ringing out, held to the last frame (no fade).

## Look

- **Grounds.** Night `#0D1017` for every shot except the gate; pure black `#000` for 18 frames on `sweep.black`.
  Slate panels `#1C212B` with slate edge `#2A303C`; screen `#151922` for the phone and digest panel. Bone `#ECE6DA`
  for type; quiet `#6B7180` for secondary type. Amber `#F2A93B` only for Hush: sweep bar, held count, 12:30 slot
  light, phone count/delivery row, end line.
- **Type.** Sora 600 (tracking -0.03em) for everything Hush says; Inter 400/600 for the interface. All type moves use
  `src/engine/type.tsx` with `TypeStyle` helpers in `kit.tsx` (`say`, `ui`), each with its font's `base`.
- **Corners.** 8 px on panels and banners; 4 px on the amber held tag.
- **People.** None. No photographs.
- **3D.** The one Blender shot `slots`: three matte dark-slate mail-slot boxes on a dark floor, labelled
  `09:00 / 12:30 / 18:00`, low frontal camera dollying slowly in. Frosted slate slabs with an amber edge slide in from
  frame-left into the 12:30 slot, then its louvre shutter opens on its top hinge and amber light spills over the bevels
  and floor. One cool key light.

## Moves (only these)

| Move | Where it comes from | Shots |
| --- | --- | --- |
| Hard cut on a beat | every reference film | all |
| Buried stack held across a cut (`carry`) | repeated frames / held word | calm -> sweep |
| Whip left to a new place | change of place | sweep -> slots |
| Hidden-cut zoom into the opened 12:30 slot | camera push into a detail | slots -> phone |
| Same panel carried across the cut (`carry`) | same footprint, screen becomes batch | phone -> digest |
| Pull back from the batch detail to the wordmark | detail to whole | digest -> end |
| Type `cut` / `rise` (`Line`, `Beat`) | kit `type.tsx` | calm, sweep, digest, end |
| Interface slide in from top edge, `ease.out`, no bounce | real notification stack | calm banners |
| Clipped digit roll, 6 frames `ease.out`; strike line drawn 6 frames `ease.out` | real interface | phone, digest |
| Slow Blender dolly-in and shutter turn | Blender shot | slots |

Not allowed: crossfades, dissolves, falling/dropping words, bounce, overshoot, jolts, AI video.

## Shots

| # | Bars (frames) | Picture | Words | Built in | Sound |
| --- | --- | --- | --- | --- | --- |
| calm | 1-2 (0-144) | Calm sentence on night, then 24 banners slide down from the top edge with `ease.out` on the 8th grid and then every 4 frames, pushing the stack down until the frame is full. | `Finishing the last chapter.` | Remotion | High warm pad from frame 1 under the banners, thinned to 8 banner accents; no bass or drums. |
| sweep | 3 (144-216) | Opens on the frozen buried frame (`carry`); amber bar sweeps top to bottom, cutting banners as it passes; amber tag; 18 frames of true black; `Hush.` cuts in on the beat. | `47 held until 12:30`, `Hush.` | Remotion | One fast swish, one soft lock click, silence through the black; felt-piano note and soft sub on `sweep.name`. |
| slots | 4-6 (216-432) | Whip left into the Blender shot: slabs slide into 12:30 on each beat, shutter opens at frame 180, amber light spills. | labels `09:00 12:30 18:00` | Blender | Soft felt slide per slab, warm low thump and air on `open`. |
| phone | 7-9 (432-648) | Zoom lands on the lock-screen panel: date, 10:47, amber count 47 held until 12:30; count ticks 43 -> 47, then time jumps to 12:30 delivering 47. | `Tuesday 14 May`, `10:47`, `12:30`, `delivering 47` | Remotion | Tiny soft ticks on `tick`, one clear chime on `jump`. |
| digest | 10-11 (648-792) | Same panel carried across (`carry`), now the digest: header, one line per beat, Noise 30 arrives and its count is struck through. | `12:30 · your batch`, `People 6`, `Work 11`, `Noise 30`, lines | Remotion | One soft paper/pop per line (18 frames apart), short scratch on strike. |
| end | 12-13 (792-936) | Pull back onto night: `Hush.` already in frame, amber line rises below; held still to the last frame. | `Hush.`, `On your clock.` | Remotion | Last chord lands on `end.word`; pad rings out; `end.line` silent. |

## Sound

Score by bar: bar 1-2 quiet high cello pad from frame 1 (Dm9 / Bbmaj9, high-passed 170 -> 380 Hz, gain rising) as the
banners accelerate; bar 3 hole (swish, lock click, silence through the black); `sweep.name` low felt-piano note and sub;
bars 4-11 sparse Dm9/Bbmaj9 felt piano, cello pad and a very soft kick from bar 7; bar 12-13 last chord on `end.word`
and pad ring-out. Foley: thinned banner texture accents, swish/click, slides/thump, ticks/chime, digest pops/strike.
Loudness: -14 LUFS, true peak at or under -1 dBTP.

## Words that must not appear

See banned.txt.
