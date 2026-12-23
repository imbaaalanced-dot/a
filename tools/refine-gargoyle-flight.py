#!/usr/bin/env python3
"""Remove the reviewed isolated dark residue from gargoyle flight frame 3."""
from pathlib import Path
from PIL import Image
import argparse
import hashlib
import json

EXPECTED = '46b8a187e00aac4f9eaaa9c770aa1819216ff6e6797273cce4e80187b1054e46'
TARGET = [(94, 107), (95, 107), (94, 108), (95, 108), (94, 109), (95, 109)]

parser = argparse.ArgumentParser()
parser.add_argument('source', type=Path)
parser.add_argument('output', type=Path)
parser.add_argument('--manifest', type=Path)
args = parser.parse_args()

actual = hashlib.sha256(args.source.read_bytes()).hexdigest()
if actual != EXPECTED:
    raise ValueError(f'Unexpected input SHA-256 {actual}; refusing to overwrite an unreviewed variant.')

data = None
row = None
if args.manifest:
    data = json.loads(args.manifest.read_text())
    row = next(s for s in data['sequences'] if s['type'] == 'gargoyle' and s['action'] == 'flug')
    if row['sha256'] != EXPECTED:
        raise ValueError('Manifest does not describe the checked input')
    if args.source.resolve() != args.output.resolve():
        raise ValueError('Manifest updates require an in-place correction')

img = Image.open(args.source).convert('RGBA')
if img.size != (960, 160):
    raise ValueError(f'Unexpected strip dimensions: {img.size}')
out = img.copy()
for x, y in TARGET:
    pos = (2 * 160 + x, y)
    red, green, blue, alpha = out.getpixel(pos)
    if alpha == 0:
        raise ValueError(f'Target pixel {x},{y} is already transparent')
    out.putpixel(pos, (red, green, blue, 0))

args.output.parent.mkdir(exist_ok=True, parents=True)
out.save(args.output, optimize=True)
digest = hashlib.sha256(args.output.read_bytes()).hexdigest()
if args.manifest:
    row['sha256'] = digest
    row['manual_correction'] += ' Isolierter dunkler Rest in Flug 3 entfernt.'
    args.manifest.write_text(json.dumps(data, ensure_ascii=False, indent=2) + '\n')
print('Draft PNG SHA-256', digest)
