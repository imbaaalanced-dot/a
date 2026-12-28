/* Reference-derived park composition. Cached ground, independent upright memorial. */
(()=>{'use strict';
let ground=null,materialRevision=-1,memorial=null,environmentRequested=false;
const C={x:1536,y:1536};
const streetRoute=[{x:C.x+730,y:C.y-900},{x:C.x+730,y:C.y+120},{x:C.x+800,y:C.y+540},{x:C.x+1120,y:C.y+780}];
const frontRoute=[{x:C.x-1120,y:C.y+820},{x:C.x-530,y:C.y+600},{x:C.x+20,y:C.y+720},{x:C.x+800,y:C.y+540}];
const lampOffsets=[[-1050,-760],[1030,-740],[1040,300]];
function path(ctx,points,color,width){ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineJoin='round';ctx.lineCap='round';ctx.stroke();}
function laneMarks(q,points){for(let i=1;i<points.length;i++){const a=points[i-1],b=points[i],len=Math.hypot(b.x-a.x,b.y-a.y);for(let d=30;d<len;d+=64){const t=d/len;q.strokeStyle='#d8d3ba99';q.lineWidth=4;q.setLineDash([26,34]);q.beginPath();q.moveTo(a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t);q.lineTo(a.x+(b.x-a.x)*(t+22/len),a.y+(b.y-a.y)*(t+22/len));q.stroke();q.setLineDash([]);}}}
function environmentLamps(layout){
 return lampOffsets.map(([x,y])=>({x:C.x+x,y:C.y+y})).filter(p=>{
  if(Math.hypot(p.x-C.x,p.y-C.y)<320)return false;
  if(layout.paths.some(route=>globalThis.DenkmalLevels.pathDistance(p,route)<155))return false;
  if(layout.slots.some(slot=>Math.hypot(slot.x-p.x,slot.y-p.y)<155))return false;
  // The stone apron and its rose beds are authored scenery; keep them readable.
  if(Math.abs(p.x-C.x)<320&&Math.abs(p.y-C.y)<250)return false;
  for(const side of [-1,1])if(Math.hypot(p.x-(C.x+side*340),p.y-(C.y-145))<210)return false;
  return true;
 });
}
function requestSharedEnvironment(){
 if(environmentRequested||globalThis.KirchendeArt?.ready?.('environment'))return;
 const load=globalThis.KirchendeArt?.loadEnvironment;
 if(typeof load!=='function')return;
 environmentRequested=true;
 Promise.resolve(load.call(globalThis.KirchendeArt)).then(ok=>{if(ok)ground=null;else environmentRequested=false;}).catch(()=>{environmentRequested=false;});
}
function createGround(layout){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=1536;const q=canvas.getContext('2d');q.scale(.5,.5);
 if(!globalThis.TD2GroundV3?.meadow?.(q,6)){q.fillStyle=globalThis.TD2GroundV3?.patternFor?.(q,6,'base')||globalThis.TD2Style2Materials?.terrain||'#354935';q.fillRect(0,0,3072,3072);}
 const tile=globalThis.DenkmalTerrain?.groundImage;
 if(!globalThis.TD2GroundV3?.imageFor?.(6,'base')&&tile?.complete&&tile.naturalWidth){const pattern=q.createPattern(tile,'repeat');if(pattern){q.save();q.globalAlpha=.16;q.fillStyle=pattern;q.fillRect(0,0,3072,3072);q.restore();}}
 let seed=18631;const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 for(let i=0;i<2300;i++){const x=rnd()*3072,y=rnd()*3072;q.fillStyle=['#69795424','#b09b6330','#1c322b32'][i%3];q.beginPath();q.ellipse(x,y,4+rnd()*30,2+rnd()*12,0,0,7);q.fill();}
 // Street along the park's east and front edges. Flight does not receive a ground road.
 const street=streetRoute,front=frontRoute;
 for(const road of [street,front]){path(q,road,'#3f443f66',155);path(q,road,'#a5a28c',149);path(q,road,'#676f6b',133);path(q,road,globalThis.TD2GroundV3?.patternFor?.(q,6,'street')||'#767d7444',110);laneMarks(q,road);}
 for(const lane of layout.paths){path(q,lane,'#192c2488',104);path(q,lane,'#aa9a7d',83);path(q,lane,'#816858',72);path(q,lane,globalThis.TD2GroundV3?.patternFor?.(q,6,'road')||'#b9907244',58);
  for(let i=1;i<lane.length;i++){const a=lane[i-1],b=lane[i],len=Math.hypot(b.x-a.x,b.y-a.y),nx=-(b.y-a.y)/len,ny=(b.x-a.x)/len;for(let d=12;d<len;d+=22){const x=a.x+(b.x-a.x)*d/len,y=a.y+(b.y-a.y)*d/len;q.strokeStyle='#483f3966';q.lineWidth=2;q.beginPath();q.moveTo(x+nx*34,y+ny*34);q.lineTo(x-nx*34,y-ny*34);q.stroke();}}
 }
 // Paved approach plates where the lanes meet the two street routes (Anschlüsse).
 for(const lane of layout.paths){globalThis.TD2GroundV3?.approachPlates?.(q,[lane],streetRoute,84);globalThis.TD2GroundV3?.approachPlates?.(q,[lane],frontRoute,84);}
 // Flagstone forecourt and rose borders leave the endpoint and build pads free.
 const paving=globalThis.TD2GroundV3?.patternFor?.(q,6,'forecourt');
 q.fillStyle='#2c342c';q.fillRect(C.x-241,C.y-117,482,228);
 q.fillStyle=paving||'#6f6c5e';q.fillRect(C.x-237,C.y-113,474,220);
 // Patchy shade against the rear edge, narrow joints and a worn front lip.
 for(let row=0;row<5;row++)for(let col=0;col<8;col++){
  const x=C.x-237+col*59,y=C.y-113+row*44;
  q.strokeStyle='#37362b66';q.lineWidth=2;q.strokeRect(x,y,59,44);
  q.fillStyle=(col*7+row*11)%5<2?'#56544729':'#c6b38825';q.fillRect(x+1,y+1,57,42);
  q.fillStyle='#e3d3ad61';q.fillRect(x+2,y+2,55,2);
 }
 const shade=q.createLinearGradient(0,C.y-116,0,C.y+110);
 shade.addColorStop(0,'#1b281ea1');shade.addColorStop(1,'#21352600');
 q.fillStyle=shade;q.fillRect(C.x-240,C.y-115,480,225);
 // Feather the hard forecourt rectangle into the park grass.
 const edges=[
  [C.x-290,C.y-168,580,58,0,C.y-168,0,C.y-110],
  [C.x-290,C.y+96,580,58,0,C.y+154,0,C.y+96],
  [C.x-292,C.y-160,58,310,C.x-292,0,C.x-234,0],
  [C.x+234,C.y-160,58,310,C.x+292,0,C.x+234,0]
 ];
 for(const [x,y,w,h,gx0,gy0,gx1,gy1] of edges){
  const fade=q.createLinearGradient(gx0,gy0,gx1,gy1);
  fade.addColorStop(0,'#2f3d2e00');fade.addColorStop(.45,'#354433b8');fade.addColorStop(1,'#3a463400');
  q.fillStyle=fade;q.fillRect(x,y,w,h);
 }
 for(const side of [-1,1]){
  const x=C.x+side*340,y=C.y-145;
  const soil=q.createRadialGradient(x,y,10,x,y,115);
  soil.addColorStop(0,'#2c2216');soil.addColorStop(.7,'#242719ca');soil.addColorStop(1,'#24271900');
  q.fillStyle=soil;q.fillRect(x-115,y-115,230,230);
  for(let j=0;j<22;j++){
   const px=x+(rnd()-.5)*100,py=y+(rnd()-.5)*170;
   globalThis.DenkmalForest?.drawShrub(q,px,py,22+j%8,j);
   q.fillStyle=['#b35547','#f1cbad','#923c33','#ebddc1'][j%4];
   q.beginPath();q.arc(px-3,py-5,3+rnd()*2,0,7);q.fill();
  }
 }
 // Rear woodland anchors the memorial; edge trees stay clear of authored lanes and pads.
 for(let i=0;i<28;i++){const x=C.x-1000+rnd()*2000,y=C.y-400-rnd()*650,r=70+rnd()*85;const p={x,y};if(layout.paths.some(l=>globalThis.DenkmalLevels.pathDistance(p,l)<r+75)||layout.slots.some(s=>Math.hypot(x-s.x,y-s.y)<r+60))continue;
 q.fillStyle='#12231c55';q.beginPath();q.ellipse(x+25,y+55,r,r*.5,0,0,7);q.fill();globalThis.DenkmalForest?.drawCrown(q,x,y,r,i);}
 const atlas=globalThis.KirchendeArt?.image?.('environment');
 if(atlas?.naturalWidth){
  const sw=atlas.naturalWidth/3,sh=atlas.naturalHeight/2;
  for(const p of environmentLamps(layout)){
   const x=p.x,y=p.y,glow=q.createRadialGradient(x,y-52,3,x,y-52,190);
   glow.addColorStop(0,'#efbd7050');glow.addColorStop(.44,'#c18c4a20');glow.addColorStop(1,'#70591a00');
   q.fillStyle=glow;q.fillRect(x-190,y-242,380,380);
   q.drawImage(atlas,sw*2,sh,sw,sh,x-64,y-132,128,128);
  }
 }
  globalThis.DenkmalTerrain?.finishGround?.(q,6,layout);
 return canvas;
}
function drawGround(ctx,layout){requestSharedEnvironment();
 const revision=globalThis.TD2GroundV3?.revision||0;
 if(!ground||materialRevision!==revision){ground=createGround(layout);materialRevision=revision;}
 ctx.drawImage(ground,0,0,3072,3072);}
function image(){
 const url='assets/elemental/goethestrasse-memorial-style2.webp?v=goethe-figur-20261214';
 // The level group already owns this image. Reuse its decoded bitmap instead
 // of allocating a second Image and potentially decoding the WebP twice.
 if(globalThis.DenkmalAssets?.ready)return globalThis.DenkmalAssets.ready(url);
 if(typeof Image==='undefined')return null;
 if(!memorial){memorial=new Image();memorial.decoding='async';memorial.src=url;}
 return memorial.complete&&memorial.naturalWidth>0?memorial:null;
}
function drawMonument(ctx,m){
 const img=image();ctx.save();try{ctx.fillStyle='#0b211e55';ctx.beginPath();ctx.ellipse(m.x+12,m.y+26,160,30,0,0,7);ctx.fill();
 if(img){ctx.drawImage(img,m.x-230,m.y-410,460,460);return;}
 ctx.translate(m.x,m.y);ctx.fillStyle='#666d60';ctx.fillRect(-170,-115,340,125);ctx.beginPath();ctx.moveTo(-90,-115);ctx.lineTo(0,-210);ctx.lineTo(90,-115);ctx.fill();
 for(const x of [-165,135]){ctx.fillStyle='#929580';ctx.fillRect(x,-250,30,260);ctx.fillStyle='#364b42';ctx.fillRect(x+7,-195,16,135);ctx.fillStyle='#a0a18b';ctx.fillRect(x-7,-263,44,13);ctx.fillRect(x+10,-292,10,29);ctx.fillRect(x,-284,30,9);}
 ctx.fillStyle='#797e6c';ctx.fillRect(-60,-38,120,55);ctx.fillStyle='#979b86';ctx.fillRect(-72,10,144,16);ctx.beginPath();ctx.ellipse(0,-92,24,51,-.2,0,7);ctx.fill();ctx.beginPath();ctx.arc(0,-155,19,0,7);ctx.fill();
 }finally{ctx.restore();}
}
function drawAirLane(ctx,layout,active){if(!active)return;const a=layout.airGate;ctx.save();try{ctx.setLineDash([13,20]);path(ctx,[a,C],'#7ac5d27a',3);ctx.setLineDash([]);ctx.fillStyle='#a6e7ec';ctx.font='700 16px sans-serif';ctx.textAlign='center';ctx.fillText('LUFTZULAUF',a.x,a.y-36);ctx.beginPath();ctx.moveTo(a.x-12,a.y-12);ctx.lineTo(a.x,a.y-25);ctx.lineTo(a.x+12,a.y-12);ctx.strokeStyle='#a6e7ec';ctx.lineWidth=3;ctx.stroke();}finally{ctx.restore();}}
globalThis.DenkmalGoetheArt={drawGround,drawMonument,drawAirLane,environmentLamps,streetRoutes(){return [{points:streetRoute,halfWidth:56},{points:frontRoute,halfWidth:56}];},release(){ground=null;memorial=null;environmentRequested=false;}};})();
