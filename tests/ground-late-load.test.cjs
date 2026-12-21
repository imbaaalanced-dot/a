'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.join(__dirname,'../dist');
function setup(search=''){
 let allocations=0;const requests=[],patterns=[],stamps=[];
 const ctx=new Proxy({drawImage(img){if(img&&img.url)stamps.push(img);},createPattern(img){patterns.push(img);return {};},createRadialGradient(){return {addColorStop(){}};},createLinearGradient(){return {addColorStop(){}};}},{get:(o,k)=>k in o?o[k]:()=>{}});
 class ImageMock{constructor(){this.naturalWidth=this.naturalHeight=256;this.complete=true;}set src(url){this.url=url;requests.push(this);}}
 const box={Math,Promise,location:{search},Image:ImageMock,document:{createElement(){allocations++;return {width:0,height:0,getContext:()=>ctx};}},localStorage:{getItem(){return null;},setItem(){}}};
 vm.createContext(box);
 for(const file of ['persisted-state.js','levels.js','ground-v3.js','terrain-polish.js','style2-maps.js','hohensyburg-art.js','goethestrasse-art.js','westhofen-art.js','witten-heven-art.js'])vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),box,{filename:file});
 const draw=level=>{
  const layout={...box.DenkmalLevels.levels[level],center:box.DenkmalLevels.center};
  if(level<=2)box.Style2Maps.draw(ctx,level,{x:0,y:0},3072,3072,layout);
  else if(level<=4)box.DenkmalTerrain.drawGround(ctx,0,0,3072,3072,level);
  else box[{5:'DenkmalHohensyburgArt',6:'DenkmalGoetheArt',7:'DenkmalWesthofenArt',8:'DenkmalWittenHevenArt'}[level]].drawGround(ctx,layout);
 };
 return {box,requests,patterns,stamps,draw,get allocations(){return allocations;}};
}
(async()=>{
 for(const level of [1,2,8]){
  const auto=setup();auto.draw(level);
  assert.equal(auto.requests.length,9,'direct level starts trigger their own material load without QA prewarming');
  for(let frame=0;frame<20;frame++)auto.draw(level);
  assert.equal(auto.requests.length,9,'drawing never repeats material downloads');
 }
 for(const search of ['?td2GroundV3=0','?td2Style2Pilot=1']){
  const off=setup(search);off.draw(1);off.draw(2);off.draw(8);
  assert.equal(off.requests.length,0,'explicit opt-out and legacy pilot do not start V3 downloads');
 }

 for(let level=1;level<=8;level++){
  const test=setup(),api=test.box.TD2GroundV3,original=JSON.stringify(test.box.DenkmalLevels.levels);
  const pending=api.load();assert.equal(api.revision||0,0,'no material revision before decode');
  test.draw(level);const cold=test.allocations;
  for(let frame=0;frame<12;frame++)test.draw(level);
  assert.equal(test.allocations,cold,'pending material load reuses the fallback');
  for(const img of test.requests)img.onload();
  assert.equal(await pending,true);
  test.draw(level);assert.equal(test.allocations,cold+1,`level ${level} replaces its stale ground once`);
  assert.ok(test.stamps.includes(api.imageFor(level,'base')),`level ${level} stamps its decoded V3 base tile by tile`);
  if(level===8){
   assert.ok(test.patterns.includes(api.imageFor(8,'road')),'Heven paints the footpaths with the gravel material');
   assert.ok(test.patterns.includes(api.imageFor(3,'earth')),'Heven also uses the leaf-litter texture');
  }
  const warm=test.allocations;
  for(let frame=0;frame<20;frame++)test.draw(level);
  assert.equal(test.allocations,warm,'decoded ground stays cached across frames');
  assert.equal(JSON.stringify(test.box.DenkmalLevels.levels),original,'late loading never mutates layouts');
  await api.load();assert.equal(api.revision,1,'repeated load does not invalidate warm ground');
 }
 for(const succeeded of [false,true]){
  const failed=setup(),pending=failed.box.TD2GroundV3.load();failed.draw(1);const before=failed.allocations;
  failed.requests.forEach((img,i)=>i===0&&succeeded?img.onload():img.onerror());
  assert.equal(await pending,succeeded);failed.draw(1);
  assert.equal(failed.allocations,before+(succeeded?1:0),'partial success refreshes once; total failure keeps the fallback');
  assert.equal(failed.box.TD2GroundV3.revision,succeeded?1:0);
 }
 const test=setup(),terrain=test.box.DenkmalTerrain;
 const first=terrain.load();
 assert.equal(test.requests.length,9);
 assert.ok(test.requests.every(image=>image.url.includes('/reference-ground-v3/')),'the active terrain replaces the old moss tile');
 test.requests[0].onload();
 const again=terrain.load();assert.equal(again,first,'all callers wait for V3 after the first material has decoded');
 for(const img of test.requests.slice(1))img.onload();
 assert.equal(await first,true);assert.equal(await again,true);
 console.log('All eight grounds refresh once after delayed decode; warm caches, immutable layouts and concurrent loading passed.');
})().catch(error=>{console.error(error);process.exitCode=1;});
