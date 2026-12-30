# /// script
# requires-python = ">=3.10"
# dependencies = ["numpy>=1.26", "scipy>=1.11", "soundfile>=0.12", "pyloudnorm>=0.1"]
# ///
"""The music of the film: eighteen seconds in F minor at 120, slow dark techno played softly. It closes a little when arms are lost and opens when the star is whole,
each over a bar. It is thinnest while one arm lies there alone, and fullest under the name. Nothing in it strikes, and there are no effects. The instruments are in tools/sound/soft.py."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[3] / 'tools' / 'sound'))
from soft import Piece

p = Piece(sys.argv[1], seed=23); E = p.E
Fm, Db, Bbm, C = (41, (56, 60, 63, 67)), (37, (56, 60, 65, 68)), (34, (58, 61, 65, 68)), (36, (55, 60, 63, 65))
p.chords([(0, *Fm), (60, *Fm), (120, *Db), (180, *Bbm), (240, *Fm), (300, *Db), (360, *Bbm), (420, *C), (480, 29, (56, 60, 63, 67, 72))])
p.open([(0, .42), (E['back1'], .55), (E['snap4'], .4), (E['keep'], .16), (E['comet'], .22), (E['whole'], .62), (E['screen'], .6), (E['cut'], .42), (E['back'], .66), (E['claim'], .6), (E['name'], 1), (p.FRAMES, .85)])
p.kick(root=43.65); p.bass((1, 2, 3), seconds=.09); p.pad(gain=-27); p.chord((3, 6, 14)); p.figure((0, None, 3, None, None, 1, None, 2), gain=-25); p.hats(gain=-27)
# the bottom leaves while there is one arm, and half of it under the promise, so that the name has all of it. A bar each way
low = p.line([(0, .85), (E['snap4'], .85), (E['keep'], .2), (E['comet'], .2), (E['whole'] + 15, 1), (E['back'] + 30, .95), (E['claim'] + 15, .5), (E['name'] - 15, .5), (E['name'] + 10, 1.15), (p.FRAMES, 1.1)])[:, None]
p.bus['kick'] *= low; p.bus['bass'] *= low
p.write(sys.argv[2])
