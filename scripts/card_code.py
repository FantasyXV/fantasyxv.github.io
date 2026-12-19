"""Offline QR matrices for the contact prints and a check of the finished prints."""

import sys

import cv2

url = sys.argv[1]
if len(sys.argv) == 2:
    settings = cv2.QRCodeEncoder_Params()
    # A short, direct URL fits in 25 modules, even for the Chinese edition.
    settings.correction_level = cv2.QRCodeEncoder_CORRECT_LEVEL_L
    code = cv2.QRCodeEncoder_create(settings).encode(url)
    for row in code:
        print("".join("1" if pixel == 0 else "0" for pixel in row))
else:
    import numpy as np

    image = cv2.imdecode(np.frombuffer(sys.stdin.buffer.read(), np.uint8), cv2.IMREAD_GRAYSCALE)
    decoded, _, _ = cv2.QRCodeDetector().detectAndDecode(image)
    if decoded != url:
        raise ValueError(f"Unable to read {url} at {image.shape[1]} px")
    print(f"Verified {url} at {image.shape[1]} px")
