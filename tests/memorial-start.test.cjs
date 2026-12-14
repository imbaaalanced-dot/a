const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const read=name=>fs.readFileSync(require('node:path').join(__dirname,'../dist',name+'.js'),'utf8');
const game=read('game');
const check=game.slice(game.indexOf('  function pendingMemorial('),game.indexOf('  function startGame('));
const wait=game.slice(game.indexOf('    if(pendingMemorial(level))'),game.indexOf('    // Keep the previous screen'));
for(const reverse of [false,true]){
  const images=[],timers=[],started=[];
  let now=0;
  const ctx=vm.createContext({Image:class{constructor(){images.push(this)}},performance:{now:()=>now},
    setTimeout:fn=>timers.push(fn),showToast(){},started,monumentImage:{complete:false}});
  for(const name of ['church-art','hohensyburg-art'])vm.runInContext(read(name),ctx);
  vm.runInContext(check+`
    var state='start',levelLoadRequest=0;
    function startGame(level,mode){
      const request=++levelLoadRequest;
      ${wait}
      started.push(level);
    }`,ctx);
  function finish(img){Object.assign(img,{complete:true,naturalWidth:512,naturalHeight:608});img.onload();}
  ctx.startGame(4);
  assert.equal(images.length,2);
  finish(images[+reverse]);timers.shift()();
  assert.deepEqual(started,[]);
  finish(images[1-Number(reverse)]);timers.shift()();
  assert.deepEqual(started,[4]);
  ctx.startGame(5);assert.equal(images.length,3);
  if(reverse)images[2].onerror();else finish(images[2]);
  timers.shift()();assert.deepEqual(started,[4,5]);
  ctx.startGame(1);ctx.levelLoadRequest++;ctx.monumentImage.complete=true;timers.shift()();
  assert.deepEqual(started,[4,5]);
  let pending=true;
  ctx.DenkmalAssets={retain(){}};
  ctx.V2Expansion={image(name){assert.equal(name,'legacy.webp')},legacyPending:()=>pending};
  ctx.startGame(2);now=16000;timers.shift()();assert.equal(timers.length,0);
  assert.deepEqual(started,[4,5]);
  ctx.startGame(2);pending=false;timers.shift()();assert.deepEqual(started,[4,5,2]);
}
