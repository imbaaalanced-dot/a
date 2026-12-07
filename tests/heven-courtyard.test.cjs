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
 check(water.length===0,'forest clearing contains no artificial water basins');
 const platform=ops.filter(o=>o.type==='rect'&&o.color==='#5f6055');
 check(platform.length===1&&platform[0].rect[2]===440&&platform[0].rect[3]===240,'compact stone base leaves the surrounding hill grassy');
 const walls=ops.filter(o=>o.type==='rect'&&o.color==='#41483d');
 const c=box.DenkmalLevels.center;
 check(walls.length===2,'two low wall wings frame the monument');
 check(ops.some(o=>o.type==='rect'&&o.color==='#586052'),'wall surface includes darker varied stone');
 check(walls[0].rect[0]+walls[0].rect[2]<=c.x-145&&walls[1].rect[0]>=c.x+145,'wall wings leave the monument center open');
 check(walls.every(wall=>wall.rect[1]>=c.y-340),'wall wings sit closer to the memorial');
 for(const mode of ['campaign','endless']){
  box.DenkmalLevels.configureHeven(mode);
  for(const wall of walls){
   const [x,y,width,height]=wall.rect;
   for(let px=x;px<=x+width;px+=20)for(let py=y;py<=y+height;py+=20){
    const point={x:px,y:py};
    check(level.paths.every(path=>box.DenkmalLevels.pathDistance(point,path)>=60),`${mode} wall clears enemy paths`);
    check(level.slots.every(slot=>Math.hypot(slot.x-px,slot.y-py)>=60),`${mode} wall clears build pads`);
   }
  }
 }
 box.DenkmalLevels.configureHeven('campaign');
 const roads=ops.filter(o=>o.type==='stroke'&&o.color==='#6b6048');
 check(roads.length===level.paths.length,'each enemy lane is painted as an earthy forest track');
 for(let i=0;i<roads.length;i++)check(JSON.stringify(roads[i].shape)===JSON.stringify(level.paths[i].map((p,j)=>[j?'L':'M',p.x,p.y])),'forest tracks must follow actual lane coordinates');
 check(ops.lastIndexOf(platform[0])>ops.lastIndexOf(roads.at(-1)),'stone base covers the final painted road stretch');
 check(ops.some((o,i)=>i>ops.lastIndexOf(platform[0])&&o.type==='rect'&&o.color==='#68695d'),'stair remains visible over the stone base');
 check(![...requested].some(u=>u.includes('/treppe.webp')),'stairs are integrated into ground, never a floating sprite over the road');
 const count=ops.length;art.drawGround(ctx,level);
 check(canvases===1&&ops.length===count,'static courtyard is baked once, not redrawn each frame');
 art.release();art.drawGround(ctx,level);
 check(canvases===2,'level re-entry rebuilds the released courtyard');
 console.log('Heven courtyard: water clearances, real lane tracing, integrated stairs and cached ground passed');
}
run();
