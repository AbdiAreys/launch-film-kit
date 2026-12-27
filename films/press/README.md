# Press

[Watch with sound](../../docs/media/press-720p.mp4)

The film about this kit, and the example its skills point to. 38 seconds, 150 beats a minute.

**The idea:** somebody made a thing and asks for a launch film, and the film is made in front of you. Each product gets a
small launch film of its own: the shots arrive as drawings, and the real picture takes the drawing's place on the beat. The
play button is already in the things people make (a wedge of melon is one), so each film turns into the next one, until the
last thing is the mark.

| Seconds | What is there | What it says about the kit |
| --- | --- | --- |
| 0 to 9.6 | A wedge of melon, a whole melon, a can of soda, three more flavours, the can opened | Ask for a launch film. Your agent draws every shot, then makes it real |
| 9.6 to 16 | A font whose letters push each other about: tall, then loud, then dancing; the A is a mountain | Ask for a change and you get it |
| 16 to 22.4 | A mountain, the way up it, the climbing app | It works for software, and shows the real interface |
| 22.4 to 27.2 | The route pulls tight and is a guitar string | It writes the music too |
| 27.2 to 29.6 | The pick lands again and again, each time made of something else | Whatever you made |
| 29.6 to 33.6 | Every shot again, small and playing: drawn, then filmed, then scored | It draws. It films. It scores |
| 33.6 to 38.4 | The melon takes off, turns over and is chrome, and the colour runs out of the table; the name opens beside it | The name, what it does, the line that gets it |

One tune runs through it, played in every place by that place's own instruments.

## Frame by frame

All 2,304 frames were looked at one after the other, and the sound at a quarter of its speed. This is what carries it. Frames are counted at 60 a second. Learn the reason in the last column, not the look.

| Seconds | What happens, exactly | Why it explains and flows |
| --- | --- | --- |
| 0 to 2 | The wedge is already huge on frame 1 and has landed after 10 frames. A ring of new colour runs out from under it in 9 frames and uncovers "I made a soda.", then "Make me a launch film." | A person and a request, in plain words, before second two. The words stand still: the ring brings them |
| 2 to 4.6 | Six wedges close into a melon. The melon turns, and a hand of light sweeps it into the lid of a can | One thing becomes the next because they share an outline |
| 4.6 to 7.9 | Four cans in 3.2 seconds. Each arrives as a line drawing, rests for 11 frames, then becomes real: filled from below, poured from the top, burst outward, filled again | Input, work, result, four times. The steps stay the same, so they are learned; the payoff is another one each time |
| 7.9 to 9.6 | Up the wet can, the tab cracks, 18 frames of rest, into the hole, 7 frames of pure black | The rest makes the dive feel fast |
| 9.6 to 14.7 | "I made a font.", a letter every 6 frames, each pushing the ones before it. "Make it tall." and they grow tall. "loud." and they fill the frame. "DANCE" | They ask for a change, and the picture obeys at once. This is the clearest proof in the film |
| 14.7 to 17.5 | One A grows until its edge breaks into a ridge, and two bands of colour leave the real mountain behind. Then the calmest second of the film | A large change, then room to look |
| 17.5 to 21.5 | A route climbs the ridge while its number runs. The picture shrinks to a window and the app is built around it. One block of colour goes from row to row, and route, number and drawing follow | Software, used, with everything on it tied together |
| 21.5 to 27.2 | The app leaves, its line pulls tight into a string, almost nothing for 40 frames, then the string is plucked and opens into a guitar. Every stroke of the pick colours a word | The claim is heard while it is read. The empty second is there so that the guitar is large |
| 27.2 to 29.6 | A new ground on every beat. The mark takes a new material only when it is edge-on, so no change is ever seen as a swap | The fastest part has no cut in it |
| 29.6 to 33.4 | "You ask. It draws. It films. It scores.", over the film's own shots: as drawings, then real, then with notes under them | The whole product once more, in four seconds, by things the viewer has already seen |
| 33.4 to 38.4 | Everything folds back into the mark, it turns over and is chrome. One sentence, the line that gets it, and it can be read for 2.4 seconds | Fast film, slow ending |

