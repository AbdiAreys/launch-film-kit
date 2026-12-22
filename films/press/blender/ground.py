"""The words that are painted on the ground, as masks: white where there is ink.
uv run --with pillow --with numpy --with fonttools --with brotli films/press/blender/ground.py"""
import os

from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from PIL import Image, ImageDraw, ImageFont

OUT, F = "public/press/textures/", "out/press/fonts/voice-800.ttf"
if not os.path.exists(F):
    os.makedirs("out/press/fonts", exist_ok=True)
    f = TTFont("public/press/fonts/bricolage-grotesque-latin-opsz-normal.woff2")
    f.flavor = None
    want = {"wght": 800, "opsz": 96, "wdth": 100}
    instantiateVariableFont(f, {x.axisTag: want[x.axisTag] for x in f["fvar"].axes}).save(F)


def line(d, x, y, text, size, tight=-0.04):
    """One line, set letter by letter so that it can be tight. Gives back where it ends."""
    fnt = ImageFont.truetype(F, size)
    for i, ch in enumerate(text):
        d.text((x, y), ch, font=fnt, fill=255, anchor="ls")
        pair = text[i:i + 2]
        x += (fnt.getlength(pair) - fnt.getlength(pair[1:]) if len(pair) == 2 else fnt.getlength(ch)) + tight * size
    return x


def page(name, rows, size, x, y, lead):
    im = Image.new("L", (3840, 2160))
    d = ImageDraw.Draw(im)
    for i, row in enumerate(rows):
        print(name, row, round(line(d, x, y + i * lead, row, size) / 2))
    im.save(f"{OUT}ground-{name}.png")


page("made", ["I made", "a soda."], 545, 96, 1000, 535)
page("film", ["Make me", "a launch", "film."], 415, 96, 830, 408)

# the whole ground, one sentence over and over: as wide as one sentence, so that it can run round for ever
size = 1000
w = round(line(ImageDraw.Draw(Image.new("L", (9, 9))), 0, 0, "Whatever you made.", size) + 0.30 * size)
im = Image.new("L", (w, 1000))
line(ImageDraw.Draw(im), 0.1 * size, 760, "Whatever you made.", size)
im.save(OUT + "ground-whatever.png")
print("whatever", im.size)
