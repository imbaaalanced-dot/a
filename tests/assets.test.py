"""Decode the hero assets; existence alone cannot catch corrupt image uploads."""
import hashlib
import json
from pathlib import Path
from PIL import Image

root = Path(__file__).resolve().parents[1] / 'dist' / 'assets' / 'hero'
for name in ('marcel-portrait-alpha9.webp', 'marcel-lantern-sprite-v1.webp'):
    with Image.open(root / name) as image:
        image.load()
        assert image.width > 0 and image.height > 0, name
        assert image.format == 'WEBP', name
        print(f'{name}: decoded {image.width}x{image.height}')

# Menu downloads stay small enough for mobile connections.
menu = root.parent / 'menu'
for name, limit in (('memorial-yard-v4.webp', 200000), ('memorial-yard-mobile-v4.webp', 120000), ('crest-v4.webp', 60000)):
    with Image.open(menu / name) as image:
        image.load()
        assert image.format == 'WEBP', name
        assert image.width > 0 and image.height > 0, name
        assert (menu / name).stat().st_size < limit, name
        print(f'{name}: decoded {image.width}x{image.height}, within download budget')
with Image.open(menu / 'crest-v4.webp') as image:
    assert image.mode == 'RGBA', 'crest-v4.webp keeps transparency'
    assert image.getchannel('A').getextrema()[0] == 0, 'crest-v4.webp has transparent surroundings'
    print('crest-v4.webp: RGBA with transparent ring verified')

with Image.open(root.parent / "items/equipment-v1.webp") as image:
    image.load()
    assert image.size == (1024, 512)
    assert image.format == "WEBP"
    print("equipment-v1.webp: 4x2 icon atlas decoded")

# Photo-derived Kirchende materials must decode, retain sprite alpha and fit mobile budgets.
for name,limit in [('monument-photo-v2.webp',160000),('ground-photo-v2.webp',350000)]:
    asset=root.parent/'kirchende'/name
    with Image.open(asset) as image:
        image.load()
        assert image.format=='WEBP',name
        assert asset.stat().st_size<limit,name
        if name.startswith('monument'):
            assert image.mode=='RGBA',name
            assert image.getchannel('A').getextrema()[0]==0,name
            assert image.getchannel('A').getextrema()[1]>=250,name
        print(f'{name}: decoded {image.size}, within mobile budget')

# Retained elemental projectile and impact atlases: alpha, gutters and size.
elemental=root.parent/'elemental'
for kind in ['mage','rift']:
    for typ,cell,cols,rows in [('projectiles',128,3,1),('impacts',128,6,3)]:
        asset=elemental/f'{kind}-{typ}-v1.webp'
        with Image.open(asset) as image:
            image.load()
            assert image.mode=='RGBA' and image.size==(cols*cell,rows*cell),asset.name
            assert asset.stat().st_size<450000,asset.name
            for row in range(rows):
                for col in range(cols):
                    alpha=image.getchannel('A').crop((col*cell,row*cell,(col+1)*cell,(row+1)*cell))
                    assert alpha.getextrema()[1]>0,(asset.name,col,row)
                    for edge in [(0,0,cell,4),(0,cell-4,cell,cell),(0,0,4,cell),(cell-4,0,cell,cell)]:
                        assert alpha.crop(edge).getextrema()[1]==0,(asset.name,col,row,'clipped alpha edge')
        print(f'{asset.name}: decoded, equal cells, transparent gutters verified')
