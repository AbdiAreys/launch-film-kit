# /// script
# requires-python = ">=3.10"
# dependencies = ["fonttools>=4.50", "brotli"]
# ///
"""The letters of "both" and "Paloma" as outlines. As tools/fonts/outlines.py, but at one weight of the film's own font and four times as fine: "both" is as large as the frame, and a curve of six pieces shows.
uv run films/paloma/type/fine.py"""
import json
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

KIT = Path(__file__).resolve().parents[3]
src = (KIT / 'tools/fonts/outlines.py').read_text(encoding='utf8').split('\nif __name__')[0]
src = src.replace('STEP = 0.05', 'STEP = 0.02').replace('range(1, 7)', 'range(1, 25)').replace('k / 6, 1 - k / 6', 'k / 24, 1 - k / 24').replace('round(v / em * 1000)', 'round(v / em * 1000, 1)')
box = {'__name__': 'outlines'}
exec(src, box)
font = instantiateVariableFont(TTFont(KIT / 'public/paloma/fonts/host-grotesk-latin-wght-normal.woff2'), {'wght': 640})
(KIT / 'films/paloma/outlines.json').write_text(json.dumps({ch: box['outlines'](font, ch) for ch in sorted(set('bothPaloma'))}, separators=(',', ':')))
