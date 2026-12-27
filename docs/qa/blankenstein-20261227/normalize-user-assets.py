from pathlib import Path
from PIL import Image,ImageOps,ImageDraw
import numpy as np
from scipy import ndimage as ndi
import argparse
parser=argparse.ArgumentParser();parser.add_argument('source',type=Path);parser.add_argument('new',type=Path);parser.add_argument('out',type=Path);args=parser.parse_args();source,new,out=args.source,args.new,args.out;out.mkdir(parents=True,exist_ok=True)
def prepared(p,kind,maxsize):
 im=Image.open(p).convert('RGBA'); a=np.array(im); rgb=a[:,:,:3].astype(float)
 if kind=='black':
  # Exterior black from flattened JPG only; leave internal black doors/shadows opaque.
  bg=np.max(rgb,axis=2)<18
  seed=np.zeros(bg.shape,bool);seed[[0,-1],:]=bg[[0,-1],:];seed[:,[0,-1]]=bg[:,[0,-1]]
  outside=ndi.binary_propagation(seed,mask=bg);a[outside,3]=0
 elif kind=='portal':
  r,g,b=rgb.transpose(2,0,1); bg=(b>r+4)&(g>r+1)&(b<72)
  bg|=(np.max(rgb,axis=2)<16)
  seed=np.zeros(bg.shape,bool);seed[[0,-1],:]=bg[[0,-1],:];seed[:,[0,-1]]=bg[:,[0,-1]]
  outside=ndi.binary_propagation(seed,mask=bg); a[outside,3]=0
 elif kind=='alpha':
  a[a[:,:,3]<20,3]=0
  if '2250' in p.name: a[:,:,3]=np.clip((a[:,:,3].astype(float)-24)*255/230,0,255).astype('uint8')
 im=Image.fromarray(a); bbox=im.getbbox();im=im.crop(bbox);im.thumbnail(maxsize,Image.Resampling.LANCZOS);im=ImageOps.expand(im,border=3,fill=(0,0,0,0)); return im
assets=[(new/'22465(1).png','alpha','burg-user-v3.webp',(520,640)),(new/'22471(1).jpg','black','ringtor-user-v3.webp',(480,400)),(new/'22473(1).jpg','black','steinbau-user-v3.webp',(384,384)),(source/'22468.jpg','portal','spawn-portal-user-v3.webp',(300,300)),(new/'22500.png','alpha','farn-user-v3.webp',(240,180)),(new/'22501.png','alpha','krone-user-v3.webp',(450,300)),(new/'22502.png','alpha','baumstamm-user-v3.webp',(180,310))]
ims=[]
for p,kind,name,sz in assets:
 im=prepared(p,kind,sz);im.save(out/name,'WEBP',quality=86,method=6);print(name,im.size,(out/name).stat().st_size);ims.append((name,im))
# Repeatable paving: reduce directional lighting then crossfade opposite edges at 24px.
im=Image.open(new/'22472(1).jpg').convert('RGB').resize((512,512),Image.Resampling.LANCZOS)
a=np.array(im).astype(np.float32);smooth=ndi.gaussian_filter(a,(40,40,0),mode='wrap');a=np.clip(a+(np.mean(smooth,axis=(0,1))-smooth)*.65+9,0,255)
for i in range(24):
 w=(1-i/24)*.5
 for arr in (a,a.transpose(1,0,2)):
  x,y=arr[i].copy(),arr[-1-i].copy();arr[i]=(1-w)*x+w*y;arr[-1-i]=(1-w)*y+w*x
im=Image.fromarray(a.astype('uint8'));im.save(out/'pflaster-user-v3.webp','WEBP',quality=85,method=6);ims.append(('pflaster',im.convert('RGBA')))
preview=Image.new('RGB',(960,570),'#596859');d=ImageDraw.Draw(preview)
for i,(name,im) in enumerate(ims):
 im=im.copy();im.thumbnail((225,240));x=i%4*240;y=i//4*285;preview.paste(im,(x,y+20),im);d.text((x+4,y),name,fill='white')
preview.save(out.parent/'blankenstein-user-preview.jpg')
