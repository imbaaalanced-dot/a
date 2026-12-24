#!/usr/bin/env python3
"""Align visible lower bounds of walks and the lion death poses to a provisional line.

This mechanical pass does not establish a foot anchor or approve a frame.
Flights and other actions are left untouched for human alignment.
"""
from pathlib import Path
import hashlib, json
from PIL import Image

root=Path(__file__).resolve().parents[1]/'artwork/monster-kandidaten/export'
manifest=root/'manifest.json'
data=json.loads(manifest.read_text())
for seq in data['sequences']:
 path=root/seq['file']
 original=Image.open(path).convert('RGBA')
 if seq['action']!='lauf' and not (seq['type']=='loewe' and seq['action']=='tod'):continue
 revised=Image.new('RGBA',original.size)
 offsets=[]
 for i in range(seq['frames']):
  cell=original.crop((i*160,0,(i+1)*160,160))
  # Suppress low-alpha wisps, then align the bottom of the visible silhouette.
  # A contact shadow or prop can still invalidate this preliminary estimate.
  strong=cell.getchannel('A').point(lambda alpha:255 if alpha>=192 else 0)
  bounds=strong.getbbox()
  if bounds is None:raise ValueError(f'empty frame {path}:{i}')
  full=cell.getchannel('A').getbbox()
  y=max(-full[1], min(147-(bounds[3]-1), 160-full[3]))
  revised.alpha_composite(cell,(i*160,y));offsets.append(y)
  moved=revised.crop((i*160,0,(i+1)*160,160))
  # A nonzero alpha sum difference would mean a frame was clipped.
  before=sum(value*count for value,count in enumerate(cell.getchannel('A').histogram()))
  after=sum(value*count for value,count in enumerate(moved.getchannel('A').histogram()))
  if before!=after:raise ValueError(f'frame clipped: {path}:{i}')
 revised.save(path,optimize=True)
 seq['vertical_adjustment']=offsets
 seq['anchor_note']='Vorläufige Unterkante, ersetzt keine manuelle Prüfung von Fuß, Schatten und Richtung.'
 seq['sha256']=hashlib.sha256(path.read_bytes()).hexdigest()
manifest.write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
print('Vorläufige Lauf-Ausrichtung abgeschlossen.')
