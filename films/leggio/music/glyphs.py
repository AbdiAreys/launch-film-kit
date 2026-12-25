# /// script
# requires-python = ">=3.10"
# dependencies = ["fonttools", "brotli"]
# ///
"""The few signs of music that are too good to draw by hand, taken as outlines from Noto Music (OFL-1.1) and written to glyphs.ts.
The font itself never goes into the film.

  uv run films/leggio/music/glyphs.py noto-music-music-400-normal.woff2      (from @fontsource/noto-music 5.3.2)

One unit is one space of the stave. y runs down, 0 is the top line and 4 the bottom one; a head and an accidental are centred on y = 0.
"""
import sys
from pathlib import Path

from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont

SPACE = 250  # font units
ON_STAVE = {'treble': 0x1D11E, 'alto': 0x1D121, 'bass': 0x1D122, 'quarterRest': 0x1D13D}
CENTRED = {'head': 0x1D158, 'half': 0x1D157, 'whole': 0x1D15D, 'sharp': 0x266F, 'natural': 0x266E}

font = TTFont(sys.argv[1])
glyphs, names = font.getGlyphSet(), font.getBestCmap()
out = {}
for name, code in {**ON_STAVE, **CENTRED}.items():
    glyph = glyphs[names[code]]
    bounds = BoundsPen(glyphs)
    glyph.draw(bounds)
    x0, y0, x1, y1 = bounds.bounds
    drop = 4 if name in ON_STAVE else (y0 + y1) / 2 / SPACE
    pen = SVGPathPen(glyphs, ntos=lambda v: f'{v:.3f}'.rstrip('0').rstrip('.'))
    glyph.draw(TransformPen(pen, (1 / SPACE, 0, 0, -1 / SPACE, -x0 / SPACE, drop)))
    out[name] = (pen.getCommands(), round((x1 - x0) / SPACE, 3))

lines = [f"  {n}: {{w: {w}, d: '{d}'}}," for n, (d, w) in out.items()]
Path(__file__).with_name('glyphs.ts').write_text(
    '// Written by glyphs.py from Noto Music, OFL-1.1. One unit is one space of the stave.\nexport const GLYPH = {\n' + '\n'.join(lines) + '\n} as const;\n',
    encoding='utf-8', newline='\n')
