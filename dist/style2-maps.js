/* Denkmal TD2 – Style 2 map pass.
 * Painted static world backgrounds for levels 1–2. All roads and placements
 * use the EXISTING level data; no navigation, collisions, or spawning changes.
 * One 1536px offscreen canvas at a time, generated lazily and reused. */
(() => {
'use strict';
const WORLD=3072,SCALE=.5;
let activeLevel=0,background=null,baseTile=null,builds=0,materialRevision=-1,materialsRequested=false;
function rng(seed){return()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);}
function line(g,points,width,color){
  if(!points||points.length<2)return;
  g.save();g.lineJoin='round';g.lineCap='round';g.lineWidth=width;g.strokeStyle=color;
  g.beginPath();points.forEach((p,i)=>i?g.lineTo(p.x,p.y):g.moveTo(p.x,p.y));g.stroke();g.restore();
}
function circle(g,x,y,r,fill,stroke){
  g.beginPath();g.arc(x,y,r,0,Math.PI*2);if(fill){g.fillStyle=fill;g.fill();}
  if(stroke){g.strokeStyle=stroke;g.lineWidth=2;g.stroke();}
}
function tile(){
  if(baseTile)return baseTile;
  const c=document.createElement('canvas');c.width=c.height=256;
  const g=c.getContext('2d'),rand=rng(246195);
  g.fillStyle='#2d3b31';g.fillRect(0,0,256,256);
  for(let i=0;i<4400;i++){
    const x=rand()*256,y=rand()*256,r=.4+rand()*3.5;
    g.fillStyle=['#4a594036','#9b927044','#101c193e','#7278492a'][i%4];
    g.fillRect(x,y,r,r*.5);
  }
  for(let i=0;i<44;i++){
    const x=rand()*256,y=rand()*256;
    const a=g.createRadialGradient(x,y,0,x,y,12+rand()*27);
    a.addColorStop(0,i%3?'#66764b34':'#554f3d33');a.addColorStop(1,'#31432a00');
    g.fillStyle=a;g.fillRect(x-40,y-40,80,80);
  }
  baseTile=c;return c;
}
function worldGround(g,level,layout){
  g.fillStyle='#26362c';g.fillRect(0,0,WORLD,WORLD);
  if(globalThis.TD2GroundV3?.drawBase?.(g,level)){}else if(globalThis.DenkmalTerrain?.drawGround)globalThis.DenkmalTerrain.drawGround(g,0,0,WORLD,WORLD);
  else{const pattern=g.createPattern(tile(),'repeat');if(pattern){g.fillStyle=pattern;g.fillRect(0,0,WORLD,WORLD);}}
  // Cool slate wash brings the tutorial maps into the same dark stone palette
  // as the historical sites without changing any gameplay geometry.
  g.fillStyle=level===1?'#182a34':'#17251e';g.globalAlpha=level===1?.25:.31;g.fillRect(0,0,WORLD,WORLD);g.globalAlpha=1;
  const stone=rng(level===1?11643:28570);
  for(let i=0;i<520;i++){
    const x=stone()*WORLD,y=stone()*WORLD,w=18+stone()*42,h=12+stone()*27;
    g.save();g.translate(x,y);g.rotate((stone()-.5)*.28);
    g.fillStyle=['#36404434','#58605b2b','#202b2d45','#756e5d21'][i%4];
    g.beginPath();g.moveTo(-w*.54,-h*.28);g.lineTo(-w*.22,-h*.55);g.lineTo(w*.45,-h*.42);
    g.lineTo(w*.56,h*.08);g.lineTo(w*.18,h*.48);g.lineTo(-w*.42,h*.42);g.closePath();g.fill();
    g.strokeStyle='#b0a58a18';g.lineWidth=1.5;g.beginPath();g.moveTo(-w*.22,-h*.48);g.lineTo(w*.36,-h*.36);g.stroke();g.restore();
  }
  const halo=g.createRadialGradient(1536,1510,130,1536,1510,1500);
  halo.addColorStop(0,level===1?'#d8b27b32':'#839b5630');
  halo.addColorStop(.55,'#1d2d2600');halo.addColorStop(1,'#060c12a0');
  g.fillStyle=halo;g.fillRect(0,0,WORLD,WORLD);
  // A restrained forest edge replaces the old scattered autumn dots. Crowns
  // are cached sprites and are rejected near every authored lane and build pad.
  const rand=rng(level===1?42791:53807),center=layout.center,paths=layout.paths,slots=layout.slots,gates=layout.gates;
  let crowns=0;
  for(let i=0;i<280&&crowns<38;i++){
    const x=180+rand()*(WORLD-360),y=180+rand()*(WORLD-360),r=44+rand()*48,p={x,y};
    if(Math.hypot(x-center.x,y-center.y)<660)continue;
    if(level===1&&Math.abs(x-center.x)<550+r&&Math.abs(y-center.y)<550+r)continue;
    if(paths.some(path=>distToPath(p,path)<r+116))continue;
    if(slots.some(slot=>Math.hypot(slot.x-x,slot.y-y)<r+90))continue;
    if(gates.some(gate=>Math.hypot(gate.x-x,gate.y-y)<r+145))continue;
    if(globalThis.DenkmalForest?.drawCrown)globalThis.DenkmalForest.drawCrown(g,x,y,r,crowns+level*17);
    else shrubs(g,x,y,r*.55,crowns);
    crowns++;
  }
}
// Paint these irregular moss/gravel decals into the existing map cache once.
// Low-relief architecture is baked once; nothing here changes gameplay.
function polygon(g,points,fill,stroke){
  g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();
  g.fillStyle=fill;g.fill();
  if(stroke){g.strokeStyle=stroke;g.lineWidth=1.5;g.stroke();}
}
function slab(g,x,y,w,h,shade){
  const a=[[x-w/2,y-h/2],[x+w/2-5,y-h/2],[x+w/2,y+h/2-5],[x+w/2-5,y+h/2],[x-w/2,y+h/2]];
  polygon(g,a.map(([u,v])=>[u+2,v+5]),'#14211dbb');
  polygon(g,a,shade,'#292f2c');
  line(g,[{x:x-w/2+3,y:y-h/2+2},{x:x+w/2-8,y:y-h/2+2}],1.5,'#c7bea061');
}
function forecourt(g,layout,level){
  const {center,paths,slots,gates}=layout;
  const rand=rng(98171+level*27);
  if(level===1){
    // Four paved courts, visually joined under the original crossing.
    const R=510;
    g.fillStyle='#131b1caa';g.fillRect(center.x-R-12,center.y-R-12,2*R+24,2*R+24);
    g.fillStyle='#555a51';g.fillRect(center.x-R,center.y-R,2*R,2*R);
    for(let j=-10;j<=10;j++)for(let i=-10;i<=10;i++){
      const x=center.x+i*48,y=center.y+j*48;
      slab(g,x,y,46,46,['#64685c','#575e57','#6d6c5e','#5e645b'][Math.floor(rand()*4)]);
      if((Math.abs(i)===10||Math.abs(j)===10)&&rand()>.55)circle(g,x+8,y-7,5,'#88945b70');
    }
    for(const side of [-1,1]){
      for(let d=-480;d<=480;d+=48){
        slab(g,center.x+d,center.y+side*510,46,18,'#8a826c');
        slab(g,center.x+side*510,center.y+d,18,46,'#8a826c');
      }
    }
  }else{
    // Irregular old foundations surrounding the spiral, never a new route.
    for(let j=-12;j<=12;j++)for(let i=-12;i<=12;i++){
      const x=center.x+i*48,y=center.y+j*48,p={x,y};
      if(rand()<.38||paths.some(path=>distToPath(p,path)<82)||!padClear(p,slots,61))continue;
      if(Math.hypot(x-center.x,y-center.y)<160)continue;
      slab(g,x+rand()*5,y+rand()*5,42,37,['#555d4e','#626659','#4e594d','#6d6b58'][Math.floor(rand()*4)]);
      if(rand()>.74)circle(g,x-9,y+7,7,'#71834899');
    }
  }
}
function masonry(g,x,y,seed,kind){
  const rand=rng(seed),w=kind==='pillar'?38:46,h=kind==='pillar'?54:24;
  // Footprint kept small; upper silhouette drawn back towards the top.
  polygon(g,[[x-w/2-3,y+10],[x+w/2+9,y+10],[x+w/2+14,y+20],[x-w/2+3,y+20]],'#111a18a8');
  for(let row=0;row<(kind==='pillar'?3:2);row++){
    const yy=y-row*h/(kind==='pillar'?3:2),hh=h/(kind==='pillar'?3:2);
    polygon(g,[[x-w/2,yy-hh],[x+w/2,yy-hh],[x+w/2,yy+1],[x-w/2,yy+1]],row%2?'#696a5e':'#575c55','#303732');
    polygon(g,[[x+w/2,yy-hh],[x+w/2+8,yy-hh-5],[x+w/2+8,yy-5],[x+w/2,yy+1]],'#3c4741');
    const joint=x+(row%2?7:-7);
    line(g,[{x:joint,y:yy-hh+1},{x:joint,y:yy-1}],2,'#303a32');
    if(rand()>.42)circle(g,x-w/2+7,yy-3,4,'#71834eaa');
  }
  const top=y-h;
  polygon(g,[[x-w/2-2,top],[x+w/2+2,top],[x+w/2+10,top-6],[x-w/2+6,top-6]],'#95917d','#4b5247');
  line(g,[{x:x-w/2+5,y:top-5},{x:x+w/2+5,y:top-5}],1,'#d0c2a780');
}
function architecture(g,level,layout){
  const {center,paths,slots,gates}=layout;
  const safe=(p)=>paths.every(path=>distToPath(p,path)>=125)&&padClear(p,slots,104)&&gates.every(gate=>Math.hypot(gate.x-p.x,gate.y-p.y)>=150)&&Math.hypot(p.x-center.x,p.y-center.y)>=240;
  // Symmetric bastions on the tutorial court; fragmented outer walls in maze.
  for(const sx of [-1,1])for(const sy of [-1,1]){
    for(let i=0;i<5;i++){
      const d=(level===1?290:490)+i*46;
      for(const [dx,dy] of [[sx*d,sy*(level===1?470:630)],[sx*(level===1?470:630),sy*d]]){
        const p={x:center.x+dx,y:center.y+dy};
        if(!safe(p))continue;
        if(level===2&&(i+sx+sy)%4===0)continue;
        masonry(g,p.x,p.y,Math.round(p.x*7+p.y*17),i===0||i===4?'pillar':'wall');
      }
    }
  }
}
function roadShoulder(g,path){
  const rand=rng(3119+path[0].x*5+path[0].y);
  line(g,path,146,'#191e1480');line(g,path,128,'#423e2c70');
  for(let i=1;i<path.length;i++){
    const a=path[i-1],b=path[i],dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy);
    if(!len)continue;
    for(let d=24;d<len-20;d+=8+rand()*12)for(const side of [-1,1]){
      const normal=(46+rand()*28)*side,x=a.x+(dx*d-dy*normal)/len,y=a.y+(dy*d+dx*normal)/len;
      g.beginPath();g.ellipse(x,y,4+rand()*14,2+rand()*5,Math.atan2(dy,dx),0,Math.PI*2);
      g.fillStyle=['#7a77513d','#343d2c75','#9a855144','#101b1458'][Math.floor(rand()*4)];g.fill();
    }
  }
}
function road(g,path,level){
  if(!path||path.length<2)return;
  // Muted old-stone lane: clear from the ground, without the bright beige band.
  if(level===1)roadShoulder(g,path);
  else line(g,path,126,'#101719d9');
  line(g,path,112,level===1?'#aa9873':'#454e3d');
  line(g,path,98,level===1?'#7b7765':'#767666');
  line(g,path,88,level===1?'#a29c82':'#92917b');
  line(g,path,78,globalThis.TD2GroundV3?.patternFor?.(g,level,'road')||'#62645c');
  // Small tessellated paving blocks follow the same path centreline.
  const rand=rng(1976+path[0].x*3+path[0].y);
  for(let j=1;j<path.length;j++){
    const a=path[j-1],b=path[j],dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy)||1;
    const nx=-dy/len,ny=dx/len,tx=dx/len,ty=dy/len;
    for(let along=12;along<len-8;along+=23)for(const across of [-31,-11,10,30]){
      const x=a.x+tx*along+nx*across,y=a.y+ty*along+ny*across;
      const shade=['#d2c7a529','#44494442','#a9a18b3d','#3a424023'][Math.floor(rand()*4)];
      g.strokeStyle=shade;g.lineWidth=2;
      g.beginPath();g.moveTo(x-nx*8,y-ny*8);
      g.lineTo(x+nx*8,y+ny*8);g.stroke();
    }
  }
  // Route readability takes precedence over light decoration.
  line(g,path,2,level===1?'#dfd1ae3b':'#d5c5a72b');
}
function segmentDistance(p,a,b){
  const dx=b.x-a.x,dy=b.y-a.y,t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.y-a.y)*dy)/(dx*dx+dy*dy||1)));
  return Math.hypot(p.x-a.x-t*dx,p.y-a.y-t*dy);
}
function distToPath(p,path){let d=Infinity;for(let i=1;i<path.length;i++)d=Math.min(d,segmentDistance(p,path[i-1],path[i]));return d;}
function padClear(p,slots,r=80){return slots.every(s=>Math.hypot(s.x-p.x,s.y-p.y)>=r);}
function shrubs(g,x,y,r,variant){
  circle(g,x+4,y+10,r+5,'#111b15a6');
  circle(g,x,y,r,['#354c31','#455b34','#3f583b'][variant%3],'#1d3027');
  for(let i=0;i<5;i++){
    const a=(i*2.4+variant)*1.5,rx=Math.cos(a)*r*.6,ry=Math.sin(a)*r*.44;
    circle(g,x+rx,y+ry,r*.29,i%2?'#6b775057':'#8e965e50');
  }
}
function hedges(g,level,paths,slots,gates){
  const path=paths[0];if(level!==2||!path)return;
  const pieces=[];
  for(let j=1;j<path.length;j++){
    const a=path[j-1],b=path[j],dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy)||1;
    const nx=-dy/len,ny=dx/len;
    for(let d=58;d<len-42;d+=44)for(const side of [-1,1]){
      const x=a.x+dx*d/len+nx*111*side,y=a.y+dy*d/len+ny*111*side,p={x,y};
      if(!padClear(p,slots,81)||gates.some(gate=>Math.hypot(gate.x-x,gate.y-y)<115))continue;
      if(paths.some(pth=>distToPath(p,pth)<85))continue;
      if(x<250||x>WORLD-250||y<250||y>WORLD-250)continue;
      pieces.push([x,y,side]);
    }
  }
  for(let i=0;i<pieces.length;i++){
    const [x,y]=pieces[i];if(i%3===0)masonry(g,x,y,53807+i,'wall');else shrubs(g,x,y,21,i);
    if(i%7===0)circle(g,x+12,y-7,4,i%2?'#bf9167':'#9873a0');
  }
}
function lantern(g,x,y,level){
  // Warm light is baked into the map so low-power Android needs no glow pass.
  const light=g.createRadialGradient(x,y,4,x,y,99);
  light.addColorStop(0,'#ffdb8178');light.addColorStop(.35,'#eca95526');light.addColorStop(1,'#f4a63b00');
  g.fillStyle=light;g.fillRect(x-99,y-99,198,198);
  circle(g,x+6,y+8,20,'#07131577');
  g.strokeStyle='#343b31';g.lineWidth=7;g.beginPath();g.moveTo(x,y+30);g.lineTo(x,y-23);g.stroke();
  g.strokeStyle='#ba9761';g.lineWidth=3;g.strokeRect(x-10,y-27,20,23);
  circle(g,x,y-18,level===1?6:5,'#ffdb89');
  circle(g,x,y-18,2,'#fff1c4');
}
function guardRings(g,center){
  // Low stone guard rings near the core; do not change monument collision.
  g.strokeStyle='#a69a778a';g.lineWidth=14;
  g.beginPath();g.arc(center.x,center.y,166,0,Math.PI*2);g.stroke();
  g.strokeStyle='#3b4a3699';g.lineWidth=5;
  g.beginPath();g.arc(center.x,center.y,185,0,Math.PI*2);g.stroke();
}
function decorate(g,level,layout){
  const {center,gates,slots,paths}=layout;
  const rand=rng(64898+level*123);
  for(let i=0;i<32;i++){
    const a=i*Math.PI/16,r=189+(i%3)*13,x=center.x+Math.cos(a)*r,y=center.y+Math.sin(a)*r,p={x,y};
    if(paths.some(path=>distToPath(p,path)<76)||!padClear(p,slots,70))continue;
    shrubs(g,x,y,8+(i%3)*3,i);
  }
  // Build pads remain visually distinct even under the fully painted terrain.
  if(!globalThis.Style2Markers)for(const p of slots){
    circle(g,p.x,p.y,36,'#101e19aa','#c5ab7566');
    circle(g,p.x,p.y,29,'#29352b','#d8bc8266');
    for(let i=0;i<6;i++){
      const a=i*Math.PI/3;
      circle(g,p.x+Math.cos(a)*33,p.y+Math.sin(a)*33,2,'#e0c58a66');
    }
  }
  // Entrance pillars and amber torches remain outside active spawn circles.
  for(let i=0;i<gates.length;i++){
    const gate=gates[i],next=paths[i]?.[1]||center;
    const dx=next.x-gate.x,dy=next.y-gate.y,len=Math.hypot(dx,dy)||1;
    const nx=-dy/len,ny=dx/len;
    for(const side of [-1,1]){
      const x=gate.x+nx*82*side,y=gate.y+ny*82*side;
      g.fillStyle='#353e3b';g.fillRect(x-15,y-9,30,32);
      polygon(g,[[x+15,y-9],[x+23,y-17],[x+23,y+15],[x+15,y+23]],'#242f2b');
      for(let j=0;j<3;j++)line(g,[{x:x-14,y:y+j*9},{x:x+14,y:y+j*9}],1.5,'#191f1e88');
      g.fillStyle='#817968';g.fillRect(x-17,y-16,34,9);
      g.fillStyle='#c4b18b';g.fillRect(x-17,y-16,34,3);
      lantern(g,x,y-15,level);
    }
  }
  // Sparse flowerbeds beside roads, never on active lanes or build pads.
  for(let i=0;i<84;i++){
    const x=570+rand()*1940,y=560+rand()*1940,p={x,y};
    if(paths.some(path=>distToPath(p,path)<110)||!padClear(p,slots,72)||Math.hypot(x-center.x,y-center.y)<215)continue;
    const size=2+rand()*3;
    circle(g,x,y,size,['#71805b70','#8d80624d','#9a956248','#4d69515e'][i%4]);
  }
}
function make(level,layout){
  if(level!==1&&level!==2)return null;
  const c=document.createElement('canvas');c.width=c.height=WORLD*SCALE;
  const g=c.getContext('2d');g.scale(SCALE,SCALE);
  worldGround(g,level,layout);
  forecourt(g,layout,level);
  guardRings(g,layout.center);
  for(const path of layout.paths)road(g,path,level);
  globalThis.DenkmalTerrain?.finishGround?.(g,level,layout);
  architecture(g,level,layout);
  hedges(g,level,layout.paths,layout.slots,layout.gates);
  decorate(g,level,layout);
  globalThis.DenkmalMapPolish?.bakeInto?.(g,level,layout);
  builds++;
  return c;
}
function draw(ctx,level,camera,viewWidth,viewHeight,layout){
  if(level!==1&&level!==2)return false;
  // Tutorial entry must work without the historical levels' environment loader.
  // Keep the fallback playable while the shared singleton batch downloads.
  if(!materialsRequested&&globalThis.TD2GroundV3?.enabled){
    materialsRequested=true;globalThis.TD2GroundV3.load();
  }
  const revision=globalThis.TD2GroundV3?.revision||0;
  if(activeLevel!==level||!background||materialRevision!==revision){background=make(level,layout);activeLevel=level;materialRevision=revision;}
  const x=Math.max(0,camera.x-56),y=Math.max(0,camera.y-56);
  const w=Math.max(0,Math.min(WORLD-x,viewWidth+112)),h=Math.max(0,Math.min(WORLD-y,viewHeight+112));
  if(!w||!h)return true;
  ctx.drawImage(background,x*SCALE,y*SCALE,w*SCALE,h*SCALE,x,y,w,h);
  return true;
}
globalThis.Style2Maps={
  draw,
  stats:()=>({activeLevel,builds,canvas:background&&{width:background.width,height:background.height}}),
  reset:()=>{activeLevel=0;background=null;}
};
})();
