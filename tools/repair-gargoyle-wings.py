#!/usr/bin/env python3
"""Conservative removal of source-matching background between folded wings.

This produces an unapproved production candidate. It edits alpha only, using
connected source pixels and a small fixed RGB tolerance. Original files remain
unchanged. Examine on multiple backgrounds and in motion before any use.
"""
import argparse,hashlib,json
from pathlib import Path
import cv2
import numpy as np
from PIL import Image,ImageFilter

p=argparse.ArgumentParser();p.add_argument('--root',type=Path,required=True);p.add_argument('--source',type=Path,required=True);p.add_argument('--output',type=Path,required=True);args=p.parse_args()
root=args.root
seq=next(x for x in json.loads((root/'export/manifest.json').read_text())['sequences'] if x['type']=='gargoyle' and x['action']=='flug')
source_info=json.loads((root/'quellen.json').read_text())['gargoyle-komplett']
sha=lambda path:hashlib.sha256(path.read_bytes()).hexdigest()
if sha(args.source)!=source_info['sha256']:raise ValueError('source checksum mismatch')
old=root/'export/gargoyle-flug.png'
if sha(old)!='b46aebccfe578be0beb54cc12f58da3d0e9868e94fd90af4d454c8d331b9a351':raise ValueError('candidate changed or correction already applied')
manifest_path=root/'export/manifest.json'
manifest=json.loads(manifest_path.read_text())
row=next(x for x in manifest['sequences'] if x['type']=='gargoyle' and x['action']=='flug')
if row['sha256']!=sha(old):raise ValueError('manifest checksum mismatch')
src=Image.open(args.source).convert('RGB');strip=Image.open(old).convert('RGBA')
for i in [1,2,3]:
 x,y,w,h=seq['extractions'][i]['source_rectangle'];sx=round(w*seq['scale']);sy=round(h*seq['scale']);dx=80-sx//2;dy=148-sy
 data=np.asarray(src.crop((x,y,x+w,y+h)))
 mask=np.zeros((h+2,w+2),np.uint8)
 cv2.floodFill(data.copy(),mask,(0,0),(255,255,255),loDiff=(5,5,5),upDiff=(5,5,5),flags=4|cv2.FLOODFILL_MASK_ONLY|cv2.FLOODFILL_FIXED_RANGE|(255<<8))
 fg=Image.fromarray(255-mask[1:-1,1:-1]).filter(ImageFilter.GaussianBlur(.6)).resize((sx,sy),Image.Resampling.LANCZOS)
 full=Image.new('L',(160,160),255);full.paste(fg,(dx,dy));cell=np.array(strip.crop((i*160,0,(i+1)*160,160)));cell[:,:,3]=np.minimum(cell[:,:,3],np.array(full));strip.paste(Image.fromarray(cell),(i*160,0))
args.output.parent.mkdir(exist_ok=True,parents=True);strip.save(args.output,optimize=True)
if args.output.resolve()==old.resolve():
 row['sha256']=sha(args.output)
 row['manual_correction']='Hintergrund zwischen zusammengelegten Flügeln in Flug 2 bis 4 reduziert.'
 manifest_path.write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
print(sha(args.output))
