# Hourfold: treatment

Frame numbers live in [timing.ts](timing.ts); this file says what they are for.

**The idea.** A day is 24 skies, one photograph an hour. Six people are six rings of sky on one drum. Everything in the film
is those skies: the hook, the product, the ground behind the words, and the mark.

## Format

16:9, 1920x1080 at 30 fps. 120 BPM: a beat is 15 frames, a bar 60. 14 bars, 28 s.

## Look

- **Grounds.** Night for the search, the hour's own sky inside it, paper for the hard case and the name.
- **Type.** Jost 500, the shape of station clocks, for the film and the product: the time everybody shares. 44 to 108 px, and "Your 9:00" at 600.
  White on sky and night, ink on paper. Once, on the line "Everyone gets their own time.", each city's time is 620 px high in
  letters from that city; `fonts.json` says where each one comes from. The figures are matched by height.
- **Corners.** 6 px on rows and the window.

## Moves (only these)

| Move | Where |
| --- | --- |
| Rows slide sideways, then rings turn, by whole hours | nine, find, clocks |
| The camera stands back until the rows are a drum, or comes in on it slowly | find, clocks, end |
| The sky turns from one hour to another through every hour between | nine, own |
| One value turns into the next out of its own ink (`Ink`) | own |
| The picture opens along the hour (`seam`) | find to own |
| The chart fills in, cell by cell (`front`) | own to clocks |

`Ink`, `seam` and `front` come from the bundled effects guide. Each is here because the product does it: one instant is six
different times, an hour opens, and a chart made of cells fills in. The drum is drawn flat, in slices, on a canvas: it is not a 3D render.

## Shots

| Shot | Bars | Picture | Words |
| --- | --- | --- | --- |
| nine | 1-2 | A night goes by and it is morning; cut in six; each slice slides to its own time zone and takes its piece of the words along | Your 9:00 |
| find | 3-5 | The camera stands back: the rows are rings on a drum. It spins through a whole day; then the window stands still and the rings step under it, an hour a beat | Find the hour everyone's awake. |
| own | 6-8 | Inside that hour. The same ink makes six times; the sky turns to each city's hour while it is in the air | Everyone gets their own time. |
| clocks | 9-11 | Two of the six rings click round an hour, and the meeting follows | In March, the clocks change. Your meeting moves too. |
| end | 12-14 | The drum unrolls and folds until it is the mark, big; it steps aside for the name | Hourfold. Everyone's awake. |

## Sound

G major, marimba and plucked strings over a round bass. The figure is running from frame 1 and the band lands with the rows.
The low end leaves for the search and comes back on the hour that works. One bar holds its breath, the hour opens, and that
is the peak. The clocks take the floor away again for a bar. The name lands with the whole band, and one chord rings out.
Foley is wood, paper and air, with one bright sound, kept for the hour that works.
