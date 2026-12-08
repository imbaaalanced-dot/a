#!/usr/bin/env python3
"""Remove hot-pink chroma-key residue from dist/assets/hero/marcel-walk-v5b.webp.

Beta #330 P0 gate (tests/hero-art-magenta-gate.test.py) flags visible pixels with
alpha > 16, r > 180, b > 120, g < 90 in runtime-referenced hero art. PR #549
(v5b-walk-20261207) reintroduced 7 such pixels on the red garment. Each flagged
pixel is replaced by the median RGB of its non-flagged opaque neighbours, keeping
its alpha; the sheet is re-saved as lossless WebP so every other pixel stays
bit-exact. Run: python3 tools/fix-marcel-walk-v5b-magenta.py
"""
import statistics
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
TARGET = ROOT / "dist/assets/hero/marcel-walk-v5b.webp"


def is_hot(px):
    r, g, b, a = px
    return a > 16 and r > 180 and b > 120 and g < 90


def main():
    with Image.open(TARGET) as image:
        image.load()
        assert image.mode == "RGBA", f"expected RGBA, got {image.mode}"
        fixed = image.copy()
    pixels = fixed.load()
    width, height = fixed.size
    hot = [
        (x, y)
        for y in range(height)
        for x in range(width)
        if is_hot(pixels[x, y])
    ]
    for x, y in hot:
        neighbours = [
            pixels[x + dx, y + dy]
            for dy in (-1, 0, 1)
            for dx in (-1, 0, 1)
            if (dx or dy)
            and 0 <= x + dx < width
            and 0 <= y + dy < height
            and not is_hot(pixels[x + dx, y + dy])
            and pixels[x + dx, y + dy][3] > 16
        ]
        assert neighbours, f"no clean opaque neighbour at {x},{y}"
        r = statistics.median(p[0] for p in neighbours)
        g = statistics.median(p[1] for p in neighbours)
        b = statistics.median(p[2] for p in neighbours)
        pixels[x, y] = (int(r), int(g), int(b), pixels[x, y][3])
    fixed.save(TARGET, format="WEBP", lossless=True, method=6)
    print(f"fixed {len(hot)} hot-pink pixels in {TARGET.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
