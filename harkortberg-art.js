/* Level 9 art: Kaiser-Wilhelm-Turm Harkortberg (Wetter, Ruhr). Reference-based
   composition (uploads 14.12.2026, Drive "Denk-mal Branding"): white
   cylindrical observation tower with a red-brick crenellated band, round
   portal, balcony and octagonal gallery with corner turrets and antenna mast
   on a round stone plaza; broad southern staircase, forest lanes from west and
   east. Ground is baked into a cached canvas; enemy lanes, build pads, spawns
   and wave data stay defined in levels.js. Local WebP sprites only
   (dist/assets/harkortberg/, no CDN). */
(()=>{'use strict';
 const SIZE=3072,C={x:1536,y:1536};
 let ground=null,groundPaths=null,groundStairs=null,materialRevision=-1,allocations=0;
 const MONUMENT_URL='assets/harkortberg/harkortberg-turm-style2-v1.webp?v=harkortberg-turm-20261215';
 const WALL_URL='assets/harkortberg/treppe-harkortberg-v1.webp?v=harkortberg-env-20261215';
 const STAIR_URL='assets/harkortberg/mauer-harkortberg-v1.webp?v=harkortberg-env-20261215';
 const TREE_URL='assets/harkortberg/baum-harkortberg-v1.webp?v=harkortberg-env-20261215';
 const ownedSprites=new Set();
 let monumentSprite=null,monumentRequested=false,envSpots=null;
 function loadSprite(url){
  if(globalThis.DenkmalAssets?.ready){
   if(!ownedSprites.has(url)&&globalThis.DenkmalAssets.retain){
    ownedSprites.add(url);
    globalThis.DenkmalAssets.retain('harkortberg-art',[url]);
   }
   const img=globalThis.DenkmalAssets.ready(url);
   return img&&img.naturalWidth&&img.naturalHeight?img:null;
  }
  return null;
 }
 function monumentImage(){
  if(globalThis.DenkmalAssets?.ready)return loadSprite(MONUMENT_URL);
  if(!monumentRequested){
   monumentRequested=true;
   if(typeof Image==='function'){monumentSprite=new Image();monumentSprite.decoding='async';monumentSprite.src=MONUMENT_URL;}
  }
  return monumentSprite?.complete&&monumentSprite.naturalWidth?monumentSprite:null;
 }
 function stroke(q,points,color,width){
  q.beginPath();points.forEach((p,i)=>i?q.lineTo(p.x,p.y):q.moveTo(p.x,p.y));
  q.strokeStyle=color;q.lineWidth=width;q.lineJoin='round';q.lineCap='round';q.stroke();
 }
 function traceFootpath(ctx,points){
  ctx.beginPath();
  ctx.moveTo(points[0].x,points[0].y);
  for(let i=1;i<points.length-1;i++){
   const previous=points[i-1],corner=points[i],next=points[i+1];
   const incoming=Math.hypot(previous.x-corner.x,previous.y-corner.y);
   const outgoing=Math.hypot(next.x-corner.x,next.y-corner.y);
   const cut=Math.min(24,incoming/2,outgoing/2);
   if(!cut){ctx.lineTo(corner.x,corner.y);continue;}
   ctx.lineTo(corner.x+(previous.x-corner.x)*cut/incoming,corner.y+(previous.y-corner.y)*cut/incoming);
   ctx.quadraticCurveTo(corner.x,corner.y,corner.x+(next.x-corner.x)*cut/outgoing,corner.y+(next.y-corner.y)*cut/outgoing);
  }
  const end=points[points.length-1];
  ctx.lineTo(end.x,end.y);
 }
 function randomGenerator(seed){let s=seed>>>0;return()=>{s=(s*1103515245+12345)&0x7fffffff;return s/0x7fffffff;};}
 // Plaza-edge wall segments on the northern arc (lane mouths west/east/south
 // stay open); forest ring keeps lane corridors, build slots and the stair
 // corridor clear.
 function computeSpots(level){
  const rand=randomGenerator(6131),spots=[];
  const laneDist=(x,y)=>Math.min(...level.paths.map(p=>globalThis.DenkmalLevels.pathDistance({x,y},p)));
  const clear=(x,y)=>Math.hypot(x-C.x,y-C.y)>=300&&laneDist(x,y)>=150&&
    level.slots.every(s=>Math.hypot(s.x-x,s.y-y)>=140);
  for(let i=0;i<6;i++){
   const a=(195+ i*30)*Math.PI/180; // 195..345 deg: north side of the plaza
   spots.push({u:WALL_URL,x:C.x+Math.cos(a)*205,y:C.y+Math.sin(a)*205*.62,h:110+rand()*30});
  }
  for(let i=0,placed=0;i<300&&placed<46;i++){
   const a=rand()*Math.PI*2,r=800+rand()*560,x=C.x+Math.cos(a)*r,y=C.y+Math.sin(a)*r;
   if(x<40||x>SIZE-40||y<40||y>SIZE-40)continue;
   if(y-C.y>620&&Math.abs(x-C.x)<640)continue; // stair corridor south
   if(!clear(x,y))continue;
   if(spots.some(s=>s.u===TREE_URL&&Math.hypot(s.x-x,s.y-y)<210))continue;
   spots.push({u:TREE_URL,x,y,h:230+rand()*120});
   placed++;
  }
  return spots;
 }
 function createGround(level,stairs){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=1536;allocations++;
  const q=canvas.getContext('2d');q.scale(.5,.5);
  const rand=randomGenerator(7717);
  const laneClear=(x,y,min)=>level.paths.every(p=>globalThis.DenkmalLevels.pathDistance({x,y},p)>=min);
  const textured=globalThis.TD2GroundV3?.meadow?.(q,8);
  if(!textured){
   q.fillStyle=globalThis.TD2Style2Materials?.forest||'#1d2c26';
   q.fillRect(0,0,SIZE,SIZE);
  }
  // Open grassy clearing around the tower hill.
  const clearing=q.createRadialGradient(C.x,C.y,120,C.x,C.y,760);
  clearing.addColorStop(0,textured?'#9aa4523d':'#565b3b');clearing.addColorStop(.62,textured?'#39473330':'#394733');clearing.addColorStop(1,'#1d2c2600');
  q.fillStyle=clearing;q.beginPath();q.arc(C.x,C.y,760,0,Math.PI*2);q.fill();
  // Grass tufts and muted leaf speckle.
  for(let i=0;i<260;i++){
   const a=rand()*Math.PI*2,r=90+rand()*680,x=C.x+Math.cos(a)*r,y=C.y+Math.sin(a)*r*.9;
   q.fillStyle=['#4d5f40aa','#5c6f4c88','#3e523366'][i%3];
   q.beginPath();q.ellipse(x,y,7+rand()*10,3+rand()*3,rand()*Math.PI,0,Math.PI*2);q.fill();
  }
  for(let i=0;i<1500;i++){
   const x=rand()*SIZE,y=rand()*SIZE,rx=10+rand()*80;
   q.fillStyle=['#74826417','#354f3b30','#a5a1810f','#4a3a2420','#55684a2a'][i%5];
   q.beginPath();q.ellipse(x,y,rx,rx*(.26+rand()*.28),rand()-.5,0,Math.PI*2);q.fill();
  }
  // Dense forest ring; lane corridors and the southern stair corridor stay open.
  for(let i=0,placed=0;i<240&&placed<150;i++){
   const a=rand()*Math.PI*2,r=780+rand()*620,x=C.x+Math.cos(a)*r,y=C.y+Math.sin(a)*r;
   if(x<40||x>SIZE-40||y<40||y>SIZE-40)continue;
   if(y-C.y>620&&Math.abs(x-C.x)<620)continue;
   if(!laneClear(x,y,130))continue;
   if(!level.slots.every(s=>Math.hypot(s.x-x,s.y-y)>=140))continue;
   q.fillStyle=i%3?'#16241cdd':'#1c2f24d8';
   q.beginPath();q.ellipse(x,y,26+rand()*34,26+rand()*34,rand()*Math.PI,0,Math.PI*2);q.fill();
   q.fillStyle='#3a3325aa';
   q.beginPath();q.ellipse(x,y,7+rand()*7,5+rand()*5,rand()*.5,0,Math.PI*2);q.fill();
   globalThis.DenkmalForest?.drawCrown?.(q,x,y+35,68+i%19,i);
   placed++;
  }
  // Round stone plaza (reference: circular paved terrace around the tower).
  const plaza=level.harkortbergPlaza||{r:170};
  q.fillStyle='#232b23';q.beginPath();q.ellipse(C.x,C.y+10,plaza.r+22,64,0,0,Math.PI*2);q.fill();
  q.fillStyle='#5e5c4f';q.beginPath();q.ellipse(C.x,C.y,plaza.r,58,0,0,Math.PI*2);q.fill();
  q.strokeStyle='#3a3a3066';q.lineWidth=3;
  for(let i=0;i<14;i++){
   const a=i/14*Math.PI*2;
   q.beginPath();q.moveTo(C.x,C.y);q.lineTo(C.x+Math.cos(a)*plaza.r,C.y+Math.sin(a)*58);q.stroke();
  }
  q.beginPath();q.ellipse(C.x,C.y,96,33,0,0,Math.PI*2);q.stroke();
  // Enemy lanes: trodden earth paths, muted against the grass.
  for(const [color,width] of [['#222b2120',86],['#453f3348',62],['#5f5745',38]]){
   q.strokeStyle=color;q.lineWidth=width;q.lineJoin='round';q.lineCap='round';
   for(const lane of level.paths){traceFootpath(q,lane);q.stroke();}
  }
  const grit=globalThis.TD2GroundV3?.patternFor?.(q,8,'road');
  if(grit){
   q.save();q.globalAlpha=.62;q.strokeStyle=grit;q.lineWidth=40;
   for(const lane of level.paths){traceFootpath(q,lane);q.stroke();}
   q.strokeStyle='#d9b67866';q.lineWidth=33;
   for(const lane of level.paths){traceFootpath(q,lane);q.stroke();}
   q.restore();
  }
  for(const lane of level.paths){
   for(let i=1;i<lane.length;i++){
    const a=lane[i-1],b=lane[i],length=Math.hypot(b.x-a.x,b.y-a.y),steps=Math.floor(length/19);
    for(let j=0;j<steps;j++){
     const t=(j+.5)/steps,x=a.x+(b.x-a.x)*t+(rand()-.5)*54,y=a.y+(b.y-a.y)*t+(rand()-.5)*54;
     q.fillStyle=['#9b895548','#36452d66','#b1a07a33'][Math.floor(rand()*3)];
     q.beginPath();q.ellipse(x,y,4+rand()*6,2+rand()*3,rand()*Math.PI,0,Math.PI*2);q.fill();
    }
   }
  }
  // Broad southern staircase from the plaza down to the south lane.
  const s=level.harkortbergStairs,sx=C.x+s.x-s.width/2,sy=C.y+s.top,b=(s.bottom-s.top)/2;
  if(stairs){
   q.drawImage(stairs,sx,sy,s.width,b);
  }else{
   const steps=7,sh=b/steps;
   for(let i=0;i<steps;i++){
    const yy=sy+i*sh;
    q.fillStyle='#61604f';q.fillRect(sx-6,yy+2,s.width+12,sh-5);
    q.fillStyle='#3a4038';q.fillRect(sx-6,yy+sh-7,s.width+12,5);
    q.fillStyle='#77735d';q.fillRect(sx-2,yy+5,s.width+4,3);
   }
  }
  for(let k=0;k<26;k++){
   const side=k%2?1:-1,yy=sy+8+rand()*(b-16),off=s.width/2+6+rand()*16;
   q.fillStyle=['#3c4d36cc','#4a5c3eb8','#54644596'][k%3];
   q.beginPath();q.ellipse(C.x+s.x+side*off,yy,10+rand()*14,4+rand()*4,side*.3,0,Math.PI*2);q.fill();
  }
  return canvas;
 }
 // Procedural stand-in if the generated tower sprite is missing: white cylinder,
 // red-brick band, gallery roof and antenna mast.
 function createTowerFallback(){
  const canvas=document.createElement('canvas');canvas.width=300;canvas.height=460;allocations++;
  const q=canvas.getContext('2d');q.translate(150,440);q.lineJoin='round';
  q.fillStyle='#15272386';q.beginPath();q.ellipse(6,6,130,24,0,0,Math.PI*2);q.fill();
  q.fillStyle='#e8e4d8';q.fillRect(-52,-330,104,330);
  q.fillStyle='#c9c4b4';q.fillRect(18,-330,34,330);
  q.fillStyle='#8a3b2e';q.fillRect(-56,-330,112,44);
  for(let i=0;i<7;i++){q.fillStyle='#e8e4d8';q.fillRect(-56+i*16,-330,8,44);}
  q.fillStyle='#3a3a40';q.fillRect(-30,-300,60,44); // portal band
  q.fillStyle='#20242c';q.beginPath();q.arc(0,-278,16,Math.PI,0);q.fill();q.fillRect(-16,-278,32,26);
  q.fillStyle='#8a3b2e';q.fillRect(-60,-360,120,34); // gallery
  q.fillStyle='#4a4640';q.beginPath();q.moveTo(-66,-360);q.lineTo(0,-408);q.lineTo(66,-360);q.closePath();q.fill();
  q.strokeStyle='#20242c';q.lineWidth=4;q.beginPath();q.moveTo(0,-408);q.lineTo(0,-448);q.stroke();
  return canvas;
 }
 let fallbackTower=null;
 function drawGround(ctx,level){
  // Direct starts bypass the earlier chapters' material loaders.
  if(!ground)globalThis.TD2GroundV3?.load?.();
  const revision=globalThis.TD2GroundV3?.revision||0;
  const stairs=loadSprite(STAIR_URL);
  if(groundPaths!==level.paths)envSpots=null;
  if(!ground||materialRevision!==revision||groundPaths!==level.paths||groundStairs!==stairs){
   ground=createGround(level,stairs);
   groundPaths=level.paths;groundStairs=stairs;materialRevision=revision;
  }
  ctx.drawImage(ground,0,0,SIZE,SIZE);
  if(!envSpots)envSpots=computeSpots(level);
  for(const spot of envSpots){
   const img=loadSprite(spot.u);if(!img)continue;
   const w=spot.h*img.naturalWidth/img.naturalHeight;
   ctx.drawImage(img,spot.x-w/2,spot.y-spot.h,w,spot.h);
  }
 }
 // The RGB tower has an opaque studio backdrop. Trace its silhouette
 // in 600 x 400 reference coordinates, including the grassy plinth.
 const outline=[
  [201,369],[216,322],[242,307],[245,318],[248,278],[239,261],[239,244],
  [247,226],[255,244],[255,251],[267,248],[268,222],[263,215],[263,203],
  [269,204],[271,114],[264,97],[264,64],[270,29],[276,64],[276,71],
  [289,69],[292,0],[295,0],[295,69],[308,69],[314,26],[321,64],[321,98],
  [317,112],[319,202],[325,203],[325,217],[320,221],[322,250],[337,251],
  [337,244],[345,227],[353,244],[353,263],[346,278],[350,321],[370,326],
  [401,335],[435,348],[451,366],[443,378],[408,390],[355,397],[236,397],
  [179,392],[151,380],[149,367],[177,354],[208,343]
 ];
 function drawMonument(ctx,m){
  const img=monumentImage();
  if(img){
   const scale=340/400;
   ctx.save();
   ctx.translate(m.x,m.y+24);
   ctx.scale(scale,scale);
   ctx.translate(-294,-400);
   ctx.beginPath();
   ctx.moveTo(...outline[0]);
   for(let i=1;i<outline.length;i++)ctx.lineTo(...outline[i]);
   ctx.closePath();
   ctx.clip();
   ctx.drawImage(img,0,0,600,400);
   ctx.restore();
   return true;
  }
  if(!fallbackTower)fallbackTower=createTowerFallback();
  ctx.drawImage(fallbackTower,m.x-150,m.y-440,300,460);
  return false;
 }
 function drawAirLane(ctx,level,active){
  if(!active)return;
  const a=level.airGate;if(!a)return;
  ctx.save();try{
   const end={x:C.x,y:C.y-700};
   ctx.setLineDash([11,17]);stroke(ctx,[a,end],'#8ac2d288',3);ctx.setLineDash([]);
   ctx.fillStyle='#9cdae2';ctx.textAlign='center';ctx.font='700 17px sans-serif';
   ctx.fillText('LUFTANGRIFF AUS DEM NORDEN',a.x,a.y-40);
  }finally{ctx.restore();}
 }
 globalThis.DenkmalHarkortbergArt={drawGround,drawMonument,drawAirLane,
  release(){globalThis.DenkmalAssets?.release?.('harkortberg-art');ownedSprites.clear();ground=null;groundPaths=null;groundStairs=null;materialRevision=-1;monumentSprite=null;monumentRequested=false;envSpots=null;fallbackTower=null;},
  get allocations(){return allocations;}};
})();
