/* Ehrenmal Deilinghofen: compact vector art. Kirchhof of the Stephanus
 * church: dark graveyard grass, concrete forecourt in herringbone bond,
 * bruchstein church with west tower to the north-east, old grave stones,
 * cherry laurel hedges behind the memorial. Gameplay approximation from
 * the reference photos, not survey data. */
(()=>{'use strict';
let ground=null;
const size=3072;
const cx=1536,cy=1536;
function segDist(px,py,ax,ay,bx,by){const dx=bx-ax,dy=by-ay,t=Math.max(0,Math.min(1,((px-ax)*dx+(py-ay)*dy)/(dx*dx+dy*dy||1)));return Math.hypot(px-ax-t*dx,py-ay-t*dy);}
function pathClear(x,y,path,margin){for(let j=1;j<path.length;j++){if(segDist(x,y,path[j-1].x,path[j-1].y,path[j].x,path[j].y)<margin)return false;}return true;}
function bake(level){
  const c=document.createElement('canvas');c.width=c.height=1536;const q=c.getContext('2d');q.scale(.5,.5);
  // Kirchhof grass, cool and dark.
  q.fillStyle='#2c3a2c';q.fillRect(0,0,size,size);
  const moss=q.createRadialGradient(cx,cy,60,cx,cy,900);
  moss.addColorStop(0,'rgba(58,72,54,.5)');moss.addColorStop(1,'rgba(30,42,32,.15)');
  q.fillStyle=moss;q.fillRect(0,0,size,size);
  // Old graveyard plot: weathered grave stones, only east of the church.
  let seed=29;const rand=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);
  for(let i=0;i<42;i++){
    const x=cx-1050+rand()*820,y=cy-620+rand()*1050;
    if(Math.hypot(x-cx,y-cy)<230)continue;
    if(level.slots.some(s=>Math.hypot(x-s.x,y-s.y)<120))continue;
    if(level.paths.some(p=>!pathClear(x,y,p,90)))continue;
    const w=16+rand()*14,h=26+rand()*26;
    q.fillStyle=['#5c5e58','#6a6b62','#54524b'][i%3];
    q.fillRect(x-w/2,y-h,w,h);
    q.fillStyle='#3b3f3a';q.fillRect(x-w/2,y-4,w,4);
  }
  // Concrete forecourt in herringbone bond before the memorial.
  q.save();q.translate(cx,cy);
  q.fillStyle='#6d6a63';q.beginPath();q.ellipse(0,10,330,180,0,0,Math.PI*2);q.fill();
  q.strokeStyle='#59564f';q.lineWidth=3;
  for(let r=70;r<=320;r+=50){q.beginPath();q.ellipse(0,10,r*.9,r*.5,0,0,Math.PI*2);q.stroke();}
  q.strokeStyle='rgba(90,92,82,.5)';q.lineWidth=2;
  for(let a=0;a<Math.PI*2;a+=.22){q.beginPath();q.moveTo(Math.cos(a)*60,10+Math.sin(a)*33);q.lineTo(Math.cos(a)*310,10+Math.sin(a)*170);q.stroke();}
  q.restore();
  // Cherry laurel hedges behind the memorial (west) and along the south wall.
  q.fillStyle='#24352a';
  q.beginPath();q.moveTo(cx-460,cy-260);q.quadraticCurveTo(cx-560,cy,cx-460,cy+260);q.quadraticCurveTo(cx-380,cy+140,cx-420,cy);q.quadraticCurveTo(cx-380,cy-140,cx-460,cy-260);q.fill();
  for(let i=0;i<26;i++){const t=i/25,y=cy-240+t*480,x=cx-440-Math.sin(t*Math.PI)*70;q.fillStyle=i%2?'#233427':'#2c4030';q.beginPath();q.arc(x,y,20+rand()*14,0,7);q.fill();}
  // Church footprint: bruchstein walls, west tower with slate helm and clock.
  const ch={x:cx+310,y:cy-395,w:550,h:415};
  q.fillStyle='#4a4740';q.fillRect(ch.x,ch.y,ch.w,ch.h);
  q.strokeStyle='#3a3833';q.lineWidth=4;q.strokeRect(ch.x,ch.y,ch.w,ch.h);
  for(let y=ch.y+14;y<ch.y+ch.h;y+=22){q.strokeStyle='rgba(60,58,52,.55)';q.lineWidth=1.5;q.beginPath();q.moveTo(ch.x,y);q.lineTo(ch.x+ch.w,y);q.stroke();}
  // Tower at the west (memorial-facing) end of the church.
  const tw=150,tx=ch.x-10,ty=ch.y-260;
  q.fillStyle='#51504a';q.fillRect(tx,ty,tw,260);
  q.strokeStyle='#3a3833';q.lineWidth=4;q.strokeRect(tx,ty,tw,260);
  q.fillStyle='#3a3f45';q.beginPath();q.moveTo(tx-26,ty);q.lineTo(tx+tw/2,ty-130);q.lineTo(tx+tw+26,ty);q.closePath();q.fill();
  q.fillStyle='#191d20';q.beginPath();q.arc(tx+tw/2,ty+52,34,0,7);q.fill();
  q.strokeStyle='#c8a34e';q.lineWidth=3;q.stroke();
  for(let i=0;i<4;i++){const a=i*Math.PI/2-Math.PI/2;q.beginPath();q.moveTo(tx+tw/2,ty+52);q.lineTo(tx+tw/2+Math.cos(a)*26,ty+52+Math.sin(a)*26);q.stroke();}
  q.fillStyle='#c8a34e';q.beginPath();q.arc(tx+tw/2,ty+52,4,0,7);q.fill();
  // Chancel roof hint along the south edge.
  q.fillStyle='#3f3c36';q.beginPath();q.moveTo(ch.x+tw,ch.y+90);q.lineTo(ch.x+ch.w,ch.y+90);q.lineTo(ch.x+ch.w-90,ch.y+ch.h+40);q.lineTo(ch.x+tw+30,ch.y+ch.h+40);q.closePath();q.fill();
  // Tree crowns around the yard edges.
  for(let i=0;i<20;i++){
    const a=rand()*Math.PI*2,r=1150+rand()*330;
    const x=cx+Math.cos(a)*r,y=cy+Math.sin(a)*r;
    if(x<40||x>size-40||y<40||y>size-40)continue;
    q.fillStyle=i%2?'#22331f':'#2a3d26';q.beginPath();q.arc(x,y,60+rand()*55,0,7);q.fill();
  }
  return c;
}
function drawGround(ctx,level,camera,width,height){
  if(!ground)ground=bake(level);
  const x=Math.max(0,camera.x-32),y=Math.max(0,camera.y-32),w=Math.min(size-x,width+64),h=Math.min(size-y,height+64);
  ctx.fillStyle='#2c3a2c';ctx.fillRect(camera.x-32,camera.y-32,width+64,height+64);
  if(w>0&&h>0)ctx.drawImage(ground,x/2,y/2,w/2,h/2,x,y,w,h);
}
/* The memorial: dark stepped stone wall, central stele, relief soldier
 * holding the steel helmet, small Iron Cross and "FÜR UNS!" plate.
 * state = {lights:[boolean x4], dark:index, until:number} for the
 * memorial lights in front of the name plates. */
function drawMonument(ctx,m,state){
  ctx.save();ctx.translate(m.x,m.y);
  ctx.fillStyle='#10181555';ctx.beginPath();ctx.ellipse(0,26,120,30,0,0,Math.PI*2);ctx.fill();
  // Stepped dark wall (west side, opening east).
  ctx.fillStyle='#3d4038';ctx.beginPath();
  ctx.moveTo(-70,30);ctx.lineTo(-58,-30);ctx.quadraticCurveTo(-40,-86,0,-92);ctx.quadraticCurveTo(40,-86,58,-30);ctx.lineTo(70,30);ctx.closePath();ctx.fill();
  ctx.strokeStyle='#2a2d27';ctx.lineWidth=3;ctx.stroke();
  // Name plates left and right of the stele.
  ctx.fillStyle='#33362f';
  ctx.fillRect(-62,-52,34,64);ctx.fillRect(28,-52,34,64);
  ctx.strokeStyle='#54574c';ctx.lineWidth=2;ctx.strokeRect(-62,-52,34,64);ctx.strokeRect(28,-52,34,64);
  // Central stele with stepped top.
  ctx.fillStyle='#4a4d44';ctx.beginPath();
  ctx.moveTo(-24,26);ctx.lineTo(-24,-96);ctx.lineTo(-12,-112);ctx.lineTo(12,-112);ctx.lineTo(24,-96);ctx.lineTo(24,26);ctx.closePath();ctx.fill();
  ctx.strokeStyle='#2a2d27';ctx.lineWidth=3;ctx.stroke();
  // Relief soldier on the small console, head bowed, helmet held in front.
  ctx.fillStyle='#5c5e52';ctx.fillRect(-13,-88,26,42);
  ctx.beginPath();ctx.arc(0,-96,9,0,7);ctx.fill();
  ctx.fillStyle='#494b41';ctx.beginPath();ctx.ellipse(0,-62,12,8,0,0,7);ctx.fill();
  // Iron cross and dedication below the console.
  ctx.strokeStyle='#8a8468';ctx.lineWidth=2;
  ctx.beginPath();ctx.moveTo(-6,-38);ctx.lineTo(6,-38);ctx.moveTo(-6,-26);ctx.lineTo(6,-26);ctx.moveTo(0,-32);ctx.lineTo(0,-46);ctx.stroke();
  ctx.fillStyle='#a89f7d';ctx.font='700 9px sans-serif';ctx.textAlign='center';ctx.fillText('FÜR UNS!',0,-14);
  // Four memorial lights in front of the plates. A lit light glows warm;
  // the boss may darken one for a few seconds.
  const spots=[-48,16,-16,48];
  for(let i=0;i<4;i++){
    const x=spots[i],lit=state?.lights?.[i]===true,dark=state?.dark===i;
    ctx.fillStyle='#3b3e37';ctx.fillRect(x-5,14,10,16);
    if(lit&&!dark){
      const g=ctx.createRadialGradient(x,10,1,x,10,20);
      g.addColorStop(0,'rgba(255,226,150,.95)');g.addColorStop(.6,'rgba(255,196,110,.45)');g.addColorStop(1,'rgba(255,196,110,0)');
      ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,10,20,0,7);ctx.fill();
      ctx.fillStyle='#ffe296';ctx.beginPath();ctx.arc(x,10,4.5,0,7);ctx.fill();
    }else{
      ctx.fillStyle=dark?'#4a4c44':'#55574d';ctx.beginPath();ctx.arc(x,12,4,0,7);ctx.fill();
      if(dark){ctx.strokeStyle='#6d7166';ctx.lineWidth=1;ctx.beginPath();ctx.arc(x,12,6,0,7);ctx.stroke();}
    }
  }
  ctx.restore();
  return true;
}
/* Air lane from the north over the church roof, shown during build phases. */
function drawAirLane(ctx,level){
  const from=level.airGate,to={x:1536,y:1536};
  ctx.save();ctx.setLineDash([14,18]);ctx.strokeStyle='rgba(142,202,196,.4)';ctx.lineWidth=4;
  ctx.beginPath();ctx.moveTo(from.x,from.y);ctx.lineTo(to.x,to.y);ctx.stroke();ctx.restore();
}
globalThis.DenkmalDeilinghofenArt={drawGround,drawMonument,drawAirLane,release(){ground=null;}};
})();
