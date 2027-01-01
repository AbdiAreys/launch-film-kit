# Rhythm: how a launch film is built in time

"i feel our launch films are slow and unstructured, they dont have good balance either", said the owner of this kit. This page is the cure, for every kind of film. Its plan is written **before the first scene is built**.

It comes from 46 launch films, all motion design, none led by a talking face. We graded them, then measured every frame at the film's own frame rate, and [rebuilt short clips one to one](02-reference-study.md#rebuild-five-seconds). Fourteen are strong, sixteen weak. Medians:

| | Strong | Weak |
| --- | --- | --- |
| Changes of speed by two steps or more, in 30 s | **3.4** | 1.1 |
| Longest stretch with nothing fast in it | **12 s** | 38 s |
| Share of the film that is fast | **37%** | 10% |
| Share that is mostly interface | **30%** | 62% |
| Different pictures in 10 s | **11** | 5 |
| Length of a part | **3.2 s** | 4.6 s |
| Length of a large move | **0.5 s** | 0.7 s |
| Rest before a large move | **0.2 s** | 0.6 s |
| Seconds from the peak to the last frame | **13** | 22 |

What does *not* tell them apart: the length of the hook (2 to 3 s), when the product is clear (about 10 s), the longest still picture (2 to 3 s). Weak films rest as much as strong ones. They have nothing to rest from.

