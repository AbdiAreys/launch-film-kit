"""The headline's letters as outlines at weight 640, so that they can stand on an arm and tilt with it: films/fivefold/heavy.json.
npm run fonts -- outlines writes the regular weight only. From the kit's root:

uv run --no-project --with fonttools --with brotli python films/fivefold/heavy.py
"""
import json
import subprocess
import sys
import tempfile
from pathlib import Path

from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

ROOT = Path(__file__).resolve().parents[2]
font = instantiateVariableFont(TTFont(next((ROOT / 'public' / 'fivefold' / 'fonts').glob('*wght-normal.woff2'))), {'wght': 640})
with tempfile.TemporaryDirectory() as tmp:
    heavy = Path(tmp) / 'heavy.ttf'
    font.flavor = None
    font.save(heavy)
    subprocess.run([sys.executable, '-B', ROOT / 'tools' / 'fonts' / 'outlines.py', Path(__file__).with_name('heavy.json'), 'Lose one. two. four. Keep Always up. €0123456789', heavy], check=True)
print({k: v['w'] for k, v in json.loads(Path(__file__).with_name('heavy.json').read_text()).items()})
