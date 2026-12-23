'use strict';

const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');

const canvases=[];
const gradient=()=>({addColorStop(){}});
function context(){
  return new Proxy({createLinearGradient:gradient,createRadialGradient:gradient}, {
    get:(obj,key)=>obj[key]??(()=>{})
  });
}
const box={
  document:{
    createElement(tag){
      assert.equal(tag,'canvas');
      const ctx=context();
      const canvas={width:0,height:0,getContext:()=>ctx};
      canvases.push(canvas);
      return canvas;
    }
  },
  TD2GroundV3:{enabled:true,revision:0,load:async()=>true},
  localStorage:{getItem(){return null;}}
};
vm.createContext(box);
for(const file of ['persisted-state','levels','terrain-polish','kirchende-art','church-art',
                   'style2-level4-reference','style2-maps','map-polish-v410']){
  vm.runInContext(fs.readFileSync('dist/'+file+'.js','utf8'),box,{filename:file});
}

const {DenkmalLevels:levels,DenkmalTerrain:terrain,DenkmalMapPolish:polish}=box;
const before=JSON.stringify(levels.levels);
const layouts=[null,...Array.from({length:7},(_,i)=>({...levels.levels[i+1],center:levels.center}))];
const copies=[];
const output={drawImage:(...args)=>copies.push(args)};
const view={left:700,top:850,right:1650,bottom:2250};
let roads=0;
const drawRoad=terrain.drawRoad;
terrain.drawRoad=(...args)=>{roads++;drawRoad(...args);};
const render=(level,atlas,low=false,viewport=view)=>{
  const art=level===3?box.KirchendeArt:box.Style2Level4Reference;
  return terrain.drawComposite(output,level,layouts[level],viewport,low,art,atlas);
};
const large=()=>canvases.filter(c=>c.width===1536&&c.height===1536);
assert.equal(canvases.length,0);
for(const level of [3,4]){
  const start=roads;
  assert.equal(render(level,null),true);
  assert.equal(roads-start,layouts[level].paths.length);
  assert.equal(large().length,1);
  assert.equal(polish.stats().retainedCanvases,0);
  assert.deepEqual(copies.at(-1).slice(1),[350,425,475,700,700,850,950,1400]);
  const first=copies.at(-1)[0],allocations=canvases.length,count=copies.length;
  for(let i=0;i<60;i++)render(level,null,false,{...view,left:i-5});
  assert.equal(copies.length-count,60,'one large copy per frame while moving');
  assert.equal(roads-start,layouts[level].paths.length,'no warm path strokes');
  assert.equal(canvases.length,allocations);
  assert.equal(copies.at(-1)[0],first);
  render(level,null,false,{left:-80,right:-20,top:100,bottom:300});
  assert.equal(copies.length-count,60,'skip empty camera crops');
  box.TD2GroundV3.revision++;
  render(level,null);
  assert.equal(first.width,0,'drop the old texture after delayed material load');
  const refreshed=copies.at(-1)[0];
  const atlas=level===3?{}:null;
  render(level,atlas);
  assert.equal(refreshed.width,level===3?0:1536,'late scenery refreshes the village');
  const high=copies.at(-1)[0];
  render(level,atlas,true);
  assert.equal(high.width,0,'changing the vegetation budget replaces the painting');
  assert.equal(large().length,1);
  terrain.releaseGround(level);
  assert.equal(large().length,0,'release on map exit');
  polish.reset();
}
box.TD2GroundV3.enabled=false;
assert.equal(render(3,null),false,'legacy road preview keeps independent material loading');
assert.equal(large().length,0);
for(const level of [1,2,5,6,7]){
  const layout=layouts[level];
  if(level<=2)box.Style2Maps.draw(context(),level,{x:10,y:15},400,820,layout);
  else terrain.finishGround(context(),level,levels.levels[level]);
  assert.ok(polish.isBaked(level,layout),'existing level painting includes details for '+level);
  assert.equal(polish.stats().retainedCanvases,0);
  polish.reset();
  assert.equal(polish.isBaked(level,layout),false);
}
assert.equal(JSON.stringify(levels.levels),before);
console.log('Kirchende and churchyard camera crops, roads, refresh, release and shared map decoration passed.');