Then we held this against ten more films that the owner had sent, measured the same way. No single number decides: 7 of all 18 strong films break exactly one of the rules 1, 2 and 4 below. **Two of them together stop 16 of the 18 weak ones,** and 5 strong ones. Those five are carried by something else: [one story that nobody could put in another order](#the-middle).

## The plan

In `brief.md`, under "The rhythm", one row for each part: seconds, part, what is seen, what one mostly looks at, and its pace.

| Pace | The picture |
| --- | --- |
| 1 | Stands. One small thing lives in it |
| 2 | One thing moves, and is read or watched |
| 3 | One thing after another |
| 4 | Large moves follow each other |
| 5 | A storm: a picture every few frames, or the whole frame moves |

Read only the numbers, aloud. `4 2 3 5 1 4 3 2 4 3 5 3` is [Moons](../films/moons/README.md). `2 3 3 3 3 3 2 2 3 3 3 2` was a film of ours that its owner called too stiff. `npm run check` warns of one of the rules 1, 2 and 4 and stops a plan that breaks two. `npm run pace -- <film>` lays the finished film beside it. Only a person can ask for a calm film: then their words stand in `brief.md` as `**Calm:**`, and the story has to carry it alone.

1. **Put 4 or 5 right beside 1 or 2,** three times in half a minute. A 3 between them takes the force out of both.
2. **Never more than 12 seconds without a 4.** That is where a demo goes to sleep. Let the product set off something large, and go back.
3. **The peak is the largest thing, in the second half,** mostly at about 60% in a film of 45 seconds and later in a short one. Right before it comes the longest rest, and the music thins out or stops.
4. **At most half of it is interface.** The screen is there for the press. What the press does happens in the world. Then the screen again.
5. **Pictures, words and interface take turns.** A line alone for up to three seconds, then a scene of three to five that acts it out.

### Six that worked

- **One errand, 32 s:** `4 4 5 3 4 3 4 2 4 1 2`. A mess is built out of the parts that will be the product. One invented job goes through every feature, so each answers the one before. Then one last problem, and the peak is that nothing happens any more.
- **A loop that gets faster, 69 s:** `3 1 5 4 4 4 5 1 4 3 4 5 5 2 3`. Taught slowly, run in half the time, and in half of that. At 43% progress stops and the bass is gone. The answer to that is the second half.
- **Ask, doubt, answer, 45 s:** `5 4 4 3 2 3 5 1 5 4 3 3 1 5 1`. The name comes only at 19 s. A still picture in silence stands before the drop. It begins and ends with the same storm in the same place.
- **One thought, 25 s:** `5 3 3 4 3 2 4 2 2 3`. Six seconds of 25 different worlds round one fixed mark, then a nearly empty frame and one typed thought. That thought is sorted, bought, seen on a phone: each container becomes the next scene.
- **One dinner, 51 s, calm:** `3 2 2 4 2 2 2 3 3 3 3 2 4 2 1`. It breaks rules 1 to 4, and we graded it among the best. Somebody writes to three friends in the first two seconds, nobody answers, and everything the product can do is the next step of that one evening.
- **A riddle, 20 s:** `2 3 4 5 2 4 2 2`. One outline, 62 pictures, each held for a shorter time: 1.5 s, 1, 0.7, 0.5, 0.25, 0.12. Then a brake, two seconds of quiet, and the name.

## The move

- **After a cause, the first frame does most of the way.** A press, a landing, a beat: two thirds in the first frame, 90% by the second, then it creeps home (`struck`, in [flow.ts](../src/engine/flow.ts): `k` is 1.15 for a shape, 0.55 for a word, 0.22 for a flight across the frame). What a button does begins two frames before the press is at its deepest. Starting slowly is for large things that set off by themselves: a tenth of the way in the first quarter of a second, and that lean lies under the end of the move before, so nobody waits for it.
- **A blow is as large as the second before it was quiet.** Bring the picture down to nearly nothing for half a second. One thing breathes in. Then a small move is enormous.
- **Build up by shortening the rests, not by enlarging the moves.** One step back on each beat, then on each half beat (`stairs`). After the fourth equal step comes one three times as large.
- **Fast comes from overlap, not from short moves.** One curve, `bezier(.5,0,0,1)`, 0.8 seconds for each thing, and a new one sets off every 0.06 to 0.2 seconds. In a chain of causes a link lasts 0.1 to 0.2 seconds and begins before the last one has ended. No frame is left empty by accident.
- **Swap on the fastest frame, and let the new thing finish the old one's move.** A third of the way may lie in that one frame. The next words come on it too, and not at the landing.
- **From the fullest frame cut to the emptiest:** forty pictures, then one word on plain ground. It is the one hard cut a film should have. Without a cut, the first stroke of the next picture is drawn in a hole of the last one, a quarter of a second before that is gone: the emptiness arrives already busy.
- **In a burst, one outline, one word or the mark stays on its pixels,** and each picture holds two to six frames. To come out of it, hold each picture about a tenth longer than the last until one lasts a beat, and build the first calm sentence round the thing that never moved.
- **What comes in lands. What goes out is cut off.** An arrival does 80% in its first quarter. An exit gets faster and faster, and the cut falls when it is about two thirds of the way out, so nobody ever watches something leave. What falls never slows down before it hits.
- **A photograph has two clocks.** Its edge opens in 0.4 seconds, and the last fifth of its size settles over a whole second. It shuts in 0.16. Not for a screen that has to be read.
- **Change a thing into another one where it is smallest,** at about a third of its size, or in the splash of something else.
- **A word is whole on its first frame.** If it moves at all, it is the last twentieth of its size.
- **A crowd is one gesture.** A new one sets off every frame or two, and each takes half a second to a second. The sentence comes after them in the same direction, before the last has landed.
- **Follow the hand.** In a tight view the cursor stays where it is, and the product slides past under it until the button arrives. When both move, they are fastest on the same frame.

## The middle

This is where films go wrong. Weak ones show five features for six seconds each at one speed. Strong ones show two or three, for four seconds, and differently: 2, 4, 6 and 11 seconds, so that three pass and one is told. **One person, one job, one thing that is handed from feature to feature.** Halfway, something turns: they change their mind, it gets stuck, one more problem comes.

**Try to swap two scenes.** If the film still makes sense, it is a list, and no speed will save it. Four ways to tie them together:

- One thing goes through every feature and changes: a car as wire, as clay, rough, finished.
- The result comes first, at 3 seconds, and the making of it later.
- The same round again and again, shorter each time: 9 seconds, 6, 4, 3.
- What else it can do comes once, in a second and a half, and only when the story is over.

**Show a screen too near first:** one line of it, its letters a tenth of the frame high. Draw back while that line is being typed, so that the button comes into view as the hand comes for it. Nobody has to search a window they have just met.

## The end

The last picture answers the first: the same place, the same storm, the wish fulfilled, or the first line again with two words changed. The name stands for two or three seconds and not for six. How to arrive there: [go out on the climax](pictures/level.md#go-out-on-the-climax).

## Balance in the frame

- **One heavy thing, one small sharp thing against it.** Two of equal weight cancel each other.
- **The main thing is large or cut off by the edge.** Almost touching the edge is a fault, and so is a whole window floating in the middle: strong films do that for 7% of their time, weak ones for a third of it.
- **Keep the place of the next sentence empty while the mess is still going on,** two rows high and for two seconds. Nobody notices, and then the words fill a gap where they would have interrupted.
- **Half the frame may be empty, if something comes into that half within a second.** In weak films three quarters are, and nothing comes.
- **A line has 9 to 11 letters to a row and stands large,** its capitals 6 to 9% of the height of the frame. Sixteen letters and more is a caption.
- **Two places for words in the whole film,** and the next line stands on the row of the last one.
- **The eye jumps less than a seventh of the frame** from one thing to the next, or something carries it there.

## The sound follows the plan

Lay the music against the numbers. `npm run music -- fit --film <film>` looks through [real songs](craft-sound.md#which-music) for the passage that is quiet where you wrote 1 and comes back where your peak begins. Then move the picture to it by a beat or two, never the music to the picture. The best films let it thin out for half a second to two seconds before the turn, and come back on the first frame of the large move. It ends with the picture: the last hit, and the room it was played in.
