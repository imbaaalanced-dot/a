/* Level 8 art: Kriegerdenkmal Witten-Heven. Reference-based composition
   (docs/WITTEN_HEVEN_PHOTO_REFERENCE_20261126.md): four dark basalt pillars
   with wrought-iron cross on a small simple stone ledge on a grassy hill,
   one low curved broken-stone enclosure (neutral name-plate wall plus two
   local WebP wings), forest pulled closer around the clearing, and the
   southern staircase baked into the embankment with grass closing directly
   against its edges. Ground is baked into a cached canvas; all enemy
   lanes, build pads, spawns and wave data stay defined in levels.js. */
(()=>{'use strict';
 const SIZE=3072,C={x:1536,y:1536};
 let ground=null,groundPaths=null,groundStairs=null,groundCourtyard=null,materialRevision=-1,allocations=0,monument=null;
 const COURTYARD_URL='assets/witten-heven/denkmal-anlage-v3.webp?v=heven-kreuz-20261214';
 const STAIR_URL='assets/witten-heven/treppe-heven-v2.webp';
 let monumentSprite=null,monumentRequested=false;
 const MONUMENT_URL='assets/witten-heven/monument-heven-style2.webp?v=witten-heven-monument1';
 const BOSS_URL='assets/witten-heven/boss-pfeilerwaechter-v1.webp?v=witten-heven-boss1';
 // Local WebP environment cutouts only (dist/assets/witten-heven/, no CDN).
 // ONE low enclosure: the two curved broken-stone wings sit on the same
 // baseline as the neutral name-plate wall and connect directly to it,
 // replacing the former duplicated painted wall layer.
 const ENV=[
  ['assets/witten-heven/gedenkwand-neutral.webp?v=witten-heven-env2',0,18,55]
 ];
 const DETAIL=[
  ['mauer-gebogen-mitte',1024,473,76,19,885,454,155,18,55],
  ['mauer-gebogen-links',2560,960,0,0,2560,960,-185,18,55],
  ['rest-busch-gruen',768,768,69,93,628,605,460,740,100],
  ['rest-busch-gruen',768,768,69,93,628,605,-460,740,100]
 ];
 function detailSprite(ctx,entry,origin=C){
  const [name,iw,ih,cx,cy,cw,ch,ox,oy,h]=entry;
  const url='assets/witten-heven/'+name+'.webp?v=witten-heven-env1';
  const img=loadSprite(url);if(!img)return;
  const sx=img.naturalWidth/iw,sy=img.naturalHeight/ih,w=h*(cw*sx)/(ch*sy);
  const x=origin.x+ox,y=origin.y+oy;
  ctx.drawImage(img,cx*sx,cy*sy,cw*sx,ch*sy,x-w/2,y-h,w,h);
 }
 let bossSprite=null,bossRequested=false;
 // Environment cutouts placed with the Kirchende clearance rules
 // (>=150 px from paths, >=140 px from build slots, >=320 px from the monument).
 const AUTUMN_TREE='assets/witten-heven/baum1-herbst.webp?v=witten-heven-env1';
 const BIRCH_TREE='assets/witten-heven/baum5-birke.webp?v=witten-heven-env1';
 const BUSHES=['assets/witten-heven/busch-efeu.webp?v=witten-heven-env1','assets/witten-heven/busch-farn.webp?v=witten-heven-env1','assets/witten-heven/busch-gras.webp?v=witten-heven-env1','assets/witten-heven/busch-kugel.webp?v=witten-heven-env1','assets/witten-heven/rest-efeu.webp?v=witten-heven-env1','assets/witten-heven/rest-laub.webp?v=witten-heven-env1','assets/witten-heven/rest-busch-gruen.webp?v=witten-heven-env1'];
 const PLATES=['assets/witten-heven/platte1.webp?v=witten-heven-env1','assets/witten-heven/platte2.webp?v=witten-heven-env1','assets/witten-heven/platte3.webp?v=witten-heven-env1','assets/witten-heven/platte4.webp?v=witten-heven-env1','assets/witten-heven/platte5.webp?v=witten-heven-env1','assets/witten-heven/platte6.webp?v=witten-heven-env1','assets/witten-heven/platte7.webp?v=witten-heven-env1','assets/witten-heven/platte8.webp?v=witten-heven-env1'];
 const FELSEN=['assets/witten-heven/mauer-felsen.webp?v=witten-heven-env1','assets/witten-heven/rest-felsen-gross.webp?v=witten-heven-env1','assets/witten-heven/rest-felsen-klein.webp?v=witten-heven-env1'];
 let envSpots=null;
 const ownedSprites=new Set();
 function computeSpots(level){
  const rand=randomGenerator(9182),spots=[];
  const clear=(x,y)=>Math.hypot(x,y)>=320&&!(Math.abs(x)<800&&y>-600&&y<800)&&
    level.paths.every(p=>globalThis.DenkmalLevels.pathDistance({x:C.x+x,y:C.y+y},p)>=150)&&
    level.slots.every(s=>Math.hypot(s.x-(C.x+x),s.y-(C.y+y))>=140);
  for(let i=0;i<14;i++){const a=rand()*Math.PI*2,r=180+rand()*440,x=Math.cos(a)*r,y=Math.sin(a)*r;
    if(clear(x,y))spots.push({u:PLATES[i%PLATES.length],x,y,h:150+rand()*90,flat:true});}
  for(let i=0;i<26;i++){const a=rand()*Math.PI*2,r=420+rand()*620,x=Math.cos(a)*r,y=Math.sin(a)*r;
    if(clear(x,y))spots.push({u:BUSHES[i%BUSHES.length],x,y,h:80+rand()*80});}
  // Keep the first row of the forest outside the southern view corridor.
  for(let i=0;i<44;i++){const a=rand()*Math.PI*2,r=780+rand()*440,x=Math.cos(a)*r,y=Math.sin(a)*r;
    if(Math.abs(x)>1480||Math.abs(y)>1480||(y>0&&Math.abs(x)<740)||!clear(x,y))continue;
    if(spots.some(spot=>spot.u===AUTUMN_TREE&&Math.hypot(spot.x-x,spot.y-y)<190))continue;
    spots.push({u:AUTUMN_TREE,x,y,h:230+rand()*125});}
  for(let i=0;i<6;i++){const a=rand()*Math.PI*2,r=860+rand()*440,x=Math.cos(a)*r,y=Math.sin(a)*r;
    if(clear(x,y))spots.push({u:FELSEN[i%FELSEN.length],x,y,h:110+rand()*90});}
  // Guarantee every committed felsen sprite is placed at least once: the CDN
  // runtime inventory requires each active sprite to be drawn in-game, and a
  // shifted random stream must not silently drop a rock from the scene.
  for(const felsen of FELSEN){
   if(spots.some(s=>s.u===felsen))continue;
   for(let k=0;k<40;k++){
    const a=rand()*Math.PI*2,r=860+rand()*440,x=Math.cos(a)*r,y=Math.sin(a)*r;
    if(Math.sin(a)*r>620&&Math.abs(Math.cos(a)*r)<620)continue;
    if(!clear(x,y))continue;
    spots.push({u:felsen,x,y,h:110+rand()*90});break;
   }
  }
  // Right-hand birch frame (PR #551 follow-up): reference shows mostly bare
  // branches; no bare-branch asset exists, birch is the closest local asset.
  spots.push({u:BIRCH_TREE,x:510,y:-45,h:340});
  spots.push({u:BIRCH_TREE,x:430,y:-330,h:240});
  spots.push({u:BUSHES[3],x:345,y:-180,h:95});
  return spots;
 }
 function loadSprite(url){
  if(globalThis.DenkmalAssets?.ready){
   if(!ownedSprites.has(url)&&globalThis.DenkmalAssets.retain){
    ownedSprites.add(url);
    globalThis.DenkmalAssets.retain('witten-heven-art',[url]);
   }
   const img=globalThis.DenkmalAssets.ready(url);
   return img&&img.naturalWidth&&img.naturalHeight?img:null;
  }
  return null;
 }
 function bossImage(){
  if(globalThis.DenkmalAssets?.ready)return loadSprite(BOSS_URL);
  if(!bossRequested){
   bossRequested=true;
   if(typeof Image==='function'){bossSprite=new Image();bossSprite.decoding='async';bossSprite.src=BOSS_URL;}
  }
  return bossSprite?.complete&&bossSprite.naturalWidth?bossSprite:null;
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
 function createGround(level,stairs,courtyard){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=1536;allocations++;
  const q=canvas.getContext('2d');q.scale(.5,.5);
  const rand=randomGenerator(4711);
  const laneClear=(x,y,min)=>level.paths.every(p=>globalThis.DenkmalLevels.pathDistance({x,y},p)>=min);
  const textured=globalThis.TD2GroundV3?.meadow?.(q,8);
  if(!textured){
   q.fillStyle=globalThis.TD2Style2Materials?.forest||'#1d2c26';
   q.fillRect(0,0,SIZE,SIZE);
  }
  // Open grassy clearing around the memorial hill.
  const clearing=q.createRadialGradient(C.x,C.y,120,C.x,C.y,760);
  clearing.addColorStop(0,textured?'#9aa4523d':'#565b3b');clearing.addColorStop(.62,textured?'#39473330':'#394733');clearing.addColorStop(1,'#1d2c2600');
  q.fillStyle=clearing;q.beginPath();q.arc(C.x,C.y,760,0,Math.PI*2);q.fill();
  // Broad lit crest and shaded downhill face make one continuous grassy bank.
  q.save();q.translate(C.x,C.y+95);q.scale(1,.58);
  const hill=q.createRadialGradient(-100,-100,30,0,0,490);
  hill.addColorStop(0,'#a8a96959');hill.addColorStop(.52,'#53644242');hill.addColorStop(1,'#34452c00');
  q.fillStyle=hill;q.beginPath();q.arc(0,0,490,0,Math.PI*2);q.fill();q.restore();
  // Grassy hill texture: small tufts instead of bare leaf speckle only.
  for(let i=0;i<260;i++){
    const a=rand()*Math.PI*2,r=90+rand()*680,x=C.x+Math.cos(a)*r,y=C.y+Math.sin(a)*r*.9;
    q.fillStyle=['#4d5f40aa','#5c6f4c88','#3e523366'][i%3];
    q.beginPath();q.ellipse(x,y,7+rand()*10,3+rand()*3,rand()*Math.PI,0,Math.PI*2);q.fill();
  }
  // Leaf litter and undergrowth speckle (muted, mossy palette).
  for(let i=0;i<1500;i++){
    const x=rand()*SIZE,y=rand()*SIZE,rx=10+rand()*80;
    q.fillStyle=['#74826417','#354f3b30','#a5a1810f','#4a3a2420','#55684a2a'][i%5];
    q.beginPath();q.ellipse(x,y,rx,rx*(.26+rand()*.28),rand()-.5,0,Math.PI*2);q.fill();
  }
  // Dense deciduous forest pulled closer to the memorial (reference photos -0/-1);
  // lane corridors stay open and the grassy slope in front of the stairs stays free.
  for(let i=0,placed=0;i<240&&placed<150;i++){
    const a=rand()*Math.PI*2,r=780+rand()*620,x=C.x+Math.cos(a)*r,y=C.y+Math.sin(a)*r;
    if(x<40||x>SIZE-40||y<40||y>SIZE-40)continue;
    const ox=x-C.x,oy=y-C.y;
    if(oy>620&&Math.abs(ox)<620)continue;
    if(!laneClear(x,y,130))continue;
    if(!level.slots.every(s=>Math.hypot(s.x-x,s.y-y)>=140))continue;
    q.fillStyle=i%3?'#16241cdd':'#1c2f24d8';
    q.beginPath();q.ellipse(x,y,26+rand()*34,26+rand()*34,rand()*Math.PI,0,Math.PI*2);q.fill();
    q.fillStyle='#3a3325aa';
    q.beginPath();q.ellipse(x,y,7+rand()*7,5+rand()*5,rand()*.5,0,Math.PI*2);q.fill();
    globalThis.DenkmalForest?.drawCrown?.(q,x,y+35,68+i%19,i);
    placed++;
  }
  function oval(x,y,rx,ry,color){q.fillStyle=color;q.beginPath();q.ellipse(x,y,rx,ry,0,0,Math.PI*2);q.fill();}
  // Small simple stone ledge under the memorial (reference -3): a plain low
  // ledge with a few irregular slabs - no round paved plaza, no flagstone ring.
  function ledge(x,y){
    oval(x,y+8,142,38,'#232b23');
    const plates=[['#5e5c4f',-118,-40,150,64],['#66614f',-34,-58,120,70],['#565446',44,-34,100,58]];
    for(const [color,px,py,pw,ph] of plates){
      q.fillStyle=color;
      q.fillRect(x+px+(rand()-.5)*10,y+py+(rand()-.5)*8,pw,ph);
      q.fillStyle='#7a745c33';q.fillRect(x+px+3,y+py+3,pw-6,3);
    }
    for(let k=0;k<8;k++){q.fillStyle='#46533d55';q.beginPath();
      q.ellipse(x-100+rand()*200,y-46+rand()*76,5+rand()*9,3+rand()*3,rand()*.5,0,Math.PI*2);q.fill();}
    for(let k=0;k<22;k++){
      const a=rand()*Math.PI*2,rr=150+rand()*26;
      q.fillStyle=['#3c4d36b8','#4a5c3ea0','#54644580'][k%3];
      q.beginPath();q.ellipse(x+Math.cos(a)*rr,y+Math.sin(a)*rr*.55,9+rand()*12,4+rand()*3,a,0,Math.PI*2);q.fill();
    }
  }
  if(!courtyard)ledge(C.x,C.y+12);
  // ONE low enclosure comes from the local WebP wall sprites (ENV/DETAIL);
  // the former second painted masonry layer is deliberately gone.
  // Enemy lanes: narrow trodden earth paths with soft edges (reference -0/-1),
  // muted and recessed against the grass; lane coordinates stay in levels.js.
  // Extend the grassy bank toward the southeast stair landing.
  const stair=level.hevenPlatform.stair;
  q.save();q.translate(C.x+stair.x*.65,C.y+stair.top-20);q.scale(1,.72);
  const bank=q.createRadialGradient(0,-35,20,0,0,245);
  bank.addColorStop(0,'#67774e88');bank.addColorStop(.56,'#586b4866');bank.addColorStop(1,'#34452c00');
  q.fillStyle=bank;q.beginPath();q.arc(0,0,245,0,Math.PI*2);q.fill();q.restore();
  for(const [color,width] of [['#1a221ccc',92],['#3d382ccc',68],['#6a604c',44]]){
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
  globalThis.DenkmalTerrain?.finishGround?.(q,8,level);
  if(courtyard)return canvas;
  // The actual lane crosses the center of the upper half of the stair zone.
  // The lower half is the grassy approach visible below the shallow stone steps.
  const s=stair,sx=C.x+s.x-s.width/2,sy=C.y+s.top,b=(s.bottom-s.top)/2;
  q.beginPath();
  q.moveTo(sx-14+(rand()-.5)*8,sy-6);
  q.lineTo(sx+s.width+14+(rand()-.5)*8,sy-10);
  q.lineTo(sx+s.width+22+(rand()-.5)*10,sy+b+16);
  q.lineTo(sx-22+(rand()-.5)*10,sy+b+12);
  q.closePath();q.fillStyle='#2a332a';q.fill();
  if(stairs){
    q.drawImage(stairs,sx,sy,s.width,b);
  }else{
    const steps=7,sh=b/steps;
    for(let i=0;i<steps;i++){
      const yy=sy+i*sh;
      q.fillStyle='#61604f';q.fillRect(sx-6+(rand()-.5)*4,yy+2,s.width+12,sh-5);
      q.fillStyle='#3a4038';q.fillRect(sx-6,yy+sh-7,s.width+12,5);
      q.fillStyle='#77735d';q.fillRect(sx-2,yy+5,s.width+4,3);
      if(rand()<.6){q.fillStyle='#46533d66';q.beginPath();
        q.ellipse(sx+10+rand()*(s.width-20),yy+sh*.6,6+rand()*8,3+rand()*2,rand()*.4,0,Math.PI*2);q.fill();}
    }
  }
  for(let k=0;k<26;k++){
    const side=k%2?1:-1,yy=sy+8+rand()*(b-16),off=s.width/2+6+rand()*16;
    q.fillStyle=['#3c4d36cc','#4a5c3eb8','#54644596'][k%3];
    q.beginPath();q.ellipse(C.x+s.x+side*off,yy,10+rand()*14,4+rand()*4,side*.3,0,Math.PI*2);q.fill();
  }
  return canvas;
 }
 function createMemorial(){
  // Procedural stand-in for the generated four-pillar sprite: dark basalt
  // pillars, wrought-iron cross, central gold-plate (text stays unreadable).
  const canvas=document.createElement('canvas');canvas.width=420;canvas.height=520;allocations++;
  const q=canvas.getContext('2d');q.translate(210,500);q.lineJoin='round';
  q.fillStyle='#15272386';q.beginPath();q.ellipse(8,8,190,32,0,0,Math.PI*2);q.fill();
  q.fillStyle='#4a463c';q.fillRect(-170,-26,340,34);
  q.fillStyle='#6d6858';q.fillRect(-170,-34,340,14);
  const pillar=(x)=>{q.fillStyle='#3b3a38';q.fillRect(x,-360,52,334);
    q.fillStyle='#575650';q.fillRect(x+6,-360,14,334);
    q.fillStyle='#2c2b29';q.fillRect(x+38,-360,14,334);
    q.fillStyle='#4c4b46';q.fillRect(x,-372,52,14);};
  pillar(-150);pillar(-60);pillar(30);pillar(120);
  // Central gold inscription plate between the middle pillars.
  q.fillStyle='#8a6a3b';q.fillRect(-34,-240,68,150);
  q.fillStyle='#d9a45b';q.fillRect(-28,-234,56,138);
  q.strokeStyle='#6b5228';q.lineWidth=3;
  for(let i=0;i<6;i++){q.beginPath();q.moveTo(-20,-214+i*22);q.lineTo(20,-214+i*22);q.stroke();}
  // Wrought-iron cross on a thin rod between the middle pillars.
  q.strokeStyle='#1c1c20';q.lineWidth=7;q.beginPath();q.moveTo(0,-372);q.lineTo(0,-452);q.stroke();
  q.lineWidth=8;q.beginPath();q.moveTo(-26,-428);q.lineTo(26,-428);q.stroke();
  q.lineWidth=8;q.beginPath();q.moveTo(0,-470);q.lineTo(0,-404);q.stroke();
  return canvas;
 }
 function readyMonument(){
  if(globalThis.DenkmalAssets?.ready){
   monumentSprite=loadSprite(MONUMENT_URL);
   return !!(monumentSprite?.naturalWidth&&monumentSprite.naturalHeight);
  }
  if(!monumentRequested){
   monumentRequested=true;
   if(typeof Image==='function'){monumentSprite=new Image();monumentSprite.decoding='async';monumentSprite.src=MONUMENT_URL;}
  }
  return !!(monumentSprite?.complete&&monumentSprite.naturalWidth);
 }
 function drawGround(ctx,level){
  // Direct starts bypass the earlier chapters' material loaders.
  if(!ground)globalThis.TD2GroundV3?.load?.();
  const revision=globalThis.TD2GroundV3?.revision||0;
  const courtyard=loadSprite(COURTYARD_URL);
  const stairs=courtyard?null:loadSprite(STAIR_URL);
  if(groundPaths!==level.paths)envSpots=null;
  if(!ground||materialRevision!==revision||groundPaths!==level.paths||groundStairs!==stairs||groundCourtyard!==courtyard){
   ground=createGround(level,stairs,courtyard);
   groundPaths=level.paths;groundStairs=stairs;groundCourtyard=courtyard;materialRevision=revision;
  }
  ctx.drawImage(ground,0,0,SIZE,SIZE);
  if(!envSpots)envSpots=computeSpots(level);
  for(const spot of envSpots){
   const img=loadSprite(spot.u);if(!img)continue;
   const w=spot.h*img.naturalWidth/img.naturalHeight;
   if(spot.flat)ctx.drawImage(img,C.x+spot.x-w/2,C.y+spot.y-spot.h/2,w,spot.h);
   else ctx.drawImage(img,C.x+spot.x-w/2,C.y+spot.y-spot.h,w,spot.h);
  }
  if(courtyard){
   for(const entry of DETAIL)if(!entry[0].startsWith('mauer-'))detailSprite(ctx,entry,C);
   return;
  }
  for(const [url,ox,oy,h] of ENV){
   const img=loadSprite(url);if(!img)continue;
   const w=h*img.naturalWidth/img.naturalHeight;
   ctx.drawImage(img,C.x+ox-w/2,C.y+oy-h,w,h);
  }
  const wallOrigin=level.paths===level.hevenLegacyPaths?{x:C.x,y:C.y-198}:C;
  for(const entry of DETAIL)detailSprite(ctx,entry,entry[0].startsWith('mauer-')?wallOrigin:C);
 }
 function drawBoss(ctx,e,time=0){
  const img=bossImage();if(!img)return false;
  // The cutout has a 27px transparent foot margin at source height 775.
  // Anchor the lowest foot to the lane, also on the compact CDN variant.
  const h=194,w=h*img.naturalWidth/img.naturalHeight;
  ctx.drawImage(img,e.x-w/2,e.y-h*748/775,w,h);
  return true;
 }
 function drawMonument(ctx,m){
  const courtyard=loadSprite(COURTYARD_URL);
  if(courtyard){
   // Stay below the northern campaign pads at y -430 (projected depth 0.82).
   const height=440,width=height*courtyard.naturalWidth/courtyard.naturalHeight;
   // The stair foot sits at 63% of the sprite width and meets the center path.
   ctx.drawImage(courtyard,m.x-width*.63,m.y-height+125,width,height);
  }else if(readyMonument()){
   const height=520,width=height*monumentSprite.naturalWidth/monumentSprite.naturalHeight;
   ctx.drawImage(monumentSprite,m.x-width/2,m.y-height+20,width,height);
  }else{
   if(!monument)monument=createMemorial();
   ctx.drawImage(monument,m.x-210,m.y-500,420,520);
  }

 }
 function drawAirLane(ctx,level,active){
  if(!active)return;
  const a=level.airGate;ctx.save();try{
   // Keep the approach visible without drawing through the upright memorial.
   const end={x:C.x,y:C.y-700};
   ctx.setLineDash([11,17]);stroke(ctx,[a,end],'#8ac2d288',3);ctx.setLineDash([]);
   ctx.fillStyle='#9cdae2';ctx.textAlign='center';ctx.font='700 17px sans-serif';
   ctx.fillText('LUFTANGRIFF AUS DEM NORDEN',a.x,a.y-40);
  }finally{ctx.restore();}
 }
 globalThis.DenkmalWittenHevenArt={drawGround,drawMonument,drawAirLane,drawBoss,
  sceneUrls(){
   // The V3 courtyard includes the walls, staircase and memorial.
   const spots=computeSpots(globalThis.DenkmalLevels.levels[8]);
   return [...new Set([...spots.map(spot=>spot.u),BUSHES[6],BOSS_URL])];
  },
  release(){globalThis.DenkmalAssets?.release?.('witten-heven-art');ownedSprites.clear();ground=null;groundPaths=null;groundStairs=null;groundCourtyard=null;monument=null;monumentSprite=null;monumentRequested=false;bossSprite=null;bossRequested=false;envSpots=null;},
  get allocations(){return allocations;}};
})();
