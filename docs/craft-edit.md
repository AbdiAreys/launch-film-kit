# Craft: the edit

> For looking things up. Much of it records what 39 films by other people did. Where it disagrees with the method of your film, the method wins: [world film](../.agents/skills/make-launch-film/SKILL.md), [screen film](screen-film.md), [act film](act-film.md),
> [film made of pictures](pictures/README.md).

How one shot hands over to the next, and how long a line needs. From 39 launch films ([how we studied them](craft.md)). Frames are at 30 per second. How a whole film is built in time, where it
rests and where it races, is [rhythm](rhythm.md).

## Cuts and the beat

Choose one of two modes and write it in `brief.md`.

- **Grid mode,** for films led by type with no voice: every cut on a beat or half beat.
- **Act mode,** for films led by a voice, a story or a demo: cut on the sentence or the action, and lock only 3 to 6 section changes to bar lines.

Of 25 films with enough cuts to test, only 4 were clearly locked to the beat, whatever the breakdowns claimed. The rest cut on sense and let the music mark the acts. The
kit's `timing.ts` keeps cuts on beats because it makes sync easy. In act mode, use the events inside a shot for what the voice and the hand do.

## Reading time

Count from the first word appearing to the line starting to leave.

| Text | Time |
| --- | --- |
| A line that matters | 0.37 s a word, never under 1.2 s, and the whole line on screen for at least 0.6 s |
| A single word on a beat | 0.3 s |
| Words in the rhythm of speech | 0.13 to 0.25 s a word, then a hold |
| Text as texture | Anything. Put one large thing beside it that can be read |

Under 0.15 s a word, nothing is read. In 15 of the 39 films some text left too soon, and the line that suffers most is the last one.

## What crosses the cut

The joins worth copying carry something over. Counted over 39 films, except where marked:

| Carried | Films | |
| --- | --- | --- |
| Position or shape | 25 | The next thing sits exactly where the last one was |
| A word or a line | 14 | The words stay while the world changes |
| One object becoming another | 9 of 17 counted | Contact or covering, never a melt |
| Direction of motion | 13 | A move begun in one shot ends in the next |
| A flip of the ground | 7 of 22 counted | Black and white trade places and the mark stays |

Most other joins in those films are plain hard cuts. **Films here have none:** a hard cut between two moving pictures is the first thing a viewer of a motion film notices. Two schools came out clearly: few cuts and carried objects, or many cuts and fixed words. This kit makes the first kind.

### Fourteen links

f0 is the start of the link. Treat the frame counts as starting points.

1. **Pinned line over a burst.** Two words on white. f7: cut to the first picture as the third word lands. The line turns from black to white in the same place. Pictures last 7, 6,
   6, 6, 5, then 4 frames. End on plain ground for 60 frames or more.
2. **Pinned word, then white.** Six screens, 3 to 6 frames each, scaled so one shared word never moves. One frame of full white. The next object comes up out
   of it over 15 frames. The voice stops.
3. **Ground flips, mark stays.** Hold dark on light for 40 frames. Cut to light on dark with the mark on the same pixels.
4. **Same footprint.** A product shot with its mark dead centre, held 54 frames. Cut to flat colour with the same mark at the same centre. Size may change; the centre may
   not.
5. **Through a gap.** Hold on a narrow gap that shows the next shot's colour. f11 to f21: the camera goes through it, slow at first and fastest at the end. The next scene is already
   drawn, tiny, inside the gap.
6. **Into the black, out of the black.** A dialog shrinks to a black pill, the pill widens until it fills the frame, and the next scene rises out of it. Both
   scenes must sit on the same black.
7. **Swatch, background, mark.** Fly into one colour swatch until it is the whole ground. Set a line on it. Shapes close in from the sides and cut the ground into the mark.
8. **A tick becomes a badge.** A small mark on a scale tips over, thickens, and widens into the next card.
9. **Out of its frame.** Something kicked, thrown or dropped leaves the picture it was in, crosses empty ground, and lands on a control, which takes its colour on contact.
10. **Footage goes home.** A full-screen picture rounds its corners and shrinks to its row in the product in 12 frames, while the product arrives around it.
11. **Through a window in a photo.** Push at a window inside a still. Its rim is the last thing to leave. The real view is behind it with one landmark in the same
    place.
