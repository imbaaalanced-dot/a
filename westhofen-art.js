/* Reference-derived Westhofen composition: street frontage with bus stop,
   green strip, cached ground. Campaign uses memorial sprite v5 and the
   approved plaza, sidewalk, steps, wall, shelter and bench WebPs.
   ?westhofen=classic keeps the previous v4 memorial and dressing.
   Fixed 300x200 world footprint. Low-tier touch uses a smaller copy of
   the same decoded image. */
(()=>{'use strict';
let ground=null,materialRevision=-1,enhancedGround=false,environmentRequested=false,groundLamps=false,bakedLayout=null;
let memorialSprite=null,memorialRequested=false,memorialBitmap=null;
let hedgeSprite=null,pilotTree=null,greenTree=null,overhaulRequested=false;
const overhaul={};
const classic=/(?:^|[?&])westhofen=classic(?:&|$)/.test(globalThis.location?.search||'');
const overhaulKey='westhofen-overhaul-20261228';
const pilotHedgeUrl='assets/westhofen/pilot/hornbeam.webp?v=westhofen-pilot-1';
function readyImage(image){return !!(image?.complete&&image.naturalWidth&&image.naturalHeight);}
function loadProp(url){
 const image=new Image();
 image.decoding='async';
 image.onload=()=>{ground=null;};
 image.src=url;
 return image;
}
function requestPilotProps(){
 if(hedgeSprite||typeof Image!=='function')return;
 hedgeSprite=loadProp(pilotHedgeUrl);
 pilotTree=loadProp('assets/harkortberg/baum-v2.webp?v=westhofen-pilot-1');
 if(!classic)requestOverhaul();
}
function requestOverhaul(){
 if(overhaulRequested||classic||typeof Image!=='function')return;
 overhaulRequested=true;
 const files={
  plaza:'westhofen-plaza-flagstone-v1.webp',
  sidewalk:'westhofen-sidewalk-slabs-v1.webp',
  steps:'westhofen-steps-v1.webp',
  wall:'westhofen-stone-wall-v1.webp',
  shelter:'westhofen-bus-stop-v1.webp',
  bench:'westhofen-bench-v1.webp',
  sign:'westhofen-bus-stop-sign-v1.webp',
  green:'westhofen-tree-green-reuse.webp'
 };
 for(const [key,file] of Object.entries(files))overhaul[key]=loadProp('assets/westhofen/'+file+'?v='+overhaulKey);
 greenTree=overhaul.green;
}
const C={x:1536,y:1536};
const streetRoute=[{x:C.x-1120,y:C.y+760},{x:C.x-560,y:C.y+700},{x:C.x+40,y:C.y+720},{x:C.x+640,y:C.y+660},{x:C.x+1120,y:C.y+700}];
const walkRoute=[{x:C.x-1120,y:C.y+632},{x:C.x-560,y:C.y+574},{x:C.x+40,y:C.y+592},{x:C.x+640,y:C.y+536},{x:C.x+1120,y:C.y+574}];
const lampOffsets=[[-900,-780],[900,-780],[-1080,-100]];
const memorialUrl=classic
 ?'assets/westhofen/westhofen-memorial-style2-v4.webp?v=westhofen-tafeln-20261214'
 :'assets/westhofen/westhofen-memorial-style2-v5.webp?v=westhofen-overhaul-20261228';
function readyMemorial(){
 // Level 7 preloads the same WebP through the shared asset manager.
 // Keep the standalone fallback for previews without the manager.
 if(globalThis.DenkmalAssets?.ready){
  memorialSprite=globalThis.DenkmalAssets.ready(memorialUrl);
  return !!(memorialSprite?.naturalWidth&&memorialSprite.naturalHeight);
 }
 if(!memorialRequested){
  memorialRequested=true;
  if(typeof Image==='function'){
   memorialSprite=new Image();memorialSprite.decoding='async';
   memorialSprite.src=memorialUrl;
  }
 }
 return !!(memorialSprite?.complete&&memorialSprite.naturalWidth&&memorialSprite.naturalHeight);
}
function path(ctx,points,color,width){ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineJoin='round';ctx.lineCap='round';ctx.stroke();}
function laneMarks(q,points){for(let i=1;i<points.length;i++){const a=points[i-1],b=points[i],len=Math.hypot(b.x-a.x,b.y-a.y);for(let d=30;d<len;d+=64){const t=d/len;q.strokeStyle='#d8d3ba99';q.lineWidth=4;q.setLineDash([26,34]);q.beginPath();q.moveTo(a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t);q.lineTo(a.x+(b.x-a.x)*(t+22/len),a.y+(b.y-a.y)*(t+22/len));q.stroke();q.setLineDash([]);}}}
function environmentLamps(layout){
 return lampOffsets.map(([x,y])=>({x:C.x+x,y:C.y+y})).filter(p=>{
  if(Math.hypot(p.x-C.x,p.y-C.y)<320)return false;
  if(layout.paths.some(route=>globalThis.DenkmalLevels.pathDistance(p,route)<155))return false;
  if(layout.slots.some(slot=>Math.hypot(slot.x-p.x,slot.y-p.y)<155))return false;
  // Keep the memorial apron, bus stop, sidewalk, road and planted hedges clear.
  if(Math.abs(p.x-C.x)<330&&Math.abs(p.y-(C.y+596))<170)return false;
  if(p.y>C.y+520)return false;
  for(const side of [-1,1])if(Math.hypot(p.x-(C.x+side*430),p.y-(C.y-260))<190)return false;
  return true;
 });
}
function paintGroundLamps(q,layout,evening=false){
 const atlas=globalThis.KirchendeArt?.image?.('environment');
 if(!atlas?.naturalWidth)return false;
 const sw=atlas.naturalWidth/3,sh=atlas.naturalHeight/2;
 for(const p of environmentLamps(layout)){
  const {x,y}=p,glow=q.createRadialGradient(x,y-52,3,x,y-52,evening?250:190);
  glow.addColorStop(0,evening?'#f6cc7ac4':'#efbd7050');
  glow.addColorStop(.44,evening?'#d4a05a5c':'#c18c4a20');
  glow.addColorStop(1,'#70591a00');
  q.fillStyle=glow;q.fillRect(x-250,y-292,500,500);
  q.drawImage(atlas,sw*2,sh,sw,sh,x-64,y-132,128,128);
 }
 return true;
}
function requestSharedEnvironment(){
 if(environmentRequested)return;
 const load=globalThis.KirchendeArt?.loadEnvironment;
 if(typeof load!=='function')return;
 environmentRequested=true;
 Promise.resolve(load.call(globalThis.KirchendeArt)).then(ok=>{
  if(!ok){environmentRequested=false;return;}
  // When the shared atlas settles after the level entry bake, paint the
  // lanterns incrementally onto the cached ground instead of discarding and
  // re-baking the full 1536px scenery canvas (one warm-cache device save).
  if(ground&&!groundLamps)groundLamps=paintGroundLamps(ground.getContext('2d'),bakedLayout,enhancedGround&&!classic);
 }).catch(()=>{environmentRequested=false;});
}
// Grade the clearing before painting the roads, so the active approaches keep
// their material contrast. The palette and dressing are cached with the ground.
function gradePilotClearing(q){
 const light=q.createRadialGradient(C.x-330,C.y+140,130,C.x-190,C.y+35,1700);
 light.addColorStop(0,'#d7ad6044');
 light.addColorStop(.34,'#ab9b5b28');
 light.addColorStop(.67,'#253f3040');
 light.addColorStop(1,'#122923a9');
 q.fillStyle=light;
 q.fillRect(0,0,3072,3072);
 const woodedEdge=q.createLinearGradient(0,C.y-1300,0,C.y-70);
 woodedEdge.addColorStop(0,'#0e272099');
 woodedEdge.addColorStop(1,'#0e272000');
 q.fillStyle=woodedEdge;
 q.fillRect(0,C.y-1300,3072,1230);
}

function paintPilotShelter(q,x,y){
 // The contemporary stop is a small street landmark. Flat glass, steel posts,
 // a bench and a roof read at the ordinary game zoom.
 q.fillStyle='#182a2396';
 q.beginPath();
 q.ellipse(x+25,y+22,76,23,-.1,0,Math.PI*2);
 q.fill();
 q.fillStyle='#aba38b';
 q.fillRect(x-76,y-14,152,34);
 q.fillStyle='#304f49';
 q.fillRect(x-60,y-63,120,71);
 q.fillStyle='#778d82';
 q.fillRect(x-53,y-54,106,38);
 q.fillStyle='#b9cab77a';
 q.fillRect(x-50,y-53,90,4);
 q.fillStyle='#ba9564';
 q.fillRect(x-38,y-17,66,8);
 for(const offset of [-62,-20,20,59]){
  q.fillStyle='#2d4039';
  q.fillRect(x+offset,y-56,4,64);
 }
 q.beginPath();
 q.moveTo(x-71,y-71);
 q.lineTo(x+55,y-71);
 q.lineTo(x+69,y-54);
 q.lineTo(x-57,y-54);
 q.closePath();
 q.fillStyle='#687a70';
 q.fill();
 q.fillStyle='#354742';
 q.fillRect(x-58,y-55,127,7);
 q.strokeStyle='#c2b9a2';
 q.lineWidth=3;
 q.beginPath();
 q.moveTo(x+97,y+5);
 q.lineTo(x+97,y-67);
 q.stroke();
 q.fillStyle='#d5bd71';
 q.beginPath();
 q.arc(x+97,y-65,14,0,Math.PI*2);
 q.fill();
 q.fillStyle='#375344';
 q.font='bold 17px sans-serif';
 q.textAlign='center';
 q.fillText('H',x+97,y-59);
}

function paintPilotHedges(q,layout,rnd){
 const ready=hedgeSprite?.complete&&hedgeSprite.naturalWidth;
 for(const [dx,dy,width] of [[-480,-254,230],[480,-230,236],[-710,541,208],[30,474,176],[-425,-795,245],[460,-716,226]]){
  const x=C.x+dx,y=C.y+dy;
  // Account for the whole width of the prop, not just its center.
  const safe=[-.5,-.25,0,.25,.5].every(offset=>{
   const point={x:x+offset*width,y:y-18};
   return layout.paths.every(lane=>globalThis.DenkmalLevels.pathDistance(point,lane)>=75)
    && layout.slots.every(slot=>Math.hypot(slot.x-point.x,slot.y-point.y)>=75);
  });
  if(!safe)continue;
  const shade=q.createRadialGradient(x+8,y+7,2,x+8,y+7,width*.58);
  shade.addColorStop(0,'#111f18a0');
  shade.addColorStop(1,'#111f1800');
  q.fillStyle=shade;
  q.beginPath();
  q.ellipse(x+8,y+7,width*.63,width*.145,0,0,Math.PI*2);
  q.fill();
  if(ready){
   const h=width*hedgeSprite.naturalHeight/hedgeSprite.naturalWidth;
   q.drawImage(hedgeSprite,x-width/2,y-h,width,h);
  }else{
   for(let j=0;j<15;j++){
    const px=x+(j/14-.5)*width,py=y-14-rnd()*14;
    globalThis.DenkmalForest?.drawShrub?.(q,px,py,15+rnd()*7,j);
   }
  }
 }
}

function paintPilotTrees(q,layout){
 if(!pilotTree?.complete||!pilotTree.naturalWidth)return;
 const items=[[-437,-285,177,0],[458,-250,204,1],[680,-640,230,0],[-486,-855,205,1],[-855,198,237,0],[839,157,183,1]];
 const useGreen=readyImage(greenTree);
 for(const [dx,dy,size,green] of items){
  const sprite=green&&useGreen?greenTree:pilotTree;
  const x=C.x+dx,y=C.y+dy;
  const radius=size*.49;
  // A tree's visible crown projects to the north of its foot.
  const crown={x,y:y-size*.74};
  if(layout.paths.some(lane=>globalThis.DenkmalLevels.pathDistance(crown,lane)<radius+43)
   ||layout.slots.some(slot=>Math.hypot(slot.x-x,slot.y-crown.y)<radius+32))continue;
  const shade=q.createRadialGradient(x+22,y+21,1,x+22,y+21,size*.46);
  shade.addColorStop(0,'#14231bc8');
  shade.addColorStop(1,'#14231b00');
  q.fillStyle=shade;
  q.beginPath();
  q.ellipse(x+25,y+21,size*.55,size*.35,.27,0,Math.PI*2);
  q.fill();
  q.drawImage(sprite,x-size/2,y-size*1.25,size,size*1.25);
 }
}
function tilePattern(q,image,scale=1){
 if(!readyImage(image)||typeof q.createPattern!=='function')return null;
 const tile=q.createPattern(image,'repeat');
 if(tile&&scale!==1)tile.setTransform?.({a:scale,b:0,c:0,d:scale,e:0,f:0});
 return tile;
}
function plazaOutline(q){
 const cx=C.x,cy=C.y+16;
 q.beginPath();
 q.moveTo(cx-156,cy-112);
 q.lineTo(cx+156,cy-112);
 q.quadraticCurveTo(cx+196,cy-112,cx+196,cy-74);
 q.lineTo(cx+196,cy+72);
 q.quadraticCurveTo(cx+196,cy+118,cx+150,cy+128);
 q.lineTo(cx+62,cy+146);
 q.lineTo(cx-62,cy+146);
 q.lineTo(cx-150,cy+128);
 q.quadraticCurveTo(cx-196,cy+118,cx-196,cy+72);
 q.lineTo(cx-196,cy-74);
 q.quadraticCurveTo(cx-196,cy-112,cx-156,cy-112);
 q.closePath();
}
function paintOverhaulPlaza(q){
 const rim=q.createRadialGradient(C.x,C.y+18,150,C.x,C.y+18,330);
 rim.addColorStop(0,'#4a4336aa');rim.addColorStop(1,'#4a433600');
 q.fillStyle=rim;q.beginPath();q.ellipse(C.x,C.y+18,338,226,0,0,Math.PI*2);q.fill();
 const tile=tilePattern(q,overhaul.plaza,.72);
 q.save();
 plazaOutline(q);
 q.clip();
 q.fillStyle=tile||'#6a675c';
 q.fillRect(C.x-220,C.y-140,440,320);
 q.restore();
 plazaOutline(q);
 q.strokeStyle='#3d3a3288';
 q.lineWidth=5;
 q.stroke();
 const seam=q.createRadialGradient(C.x,C.y+70,36,C.x,C.y+70,220);
 seam.addColorStop(0,'#1a2b2058');seam.addColorStop(.65,'#26392a20');seam.addColorStop(1,'#27392a00');
 q.fillStyle=seam;q.beginPath();q.ellipse(C.x,C.y+62,230,118,0,0,Math.PI*2);q.fill();
}
function paintFootSprite(q,image,x,y,width){
 if(!readyImage(image))return false;
 const height=width*image.naturalHeight/image.naturalWidth;
 const shade=q.createRadialGradient(x+8,y+6,2,x+8,y+6,width*.48);
 shade.addColorStop(0,'#10181499');shade.addColorStop(1,'#10181400');
 q.fillStyle=shade;q.beginPath();q.ellipse(x+8,y+6,width*.46,width*.16,0,0,Math.PI*2);q.fill();
 q.drawImage(image,x-width/2,y-height,width,height);
 return true;
}
function paintOverhaulShelter(q,x,y){
 if(!paintFootSprite(q,overhaul.shelter,x,y+22,198))paintPilotShelter(q,x,y);
 paintFootSprite(q,overhaul.sign,x+128,y+22,36);
}
function paintOverhaulBenches(q){
 for(const side of [-1,1]){
  const x=C.x+side*430,y=C.y-190;
  if(!paintFootSprite(q,overhaul.bench,x,y+10,92)){
   q.fillStyle='#3a3f38';q.fillRect(x-26,y-6,52,10);q.fillStyle='#5a4b3a';q.fillRect(x-26,y-22,52,6);q.fillStyle='#4a4a44';q.fillRect(x-22,y+4,6,16);q.fillRect(x+16,y+4,6,16);
  }
 }
}
function paintOverhaulSteps(q){
 paintFootSprite(q,overhaul.steps,C.x,C.y+82,156);
}
function sidewalkBand(q,half=29){
 const left=[],right=[];
 for(let i=0;i<walkRoute.length;i++){
  const prev=walkRoute[Math.max(0,i-1)],next=walkRoute[Math.min(walkRoute.length-1,i+1)];
  const dx=next.x-prev.x,dy=next.y-prev.y,len=Math.hypot(dx,dy)||1;
  const nx=-dy/len*half,ny=dx/len*half;
  left.push({x:walkRoute[i].x+nx,y:walkRoute[i].y+ny});
  right.push({x:walkRoute[i].x-nx,y:walkRoute[i].y-ny});
 }
 q.beginPath();
 left.forEach((p,i)=>i?q.lineTo(p.x,p.y):q.moveTo(p.x,p.y));
 for(let i=right.length-1;i>=0;i--)q.lineTo(right[i].x,right[i].y);
 q.closePath();
}
function paintSidewalkSlabs(q){
 path(q,walkRoute,'#4a4f4a',62);
 if(!readyImage(overhaul.sidewalk)){
  path(q,walkRoute,globalThis.TD2GroundV3?.patternFor?.(q,7,'sidewalk')||'#8f9482',56);
  return;
 }
 q.save();
 sidewalkBand(q,28);
 q.clip();
 const img=overhaul.sidewalk,tw=150,th=150;
 for(let y=C.y+500;y<C.y+700;y+=th)for(let x=C.x-1200;x<C.x+1200;x+=tw)q.drawImage(img,x,y,tw,th);
 q.restore();
}
function paintStoneWall(q,layout){
 if(!readyImage(overhaul.wall))return;
 const width=186;
 const route=walkRoute.map(p=>({x:p.x,y:p.y-64}));
 for(let i=1;i<route.length;i++){
  const a=route[i-1],b=route[i],len=Math.hypot(b.x-a.x,b.y-a.y);
  const count=Math.max(1,Math.round(len/158));
  for(let k=0;k<count;k++){
   const t=(k+.5)/count,x=a.x+(b.x-a.x)*t,y=a.y+(b.y-a.y)*t;
   const safe=[-.5,0,.5].every(offset=>{
    const point={x:x+offset*width,y};
    return layout.paths.every(lane=>globalThis.DenkmalLevels.pathDistance(point,lane)>=78)
     &&layout.slots.every(slot=>Math.hypot(slot.x-point.x,slot.y-point.y)>=82)
     &&Math.hypot(point.x-C.x,point.y-(C.y+596))>=176;
   });
   if(!safe)continue;
   paintFootSprite(q,overhaul.wall,x,y,width);
  }
 }
}
function gradeEvening(q){
 q.fillStyle='#14223256';
 q.fillRect(0,0,3072,3072);
 const dusk=q.createRadialGradient(C.x-260,C.y+40,160,C.x-40,C.y+20,1720);
 dusk.addColorStop(0,'#6f8eaa20');
 dusk.addColorStop(.55,'#101c2a3c');
 dusk.addColorStop(1,'#08111bc4');
 q.fillStyle=dusk;
 q.fillRect(0,0,3072,3072);
}

function createGround(layout,pilot){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=1536;const q=canvas.getContext('2d');q.scale(.5,.5);
 if(!globalThis.TD2GroundV3?.meadow?.(q,7)){q.fillStyle=globalThis.TD2GroundV3?.patternFor?.(q,7,'base')||'#3c503b';q.fillRect(0,0,3072,3072);}
 const tile=globalThis.DenkmalTerrain?.groundImage;
 if(!globalThis.TD2GroundV3?.imageFor?.(7,'base')&&tile?.complete&&tile.naturalWidth){const pattern=q.createPattern(tile,'repeat');if(pattern){q.save();q.globalAlpha=.16;q.fillStyle=pattern;q.fillRect(0,0,3072,3072);q.restore();}}
 let seed=4127;const rnd=()=>((seed=(Math.imul(seed,1664525))+1013904223)>>>0)/4294967296;
 for(let i=0;i<2100;i++){const x=rnd()*3072,y=rnd()*3072;q.fillStyle=['#6a7c5224','#a89a642c','#1a2f2834'][i%3];q.beginPath();q.ellipse(x,y,4+rnd()*30,2+rnd()*12,0,0,7);q.fill();}
 if(pilot)gradePilotClearing(q);
 const dressed=pilot&&!classic;
 if(dressed)gradeEvening(q);
 // Reichshofstraße runs along the southern edge of the memorial green.
 const street=streetRoute;
 path(q,street,pilot?'#121e1aa0':'#3f443f66',165);path(q,street,pilot?'#8a8e7c':'#a5a28c',159);path(q,street,pilot?'#404c4d':'#676f6b',143);path(q,street,globalThis.TD2GroundV3?.patternFor?.(q,7,'street')||'#767d7444',118);
 if(pilot)path(q,street,'#26373840',118);
 laneMarks(q,street);
 // Sidewalk between street and green strip; the air corridor crosses it.
 const walk=walkRoute;
 if(dressed)paintSidewalkSlabs(q);else{path(q,walk,'#4a4f4a',58);path(q,walk,globalThis.TD2GroundV3?.patternFor?.(q,7,'sidewalk')||'#8f9482',54);}
 if(dressed)paintStoneWall(q,layout);
 // Bus stop "Westhofen Denkmal" at the eastern roadside (Reichshofstr. 142).
 const bx=C.x+330,by=C.y+596;
 if(dressed)paintOverhaulShelter(q,bx,by);else if(pilot)paintPilotShelter(q,bx,by);else {
 q.fillStyle='#15211e77';q.fillRect(bx-52,by-34,126,60);
 q.fillStyle='#324a45';q.fillRect(bx-58,by-40,116,46);
 q.fillStyle='#788e85';q.fillRect(bx-55,by-37,110,38);
 for(const offset of [-55,-20,15,51]){
  q.fillStyle='#2e3b38';q.fillRect(bx+offset,by-35,4,43);
 }
 q.fillStyle='#364239';q.fillRect(bx-40,by-9,60,10);
 q.fillStyle='#ae8761';q.fillRect(bx-40,by-12,60,6);
 q.fillStyle='#4b524d';q.fillRect(bx-60,by-49,120,23);
 q.fillStyle='#858b7b';q.fillRect(bx-60,by-49,120,16);
 q.fillStyle='#b8b79c';q.fillRect(bx-60,by-49,120,3);
 }
 // Lane footpaths: two street accesses and the northern green corridor.
 // Compacted gravel with a soft grass verge. Keep all three existing approaches.
 const gravel=globalThis.TD2GroundV3?.patternFor?.(q,7,'road');
 for(const lane of layout.paths){
  path(q,lane,pilot?'#162b2251':'#24332544',104);path(q,lane,pilot?'#91805c44':'#83745588',84);
  path(q,lane,gravel||'#816858',72);path(q,lane,pilot?'#dfba754d':'#dabb893d',62);
 }
 // Paved approach plates where the lanes meet street and sidewalk (Anschlüsse).
 for(const lane of layout.paths){globalThis.TD2GroundV3?.approachPlates?.(q,[lane],streetRoute,88);globalThis.TD2GroundV3?.approachPlates?.(q,[lane],walkRoute,42);}
 if(dressed){
  paintOverhaulPlaza(q);
  // Keep the authored gravel approaches readable across the new plaza.
  for(const lane of layout.paths){
   path(q,lane,'#162b2251',104);path(q,lane,'#91805c44',84);
   path(q,lane,gravel||'#816858',72);path(q,lane,'#dfba754d',62);
  }
  paintOverhaulSteps(q);
 }else{
 // Gravel apron around the memorial stays oval and blends into the grass.
 // Previous 48x28 bright rectangles overlapped on a 37x20 grid, producing an
 // opaque rectangular mat behind the altar in mobile portrait. Keep deliberate
 // gaps between individually weathered flagstones and clip them to the apron.
 const rim=q.createRadialGradient(C.x,C.y+8,170,C.x,C.y+8,327);
 rim.addColorStop(0,'#615039ba');rim.addColorStop(1,'#61503900');
 q.fillStyle=rim;q.beginPath();q.ellipse(C.x,C.y+8,345,229,0,0,Math.PI*2);q.fill();
 q.fillStyle=globalThis.TD2GroundV3?.patternFor?.(q,7,'forecourt')||'#505b50';
 q.beginPath();
 for(let i=0;i<96;i++){
  const a=i*Math.PI/48,offset=9*Math.sin(13*a)+6*Math.cos(23*a);
  const x=C.x+Math.cos(a)*(300+offset),y=C.y+8+Math.sin(a)*(190+offset);
  if(i)q.lineTo(x,y);else q.moveTo(x,y);
 }
 q.closePath();q.fill();
 q.fillStyle='#dabb893d';q.fill();
 q.save();
 q.beginPath();q.ellipse(C.x,C.y+8,292,183,0,0,Math.PI*2);q.clip();
 q.globalAlpha=.60;
 for(let y=-140;y<150;y+=34)for(let x=-250;x<250;x+=52){
  // Grid stride is 37.44 x 20.4 world px; stone bounds never overlap.
  const salt=Math.abs((x*31+y*17)^((x-y)*13))%5;
  const px=C.x+x*.72+(salt%3),py=C.y+y*.6+((salt+1)%3);
  const w=29+salt,h=13+(salt%4);
  q.fillStyle='#27382e66';
  q.beginPath();q.moveTo(px+2,py+2);q.lineTo(px+w+2,py+2);
  q.lineTo(px+w,py+h+2);q.lineTo(px+1,py+h+2);q.closePath();q.fill();
  q.fillStyle=['#596353','#656d5d','#727665','#5d675b','#69705d'][salt];
  q.beginPath();q.moveTo(px+2,py);q.lineTo(px+w-3,py+1);
  q.lineTo(px+w,py+3);q.lineTo(px+w-2,py+h-1);
  q.lineTo(px+2,py+h);q.lineTo(px,py+h-3);q.closePath();q.fill();
  q.strokeStyle='#a3a99544';q.lineWidth=1;
  q.beginPath();q.moveTo(px+4,py+2);q.lineTo(px+w-5,py+2);q.stroke();
 }
 q.restore();
 // A translucent, soft contact shade ties the transparent sprite's stair
 // footing to the dark forecourt without changing the objective's geometry.
 const seam=q.createRadialGradient(C.x,C.y+75,40,C.x,C.y+75,235);
 seam.addColorStop(0,'#1a2b2070');seam.addColorStop(.65,'#26392a28');seam.addColorStop(1,'#27392a00');
 q.fillStyle=seam;q.beginPath();q.ellipse(C.x,C.y+64,245,125,0,0,Math.PI*2);q.fill();
 }
 if(pilot){paintPilotHedges(q,layout,rnd);paintPilotTrees(q,layout);}
 // Hedges with benches frame the green; both stay clear of lanes and pads.
 for(const side of [-1,1]){const hx=C.x+side*430,hy=C.y-260;q.fillStyle='#16211577';q.beginPath();q.ellipse(hx+5,hy+10,84,38,0,0,7);q.fill();
  for(let j=0;j<(pilot?10:26);j++){const px=hx+(rnd()-.5)*160,py=hy+(rnd()-.5)*76;globalThis.DenkmalForest?.drawShrub?.(q,px,py,19+rnd()*8,j);}
  if(!dressed){const px2=C.x+side*430,py2=C.y-190;q.fillStyle='#3a3f38';q.fillRect(px2-26,py2-6,52,10);q.fillStyle='#5a4b3a';q.fillRect(px2-26,py2-22,52,6);q.fillStyle='#4a4a44';q.fillRect(px2-22,py2+4,6,16);q.fillRect(px2+16,py2+4,6,16);}}
 if(dressed)paintOverhaulBenches(q);
 // Trees: northern green corridor and the street side, off authored lanes/pads.
 for(let i=0;i<30;i++){const north=i<20,x=north?C.x-1000+rnd()*2000:C.x-1050+rnd()*730,y=north?C.y-980+rnd()*520:C.y+430+rnd()*180,r=70+rnd()*80;const p={x,y};if(layout.paths.some(l=>globalThis.DenkmalLevels.pathDistance(p,l)<r+75)||layout.slots.some(s=>Math.hypot(x-s.x,y-s.y)<r+60))continue;
  q.fillStyle='#12231c55';q.beginPath();q.ellipse(x+25,y+55,r,r*.5,0,0,7);q.fill();globalThis.DenkmalForest?.drawCrown?.(q,x,y,r,i);}
  globalThis.DenkmalTerrain?.finishGround?.(q,7,layout);
 bakedLayout=layout;groundLamps=paintGroundLamps(q,layout,dressed);
 return canvas;
}
function drawGround(ctx,layout,pilot=false){
 requestSharedEnvironment();
 if(pilot)requestPilotProps();
 if(pilot&&!classic)requestOverhaul();
 const revision=globalThis.TD2GroundV3?.revision||0;
 if(!ground||materialRevision!==revision||enhancedGround!==pilot){
  ground=createGround(layout,pilot);
  materialRevision=revision;
  enhancedGround=pilot;
 }
 ctx.drawImage(ground,0,0,3072,3072);}
function drawMonument(ctx,m,compact=false){
 if(readyMemorial()){
  // At maximum mobile LOW zoom the 300-unit anchor spans at most
  // 300 × .58 × .70 physical pixels. Keep one bitmap across AUTO changes.
  const width=compact?300:900;
  if(!memorialBitmap||memorialBitmap.width!==width){
   const c=document.createElement('canvas');c.width=width;c.height=compact?200:600;
   const q=c.getContext('2d');q.imageSmoothingQuality='high';
   q.drawImage(memorialSprite,0,0,c.width,c.height);memorialBitmap=c;
  }
  // Leave 30 units on each side for the pads at x ±180. Keep the foot at y +35.
  ctx.save();try{
   ctx.drawImage(memorialBitmap,m.x-150,m.y-165,300,200);
   const damage=Math.max(0,1-(m.hp??m.maxHp??1)/(m.maxHp||1));
   if(damage>.25){ctx.strokeStyle='#332d2666';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(m.x-43,m.y-54);ctx.lineTo(m.x-35,m.y-36);ctx.lineTo(m.x-41,m.y-19);ctx.stroke();}
  }finally{ctx.restore();}
  return;
 }
 // Original-photo-derived memorial: low ivy-covered stone lintels, two tall
 // rear plaques, central helmet altar and stepped forecourt. Canvas fallback.
 ctx.save();ctx.translate(m.x,m.y+35);ctx.scale(2/3,2/3);ctx.translate(0,-35);
 const hurt=Math.max(0,1-(m.hp??m.maxHp??1)/(m.maxHp||1));
 const stone='#777568',edge='#4d4e46',light='#a09a84',bronze='#52635a';
 const block=(x,y,w,h)=>{ctx.fillStyle=edge;ctx.fillRect(x+3,y+4,w,h);ctx.fillStyle=stone;ctx.fillRect(x,y,w,h);ctx.fillStyle=light;ctx.fillRect(x,y,w,4);};
 // The memorial's broad, low sandstone platform and short entrance steps.
 ctx.fillStyle='#1b211f66';ctx.beginPath();ctx.ellipse(0,18,210,39,0,0,Math.PI*2);ctx.fill();
 block(-195,-10,390,20);
 for(let i=0;i<3;i++)block(-76-i*11,7+i*8,152+i*22,8);
 // Open pergola: horizontal ivy-covered lintels, never Gothic arches.
 for(const x of [-172,-95,95,172])block(x-13,-155,26,145);
 block(-190,-170,380,22);
 // Side bronze memorial plaques are mounted to rear inner piers.
 for(const x of [-125,125]){
  ctx.fillStyle='#343c38';ctx.fillRect(x-25,-143,50,98);
  ctx.strokeStyle='#87958a';ctx.lineWidth=2;ctx.strokeRect(x-23,-141,46,94);
  ctx.strokeStyle='#8b9b90';ctx.lineWidth=1;
  for(let j=0;j<11;j++){ctx.beginPath();ctx.moveTo(x-17,-129+j*7);ctx.lineTo(x+17,-129+j*7);ctx.stroke();}
 }
 // Ivy on upper lintel and left pier; keep central silhouette readable.
 for(let i=0;i<36;i++){const x=-182+i*10,y=-171+(i%4)*4;
  ctx.fillStyle=i%3?'#394e32':'#607246';ctx.beginPath();ctx.arc(x,y,5+(i%3),0,Math.PI*2);ctx.fill();
 }
 for(let i=0;i<15;i++){ctx.fillStyle=i%2?'#344a30':'#596a3c';ctx.beginPath();ctx.arc(-177+(i%3)*5,-155+i*8,5,0,Math.PI*2);ctx.fill();}
 // Front altar: broad low sandstone block with detachable central plaque.
 block(-86,-75,172,76);block(-101,-83,202,13);
 ctx.fillStyle='#404b48';ctx.fillRect(-63,-60,126,46);
 ctx.strokeStyle='#7c8b80';ctx.lineWidth=2;ctx.strokeRect(-62,-59,124,44);
 // Horizontal sword, shield and recognizable upward winged helmet.
 ctx.fillStyle='#827d69';ctx.beginPath();ctx.ellipse(0,-94,58,12,0,0,Math.PI*2);ctx.fill();
 ctx.strokeStyle='#9c957d';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(-73,-103);ctx.lineTo(75,-103);ctx.stroke();
 ctx.fillStyle=bronze;ctx.beginPath();ctx.moveTo(-23,-106);ctx.quadraticCurveTo(-27,-142,0,-147);ctx.quadraticCurveTo(27,-142,23,-106);ctx.closePath();ctx.fill();
 ctx.fillStyle='#202925';ctx.beginPath();ctx.ellipse(0,-110,18,10,0,0,Math.PI*2);ctx.fill();
 for(const side of [-1,1]){ctx.fillStyle=bronze;ctx.beginPath();ctx.moveTo(side*18,-135);ctx.quadraticCurveTo(side*53,-178,side*49,-148);ctx.quadraticCurveTo(side*43,-128,side*20,-122);ctx.closePath();ctx.fill();}
 // Subtle damage only, without changing the landmark's recognizable shape.
 if(hurt>.25){ctx.strokeStyle='#30332b88';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-66,-70);ctx.lineTo(-54,-35);ctx.lineTo(-60,-10);ctx.stroke();}
 ctx.restore();
}
function drawAirLane(ctx,layout,active){if(!active)return;const a=layout.airGate;ctx.save();try{ctx.setLineDash([13,20]);path(ctx,[a,C],'#7ac5d27a',3);ctx.setLineDash([]);ctx.fillStyle='#a6e7ec';ctx.font='700 16px sans-serif';ctx.textAlign='center';ctx.fillText('LUFTZULAUF',a.x,a.y-36);ctx.beginPath();ctx.moveTo(a.x-12,a.y-12);ctx.lineTo(a.x,a.y-25);ctx.lineTo(a.x+12,a.y-12);ctx.strokeStyle='#a6e7ec';ctx.lineWidth=3;ctx.stroke();}finally{ctx.restore();}}
globalThis.DenkmalWesthofenArt={drawGround,drawMonument,drawAirLane,environmentLamps,streetRoutes(){return [{points:streetRoute,halfWidth:60}];},release(){ground=null;groundLamps=false;bakedLayout=null;memorialSprite=null;memorialBitmap=null;memorialRequested=false;environmentRequested=false;hedgeSprite=null;pilotTree=null;greenTree=null;overhaulRequested=false;for(const key of Object.keys(overhaul))delete overhaul[key];}};})();
