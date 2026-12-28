#!/usr/bin/env python3
"""Integrity and per-frame alpha checks; not a visual or gameplay approval."""
import hashlib
import json
from pathlib import Path
from PIL import Image

root = Path(__file__).resolve().parents[1] / 'source-art/gut-schede/kandidaten'
manifest = json.loads((root / 'manifest.json').read_text())
assert 'nicht im Spiel integriert' in manifest['status']
for item in manifest['assets']:
    path = root / item['file']
    assert hashlib.sha256(path.read_bytes()).hexdigest() == item['sha256'], path
    im = Image.open(path).convert('RGBA')
    assert list(im.size) == item['size'], path
    alpha = im.getchannel('A')
    assert alpha.getextrema()[0] == 0 and alpha.getextrema()[1] > 200, path
    if item['frames'] == 1:
        box = alpha.point(lambda value: 255 if value > 32 else 0).getbbox()
        assert box and min(box[0],box[1],im.width-box[2],im.height-box[3]) >= 5, path
        continue
    assert item['frames'] == 4 and im.width == im.height*4
    hashes = []
    bottoms = []
    for i in range(4):
        frame = im.crop((i*im.height, 0, (i+1)*im.height, im.height))
        hashes.append(hashlib.sha256(frame.tobytes()).digest())
        box = frame.getchannel('A').point(lambda value: 255 if value > 32 else 0).getbbox()
        assert box and min(box[0],box[1],im.height-box[2],im.height-box[3]) >= 5, (path, i, box)
        bottoms.append(box[3])
    assert len(set(hashes)) == 4, path
    # The envelope is deliberately loose: alpha bounds are not proof of actual foot anchoring.
    assert max(abs(value-item['pivot'][1]) for value in bottoms) <= 4, (path,bottoms)
print('gutschede-kandidaten: hashes, alpha, frames and bounds passed; visual/engine checks pending')
