#!/usr/bin/env python3
"""Restore a narrow weapon shaft from the original in three skeleton drafts.

Only writes the nominated output file. The coordinates refer to the current
160px draft grid after align-monster-candidates.py, NOT a ground anchor.
"""
from pathlib import Path
from PIL import Image,ImageDraw,ImageFilter
import argparse,json,math,hashlib
import numpy as np

p=argparse.ArgumentParser();p.add_argument('--root',type=Path,required=True);p.add_argument('--source',type=Path,required=True);p.add_argument('--output',type=Path,required=True);args=p.parse_args()
root=args.root
seq=next(x for x in json.loads((root/'export/manifest.json').read_text())['sequences'] if x['type']=='skelett' and x['action']=='lauf')
source_info=json.loads((root/'quellen.json').read_text())['skelett-komplett']
assert hashlib.sha256(args.source.read_bytes()).hexdigest()==source_info['sha256']
source=Image.open(args.source).convert('RGB')
original_strip=root/'export/skelett-lauf.png'
expected='32cbc0bb0ce12693c0df8f8b31c8c96d952d4426732988a7ea7e598df9c9491e'
if hashlib.sha256(original_strip.read_bytes()).hexdigest()!=expected:
 raise ValueError('Skelett-Laufstreifen weicht vom geprüften Ausgangsstand ab oder wurde bereits korrigiert.')
strip=Image.open(original_strip).convert('RGBA')
# Approximate limits deliberately extend a few pixels into existing geometry.
# shaft line near its axis, selected from the supplied source image.
segments={2:((79.5,13),(90.5,49)),3:((78.5,13),(89.5,49)),5:((77.5,13),(88.5,49))}
for i,(start,end) in segments.items():
 x,y,w,h=seq['extractions'][i]['source_rectangle']
 sx=round(w*seq['scale']);sy=round(h*seq['scale']);dx=80-sx//2;dy=148-sy+seq['vertical_adjustment'][i]
 raw=Image.new('RGB',(160,160));raw.paste(source.crop((x,y,x+w,y+h)).resize((sx,sy),Image.Resampling.LANCZOS),(dx,dy))
 arr=np.asarray(raw,dtype=np.float32)
 # Background near the crop's upper edge, where the image is empty.
 bg=np.median(arr[dy+3:dy+10,dx+5:dx+20].reshape(-1,3),axis=0)
 diff=np.linalg.norm(arr-bg,axis=2)
 alpha=np.uint8(np.clip((diff-3.5)/15,0,1)*255)
 region=Image.new('L',(160,160));d=ImageDraw.Draw(region);d.line([start,end],fill=255,width=2)
 # Keep the new pixels local to the authored thin shaft, blending edges.
 region=region.filter(ImageFilter.GaussianBlur(.35))
 alpha=np.minimum(alpha,np.asarray(region))
 overlay=raw.convert('RGBA');overlay.putalpha(Image.fromarray(alpha))
 cell=strip.crop((160*i,0,160*(i+1),160));cell.alpha_composite(overlay);strip.paste(cell,(160*i,0))
args.output.parent.mkdir(exist_ok=True,parents=True);strip.save(args.output,optimize=True)
if args.output.resolve()==(root/'export/skelett-lauf.png').resolve():
 manifest_path=root/'export/manifest.json'
 manifest=json.loads(manifest_path.read_text())
 entry=next(x for x in manifest['sequences'] if x['type']=='skelett' and x['action']=='lauf')
 entry['sha256']=hashlib.sha256(args.output.read_bytes()).hexdigest()
 entry['manual_correction']='Hellebardenschäfte in Lauf 3, 4 und 6 mit Daten aus der Quelltafel ergänzt.'
 manifest_path.write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
print(args.output)
