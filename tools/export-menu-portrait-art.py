#!/usr/bin/env python3
"""Export the generated v0.95 artwork masters to small local runtime WebPs."""
import argparse
from pathlib import Path
from PIL import Image, ImageOps

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("landscape", type=Path)
parser.add_argument("icons", type=Path)
parser.add_argument("materials", type=Path)
args = parser.parse_args()
dist = Path(__file__).resolve().parents[1] / "dist"
target = dist / "assets/menu/portrait-v095"
target.mkdir(parents=True, exist_ok=True)
resample = Image.Resampling.LANCZOS

with Image.open(args.landscape) as source:
    image = ImageOps.fit(source.convert("RGB"), (720, 1080), resample)
    image.save(target / "ruhr-valley.webp", quality=78, method=6)

with Image.open(args.icons) as source:
    atlas = source.convert("RGBA")
    if atlas.getchannel("A").getextrema() != (0, 255):
        raise ValueError("The icon source must have native transparency")
    for j, name in enumerate(("icon-map", "icon-inventory", "icon-chronicle", "icon-heroes", "icon-ansturm", "lion")):
        x, y = j % 3, j // 3
        cell = atlas.crop((x * atlas.width//3, y * atlas.height//2,
                           (x+1)*atlas.width//3, (y+1)*atlas.height//2))
        alpha = cell.getchannel("A").point(lambda a: 0 if a < 12 else a)
        cell.putalpha(alpha)
        bounds = alpha.point(lambda a: 255 if a >= 96 else 0).getbbox()
        if bounds is None:
            raise ValueError(f"{name}: no opaque art")
        cell = cell.crop(bounds)
        cell.thumbnail((106, 106), resample)
        icon = Image.new("RGBA", (112, 112))
        icon.paste(cell, ((112-cell.width)//2, (112-cell.height)//2))
        icon.save(target / f"{name}.webp", quality=86, method=6, exact=True)

with Image.open(args.materials) as source:
    atlas = source.convert("RGB")
    for row, name in enumerate(("slate", "green-leather")):
        band = atlas.crop((0, row*atlas.height//2+16, atlas.width, (row+1)*atlas.height//2-16))
        texture = ImageOps.fit(band, (320, 160), resample)
        mirrored = Image.new("RGB", (640, 320))
        mirrored.paste(texture,(0,0))
        mirrored.paste(ImageOps.mirror(texture),(320,0))
        mirrored.paste(ImageOps.flip(texture),(0,160))
        mirrored.paste(ImageOps.flip(ImageOps.mirror(texture)),(320,160))
        mirrored.resize((320,160), resample).save(target / f"{name}.webp", quality=78, method=6)

for level, path in enumerate(sorted((dist / "assets/menu/level-gallery").glob("level-*.webp")), start=1):
    with Image.open(path) as source:
        ImageOps.fit(source.convert("RGB"), (144, 144), resample).save(target / f"chapter-{level}.webp", quality=79, method=6)
