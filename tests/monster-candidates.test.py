#!/usr/bin/env python3
"""Verify candidate strip structure, integrity and the declared review state.

This test does not approve visual quality, motion, directions or foot placement.
"""
from pathlib import Path
import hashlib, json
from PIL import Image

root=Path(__file__).resolve().parents[1]/'artwork/monster-kandidaten'
data=json.loads((root/'export/manifest.json').read_text())
assert data['status']=='entwurf_nicht_abgenommen'
assert data['cell']==[160,160] and data['anchor']==[80,148]
assert len(data['sequences'])==25
expected={
 'tafeldieb':{'lauf':6,'angriff':4,'tod':4},
 'skelett':{'lauf':6,'angriff':4,'tod':4},
 'gargoyle':{'flug':6,'angriff':4,'tod':4},
 'kultist':{'lauf':6,'angriff':4,'tod':4},
 'geist':{'lauf':6,'angriff':4,'tod':4},
 'brecher':{'lauf':6,'angriff':4,'tod':4},
 'laeufer':{'lauf':6,'angriff':4,'tod':4},
 'loewe':{'lauf':6,'tod':4,'bruellen':4,'pfotenschlag':4}}
assert {(row['type'],row['action'],row['frames']) for row in data['sequences']}=={
 (kind,action,count) for kind,actions in expected.items() for action,count in actions.items()}
assert sum(s['frames'] for s in data['sequences'])==116
sources=json.loads((root/'quellen.json').read_text())
names=set()
for row in data['sequences']:
 p=root/'export'/row['file']
 assert row['file'] not in names
 names.add(row['file'])
 assert row['sheet'] in sources
 assert hashlib.sha256(p.read_bytes()).hexdigest()==row['sha256']
 assert len(row['extractions'])==row['frames']
 if row['action']=='lauf' or (row['type']=='loewe' and row['action']=='tod'):
  assert len(row['vertical_adjustment'])==row['frames']
 if (row['type'],row['action']) in {('skelett','lauf'),('gargoyle','flug'),('kultist','angriff')}:
  assert row.get('manual_correction'), 'document the image correction'
 with Image.open(p) as image:
  image.load()
  assert image.format=='PNG' and image.mode=='RGBA'
  assert image.size==(160*row['frames'],160)
  for i in range(row['frames']):
   cell=image.crop((160*i,0,160*(i+1),160))
   assert cell.getchannel('A').getbbox(),f'empty frame {p}:{i}'
   if (row['type'],row['action'],i)==('gargoyle','flug',2):
    for point in [(94,107),(95,107),(94,108),(95,108),(94,109),(95,109)]:
     assert cell.getpixel(point)[3]==0,f'residue remains at {point}'
    assert cell.getpixel((98,108))[3]>0,'wing edge was damaged'
print('25 Entwurfsstreifen, 116 nicht leere Zellen, Maße und Prüfsummen geprüft. Sichtabnahme bleibt offen.')