12. **The click is the cut.** Dive to one button, very close. The cursor slows, rests for 15 frames, presses. The button's own edge opens over the next 10 frames and is the frame of the whole result.
13. **Freeze, silence, resume.** Something fails. The picture dims, all sound goes for 20 frames, one status line is read, and sound and picture return together. Once a film.
14. **The picture becomes the mark.** Hold the last object for 50 frames, flatten it to one colour over 20 as it bends into the mark, then bring the name from behind it.

The cheapest camera move in the study is **two half zooms with a cut hidden at top speed**. Each half can have its own art at its own resolution. The speed must carry
over the cut.

### Every cut carries something

The studied films cut often, yet a viewer feels a join, not a jump, because something crosses it: a
screen position (12 of 17 films), a shape that becomes something else (9), a word or line (6), a picture going into or
out of a frame in the product (5), the direction or speed of a move (4), a colour that fills the screen (3). A cut that
carries none of these is the one that reads as "no transition".

So every shot after the first declares its `join` in timing.ts, and `npm run check` lists the cuts that have none.
`Cuts` (src/engine/Cuts.tsx) plays them:

| `join` | What it does | Use it when |
| --- | --- | --- |
| `{how: 'zoom', at, to, amount}` | The shot before pushes into the point `at`, speed building to the cut (amount 0.35 = 135%); the next keeps pushing around `to` and slows to a stop | The next shot is the inside of something in this one: a card, a bubble, a highlighted line |
| `zoom` with amount 100 or more | A dive into a letter or a full stop until its ink fills the frame | The next shot sits on the same dark or the same colour (Into the black) |
| `{how: 'pull'}` | The next shot starts at 112% and settles: the camera was already pulling back | From a detail to the whole thing |
| `{how: 'whip', dir}` | The shot before whips out, cut mid-blur, the next finishes the whip and is sharp by frame 4 | A change of place or of topic. At most once or twice a film |
| `{how: 'seam', axis, at, bend}` | The old picture parts at `at` and slides to both sides; the next is already playing in the gap | Something opens: an hour, a file, a door, a list item. Start the gap on a real edge in the picture |
| `{how: 'bands', axis, cuts, order, lag}` | The old picture leaves in strips, each on its own start, pulling the next in behind it | The picture is already rows or columns: lanes, tracks, a table, a calendar. Put the cuts on those edges |
| `{how: 'front', from, cell, ink}` | The next picture spreads in square cells from a point, behind a thin edge of one colour | The product spreads, syncs or fills something in. Start it on the thing that caused it |
| `{how: 'pixels', at, cell}` | The old picture loses its detail, the cut hides on the coarsest grid, the next finds its detail again | Two pictures that share nothing but their colours |
| `{how: 'carry', what}` | Nothing moves: the shots carry it themselves (a held word, the same mark, the counts staying put). Say what | Word stays, picture changes; same footprint |

`seam`, `bands`, `front` and `pixels` (src/engine/Handoff.tsx) keep both shots on screen for 17 to 20 frames **after** the
cut, so the cut itself stays on the beat. They follow the recipes in the bundled
[effects guide](../.agents/skills/make-launch-film/cinetic/references/effects.md). They are loud: one or two in a film, each because
of what the product does, never two of the same.

Find the point for `at` on a full-size still, not by eye: a dive misses by its own size times the amount. Start the next
shot's subject already in frame (a render can start a few frames in), or the zoom lands on bare ground.

`src/engine/type.tsx` has the same numbers for joins a shot builds itself: `zoomOut` and `zoomIn` for the hidden-cut zoom,
`landIn` for the result after a click (106% to 100% in 9 frames), `whipOut` and `whipIn` for a whip cut mid-blur, and
`flashed` for one or two inverted frames.

### Joins that read as rough

Found on our own films; check every cut for them on a strip of the 5 frames either side.

- **A cut into nothing.** The next shot's first frames are empty while its subject is still on the way in. Carry
  something over (the last shot's words, held, then leaving in 10 to 13 accelerating frames), or start the subject
  already in frame.
- **A match cut that jumps.** The shots match on the cut frame, then the second one leaps forward on frame 2 because its
  move starts at full speed. After a still match, start the move from rest (`ease.travel`); after a moving one, keep the
  speed it had.
- **The same line, a new size.** A line that stays across a cut keeps its size, weight and baseline to the pixel.
