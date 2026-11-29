'use strict';
const fs=require('node:fs');
const check=(condition,message)=>{if(!condition)throw Error(message);};
function run(){
 const ops=[],requested=new Set();let shape=[],canvases=0;
 const ctx=new Proxy({
  beginPath(){shape=[];},moveTo(x,y){shape.push(['M',x,y]);},lineTo(x,y){shape.push(['L',x,y]);},
  ellipse(x,y,rx,ry){shape.push(['E',x,y,rx,ry]);},
  stroke(){ops.push({type:'stroke',color:this.strokeStyle,shape:[...shape]});},
  fill(){ops.push({type:'fill',color:this.fillStyle,shape:[...shape]});},
  fillRect(...rect){ops.push({type:'rect',color:this.fillStyle,rect});},
  createRadialGradient(){return {addColorStop(){}};},drawImage(){}
 },{get:(o,k)=>k in o?o[k]:(()=>{})});
 const box={document:{createElement(){canvases++;return {getContext:()=>ctx};}},DenkmalAssets:{retain(group,urls){urls.forEach(u=>requested.add(u));},ready(){return null;},release(){}}};
 const load=name=>new Function('globalThis','document','localStorage',fs.readFileSync('dist/'+name,'utf8'))(box,box.document,undefined);
 load('persisted-state.js');load('levels.js');load('witten-heven-art.js');
 const level=box.DenkmalLevels.levels[8],art=box.DenkmalWittenHevenArt;
 box.DenkmalLevels.configureHeven('campaign');
 art.drawGround(ctx,level);
 const water=ops.filter(o=>o.type==='fill'&&o.color==='#244f51');
 check(water.length===2,'two recessed water basins must be painted in the rebuilt courtyard');
 for(const basin of water){
  const [,x,y,rx,ry]=basin.shape[0];
  check(level.paths.every(p=>box.DenkmalLevels.pathDistance({x,y},p)>Math.max(rx,ry)+61),'water must stay clear of enemy lanes');
  check(level.slots.every(s=>Math.hypot(s.x-x,s.y-y)>Math.max(rx,ry)+25),'water must stay clear of tower pads');
 }
 const cascades=ops.filter(o=>o.type==='rect'&&o.color==='#82c7c34d');
 check(cascades.length===2,'each water basin receives a static waterfall highlight');
 for(const item of cascades){
  const [x,y,w,h]=item.rect;
  check(water.some(b=>{const [,bx,by,rx,ry]=b.shape[0];return Math.abs(x+w/2-bx)<rx&&Math.abs(y+h/2-by)<ry;}),'cascade stays inside a basin');
 }
 const markings=ops.filter(o=>o.type==='stroke'&&o.color==='#c3ae795e');
 check(markings.length===level.paths.length,'all three actual roads have lane markings');
 const roads=ops.filter(o=>o.type==='stroke'&&o.color==='#55564e');
 check(roads.length===level.paths.length,'each actual enemy lane gets one continuous road surface');
 for(let i=0;i<roads.length;i++)check(JSON.stringify(roads[i].shape)===JSON.stringify(level.paths[i].map((p,j)=>[j?'L':'M',p.x,p.y])),'road must follow actual lane coordinates');
 check(![...requested].some(u=>u.includes('/treppe.webp')),'stairs are integrated into ground, never a floating sprite over the road');
 const count=ops.length;art.drawGround(ctx,level);
 check(canvases===1&&ops.length===count,'static courtyard is baked once, not redrawn each frame');
 art.release();art.drawGround(ctx,level);
 check(canvases===2,'level re-entry rebuilds the released courtyard');
 console.log('Heven courtyard: water clearances, real lane tracing, integrated stairs and cached ground passed');
}
run();
