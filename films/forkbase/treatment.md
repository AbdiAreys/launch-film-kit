# Forkbase: treatment

A 32-second film: a wrong delete on production, then the branch that makes breaking things safe.

**The product.** Forkbase branches a 48 GB production database in under a second without copying it, so a developer can
break it on a copy and reset it.

**The idea.** A branch is a second pointer and two new plates; the old stack is shared, not copied. The same command
line that hurt production is harmless on the branch.

## Format

16:9, 1920x1080 at 30 fps (native 4K60 master later). 120 BPM: a beat is 15 frames, a bar 60. 16 bars = 960 frames =
32.0 s. Music enters on bar 3 after two bars of terminal danger; the score stops on `end.word`, which is the last
downbeat, and the film ends on a hold, not a fade.

## Look

- **Grounds.** Paper `#F2F1EC` for every shot and the 3D world's floor and background. Ink `#111214` for type, plates
  and lines. Mute `#8A8C90` for prompts and secondary labels. Rule `#D9D8D2` for diagram rules if needed. One signal
  orange `#FF4F00`: the PROD tag, the flash ground, the branch/pointers/delta plates, failed tests, numbers that matter.
  No green anywhere; a passing test is ink with a drawn tick.
- **Type.** JetBrains Mono 400/700 for every terminal and label: terminal at 44 px, line height 64, left margin 160,
  prompt in mute, tags at 28 px. Space Grotesk 700 for the big lines at tracking -0.04em: WRONG / TERMINAL. at 300 px,
  Forkbase. at 240 px. End tagline JetBrains Mono 700 56 px. All widths measured with `useWidths`.
- **Corners.** 4 px on the PROD tag and outlined branch tag; squares and strokes are square. No pills.
- **People.** None. No photos, faces or hands. All data is invented.
- **3D.** One Blender shot (`plates`): a tall stack of 14 thin dark-ink beveled plates (slightly glossy, small gaps) on
  a paper floor in a paper world, soft daylight from top-left with soft shadows, orthographic three-quarter isometric
  camera with a slow 10 degree orbit. An orange clamp bar labelled `prod` sits on the top plate; a second orange bar
  slides out along a thin ink rail and stops labelled `fix-billing`; two thin orange plates drop onto a new stack under
  it; two thin ink tether bars grow back to the tall stack. The tall stack never moves.

## Moves

Hard cuts on beats, typed terminal lines with a block cursor, whole-line terminal scroll on the beat, hard cuts to the
orange flash, words dropping under gravity, drawn SVG strokes, stroke-dashoffset line drawing, eased rigid 3D motion
(no bounce). No crossfades, dissolves, fades on type, wipes, AI video or stock icons.

## Shots

| # | Bars (frames) | Picture | Words | Built in | Sound |
| --- | --- | --- | --- | --- | --- |
| wrong | 1-2 (0-120) | Hard open mid-terminal: PROD tag + `billing-prod · psql`, line 1 typed, cursor drops at 6, `DELETE 412,890` prints at 9 (number orange), `(0.4 s)` mute at 14. At 45 hard cut to full orange with WRONG (45) and TERMINAL. (54) stacked in ink; hold to 120. | `> DELETE FROM invoices WHERE paid = false;` / `DELETE 412,890` / `(0.4 s)` / `WRONG` `TERMINAL.` | Remotion | No music. `enter` hard clack with low tone swell; `flash` hard impact; `word.*` two heavy hits; then silence. |
| fork | 3-4 (120-240) | Paper terminal, mute `you · laptop`. Line types from frame 4, enter at 60. Three output lines land on beats 75, 90, 105 with values in orange. | `$ fork create fix-billing --from prod` / `branched   48 GB` / `in         0.9 s` / `copied     0 bytes` | Remotion | Music starts: kick on 1 and 3, short hats, bass on root. Key clicks on every `keys` event, heavier return on `enter`, soft ticks on `out.*`. |
| plates | 5-7 (240-420) | Blender: 14 ink plates, orange `prod` pointer, orange second pointer slides out at 30 along the rail to `fix-billing`; orange plates drop at 75 and 105; two ink tethers grow at 120; slow 10° orbit. | `prod`, `fix-billing` (3D text) | Blender | Hats only. Metal slide on `detach`; heavy plate set-downs on `delta.*`; short metallic zip on `tether`. |
| break | 8-10 (420-600) | Outlined tag `fix-billing`. Command 1 types fast from 0, enter at 68, `DELETE 412,890` at 70, drawn cross + orange fail line at 75. Command 2 types from 77, enter 103, `reset in 0.1 s` at 105 (0.1 s orange). Command 3 types from 108, enter 140, drawn tick + `billing tests   412 passed` in ink at 150. At 150 the terminal rolls up one whole line. | `$ psql fix-billing -c "DELETE FROM invoices WHERE paid = false;"` / `DELETE 412,890` / `billing tests   38 failed` / `$ fork reset fix-billing` / `reset in 0.1 s` / `$ psql fix-billing -f fix.sql` / `billing tests   412 passed` | Remotion | Full beat returns. Key clicks, returns, soft tick on deleted line, low buzz/thud on `fail`, reverse swish on `reset`, bright chime on `pass`. |
| merge | 11-13 (600-780) | Centred 1400 px diagram: ink `prod` line draws 4→24 with six 18 px ink squares; orange branch leaves the 3rd at 30, runs right with two orange squares landing at 45 and 60, curves down into prod at 90 with a small knock; mono label lands under the join at 105. | `prod` / `fix-billing -> prod merged` | Remotion | Beat plus light marimba chime motif. Small ticks on `commit.*`, firmer click on `merge`. `draw`, `branch`, `label` silent. |
| end | 14-16 (780-960) | Paper ground. `Forkbase.` lands at 6 in ink; `Break prod on a copy.` lands below at 36 in orange mono 700. Hold to the last frame. No URL. | `Forkbase.` / `Break prod on a copy.` | Remotion | `end.word`: last downbeat, score stops there. `end.line` silent. |

## Sound

120 BPM, 15-frame beats. Bars 1-2: no music; one clack and a low tone swelling in bar 1, then the flash and word hits
and silence. Bar 3: kick on 1 and 3, short dry hats, round bass on the root chord. Bars 5-7: hats only under `plates`.
Bars 8-10: full beat returns for break/fix/pass. Bars 11-13: same beat plus a light marimba chime motif following
Bbmaj9 / Fmaj9 / C9sus. Bars 14-16: empty; the score has a stop at `end.word`, where the foley `final-hit` is the last
downbeat. Foley is modelled: laptop keys, returns, soft ticks, metal slide, plate set-downs, metallic zip, low buzz,
reverse swish, bright chime, ticks, firm click, final hit. Loudness -14 LUFS, true peak at or under -1 dBTP.

## Words that must not appear

See `banned.txt`.
