/* Ehrenmal Hemer-Westig: compact vector art. Small park between Iserlohner
 * Straße and Lohstraße: light gravel paths on dark lawn, the semi-circular
 * arc wall in the west as backdrop and objective, dark bowed paving on the
 * forecourt, quarry-stone walls and old deciduous trees. Gameplay
 * approximation from the reference photos, not survey data. */
(()=>{'use strict';
let ground=null;
const size=3072;
const cx=1536,cy=1536;
function segDist(px,py,ax,ay,bx,by){const dx=bx-ax,dy=by-ay,t=Math.max(0,Math.min(1,((px-ax)*dx+(py-ay)*dy)/(dx*dx+dy*dy||1)));return Math.hypot(px-ax-t*dx,py-ay-t*dy);}
function pathClear(x,y,path,margin){for(let j=1;j<path.length;j++){if(segDist(x,y,path[j-1].x,path[j-1].y,path[j].x,path[j].y)<margin)return false;}return true;}
function bake(level){
  const c=document.createElement('canvas');c.width=c.height=1536;const q=c.getContext('2d');q.scale(.5,.5);
  // Park lawn.
  q.fillStyle='#31402e';q.fillRect(0,0,size,size);
  const shade=q.createRadialGradient(cx,cy,80,cx,cy,950);
  shade.addColorStop(0,'rgba(64,78,58,.35)');shade.addColorStop(1,'rgba(36,48,36,.2)');
  q.fillStyle=shade;q.fillRect(0,0,size,size);
  // Dark bowed paving on the forecourt in front of the arc wall.
  q.save();q.translate(cx,cy);
  q.fillStyle='#3f3d38';q.beginPath();q.ellipse(-60,20,340,220,0,0,Math.PI*2);q.fill();
  q.strokeStyle='rgba(66,64,58,.8)';q.lineWidth=3;
  for(let r=90;r<=330;r+=48){q.beginPath();q.ellipse(-60,20,r*.95,r*.62,0,0,Math.PI*2);q.stroke();}
  // Leaves scattered over the paving.
  let seed=11;const rand=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);
  q.fillStyle='rgba(122,96,50,.4)';
  for(let i=0;i<70;i++){const a=rand()*Math.PI*2,r=rand()*300;q.beginPath();q.ellipse(-60+Math.cos(a)*r*.95,20+Math.sin(a)*r*.6,4,2.5,rand()*3,0,7);q.fill();}
  q.restore();
  // Quarry-stone wall along the north edge and the small wall yard to the east.
  q.fillStyle='#4c4842';q.fillRect(cx-1250,cy-1210,2500,54);
  q.strokeStyle='#37342f';q.lineWidth=3;
  for(let x=cx-1250;x<cx+1250;x+=64){q.strokeRect(x,cy-1210,64,54);}
  q.fillStyle='#4c4842';q.fillRect(cx+900,cy+320,300,44);q.fillRect(cx+900,cy+560,300,44);q.fillRect(cx+1160,cy+320,44,284);
  // Old deciduous trees behind and beside the wall (west).
  const crowns=[[-520,-560,110],[-760,-300,130],[-620,120,120],[-820,-40,100],[-460,420,115],[-700,480,105],[520,-760,95],[880,-880,120],[1180,-560,105]];
  for(const [x,y,r] of crowns){
    q.fillStyle='#26382a';q.beginPath();q.arc(cx+x,cy+y,r,0,7);q.fill();
    q.fillStyle='#2d4231';q.beginPath();q.arc(cx+x-r*.3,cy+y-r*.3,r*.66,0,7);q.fill();
    q.fillStyle='#3b3227';q.fillRect(cx+x-10,cy+y+r*.5,20,r*.55);
  }
  // Grass tufts and shrubs on the lawn, kept clear of paths and pads.
  for(let i=0;i<150;i++){
    const x=rand()*size,y=rand()*size;
    if(Math.hypot(x-cx+60,y-cy-20)<360)continue;
    if(level.slots.some(s=>Math.hypot(x-s.x,y-s.y)<130))continue;
    if(level.paths.some(p=>!pathClear(x,y,p,95)))continue;
    q.fillStyle=i%2?'rgba(70,88,58,.5)':'rgba(56,74,54,.5)';
    q.beginPath();q.ellipse(x,y,9+rand()*8,4+rand()*3,rand()*3,0,7);q.fill();
  }
  return c;
}
function drawGround(ctx,level,camera,width,height){
  if(!ground)ground=bake(level);
  const x=Math.max(0,camera.x-32),y=Math.max(0,camera.y-32),w=Math.min(size-x,width+64),h=Math.min(size-y,height+64);
  ctx.fillStyle='#31402e';ctx.fillRect(camera.x-32,camera.y-32,width+64,height+64);
  if(w>0&&h>0)ctx.drawImage(ground,x/2,y/2,w/2,h/2,x,y,w,h);
}
/* The arc wall: semi-circular, opening east, central high tablet with a
 * curved top. The combat objective stands on the forecourt in front of it.
 * state = {echo:number, pulse:number} drives the echo shimmer along the wall. */
function drawMonument(ctx,m,state){
  ctx.save();ctx.translate(m.x,m.y);
  ctx.fillStyle='#10181555';ctx.beginPath();ctx.ellipse(10,34,150,34,0,0,Math.PI*2);ctx.fill();
  // Wall arc, bulging west, opening east.
  ctx.strokeStyle='#5d5a52';ctx.lineWidth=54;ctx.lineCap='round';
  ctx.beginPath();ctx.arc(10,18,238,Math.PI*.5,Math.PI*1.5);ctx.stroke();
  ctx.strokeStyle='#4a4741';ctx.lineWidth=38;
  ctx.beginPath();ctx.arc(10,18,238,Math.PI*.5,Math.PI*1.5);ctx.stroke();
  // Block joints.
  ctx.strokeStyle='rgba(50,48,44,.7)';ctx.lineWidth=2;
  for(let a=.52;a<=1.48;a+=.045){
    const x1=10+Math.cos(Math.PI*a)*220,y1=18+Math.sin(Math.PI*a)*220;
    ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x1+Math.cos(Math.PI*a)*38,y1+Math.sin(Math.PI*a)*38);ctx.stroke();
  }
  // Central tablet with curved top.
  ctx.save();ctx.translate(-220,0);
  ctx.fillStyle='#67635a';
  ctx.beginPath();ctx.moveTo(-92,18);ctx.lineTo(-92,-120);ctx.quadraticCurveTo(0,-186,92,-120);ctx.lineTo(92,18);ctx.closePath();ctx.fill();
  ctx.strokeStyle='#3d3a35';ctx.lineWidth=3;ctx.stroke();
  // Inscription "DIE OPFER MAHNEN HALTET FRIEDEN!" in raised bronze letters.
  ctx.fillStyle='#8a6f3f';ctx.font='700 13px sans-serif';ctx.textAlign='center';
  ctx.fillText('DIE',-44,-132);ctx.fillText('OPFER',-44,-114);ctx.fillText('MAHNEN',-44,-96);
  ctx.fillStyle='#a5854d';ctx.fillText('HALTET',-44,-72);ctx.fillText('FRIEDEN!',-44,-54);
  ctx.restore();
  // Relief soldiers in the round-arched niches, heads bowed toward the tablet.
  for(const side of [-1,1]){
    ctx.save();ctx.translate(-27,18+side*235);
    ctx.fillStyle='#565349';ctx.beginPath();ctx.arc(0,0,42,Math.PI,0);ctx.lineTo(42,60);ctx.lineTo(-42,60);ctx.closePath();ctx.fill();
    ctx.fillStyle='#6e6b5f';ctx.fillRect(-14,-6,28,58);
    ctx.beginPath();ctx.arc(-8,-14,11,0,7);ctx.fill();
    ctx.strokeStyle='#8a856f';ctx.lineWidth=2;ctx.beginPath();ctx.arc(-8,-14,11,0,7);ctx.stroke();
    ctx.restore();
  }
  // Echo shimmer: when the call is charged or just triggered, the wall glows.
  const echo=state?.echo||0,pulse=state?.pulse||0;
  if(pulse>0){
    const g=ctx.createRadialGradient(10,18,20,10,18,320);
    g.addColorStop(0,`rgba(226,196,140,${.5*pulse})`);g.addColorStop(1,'rgba(226,196,140,0)');
    ctx.fillStyle=g;ctx.beginPath();ctx.arc(10,18,320,0,7);ctx.fill();
  }else if(echo>0){
    const k=.55+.3*Math.sin(Date.now()/300);
    ctx.strokeStyle=`rgba(226,196,140,${.18*echo*k})`;ctx.lineWidth=6;
    ctx.beginPath();ctx.arc(10,18,258,Math.PI*.5,Math.PI*1.5);ctx.stroke();
  }
  ctx.restore();
  return true;
}
/* Air lane from the east over the lawn and the tree crowns. */
function drawAirLane(ctx,level){
  const from=level.airGate,to={x:1536,y:1536};
  ctx.save();ctx.setLineDash([14,18]);ctx.strokeStyle='rgba(142,202,196,.4)';ctx.lineWidth=4;
  ctx.beginPath();ctx.moveTo(from.x,from.y);ctx.lineTo(to.x,to.y);ctx.stroke();ctx.restore();
}
globalThis.DenkmalWestigArt={drawGround,drawMonument,drawAirLane,release(){ground=null;}};
})();
