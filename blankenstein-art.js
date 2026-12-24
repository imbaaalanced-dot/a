/* Burg Blankenstein (Hattingen) prototype art: procedural cobblestone ground
 * with the castle/tower at center, Ruhr valley panorama to the north, and
 * three spawn gates. Local WebP assets are placed when available; the ground
 * is baked once into a single canvas to avoid visible tiling. */
(()=>{
 'use strict';
 const C=1536, SIZE=C*2;
 const urls=globalThis.DenkmalAssets?.levelAssets?.[11]||[];
 let cache=null;
 function bake(level, images){
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=1536;
  const q=canvas.getContext('2d');q.scale(.5,.5);
  // Base: dark cobblestone with moss patches (Style 2 palette).
  q.fillStyle='#2a2d33';q.fillRect(0,0,SIZE,SIZE);
  let seed=20261224;
  function rand(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296;}
  for(let i=0;i<2600;i++){
   const x=rand()*SIZE,y=rand()*SIZE,s=2+rand()*7;
   const moss=rand()<.18;
   q.fillStyle=moss?`rgba(${90+rand()*30|0},${110+rand()*30|0},${60+rand()*20|0},${.12+rand()*.18})`:`rgba(${52+rand()*30|0},${50+rand()*26|0},${58+rand()*28|0},${.25+rand()*.3})`;
   q.beginPath();q.ellipse(x,y,s,s*(0.6+rand()*.5),rand()*3,0,Math.PI*2);q.fill();
  }
  // Cobblestone grid hints.
  q.strokeStyle='rgba(20,22,26,.35)';q.lineWidth=1.5;
  for(let y=0;y<SIZE;y+=34){q.beginPath();q.moveTo(0,y);q.lineTo(SIZE,y);q.stroke();}
  for(let x=0;x<SIZE;x+=34){q.beginPath();q.moveTo(x,0);q.lineTo(x,SIZE);q.stroke();}
  // Ruhr valley panorama strip in the north.
  const valley=q.createLinearGradient(0,0,0,340);
  valley.addColorStop(0,'#1a2436');valley.addColorStop(.6,'#24344c');valley.addColorStop(1,'#2a3a50');
  q.fillStyle=valley;q.fillRect(0,0,SIZE,340);
  // Distant hills silhouette.
  q.fillStyle='#16202f';q.beginPath();q.moveTo(0,300);
  for(let x=0;x<=SIZE;x+=80)q.lineTo(x,280+Math.sin(x*.005)*30+rand()*20);
  q.lineTo(SIZE,340);q.lineTo(0,340);q.fill();
  // River Ruhr shimmer.
  q.strokeStyle='rgba(120,160,200,.25)';q.lineWidth=3;
  q.beginPath();q.moveTo(0,315);
  for(let x=0;x<=SIZE;x+=60)q.lineTo(x,310+Math.sin(x*.008)*8);
  q.stroke();
  // Draw paths.
  function path(points,width){
   q.save();q.lineCap='round';q.lineJoin='round';
   q.beginPath();for(const p of points)q.lineTo(p.x,p.y);
   for(const [w,color] of [[1.4,'#3a2f2219'],[1.1,'#5a4a3a42'],[.95,'#7a6a5ac4'],[.85,'#9a8a76df']]){
    q.lineWidth=width*w;q.strokeStyle=color;q.stroke();
   }
   q.restore();
  }
  for(const lane of level.paths)path(lane,48);
  // Castle/tower at center.
  const cx=C,cy=C;
  q.save();q.translate(cx,cy);
  q.fillStyle='#1c1e24';q.beginPath();q.arc(0,0,120,0,Math.PI*2);q.fill();
  q.strokeStyle='#4a4038';q.lineWidth=8;q.beginPath();q.arc(0,0,120,0,Math.PI*2);q.stroke();
  q.fillStyle='#3a3428';q.fillRect(-70,-70,140,140);
  q.strokeStyle='#5a5040';q.lineWidth=4;q.strokeRect(-70,-70,140,140);
  q.fillStyle='#2a2520';q.fillRect(-40,-40,80,80);
  q.strokeStyle='#6a5a4a';q.lineWidth=3;q.strokeRect(-40,-40,80,80);
  // Tower roof.
  q.fillStyle='#1a2436';q.beginPath();q.moveTo(-50,-70);q.lineTo(0,-130);q.lineTo(50,-70);q.fill();
  q.restore();
  // Spawn gates: red portals.
  for(const gate of level.gates){
   q.save();q.translate(gate.x,gate.y);
   q.fillStyle='#5a1a1a';q.beginPath();q.arc(0,0,42,0,Math.PI*2);q.fill();
   q.strokeStyle='#a03030';q.lineWidth=4;q.beginPath();q.arc(0,0,42,0,Math.PI*2);q.stroke();
   q.fillStyle='#c04040';q.beginPath();q.arc(0,0,28,0,Math.PI*2);q.fill();
   q.restore();
  }
  // Air gate marker in the north.
  if(level.airGate){
   q.save();q.translate(level.airGate.x,level.airGate.y);
   q.strokeStyle='#a03030';q.lineWidth=3;q.setLineDash([12,8]);
   q.beginPath();q.arc(0,0,48,0,Math.PI*2);q.stroke();q.setLineDash([]);
   q.restore();
  }
  // Build slots: rune circles.
  for(const slot of level.slots){
   q.save();q.translate(slot.x,slot.y);
   q.strokeStyle='rgba(120,180,220,.4)';q.lineWidth=2;
   q.beginPath();q.arc(0,0,36,0,Math.PI*2);q.stroke();
   q.strokeStyle='rgba(120,180,220,.2)';q.lineWidth=1;
   q.beginPath();q.arc(0,0,28,0,Math.PI*2);q.stroke();
   q.restore();
  }
  return canvas;
 }
 function drawGround(ctx,level){
  if(!cache)cache=bake(level,[]);
  ctx.drawImage(cache,0,0);
 }
 function release(){cache=null;}
 globalThis.DenkmalBlankensteinArt={drawGround,release};
})();
