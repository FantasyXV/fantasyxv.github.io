"""Recreate the two mel plots from the public audio. No model files required."""
from pathlib import Path
import json

import librosa
import numpy as np
import soundfile as sf

x, sr = sf.read(Path("public/media/pinyin/books.wav"), dtype="float32")
assert sr == 16000 and x.shape == (68000,)

# Offsets from the alignment pass in the original project, including a
# 10 ms margin. Only the first 26 frames are drawn. The CNN sees 44.
plots = []
for start, end in [(12029, 16198), (34000 + 11708, 34000 + 16198)]:
    chunk = librosa.resample(x[start:end], orig_sr=sr, target_sr=22050)
    spectrum = librosa.feature.melspectrogram(
        y=np.pad(chunk, (0, 22050 - len(chunk))), sr=22050, n_mels=128, hop_length=256
    )
    db = librosa.power_to_db(spectrum, ref=np.max)
    plots.append((1.0 + db[::-1, :26] / 80).clip(0, 1).round(5).ravel().tolist())
print(json.dumps(plots))
