#!/usr/bin/env python3
"""Generate *unapproved* isolated 160px animation candidates from supplied source sheets.

Usage: PYTHONPATH=<dependency directory> python3 tools/prepare-monster-candidates.py \
       --source-dir /path/to/sprites --model /path/to/u2netp.onnx
Source checksums and manually reviewed extraction rectangles live in quellen.json.
U²-Net-P supplies coarse mask seeds, OpenCV GrabCut estimates the final silhouette.
This preserves the original files and writes only the selected destination.
"""
from pathlib import Path
import argparse, hashlib, json, math
import cv2
import numpy as np
import onnxruntime as rt
from PIL import Image, ImageDraw, ImageFilter
from runner_mask import runner_mask

ROOT=Path(__file__).resolve().parents[1]
CONFIG=ROOT/'artwork/monster-kandidaten/quellen.json'
MODEL_SHA='309c8469258dda742793dce0ebea8e6dd393174f89934733ecc8b14c76f4ddd8'
# Each sequence retains its single source-sheet scale. The displayed anchor is
# provisional. Source sheets have no reliable foot positions.
SEQUENCES={
 'tafeldieb': [('tafeldieb-komplett','lauf',0,6),('tafeldieb-komplett','angriff',6,10),('tafeldieb-komplett','tod',10,14)],
 'skelett': [('skelett-komplett','lauf',0,6),('skelett-komplett','angriff',6,10),('skelett-komplett','tod',10,14)],
 'gargoyle': [('gargoyle-komplett','flug',0,6),('gargoyle-komplett','angriff',6,10),('gargoyle-komplett','tod',10,14)],
 'kultist': [('kultist-komplett','lauf',0,6),('kultist-komplett','angriff',6,10),('kultist-komplett','tod',10,14)],
 'geist': [('geist-walk-6f','lauf',0,6),('geist-attack-death-4f','angriff',0,4),('geist-attack-death-4f','tod',4,8)],
 'brecher': [('brecher-walk-6f','lauf',0,6),('brecher-attack-death-4f','angriff',0,4),('brecher-attack-death-4f','tod',4,8)],
 'laeufer': [('laeufer-walk-6f','lauf',0,6),('laeufer-attack-death-4f','angriff',0,4),('laeufer-attack-death-4f','tod',4,8)],
 'loewe': [('loewe-walk-death','lauf',0,6),('loewe-walk-death','tod',6,10),('loewe-boss-roar-slam-4f','bruellen',0,4),('loewe-boss-roar-slam-4f','pfotenschlag',4,8)]}

def sha(path):return hashlib.sha256(path.read_bytes()).hexdigest()
def main():
 parser=argparse.ArgumentParser();parser.add_argument('--source-dir',type=Path,required=True);parser.add_argument('--model',type=Path,required=True);parser.add_argument('--output-dir',type=Path,default=ROOT/'artwork/monster-kandidaten/export');args=parser.parse_args()
 cfg=json.loads(CONFIG.read_text());assert sha(args.model)==MODEL_SHA,'Model SHA-256 mismatch'
 for name,c in cfg.items():
  p=args.source_dir/(name+'.webp')
  if sha(p)!=c['sha256']:raise ValueError('Source SHA-256 mismatch: '+str(p))
 args.output_dir.mkdir(parents=True,exist_ok=True)
 options=rt.SessionOptions();options.intra_op_num_threads=2
 session=rt.InferenceSession(str(args.model),sess_options=options,providers=['CPUExecutionProvider'])
 result={'status':'entwurf_nicht_abgenommen','cell':[160,160],'anchor':[80,148],'model_sha256':MODEL_SHA,'sequences':[]}
 sheets={key:Image.open(args.source_dir/(key+'.webp')).convert('RGB') for key in cfg}
 for typ,seqs in SEQUENCES.items():
  # Keep a consistent scale within each source sheet. The lion walk/death
  # sheet is drawn smaller than its separate boss-action sheet.
  rects=[cfg[s]['rectangles'][i] for s,_,a,b in seqs for i in range(a,b)]
  scale=min(144/max(r[3] for r in rects),152/max(r[2] for r in rects))
  for sheet,action,start,stop in seqs:
   seq_scale=scale*1.3 if typ=='loewe' and sheet=='loewe-walk-death' else scale
   strip=Image.new('RGBA',(160*(stop-start),160)); details=[]
   for frame,i in enumerate(range(start,stop)):
    x,y,w,h=cfg[sheet]['rectangles'][i]
    rgb=sheets[sheet].crop((x,y,x+w,y+h))
    scaled=np.asarray(rgb.resize((320,320)),np.float32)/255
    lo,hi=scaled.min(),scaled.max(); scaled=(scaled-lo)/max(1e-6,hi-lo)
    net=((scaled-np.array([.485,.456,.406]))/np.array([.229,.224,.225])).transpose(2,0,1)[None].astype('float32')
    mat=session.run(None,{'input.1':net})[0][0,0];mat=(mat-mat.min())/max(1e-6,mat.max()-mat.min())
    alpha=Image.fromarray(np.uint8(mat*255)).resize((w,h))
    m=np.asarray(alpha); mask=np.full((h,w),cv2.GC_PR_BGD,np.uint8);mask[m>20]=cv2.GC_PR_FGD;mask[m>220]=cv2.GC_FGD
    mask[:3,:]=mask[-3:,:]=mask[:,:3]=mask[:,-3:]=cv2.GC_BGD
    if not (mask==cv2.GC_FGD).any():raise ValueError(f'No foreground seeds: {sheet} frame {i}')
    cv2.grabCut(np.array(rgb),mask,None,np.zeros((1,65),np.float64),np.zeros((1,65),np.float64),5,cv2.GC_INIT_WITH_MASK)
    cut=Image.fromarray(runner_mask(rgb) if typ=='laeufer' else np.where((mask==cv2.GC_FGD)|(mask==cv2.GC_PR_FGD),255,0).astype(np.uint8))
    poly=cfg[sheet]['clips'].get(str(i))
    if poly:
     clip=Image.new('L',(w,h));ImageDraw.Draw(clip).polygon([(px-x,py-y) for px,py in poly],fill=255)
     cut=Image.fromarray(np.minimum(np.asarray(cut),np.asarray(clip)))
    rgb.putalpha(cut.filter(ImageFilter.GaussianBlur(.65)))
    rgb=rgb.resize((max(1,round(w*seq_scale)),max(1,round(h*seq_scale))),Image.Resampling.LANCZOS)
    # Rectangles share an authored baseline per row, avoiding per-frame bounce.
    dx=frame*160+80-rgb.width//2;dy=148-rgb.height
    strip.alpha_composite(rgb,(dx,dy));details.append({'source_frame':i,'source_rectangle':[x,y,w,h],'provisional_anchor':[80,148]})
   filename=f'{typ}-{action}.png';path=args.output_dir/filename;strip.save(path,optimize=True)
   result['sequences'].append({'type':typ,'action':action,'sheet':sheet,'frames':stop-start,'scale':seq_scale,'file':filename,'sha256':sha(path),'extractions':details})
   print(filename,flush=True)
 (args.output_dir/'manifest.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
if __name__=='__main__':main()
