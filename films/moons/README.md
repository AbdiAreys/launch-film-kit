# Moons

[Watch with sound](../../docs/media/moons-720p.mp4)

Half a minute about this kit. It is the example of [the look a new film starts from](../../docs/plates.md): old pictures round one shape, taken apart by the product's own control. Of its first cuts, eleven seconds in orange and blue, its owner said "the overall vision is there, I like it", and that they like its
creative direction "much more" than nearly every other film made in that session. Then they asked for a cut of about 30 seconds with the same taste and detail, for colours that feel more romantic, and for the concept to stay the same. This is that cut, and they have not judged it yet. For how a film explains, and for how it moves, the example is
[Press](../press/README.md).

**The idea:** your product is the one thing that stays, and the kit draws a world round it. People have been drawing round things for five hundred years, each in their own way. So one disc goes through their pictures, becomes the play button, and runs through the length of the film you are watching. Then somebody asks for changes, and each one is
done by a picture that was made for it.

## Frame by frame

Frames at 30 a second. A beat is 17 and a bar is 68, and every shot begins on a bar or a beat. Learn the reason in the last column. The pictures, the wheel and the cherry disc belong to this film.

| Frames | What happens, exactly | Why it works |
| --- | --- | --- |
| 0 to 57 | Eight pictures with a moon, a sun or room for one, changed in place on frames 0, 17, 26, 34, 38, 42, 46 and 51. The disc is always the same, in the middle | One thing holds still, so the changes read as one movement that gathers speed, and not as eight cuts |
| 58 to 76 | A pointer drags a box round the disc and lets go. Its label says "my app". The picture is cropped to the box | Now the viewer knows what the round thing stands for. From here the pictures are material, not wallpaper |
| 77 to 134 | Six pictures that are still to come are dealt out behind it like a hand of cards, each with its time in the film. The disc is the play button of a control that opens out of it, and "Need a launch film" is typed while the hand goes on opening | The pictures get their meaning: they are the shots. The product is born out of the picture |
| 135 to 145 | The click. Wine red floods the frame from the button, and the cards are thrown outward | The largest change so far has a cause that fits under a fingertip |
| 146 to 169 | A camellia, a map of the sky and two carved dishes, six frames each. One slow turn runs through all of them | The burst. The turn starts here, at 0, and is what the wheel takes over |
| 170 to 220 | Rings of a wheel printed in 1540 open from the middle, small ones first, and turn. The clock on the disc runs from 0:00 to 0:29. It starts gently, flies, and stops dead | 0:29 is the length of this film, and it was already on the control beside "cut 1". The product is at work, and you see when it is done |
| 221 to 271 | Only the paper creeps. The clock is the play button again, and the control slides out from behind it: "Heres cut 1", "thoughts?" | The rest makes the turn before it feel fast. It says what came back and asks, and does not say how much work it was |
| 272 to 407 | "Make it move more". The rings fly past us, and a disc of 1893 spins up behind the button. On the next bar it is caught, and its thirteen couples waltz | The change is asked for in a word and answered by a thing whose only job was to make a drawing move. A drawing every two frames, each a thirteenth of a turn on |
| 408 to 543 | "Put a love song on it". The dance rolls out of the frame, and a song of about 1400 that is written as a circle rolls in after it, rim to rim. A hand reads it, and the notes behind the hand are lit. Then the halves of another song from the same book, written as a heart, close round the button, and it beats | Sound is shown by the oldest picture of it, and the heart is the payoff of the longest stretch. Both are played by the control in the middle |
| 544 to 611 | "Lowkey try it in pink" is typed while the heart beats once more. It opens, and the moon that was behind the button is there, with the band of numbers round it | The largest thing in the film leaves by the line it came in on |
| 612 to 679 | A second moon comes out from behind the first, in pink. The band moves on, twice. The pointer presses the red one, "Nah the red one" is typed, and the two close into one | A second cut is shown on the thing itself. Ask, see, choose, in two seconds, on what the viewer is looking at |
| 680 to 815 | The moon shrinks into the play button. Forty cards come out from behind it in two rings that turn against each other. The name is typed on the control | Nearly every picture has been met before, so the wall is earned |
| 816 to 883 | The cards go back in, the outer ring first, and the moon that was picked is left, turning behind the name. A dot of light closes its lap round it on the last frame | The film ends on what somebody chose |

## What it takes from Press

The movement. No cut outside the bursts: each change starts in the thing before it, and the camera never moves. Things get ready, fly and stop dead on a beat. Words are where they will stay, and the picture changes round them. No way of changing comes twice: a crop, a deal, a flood, a wheel, a fly-past, a dance, a roll, two halves that close, two moons, a wall.
Everything that moves fast has an [open shutter](../../docs/parts.md#an-open-shutter).

## How it got longer

It asks again, and it does not hold longer ([why](../../docs/plates.md#longer-than-fifteen-seconds)). The eleven second cut had one change, a colour. This one has three, and they are the three things people do ask for: how it moves, how it sounds, how it looks. Each has its own plate, picked for what it once did, and the shape, the control and the band of numbers go on through all of them.

## The sound

One piece of music, played once from the first frame to the last, and no effects at all. Two cuts taught us that, and [One piece of music, never broken](../../docs/craft-sound.md#one-piece-of-music-never-broken) says what came of it:

- The first had a small plop on every picture that changed. Its owner called the effects "really bad".
- The second had no effects, and the music did their work instead: it held its breath on the press, ran faster with the wheel, stopped with it and came back. Its owner called it "still choppy and not seamless".

So the picture is cut to the music, and the music is left alone. Until the ask is sent it is heard through a door, which opens on the press. Its drums open up on the bar where the love song is asked for. The last chord is the name.

## Look inside

| | |
| --- | --- |
| [timing.ts](timing.ts) | Every frame number. The curve of the wheel is there too, because the clock on the disc hangs on it |
| [kit.tsx](kit.tsx) | The control, the cards, the wheel, the band, the dance, the two songs, the moons |
| [photos/prepare.py](photos/prepare.py) | How each scan was laid so that its round thing stands in the middle at one size, and how a disc is printed into a picture that has none. This is most of the look |
| [sound/](sound) | Slow, warm soul from the kit's own recordings, and why nothing has a cue |
| [credits.md](credits.md) | Where the pictures are from. All are public domain or CC0 |

The words are constants in [theme.ts](theme.ts), and the clock comes from the length of the film: change either, and the control follows. They are typed the way the kit's owner types, with no apostrophes and no full stops. Yours are typed the way your owner does.
