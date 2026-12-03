"""Superseded building matte files must not ship beside the canonical artwork."""
import json
from hashlib import sha256
from pathlib import Path
from PIL import Image

root = Path(__file__).resolve().parents[1] / 'dist/assets'
for old in range(1,5):
    version = root / f'style2-user-towers-v{old}'
    assert not list(version.glob('towers/*'))
    assert not list(version.glob('runtime-webp/towers/*'))
assert not list((root/'style2-v6-candidates/tuerme/upgrade_stufen').glob('*'))
assert not list(root.glob('tower-*.webp'))
assert not list((root/'elemental').glob('*-towers-*.webp'))
art = root / 'towers-v5'
manifest = json.loads((art/'manifest.json').read_text())
assert len(manifest['assets']) == 25
for e in manifest['assets'].values():
    p = art/e['file']
    assert sha256(p.read_bytes()).hexdigest() == e['sha256']
    with Image.open(p) as im:
        im.load()
        assert im.format == 'WEBP' and im.mode == 'RGBA' and im.size == (512,512), p
        a = im.getchannel('A')
        assert a.getextrema() == (0,255)
        assert list(a.getbbox()) == e['alphaBounds'], p
        assert a.getbbox()[3] == manifest['baseline'], p
        edge = [(0,0,512,1),(0,511,512,512),(0,0,1,512),(511,0,512,512)]
        assert all(a.crop(r).getextrema()[1] == 0 for r in edge), p
print('25 canonical tower sprites decoded; alpha, ground pivot, hashes and absence of old building sprites verified.')
