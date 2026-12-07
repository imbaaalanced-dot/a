'use strict';
const fs=require('node:fs');
const check=(condition,message)=>{if(!condition)throw Error(message);};
function run(){
 const ops=[],requested=new Set();let shape=[],canvases=0;
 const ctx=new Proxy({
  beginPath(){shape=[];},moveTo(x,y){shape.push(['M',x,y]);},lineTo(x,y){shape.push(['L',x,y]);},
  closePath(){},ellipse(x,y,rx,ry){shape.push(['E',x,y,rx,ry]);},arc(x,y,r){shape.push(['E',x,y,r,r]);},
  stroke(){ops.push({type:'stroke',color:this.strokeStyle,width:this.lineWidth,shape:[...shape]});},
  fill(){ops.push({type:'fill',color:this.fillStyle,shape:[...shape]});},
  fillRect(...rect){ops.push({type:'rect',color:this.fillStyle,rect});},
  createRadialGradient(){return {addColorStop(){}};},drawImage(){}
 },{get:(o,k)=>k in o?o[k]:(()=>{})});
 const box={document:{createElement(){canvases++;return {getContext:()=>ctx};}},DenkmalAssets:{retain(group,urls){urls.forEach(u=>requested.add(u));},ready(){return null;},release(){}}};
 const load=name=>new Function('globalThis','document','localStorage',fs.readFileSync('dist/'+name,'utf8'))(box,box.document,undefined);
 load('persisted-state.js');load('levels.js');load('witten-heven-art.js');
 const level=box.DenkmalLevels.levels[8],art=box.DenkmalWittenHevenArt,c=box.DenkmalLevels.center;
 box.DenkmalLevels.configureHeven('campaign');
 art.drawGround(ctx,level);
 // Level 8 stays a dry forest clearing on a grassy hill.
 check(ops.filter(o=>o.type==='fill'&&o.color==='#244f51').length===0,'forest clearing contains no artificial water basins');
 // The round paved plaza is gone for good.
 check(ops.filter(o=>o.type==='rect'&&o.color==='#5f6055').length===0,'paved plaza base removed');
 check(!ops.some(o=>o.type==='stroke'&&o.color==='#99927a'),'bright flagstone ring removed');
 // Small simple stone ledge under the memorial instead.
 const plates=ops.filter(o=>o.type==='rect'&&['#5e5c4f','#66614f','#565446'].includes(o.color));
 check(plates.length>=3,'simple stone ledge with irregular slabs present');
 check(plates.every(p=>p.rect[2]<=320),'ledge stays a small simple ledge, never a plaza');
 check(ops.some(o=>o.type==='fill'&&o.color==='#232b23'&&o.shape[0]?.[0]==='E'),'ledge sits on a dark earth footing');
 // One low enclosure only: the duplicated painted wall layer is gone
 // (the remaining wings are committed WebP sprites checked by heven-memorial-decor).
 check(ops.filter(o=>o.type==='rect'&&o.color==='#41483d').length===0,'duplicated painted wall layer removed');
 check(ops.filter(o=>o.type==='rect'&&o.color==='#586052').length===0,'second wall stone course removed');
 // Muted, narrower trodden earth paths on unchanged lane coordinates.
 const roads=ops.filter(o=>o.type==='stroke'&&o.color==='#5f5745');
 check(roads.length===level.paths.length,'each enemy lane is painted as a narrow earthy track');
 for(let i=0;i<roads.length;i++)check(JSON.stringify(roads[i].shape)===JSON.stringify(level.paths[i].map((p,j)=>[j?'L':'M',p.x,p.y])),'tracks must follow actual lane coordinates');
 check(roads.every(r=>r.width<=60),'tracks read as narrow trodden paths, not streets');
 for(const under of ['#222b2120','#453f3348'])check(ops.filter(o=>o.type==='stroke'&&o.color===under).length===level.paths.length,'soft track underlayers painted');
 // Deciduous forest pulled closer around the clearing.
 const forest=ops.filter(o=>o.type==='fill'&&(o.color==='#16241cdd'||o.color==='#1c2f24d8')&&o.shape[0]?.[0]==='E');
 const dist=(o)=>Math.hypot(o.shape[0][1]-c.x,o.shape[0][2]-c.y);
 check(forest.length>=90,'closed forest ring painted around the clearing');
 check(forest.filter(o=>dist(o)>=700&&dist(o)<=1050).length>=35,'forest ring reaches toward the memorial');
 for(const mode of ['campaign','endless']){
  box.DenkmalLevels.configureHeven(mode);
  for(const f of forest){
   const point={x:f.shape[0][1],y:f.shape[0][2]};
   check(level.paths.every(path=>box.DenkmalLevels.pathDistance(point,path)>=90),`${mode} forest keeps lane corridors open`);
   check(level.slots.every(slot=>Math.hypot(slot.x-point.x,slot.y-point.y)>=110),`${mode} forest keeps build pads clear`);
  }
 }
 box.DenkmalLevels.configureHeven('campaign');
 // Stairs baked into the southern embankment with grass closing on the edges.
 const s={x:125,top:65,bottom:225,width:142};
 check(ops.filter(o=>o.type==='rect'&&o.color==='#61604f').length===7,'seven wide low steps as in the reference photos');
 check(ops.filter(o=>o.type==='fill'&&o.color==='#46533d66').length>=2,'moss traces on the steps');
 const grassAtStairs=ops.filter(o=>o.type==='fill'&&/^#(3c4d36|4a5c3e|546445)/.test(o.color)&&o.shape[0]?.[0]==='E'&&
  Math.abs(o.shape[0][1]-(c.x+s.x))<=s.width/2+40&&o.shape[0][2]>=c.y+s.top-20&&o.shape[0][2]<=c.y+s.bottom+20);
 check(grassAtStairs.length>=6,'grass closes directly against both stair edges');
 check(![...requested].some(u=>u.includes('/treppe.webp')),'stairs stay baked into the slope, never a floating sprite');
 const count=ops.length;art.drawGround(ctx,level);
 check(canvases===1&&ops.length===count,'static courtyard is baked once, not redrawn each frame');
 art.release();art.drawGround(ctx,level);
 check(canvases===2,'level re-entry rebuilds the released courtyard');
 console.log('Heven courtyard: grassy hill ledge, single enclosure, muted tracks, close forest and integrated stairs passed');
}
run();
