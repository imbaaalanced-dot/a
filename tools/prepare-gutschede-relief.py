"""Generate preview shading and waterways from the supplied NRW DGM1 and OSM extract.
Usage: python tools/prepare-gutschede-relief.py <georeference.zip> <OSM XML>
Requires Pillow, numpy, scipy, GDAL (gdaltransform). No air imagery is published.
"""
import io,json,math,subprocess,sys,xml.etree.ElementTree as ET,zipfile
from pathlib import Path
import numpy as np
from PIL import Image
from scipy.ndimage import map_coordinates, gaussian_filter
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'dist/assets/gutschede'
DOC=ROOT/'docs/concepts/gut-schede'
GX,GY=388172.115,5695551.119
def project(x,y):
 d=x-GX
 return [round(1536+math.copysign(900*(1-math.exp(-abs(d)/100)),d),2),round(1536-8*(y-GY),2)]
with zipfile.ZipFile(sys.argv[1]) as z:
 with Image.open(io.BytesIO(z.read('dgm1.tif'))) as im:
  assert im.size==(850,870) and im.tag_v2[33550][:2]==(1.,1.)
  left,top=im.tag_v2[33922][3:5]
  raw=np.array(im)
# DGM gradients in metric space before game projection. Edge fade deliberately
# avoids any extrapolation outside the supplied survey.
raw=gaussian_filter(raw,2)
dy,dx=np.gradient(raw)
metric_light=(-dx+dy)*.65
x,y=np.meshgrid(np.arange(768)*4+2,np.arange(768)*4+2)
u=(x-1536)/900
valid=(np.abs(u)<.999)
e=GX-np.sign(u)*100*np.log(1-np.minimum(np.abs(u),.999))
n=GY-(y-1536)/8
col=e-left-.5; row=top-n-.5
valid &= (col>=0)&(col<849)&(row>=0)&(row<869)
edge=np.clip(np.minimum.reduce([col,849-col,row,869-row])/15,0,1)*valid
light=map_coordinates(metric_light,[row,col],order=1,mode='nearest')
h=map_coordinates(raw,[row,col],order=1,mode='nearest')
# Shade local slope and altitude, not a fictional stepped model.
v=np.clip(.5+light*.50+(h-185)*.002,0,1)
a=np.zeros((768,768,4),dtype=np.uint8)
a[:,:,:3]=np.where((v<.5)[:,:,None],[12,21,13],[219,208,161])
a[:,:,3]=(np.abs(v-.5)*190*edge).astype('uint8')
Image.fromarray(a).save(OUT/'dgm1-relief.webp',quality=90,method=6)
r=ET.parse(sys.argv[2]).getroot()
nodes={n.attrib['id']:(float(n.attrib['lon']),float(n.attrib['lat'])) for n in r.findall('node')}
p=subprocess.run(['gdaltransform','-s_srs','EPSG:4326','-t_srs','EPSG:25832'],input='\n'.join(f'{x} {y}' for x,y in nodes.values()),text=True,capture_output=True,check=True)
utm=dict(zip(nodes,[tuple(map(float,x.split()[:2])) for x in p.stdout.splitlines()]))
water=[]
for w in r.findall('way'):
 t={x.attrib['k']:x.attrib['v'] for x in w.findall('tag')}
 if t.get('waterway')!='stream' or t.get('tunnel')=='culvert': continue
 nn=[n.attrib['ref'] for n in w.findall('nd') if n.attrib['ref'] in utm]
 pts=[project(*utm[n]) for n in nn]
 if not any(60<x<3012 and 60<y<3012 for x,y in pts): continue
 water.append({'osm_way':w.attrib['id'],'name':t.get('name'),'intermittent':t.get('intermittent')=='yes','points':pts})
def dist(p,a,b):
 x,y=b[0]-a[0],b[1]-a[1];t=max(0,min(1,((p[0]-a[0])*x+(p[1]-a[1])*y)/(x*x+y*y or 1)));return math.hypot(p[0]-a[0]-t*x,p[1]-a[1]-t*y)
layout=json.load(open(DOC/'layout-kandidat.json'))
pad_distances=[round(min(dist(p['world'],a,b) for w in water for a,b in zip(w['points'],w['points'][1:])),1) for p in layout['pad_candidates']]
print('waterways',[(w['osm_way'],len(w['points']),w['name']) for w in water], 'pad distances',pad_distances)
(DOC/'waterways.json').write_text(json.dumps({'source':'© OpenStreetMap-Mitwirkende, ODbL, https://api.openstreetmap.org/api/0.6/map?bbox=7.386,51.398,7.399,51.403; 2026-12-27; excludes underground culvert segments','projection':'Same exponential east-west compression and north scale as layout-kandidat.json','pad_distances_px':pad_distances,'waterways':water},indent=2)+'\n')
(ROOT/'dist/gutschede-waterways.js').write_text('/* © OpenStreetMap contributors, ODbL. Projected stream candidates; see docs/concepts/gut-schede/waterways.json. */\nglobalThis.DenkmalGutSchedeWaterways='+json.dumps(water,separators=(',',':'))+';\n')
# Move only water-conflicting candidates to nearest surveyed dry, flat patch.
def world_to_grid(p):
 dx=p[0]-1536
 if abs(dx)>=899:return None
 xx=GX-math.copysign(1,dx)*100*math.log(1-abs(dx)/900)
 yy=GY-(p[1]-1536)/8
 return int(round(xx-left-.5)),int(round(top-yy-.5)),xx,yy
def waterdist(p):return min(dist(p,a,b) for w in water for a,b in zip(w['points'],w['points'][1:]))
def pathdist(p):return min(dist(p,a,b) for w in layout['paths'] for a,b in zip(w,w[1:]))
pads=[p['world'][:] for p in layout['pad_candidates']]
adjusted=[]
with zipfile.ZipFile(sys.argv[1]) as z: dem=np.array(Image.open(io.BytesIO(z.read('dgm1.tif'))))
for i,d in enumerate(pad_distances):
 if d>=68:continue
 base=pads[i]
 options=[]
 for dx in range(-250,251,5):
  for dy in range(-250,251,5):
   p=[base[0]+dx,base[1]+dy]
   if math.hypot(dx,dy)>250 or math.hypot(p[0]-1536,p[1]-1536)<150:continue
   if min(math.dist(p,x) for j,x in enumerate(pads) if i!=j)<90 or min(math.dist(p,r[0]) for r in layout['paths'])<85:continue
   loc=world_to_grid(p)
   if not loc:continue
   col,row,xx,yy=loc
   if not (2<=col<848 and 2<=row<868):continue
   patch=dem[row-2:row+3,col-2:col+3]
   relief=float(np.ptp(patch))
   if relief>1.2 or pathdist(p)<85 or waterdist(p)<68:continue
   options.append((math.hypot(dx,dy),relief,p,[xx,yy],float(dem[row,col]),waterdist(p),pathdist(p)))
 if not options:raise RuntimeError('No DGM dry pad for '+str(base))
 _,s,p,utm,z,wd,pd=min(options)
 pads[i]=p
 adjusted.append(dict(original=base,world=p,utm25832_m=utm,height_m_nhn=z,height_range_5x5_m=s,water_distance_px=wd,path_distance_px=pd))
print('dry adjusted pads:',adjusted)
(DOC/'dry-pads.json').write_text(json.dumps({'pads':pads,'adjustments':adjusted,'minimum_water_distance_px':68,'minimum_distance_to_path_px':85,'maximum_relief_5x5_m':1.2},indent=2)+'\n')
