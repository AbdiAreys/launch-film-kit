# Moons

[Watch with sound](../../docs/media/moons-720p.mp4)

Eleven seconds about this kit. It is the example of [the look a new film starts from](../../docs/plates.md): old pictures round one shape, taken apart by the product's own control. Of its first cuts its owner said "the overall vision is there, I like it", and that they like
its creative direction "much more" than nearly every other film made in that session. This cut follows their next notes: a real product in it, no code on screen, no boast about how much was drawn, their own way of typing, and a new sound with no effects in it. For how a film explains, and for how it moves, the example is [Press](../press/README.md).

**The idea:** your product is the one thing that stays, and the kit draws a sky round it. People have been drawing one round thing for five hundred years, each in their own way. So one moon goes through their pictures, becomes the play button, and runs through the length of the film you are watching.

## Frame by frame

Frames at 30 a second, a beat is 12. Learn the reason in the last column. The moons, the wheel and the orange disc belong to this film.

| Frames | What happens, exactly | Why it works |
| --- | --- | --- |
| 0 to 26 | Six pictures with a moon, changed in place on frames 0, 6, 12, 15, 18 and 24. The moon is always the same disc, in the middle | One thing holds still, so six changes in under a second read as one movement and not as six cuts |
| 27 to 46 | A pointer drags a box round the moon and lets go. Its label says "my app". The picture is cropped to the box | Now the viewer knows what the round thing stands for. From here the pictures are material, not wallpaper |
| 47 to 60 | The other pictures are dealt out behind it like a hand of cards, each with a time in the film, while a disc of cobalt rises | The pictures get their meaning: they are the shots |
| 52 to 82 | The moon stays where it is and is the play button of a control that opens out of it. "Need a launch film" is typed | The product is born out of the picture. It is the only new thing on screen, and small beside it |
| 83 to 93 | The click. Cobalt floods the frame from the button, and the cards are thrown outward | The largest change so far has a cause that fits under a fingertip |
| 94 to 113 | Five plates of the sky, four frames each. One slow turn runs through all of them | The burst. The turn starts here, at 0, and is what the wheel takes over |
| 113 to 143 | Rings of a wheel printed in 1540 open from the middle, small ones first, and turn. The clock on the disc runs from 0:00 to 0:11. It starts gently, flies, and stops dead | 0:11 is the length of this film, and it was already on the control beside "cut 1". The product is at work, and you see when it is done |
| 144 to 171 | Nothing but the paper creeps. The clock is the play button again, and the control slides out from behind it: "Heres cut 1", "thoughts?" | The rest makes the turn before it feel fast, and the sentence lands in the hush. It says what came back and asks, and does not say how much work it was |
| 172 to 191 | The outer rings fly past us, and the band of numbers closes round the moon that was behind the disc. "Lowkey try it in blue" is typed | The rings that brought us here leave, each a frame later than the one before. The next thing is asked while they go |
| 192 to 215 | A second moon comes out from behind the first, in blue. The band moves on, twice | A second cut is shown on the thing itself. Nobody has to read a menu |
| 216 to 251 | The pointer presses the orange one, "Nah the first one" is typed, and the two close into one | Ask, see, choose, in two seconds, on the thing the viewer is looking at |
| 252 to 335 | The moon shrinks into the play button. Forty cards come out from behind it in two rings that turn against each other. The name is typed on the control | Every picture has been met before, so the wall is earned |

## What it takes from Press

The movement. No cut outside the two bursts: each change starts in the thing before it, and the camera never moves. Things get ready, fly and stop dead on a beat. One stretch is nearly still, before the largest change. Words are where they will stay, and the picture changes round them.
Everything that moves fast has an [open shutter](../../docs/parts.md#an-open-shutter).

## The sound

One piece of music and no effects at all. The first cut had a small plop on every picture that changed, and its owner called the effects "really bad". So [the music makes the move](../../docs/craft-sound.md#the-music-makes-the-move):

| Frames | The picture | The music |
| --- | --- | --- |
| 0 to 81 | A moon is found, and the ask is typed | The beat is behind a wall, and comes nearer |
| 82 to 84 | The press, and the frame floods | One breath of nothing, then everything at once |
| 108 to 143 | The wheel turns faster | The same beat comes twice as fast, and twice as fast again |
| 144 to 191 | The wheel stops dead, and somebody reads | It stops on the same frame. Only the room it was played in is left, and a chord that comes in backwards |
| 192 | The second moon | The beat is back, smaller |
| 216 to 228 | One is picked | The beat goes behind the wall, and is back when there is one moon |
| 252 to 336 | The wall of pictures, and the name | The widest bars. The last note is over on the last frame |

## Look inside

| | |
| --- | --- |
| [timing.ts](timing.ts) | Every frame number. The curve of the wheel is there too, because the clock on the disc hangs on it |
| [kit.tsx](kit.tsx) | The control, the cards, the wheel, the band, the two moons |
| [photos/prepare.py](photos/prepare.py) | How each scan was laid so that its round thing stands in the middle at one size. This is most of the look |
| [sound/](sound) | Dark techno from the kit's own recordings, and why nothing has a cue |
| [credits.md](credits.md) | Where the pictures are from. All are public domain or CC0 |

The words are constants in [theme.ts](theme.ts), and the clock comes from the length of the film: change either, and the control follows. They are typed the way the kit's owner types, with no apostrophes and no full stops. Yours are typed the way your owner does.
