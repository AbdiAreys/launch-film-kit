# Craft: motion, type and interface

> For looking things up. Much of it records what 39 films by other people did. Where it disagrees with the method of your film, the method wins: [world film](../.agents/skills/make-launch-film/SKILL.md), [screen film](screen-film.md), [act film](act-film.md),
> [film made of pictures](pictures/README.md).

Curves, durations, sizes and twelve moves, from 39 launch films ([how we studied them](craft.md)). Frames are at 30 per second. Sizes are shares of frame height (H).
The curves are in `src/engine/motion.ts`.

## Three rules

1. **Fast start, long soft stop, no bounce.** Type, windows and cameras never overshoot: we saw no headline bounce in 39 films. Keep overshoot to one small round object at the moment
   it is completed, at most 7%, gone in 5 frames.
2. **The hardest hits have no easing.** A word jumps in size in one frame. What makes it land is the slow or still stretch before it.
3. **A landing gets a rest, and the rest is alive.** The thing keeps its place while it is looked at, and something in the scene goes on ([finesse](pictures/level.md#finesse)): never a shake or a wobble to fill it. Ten of the 22 films we timed stand completely still for over three seconds in total; on a phone those are the seconds in which people leave.

## Before you polish a move

1. **Take away first.** Every move has to say what it is for. That it is already there is no reason. What is left gets better by itself.
2. **One thing leads.** Give each moving thing in a shot a part: it leads, it follows, or it is still. A box arrives or the things in it do, never both. The same delay between all of them is a metronome: let the gaps shrink or grow.
3. **The larger a thing is and the farther it goes, the longer it takes.** A full frame that moves as fast as a label weighs nothing.
4. **A thing enters already moving and leaves speeding up.** It comes from too large, from outside or out of another thing, and never grows out of nothing. So no shot begins or ends at rest: what goes out over the last frame comes in over the first one in the same direction and at the same speed. This is about the parts, and no reason to let the camera creep.
5. **Smooth can still be dull.** From one part of the film to the next, change at least two of these: how near we are, the speed, the curve, how much is in the frame, the ground.
6. **Few hard edges.** In the films that felt fluid, at most four things in ten seconds started from nothing in one frame, and at most three stopped dead. Everything else was under way when we saw it. `npm run smooth` lists yours: keep the ones that are on a hit of the music.

## Curves

Tracked frame by frame on the films and fitted.

| Name | Curve | Use |
| --- | --- | --- |
| `ease.arrive` | `.15, .7, .25, 1` over 18 frames | Anything that lands: windows, cards, a camera pulling back. Half the trip is done by frame 3 |
| `ease.travel` | `.35, .3, .05, 1` over 22 to 35 frames | A camera that starts from rest in view |
| `ease.out` | `.16, 1, .3, 1` over 9 to 11 frames | Words and letters rising |
| `ease.in` | accelerates | Leaving, and diving into a hole |
| `ease.linear` | constant | Things that travel at one speed, full turns, and one pull-back that stops dead |

Stepped motion is a choice, not a fault. Films hold poses for two or more frames on purpose: a whole film about motion runs at 12 drawings a second. Step the subject
and keep the camera smooth.

## Durations

From breakdowns, checked on frames for the moves that mattered most. Use them to start, then look at your own strip.

| Move | Frames | Notes |
| --- | --- | --- |
| Type in, by cut | 0 | The most common. One word every 3 to 15 frames |
| Type in, rising | 9 a word, the next word 5 to 6 later | Rise of 2.5 to 3.5% H. Starts at 15 to 20% opacity, done moving by frame 4, still darkening for 8 to 10 more. A longer rise looks like a slide template |
| Type in, from blur | 7 to 8 | |
| Type in, typed | 20 characters a second reads as a person, 40 and up as a machine | Pause once, as if thinking |
| Type out | 0, or 10 to 13 accelerating | Never slower than it came |
| Card or panel in | 6 to 18 | `arrive` |
| Punch-in on interface | 12 to 25, to 135 to 185% | Or a plain cut to 2.5 times the size |
| Whip | 4 to 8, only one or two fully blurred | The next shot is sharp at once |
| Dive through a hole | 10 to 28 | Fastest at the cut; the next shot is already moving |
| Cursor travel | 10 to 26 | Slightly curved path |
| Rest before a click | 2 to 5, or 15 when the click matters | |
| Click | 2 to 3 down, to 92 to 96% of its size | |
| Turn of a card or phone | 14 to 20 | Full turns are linear, 43 to 60 |
| Stagger | 2 to 4 for objects, 5 to 6 for words | Up to 14 when each row must be read |

## Type

The smallest sizes for a phone. H is the height of the frame, or its short side when it is upright. A capital is about 0.7 of the font size.

| Role | Height of a capital |
| --- | --- |
| Main line: what the film says | 8% H or more. 86 px at 1080 lines, a font size near 123 |
| Words on the product's control, one short line at a time | 3% H or more. 33 px, a font size near 48, as in Moons |
| Quiet line beside it | 4.5% H or more, usually up to 6.5%. 49 px, a font size near 70 |
| One word on a beat | 16 to 66% H |
| End wordmark | 8% H or more. The films use 6 to 9% |
| Address | 4.5% H or more |
| Interface text that must be read | 2.5% H or more |
| Labels | 2.3% H or more |

- **Quiet lines have 4 to 7 words.** Beat type has one.
- **Contrast in size does the work, not size.** A line at 10% H, a cut, then the answer at five times that.
- Regular or Medium weight. Tight tracking, -0.01 to -0.04 em, on anything large. Open tracking only on short capitals.
- The line stays on one centre while its words change. Recentre during a change, never after it.
- One font can do every job. When there are more, each has its own: one speaks, one works, one is for data, and one may
  come in for a single moment that needs its own letters. The skill [set-film-type](../.agents/skills/set-film-type/SKILL.md) chooses and sets them.
- Measure text with `useWidths`. A model reading a video guesses type too small, sometimes by half, so never copy a size from a breakdown.

## Type moves in the engine

`src/engine/type.tsx` has the moves the films use, with these numbers as defaults. They have no look: the film's theme
gives them a font, a size and a colour.

| Component | What the films do | Seen in |
| --- | --- | --- |
| `Line` with `enter: {how: 'cut'}` | Each word is simply there on its frame. The most common move of all | most films |
| `Line` (default `rise`) | A sentence built word by word, each word at its final place in the finished line | 3 films measured, more by breakdown |
| `Line` with `how: 'blur'` | The word clears from a blur in 7 to 8 frames | 5 films |
| `Line` with `how: 'mask'` | Up from behind its own baseline. A name out of a line goes furthest: about 8.5% H | name reveals |
| `Beat` | One word at a time on one fixed centre, cut on the beat, size stepped by cut (word, word, WORD) | 4 films |
| `Edit` | The sentence edits itself: kept words stay, the old ending rolls out, the new one rolls in, the line slides to stay centred during the change | 1 film, the best one |
| `Typed`, `keystrokes` | One character per frame with a block cursor for a machine; 20 a second, uneven, with one pause, for a person | 4 films |
| `Decode` | Scrambled glyphs resolve in hard steps before the word can be read | 4 films |
| `arrival` | The same numbers for anything else: counts, labels, a word over a photo | |

**The most common link between type and picture is the word that stays while the picture changes.** Six of the films we
measured keep a word or line pinned while the footage cuts under it, every 3 to 7 frames. Put the line in `Film.tsx` in a
`Sequence` that spans the shots, or draw it at the same place, size and weight in both shots.

**What none of the 39 films do:** drop a word in from above the frame, bounce or overshoot a headline, set a long line in
bold (bold appears only in the two films built on single shouted words), grow a word by a smooth zoom (size changes by
cut), or cross-dissolve. Overshoot appears only on an icon or a 3D badge, and a name may arrive 1.4 to 1.6 times too big
and settle.

## Interface

- **Show the real product, rebuilt large.** Most films do not play a raw recording. They rebuild one or two parts as clean vectors on plain ground and take away the window frame, the menus and every panel
  not in use. `npm run capture` gives you the real thing to rebuild from ([how](ui.md)). Change its layout for legibility, never what it does.
- **Enlarge far past real size,** 140 to 280%. Text under 2.5% H is texture, so treat it as texture.
- **Flat and square for work.** Tilting a working screen is rarer than it looks and costs legibility. Tilt to arrive, then lie flat.
- **Keep it alive on arrival:** counters still running, one row still coming in.
- **The cursor is optional.** 16 of 39 films have none. If you use one, make it larger than life, let it enter, rest and press, and take it away. When it does more than that it is an actor, and has [a temper](parts.md#hands-that-are-somebody).

## Twelve moves

Descriptions, not components: ready-made versions would give every film the same face. The type moves above and the joins in [craft-edit.md](craft-edit.md) are the parts they are built from; 1 and 4 are in the engine as `zoomOut`/`zoomIn` and `Edit`. R is built in Remotion and is the default. B needs Blender, so it needs an owner who asked for 3D; a cut-out photograph often does the same job.

1. **Hidden-cut zoom (R).** Shot A scales 1.00 to 1.10 over 8 frames, gaining speed. Cut. Shot B starts 10% short of its final size and settles with `arrive`. The target stays on one point of the
   screen. *Ruined by* starting B at rest.
2. **Still, then jump (R).** Text stands perfectly still for 45 frames. Then one frame, five times larger, aimed at the gap between two letters, on the drop. *Ruined by* easing into the jump, or by growing the text slowly while it waits: never do that ([lessons](lessons.md)).
3. **Word, word, WORD (R).** 14% H for 12 frames, 51% for 8, 84% and hold. One-frame steps, three hits of growing weight. *Ruined by* a fourth step.
4. **The sentence edits itself (R).** The old ending rolls out of a mask in 10 frames and the new one rolls in, while the rest slides to stay centred. *Ruined by* recentring
   afterwards.
5. **Type behind the object (B, R).** Heavy flat type, then a Blender object with alpha crossing in front of part of one letter. The strongest cheap depth there is. *Ruined by* covering a
   whole word.
6. **Pinned object, changing material (B).** One camera, one animation, rendered in several materials. Each cut carries on at the next frame of the same movement. Cut every 3 to 6 frames, then hold 26.
   *Ruined by* a few pixels of drift.
7. **Change shape in mid-air (B).** Squash, leave the floor, change while airborne, land with one squashed pose. 21 frames, with poses held for two at each end. *Ruined by*
   smooth motion between poses, or changing while standing.
8. **Edge-on swap (B or CSS 3D).** A phone or card turns until only its edge shows, 15 frames and gaining speed. A flat picture opens from that line over 13. *Ruined by* swapping
   early.
9. **Cards fuse into a line (R).** Three cards widen until they touch, flatten to 2 px, and the name rises out of the line from behind a mask. *Ruined by* text left in the cards
   while they stretch.
10. **Bars crush the line (R).** Two thin bars close on a sentence and cover its letters, become one block, split, and the name comes out between them. *Ruined by* fading the
    letters.
11. **A click breaks the picture open (B, R).** The photo turns to dots in a ring growing from the click, and the dots settle as the same scene in 3D, from the matched camera. *Ruined by* points that do not match the
    photo's perspective.
12. **A dot carries the news (R).** A status dot leaves one panel, arcs over 20 frames, and lands on the row it changes. The eye follows with no cursor.

## Mistakes

- Interface text at 1% H. It is eleven pixels tall.
- A good move used four times.
- Every feature given the same weight, the same size and the same speed.
- A finger or a cursor covering the control at the moment it matters.
- Pale grey on white, or white type over leaves.
- Motion blur left on after the stop.
- The whole closing line on screen for four frames.

Check with `npm run motion -- <film> --shot <name>`: it lays a move out as a strip and, when one thing moves, draws its curve.
