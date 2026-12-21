# Inside Hourfold

[Watch with sound](../../docs/media/hourfold-720p.mp4) · [Treatment](treatment.md) · [Timing](timing.ts) · [Credits](../../CREDITS.md)

Watch the column at 00:09. It is the hour when all six people are awake. The outline around it opens until it is the whole frame, and you are standing inside that hour's sky. The answer to the search is the next scene.

The product is invented: an app that finds a meeting time across time zones. The film is the sky at each of the 24 hours, cut from 22 photographs, graded until they made one day. Everything you see is those photographs, type, and plain ground. There is no 3D
render: the drum is drawn flat, in slices, with one gradient for its light.

## Follow six decisions

| Time | What to follow | Where | How to try it in another film |
| --- | --- | --- | --- |
| 00:01.2 | "Your 9:00" is cut into six. Each band slides to its own time zone and takes its piece of the words | [Nine](shots/Nine.tsx) | Start in action, and let the product's one fact break the headline |
| 00:04 | The camera stands back, and the rows are six rings on one drum | [Find](shots/Find.tsx) | Keep the same pictures on the same pixels across the cut. Only the camera changes |
| 00:07.5 | The window stands still and the rings stop: 6 of 6. It is the only bright sound in the film | [Find](shots/Find.tsx), [cues](sound/cues.json) | Give the answer one sound and use it nowhere else |
| 00:11 | Every city's time is made from the ink of the one before, in letters from that city | [Own](shots/Own.tsx), [fonts](fonts.json) | Use more than one font when there is more than one voice, and write down why |
| 00:18 | Two of the six rings click round an hour, and the meeting follows | [Clocks](shots/Clocks.tsx) | Show the hard case. It is where people start to believe the product |
| 00:22 | The drum unrolls and folds down until it is the mark | [End](shots/End.tsx) | Build the mark from what we have been watching |

## Change it

Try the edits one at a time, then look with `npm run stills -- hourfold find:110` or `npm run studio`.

- **Who is awake:** `SLEEP = 23` in [people.ts](ui/people.ts). Make it 22 and Hanoi goes dark.
- **How long the search takes:** the `hop` and `lock` frames of `find` in [timing.ts](timing.ts). Run `npm run sound -- hourfold` and the sounds follow.
- **The sky:** put another photograph in `public/hourfold/photos/`. The strip the rows are cut from is `day.jpg`; the full skies are `h00` to `h23`.

## Borrow the method, not the look

A film that resembles this one has failed. Take the way it was made: find one thing in the product's world worth photographing, gather it until it is a family, put it in one simple shape, and let that shape do what the product does. Read
[the pitch](pitch.md) for the two ideas that lost.
