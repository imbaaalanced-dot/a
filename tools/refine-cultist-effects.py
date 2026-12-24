#!/usr/bin/env python3
"""Experimental cleanup of the outside ghosts in cultist attack frames 3 and 4.

Uses the staged 160px PNG only. Checks SHA-256, preserves RGB and all pixels in
frames 1-2, and leaves the protected figure polygon unchanged. This is a draft:
transparent holes and dark fringes remain and require per-frame artistic review.
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter
import argparse, hashlib, json
import numpy as np

parser = argparse.ArgumentParser()
parser.add_argument('source', type=Path)
parser.add_argument('output', type=Path)
parser.add_argument('--manifest', type=Path, help='Update the checked draft manifest after writing')
args = parser.parse_args()
expected = 'c95b9e11890961ce859ec2ff193b6e80e4aff17e07cf9c44d871fcee2c51ed85'
actual = hashlib.sha256(args.source.read_bytes()).hexdigest()
if actual != expected:
    raise ValueError(f'Unexpected input SHA-256 {actual}; refusing to overwrite an unreviewed variant.')
if args.manifest:
    data=json.loads(args.manifest.read_text())
    row=next(s for s in data['sequences'] if s['type']=='kultist' and s['action']=='angriff')
    if row['sha256']!=expected:
        raise ValueError('Manifest does not describe the checked input')
img = Image.open(args.source).convert('RGBA')
if img.size != (640, 160):
    raise ValueError(f'Unexpected strip dimensions: {img.size}')
out = img.copy()
for frame in (2, 3):
    cell = img.crop((160*frame, 0, 160*(frame+1), 160))
    arr = np.array(cell)
    protected = Image.new('L', (160, 160))
    draw = ImageDraw.Draw(protected)
    draw.polygon([(62,24),(96,20),(108,28),(118,23),(126,30),(127,65),
                  (110,74),(104,93),(111,146),(26,148),(23,125),(30,99),
                  (33,81),(43,70),(48,57),(52,45)], fill=255)
    protection = np.asarray(protected.filter(ImageFilter.GaussianBlur(1.0))) / 255
    distance = np.linalg.norm(arr[:,:,:3].astype(float) - np.array([11,14,23]), axis=2)
    effect_opacity = np.clip((distance - 7) / 24, 0, 1)
    arr[:,:,3] = np.uint8(arr[:,:,3] * (protection + (1-protection)*effect_opacity))
    out.paste(Image.fromarray(arr), (160*frame, 0))
out.save(args.output)
digest=hashlib.sha256(args.output.read_bytes()).hexdigest()
if args.manifest:
    row['sha256']=digest
    row['manual_correction']='Dunkle Rechtecke um Geistereffekte in Angriff 3 und 4 reduziert.'
    args.manifest.write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
print('Draft PNG SHA-256',digest)
