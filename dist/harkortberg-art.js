/* Harkortturm, Wetter (Ruhr). Same simulation coordinates as chapter IX. */
(()=>{
 'use strict';
 const C=1536, SIZE=C*2;
 const urls=globalThis.DenkmalAssets.levelAssets[9];
 let cache=null, cachedLevel=null, allocations=0;
 function bake(level, images){
  const [,field,tree,bush,steps,bench]=images;
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=1536;
  const q=canvas.getContext('2d');q.scale(.5,.5);
  // One continuous photograph-style ground avoids seams through the lake.
  q.drawImage(field,0,0,SIZE,SIZE);
  // Grade the lake and meadow before drawing the lighter paths and terrace.
  const light=q.createLinearGradient(0,0,0,SIZE);
  light.addColorStop(0,'#1b303a62');
  light.addColorStop(.43,'#1c313361');
  light.addColorStop(.68,'#263b322e');
  light.addColorStop(1,'#172a2370');
  q.fillStyle=light;
  q.fillRect(0,0,SIZE,SIZE);
  let seed=9421;
  function rand(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296;}
  function shadow(x,y,w,h){
   q.save();q.translate(x,y);q.scale(w,h);
   const g=q.createRadialGradient(0,0,.1,0,0,1);
   g.addColorStop(0,'#101811aa');g.addColorStop(1,'#10181100');
   q.fillStyle=g;q.fillRect(-1,-1,2,2);q.restore();
  }
  function plant(img,x,y,w,flip=false){
   const h=w*img.naturalHeight/img.naturalWidth;
   shadow(x+w*.16,y-h*.04,w*.69,h*.24);
   q.save();q.translate(x,y);if(flip)q.scale(-1,1);
   q.drawImage(img,-w/2,-h,w,h);q.restore();
  }
  function path(points,width,natural){
   q.save();q.lineCap='round';q.lineJoin='round';
   q.beginPath();for(const p of points)q.lineTo(p.x,p.y);
   for(const [w,color] of [[1.45,'#48362319'],[1.16,'#67533d42'],[1,'#93816fc4'],[.93,natural?'#aba596e0':'#b89a73df'],[.8,natural?'#ccc5b762':'#e0c3979a']]){
    q.lineWidth=width*w;q.strokeStyle=color;q.stroke();
   }
   for(let i=1;i<points.length;i++){
    const a=points[i-1],b=points[i],dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy);
    for(let j=0;j<len;j++){
     const t=rand(),d=(rand()-.5)*width*1.25,x=a.x+dx*t+dy*d/len,y=a.y+dy*t-dx*d/len;
     q.fillStyle=['#5141273a','#ffe2af42','#76614e45','#fae0aa57'][j%4];
     q.beginPath();q.ellipse(x,y,1+rand()*4,1+rand()*1.7,0,0,Math.PI*2);q.fill();
    }
   }
   q.restore();
  }
  path([{x:0,y:1710},{x:C,y:1723},{x:SIZE,y:1740}],29,true);
  for(const [index,lane] of level.paths.entries())path(lane,53,index!==2);
  globalThis.DenkmalTerrain?.finishGround?.(q,9,level);
  // Four shallow terrace rows continue along the two sides.
  q.save();q.translate(C,C);
  const reach=1200;
  for(const side of [-1,1]){
   q.save();q.scale(side,1);q.transform(1,side*.012,0,1,0,0);
   for(let row=0;row<4;row++){
    const y=85+row*20;
    for(let x=198;x<reach;x+=52){
     q.fillStyle='rgba(103,83,60,'+(.15+rand()*.16)+')';
     q.fillRect(x,y,52,20);
     q.fillStyle='#59442f9c';q.fillRect(x,y+15,52,4);
     q.fillStyle='#ddc9aa99';q.fillRect(x,y+13,51,2);
     if(rand()<.24){q.fillStyle='#797634ba';q.fillRect(x+14,y+16,4+rand()*6,3);}
    }
   }
   q.restore();
  }
  shadow(18,122,283,88);
  q.drawImage(steps,-226,-164,452,365);
  shadow(34,12,168,103);
  shadow(88,55,123,53);
  q.restore();
  for(const [x,y,w] of [[450,1320,220],[976,1326,132],[1325,1315,207],[1714,1320,166],
    [2110,1325,116],[2730,1350,229],[457,1700,242],[2699,1850,260],[2650,2298,190],[289,2377,302]]){
   plant(tree,x,y,w,x>C);
  }
  plant(bench,1090,1340,81);plant(bench,2000,1360,87,true);
  plant(bush,1410,2740,126);plant(bush,1784,2739,151,true);
  allocations++;return canvas;
 }
 function drawGround(ctx,level){
  if(!cache||cachedLevel!==level){
   const images=urls.map(url=>globalThis.DenkmalAssets.ready(url));
   if(images.some(img=>!img))return;
   cache=bake(level,images);cachedLevel=level;
  }
  ctx.drawImage(cache,0,0,SIZE,SIZE);
 }
 function drawMonument(ctx,m){
  const image=globalThis.DenkmalAssets.ready(urls[0]);
  if(!image)return false;
  const height=395,width=height*image.naturalWidth/image.naturalHeight;
  ctx.drawImage(image,m.x-width/2,m.y+69-height,width,height);return true;
 }
 function drawAirLane(ctx,level,active){
  if(!active||!level.airGate)return;
  ctx.save();ctx.setLineDash([12,16]);ctx.strokeStyle='#acdff3b0';ctx.lineWidth=4;
  ctx.beginPath();ctx.moveTo(level.airGate.x,level.airGate.y);ctx.lineTo(C,C-700);ctx.stroke();
  ctx.restore();
 }
 globalThis.DenkmalHarkortbergArt={drawGround,drawMonument,drawAirLane,
  release(){cache=null;cachedLevel=null;},get allocations(){return allocations;}};
})();
