# /// script
# requires-python = ">=3.10"
# dependencies = ["numpy>=1.26", "scipy>=1.11", "pillow>=10"]
# ///
"""One picture that shows whether every effect sits on its frame: uv run tools/sound/marks.py <film>

Reads out/<film>/mix.wav, out/<film>/sound/foley-bus.wav and cues-placed.json, all from mix.py. Writes out/<film>/sound/marks.png:
the finished mix over the beats, the effects alone under it with a line where each belongs, and each effect from close by, half a
second of it, with a thin line for every frame of the film and a thick one for the frame it belongs to.
"""
import json
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont

from audio import REPO, SR, decode

if len(sys.argv) != 2 or sys.argv[1].startswith('-'):
    sys.exit(__doc__)
out = REPO / 'out' / sys.argv[1]
film = json.loads((out / 'events.json').read_text(encoding='utf-8'))
placed = json.loads((out / 'sound' / 'cues-placed.json').read_text(encoding='utf-8'))
mix, fx = decode(out / 'mix.wav', 1), decode(out / 'sound' / 'foley-bus.wav', 1)
cues, fps, n = placed['cues'], film['fps'], len(mix)

W, PAD, COLS = 2000, 40, 5
CELL, TALL = (W - 2 * PAD) // COLS, 190
H = 560 + TALL * -(-len(cues) // COLS) + PAD
BACK, PANEL, DIM, INK, WAVE, FX, MARK = '#101114', '#191B20', '#33363E', '#ECEAE4', '#7F8796', '#F2A65A', '#5CC8FF'
img = Image.new('RGB', (W, H), BACK)
d = ImageDraw.Draw(img)
font = ImageFont.load_default(17)
small = ImageFont.load_default(14)


def wave(x, box, color, top=None):
    """Lowest and highest sample of every pixel column."""
    x0, y0, x1, y1 = box
    top, mid, half = top or max(1e-6, np.abs(x).max()), (y0 + y1) / 2, (y1 - y0) / 2 - 4
    edges = np.linspace(0, len(x), x1 - x0 + 1).astype(int)
    for i, (a, b) in enumerate(zip(edges, edges[1:])):
        s = x[a:max(b, a + 1)]
        d.line([(x0 + i, mid - s.max() / top * half), (x0 + i, mid - s.min() / top * half)], fill=color)


px = lambda s: PAD + s * SR / n * (W - 2 * PAD)
m = placed['masters']['mix']
d.text((PAD, 14), f"{film['film']}: {m['lufs']:.1f} LUFS, true peak {m['true_peak']:.1f} dBTP, {len(cues)} effects", fill=INK, font=font)
for y0, y1, x, color, label in ((50, 250, mix, WAVE, 'the mix, with the bars'), (262, 420, fx, FX, 'the effects alone')):
    d.rectangle([PAD, y0, W - PAD, y1], fill=PANEL)
    for b in range(int(film['bars']) + 1):  # a film may end inside a bar
        d.line([(px(b * film['bar_frames'] / fps), y0), (px(b * film['bar_frames'] / fps), y1)], fill=DIM)
    wave(x, (PAD, y0, W - PAD, y1), color)
    d.text((PAD + 8, y0 + 6), label, fill=INK, font=small)
for i, c in enumerate(cues):
    d.line([(px(c['at']), 262), (px(c['at']), 440)], fill=MARK)
    d.text((px(c['at']), 444 + 17 * (i % 4)), c['event'].split('.', 1)[-1], fill=MARK, font=small, anchor='ma')
for i, c in enumerate(cues):
    x0, y0 = PAD + (i % COLS) * CELL, 545 + (i // COLS) * TALL
    box = (x0, y0, x0 + CELL - 12, y0 + TALL - 14)
    d.rectangle(box, fill=PANEL)
    a = int((c['at'] - 0.25) * SR)
    x = fx[max(0, a):a + SR // 2]
    x = np.concatenate([np.zeros(max(0, -a)), x, np.zeros(max(0, SR // 2 - len(x) - max(0, -a)))])
    wide = box[2] - box[0]
    for k in range(-7, 8):
        s = box[0] + wide * (0.5 + 2 * k / fps)
        d.line([(s, y0 + 26), (s, box[3])], fill=MARK if k == 0 else DIM, width=3 if k == 0 else 1)
    wave(x, (box[0], y0 + 26, box[2], box[3]), FX)
    d.text((x0 + 8, y0 + 5), f"{c['event'].split('.', 1)[-1]}  {c['sound'].rsplit('.', 1)[0]}  {c['level_db']:.0f} dB  {c['error_frames']:+.1f} frames", fill=INK, font=small)
img.save(out / 'sound' / 'marks.png')
print(f"{(out / 'sound' / 'marks.png').relative_to(REPO).as_posix()}: every effect from close by, with the frame it belongs to")
