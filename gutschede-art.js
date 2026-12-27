/* Isolated preview art; existing forest textures and actual sourced candidate sprites. */
(()=>{'use strict';
const assets=globalThis.DenkmalAssets,urls=assets.levelAssets[12],size=3072;let ground=null;
const roles=['ascheling','kettling','glockling','geisterhirsch','waldwyrm'],actions=['idle','walk','attack','hit','death'];
function distance(p,a,b){const x=b.x-a.x,y=b.y-a.y,t=Math.max(0,Math.min(1,((p.x-a.x)*x+(p.y-a.y)*y)/(x*x+y*y||1)));return Math.hypot(p.x-a.x-t*x,p.y-a.y-t*y);}
function bake(level){const c=document.createElement('canvas');c.width=c.height=1536;const q=c.getContext('2d');q.scale(.5,.5);
const floor=assets.ready(urls[1]);q.fillStyle=(floor&&q.createPattern(floor,'repeat'))||'#303e2a';q.fillRect(0,0,size,size);
const relief=assets.ready(urls[30]);if(relief)q.drawImage(relief,0,0,size,size);
const waterways=globalThis.DenkmalGutSchedeWaterways||[];q.lineCap=q.lineJoin='round';
for(const w of waterways){q.beginPath();w.points.forEach(([x,y],i)=>i?q.lineTo(x,y):q.moveTo(x,y));q.lineWidth=w.intermittent?14:22;q.strokeStyle='#252a26';q.stroke();q.lineWidth=w.intermittent?5:12;q.strokeStyle=w.intermittent?'#59635c':'#46676a';q.stroke();q.lineWidth=2;q.strokeStyle='#9caea477';q.stroke();}
q.lineJoin=q.lineCap='round';for(const p of level.paths){q.beginPath();p.forEach((v,i)=>i?q.lineTo(v.x,v.y):q.moveTo(v.x,v.y));q.lineWidth=83;q.strokeStyle='#372f23';q.stroke();q.lineWidth=65;const earth=assets.ready(urls[31]);q.strokeStyle=(earth&&q.createPattern(earth,'repeat'))||'#6b583c';q.stroke();}
let seed=17;const rand=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);
for(let i=0;i<330;i++){const p={x:rand()*size,y:rand()*size};if(waterways.some(w=>w.points.slice(1).some(([x,y],j)=>distance(p,{x:w.points[j][0],y:w.points[j][1]},{x,y})<55))||Math.hypot(p.x-1536,p.y-1536)<250||level.slots.some(s=>Math.hypot(p.x-s.x,p.y-s.y)<145)||level.paths.some(path=>path.slice(1).some((b,j)=>distance(p,path[j],b)<115)))continue;
const w=120+rand()*120,stem=assets.ready(urls[3]),crown=assets.ready(urls[2]),fern=assets.ready(urls[4]);if(stem&&crown){q.drawImage(stem,p.x-w*.24,p.y-w*.8,w*.48,w);q.drawImage(crown,p.x-w/2,p.y-w*1.1,w,w*.8);}if(fern)q.drawImage(fern,p.x-w*.3,p.y,w*.45,w*.35);}
return c;}
function drawGround(ctx,level,camera,width,height){if(!ground)ground=bake(level);const x=Math.max(0,camera.x-32),y=Math.max(0,camera.y-32),w=Math.min(size-x,width+64),h=Math.min(size-y,height+64);ctx.fillStyle='#283c2b';ctx.fillRect(camera.x-32,camera.y-32,width+64,height+64);if(w>0&&h>0)ctx.drawImage(ground,x/2,y/2,w/2,h/2,x,y,w,h);}
function drawMonument(ctx,m){const img=assets.ready(urls[0]);if(!img)return false;const w=315,h=w*img.naturalHeight/img.naturalWidth;ctx.drawImage(img,m.x-w/2,m.y-h+20,w,h);return true;}
function drawEnemy(ctx,e,face,time,death){const r=roles.indexOf(e.gutSchedeRole);if(r<0)return false;const a=death!==null?'death':e.hit>0?'hit':e.attackAnim>0?'attack':Math.hypot(e.velX||0,e.velY||0)<.5?'idle':'walk';const img=assets.ready(urls[5+r*5+actions.indexOf(a)]);if(!img)return false;const cell=img.naturalHeight,frame=death!==null?Math.min(3,Math.floor(death*4)):a==='attack'?Math.max(0,Math.min(3,Math.floor((1-e.attackAnim/.22)*4))):Math.floor(time*7+Number(e.visualVariant||0))%4;const w=r>=3?154:92;ctx.save();ctx.translate(e.x,e.y);ctx.scale(face,1);ctx.drawImage(img,frame*cell,0,cell,cell,-w/2,-w*.93,w,w);ctx.restore();return true;}
globalThis.DenkmalGutSchedeArt={drawGround,drawMonument,drawEnemy,release(){ground=null;}};
})();
