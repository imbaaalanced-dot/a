/* Burg Blankenstein, Hattingen. The playable courtyard and approaches are
 * schematic. The upright gate tower is anchored at the door, the objective. */
(()=>{
 'use strict';
 const C=1536, SIZE=C*2;
 const assets=globalThis.DenkmalAssets;
 const urls=assets.levelAssets[11];
 let ground=null;

 function bake(level,valley,tree,bush,forestFloor,courtyardStone,roadStone,ringGate,stoneHouse,portal,fern,crown,trunk){
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=C;
  const q=canvas.getContext('2d',{alpha:false});
  q.scale(.5,.5);
  let seed=20261224;
  function rand(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296;}
  function polygon(points){
   q.beginPath();
   for(const [x,y] of points)q.lineTo(C+x,C+y);
   q.closePath();
  }
  function shadow(x,y,w,h){
   q.save();q.translate(x,y);q.scale(w,h);
   const fade=q.createRadialGradient(0,0,.1,0,0,1);
   fade.addColorStop(0,'#111414b8');fade.addColorStop(1,'#11141400');
   q.fillStyle=fade;q.fillRect(-1,-1,2,2);
   q.restore();
  }

  const field=q.createLinearGradient(0,720,0,SIZE);
  field.addColorStop(0,'#273b3a');field.addColorStop(.39,'#41483a');field.addColorStop(1,'#292f26');
  const forest=q.createPattern(forestFloor,'repeat');
  q.fillStyle=forest;q.fillRect(0,0,SIZE,SIZE);
  q.globalAlpha=.52;q.fillStyle=field;q.fillRect(0,0,SIZE,SIZE);q.globalAlpha=1;
  for(let i=0;i<6500;i++){
   const x=rand()*SIZE,y=930+rand()*(SIZE-930);
   q.fillStyle=['#68734b59','#83805a37','#171f1d54','#a39a682e'][i%4];
   q.fillRect(x,y,2+rand()*12,1+rand()*3);
  }

  // The valley fades into the edge of the hill before the playable courtyard.
  if(valley){
   q.drawImage(valley,0,0,SIZE,1320);
   const edge=q.createLinearGradient(0,1000,0,1320);
   edge.addColorStop(0,'#39443500');edge.addColorStop(1,'#394435');
   q.fillStyle=edge;q.fillRect(0,1000,SIZE,320);
   const seam=q.createLinearGradient(0,1320,0,1420);
   seam.addColorStop(0,'#394435');seam.addColorStop(1,'#39443500');
   q.fillStyle=seam;q.fillRect(0,1320,SIZE,100);
  }

  const ridge=[[-975,-155],[-742,-272],[-430,-336],[-236,-392],[-70,-470],
   [119,-520],[256,-509],[375,-385],[559,-271],[817,-192],[943,28],[835,250],[-877,281]];
  polygon(ridge);
  q.lineJoin='round';q.lineWidth=44;q.strokeStyle='#222b25';q.stroke();
  const grass=q.createLinearGradient(0,C-385,0,C+290);
  grass.addColorStop(0,'#353e2e');grass.addColorStop(1,'#575744');
  q.fillStyle=forest;q.fill();
  q.globalAlpha=.55;q.fillStyle=grass;q.fill();q.globalAlpha=1;
  const courtyard=[[-342,-165],[-212,-241],[166,-237],[307,-140],[391,18],
   [349,176],[207,248],[-175,255],[-345,195],[-393,68]];
  polygon(courtyard);
  q.lineJoin='round';q.lineCap='round';
  q.lineWidth=88;q.strokeStyle='#46543ccc';q.stroke();
  q.lineWidth=48;q.strokeStyle='#2c3628ee';q.stroke();
  q.lineWidth=18;q.strokeStyle='#8a8066';q.stroke();
  q.fillStyle=q.createPattern(courtyardStone||roadStone,'repeat');q.fill();

  // Draw each shared stretch once so the approach lanes merge cleanly.
  q.beginPath();
  for(const path of level.paths){
   q.moveTo(path[0].x,path[0].y);
   for(const point of path.slice(1))q.lineTo(point.x,point.y);
  }
  q.lineCap='round';
  q.lineWidth=101;q.strokeStyle='#342e2785';q.stroke();
  q.lineWidth=88;q.strokeStyle='#9c907288';q.stroke();
  q.lineWidth=74;q.strokeStyle=q.createPattern(courtyardStone||roadStone,'repeat');q.stroke();
  q.strokeStyle='#d5bc8c30';q.stroke();

  // Low remnants of the ring wall above the forecourt. The rear line is
  // intentionally schematic and lies clear of every ground route and pad.
  const west=[[-780,-211],[-638,-275],[-451,-319],[-249,-355],[-82,-358]];
  const east=[[47,-357],[243,-329],[416,-285],[552,-233],[695,-183]];
  for(const wall of [west,east]){
   for(let i=1;i<wall.length;i++){
    const [x,y]=wall[i-1],[nextX,nextY]=wall[i];
    const length=Math.hypot(nextX-x,nextY-y);
    q.save();q.translate(C+x,C+y);q.rotate(Math.atan2(nextY-y,nextX-x));
    q.fillStyle='#191f1d94';q.fillRect(0,-6,length+3,23);
    q.fillStyle='#55554b';q.fillRect(0,-28,length+2,32);
    for(let row=0;row<3;row++){
     for(let step=0;step<length;step+=18){
      const offset=row%2===0?0:8;
      if(step+offset>=length)continue;
      q.fillStyle=['#756f60','#918271','#676457','#80796a'][Math.floor(rand()*4)];
      q.fillRect(step+offset,-25+row*9,Math.min(17,length-step-offset),8);
     }
    }
    q.fillStyle='#a4977a';q.fillRect(0,-31,length+2,5);
    q.fillStyle='#817967';q.fillRect(0,-35,length+2,4);
    q.restore();
   }
  }

  // Authored, freestanding masonry sprites on the rear ridge and outside
  // the played approaches. Keep the actual castle collision and routes intact.
  function prop(image,x,y,width,anchor=.5){
   if(!image)return;
   const height=width*image.naturalHeight/image.naturalWidth;
   shadow(x,y,width*.46,width*.12);
   q.drawImage(image,x-width*anchor,y-height,width,height);
  }
  prop(ringGate,C-525,C-275,395,.52);
  prop(stoneHouse,C+675,C+675,255,.52);
  // Portal base is at the *actual* ground gate, never at the air lane.
  for(const g of level.gates)prop(portal,g.x,g.y,126);

  const plants=[
   [tree,-1010,-68,223],[tree,-860,-263,178],[tree,-640,-343,195],
   [tree,639,-321,210],[tree,857,-196,220],[tree,1050,61,239],
   [tree,-1000,435,205],[tree,994,495,197],[tree,945,836,230],
   [tree,-955,935,206],[tree,-526,938,181],[tree,345,1040,185],
   [bush,-680,83,104],[bush,492,-52,97],[bush,674,259,114],
   [bush,-875,582,102],[bush,542,735,121],[bush,-352,785,105],
   [fern,-850,150,79],[fern,470,585,76],[fern,-430,890,75],[fern,875,115,78]
  ];
  for(const [image,x,y,width] of plants){
   if(!image)continue;
   const height=width*image.naturalHeight/image.naturalWidth;
   shadow(C+x,C+y,width*.62,width*.18);
   q.drawImage(image,C+x-width/2,C+y-height,width,height);
  }

  // Only decorative edge vegetation; canopy remains clear of build pads.
  if(trunk&&crown){
   for(const [x,y,w] of [[-1020,350,185],[1050,760,205]]){
    prop(trunk,C+x,C+y,w*.42);
    prop(crown,C+x,C+y-w*.64,w);
   }
  }
  shadow(C-38,C-24,282,48);
  return canvas;
 }

 function drawGround(ctx,level,camera,width,height){
  if(!ground)ground=bake(level,...urls.slice(1).map(url=>assets.ready(url)));
  const left=Math.max(0,camera.x-32),top=Math.max(0,camera.y-32);
  const right=Math.min(SIZE,camera.x+width+32),bottom=Math.min(SIZE,camera.y+height+32);
  const w=right-left,h=bottom-top;
  ctx.fillStyle='#222b23';ctx.fillRect(camera.x-32,camera.y-32,width+64,height+64);
  ctx.drawImage(ground,left/2,top/2,w/2,h/2,left,top,w,h);
 }
 function drawMonument(ctx,m){
  const tower=assets.ready(urls[0]);
  if(!tower)return false;
  const width=455,height=width*tower.naturalHeight/tower.naturalWidth;
  // User's entrance sits at ~74% of sprite width, near 91% of height.
  ctx.drawImage(tower,m.x-width*.74,m.y-height*.91,width,height);
  return true;
 }
 function drawAirLane(ctx,level){
  const {x,y}=level.airGate;
  ctx.save();
  ctx.strokeStyle='#a8dae3ad';ctx.lineWidth=4;ctx.setLineDash([12,16]);
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(C,C-450);ctx.stroke();
  ctx.setLineDash([]);ctx.beginPath();ctx.moveTo(C-15,C-469);ctx.lineTo(C,C-450);
  ctx.lineTo(C+15,C-469);ctx.stroke();
  ctx.fillStyle='#c1e0e5';ctx.textAlign='center';ctx.font='700 18px sans-serif';
  ctx.fillText(document.documentElement.lang==='en'?'AIR APPROACH FROM THE VALLEY':'LUFT AUS DEM RUHRTAL',x,y-24);
  ctx.restore();
 }
 globalThis.DenkmalBlankensteinArt={drawGround,drawMonument,drawAirLane,release(){ground=null;}};
})();
