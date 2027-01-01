# /// script
# requires-python = ">=3.10"
# dependencies = ["numpy>=1.26", "scipy>=1.11", "soundfile>=0.12", "pyloudnorm>=0.1"]
# ///
"""The music of the film: sixteen seconds in B minor at 120, low and close, a night in which nobody has to get up. When something goes down the chord does,
and in the morning it is D major. Nothing in it strikes, and there are no effects. The instruments are in tools/sound/soft.py."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[3] / 'tools' / 'sound'))
from soft import Piece

p = Piece(sys.argv[1], seed=23); E = p.E
p.chords([(0, 35, (57, 59, 62, 66)), (E['up1'], 31, (57, 59, 62, 66)), (E['search'], 28, (55, 59, 62, 66)), (E['up2'], 31, (57, 59, 62, 66)),
          (E['checkout'], 30, (54, 57, 61, 64)), (E['page'], 35, (54, 57, 62, 66)), (E['peck'], 28, (55, 59, 62, 66)), (E['fixed'], 31, (57, 59, 62, 69)), (E['mara'], 33, (57, 59, 64, 69)),
          (E['seven'], 38, (57, 61, 66, 69)), (E['row'], 31, (57, 59, 66, 69)), (E['name'], 38, (57, 62, 66, 69, 76))])
p.open([(0, .3), (E['checkout'], .4), (E['near'], .12), (E['page'], .2), (E['fixed'], .5), (E['mara'], .3), (E['seven'], .65), (E['name'], .95), (p.FRAMES, .75)])
p.kick(root=46.2); p.bass((1, 3)); p.pad(gain=-27); p.chord((6, 14), seconds=.3); p.figure((0, None, None, 2, None, 3, None, None, 1, None, None, 2, None, None, None, None), step=1, gain=-21); p.hats(gain=-36)
p.write(sys.argv[2])