with Image.open(elemental/'enemies-v1.webp') as image:
    image.load()
    assert image.mode=='RGBA' and image.size==(1024,768)
    assert (elemental/'enemies-v1.webp').stat().st_size<1500000
    for i in range(11):
        a=image.getchannel('A').crop(((i%4)*256,(i//4)*256,(i%4+1)*256,(i//4+1)*256))
        assert a.getbbox() and a.getbbox()[3]==240
        for edge in [(0,0,256,4),(0,252,256,256),(0,0,4,256),(252,0,256,256)]:assert a.crop(edge).getextrema()[1]==0
print('Eleven enemy sprites: decode, populated cells, foot anchors and transparent borders verified')
for kind in ['shadowwing','gargoyle','stormwing']:
    asset=elemental/(kind+'-v1.webp')
    with Image.open(asset) as image:
        image.load()
        assert image.mode=='RGBA' and image.size==(512,512)
        assert asset.stat().st_size<200000
        a=image.getchannel('A')
        assert a.getbbox() and a.getextrema()[1]>200
        for edge in [(0,0,512,8),(0,504,512,512),(0,0,8,512),(504,0,512,512)]:assert a.crop(edge).getextrema()[1]==0
print('Three flying sprites: decode, alpha, size budget and padded borders verified')
with Image.open(elemental/'goethestrasse-memorial-v1.webp') as image:
    image.load()
    assert image.mode=='RGBA' and image.size==(768,768)
    a=image.getchannel('A')
    assert a.getbbox() and a.getbbox()[3]<=752
    for edge in [(0,0,768,8),(0,760,768,768),(0,0,8,768),(760,0,768,768)]:assert a.crop(edge).getextrema()[1]==0
print('Goethestraße memorial: decode, alpha and ground anchor verified')


# Optional pixel-style Marcel atlas: decoded, with 12 populated 128px cells.
pixel_atlas = root / 'marcel-walk-reference-v1.webp'
with Image.open(pixel_atlas) as image:
    image.load()
    assert image.format == 'WEBP' and image.mode == 'RGBA' and image.size == (384, 512)
    assert pixel_atlas.stat().st_size < 250000
    for row in range(4):
        for col in range(3):
            cell = image.getchannel('A').crop((col*128,row*128,(col+1)*128,(row+1)*128))
            assert cell.getbbox(), ('empty pixel Marcel frame', col, row)
print('marcel-walk-reference-v1.webp: decoded 3x4 RGBA atlas, within mobile budget')


# The Westhofen sprite must leave the map visible around the stonework.
westhofen = root.parent / 'westhofen' / 'westhofen-memorial-style2-v5.webp'
with Image.open(westhofen) as image:
    image.load()
    assert image.format == 'WEBP', 'Westhofen memorial must decode as WebP'
    assert image.size == (900, 600), 'preserve the 3:2 source ratio expected by the 300x200 renderer'
    assert image.mode == 'RGBA', 'Westhofen memorial needs a transparent background'
    alpha = image.getchannel('A')
    for corner in ((0, 0), (899, 0), (0, 599), (899, 599)):
        assert alpha.getpixel(corner) == 0, 'Westhofen sprite corners must show the map'
    for opening in ((337, 182), (572, 182)):
        assert alpha.getpixel(opening) == 0, 'The map must show through both openings under the lintel'
    assert alpha.getpixel((450, 340)) == 255, 'Westhofen stonework must remain opaque'
    assert westhofen.stat().st_size <= 122880, 'Westhofen memorial WebP exceeds the mobile download budget'
    print(f'Westhofen memorial: {image.width}x{image.height} RGBA WebP, under 120 KiB')

classic_westhofen = root.parent / 'westhofen' / 'westhofen-memorial-style2-v4.webp'
assert classic_westhofen.is_file(), 'classic Westhofen fallback still needs the v4 memorial'

lion = root.parent / 'level4' / 'lion-1879-south-v1.webp'
with Image.open(lion) as image:
    image.load()
    assert image.format == 'WEBP' and image.mode == 'RGBA' and image.size == (512, 608)
    alpha = image.getchannel('A')
    for corner in ((0, 0), (511, 0), (0, 607), (511, 607)):
        assert alpha.getpixel(corner) == 0, 'south-facing lion corners must show the map'
    assert alpha.getpixel((256, 300)) > 200, 'lion pedestal must remain opaque'
    assert lion.stat().st_size <= 160000, 'Dorfkirche lion WebP exceeds the mobile download budget'
    print(f'south-facing lion: {image.width}x{image.height} RGBA WebP, under 160 KiB')
assert (root.parent / 'level4' / 'lion-1879-style2-2x.webp').is_file(), 'classic lion fallback remains'
for name in ('dorfkirche-churchyard-grass-v1.webp', 'dorfkirche-cobble-v1.webp'):
    tile = root.parent / 'level4' / name
    with Image.open(tile) as image:
        image.load()
        assert image.format == 'WEBP' and image.size == (512, 512), name
        assert tile.stat().st_size < 120000, name
    print(f'{name}: decoded 512x512')

# The complete Heven courtyard is the primary sprite, ahead of the pillar-only fallback.
heven = root.parent / 'witten-heven' / 'denkmal-anlage-v3.webp'
with Image.open(heven) as image:
    image.load()
    assert image.format == 'WEBP' and image.mode == 'RGBA' and image.size == (610, 788)
    alpha = image.getchannel('A')
    for point in ((0, 0), (609, 0), (0, 787), (609, 787), (192, 240), (304, 240), (409, 240)):
        assert alpha.getpixel(point) == 0, f'Heven needs transparent margins and open pillar gaps at {point}'
    for point in ((304, 35), (143, 240), (238, 240), (350, 240), (454, 240), (304, 470), (385, 735)):
        assert alpha.getpixel(point) > 240, f'Heven cross, pillars, plaque or stairs missing at {point}'
    print('Heven courtyard: RGBA WebP, cross, four separate pillars, front plaque and stair foot verified')

# A valid alpha mask alone cannot detect the black V5 exports.
for actor, width in [('mistcaller', 384), ('stoneguard', 160), ('uprooted', 384)]:
    sheet = root.parent / 'enemies' / f'{actor}-poses-v5.webp'
    with Image.open(sheet) as image:
        assert image.mode == 'RGBA' and image.size == (width, 640), actor
        assert sheet.stat().st_size <= 60 * 1024, actor
        for row in range(4):
            pose = image.crop((0, row * 160, width, row * 160 + 160))
            left, top, right, bottom = pose.getchannel('A').getbbox()
            assert 0 < left < right < width and 0 < top < bottom <= 148, (actor, row)
            for height in (64, 128):
                thumb = pose.resize((width * height // 160, height))
                rgba = thumb.tobytes()
                colored = sum(a > 160 and max(r, g, b) - min(r, g, b) > 15
                              for r, g, b, a in zip(*[iter(rgba)] * 4))
                assert colored > 250 * (height / 160) ** 2, (actor, row, height, colored)
    print(f'{actor}: four colored RGBA poses, gutters and mobile budget verified')

# Element tower trial uses the same baseline as the approved V5 artwork.
hashes = set()
for version in (1, 2):
    elements = root.parent / f'element-towers-v{version}'
    manifest = json.loads((elements / 'manifest.json').read_text(encoding='utf-8'))
    assert (manifest['width'], manifest['height'], manifest['baseline']) == (512, 512, 488)
    assert len(manifest['assets']) == 15
    for kind in ('frost', 'lightning', 'poison'):
        last_top = 512
        for tier in range(1, 6):
            key = f'{kind}-{tier}'
            info = manifest['assets'][key]
            assert info['file'] == key + '.webp'
            asset = elements / info['file']
            digest = hashlib.sha256(asset.read_bytes()).hexdigest()
            assert asset.stat().st_size == info['bytes'] and digest == info['sha256'], key
            assert digest not in hashes, key
            hashes.add(digest)
            with Image.open(asset) as image:
                assert image.format == 'WEBP' and image.mode == 'RGBA' and image.size == (512, 512), key
                left, top, right, bottom = image.getchannel('A').getbbox()
                assert [left, top, right-1, bottom-1] == info['alphaBounds'], (key, left, top, right, bottom)
                assert 0 < top < last_top and bottom == 489, key
                assert 0 < left < right < 512 and abs(left + right - 512) <= 2, key
                last_top = top
    print(f'Element towers v{version}: 15 distinct WebPs, alpha bounds, progression and shared baseline verified')
