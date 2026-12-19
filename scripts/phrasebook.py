"""Optional. Synthesize the 96 references and 4 held-out booth examples offline.

Set KOKORO_SOURCE to a local onnx-community/Kokoro-82M-v1.1-zh-ONNX
checkout at 6cc0f0d2ebe369a68b0df87c2b65c1af8c0ac3e3. Only the CPU
model, tokenizer and 16 voice styles below are needed. This script never
reads a microphone or downloads data. Run npm run phrasebook afterwards.
"""
import json
import os
from pathlib import Path

import numpy as np
import onnxruntime as ort
import soundfile as sf
from scipy.signal import resample_poly

root = Path(os.environ["KOKORO_SOURCE"])
out = Path(os.getenv("PHRASE_SAMPLES", ".review/phrases"))
out.mkdir(parents=True, exist_ok=True)

# Kokoro phonemes. The four altered readings change just one consonant
# or syllable ending. Tone sandhi on the first two third tones is intended.
readings = {
    "ticket": "我3/要4/ㄇㄞ3/ㄆ要4.",
    "mandarin": "我2/ㄒ阳3/ㄒ月2/ㄓ中1文2.",
    "lunch": "我2/ㄒ阳3/ㄔ十1/ㄈㄢ4.",
    "book": "我2/ㄒ阳3/ㄎㄢ4/ㄕㄨ1.",
    "biao": "我3/要4/ㄇㄞ3/ㄅ要4.",
    "china": "我2/ㄒ阳3/ㄒ月2/ㄗ中1文2.",
    "fun": "我2/ㄒ阳3/ㄔ十1/ㄈㄤ4.",
    "su": "我2/ㄒ阳3/ㄎㄢ4/ㄙㄨ1.",
}
held_out = {"ticket": "zm_025", "mandarin": "zf_017", "lunch": "zm_020", "book": "zf_018"}
voices = ["zf_%03d" % i for i in range(1, 7)] + ["zm_%03d" % i for i in range(9, 15)]
vocab = json.loads((root / "tokenizer.json").read_text(encoding="utf8"))["model"]["vocab"]
# The vocoder uses random noise. Keep the sequence of renders stable.
ort.set_seed(604)
options = ort.SessionOptions()
options.intra_op_num_threads = 2
options.inter_op_num_threads = 1
session = ort.InferenceSession(str(root / "onnx/model.onnx"), sess_options=options,
                               providers=["CPUExecutionProvider"])
sequence, style, speed = [tensor.name for tensor in session.get_inputs()]


def render(voice, key):
    styles = np.fromfile(root / "voices" / (voice + ".bin"), dtype="<f4").reshape(-1, 256)
    ids = [vocab[c] for c in readings[key]]
    inputs = {
        sequence: np.array([[0, *ids, 0]], dtype=np.int64),
        style: styles[len(ids)-1].reshape(1, 256),
        speed: np.array([0.9], dtype=np.float32),
    }
    speech = session.run(None, inputs)[0].ravel()
    pcm = resample_poly(speech, 2, 3)
    sf.write(out / f"{voice}-{key}.wav", pcm * 0.86 / np.max(np.abs(pcm)),
             16000, subtype="PCM_16")


for voice in voices:
    for key in readings:
        render(voice, key)
for key, voice in held_out.items():
    render(voice, key)
print("Generated 100 synthetic recordings in", out)
