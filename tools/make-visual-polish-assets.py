"""Reproduce the local schematic and the non-destructive portrait edge correction."""
from pathlib import Path
from math import sin, cos, pi
from random import Random
from PIL import Image, ImageDraw

DIST = Path(__file__).resolve().parents[1] / 'dist'
rng = Random(260202)
W, H = 768, 1024
base = Image.new('RGB', (W, H))
px = base.load()
for y in range(H):
    for x in range(W):
        relief = 7*sin(x/107 + y/133) + 5*sin(x/48 - y/112) + 3*cos(y/28+x/64)
        edge = max(0, ((x-W/2)/(W/2))**2 + ((y-H/2)/(H/2))**2-.35)*7
        grain = rng.randint(-4, 4)
        px[x,y] = tuple(round(v + relief - edge + grain) for v in (33, 48, 41))
draw = ImageDraw.Draw(base, 'RGBA')
for cx, cy, rx, ry in [(122,319,166,153),(274,244,183,120),(467,355,197,158),
                       (665,197,198,156),(688,456,132,90),(400,672,231,141),(121,604,129,161)]:
    for ring in range(10, 0, -1):
        a = rng.uniform(0,2*pi)
        s = ring/10
        points = [(cx+cos(t)*(rx*s)*(1+.10*sin(3*t+a)) + sin(5*t)*8,
                   cy+sin(t)*(ry*s)*(1+.14*cos(3*t+a)) + cos(4*t)*10)
                  for t in (j*pi/72 for j in range(145))]
        draw.polygon(points, fill=(96,111,67,13) if ring%2 else (10,24,20,20))
        draw.line(points, fill=(184,172,111,42), width=1)
for _ in range(1450):
    x,y=rng.randint(18,750),rng.randint(56,758)
    if rng.random()>.65+.17*sin(x/90+y/140): continue
    h=rng.randint(2,8)
    draw.polygon([(x,y),(x-h*.65,y+1.35*h),(x+h*.65,y+1.35*h)],fill=(14,32,28,95))
    draw.line([(x,y+1),(x-h*.55,y+h)],fill=(164,158,103,44),width=1)

def curve(spans):
    result=[]
    for a,b,c,d in spans:
        for i in range(41):
            t=i/40; u=1-t
            result.append(tuple(round(u**3*a[k]+3*u*u*t*b[k]+3*u*t*t*c[k]+t**3*d[k]) for k in (0,1)))
    return result

# Stylized west-to-east sequence: Kemnade → Harkort → Hengstey → Westhofen.
water=curve([((-20,334),(60,340),(100,264),(162,315)),
             ((162,315),(255,347),(182,498),(272,537)),
             ((272,537),(310,554),(306,646),(373,682)),
             ((373,682),(450,729),(468,565),(519,551)),
             ((519,551),(594,556),(616,516),(672,490)),
             ((672,490),(730,467),(736,515),(788,428))])
draw.line(water, fill=(7,22,25,220), width=34, joint='curve')
draw.line(water, fill=(112,145,129,170), width=24, joint='curve')
draw.line(water, fill=(36,86,86,255), width=18, joint='curve')
draw.line(water, fill=(107,165,148,185), width=4, joint='curve')
for points in [[(11,326),(67,296),(116,286),(154,305),(138,322),(89,322),(53,342)],
               [(287,543),(332,569),(354,615),(403,674),(383,702),(346,670),(325,626)],
               [(449,646),(463,593),(494,550),(556,533),(587,535),(570,558),(529,573),(485,614)]]:
    draw.polygon(points, fill=(41,99,98,255), outline=(119,158,135,210), width=2)
draw.rounded_rectangle((14,14,W-14,H-14),radius=22,outline=(180,143,78,130),width=2)
draw.rounded_rectangle((20,20,W-20,H-20),radius=16,outline=(180,143,78,50),width=1)
# Compass graphic, no embedded labels.
cx,cy=686,90
draw.ellipse((cx-29,cy-29,cx+29,cy+29),outline=(187,157,92,155),width=2)
draw.polygon([(cx,cy-38),(cx+7,cy-3),(cx+25,cy),(cx+7,cy+4),(cx,cy+23),(cx-6,cy+4),(cx-25,cy),(cx-7,cy-3)],fill=(193,164,103,210))
draw.polygon([(cx,cy-31),(cx,cy+17),(cx-5,cy)],fill=(242,211,148,210))
base.save(DIST/'assets/menu/level-gallery/ruhr-ardey-map.webp', quality=82, method=6)

source=DIST/'assets/menu/v5-avatars/marcel-guardian-v7.webp'
im=Image.open(source).convert('RGBA')
px=im.load()
for y in range(725, im.height):
    fade = min(1,(y-725)/40)
    for x in range(im.width):
        r,g,b,a=px[x,y]
        excess=g-max(r,b)
        if a and excess>13:
            split=min(1,(excess-13)/31)*fade
            spill=round(split*(excess-9))
            # Correct chroma, not silhouette or cloth details.
            px[x,y]=(r+min(255-r,round(spill*.28)),g-spill,b,a)
im.save(source.with_name('marcel-guardian-v7-edge-clean.webp'),quality=89,method=6)
