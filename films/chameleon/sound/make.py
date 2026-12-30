# /// script
# requires-python = ">=3.10"
# dependencies = ["numpy>=1.26", "scipy>=1.11", "soundfile>=0.12", "pyloudnorm>=0.1"]
# ///
"""The music of the film: ten seconds in D minor at 120, warm and slow under quick pictures. Each time the skin turns, the chord does.
Nothing in it strikes, and there are no effects. The instruments are in tools/sound/soft.py."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[3] / 'tools' / 'sound'))
from soft import Piece

p = Piece(sys.argv[1], seed=11); E = p.E
p.chords([(0, 38, (57, 60, 65, 69)), (E['blue'], 34, (57, 62, 65, 69)), (E['gold'], 31, (58, 62, 65, 70)), (E['call'], 36, (55, 62, 64, 69)), (E['oui'], 38, (57, 60, 65, 69)),
          (E['step'], 34, (57, 62, 65, 69)), (E['cette'], 31, (58, 62, 65, 70)), (E['essa'], 36, (58, 62, 64, 67)), (E['name'], 41, (57, 60, 64, 67, 72))])
p.open([(0, .45), (E['call'], .6), (E['step'], .5), (E['name'], .95), (p.FRAMES, .8)])
p.kick(root=36.7); p.bass((2, 3)); p.pad(); p.chord((3, 6, 11)); p.figure((0, 2, 1, None, 3, 2, None, 1)); p.hats()
p.write(sys.argv[2])
