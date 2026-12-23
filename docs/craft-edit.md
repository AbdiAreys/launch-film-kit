# Craft: the edit

> For looking things up. Much of it records what 39 films by other people did. Films here are held to [the level](level.md), which is faster and fuller than
> most of those. Where they disagree, the level, [chains](chains.md) and [worlds](worlds.md) win.

How long shots last, where a film rests, and how one shot hands over to the next. From 39 launch films ([how we studied them](craft.md)). Frames are at 30 per
second.

## Plan by section, not by average

An average shot length tells you nothing. One film held a single 58-second take and another showed 65 pictures in its first second. Both were good.

| Section | Typical length of one shot | Notes |
| --- | --- | --- |
| Hook | Under 0.8 s, or over 3 s | Pick a side. Few good hooks sit between |
| Name or title | 2 to 4 s | One shot |
| Demo | 1.8 to 3.1 s a step | The clearest pattern in the study |
| Montage | 0.1 to 0.5 s; 1.3 s when each item must be understood | |
| Peak | One or two long shots, or a fast run | In most films it is the long shot |
| End | 2 to 3.5 s a card | Never fast |

## Burst, then hold

18 of 39 films use a burst: 6 to 18 pictures in 1 to 3 seconds. They share three things.

1. **Something does not move.** A word, a face, a frame, a layout or a centre stays on the same pixels while the pictures change. It held in every burst we
   opened frame by frame, which makes it the most reliable rule in the study.
2. **A hold pays it back.** At least 1.5 s on one picture. When the burst ends an act, hold longer than the burst lasted.
3. **The last picture is longer than the rest,** like a brake light: 6, 6, 6, 6, 26 frames.

Two bursts never stand next to each other. Keep the brightness close from picture to picture. More than three flashes in a second can harm photosensitive
viewers, and `npm run audit` looks for it.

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

## How much moves

One lead mover, and everything else still. A crowd of moving things is a single event, about once a film. Things that arrive together are
staggered. When a line must be read, the picture around it goes quiet.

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
| `{how: 'zoom', at, to, amount}` | The shot before pushes into the point `at`, speed building to the cut (amount 0.35 = 135%); the next goes on around `to` at the same speed and brakes to a stop. Its first two frames are a little smaller than the frame, with soft edges, so keep words out of the outer 6% | The next shot is the inside of something in this one: a card, a bubble, a highlighted line |
| `zoom` with amount 100 or more | A dive into a letter or a full stop until its ink fills the frame | The next shot sits on the same dark or the same colour (Into the black) |
| `{how: 'pull'}` | The next shot starts at 112% and settles: the camera was already pulling back | From a detail to the whole thing |
| `{how: 'whip', dir}` | The shot before whips out, cut mid-blur, the next finishes the whip at the same speed and brakes: most of the way by frame 4, at rest by frame 8 | A change of place or of topic. At most once or twice a film |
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

## Eight pacing plans

Starting points for a 45-second film of 1,350 frames. They are built from measured lengths and have not been tested as whole films. Rewrite them round your idea and never ship one
unchanged.

**1. Burst and breath.** For lots of output. 150 BPM.
Title words 96 · white card 48 · burst of 14 pictures, line pinned 96 · near-empty breath 96 · one subject, four looks 192 · one control, three results 192 · burst of 12 48 · one long look 144 · pull back over everything 192 ·
clear 48 · mark 96 · address 102.

**2. Shards, white, calm.** For a product that removes a mess. 120 BPM.
Claims against complaints, 15 frames each 120 · one picture that says all is well 60 · complaints stack up 120 · the same word in six places 30 · white, and silence 150 · the whole product 120 · one unbroken take 300 ·
the solved state 120 · promise 120 · mark and address 210.

**3. One long take.** For a product that explains itself on one screen. 80 BPM.
Headline, colours flipping every 45 180 · ten words, 9 each 90 · a typed sentence 90 · the take, moving wide, close, along, back 630 · one line 180 · mark 180.

**4. Three loops, each shorter.** For one action with different inputs. 120 BPM.
Claim and name 120 · setup 180 · loop one 240 · loop two 180 · loop three 120 · all results together 180 · a line 120 · mark over the opening picture 210.

**5. Wrong, fix, right.** For a tool that changes an outcome. 90 BPM.
Name 60 · it goes wrong 140 · the tool 200 · it goes right 160 · second loop 300 · third loop, two thirds the length 200 · the best result 100 · one line on the last picture's ground, near silence 190.
Cut scene time as you repeat. Keep the tool on screen as long as before.

**6. Follow the cursor.** For a working product where each step causes the next. 100 BPM.
Promise 90 · name among examples 108 · whole page 144 · into a panel 108 · rest on a plain line 90 · one control, very close 36 · its effect 72 · detail 72 · work area 108 · the result, changing three or four times 234 · the decisive press
36 · reactions 90 · line and mark 162.
Every camera move follows a click within 6 frames.

**7. One object, many forms.** For a hero object where each feature can be acted out. 100 BPM.
Empty, arrive, still 72 · first change 108 · form one 216 · form two 216 · form three 252 · the largest form 162 · cleared to silence 54 · object and title 144 · mark in the same place 126.
No form starts before the last one has been still.

**8. Build, stumble, recover, gather.** For a product that can fix its own failure. 100 BPM.
Sketch and request 144 · click and wait 72 · result, in four steps 144 · title 72 · three changes 72 · it fails, and silence 72 · fixed 72 · eight results 288 · all of it gathered 144 · burst of 18, name pinned 72 · line 72 · mark 126.

## Checks before you lock the picture

- The film's one long breath sits just before its biggest moment, and the biggest moment is past the halfway point.
- Every line passes the reading time above. The closing line passes it twice.
- Every burst has a still thing and a hold.
- You know what crosses each join, or you chose a plain cut on purpose.
- No single shot of one to three frames stands alone.
- Count cuts by looking. Software misses cuts between similar pictures and finds false ones in flashes and fast zooms.
