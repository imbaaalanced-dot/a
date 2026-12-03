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
  // Cloudinary-derived neutral memorial wall; no unverified furniture or lamps.
  ['assets/witten-heven/gedenkwand-neutral.webp?v=witten-heven-env2',0,-345,100]
 ];
 // Use the alpha bounds of the inspected original WebPs. Pixel coordinates
 // are scaled to the decoded image size, including a future CDN resize.
 const DETAIL=[
  // Broken-stone wall fragments and forest-floor plants from the Heven asset set.
  ['mauer-gebogen-mitte',1024,473,76,19,885,454,370,-420,105],
  ['mauer-gebogen-links',2560,960,0,0,2560,960,-370,-420,105],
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
    q.fillStyle='#41483d';q.fillRect(x,y,w,h);
    q.fillStyle='#666b59';q.fillRect(x,y,w,4);
    const stoneColors=['#586052','#50584b','#606657','#4b5447'];
    for(let row=0;row*18<h;row++){
      let offset=0,column=0;
      while(offset<w){
        const stoneWidth=Math.min(34+((row*19+column*13)%26),w-offset);
        q.fillStyle=stoneColors[(row+column)%stoneColors.length];
        q.fillRect(x+offset+1,y+row*18+1,Math.max(0,stoneWidth-2),Math.min(16,h-row*18-1));
        offset+=stoneWidth;column++;
      }
    }
  }
  function platform(x,y,rx,ry){
    oval(x,y+18,rx+18,ry+18,'#1b2822');
    oval(x,y,rx+8,ry+8,'#737062');
    q.save();q.beginPath();q.ellipse(x,y,rx,ry,0,0,Math.PI*2);q.clip();
    q.fillStyle='#5f6055';q.fillRect(x-rx,y-ry,rx*2,ry*2);
    // Compact, low-contrast flagstones keep the raised memorial legible.
    for(let row=0,yy=y-ry;yy<y+ry;yy+=30,row++){
      for(let xx=x-rx-(row%2)*22;xx<x+rx;xx+=44){
        q.fillStyle=['#5d5f54','#66665a','#626359'][Math.floor(rand()*3)];
        q.fillRect(xx+1,yy+1,42,28);
        q.fillStyle='#85816d44';q.fillRect(xx+2,yy+2,40,2);
        q.fillStyle='#343a3344';q.fillRect(xx+2,yy+26,40,2);
        if(rand()<.12){q.fillStyle='#46533d66';q.fillRect(xx+4,yy+21,10+rand()*18,4);}
      }
    }
    q.restore();
    q.strokeStyle='#99927a';q.lineWidth=8;q.beginPath();q.ellipse(x,y,rx+4,ry+4,0,0,Math.PI*2);q.stroke();
  }
  // A small raised stone dais under the memorial; the remaining clearing stays
  // grass, leaves, and low undergrowth instead of an ornamental paved courtyard.
  platform(C.x,C.y+12,220,120);

  const w=level.hevenWall;
  // Two low wings frame the monument, as in the reference view.
  masonry(C.x+w.left,C.y+w.top,-145-w.left,w.bottom-w.top);
  masonry(C.x+145,C.y+w.top,w.right-145,w.bottom-w.top);

  // Forest tracks are compact earth and leaf paths, not paved roads.
  // Shared junctions are painted layer-by-layer to avoid seams.
  for(const [color,width] of [['#20291f',126],['#514a39',108],['#6b6048',82]]){
    for(const lane of level.paths)stroke(q,lane,color,width);
  }
  // Sparse leaf and gravel flecks break the uniform edges without obscuring lanes.
  for(const lane of level.paths){
    for(let i=1;i<lane.length;i++){
      const a=lane[i-1],b=lane[i],length=Math.hypot(b.x-a.x,b.y-a.y),steps=Math.floor(length/34);
      for(let j=0;j<steps;j++){
        const t=(j+.5)/steps,x=a.x+(b.x-a.x)*t+(rand()-.5)*54,y=a.y+(b.y-a.y)*t+(rand()-.5)*54;
        q.fillStyle=['#9b895548','#36452d66','#b1a07a33'][Math.floor(rand()*3)];
        q.beginPath();q.ellipse(x,y,4+rand()*6,2+rand()*3,rand()*Math.PI,0,Math.PI*2);q.fill();
      }
    }
  }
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
  release(){globalThis.DenkmalAssets?.release?.('witten-heven-art');ownedSprites.clear();ground=null;monument=null;monumentSprite=null;monumentRequested=false;bossSprite=null;bossRequested=false;envSpots=null;},
  get allocations(){return allocations;}};
})();
