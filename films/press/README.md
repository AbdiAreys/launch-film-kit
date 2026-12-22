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
