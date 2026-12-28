#!/usr/bin/env python3
"""Draw a diagnostic terrain/layout plot from the supplied DGM, not game art."""
import json
import sys
from pathlib import Path
import numpy as np
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.lines import Line2D
from gutschede_prepare_layout import load_dgm, SCALE_X, FALLOFF_M, SCALE_Y, WORLD_CENTER

if len(sys.argv)!=4:
    raise SystemExit('Usage: python3 tools/gutschede_layout_preview.py layout.json dgm1.tif preview.png')
d = json.loads(Path(sys.argv[1]).read_text())
z,left,top = load_dgm(sys.argv[2])
origin_x,origin_y = d['center_utm25832_m']
# Crop to the real coordinate range around the 3 routes, include 3 pixels margin.
east=np.arange(z.shape[1])+left+.5
north=top-np.arange(z.shape[0])-.5
mask_x=(east>origin_x-370)&(east<origin_x+120)
mask_y=(north>origin_y-155)&(north<origin_y+110)
xe=east[mask_x]-origin_x
ny=north[mask_y]-origin_y
xs=np.sign(xe)*SCALE_X*(-np.expm1(-np.abs(xe)/FALLOFF_M))
ys=-SCALE_Y*ny
heights=z[np.ix_(mask_y,mask_x)]
fig,ax=plt.subplots(figsize=(8,9.5),dpi=150,facecolor='#121c1d')
ax.set_facecolor('#27362e')
levels=np.arange(160,226,5)
cf=ax.contourf(xs,ys,heights,levels=levels,cmap='gist_earth',extend='both',alpha=.9)
co=ax.contour(xs,ys,heights,levels=levels,colors='#d9dfc2',linewidths=.35,alpha=.55)
ax.clabel(co,co.levels[::2],inline=True,fontsize=5,fmt='%d m',colors='#e1e3cc')
colors=['#ffb347','#54c9ff','#df93ff']
for i,(path,color) in enumerate(zip(d['paths'],colors)):
    p=np.asarray(path)-WORLD_CENTER
    ax.plot(p[:,0],p[:,1],color='#151515',lw=6,alpha=.85)
    ax.plot(p[:,0],p[:,1],color=color,lw=3,label='Weg '+chr(65+i))
    ax.scatter(*p[0],s=90,marker='^',color=color,edgecolor='#151515',zorder=8)
    ax.text(p[0,0]+12,p[0,1]-14,chr(65+i),color='white',weight='bold',fontsize=11)
for i,pad in enumerate(d['pad_candidates'],1):
    x,y=np.asarray(pad['world'])-WORLD_CENTER
    ax.scatter(x,y,s=150,facecolor='#202b29',edgecolor='#f6d883',linewidth=1.5,zorder=10)
    ax.text(x,y,str(i),color='white',fontsize=7,weight='bold',ha='center',va='center',zorder=11)
ax.scatter(0,0,s=200,marker='*',facecolor='#fff1a3',edgecolor='#171915',zorder=12)
ax.text(15,-28,'Grotte / Spielziel',color='white',weight='bold',fontsize=9,zorder=13)
ax.set_aspect('equal'); ax.invert_yaxis(); ax.axis('off')
fig.suptitle('GUT SCHEDE · GELÄNDE- UND WEGENTWURF',x=.08,y=.97,ha='left',color='#f3eee1',fontsize=15,weight='bold')
fig.text(.08,.935,'Projektionsentwurf · nicht maßstabsgetreu · Nord oben',color='#d4e4d7',fontsize=9)
handles=[Line2D([0],[0],color=c,lw=3,label='Route '+label) for c,label in zip(colors,'ABC')]
handles.append(Line2D([0],[0],marker='o',color='none',markerfacecolor='#202b29',markeredgecolor='#f6d883',markersize=9,label='Bauplatzkandidat'))
leg=ax.legend(handles=handles,loc='lower right',framealpha=.86,facecolor='#13201d',edgecolor='#859587',labelcolor='white',fontsize=8)
fig.text(.08,.09,'Höhen: Geobasis NRW · DGM1 · Wege: © OpenStreetMap-Mitwirkende, ODbL',color='#e0e5d7',fontsize=8)
fig.text(.08,.065,'Plätze nur anhand Wegabstand und 5×5-m-Höhenfenster gefiltert.',color='#f7d58d',fontsize=8)
fig.text(.08,.045,'Gewässer, Bewuchs, Kamerawinkel, Spielbarkeit und Freigabe offen.',color='#f7d58d',fontsize=8)
fig.subplots_adjust(left=.06,right=.94,top=.90,bottom=.12)
fig.savefig(sys.argv[3],facecolor=fig.get_facecolor(),dpi=150)