In numbers: no hard cut; 28% of the picture is moving at any moment; 32 different leading colours; one stretch of more than a third of a second in which almost nothing moves, before the string. The music is one tune at a steady
level, handed from place to place without a stop, and thins out only there. Of the moves that start sharply, 77% have a sound within 0.07 seconds.

What it could do better: "Whatever you made." shows materials and not things that people made, and "It writes the music, too." shows music being played, not written. New agents who had never seen the film said both.

## How it got there

The idea came quickly, after a day of ideas that were turned down. Most of what makes the film explain the kit was not in it. That came from five rough cuts, small, grainy and with sound, in under four hours of work, each answered by the
owner while it was still cheap to change.

| Rough cut | What the owner said, in short | What it changed |
| --- | --- | --- |
| Before the first | Nobody looks at code any more. (A fresh agent, about the film before this one: it lists ingredients and never serves the meal) | People say what they made, and get a launch film for it |
| 1, 40 seconds | Each product gets one good picture. Make it a launch film being designed inside a launch film | Every shot arrives as a drawing and becomes real, and each product has several |
| | Too slow, people will scroll off. More going on, more colours | 37 seconds. The ground changes on every landing, and the slowest section goes from 8 seconds to 6 |
| | It is an introduction to a kit that many people should use. Motion is only the medium | Each section got a line that says what the kit does: "your agent draws every shot", "It writes the music, too." |
| 2 | Is it as good as the best films you know? The agent put them side by side, and said no | The words became huge and lie on the ground. "You ask. It draws. It films. It scores." was made, the app drawn again, the slow part of the ending halved |
| 3 | The night scene looks like an advertisement for a 3D plugin | Thrown away, although it was the slowest to render. Ten minutes later a font that does what it is told stood in its place |
| 4 | The change into the mountain is weak | The A breaks into the ridge |
| 5 | Great | The sharp render |

In the same night a model gave the film before it 9 out of 10. Its owner did not want it.

## Build it again

The rendered frames come with the repository at 30 a second and 1280 wide, so the film plays as it is: `npm run demo -- press`. To render them
again, or at full size and 60 a second (`--hi`), you need Blender, uv, and the photographs listed in [CREDITS.md](../../CREDITS.md):

```sh
python tools/blender/polyhaven.py out/press/assets gingham_check oak_veneer_01 rosewood_veneer1
uv run --with pillow --with numpy --with scipy films/press/blender/disc.py
uv run --with pillow --with numpy --with scipy films/press/blender/textures.py
uv run --with opencv-python-headless films/press/cut-peak.py
uv run --with opencv-python-headless films/press/ridge.py   # the outline the A turns into
uv run --with pillow --with numpy --with fonttools --with brotli films/press/blender/ground.py   # the words on the ground
uv run --with pillow --with numpy films/press/blender/sprites.py                                 # the notes of the score
blender -b --factory-startup -P films/press/blender/soda.py -- --samples 44      # and strings, marks
python tools/blender/polyhaven.py public/press/textures studio_small_09:4k       # the room the chrome mirrors
blender -b --factory-startup -P films/press/blender/chrome.py -- --samples 112
node tools/blender/pack.mjs press soda                                           # and the others
blender -b --factory-startup -P films/press/blender/soda.py -- --pen 1 --frames 134-246   # the drawings: a flat pass,
                                                                                          # and a pen over it
uv run --with pillow --with numpy --with opencv-python-headless films/press/blender/board.py soda-pen soda 134-246
npm run fonts -- stretch press ".ACDEFIMNTYadefiklmnotu"   # the font launch's letters
npm run stills -- press soda:14,158,206 font:49,128 climb:28,112 song:42 --scale 0.5 --no-words   # and boards.py draws the storyboard from them
npm run sound -- press
npm run render -- press
```

The rendered frames take a laptop RTX 5070 about two hours, and four more at 60 frames a second.

What other films can use is in [parts](../../docs/parts.md).
