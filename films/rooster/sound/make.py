# /// script
# requires-python = ">=3.10"
# dependencies = ["numpy>=1.26", "scipy>=1.11", "soundfile>=0.12", "pyloudnorm>=0.1"]
# ///
"""The music of the film: fourteen seconds in A minor at 120 that open like a morning, from one low chord to the wide one under the name.
Nothing in it strikes, and there are no effects. The instruments are in tools/sound/soft.py."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[3] / 'tools' / 'sound'))
from soft import Piece

p = Piece(sys.argv[1], seed=23); E = p.E
p.chords([(0, 33, (55, 60, 64, 67)), (E['crow3'], 29, (57, 60, 64, 67)), (E['swallow'], 38, (57, 60, 65, 69)), (E['flood'], 40, (59, 62, 64, 67)), (E['osaka'], 33, (55, 60, 64, 67)),
          (E['lyon'], 29, (57, 60, 64, 67)), (E['name'], 36, (55, 59, 64, 67, 74))])
p.open([(0, .3), (E['flood'], .55), (E['osaka'], .5), (E['name'], 1), (p.FRAMES, .8)])
p.kick(root=41.2); p.bass((1, 2), seconds=.14); p.pad(gain=-26); p.chord((2, 8, 14), seconds=.24); p.figure((3, None, 1, None, 2, None, 0, None), step=1, gain=-22); p.hats(gain=-36)
p.write(sys.argv[2])
