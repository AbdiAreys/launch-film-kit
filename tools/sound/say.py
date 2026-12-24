# /// script
# requires-python = ">=3.10,<3.13"
# dependencies = ["kokoro>=0.9.4", "soundfile>=0.12", "numpy>=1.26", "torch>=2.4,<2.9", "pip"]
# ///
"""Speak lines on this computer with Kokoro-82M (open weights, Apache-2.0). voice.mjs calls this; it is not a command.
The first run downloads the model, about 330 MB. It runs on a processor: a line takes a few seconds. torch is held below 2.9
because a part Kokoro needs calls torch.jit.script, which newer versions no longer have."""
import json
import sys

import numpy as np
import soundfile as sf
from kokoro import KPipeline

job = json.load(open(sys.argv[1], encoding='utf-8'))
speak = KPipeline(lang_code=job['voice'][0], repo_id='hexgrad/Kokoro-82M')
for line in job['lines']:
    parts = [np.asarray(r.audio) for r in speak(line['text'], voice=job['voice'], speed=job['speed'])]
    sf.write(line['out'], np.concatenate(parts), 24000)
    print(f"{line['id']}: {sum(map(len, parts)) / 24000:.1f} s")
