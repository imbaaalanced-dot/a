"""Materialize the 2026-12-07 walk refresh (trigger re-arm). Marcel walk refresh from staged base64 payloads.

Decodes tools/marcel-walk-refresh-20261207/staged/*.png.b64 into
source-art/hero/walk-v5/marcel/{down,up,left,right}/{00,01,02}.png and verifies
the walk-atlas contract before anything is written: RGBA 256x256 frames,
alpha bounding boxes pinned to the approved production run, safe cell margins
(>= 2 px) and zero chroma-key magenta residue.
"""
import base64
from io import BytesIO
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
STAGED = ROOT / "tools/marcel-walk-refresh-20261207/staged"
TARGET = ROOT / "source-art/hero/walk-v5/marcel"
CELL = 256

# (x0, y0, x1, y1) alpha>=32 bounding boxes of the approved 2026-12-07 frames
EXPECTED_BBOX = {
    ("down", "00"): (75, 7, 220, 250),
    ("down", "01"): (62, 7, 189, 249),
    ("down", "02"): (38, 7, 174, 249),
    ("up", "00"): (81, 6, 216, 245),
    ("up", "01"): (53, 6, 199, 244),
    ("up", "02"): (41, 6, 174, 245),
    ("left", "00"): (46, 6, 230, 239),
    ("left", "01"): (36, 5, 181, 237),
    ("left", "02"): (7, 6, 201, 240),
    ("right", "00"): (44, 8, 241, 245),
    ("right", "01"): (42, 7, 209, 239),
    ("right", "02"): (8, 6, 203, 242),
}


def magenta_pixels(frame):
    count = 0
    px = frame.load()
    for y in range(frame.size[1]):
        for x in range(frame.size[0]):
            r, g, b, a = px[x, y]
            if a >= 32 and r > 200 and b > 200 and g < 90:
                count += 1
    return count


def main():
    for (direction, index), expected in EXPECTED_BBOX.items():
        staged = STAGED / (direction + "-" + index + ".png.b64")
        raw = base64.b64decode(staged.read_text(encoding="utf-8").strip())
        frame = Image.open(BytesIO(raw))
        frame.load()
        if frame.mode != "RGBA" or frame.size != (CELL, CELL):
            raise ValueError((str(staged), frame.mode, frame.size, "expected RGBA 256x256"))
        alpha = frame.getchannel("A")
        bbox = alpha.point(lambda a: 255 if a >= 32 else 0).getbbox()
        if bbox != expected:
            raise ValueError((str(staged), bbox, expected, "alpha bbox drift"))
        if min(bbox[0], bbox[1], CELL - bbox[2], CELL - bbox[3]) < 2:
            raise ValueError((str(staged), bbox, "unsafe cell margin"))
        if magenta_pixels(frame):
            raise ValueError((str(staged), "chroma-key magenta residue"))
        destination = TARGET / direction / (index + ".png")
        destination.parent.mkdir(parents=True, exist_ok=True)
        frame.save(destination, "PNG")
        print("materialized", destination.relative_to(ROOT))


if __name__ == "__main__":
    main()