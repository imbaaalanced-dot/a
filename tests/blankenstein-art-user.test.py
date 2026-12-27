"""User-supplied Blankenstein assets: alpha, decode, memory and runtime registration."""
from pathlib import Path
from PIL import Image
ROOT=Path(__file__).resolve().parents[1]
ASSETS=ROOT/'dist/assets/blankenstein'
NAMES=['burg','ringtor','steinbau','spawn-portal','pflaster','farn','krone','baumstamm']
registry=(ROOT/'dist/asset-manager.js').read_text()
renderer=(ROOT/'dist/blankenstein-art.js').read_text()
size=decoded=0
for stem in NAMES:
    name=stem+'-user-v3.webp'
    p=ASSETS/name
    assert f'assets/blankenstein/{name}' in registry,name
    with Image.open(p) as im:
        im.load()
        assert im.format=='WEBP' and max(im.size)<=650,(name,im.size)
        size+=p.stat().st_size
        decoded+=im.width*im.height*4
        if stem=='pflaster':
            assert im.mode=='RGB' and im.size==(512,512)
        else:
            assert im.mode=='RGBA',name
            a=im.getchannel('A'); bbox=a.getbbox()
            assert bbox and bbox[0]>0 and bbox[1]>0 and bbox[2]<im.width and bbox[3]<im.height,(name,bbox)
            assert a.getextrema()[0]==0 and a.getextrema()[1]>=245,name
assert size<450000,size
assert decoded<6*1024*1024,decoded
assert 'for(const g of level.gates)prop(portal,g.x,g.y,126)' in renderer
assert "q.createPattern(courtyardStone||roadStone,'repeat')" in renderer
print(f'Blankenstein: 8 local assets, {size} bytes, {decoded} RGBA decoded bytes, transparency and runtime wiring passed')
