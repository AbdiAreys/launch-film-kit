"""faces.py <photo> ...: how many human faces each photo shows, as JSON on one line: {"path": 2, ...}

A licence covers the picture and says little about the person in it, so a photo with a face in it needs a second look before it
goes in a film (docs/06-photos.md#people). `photos -- sheet` and `get` and `npm run check` all ask this file.

The detector is YuNet, 230 KB, run by OpenCV on this computer (tools/photos/yunet, MIT licence).
"""
import json
import os
import sys

os.environ.setdefault("OPENCV_LOG_LEVEL", "ERROR")
import cv2  # noqa: E402
import numpy as np  # noqa: E402

MODEL = os.path.join(os.path.dirname(os.path.abspath(__file__)), "yunet", "face_detection_yunet_2023mar.onnx")
SURE = 0.8


def read(src):
    """A path or the bytes of a picture, as BGR. A cut-out goes on grey."""
    data = np.frombuffer(src, np.uint8) if isinstance(src, (bytes, bytearray)) else np.fromfile(src, np.uint8)
    im = cv2.imdecode(data, cv2.IMREAD_UNCHANGED)
    if im is None:
        raise ValueError("not a picture OpenCV can read")
    if im.dtype != np.uint8:
        im = (im / 257).astype(np.uint8)
    if im.ndim == 2:
        return cv2.cvtColor(im, cv2.COLOR_GRAY2BGR)
    if im.shape[2] == 4:
        a = im[:, :, 3:] / 255.0
        return (im[:, :, :3] * a + 128 * (1 - a)).astype(np.uint8)
    return im


def faces(src):
    """The most faces seen at any of three sizes (a portrait needs a small copy, a crowd a large one), or lying on their side."""
    im = read(src)
    most = 0
    for side in (320, 640, 1280):
        k = side / max(im.shape[:2])
        if k > 1.5 and side > 320:
            continue
        small = cv2.resize(im, (max(16, round(im.shape[1] * k)), max(16, round(im.shape[0] * k))), interpolation=cv2.INTER_AREA)
        for turn in (None, cv2.ROTATE_90_CLOCKWISE, cv2.ROTATE_90_COUNTERCLOCKWISE) if side == 640 or k > 1 else (None,):
            view = small if turn is None else cv2.rotate(small, turn)
            net = cv2.FaceDetectorYN.create(MODEL, "", (view.shape[1], view.shape[0]), SURE)
            _, found = net.detect(view)
            most = max(most, 0 if found is None else len(found))
    return most


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    print(json.dumps({p: faces(p) for p in sys.argv[1:]}, ensure_ascii=True))
