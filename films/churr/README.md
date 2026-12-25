# Inside Churr

[Brief](brief.md) · [Timing](timing.ts) · [Credits](credits.md)

Turn the sound on and watch the red line at 00:16. It crosses the picture of the song while the thrush sings it, because the picture was made from that recording.

The product is invented: recorders that listen to a wood all night, and an app that says who sang. The material is one sound track of real birds. [calls.py](sound/calls.py) cuts it, lays it on the beat, draws it, and writes down where in the drawing each call is. The interface, the ink over the morning wood and the last red stroke all read that one drawing.

## Follow eight decisions

| Time | What to follow | Where | How to try it in another film |
| --- | --- | --- | --- |
| 00:00.5 | The words stand in the gaps between the trunks, and move with them | [Wood](shots/Wood.tsx), `onPicture` in [picture.tsx](../../src/engine/picture.tsx) | Write into the picture: give the words a place in it, and let what is nearer cover them |
| 00:02.6 | A front goes through the wood. Behind it the trees are columns, then cells, then sound | [Wood](shots/Wood.tsx) | Change a picture into the next through a state they could both have been |
| 00:05 | Each call is boxed while it is still being heard, and named a moment later | [Hear](shots/Hear.tsx) | Let the screen work, and let us see it be unsure first |
| 00:10 | The cells of the call become the owl | [Face](shots/Face.tsx), `Cells` | Pay off the smallest thing on the screen with the largest picture in the film |
| 00:12 | The wood behind the question has the light of the hour that is asked for | [Who](shots/Who.tsx), the ramps in [theme.ts](theme.ts) | One photograph and three ramps are three places |
| 00:19.5 | The map on the page opens and tips back | [Bird](shots/Bird.tsx), [Map](shots/Map.tsx), [land.ts](land.ts) | Draw the same component small and large, so the way between them is only a camera |
| 00:22.2 | The ring of the last call does not stop. Morning is inside it | [Map](shots/Map.tsx) | Let a mark on the interface be the door to the next place |
| 00:29 | The last bird writes the mark | [End](shots/End.tsx) | Keep one thing from the first second for the last one |

## Change it

- **Who sings when:** the list `CALLS` in [calls.py](sound/calls.py). Run it, and the sound, the drawing and the boxes move together.
- **The hour:** the ramps in [theme.ts](theme.ts).
- **The ground:** the hills in [land.ts](land.ts).

## Borrow the method, not the look

A film that resembles this one has failed. Take the way it was made: find what the product works on (sound, routes, invoices, heat), make one real recording of it, and let everything on screen be a view of that recording.
