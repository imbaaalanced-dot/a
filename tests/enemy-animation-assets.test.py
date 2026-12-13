"""Decode the actual runtime atlas and validate all 84 isolated frame cells."""
from pathlib import Path
from PIL import Image
import json

assets=Path(__file__).resolve().parents[1]/'dist/assets/enemies'
manifest=json.loads((assets/'manifest.json').read_text())
assert len(manifest['enemies'])==21
with Image.open(assets/'walk-v1.webp') as im:
    im.load()
    assert im.mode=='RGBA' and im.size==(640,3360)
    assert im.width*im.height*4<9*1024*1024,'decoded atlas exceeds mobile memory budget'
    for row in range(21):
        frames=[]
        for col in range(4):
            cell=im.crop((col*160,row*160,(col+1)*160,(row+1)*160))
            alpha=cell.getchannel('A');box=alpha.getbbox()
            assert box is not None,(row,col,'empty frame')
            assert box[0]>=7 and box[1]>=7 and box[2]<=153 and box[3]<=153,(row,col,'edge padding')
            assert alpha.getpixel((0,0))==0 and alpha.getpixel((159,159))==0
            frames.append(cell.tobytes())
        assert len(set(frames))>1,(row,'all four poses identical')
assert (assets/'walk-v1.webp').stat().st_size<2*1024*1024,'compressed download exceeds budget'
print('Enemy atlas: RGBA decode, all 84 frames, transparent gutters, distinct poses, <2 MiB download / <9 MiB decoded passed.')

# Recompute the runtime alignment table without reading pixels on the game thread.
from statistics import median

def bounds(image, row, cell):
    for col in range(4):
        x, y = col * cell, row * cell
        alpha = image.crop((x, y, x + cell, y + cell)).getchannel('A')
        box = alpha.point(lambda value: 255 if value >= 32 else 0).getbbox()
        assert box and min(box[0], box[1], cell-box[2], cell-box[3]) > 0, (row, col, box)
        yield box[3] - box[1], box[3]

renderer = (assets.parents[1] / 'directional-actions-v410.js').read_text()
table = json.loads('[' + renderer.split('const bounds=[')[1].split('];')[0].strip().rstrip(',') + ']')
assert len(table) == 21
with Image.open(assets / 'walk-style2.webp') as walk:
    for skin, expected in enumerate(table):
        poses = list(bounds(walk, skin, 160))
        with Image.open(assets.parent / f'directional-v410/enemy-{skin:02}.webp') as action:
            rows = [list(bounds(action, row, 128)) for row in range(12)]
        actual = [median(h for h, b in poses), median(b for h, b in poses),
                  median(h for row in rows[1::3] for h, b in row),
                  median(b for row in rows for h, b in row)]
        assert actual == expected, (skin, actual, expected)
print('Active Style 2 walk and directional bounds verified for all 21 skins.')

with Image.open(assets / 'walk-style2.webp') as main, Image.open(assets / 'walk-v1.webp') as backup:
    assert main.size == backup.size
    assert main.getchannel('A').tobytes() == backup.getchannel('A').tobytes(), 'fallback silhouettes differ'
