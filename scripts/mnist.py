"""Rebuild the browser network. This is a new training run for the website.

python scripts/mnist.py path/to/mnist_png.zip
python scripts/mnist.py path/to/mnist_png.zip --check

Uses NumPy 1.26.4, OpenCV 4.11.0, and the standard MNIST split in the
mnist_png/{training,testing}/{label}/{index}.png layout. No framework,
pretrained model, or downloaded code. No training examples are shipped.
"""

import argparse
import os
import re
from pathlib import Path
from zipfile import ZipFile

for variable in ("OPENBLAS_NUM_THREADS", "MKL_NUM_THREADS", "OMP_NUM_THREADS"):
    os.environ[variable] = "1"

import cv2
import numpy as np

cv2.setNumThreads(1)
MODEL = Path(__file__).resolve().parents[1] / "public/models/digits.bin"
SHAPE = (784, 128, 10)
EPOCHS = 34
BATCH = 128
SEED = 1230


def load(archive, name, size):
    images = np.empty((size, 28, 28), dtype=np.uint8)
    labels = np.full(size, -1, dtype=np.int8)
    pattern = re.compile(rf"mnist_png/{name}/([0-9])/([0-9]{{1,5}})\.png")
    with ZipFile(archive) as files:
        for entry in files.infolist():
            match = pattern.fullmatch(entry.filename)
            if not match:
                continue
            label, index = map(int, match.groups())
            if index >= size or labels[index] != -1 or entry.file_size > 4096:
                raise ValueError(entry.filename)
            raw = files.read(entry)
            if raw[:24] != b"\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR" + b"\x00\x00\x00\x1c" * 2:
                raise ValueError(entry.filename)
            image = cv2.imdecode(np.frombuffer(raw, np.uint8), cv2.IMREAD_GRAYSCALE)
            if image is None or image.shape != (28, 28):
                raise ValueError(entry.filename)
            labels[index], images[index] = label, image
    if np.min(labels) < 0 or np.unique(labels).size != 10:
        raise ValueError(f"Expected {size} indexed digits in {name}")
    return images, labels


def scale(batch):
    return batch.reshape(-1, 784).astype(np.float32) / 255


def variations(images, rng):
    # Draw a fresh slant, small rotation, translation and stroke width.
    n = len(images)
    angle, shear, dx, dy, width, mix = rng.uniform(-1, 1, (6, n)).astype(np.float32)
    c, s = np.cos(angle * 0.21), np.sin(angle * 0.21)
    a, b = s + shear * 0.18, c * (1 + width * 0.095)
    transforms = np.stack((b, a, 13.5 * (1 - a - b) + dx * 1.45,
                           -s, c, 13.5 * (1 + s - c) + dy * 1.45), axis=1)
    kernel = cv2.getStructuringElement(cv2.MORPH_CROSS, (3, 3))
    for image, matrix, amount in zip(images, transforms.reshape(-1, 2, 3), mix):
        if abs(amount) < 0.17:
            continue
        image[:] = cv2.warpAffine(image, matrix, (28, 28))
        if abs(amount) > 0.68:
            op = cv2.dilate if amount > 0 else cv2.erode
            alpha = (abs(amount) - 0.68) * (2.8 if amount > 0 else 1.3)
            image[:] = cv2.addWeighted(image, 1 - alpha, op(image, kernel), alpha, 0)
    return scale(images)


def forward(x, w1, b1, w2, b2):
    # A large negative preactivation saturates sigmoid at zero. Mask
    # those entries before exp so single-precision intermediates stay finite.
    exponent = -(x @ w1 + b1)
    tail = exponent > np.log(np.finfo(np.float32).max)
    exponent[tail] = 0
    hidden = 1 / (1 + np.exp(exponent))
    hidden[tail] = 0
    logits = hidden @ w2 + b2
    probs = np.exp(logits - logits.max(axis=1, keepdims=True))
    return hidden, probs / probs.sum(axis=1, keepdims=True)


def train(images, labels):
    rng = np.random.default_rng(SEED)
    params = []
    for inputs, outputs in zip(SHAPE, SHAPE[1:]):
        w = rng.normal(0, np.sqrt(2 / (inputs + outputs)), (inputs, outputs))
        params.extend((w.astype(np.float32), np.zeros(outputs, dtype=np.float32)))
    m = [np.zeros_like(p) for p in params]
    v = [np.zeros_like(p) for p in params]
    steps = 0
    for epoch in range(EPOCHS):
        order = rng.permutation(len(labels))
        correct = 0
        lr = 0.00032 + 0.0038 * (1 + np.cos(np.pi * epoch / (EPOCHS - 1))) / 2
        for start in range(0, len(labels), BATCH):
            ix = order[start:start + BATCH]
            x = variations(images[ix], rng)
            hidden, probabilities = forward(x, *params)
            correct += np.count_nonzero(probabilities.argmax(1) == labels[ix])
            # Cross-entropy through softmax, followed by the sigmoid derivative.
            dy = probabilities
            dy[np.arange(len(ix)), labels[ix]] -= 1
            dy /= len(ix)
            dh = (dy @ params[2].T) * hidden * (1 - hidden)
            gradients = (x.T @ dh, dh.sum(0), hidden.T @ dy, dy.sum(0))
            steps += 1
            for p, g, first, second in zip(params, gradients, m, v):
                first *= 0.9
                first += 0.1 * g
                second *= 0.999
                second += 0.001 * g * g
                p -= lr * (first / (1 - 0.9**steps)) / (np.sqrt(second / (1 - 0.999**steps)) + 1e-8)
        print(f"{epoch+1:2d}/{EPOCHS} · augmented training batch accuracy {correct/len(labels):.3%}", flush=True)
    return params


def export(params, target):
    target.parent.mkdir(exist_ok=True)
    with target.open("wb") as f:
        f.write(b"KTD1")
        for weights, bias in (params[:2], params[2:]):
            factor = np.max(np.abs(weights), axis=0) / 127
            f.write(factor.astype("<f4").tobytes())
            f.write(bias.astype("<f4").tobytes())
            f.write(np.rint(weights.T / factor[:, None]).astype("i1").tobytes())


def unpack(path):
    layers = []
    with path.open("rb") as f:
        if f.read(4) != b"KTD1":
            raise ValueError(path)
        for i, o in zip(SHAPE, SHAPE[1:]):
            factors = np.frombuffer(f.read(o * 4), "<f4")
            bias = np.frombuffer(f.read(o * 4), "<f4")
            q = np.frombuffer(f.read(i * o), "i1").reshape(o, i)
            layers.extend((q.T * factors, bias))
        if f.read(1):
            raise ValueError(path)
    return layers


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("archive", type=Path)
    cli.add_argument("--check", action="store_true", help="evaluate only")
    args = cli.parse_args()
    if not args.check:
        export(train(*load(args.archive, "training", 60000)), MODEL)
    # The held-out split is never used for training or model selection.
    network = unpack(MODEL)
    images, labels = load(args.archive, "testing", 10000)
    predictions = forward(scale(images), *network)[1].argmax(1)
    print(f"Website model · {np.count_nonzero(predictions == labels)} / {len(labels)}")
    print("Rows: actual digit. Columns: prediction.")
    print(np.bincount(labels * 10 + predictions, minlength=100).reshape(10, 10))
