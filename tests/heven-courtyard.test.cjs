'use strict';
const fs=require('node:fs');
const check=(condition,message)=>{if(!condition)throw Error(message);};
function run(){
 const ops=[],requested=new Set(),draws=[];
 const courtyardImage={naturalWidth:610,naturalHeight:788};
 const stairImage={naturalWidth:360,naturalHeight:196};
 let shape=[],canvases=0,stairsReady=false,courtyardReady=false;
 const ctx=new Proxy({
  beginPath(){shape=[];},moveTo(x,y){shape.push(['M',x,y]);},lineTo(x,y){shape.push(['L',x,y]);},
  quadraticCurveTo(...points){shape.push(['Q',...points]);},closePath(){},ellipse(x,y,rx,ry){shape.push(['E',x,y,rx,ry]);},arc(x,y,r){shape.push(['E',x,y,r,r]);},
  stroke(){ops.push({type:'stroke',color:this.strokeStyle,width:this.lineWidth,shape:[...shape]});},
  fill(){ops.push({type:'fill',color:this.fillStyle,shape:[...shape]});},
  fillRect(...rect){ops.push({type:'rect',color:this.fillStyle,rect});},
  createRadialGradient(){return {addColorStop(){}};},drawImage(...args){draws.push(args);}
 },{get:(o,k)=>k in o?o[k]:(()=>{})});
 const box={document:{createElement(){canvases++;return {getContext:()=>ctx};}},DenkmalAssets:{retain(group,urls){urls.forEach(u=>requested.add(u));},ready(url){if(courtyardReady&&url.endsWith('/denkmal-anlage-v3.webp?v=heven-kreuz-20261214'))return courtyardImage;return stairsReady&&url.endsWith('/treppe-heven-v2.webp')?stairImage:null;},release(){}}};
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
 for(let i=0;i<roads.length;i++){
  const path=level.paths[i],shape=roads[i].shape;
  check(JSON.stringify(shape[0])===JSON.stringify(['M',path[0].x,path[0].y]),'track begins at the real spawn');
  const end=path[path.length-1];
  check(JSON.stringify(shape.at(-1))===JSON.stringify(['L',end.x,end.y]),'track reaches the real goal');
  const bends=shape.filter(p=>p[0]==='Q');
  check(bends.length===path.length-2,'each bend is rounded');
  for(const [j,[,x,y,exitX,exitY]] of bends.entries()){
   check(x===path[j+1].x&&y===path[j+1].y&&Math.hypot(x-exitX,y-exitY)<=24.001,'rounded bend stays near the matching waypoint');
  }
 }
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
 const {stair:s}=level.hevenPlatform;
 check(ops.filter(o=>o.type==='rect'&&o.color==='#61604f').length===7,'seven wide low steps as in the reference photos');
 check(ops.filter(o=>o.type==='fill'&&o.color==='#46533d66').length>=2,'moss traces on the steps');
 const grassAtStairs=ops.filter(o=>o.type==='fill'&&/^#(3c4d36|4a5c3e|546445)/.test(o.color)&&o.shape[0]?.[0]==='E'&&
  Math.abs(o.shape[0][1]-(c.x+s.x))<=s.width/2+40&&o.shape[0][2]>=c.y+s.top-20&&o.shape[0][2]<=c.y+s.bottom+20);
 check(grassAtStairs.length>=6,'grass closes directly against both stair edges');
 check(requested.has('assets/witten-heven/treppe-heven-v2.webp'),'local stair sprite requested');
 const count=ops.length;art.drawGround(ctx,level);
 check(canvases===1&&ops.length===count,'static courtyard is baked once, not redrawn each frame');
 stairsReady=true;
 art.drawGround(ctx,level);
 const stairDraws=()=>draws.filter(([image])=>image===stairImage);
 check(stairDraws().length===1,'decoded stairs are baked into the ground canvas');
 const [,x,y,width,height]=stairDraws()[0];
 check(x+width/2===c.x+s.x&&y===c.y+s.top&&y+height<=c.y+s.bottom,'stairs align with the south corridor');
 check(canvases===2,'decode rebuilds the courtyard once');
 art.drawGround(ctx,level);
 check(canvases===2&&stairDraws().length===1,'decoded stairs reuse the cached ground');
 const endless=level.hevenLegacyPaths;
 box.DenkmalLevels.configureHeven('endless');
 art.drawGround(ctx,level);
 check(canvases===3&&level.paths===endless,'mode changes rebuild the ground for the active paths');
 art.release();art.drawGround(ctx,level);
 check(canvases===4,'level re-entry rebuilds the released courtyard');
 courtyardReady=true;
 const stairsBefore=stairDraws().length;
 art.drawGround(ctx,level);
 art.drawMonument(ctx,c);
 const compounds=draws.filter(([image])=>image===courtyardImage);
 check(compounds.length===1,'monument, walls and stairs are drawn as one sprite');
 const [,courtyardX,courtyardY,courtyardW,courtyardH]=compounds[0];
 check(Math.abs(courtyardX+courtyardW*.63-c.x)<.001&&courtyardY+courtyardH===c.y+125,'stair foot meets the center path');
 check(stairDraws().length===stairsBefore,'standalone stairs are no longer baked when the complete courtyard is ready');
 box.DenkmalLevels.configureHeven('campaign');
 for(const pad of level.slots){
  const y=c.y+(pad.y-c.y)*0.82;
  check(pad.x+30<courtyardX || pad.x-30>courtyardX+courtyardW ||
   y+24<courtyardY || y-24>courtyardY+courtyardH,'courtyard clears projected campaign pads');
 }
 console.log('Heven courtyard: grassy hill ledge, single enclosure, muted tracks, close forest and integrated stairs passed');
}
run();
