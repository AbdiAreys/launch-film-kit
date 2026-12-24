# /// script
# requires-python = ">=3.10"
# dependencies = ["faster-whisper>=1.1", "numpy>=1.26"]
# ///
"""When is each word said? Listens on this computer (Whisper small, MIT). voice.mjs calls this; it is not a command.
Reads a list of {id, file, text} and writes {id: [{text, start, end}]} over it. The text is a hint for how names are spelled."""
import json
import subprocess
import sys

import numpy as np
from faster_whisper import WhisperModel

path = sys.argv[1]
jobs = json.load(open(path, encoding='utf-8'))
model = WhisperModel('small', device='cpu', compute_type='int8')
out = {}
for j in jobs:
    # ffmpeg reads the file: the reader inside faster-whisper breaks with some versions of its own library
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', j['file'], '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    found, _ = model.transcribe(np.frombuffer(raw, np.float32), word_timestamps=True, initial_prompt=j['text'], beam_size=5, condition_on_previous_text=False)
    out[j['id']] = [dict(text=w.word.strip(), start=round(w.start, 3), end=round(w.end, 3)) for s in found for w in s.words]
json.dump(out, open(path, 'w', encoding='utf-8'))
