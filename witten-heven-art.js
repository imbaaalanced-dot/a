/* Level 8 art: Kriegerdenkmal Witten-Heven. Reference-based composition
   (docs/WITTEN_HEVEN_PHOTO_REFERENCE_20261126.md): four dark basalt pillars
   with wrought-iron cross on a raised stone platform in a forest clearing,
   name-plate wall to the north, stone stairs at the southern entrance.
   Ground is baked once into a cached canvas; monument renders procedurally
   until the generated sprite lands in dist/assets/witten-heven/. */
(()=>{'use strict';
 const SIZE=3072,C={x:1536,y:1536};
 let ground=null,materialRevision=-1,allocations=0,monument=null;
 let monumentSprite=null,monumentRequested=false;
 const MONUMENT_URL='assets/witten-heven/monument-heven-style2.webp?v=witten-heven-monument1';
 const BOSS_URL='assets/witten-heven/boss-pfeilerwaechter-v1.webp?v=witten-heven-boss1';
 // Generated cutouts (Cloudinary "Witten heven", WebP-Derivate) drawn as overlays
 // on the baked ground: north name-plate wall, stair arch, southern stairs.
 // Low, anchored memorial furniture; stair geometry is baked into the ground.
 const ENV=[
  ['assets/witten-heven/gedenkwand-neutral.webp?v=witten-heven-env1',0,-345,100],
  ['assets/witten-heven/rest-laterne.webp?v=witten-heven-env1',-410,490,78],
  ['assets/witten-heven/rest-laterne.webp?v=witten-heven-env1',410,490,78],
  ['assets/witten-heven/rest-schale-flamme.webp?v=witten-heven-env1',-520,270,84],
  ['assets/witten-heven/rest-schale-flamme.webp?v=witten-heven-env1',520,270,84],
  ['assets/witten-heven/rest-pflanzkasten.webp?v=witten-heven-env1',-410,650,75],
  ['assets/witten-heven/rest-pflanzkasten.webp?v=witten-heven-env1',410,650,75]
 ];
 // Use the alpha bounds of the inspected original WebPs. Pixel coordinates
 // are scaled to the decoded image size, including a future CDN resize.
 const DETAIL=[
  ['mauer-gebogen-mitte',1024,473,76,19,885,454,370,-420,105],
  ['mauer-gebogen-mitte',1024,473,76,19,885,454,-370,-420,105],
  ['rest-bank-stein',768,512,66,182,616,234,450,550,48],
  ['rest-bank-stein',768,512,66,182,616,234,-450,550,48],
  ['rest-busch-gruen',768,768,69,93,628,605,460,740,100],
  ['rest-busch-gruen',768,768,69,93,628,605,-460,740,100]
 ];
 const WREATH=['rest-kranz',768,640,131,50,517,558,0,29,60];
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
 const TREES=['assets/witten-heven/baum1-herbst.webp?v=witten-heven-env1','assets/witten-heven/baum3-tanne.webp?v=witten-heven-env1','assets/witten-heven/baum4-tanne-klein.webp?v=witten-heven-env1','assets/witten-heven/baum5-birke.webp?v=witten-heven-env1'];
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
  for(let i=0;i<26;i++){const a=rand()*Math.PI*2,r=1130+rand()*300,x=Math.cos(a)*r,y=Math.sin(a)*r;
    if(Math.abs(x)>1480||Math.abs(y)>1480||!clear(x,y))continue;
    spots.push({u:TREES[i%TREES.length],x,y,h:250+rand()*130});}
  for(let i=0;i<6;i++){const a=rand()*Math.PI*2,r=980+rand()*380,x=Math.cos(a)*r,y=Math.sin(a)*r;
    if(clear(x,y))spots.push({u:FELSEN[i%FELSEN.length],x,y,h:110+rand()*90});}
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
 function randomGenerator(seed){let s=seed>>>0;return()=>{s=(s*1103515245+12345)&0x7fffffff;return s/0x7fffffff;};}
 function createGround(level){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=1536;allocations++;
  const q=canvas.getContext('2d');q.scale(.5,.5);
  const rand=randomGenerator(4711);
  // Forest floor base (level 8 has no authored ground tiles yet -> shared palette).
  q.fillStyle=globalThis.TD2GroundV3?.patternFor?.(q,8,'base')||globalThis.TD2Style2Materials?.forest||'#1d2c26';
  q.fillRect(0,0,SIZE,SIZE);
  // Open grassy clearing around the memorial hill.
  const clearing=q.createRadialGradient(C.x,C.y,120,C.x,C.y,760);
  clearing.addColorStop(0,'#3d4a3a');clearing.addColorStop(.62,'#2c3d31');clearing.addColorStop(1,'#1d2c2600');
  q.fillStyle=clearing;q.beginPath();q.arc(C.x,C.y,760,0,Math.PI*2);q.fill();
  // Leaf litter and undergrowth speckle.
  for(let i=0;i<1500;i++){
    const x=rand()*SIZE,y=rand()*SIZE,rx=10+rand()*80;
    q.fillStyle=['#74826417','#354f3b30','#a5a1810f','#4a3a2426'][i%4];
    q.beginPath();q.ellipse(x,y,rx,rx*(.26+rand()*.28),rand()-.5,0,Math.PI*2);q.fill();
  }
  // Dense bare-deciduous forest ring at the map edges.
  for(let i=0;i<130;i++){
    const a=rand()*Math.PI*2,r=1120+rand()*380,x=C.x+Math.cos(a)*r,y=C.y+Math.sin(a)*r;
    if(x<20||x>SIZE-20||y<20||y>SIZE-20)continue;
    q.fillStyle=i%3?'#16241cdd':'#1c2f24d8';
    q.beginPath();q.arc(x,y,26+rand()*34,0,Math.PI*2);q.fill();
    q.fillStyle='#3a3325aa';
    q.beginPath();q.arc(x,y,7+rand()*7,0,Math.PI*2);q.fill();
  }
  // Heven memorial courtyard: all static architecture is painted into the
  // same half-resolution ground cache. No new canvases or per-frame particles.
  function oval(x,y,rx,ry,color){
    q.fillStyle=color;q.beginPath();q.ellipse(x,y,rx,ry,0,0,Math.PI*2);q.fill();
  }
  function masonry(x,y,w,h){
    q.fillStyle='#252b28';q.fillRect(x,y+12,w,h);
    q.fillStyle='#777669';q.fillRect(x,y,w,h);
    q.fillStyle='#969180';q.fillRect(x,y,w,5);
    for(let row=8;row<h;row+=20){
      q.strokeStyle='#4b4d43';q.lineWidth=2;q.beginPath();q.moveTo(x,y+row);q.lineTo(x+w,y+row);q.stroke();
      for(let bx=34+(row%40?17:0);bx<w;bx+=68){q.beginPath();q.moveTo(x+bx,y+Math.max(0,row-20));q.lineTo(x+bx,y+row);q.stroke();}
    }
  }
  function tiles(x,y,rx,ry){
    oval(x,y+18,rx+18,ry+18,'#232c27');
    oval(x,y,rx+9,ry+9,'#92907a');
    q.save();q.beginPath();q.ellipse(x,y,rx,ry,0,0,Math.PI*2);q.clip();
    q.fillStyle='#66685c';q.fillRect(x-rx,y-ry,rx*2,ry*2);
    for(let row=0,yy=y-ry;yy<y+ry;yy+=35,row++){
      for(let xx=x-rx-(row%2)*26;xx<x+rx;xx+=52){
        q.fillStyle=['#626458','#696b60','#6d6d61','#5e6157'][Math.floor(rand()*4)];
        q.fillRect(xx+1,yy+1,50,33);
        q.fillStyle='#a5a18a55';q.fillRect(xx+2,yy+2,48,2);
        q.fillStyle='#252d284d';q.fillRect(xx+2,yy+31,48,2);q.fillRect(xx+49,yy+3,2,28);
        // Controlled stone grain and moss, generated once in the ground cache.
        if(rand()<.18){q.fillStyle='#46533d44';q.fillRect(xx+3,yy+24,12+rand()*22,6);}
        q.fillStyle='#aeb0a024';q.fillRect(xx+7+rand()*26,yy+8+rand()*14,8,2);
      }
    }
    q.restore();
  }
  // Upper terrace and lower, broad forecourt. The ellipse edge creates a
  // low retaining wall rather than a flat, outlined rectangle.
  tiles(C.x,C.y+35,560,395);
  tiles(C.x,C.y+440,440,355);
  // Recessed basins: keep them outside the authored combat lanes and slots.
  for(const side of [-1,1]){
    const x=C.x+side*600,y=C.y+455,rx=100,ry=105;
    oval(x,y+10,rx+15,ry+15,'#1c2927');
    oval(x,y,rx+8,ry+8,'#898b79');
    oval(x,y,rx,ry,'#244f51');
    // Stone spillway, luminous falling water and foam are baked into the
    // same static cache; no particle emitter or extra texture needed.
    masonry(x-35,y-93,70,26);
    q.fillStyle='#82c7c34d';q.fillRect(x-25,y-68,50,43);
    for(let i=0;i<7;i++){
      q.fillStyle=i%2?'#b4e5d477':'#438d9677';
      q.fillRect(x-24+i*7,y-68,3,36+(i%3)*3);
    }
    oval(x,y-26,32,8,'#a5e0d45c');
    for(let i=0;i<10;i++){
      const a=i*2.39996,r=30+rand()*40;
      oval(x+Math.cos(a)*r,y+Math.sin(a)*r,9+rand()*5,3,'#82a38b');
    }
    for(let i=0;i<3;i++){
      q.strokeStyle='#81bdba55';q.lineWidth=2;q.beginPath();
      q.ellipse(x,y-48,18+i*13,5+i*4,0,0,Math.PI*2);q.stroke();
    }
  }
  const w=level.hevenWall;
  masonry(C.x+w.left,C.y+w.top,w.right-w.left,w.bottom-w.top);
  // Stepped flanks and restrained teal memorial banners near the rear wall.
  for(const side of [-1,1]){
    for(let i=0;i<3;i++){
      const x=C.x+side*(265+i*55)-30,y=C.y-430+i*12;
      masonry(x,y,60,55);
    }
    const bx=C.x+side*320,by=C.y-417;
    q.fillStyle='#353b36';q.fillRect(bx-25,by-58,50,76);
    q.fillStyle='#a8a18a';q.fillRect(bx-28,by-62,56,8);
    q.fillStyle='#24524e';q.fillRect(bx-17,by-48,34,53);
    q.strokeStyle='#b89a5c';q.lineWidth=2;q.strokeRect(bx-17,by-48,34,53);
    q.beginPath();q.ellipse(bx,by-24,8,11,0,0,Math.PI*2);q.stroke();
  }
  for(const side of [-1,1]){
    // Short landscaped terrace walls, outside the path corridor.
    masonry(C.x+side*385-100,C.y+590,200,40);
    for(let i=0;i<12;i++){
      const x=C.x+side*(295+i*15),y=C.y+635+Math.sin(i*1.6)*8;
      oval(x,y,12,8,i%2?'#465e40':'#526744');
      if(i%3===0)oval(x,y-5,4,3,'#d7cdb1');
    }
  }
  // Each layer is painted across all real paths before the next layer.
  // Shared junctions therefore have no dark seams or duplicate outlines.
  for(const [color,width] of [['#252b28',122],['#96917c',108],['#55564e',84]]){
    for(const lane of level.paths)stroke(q,lane,color,width);
  }
  // Center-line markings follow the authored paths, never a painted shortcut.
  q.setLineDash([14,24]);
  for(const lane of level.paths)stroke(q,lane,'#c3ae795e',2);
  q.setLineDash([]);
  // The actual southern approach is the staircase: no floating cutout.
  const s=level.hevenPlatform.stair,sx=C.x+s.x-s.width/2,sy=C.y+s.top;
  q.fillStyle='#68695d';q.fillRect(sx,sy,s.width,s.bottom-s.top);
  for(let yy=sy;yy<C.y+s.bottom;yy+=24){
    q.fillStyle='#3d443d';q.fillRect(sx,yy,s.width,6);
    q.fillStyle='#9c9983';q.fillRect(sx+4,yy+6,s.width-8,3);
  }
  q.fillStyle='#454c43';q.fillRect(sx-8,sy,8,s.bottom-s.top);q.fillRect(sx+s.width,sy,8,s.bottom-s.top);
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
  return !!(monumentSprite?.complete&&monumentSprite.naturalWidth&&monumentSprite.naturalHeight);
 }
 function drawGround(ctx,level){
  const revision=globalThis.TD2GroundV3?.revision||0;
  if(!ground||materialRevision!==revision){ground=createGround(level);materialRevision=revision;}
  ctx.drawImage(ground,0,0,SIZE,SIZE);
  if(!envSpots)envSpots=computeSpots(level);
  for(const spot of envSpots){
    const img=loadSprite(spot.u);if(!img)continue;
    const w=spot.h*img.naturalWidth/img.naturalHeight;
    if(spot.flat)ctx.drawImage(img,C.x+spot.x-w/2,C.y+spot.y-spot.h/2,w,spot.h);
    else ctx.drawImage(img,C.x+spot.x-w/2,C.y+spot.y-spot.h,w,spot.h);
  }
  for(const [url,ox,oy,h] of ENV){
    const img=loadSprite(url);if(!img)continue;
    const w=h*img.naturalWidth/img.naturalHeight;
    ctx.drawImage(img,C.x+ox-w/2,C.y+oy-h,w,h);
  }
  for(const entry of DETAIL)detailSprite(ctx,entry);
 }
 function drawBoss(ctx,e,time=0){
  const img=bossImage();if(!img)return false;
  const h=300,w=h*img.naturalWidth/img.naturalHeight,bob=Math.sin(time*2)*3;
  ctx.drawImage(img,e.x-w/2,e.y-h+bob,w,h);
  return true;
 }
 function drawMonument(ctx,m){
  if(readyMonument()){
    const height=520,width=height*monumentSprite.naturalWidth/monumentSprite.naturalHeight;
    ctx.drawImage(monumentSprite,m.x-width/2,m.y-height+20,width,height);
  }else{
    if(!monument)monument=createMemorial();
    ctx.drawImage(monument,m.x-210,m.y-500,420,520);
  }
  detailSprite(ctx,WREATH,m);
 }
 function drawAirLane(ctx,level,active){
  if(!active)return;
  const a=level.airGate;ctx.save();try{
    ctx.setLineDash([11,17]);stroke(ctx,[a,C],'#8ac2d288',3);ctx.setLineDash([]);
    ctx.fillStyle='#9cdae2';ctx.textAlign='center';ctx.font='700 17px sans-serif';
    ctx.fillText('LUFTANGRIFF AUS DEM NORDEN',a.x,a.y-40);
  }finally{ctx.restore();}
 }
 globalThis.DenkmalWittenHevenArt={drawGround,drawMonument,drawAirLane,drawBoss,
  release(){globalThis.DenkmalAssets?.release?.('witten-heven-art');ownedSprites.clear();ground=null;monument=null;monumentSprite=null;monumentRequested=false;bossSprite=null;bossRequested=false;envSpots=null;},
  get allocations(){return allocations;}};
})();
