const fs=require('fs'),vm=require('vm'),assert=require('assert/strict'),path=require('path');
const root=path.join(__dirname,'../dist'),elements=new Map(),listeners={},draws=[];
const context=new Proxy({drawImage(...args){draws.push(args);},createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}})}, {get:(obj,key)=>obj[key]||(()=>{})});
function element(id){
  if(elements.has(id))return elements.get(id);
  const classes=new Set();
  const e={id,style:{},dataset:{},children:[],inert:false,disabled:false,textContent:'',firstElementChild:{style:{}},classList:{add(...cs){cs.forEach(c=>classes.add(c));},remove(...cs){cs.forEach(c=>classes.delete(c));},toggle(c,b){if(b===undefined)b=!classes.has(c);b?classes.add(c):classes.delete(c);},contains:c=>classes.has(c)},focus(){document.activeElement=this;},setAttribute(k,v){this[k]=v;},querySelector(selector){return element(id+':'+selector);},addEventListener(name,fn){this[name]=fn;},appendChild(b){this.children.push(b);},replaceChildren(...children){this.children=children;},getBoundingClientRect:()=>({left:0,top:0,width:sandbox.innerWidth,height:sandbox.innerHeight}),getContext:()=>context};
  Object.defineProperty(e,'innerHTML',{set(v){this._html=v;this.children=[];},get(){return this._html||'';}});
  elements.set(id,e);return e;
}
element('heroVoice').play=function(){this.paused=false;return Promise.resolve();};
element('heroVoice').pause=function(){this.paused=true;};
let serial=0;
const document={getElementById:element,querySelectorAll:()=>[],querySelector:()=>null,createElement:()=>element('new'+serial++),addEventListener(name,fn){listeners[name]=fn;}};
const sandbox={document,Image:class{complete=true;naturalWidth=1280;naturalHeight=1280;set src(value){this._src=value;if(value.includes('assets/enemies/walk-style2.webp')){this.naturalWidth=640;this.naturalHeight=3360;}}get src(){return this._src;}},Audio:class{play(){return Promise.resolve();}pause(){}},innerWidth:1280,innerHeight:800,devicePixelRatio:1,performance:{now:()=>0},requestAnimationFrame(){},matchMedia:q=>({matches:process.env.TEST_MOBILE==='1'&&q==='(pointer:coarse)'}),setTimeout:()=>1,clearTimeout(){},addEventListener(name,fn){listeners[name]=fn;},localStorage:{data:new Map(),getItem(k){return this.data.get(k)||null},setItem(k,v){this.data.set(k,v)}},Math,console};
sandbox.window=sandbox;
sandbox.TD2DeveloperMode=true;
sandbox.localStorage.setItem('td2_developer_mode_enabled','true');
vm.createContext(sandbox);vm.runInContext(fs.readFileSync(path.join(root,'equipment-catalog.js'),'utf8'),sandbox);vm.runInContext(fs.readFileSync(path.join(root,'loot.js'),'utf8'),sandbox);vm.runInContext(fs.readFileSync(path.join(root,'persisted-state.js'),'utf8'),sandbox);vm.runInContext(fs.readFileSync(path.join(root,'levels.js'),'utf8'),sandbox);vm.runInContext(fs.readFileSync(path.join(root,'hero-saga.js'),'utf8'),sandbox);
vm.runInContext(fs.readFileSync(path.join(root,'barracks.js'),'utf8'),sandbox);
vm.runInContext(fs.readFileSync(path.join(root,'combat-fx.js'),'utf8'),sandbox);
vm.runInContext(fs.readFileSync(path.join(root,'style2-phase6.js'),'utf8'),sandbox);
vm.runInContext(fs.readFileSync(path.join(root,'style2-markers.js'),'utf8'),sandbox);
vm.runInContext(fs.readFileSync(path.join(root,'flight-enemies.js'),'utf8'),sandbox);
vm.runInContext(fs.readFileSync(path.join(root,'directional-actions-v410.js'),'utf8'),sandbox);
vm.runInContext(fs.readFileSync(path.join(root,'enemy-animations.js'),'utf8'),sandbox);
vm.runInContext(fs.readFileSync(path.join(root,'touch-context-hud.js'),'utf8'),sandbox);
vm.runInContext(fs.readFileSync(path.join(root,'goethestrasse.js'),'utf8'),sandbox);
vm.runInContext(fs.readFileSync(path.join(root,'westhofen.js'),'utf8'),sandbox);
vm.runInContext(fs.readFileSync(path.join(root,'witten-heven.js'),'utf8'),sandbox);
vm.runInContext(fs.readFileSync(path.join(root,'hohensyburg.js'),'utf8'),sandbox);
let source=fs.readFileSync(path.join(root,'game.js'),'utf8');source=source.replace(/\}\)\(\);\s*$/,`globalThis.test={lootModel,drawMonument,enemySpecs,applyTowerTier,towerTierProfiles,waveSize,enemyTypeForSpawn,waveComposition,wavePreview,wavePlan,applyWavePlan,targetModes,targetLabels,mainMenu,draw,drawTower,screenToWorld,towerTarget,projectileSynergy,updateEnemyPressure,bossPhaseLabel,placementPreview,threatIndicators,portraitLayout,zoomForMode,cameraLead,openingCameraBias,joystickVector,launchWave,simulationStepsPerFrame:typeof simulationStepsPerFrame==='function'?simulationStepsPerFrame:null,toggleSpeed:typeof toggleSpeed==='function'?toggleSpeed:null,startGame,update,spawnEnemy,shoot,selectTower,upgradeTower,upgradeTowerStat,sellTower,buildTower,towerPosition,placementError,buildContextActive,cycleTargetMode,pauseGame,resumeGame,dodge,resize,selectPerk,endWave,gameOver,hurtEnemy,nearest,segmentDistance,campaignPerks,getPerks,openInventory,closeInventory,get zoom(){return zoom},get speedMultiplier(){return typeof speedMultiplier==='undefined'?1:speedMultiplier},get game(){return game},get state(){return state},get shake(){return shake},get hitStop(){return hitStop},set facing(v){facing=v},set moveIntent(v){moveIntent=v}};})();`);
source=source.replace('lootModel,drawMonument,','lootModel,drawMonument,drawEnemy,');
source=source.replace('lootModel,drawMonument,drawEnemy,','lootModel,completeLevel,drawMonument,drawEnemy,');
vm.runInContext(source,sandbox);
assert.equal(sandbox.DenkmalTestHooks.getDeveloperMode(),false,'a new player starts in normal campaign mode');
assert.equal(element('menuDeveloperBtn')['aria-pressed'],'false');
element('menuOptionsBtn').onclick();element('menuDeveloperBtn').onclick();
assert.equal(sandbox.localStorage.getItem('td2-developer-mode-v2'),'enabled');
vm.runInContext(source,sandbox);
assert.equal(sandbox.DenkmalTestHooks.getDeveloperMode(),true,'explicitly enabled developer mode survives a reload');
assert.equal(element('menuDeveloperBtn')['aria-pressed'],'true');
element('menuOptionsBtn').onclick();element('menuDeveloperBtn').onclick();
assert.equal(sandbox.localStorage.getItem('td2-developer-mode-v2'),'disabled');
vm.runInContext(source,sandbox);
assert.equal(sandbox.DenkmalTestHooks.getDeveloperMode(),false,'explicitly disabled mode survives a reload');
assert.equal(element('menuDeveloperBtn')['aria-pressed'],'false');
const t=sandbox.test,saga=sandbox.HeroSaga;
if(process.env.TEST_MOBILE==='1'){
  sandbox.innerWidth=720;sandbox.innerHeight=1600;sandbox.devicePixelRatio=2;
  t.resize(false);
  const gameCanvas=element('game'),pixelCount=gameCanvas.width*gameCanvas.height;
  assert.ok(pixelCount<=900000,'standard phone canvas stays within its pixel budget');
  const width=gameCanvas.width,height=gameCanvas.height;t.resize(false);
  assert.equal(gameCanvas.width,width);assert.equal(gameCanvas.height,height,'stable dimensions preserve the backing canvas');
  sandbox.innerWidth=1280;sandbox.innerHeight=800;sandbox.devicePixelRatio=1;t.resize(false);
}
assert.ok(!fs.readFileSync(path.join(root,'game.js'),'utf8').includes('tower-boomerang-atlas.webp'),'legacy tower atlases must not load on startup');
let rewardSerial=0;function bossReward(){return t.lootModel.claimBoss({mapId:1,wave:5,bossType:'boss',runId:'inventory-fixture',spawnId:String(++rewardSerial)}).item;}
const tests=[];function check(name,fn){t.startGame();saga.continueStory();try{fn();}catch(error){console.log('::error title=game.test check failed::'+name+' — '+(error&&error.message));throw error;}tests.push(name);}
check('Cosmetic hero choice switches Kim and Marcel without changing combat stats',()=>{
  t.mainMenu();
  const before={damage:t.game.hero.damage,speed:t.game.hero.speed,maxHp:t.game.hero.maxHp};
  element('chooseKim').onclick();t.startGame();
  assert.equal(t.game.hero.character,'kim');
  assert.deepEqual({damage:t.game.hero.damage,speed:t.game.hero.speed,maxHp:t.game.hero.maxHp},before);
  t.mainMenu();element('chooseMarcel').onclick();t.startGame();
  assert.equal(t.game.hero.character,'marcel');saga.continueStory();
});
check('Kirchende integrates the photo-based paved approach and memorial ground without moving gameplay objects',()=>{
  for(const file of ['terrain-polish.js','forest-crowns.js','kirchende-art.js'])vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),sandbox);
  const terrain=sandbox.DenkmalTerrain,art=sandbox.KirchendeArt,forest=sandbox.DenkmalForest,roads=[],layers=[],shrubs=[];let sites=0;
  const road=terrain.drawRoad,site=art.drawSite,shrub=forest.drawShrub;
  const drawArt=art.draw;
  let monumentHeight;
  art.draw=(ctx,key,x,y,height,...args)=>{
    if(key==='monument')monumentHeight=height;
    return drawArt(ctx,key,x,y,height,...args);
  };
  terrain.drawRoad=(ctx,path,options)=>{roads.push(options?.surface);layers.push('road');return road(ctx,path,options);};
  art.drawSite=(...args)=>{sites++;layers.push('site');return site(...args);};
  forest.drawShrub=(ctx,x,y,r,index)=>{shrubs.push({x,y,r});return shrub(ctx,x,y,r,index);};
  t.game.level=3;
  const before=JSON.stringify({hero:t.game.hero,monument:t.game.monument,paths:sandbox.DenkmalLevels.levels[3].paths,slots:sandbox.DenkmalLevels.levels[3].slots});
  try{
    t.draw();
    assert.deepEqual(roads,['earth','earth','earth','slabs'],'only the Kirchweg approach is paved');
    assert.equal(sites,1,'the memorial floor renders once');
    const {center,levels}=sandbox.DenkmalLevels;
    const north=levels[3].slots.find(p=>p.y<center.y&&Math.abs(p.x-center.x)<30);
    assert.ok(north&&monumentHeight,'northern pad and upright monument present');
    assert.equal(monumentHeight,220,'default Kirchende memorial uses the approved height');
    // World-space clearance: the upright helmet stays below the northern pad.
    // The previous projected formula only fitted the old height 192.
    const padBottom=north.y-center.y+28;
    assert.ok(12-monumentHeight>padBottom,'the helmet must clear the northern pad');
    assert.deepEqual(layers,['road','road','road','road','site'],'the memorial floor is layered above all routes');
    for(const bush of shrubs)for(const pad of sandbox.DenkmalLevels.levels[3].slots){
      const c=sandbox.DenkmalLevels.center;
      assert.ok(Math.hypot(pad.x-c.x-bush.x,pad.y-c.y-bush.y)>=bush.r+25,'shrubs must leave every build pad visible');
    }
    const warmCanvases=serial;t.draw();assert.equal(serial,warmCanvases,'the warmed scenery allocates no canvas per frame');
    assert.equal(JSON.stringify({hero:t.game.hero,monument:t.game.monument,paths:sandbox.DenkmalLevels.levels[3].paths,slots:sandbox.DenkmalLevels.levels[3].slots}),before);
  }finally{art.draw=drawArt;terrain.drawRoad=road;art.drawSite=site;forest.drawShrub=shrub;delete sandbox.DenkmalTerrain;delete sandbox.DenkmalForest;delete sandbox.KirchendeArt;}
});
check('Kirchende waits for the monument image and ignores a cancelled level load',()=>{
  t.mainMenu();t.lootModel.unlockLevel3();let loaded=false,resume;
  sandbox.KirchendeArt={ready:()=>loaded,load:()=>({then(fn){resume=fn;}})};
  try{
    t.startGame(3);assert.equal(t.state,'start','combat must wait while the monument is loading');
    loaded=true;resume();assert.equal(t.game.level,3);assert.equal(t.state,'playing');
    t.mainMenu();loaded=false;t.startGame(3);const cancelled=resume;t.startGame(1);loaded=true;cancelled();
    assert.equal(t.game.level,1,'a late image callback must not replace the chosen level');
    t.mainMenu();loaded=false;t.startGame(3);resume();assert.equal(t.state,'start','failed image load keeps the menu usable');
  }finally{vm.runInContext('delete globalThis.KirchendeArt',sandbox);}
});
check('Level 1 monument uses the new sprite with undistorted gameplay proportions',()=>{draws.length=0;t.drawMonument(t.game.monument);const sprite=draws.find(d=>d[0].src?.endsWith('monument-level1-style2.webp'));assert.ok(sprite,'generated Level 1 monument sprite should render');assert.equal(sprite.length,5);assert.deepEqual(sprite.slice(1),[-96,-112,192,218]);});
check('Level 4 portrait opening reveals the church and releases the camera before combat',()=>{
  const width=sandbox.innerWidth,height=sandbox.innerHeight;
  sandbox.innerWidth=390;sandbox.innerHeight=844;
  sandbox.DenkmalTestHooks.resetGame(4,'endless');t.resize(false);
  assert.equal(t.game.wave,13,'legacy endless starts at the church chapter opening');
  assert.deepEqual({...t.openingCameraBias()},{x:-280,y:-460},'portrait preparation starts with the church establishing shot');
  t.game.intermission=1.125;assert.deepEqual({...t.openingCameraBias()},{x:-140,y:-230},'camera bias fades continuously');
  sandbox.innerWidth=1280;sandbox.innerHeight=800;t.game.intermission=5;t.resize(false);
  assert.deepEqual({...t.openingCameraBias()},{x:0,y:-340},'landscape preparation clears the church tower from the top HUD');
  t.game.intermission=0;assert.deepEqual({...t.openingCameraBias()},{x:0,y:0},'combat uses the normal hero camera');
  t.endWave();
  assert.equal(t.game.wave,14);
  assert.ok(t.game.intermission>0);
  sandbox.innerWidth=390;sandbox.innerHeight=844;t.resize(false);
  assert.deepEqual({...t.openingCameraBias()},{x:0,y:0},'the next build phase keeps the hero camera in portrait');
  sandbox.innerWidth=width;sandbox.innerHeight=height;t.resize(false);
});
check('Heven opening reveals the memorial and releases the camera for combat',()=>{
  const width=sandbox.innerWidth,height=sandbox.innerHeight;
  sandbox.innerWidth=390;sandbox.innerHeight=844;
  sandbox.DenkmalTestHooks.resetGame(8,'campaign');t.resize(false);
  assert.ok(t.openingCameraBias().y<0,'opening camera moves towards the memorial top');
  t.game.intermission=0;assert.deepEqual({...t.openingCameraBias()},{x:0,y:0});
  t.game.wave++;t.game.intermission=5;assert.deepEqual({...t.openingCameraBias()},{x:0,y:0});
  sandbox.innerWidth=width;sandbox.innerHeight=height;t.resize(false);
});
check('2x speed stays locked in campaign level 1 and works in level 2 and endless',()=>{const hooks=sandbox.DenkmalTestHooks;assert.equal(hooks.getSpeedMultiplier(),1);assert.equal(hooks.simulationStepsPerFrame(),1);assert.equal(hooks.toggleSpeed(),false);t.game.level=2;assert.equal(hooks.toggleSpeed(),true);assert.equal(hooks.getSpeedMultiplier(),2);assert.equal(hooks.simulationStepsPerFrame(),2);assert.equal(hooks.toggleSpeed(),true);assert.equal(hooks.getSpeedMultiplier(),1);t.game.level=1;t.game.mode='endless';assert.equal(hooks.toggleSpeed(),true);assert.equal(hooks.simulationStepsPerFrame(),2);t.startGame(1);assert.equal(hooks.getSpeedMultiplier(),1);assert.equal(hooks.toggleSpeed(),false);});
check('Legacy developer preference cannot activate 3x speed or override level locks',()=>{
  const hooks=sandbox.DenkmalTestHooks;
  assert.equal(listeners['td2:developer-mode'],undefined);
  assert.equal(sandbox.localStorage.getItem('td2_developer_mode_enabled'),'true');
  assert.equal(element('level7Btn').disabled,false);assert.equal(element('level8Btn').disabled,true);
  t.game.level=2;
  for(let i=0;i<8;i++){
    hooks.toggleSpeed();
    assert.equal(hooks.getSpeedMultiplier(),i%2===0?2:1);
    assert.ok(hooks.simulationStepsPerFrame()<=2);
  }
});
check('Developer mode opens all maps and 3x without changing progression or loot',()=>{
  const hooks=sandbox.DenkmalTestHooks;
  t.mainMenu();
  assert.equal(hooks.getDeveloperMode(),false,'legacy setting does not silently reenable developer mode');
  assert.equal(element('level7Btn').disabled,false);assert.equal(element('level8Btn').disabled,true);
  const flags=JSON.stringify([sandbox.DenkmalLevels.unlocked,sandbox.DenkmalLevels.level4Completed,sandbox.DenkmalLevels.level5Completed,sandbox.DenkmalLevels.level6Completed,sandbox.DenkmalLevels.level7Completed]);
  const profile=JSON.stringify(t.lootModel.profile);
  element('menuOptionsBtn').onclick();element('menuDeveloperBtn').onclick();
  assert.equal(hooks.getDeveloperMode(),true);assert.equal(element('menuDeveloperBtn')['aria-pressed'],'true');
  assert.equal(element('menuDeveloperToast').hidden,false);
  assert.equal(sandbox.localStorage.getItem('td2-developer-mode-v2'),'enabled');
  for(const id of ['level2Btn','level3Btn','level4Btn','level5Btn','level6Btn','level7Btn','endless1Btn','endlessBtn','endless3Btn','endless4Btn','endless5Btn','endless6Btn','endless7Btn'])assert.equal(element(id).disabled,false,id);
  t.startGame(7);assert.equal(t.game.level,7);assert.equal(t.game.developerRun,true);
  assert.equal(hooks.toggleSpeed(),true);assert.equal(hooks.getSpeedMultiplier(),2);
  assert.equal(hooks.toggleSpeed(),true);assert.equal(hooks.getSpeedMultiplier(),3);assert.equal(hooks.simulationStepsPerFrame(),3);
  assert.equal(hooks.toggleSpeed(),true);assert.equal(hooks.getSpeedMultiplier(),1);
  const originalClaim=t.lootModel.claimEnemy;
  try{
    t.lootModel.claimEnemy=()=>{throw Error('developer runs must not persist drops');};
    t.hurtEnemy({x:400,y:400,r:16,hp:1,maxHp:1,type:'wraith',armor:0,dead:false,hitKick:0},10);
  }finally{t.lootModel.claimEnemy=originalClaim;}
  t.spawnEnemy('boss');
  const devBoss=t.game.enemies.at(-1);
  t.hurtEnemy(devBoss,1e7,{fixedDamage:true});
  assert.equal(JSON.stringify(t.lootModel.profile),profile,'developer boss kill must not grant permanent loot');
  t.completeLevel();
  assert.equal(JSON.stringify(t.lootModel.profile),profile,'test run did not change loot');
  assert.equal(JSON.stringify([sandbox.DenkmalLevels.unlocked,sandbox.DenkmalLevels.level4Completed,sandbox.DenkmalLevels.level5Completed,sandbox.DenkmalLevels.level6Completed,sandbox.DenkmalLevels.level7Completed]),flags,'test run did not change campaign flags');
  assert.match(element('levelSaveNote').textContent,/DEVELOPER-TESTLAUF/);
  t.mainMenu();element('menuOptionsBtn').onclick();element('menuDeveloperBtn').onclick();
  assert.equal(hooks.getDeveloperMode(),false);assert.equal(element('level7Btn').disabled,false);assert.equal(element('level8Btn').disabled,true);
  assert.equal(sandbox.localStorage.getItem('td2-developer-mode-v2'),'disabled');
  t.startGame(8);assert.equal(t.state,'start','normal launch lock restored');
});
check('Prologue freezes combat and resumes exactly once',()=>{t.startGame();assert.equal(t.state,'story');t.update(2);assert.equal(t.game.elapsed,0);saga.continueStory();assert.equal(t.state,'playing');saga.continueStory();assert.equal(t.game.wave,1);});
check('Start resources and clean restart',()=>{assert.equal(t.game.essence,90);assert.equal(t.game.wave,1);assert.equal(t.state,'playing');assert.equal(t.game.hero.soul,100);assert.equal(t.game.maxTowers,6,'level 1 fields six towers');});
check('Sell refunds 80 percent of the tower investment',()=>{const slot=sandbox.DenkmalLevels.levels[1].slots[0];t.game.hero.x=slot.x-58;t.game.hero.y=slot.y;t.facing={x:1,y:0};t.game.essence=200;const before=t.game.essence;t.selectTower('bow');t.buildTower();assert.equal(t.game.towers.length,1);const spent=before-t.game.essence;t.sellTower();assert.equal(t.game.towers.length,0);assert.equal(t.game.essence,before-spent+Math.floor(spent*.8),'campaign sells refund 80 percent');});
check('Mage slow deepens with tower level',()=>{const src=fs.readFileSync(path.join(root,'game.js'),'utf8');assert.ok(src.includes("slow:t.kind==='mage'?t.slow:spec.slow"),'tower-fired mage projectiles use their applied tier profile');});
check('Expired frost does not retain the stronger slow factor',()=>{
 const enemy={x:300,y:300,hp:10000,maxHp:10000,r:12,type:'wraith',armor:0,hit:0,dead:false,slow:.01,slowFactor:.44,speed:0,damage:0,attackCd:1000,gateIndex:0,waypoint:1};
 t.game.enemies=[enemy];t.game.intermission=100;t.game.hero.fireCd=100;
 t.update(.15);
 assert.equal(enemy.slow,0);
 assert.equal(enemy.slowFactor,1,'a later weaker frost hit must not inherit the expired effect');
});
check('Mobile combat strip reflects current hero, monument, essence and wave',()=>{
  t.game.hero.hp=66;t.game.monument.hp=420;t.game.essence=77;t.game.wave=3;
  t.update(.15);
  assert.equal(element('compactHp').textContent,`66 / ${t.game.hero.maxHp}`);
  assert.equal(element('compactMonument').textContent,'420 / 500');
  assert.equal(element('compactEssence').textContent,'77');
  assert.equal(element('compactWave').textContent,'3/5');
  assert.equal(element('compactSoul').textContent,`${Math.ceil(t.game.hero.soul)}%`);
  assert.equal(element('compactHud').classList.contains('hidden'),false);
});
check('Compact HUD reports enemies, capacity and dodge recovery',()=>{
 t.update(.15);
 const counter=element('compactEnemies');
 assert.equal(counter.textContent,`NÄCHSTE WELLE · ${t.game.waveTotal} FEINDE`);
 t.launchWave();
 assert.equal(counter.textContent,`${t.game.waveTotal} FEINDE`);
 t.game.waveTotal=20;t.game.waveKilled=7;t.game.hero.dodgeCd=2;t.update(.15);
 assert.equal(element('compactEnemies').textContent,'13 FEINDE');
 assert.equal(element('compactTowers').textContent,`${t.game.towers.length} / ${t.game.maxTowers} TÜRME`);
 assert.equal(element('compactDodge').textContent,'1.9s');
 t.game.waveKilled=19;t.update(.15);
 assert.equal(counter.textContent,'1 FEIND');
 t.game.hero.dodgeCd=0;t.game.waveKilled=25;t.update(.15);
 assert.equal(element('compactEnemies').textContent,'0 FEINDE');
 assert.equal(element('compactDodge').textContent,'BEREIT');
});
check('Mobile canvas tap auto-walks to a pad, then builds only after tower choice',()=>{
  if(process.env.TEST_MOBILE!=='1')return;
  const slot=sandbox.DenkmalLevels.levels[1].slots[0];t.game.essence=100;
  const canvas=element('game'),choices=element('touchContext:.touch-context-options');
  function tap(world){const origin=t.screenToWorld(0,0),stepX=t.screenToWorld(1,0).x-origin.x,stepY=t.screenToWorld(0,1).y-origin.y;const e={pointerType:'touch',clientX:(world.x-origin.x)/stepX,clientY:(world.y-origin.y)/stepY};canvas.pointerdown(e);canvas.pointerup(e);}
  tap(slot);
  assert.equal(t.game.towers.length,0,'the first tap never spends essence');
  // v1.04 auto-walk hybrid: a far pad tap walks the hero there first;
  // the selector opens on arrival instead of immediately.
  const walkTarget=sandbox.DenkmalTestHooks.getAutoWalk();
  assert.ok(walkTarget?.slot,'far pad tap starts auto-walk');
  t.game.hero.x=walkTarget.x-60;t.game.hero.y=walkTarget.y;t.update(.05);
  assert.equal(sandbox.DenkmalTestHooks.getAutoWalk(),null,'arrival clears auto-walk');
  assert.equal(choices.children.length,5,'five tower choices include the experimental barracks');
  const bow=choices.children.find(b=>b.dataset.tower==='bow');
  assert.ok(bow,'bow option appears at the touched slot');bow.onclick();
  assert.equal(t.game.towers.length,1,'choosing a tower builds exactly once');
  assert.equal(t.game.towers[0].kind,'bow');
  assert.equal(t.game.essence,75);
  const built=t.game.towers[0];t.game.hero.x=2800;t.game.hero.y=2800;
  tap(built);
  assert.equal(sandbox.DenkmalTestHooks.getAutoWalk()?.tower,built,'far tower tap starts auto-walk');
  t.game.hero.x=built.x-60;t.game.hero.y=built.y;t.update(.05);
  assert.equal(choices.children.length,7,'occupied pad opens tower management with build, stat upgrades and explicit hero call');
  choices.children.find(b=>b.textContent.startsWith('ZIEL')).onclick();
  assert.equal(built.targetMode,'strongest','tap actions target the selected tower even when hero is far away');
});
check('Level 1 uses fixed build pads and rejects occupied or off-pad placement',()=>{const slot=sandbox.DenkmalLevels.levels[1].slots[0];t.game.hero.x=slot.x-58;t.game.hero.y=slot.y;t.facing={x:1,y:0};assert.equal(t.buildContextActive(),true);t.buildTower();assert.equal(t.game.towers.length,1);assert.equal(t.game.essence,65);t.game.essence=100;t.buildTower();assert.equal(t.game.towers.length,1);t.game.hero.x=3060;t.game.hero.y=3060;t.buildTower();assert.equal(t.game.towers.length,1);assert.equal(t.game.essence,100);});
check('Pause freezes simulation and clears held movement',()=>{listeners.keydown({code:'KeyD'});t.pauseGame();const x=t.game.hero.x;t.update(10);assert.equal(t.game.elapsed,0);assert.equal(t.game.hero.x,x);t.resumeGame();t.update(.01);assert.equal(t.game.hero.x,x);});
check('Movement and dodge work; repeat cannot spend twice',()=>{const x=t.game.hero.x;listeners.keydown({code:'ArrowRight',preventDefault(){}});t.update(.02);assert.ok(t.game.hero.x>x);listeners.keyup({code:'ArrowRight'});t.dodge();const x2=t.game.hero.x;t.update(.02);assert.ok(t.game.hero.x>x2);const cd=t.game.hero.dodgeCd;t.dodge();assert.equal(t.game.hero.dodgeCd,cd);});
check('Lost focus pauses',()=>{listeners.blur();assert.equal(t.state,'paused');});
check('Tower upgrade toast disappears when perks open and can reappear',()=>{
  const slot=sandbox.DenkmalLevels.levels[1].slots[0];
  t.game.hero.x=slot.x-58;t.game.hero.y=slot.y;t.facing={x:1,y:0};t.game.essence=200;
  t.selectTower('bow');t.buildTower();t.upgradeTower();t.upgradeTower();
  const toast=element('toast');
  assert.match(toast.textContent,/BOGENTURM · STUFE III/,'v1.06 upgrade toast names tower and level');
  assert.ok(toast.classList.contains('show'));
  t.game.heroProgress.xp=8;t.endWave();
  assert.equal(t.state,'perk');assert.equal(toast.hidden,true);assert.equal(toast.classList.contains('show'),false);
  t.selectPerk(t.getPerks()[0]);t.upgradeTower(t.game.towers[0]);
  assert.equal(toast.hidden,false);assert.ok(toast.classList.contains('show'));
});
check('Hero XP carries across waves; each level offers three fresh choices exactly once',()=>{
  const progress=t.game.heroProgress;
  const kill=(type,impact={})=>{
    const enemy={type,hp:1,x:0,y:0};
    t.hurtEnemy(enemy,5,{...impact,fixedDamage:true});
    t.hurtEnemy(enemy,5,{fixedDamage:true});
  };
  kill('wraith',{heroShot:true});kill('wraith',{towerShot:true});
  assert.equal(progress.xp,2);
  t.endWave();
  assert.equal(t.game.wave,2);assert.equal(t.state,'playing');assert.equal(progress.level,1);
  progress.xp=7;kill('boss');
  assert.equal(progress.xp,12);
  t.game.loot=[{},{}];const essence=t.game.essence;
  t.endWave();t.endWave();
  assert.equal(t.state,'perk');assert.equal(progress.xp,4);assert.equal(progress.level,2);
  assert.equal(t.game.essence,essence+8);assert.equal(t.game.loot.length,0);
  const first=t.getPerks();assert.equal(new Set(first).size,3);
  assert.ok(first.every(p=>p.name!=='Steinmetzsegen'));
  t.selectPerk(first[0]);t.selectPerk(first[0]);
  assert.equal(t.game.wave,3);assert.equal(t.game.heroProgress.perks.size,1);
  progress.xp=10;t.endWave();
  const second=t.getPerks();assert.ok(second.every(p=>!first.includes(p)));
  t.selectPerk(first[0]);assert.equal(t.state,'perk');
  t.selectPerk(second[0]);assert.equal(progress.level,3);assert.equal(progress.xp,0);
  assert.equal(t.game.wave,4);assert.equal(t.state,'story');
  t.startGame();assert.equal(t.game.heroProgress.level,1);assert.equal(t.game.heroProgress.xp,0);assert.equal(t.game.heroProgress.perks.size,0);
});
check('Every level-up offer keeps one core run perk',()=>{
  t.game.mode='endless';
  const progress=t.game.heroProgress;let offers=0,oneTime=0;
  for(let n=0;n<120;n++){
    progress.xp=999;t.endWave();
    while(t.state==='perk'){
      const offer=t.getPerks();
      assert.equal(offer.length,3);
      assert.ok(offer.some(p=>['Eiserner Eid','Runenmeister','Kraft des Stabes','Mauerkrone'].includes(p.name)),'offer without core perk: '+offer.map(p=>p.name).join(' / '));
      oneTime+=offer.filter(p=>p.once).length;offers++;
      progress.xp=0;
      t.selectPerk(offer[offer.length-1]);
    }
    if(t.state==='story')saga.continueStory();
    assert.equal(t.state,'playing');
  }
  assert.ok(offers>=120,'every simulated level-up opened an offer');
  assert.ok(oneTime>0,'one-time perks still appear among the offers');
});

check('New run perks affect range, monument, dodge, kill recovery and wave income',()=>{
  const g=t.game,h=g.hero;
  assert.equal(new Set(t.campaignPerks.map(p=>p.name)).size,12);
  for(const name of ['Weitblick','Mauerkrone','Federtritt','Seelenernte','Lebensfunke','Nachschub']){
    const p=t.campaignPerks.find(p=>p.name===name);g.heroProgress.perks.add(name);p.apply?.(g);
  }
  assert.equal(h.range,400);assert.equal(g.monument.maxHp,580);assert.equal(g.monument.hp,580);
  t.dodge();assert.ok(Math.abs(h.dodgeCd-.96)<1e-8);
  h.hp=60;h.soul=0;t.hurtEnemy({type:'wraith',hp:1,x:0,y:0},10,{fixedDamage:true});
  assert.equal(h.hp,62);assert.equal(h.soul,11);
  g.loot=[];const before=g.essence;t.endWave();assert.equal(g.essence,before+12);
});
check('Dead enemies cannot award duplicate kills or soul charge',()=>{const e={x:0,y:0,hp:1};t.game.enemies=[e];t.game.hero.soul=0;t.hurtEnemy(e,5);t.hurtEnemy(e,5);assert.equal(t.game.kills,1);assert.equal(t.game.hero.soul,8);assert.equal(t.nearest({x:0,y:0},100),null);});
check('Enemy attacks start a cosmetic cue and kills leave a short-lived corpse effect',()=>{
  t.game.level=2;t.game.intermission=0;t.game.waveSpawned=t.game.waveTotal=0;t.launchWave();t.spawnEnemy();
  const attacker=t.game.enemies[0],hero=t.game.hero;attacker.attackRange=100;attacker.attackCd=0;attacker.speed=0;
  hero.x=attacker.x+30;hero.y=attacker.y;const hp=hero.hp;t.update(.02);
  assert.ok(hero.hp<hp,'the existing attack still applies its normal damage');assert.ok(attacker.attackAnim>0,'attacking enemy starts a visual attack cue');
  const victim={x:400,y:400,hp:1,maxHp:1,r:12,type:'wraith',armor:0,dead:false,visualVariant:2,flying:false};
  t.game.enemies.push(victim);t.hurtEnemy(victim,10);assert.equal(t.game.kills,1);
  assert.equal(t.game.deathFx.length,1,'death visuals are kept separately from active enemies');
  t.game.enemies=t.game.enemies.filter(e=>!e.dead);assert.equal(t.game.enemies.includes(victim),false,'corpse does not stay in the combat collection');
  t.update(.1);assert.ok(t.game.deathFx[0].life< t.game.deathFx[0].maxLife,'death animation advances on simulation time');
});
check('Death animation balances the canvas state before drawing the next sprite',()=>{
  let depth=0,minDepth=0;
  const save=context.save,restore=context.restore;
  context.save=()=>{depth++;};
  context.restore=()=>{depth--;minDepth=Math.min(minDepth,depth);};
  try{
    const corpse={type:'infantry',x:500,y:500,r:14,hp:0,maxHp:10};
    t.drawEnemy(corpse,.5);
    assert.equal(depth,0,'all canvas saves from the death sprite must be restored');
    assert.equal(minDepth,0,'the death sprite must not pop its caller camera state');
  }finally{context.save=save;context.restore=restore;}
});
check('Fast bullets detect targets between frames',()=>{assert.equal(t.segmentDistance({x:50,y:3},{prevX:0,prevY:0,x:100,y:0}),3);});
check('Correct defeat cause and completed waves',()=>{t.game.hero.hp=0;t.gameOver();assert.equal(element('gameoverTitle').textContent,'DEIN HELD IST GEFALLEN');assert.match(element('gameoverStats').textContent,/0 Wellen überstanden/);});
check('Arsenal exposes four production tower roles while experimental towers stay disabled',()=>{
  const slot=sandbox.DenkmalLevels.levels[1].slots[1];t.game.hero.x=slot.x-58;t.game.hero.y=slot.y;t.facing={x:1,y:0};t.game.essence=300;
  for(const kind of ['bow','cannon','mage','rift']){t.selectTower(kind);assert.equal(t.game.selectedTower,kind);}
  t.selectTower('ballista');assert.equal(t.game.selectedTower,'rift');
  t.selectTower('cannon');t.buildTower();assert.equal(t.game.towers[0].kind,'cannon');
  t.upgradeTower();t.upgradeTower();assert.equal(t.game.towers[0].level,3);t.upgradeTower();
  t.pauseGame();t.sellTower();assert.equal(t.game.towers.length,1);t.resumeGame();t.sellTower();assert.equal(t.game.towers.length,0);
});
check('Wave 5 contains exactly one vertical-slice boss and one reward',()=>{t.game.wave=5;t.spawnEnemy();t.spawnEnemy();assert.equal(t.game.enemies.filter(e=>e.type==='boss').length,1);const boss=t.game.enemies[0];t.hurtEnemy(boss,99999);t.hurtEnemy(boss,99999);assert.equal(t.game.essence,125);assert.equal(t.game.loot.length,9);});
check('Resize repaints a cleared buffer immediately without moving gameplay',()=>{const heroX=t.game.hero.x;t.game.hero.x=50;t.game.hero.y=50;sandbox.innerWidth=640;sandbox.innerHeight=400;draws.length=0;t.resize(false);assert.ok(draws.length>0,'the cleared canvas is redrawn before the next animation frame');assert.equal(t.state,'playing');t.game.hero.x=heroX;});
check('Resize does not clear the canvas when pixel dimensions are unchanged',()=>{const canvas=element('game');let width=canvas.width,height=canvas.height,widthWrites=0,heightWrites=0;Object.defineProperties(canvas,{width:{configurable:true,get:()=>width,set(v){widthWrites++;width=v;}},height:{configurable:true,get:()=>height,set(v){heightWrites++;height=v;}}});t.resize(false);assert.equal(widthWrites,0,'same-width canvas assignment clears its drawing buffer');assert.equal(heightWrites,0,'same-height canvas assignment clears its drawing buffer');});
check('Wardrobe freezes combat and enforces unlocks',()=>{const h=t.game.hero;saga.openCharacter();assert.equal(t.state,'character');t.update(3);assert.equal(t.game.elapsed,0);assert.equal(saga.equip('weapon','echo'),false);assert.equal(h.equipment.weapon,'ember');saga.closeCharacter();assert.equal(t.state,'playing');});
check('Legacy wardrobe cannot change gear at any wave and stats do not stack',()=>{const h=t.game.hero;h.damage=26;t.game.wave=8;saga.openCharacter();for(let i=0;i<5;i++)assert.equal(saga.equip('weapon','echo'),false);assert.equal(h.damage,26);assert.equal(saga.stats(h).damage,32.5);assert.equal(h.equipment.weapon,'ember');saga.closeCharacter();});
check('Armor reduces incoming damage and does not heal on equip',()=>{const h=t.game.hero;saga.damage(20);assert.equal(h.hp,85);t.game.wave=3;saga.openCharacter();saga.equip('armor','ash');saga.equip('armor','oath');assert.equal(h.hp,85);saga.closeCharacter();});
check('Marcel Seelenruf launches a ranged staff blast and retains heal, echoes and resource cost',()=>{
  const h=t.game.hero;assert.equal(h.character,'marcel');h.hp=50;h.faceX=1;h.faceY=0;
  const target={x:h.x+410,y:h.y,hp:1000,r:12},cluster={x:h.x+460,y:h.y+40,hp:1000,r:12};
  t.game.enemies=[target,cluster];
  assert.equal(saga.unleash(),true);assert.equal(target.hp,1000,'the blue blast must travel before impact');
  assert.equal(h.hp,75);assert.equal(h.soul,0);assert.ok(h.invuln>=1);
  assert.equal(saga.unleash(),false,'the cast cannot be repeated before rebuilding soul');
  const behind={x:h.x+50,y:h.y,hp:1000,r:12};t.game.enemies.push(behind);
  saga.update(.29,false,{x:1,y:0});
  assert.ok(target.hp<1000,'ranged target takes the staff blast');
  assert.ok(cluster.hp<1000,'nearby enemies take bounded splash damage');
  assert.equal(behind.hp,1000,'no melee-radius damage around Marcel');
  saga.update(.6,false,{x:1,y:0});assert.ok(t.game.bullets.length>=1,'existing echoes still fire');
});
check('Kim retains her existing Seelenruf behavior',()=>{
  t.mainMenu();element('chooseKim').onclick();t.startGame();saga.continueStory();
  const h=t.game.hero;assert.equal(h.character,'kim');
  const near={x:h.x+80,y:h.y,hp:1000,r:12},far={x:h.x+400,y:h.y,hp:1000,r:12};
  t.game.enemies=[near,far];assert.equal(saga.unleash(),true);
  assert.ok(near.hp<1000);assert.equal(far.hp,1000);
  t.mainMenu();element('chooseMarcel').onclick();
});
check('Soul call cannot trigger in pause or wardrobe',()=>{t.pauseGame();assert.equal(saga.unleash(),false);assert.equal(t.game.hero.soul,100);t.resumeGame();saga.openCharacter();assert.equal(saga.unleash(),false);});
check('Story milestones pause and never repeat; final stand begins at wave 20',()=>{t.game.wave=3;t.endWave();assert.equal(t.state,'story');assert.match(element('storyTitle').textContent,/Siegel/);saga.continueStory();assert.equal(saga.chapter(4),false);t.game.wave=19;t.endWave();assert.equal(t.state,'story');assert.match(element('storyTitle').textContent,/Jetzt entscheidet sich alles/);saga.continueStory();assert.equal(t.state,'playing');assert.equal(element('sagaComplete').classList.contains('hidden'),false);});
check('Marcel never uses an unrelated legacy sprite while V5b decodes',()=>{const h=t.game.hero;draws.length=0;saga.draw(context,h);assert.ok(!draws.some(d=>d[0].src?.includes('marcel-lantern-sprite-v1')));});
check('Marcels dialogue replaces the old character and respects mute',()=>{assert.match(saga.lines.intro,/Marcel/);assert.equal(Object.values(saga.lines).some(s=>s.includes('Kael')),false);t.startGame();element('soundBtn').onclick();element('voiceBtn').onclick();saga.continueStory();assert.equal(t.state,'playing');element('soundBtn').onclick();});
check('Four fixed gates ignore hero position and viewport',()=>{
  t.game.hero.x=120;t.game.hero.y=200;
  for(let i=0;i<8;i++)t.spawnEnemy();
  t.game.enemies.forEach((e,i)=>{const gate=sandbox.DenkmalLevels.levels[1].gates[i%4];assert.equal(e.x,gate.x);assert.equal(e.y,gate.y);});
});
check('Level 2 is locked before completing the fifth wave',()=>{
  t.startGame(2);assert.equal(t.game.level,1);
});
check('2x speed is locked in Level 1 and toggles only in Level 2',()=>{
  assert.equal(t.speedMultiplier,1);assert.equal(t.simulationStepsPerFrame(),1);assert.equal(t.toggleSpeed(),false);
  sandbox.DenkmalLevels.unlock();t.startGame(2);assert.equal(t.game.level,2);
  assert.equal(t.toggleSpeed(),true);assert.equal(t.speedMultiplier,2);assert.equal(t.simulationStepsPerFrame(),2);
  assert.equal(t.toggleSpeed(),true);assert.equal(t.speedMultiplier,1);assert.equal(t.simulationStepsPerFrame(),1);
  t.startGame(1);assert.equal(t.speedMultiplier,1);assert.equal(t.toggleSpeed(),false);
});
check('Automatic hero shots and enemy deaths preserve actual combat heading',()=>{
  t.startGame(1);saga.continueStory();t.launchWave();t.spawnEnemy();
  const h=t.game.hero,e=t.game.enemies[0];h.direction='up';h.fireCd=0;
  e.x=h.x+40;e.y=h.y;e.hp=e.maxHp=10000;e.speed=0;e.attackCd=100;
  t.update(.01);assert.equal(h.attackDirection,'right','auto-fire passes the real target to the animation');
  e.attackAnim=.2;e.targetX=e.x-100;e.targetY=e.y;e.velX=10;e.velY=0;
  t.hurtEnemy(e,10001,{fixedDamage:true,bypassShield:true});
  assert.equal(t.game.deathFx.at(-1).deathDirection,'left','death captures attack aim even when movement points away');
});
check('Wave 5 unlocks level 2 once and returns to main menu',()=>{
  t.game.wave=5;t.endWave();assert.equal(t.state,'levelcomplete');
  assert.equal(sandbox.DenkmalLevels.unlocked,true);t.endWave();assert.equal(t.state,'levelcomplete');
  t.mainMenu();assert.equal(t.state,'start');assert.equal(element('level2Btn').disabled,false);
  t.startGame(2);assert.equal(t.game.level,2);assert.equal(t.game.wave,6);assert.equal(t.game.essence,130);assert.equal(t.game.maxTowers,6);
});
check('Maze follows corners without being attracted to hero',()=>{
  t.startGame(2);t.launchWave();t.spawnEnemy();const e=t.game.enemies[0];
  t.game.hero.x=e.x;t.game.hero.y=e.y+250;t.update(.02);
  const path=sandbox.DenkmalLevels.levels[2].paths[0];assert.equal(e.y,path[0].y);assert.ok(e.x>path[0].x);
  sandbox.DenkmalLevels.advance(e,1000);assert.equal(e.waypoint,path.length);assert.equal(e.x,t.game.monument.x);assert.equal(e.y,t.game.monument.y);
  const hp=t.game.monument.hp;t.update(.02);assert.ok(t.game.monument.hp<hp);
});
check('Route enemies attack a nearby hero in maze and Kirchende, then resume their route',()=>{
  for(const level of [2,3]){t.startGame(2);t.game.level=level;t.launchWave();t.spawnEnemy();const e=t.game.enemies[0],h=t.game.hero;
    e.type='wraith';e.focusMonument=false;e.attackRange=0;e.damage=10;e.attackCd=0;e.attackCooldown=.85;e.hp=e.maxHp=10000;
    h.x=e.x+10;h.y=e.y;h.invuln=0;h.fireCd=100;const hp=h.hp,x=e.x,y=e.y,wp=e.waypoint;
    t.update(.02);assert.ok(h.hp<hp,'level '+level+' should damage hero');assert.equal(e.x,x);assert.equal(e.y,y);assert.equal(e.waypoint,wp);
    const after=h.hp;t.update(.02);assert.equal(h.hp,after,'cooldown prevents every-frame damage');e.attackCd=0;h.invuln=1;t.update(.02);assert.equal(h.hp,after,'dodge invulnerability is respected');
    h.x=e.x+500;h.y=e.y+500;t.update(.02);assert.ok(e.x!==x||e.y!==y,'enemy resumes path');
  }
});
check('Archers can attack while retreating from a nearby hero',()=>{
  t.startGame(1);saga.continueStory();t.launchWave();t.spawnEnemy();const e=t.game.enemies[0],h=t.game.hero;
  e.type='archer';e.focusMonument=false;e.attackRange=170;e.damage=10;e.attackCd=0;e.attackCooldown=1.1;e.hp=e.maxHp=10000;
  h.x=e.x+50;h.y=e.y;h.invuln=0;h.fireCd=100;const hp=h.hp,x=e.x;t.update(.02);
  assert.ok(h.hp<hp);assert.ok(e.x<x,'archer still retreats');
});
check('Ranged maze enemies do not attack through corners or abandon their lane',()=>{
  t.startGame(2);t.launchWave();t.spawnEnemy();const e=t.game.enemies[0],h=t.game.hero;
  e.type='archer';e.attackRange=170;e.attackCd=0;e.damage=10;e.hp=e.maxHp=10000;h.fireCd=100;h.invuln=0;
  h.x=e.x+20;h.y=e.y+100;const hp=h.hp;t.update(.02);assert.equal(h.hp,hp,'off-lane hero is not attacked through terrain');
  h.x=e.x+50;h.y=e.y;e.attackCd=0;const x=e.x,y=e.y;t.update(.02);assert.ok(h.hp<hp);assert.equal(e.x,x);assert.equal(e.y,y);
});
check('Maze permits only empty road-side slots and refunds on sale',()=>{
  t.startGame(2);assert.notEqual(t.placementError({x:250,y:250}),'');
  const slot=sandbox.DenkmalLevels.levels[2].slots[0];assert.equal(t.placementError(slot),'');
  t.game.hero.x=slot.x-58;t.game.hero.y=slot.y;t.facing={x:1,y:0};t.buildTower();
  assert.equal(t.game.towers.length,1);assert.equal(t.game.towers[0].x,slot.x);
  t.buildTower();assert.equal(t.game.towers.length,1);t.sellTower();assert.equal(t.game.towers.length,0);
  for(const p of sandbox.DenkmalLevels.levels[2].slots)assert.ok(sandbox.DenkmalLevels.pathDistance(p,sandbox.DenkmalLevels.levels[2].paths[0])>=70);
});
check('Level 2 build HUD appears only at a valid free slot',()=>{
  sandbox.DenkmalLevels.unlock();t.startGame(2);
  t.game.hero.x=250;t.game.hero.y=250;t.facing={x:1,y:0};assert.equal(t.buildContextActive(),false);
  const slot=sandbox.DenkmalLevels.levels[2].slots[0];t.game.hero.x=slot.x-58;t.game.hero.y=slot.y;t.facing={x:1,y:0};assert.equal(t.buildContextActive(),true);
  t.buildTower();assert.equal(t.buildContextActive(),false);
});
check('First eight waves use explicit vertical-slice sizes',()=>{
  assert.deepEqual([1,2,3,4,5,6,7,8].map(t.waveSize),[9,12,15,18,21,23,26,29]);
});
check('Base enemy survives more than two starter hits and boss scales',()=>{
  assert.ok(t.enemySpecs.wraith.hp>2*saga.stats(t.game.hero).damage);
  assert.equal(t.waveSize(1),9);assert.equal(t.waveSize(9),33);assert.equal(t.waveSize(10),36);
  t.game.wave=5;t.spawnEnemy();const boss=t.game.enemies[0];
  assert.equal(boss.type,'boss');assert.ok(boss.maxHp>=1700);assert.ok(boss.damage>60);
});
check('Upgrade effectiveness does not snowball as rapidly',()=>{
  t.game.essence=300;const slot=sandbox.DenkmalLevels.levels[1].slots[0];
  t.game.hero.x=slot.x-58;t.game.hero.y=slot.y;t.facing={x:1,y:0};
  t.selectTower('bow');t.buildTower();const tower=t.game.towers[0];
  t.upgradeTower();t.upgradeTower();assert.equal(tower.level,3);
  assert.ok(Math.abs(tower.damage-12*1.22**2)<1e-9);
  assert.ok(Math.abs(tower.fireRate-.50*.95**2)<1e-9);
});
check('Spawning ramps without arriving all at once',()=>{
  t.game.intermission=0;t.game.spawnTimer=0;t.update(.01);
  assert.equal(t.game.waveSpawned,1);
  assert.ok(Math.abs(t.game.spawnTimer-(1.02-.045))<1e-9);
});
check('Wave 7 exposes all six normal enemy roles',()=>{
  t.game.wave=7;t.game.waveSpawned=0;t.game.enemies=[];
  for(let i=0;i<6;i++)t.spawnEnemy();
  assert.equal(new Set(t.game.enemies.map(e=>e.type)).size,6);
  for(const kind of ['wraith','runner','brute','archer','guardian','sapper'])assert.ok(t.game.enemies.some(e=>e.type===kind),kind);
});
check('Guardian armor reduces damage and mage slow reduces movement',()=>{
  const armored={x:0,y:0,hp:100,maxHp:100,r:12,type:'guardian',armor:.32,hit:0};t.game.enemies=[armored];const oldRandom=sandbox.Math.random;sandbox.Math.random=()=>.5;t.hurtEnemy(armored,10);sandbox.Math.random=oldRandom;assert.ok(Math.abs(armored.hp-93.2)<1e-9);
  const e={x:300,y:300,hp:100,maxHp:100,r:12,type:'wraith',armor:0,hit:0,dead:false,slow:0,slowFactor:1,speed:60,damage:0,attackCd:99,attackCooldown:.85,gateIndex:0,waypoint:1};
  t.game.enemies=[e];t.shoot({x:200,y:300,kind:'mage',level:1},e,1,500,'#69bfff',{slow:.58,slowDuration:1.6});for(let i=0;i<15;i++)t.update(.02);assert.ok(e.slow>0);assert.ok(e.slowFactor<=.58);
});
check('Slowed targets amplify cannon impact/splash damage and Rift chain count',()=>{
  const target={slow:1};const cannon=t.projectileSynergy({kind:'cannon',splash:64},target),rift=t.projectileSynergy({kind:'rift',chain:2},target),plain=t.projectileSynergy({kind:'cannon',splash:64},{slow:0});
  assert.equal(cannon.impact,1.25);assert.equal(cannon.splash,64);assert.ok(cannon.splashFactor>plain.splashFactor);assert.equal(rift.chain,3);
});
check('Synergy expires with slow and does not amplify unrelated projectiles',()=>{
  for(const slow of [0,-1,undefined]){
    const cannon=t.projectileSynergy({kind:'cannon',splash:64},{slow});
    assert.equal(cannon.impact,1);assert.equal(cannon.splashFactor,.58);
    assert.equal(t.projectileSynergy({kind:'rift',chain:2},{slow}).chain,2);
  }
  const bow=t.projectileSynergy({kind:'bow'},{slow:1});
  assert.equal(bow.impact,1);assert.equal(bow.splash,0);assert.equal(bow.chain,0);
  assert.equal(t.projectileSynergy({kind:'cannon',splash:64},{slow:1}).splashFactor,.725);
});
check('All target modes exclude dead and out-of-range enemies; boss falls back to first',()=>{
  const m=t.game.monument,tower={x:m.x+200,y:m.y,range:200};
  const first={x:m.x+50,y:m.y,hp:10},near={x:m.x+180,y:m.y,hp:50};
  const dead={x:tower.x,y:tower.y,hp:999,type:'boss',dead:true},outside={x:m.x-20,y:m.y,hp:999,type:'boss'};
  t.game.enemies=[dead,outside,near,first];
  for(const [mode,want] of [['first',first],['strongest',near],['nearest',near],['boss',first]]){tower.targetMode=mode;assert.equal(t.towerTarget(tower),want);}
  t.game.enemies=[dead,outside];for(const mode of ['first','strongest','nearest','boss']){tower.targetMode=mode;assert.equal(t.towerTarget(tower),null);}
});
check('Placement guards reject unsafe authored slots without spending essence',()=>{
  const level=sandbox.DenkmalLevels.levels[1],slots=level.slots,paths=level.paths,m=t.game.monument;
  try{
    // Exercise each safety guard even if future level content accidentally marks an unsafe slot.
    level.paths=[];
    for(const p of [level.gates[0],{x:27,y:500},{x:3045,y:500},{x:500,y:27},{x:500,y:3045},{x:m.x+100,y:m.y}]){
      level.slots=[p];assert.notEqual(t.placementError(p),'');
    }
    level.slots=slots;level.paths=paths;
    const p=slots[0];assert.equal(t.placementError(p),'');t.game.towers=[{...p}];assert.notEqual(t.placementError(p),'');
    t.game.hero.x=p.x-58;t.game.hero.y=p.y;t.facing={x:1,y:0};const essence=t.game.essence;t.buildTower();assert.equal(t.game.essence,essence);assert.equal(t.game.towers.length,1);
  }finally{level.slots=slots;level.paths=paths;}
});
check('Wave preview summarizes the authored enemy composition',()=>{
  assert.match(t.wavePreview(1),/9 GEGNER · 9 BODEN · 9× GEIST/);
  const w7=t.waveComposition(7);assert.equal(Object.values(w7).reduce((a,b)=>a+b,0),26);assert.equal(Object.keys(w7).length,6);
  t.game.intermission=5;t.update(.01);assert.match(element('wavePreview').textContent,/VORSCHAU/);
});
check('Tower target priority cycles first strongest nearest boss',()=>{
  const m=t.game.monument,tower={x:m.x+300,y:m.y,range:500,targetMode:'first'};
  const first={x:m.x+40,y:m.y,hp:20,maxHp:20,type:'wraith',gateIndex:0,waypoint:1},strong={x:m.x+180,y:m.y,hp:120,maxHp:120,type:'brute',gateIndex:0,waypoint:1},near={x:tower.x-20,y:tower.y+10,hp:30,maxHp:30,type:'runner',gateIndex:0,waypoint:1},boss={x:m.x+220,y:m.y,hp:200,maxHp:200,type:'boss',gateIndex:0,waypoint:1};
  t.game.enemies=[first,strong,near,boss];assert.equal(t.towerTarget(tower),first);tower.targetMode='strongest';assert.equal(t.towerTarget(tower),boss);tower.targetMode='nearest';assert.equal(t.towerTarget(tower),near);tower.targetMode='boss';assert.equal(t.towerTarget(tower),boss);
  t.game.towers=[tower];t.game.hero.x=tower.x;t.game.hero.y=tower.y;tower.targetMode='first';t.cycleTargetMode();assert.equal(tower.targetMode,'strongest');t.cycleTargetMode();assert.equal(tower.targetMode,'nearest');
});
check('Placement preview reports selected tower range and role only near a free pad',()=>{
  const slot=sandbox.DenkmalLevels.levels[1].slots[0];t.game.hero.x=slot.x-58;t.game.hero.y=slot.y;t.facing={x:1,y:0};t.selectTower('mage');const preview=t.placementPreview();
  assert.equal(preview.x,slot.x);assert.equal(preview.range,282);assert.equal(preview.role,'KONTROLLE');t.game.hero.x=50;t.game.hero.y=50;assert.equal(t.placementPreview(),null);
});
check('Offscreen boss creates a threat indicator',()=>{
  t.game.enemies=[{x:3000,y:3000,type:'boss',dead:false,hp:100,maxHp:100,r:34}];t.game.intermission=5;const indicators=t.threatIndicators();assert.ok(indicators.some(x=>x.kind==='boss'&&x.label==='BOSS'));
});
check('Rift chain damages multiple clustered enemies',()=>{
  const make=x=>({x,y:300,hp:100,maxHp:100,r:12,type:'wraith',armor:0,hit:0,dead:false,slow:0,slowFactor:1,speed:0,damage:0,attackCd:99,attackCooldown:.85,gateIndex:0,waypoint:1});
  const a=make(300),b=make(340),c=make(370);t.game.enemies=[a,b,c];t.shoot({x:200,y:300,kind:'rift',level:1},a,10,520,'#ee58ff',{chain:2});for(let i=0;i<15;i++)t.update(.02);assert.ok(a.hp<100&&b.hp<100&&c.hp<100);
});
check('Alpha.2 camera widens the view and adds movement lead without pausing',()=>{
  sandbox.innerWidth=390;sandbox.innerHeight=844;t.resize(false);assert.equal(t.portraitLayout(),true);assert.equal(t.zoom,.46);assert.equal(t.state,'playing');
  const center=t.screenToWorld(195,844*(t.game.level===1?.46:.43));assert.ok(Math.abs(center.y-t.game.hero.y)<1e-8);
  sandbox.innerWidth=1280;sandbox.innerHeight=800;t.resize(false);assert.equal(t.portraitLayout(),false);assert.equal(t.zoom,process.env.TEST_MOBILE==='1'?.50:.52);
  listeners.keydown({code:'ArrowRight',preventDefault(){}});t.update(.02);listeners.keyup({code:'ArrowRight'});assert.ok(t.cameraLead().x>0);
});
check('Walk camera ignores tiny analog jitter and scales lead with stick magnitude',()=>{
  t.moveIntent={x:.05,y:.04};const idle=t.cameraLead();assert.equal(idle.x,0);assert.equal(idle.y,0);
  t.moveIntent={x:.25,y:0};const gentle=t.cameraLead().x;
  t.moveIntent={x:1,y:0};const full=t.cameraLead().x;
  assert.ok(gentle>0&&gentle<full*.4);
});
check('Graphics and camera settings cycle without pausing gameplay',()=>{
  assert.equal(t.state,'playing');element('graphicsBtn').onclick();assert.equal(element('graphicsBtn').textContent,'GRAFIK: SPARMODUS');assert.equal(t.state,'playing');
  element('zoomBtn').onclick();assert.equal(element('zoomBtn').textContent,'KAMERA: STANDARD');assert.equal(t.state,'playing');
});
check('Mobile joystick applies a deadzone, analog response and radius clamp',()=>{
  const dead=t.joystickVector(2,2,40);assert.equal(dead.x,0);assert.equal(dead.y,0);
  const mid=t.joystickVector(20,0,40);assert.ok(mid.x>0&&mid.x<1);assert.equal(mid.y,0);
  const full=t.joystickVector(80,0,40);assert.equal(full.x,1);assert.equal(full.knobX,40);
});
check('First enemy of a wave triggers the profiled wave banner',()=>{
  t.game.intermission=0;t.game.waveSpawned=0;t.game.enemies=[];t.spawnEnemy();assert.equal(element('waveBanner').textContent,'WELLE 1 · ERSTE GLUT');assert.equal(element('waveBanner').classList.contains('show'),true);
});
check('Alpha.3 wave profiles modify selected enemy roles without changing wave sizes',()=>{
  assert.equal(t.wavePlan(2).name,'HETZJAGD');assert.equal(t.wavePlan(7).name,'SABOTAGE');
  const runner=t.applyWavePlan('runner',t.enemySpecs.runner,2),brute=t.applyWavePlan('brute',t.enemySpecs.brute,3),guardian=t.applyWavePlan('guardian',t.enemySpecs.guardian,6);
  assert.equal(runner.speed,1.14);assert.equal(brute.hp,1.12);assert.equal(guardian.armor,.06);
  assert.deepEqual([1,2,3,4,5,6,7,8].map(t.waveSize),[9,12,15,18,21,23,26,29]);
});
check('Runner enrages and Guardian breaks shield below health thresholds',()=>{
  const runner={x:300,y:300,type:'runner',hp:44,maxHp:100,speed:100,damage:10,enraged:false,dead:false,hitKick:0};
  t.updateEnemyPressure(runner);assert.equal(runner.enraged,true);assert.equal(runner.speed,128);assert.ok(runner.damage>10);
  const guardian={x:300,y:300,type:'guardian',hp:49,maxHp:100,speed:40,damage:10,armor:.38,shieldBroken:false,dead:false,hitKick:0};
  t.updateEnemyPressure(guardian);assert.equal(guardian.shieldBroken,true);assert.ok(Math.abs(guardian.armor-.18)<1e-9);assert.ok(guardian.speed>40);
});
check('Belagerer escalates through three combat phases',()=>{
  const boss={x:300,y:300,type:'boss',hp:650,maxHp:1000,speed:30,damage:40,attackCooldown:.82,armor:0,phase:1,dead:false,hitKick:0};
  t.updateEnemyPressure(boss);assert.equal(boss.phase,2);assert.equal(t.bossPhaseLabel(boss.phase),'II');const phase2Speed=boss.speed;
  boss.hp=320;t.updateEnemyPressure(boss);assert.equal(boss.phase,3);assert.equal(t.bossPhaseLabel(boss.phase),'III');assert.ok(boss.speed>phase2Speed);assert.ok(boss.armor>=.12);assert.match(element('waveBanner').textContent,/PHASE III/);
});
check('v3.2 alpha.2 keeps light hits still and reserves hit-stop for boss hits',()=>{
  const oldRandom=sandbox.Math.random;sandbox.Math.random=()=>.5;
  const light={x:300,y:300,type:'wraith',hp:100,maxHp:100,armor:0,dead:false,hitKick:0};
  t.hurtEnemy(light,10);assert.equal(t.shake,0);assert.equal(t.hitStop,0);
  const boss={x:300,y:300,type:'boss',hp:1000,maxHp:1000,armor:0,phase:1,dead:false,hitKick:0};
  t.hurtEnemy(boss,10);assert.equal(t.shake,3);assert.ok(t.hitStop>0);
  sandbox.Math.random=oldRandom;
});
check('v3.2 alpha.2 marks normal and heavy cannon projectiles with distinct impact feedback',()=>{
  const m=t.game.monument;t.game.hero.fireCd=100;
  const enemy={x:m.x+220,y:m.y+170,hp:1000,maxHp:1000,r:12,speed:0,damage:0,attackCd:99,attackCooldown:.85,hit:0,hitKick:0,type:'wraith',armor:0,dead:false,gateIndex:0,waypoint:1,slow:0,slowFactor:1};
  const cannon={x:m.x+220,y:m.y+100,kind:'cannon',level:1,damage:34,fireRate:1.15,fireCd:-1,range:275,targetMode:'nearest'};
  t.game.enemies=[enemy];t.game.towers=[cannon];t.update(.01);
  let shot=t.game.bullets.find(b=>b.kind==='cannon');assert.equal(shot.impactShake,.6);assert.equal(shot.hitStop,0);
  t.game.bullets=[];cannon.level=3;cannon.fireCd=-1;t.update(.01);
  shot=t.game.bullets.find(b=>b.kind==='cannon');assert.equal(shot.impactShake,3);assert.equal(shot.hitStop,.045);
});
check('v3.2 alpha.2 boss phase transition overrides the hit impulse with shake 10',()=>{
  const boss={x:300,y:300,type:'boss',hp:650,maxHp:1000,speed:30,damage:40,attackCooldown:.82,armor:0,phase:1,dead:false,hitKick:0};
  t.updateEnemyPressure(boss);assert.equal(t.shake,10);
});
check('Sapper detonates once at the monument instead of repeating melee attacks',()=>{
  const m=t.game.monument,h=t.game.hero;h.fireCd=100;h.x=m.x+500;h.y=m.y+500;
  const sapper={x:m.x+50,y:m.y,type:'sapper',hp:100,maxHp:100,r:14,speed:0,damage:32,attackCd:0,attackCooldown:1.05,attackRange:0,armor:0,focusMonument:true,gateIndex:0,waypoint:1,slow:0,slowFactor:1,hit:0,hitKick:0,dead:false};
  const before=m.hp,essence=t.game.essence;t.game.enemies=[sapper];t.game.waveKilled=0;t.game.spawnTimer=100;t.update(.02);
  assert.ok(Math.abs(m.hp-(before-52.8))<1e-9);assert.equal(t.game.enemies.length,0);assert.equal(t.game.waveKilled,1);assert.equal(t.game.essence,essence+4);
  const after=m.hp;t.update(.02);t.hurtEnemy(sapper,999);assert.equal(m.hp,after);assert.equal(t.game.waveKilled,1);assert.equal(t.game.essence,essence+4);
});
check('Archer backs away when Marcel closes inside minimum range',()=>{
  const m=t.game.monument,h=t.game.hero;h.x=m.x+320;h.y=m.y;h.fireCd=100;
  const archer={x:h.x+40,y:h.y,type:'archer',hp:100,maxHp:100,r:12,speed:46,damage:0,attackCd:99,attackCooldown:1.25,attackRange:170,armor:0,focusMonument:false,gateIndex:0,waypoint:1,slow:0,slowFactor:1,hit:0,hitKick:0,dead:false};
  const before=Math.hypot(archer.x-h.x,archer.y-h.y);t.game.enemies=[archer];t.update(.1);const after=Math.hypot(archer.x-h.x,archer.y-h.y);assert.ok(after>before);
});
// Persistence must survive a fresh script context; blocked storage must not stop play.
const saved=new Map();
function loadLevels(storage){const c={localStorage:storage};vm.createContext(c);vm.runInContext(fs.readFileSync(path.join(root,'persisted-state.js'),'utf8'),c);vm.runInContext(fs.readFileSync(path.join(root,'levels.js'),'utf8'),c);return c.DenkmalLevels;}
const storage={getItem:k=>saved.get(k),setItem:(k,v)=>saved.set(k,v)};
assert.equal(loadLevels(storage).unlocked,false);loadLevels(storage).unlock();assert.equal(loadLevels(storage).unlocked,true);
const blocked=loadLevels({getItem(){throw Error('blocked');},setItem(){throw Error('blocked');}});assert.equal(blocked.unlock(),false);assert.equal(blocked.unlocked,true);
// One canonical source tree; no duplicate dist folder required.
check('Persistent loot survives restart and inventory is read-only in a run',()=>{
  const before=t.lootModel.profile.owned.length,i=bossReward();
  assert.ok(t.lootModel.find(i.id));const damage=t.game.hero.damage;
  t.openInventory();assert.equal(t.state,'inventory');assert.equal(t.lootModel.equip(i.id,i.slot),false);t.update(1);assert.equal(t.game.elapsed,0);t.closeInventory();assert.equal(t.state,'playing');
  t.startGame();saga.continueStory();assert.equal(t.lootModel.profile.owned.length,before+1);assert.equal(t.game.hero.damage,damage);
});
check('Menu inventory permits equip and next run snapshots it',()=>{t.mainMenu();t.openInventory();assert.equal(t.state,'inventory');const i=bossReward();assert.equal(t.lootModel.equip(i.id,i.slot),true);t.closeInventory();assert.equal(t.state,'start');t.startGame();saga.continueStory();assert.ok(t.game.hero.loadout.some(x=>x.id===i.id));t.mainMenu();t.openInventory();t.lootModel.unequip(i.slot);const defaults={weapon:'starter-ember',armor:'starter-oath',amulet:'starter-lantern'};if(defaults[i.slot])t.lootModel.equip(defaults[i.slot],i.slot);t.closeInventory();});
check('All five playable types have five unique, same-origin building sprites',()=>{
  for(const kind of ['bow','cannon','mage','rift','barracks'])for(let level=1;level<=5;level++){
    const file=path.join(root,`assets/towers-v5/${kind}-${level}.webp`);
    assert.ok(fs.existsSync(file),`${kind} stage ${level} missing`);
  }
});
check('Consecutive frames keep the same neutral tower while canonical art decodes',()=>{
  const tower={kind:'bow',level:1,x:250,y:350};
  draws.length=0;t.drawTower(tower);const before=draws.length;
  draws.length=0;t.drawTower(tower);assert.equal(draws.length,before);
});
check('Terrain cache is reused and offscreen actors are culled',()=>{t.draw();draws.length=0;t.draw();const baseline=draws.length;t.game.enemies=[{x:-10000,y:-10000,type:'boss',hp:100,maxHp:100,r:34}];draws.length=0;t.draw();assert.equal(draws.length,baseline);assert.ok(!draws.some(d=>d[0].src?.endsWith('stone-terrain-v27.png')));});
check('Loading or failed tower upgrades never select a different historic design',()=>{
  for(const kind of ['bow','cannon','mage','rift','boomerang']){
    draws.length=0;t.drawTower({kind,level:2,x:250,y:350});
    assert.ok(!draws.some(d=>/tower-(?:bow|cannon|mage|rift|boomerang)-/i.test(d[0]?.src||'')));
  }
});
check('Zoom maps screen coordinates back to world coordinates',()=>{const point=t.screenToWorld(sandbox.innerWidth/2,sandbox.innerHeight/2);assert.ok(Math.abs(point.x-t.game.hero.x)<1e-8);assert.ok(Math.abs(point.y-t.game.hero.y)<1e-8);t.game.hero.x=26;t.game.hero.y=26;t.resize();const corner=t.screenToWorld(0,0);assert.equal(corner.x,0);assert.equal(corner.y,0);});
check('Campaign build phase is manual and launching cannot duplicate waves',()=>{const before=t.game.intermission;assert.ok(before>0);t.update(2);assert.equal(t.game.waveSpawned,0);assert.equal(t.game.intermission,before,'v1.06: no countdown forcing the wave start');t.launchWave();t.launchWave();t.update(.5);assert.equal(t.game.waveSpawned,1);t.endWave();assert.equal(t.game.intermission,6);t.update(10);assert.equal(t.game.intermission,6,'build phase after the wave also waits for the player');});
check('New boss loot never changes active hero stats and survives defeat',()=>{const before=JSON.stringify(saga.stats(t.game.hero)),i=bossReward();assert.equal(JSON.stringify(saga.stats(t.game.hero)),before);t.gameOver();assert.ok(t.lootModel.find(i.id));});
check('Final wave retains boss loot before unlocking level 2',()=>{const before=t.lootModel.profile.owned.length;t.game.wave=5;t.spawnEnemy('boss');t.hurtEnemy(t.game.enemies.at(-1),1e7,{fixedDamage:true});t.endWave();assert.equal(t.lootModel.profile.owned.length,before+1);assert.equal(t.state,'levelcomplete');});
check('Towers choose the enemy closest to the monument within range',()=>{const m=t.game.monument,a={x:m.x+180,y:m.y},b={x:m.x+90,y:m.y},out={x:m.x+1,y:m.y};t.game.enemies=[a,b,out];const tower={x:m.x+190,y:m.y,range:150};assert.equal(t.towerTarget(tower),b);});
check('Targeting remains deterministic with 20 to 200 active enemy objects',()=>{
  const m=t.game.monument,tower={x:m.x+200,y:m.y,range:440,targetMode:'nearest'};
  for(const count of [20,50,100,200]){
    t.game.enemies=Array.from({length:count},(_,i)=>({x:m.x+50+i*2,y:m.y+(i%5)*3,type:'runner',hp:20+i,gateIndex:0,waypoint:1}));
    assert.equal(t.towerTarget(tower),t.game.enemies[75]||t.game.enemies.at(-1));
    tower.targetMode='strongest';assert.equal(t.towerTarget(tower),t.game.enemies.at(-1));tower.targetMode='nearest';
  }
});
check('Cannon splash hits a nearby group while bow stays single-target',()=>{const oldRandom=sandbox.Math.random;sandbox.Math.random=()=>.5;t.launchWave();const h=t.game.hero;h.fireCd=100;const m=t.game.monument;t.game.towers=[{x:m.x+220,y:m.y+100,kind:'cannon',level:1,damage:34,fireRate:1.15,fireCd:-1,range:275}];const e={x:m.x+220,y:m.y+170,hp:1000,maxHp:1000,r:12,speed:0,damage:0,attackCd:5,hit:0,type:'wraith'},other={...e,x:e.x+30};t.game.enemies=[e,other];for(let i=0;i<12;i++)t.update(.02);assert.ok(e.hp<1000);assert.ok(other.hp<1000);assert.ok(e.hp<other.hp);sandbox.Math.random=oldRandom;});
check('Roads and monument remain clear while Level 1 pads stay legal',()=>{const m=t.game.monument,slot=sandbox.DenkmalLevels.levels[1].slots[0];assert.notEqual(t.placementError({x:m.x+200,y:m.y}),'');assert.equal(t.placementError(slot),'');for(const p of sandbox.DenkmalLevels.levels[1].slots)for(const path of sandbox.DenkmalLevels.levels[1].paths)assert.ok(sandbox.DenkmalLevels.pathDistance(p,path)>=64);});
check('Rolled bonuses change derived stats without modifying base values',()=>{const h=t.game.hero;h.gear={damage:10,health:0,haste:.2,speed:.1,defense:.2,crit:.2,leech:.1,tower:.3,powers:{}};const before=h.damage;assert.equal(saga.stats(h).damage,35);assert.ok(Math.abs(saga.stats(h).rate-.47/1.2)<1e-9);assert.ok(Math.abs(saga.stats(h).armor-.6)<1e-9);assert.equal(h.damage,before);});
check('Legendary chain and tower support apply to their intended projectiles',()=>{const h=t.game.hero,e={x:h.x+20,y:h.y};h.gear={powers:{chain:true},tower:.5};t.shoot(h,e,20);assert.equal(t.game.bullets.at(-1).chain,1);assert.equal(t.game.bullets.at(-1).damage,20);t.shoot({x:h.x,y:h.y,kind:'bow'},e,20);assert.equal(t.game.bullets.at(-1).damage,30);assert.equal(t.game.bullets.at(-1).heroShot,false);});
check('Lifesteal heals only on hero projectile hits, bounded by actual damage',()=>{const h=t.game.hero;h.hp=50;h.fireCd=100;h.gear={powers:{},leech:.1,crit:0};const e={type:'wraith',x:h.x+10,y:h.y,hp:10,maxHp:10,r:12,speed:0,damage:0,attackCd:99,hit:0};t.game.enemies=[e];t.shoot(h,e,100);t.update(.02);assert.equal(h.hp,51);});
check('Repeated endWave grants no equipment',()=>{const count=()=>t.lootModel.profile.owned.length;const n=count();t.endWave();t.endWave();assert.equal(count(),n);});
check('Menu keyboard navigation reaches channel links and expandable help',()=>{
  t.mainMenu();
  const start=element('startBtn'),link=element('channelLink'),help=element('menuHelpToggle');
  const oldQuery=document.querySelector;
  for(const e of [start,link,help]) e.getClientRects=()=>[{}];
  document.querySelector=()=>({querySelectorAll(selector){return [start,...(selector.includes('a[href]')?[link]:[]),...(selector.includes('summary')?[help]:[])];}});
  try {
    start.focus();listeners.keydown({code:'Tab',preventDefault(){}});assert.equal(document.activeElement,link);
    listeners.keydown({code:'Tab',preventDefault(){}});assert.equal(document.activeElement,help);
    listeners.keydown({code:'Tab',preventDefault(){}});assert.equal(document.activeElement,start);
    listeners.keydown({code:'Tab',shiftKey:true,preventDefault(){}});assert.equal(document.activeElement,help);
  } finally {document.querySelector=oldQuery;}
});
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const polish=fs.readFileSync(path.join(root,'polish.css'),'utf8');
assert.ok(html.includes('viewport-fit=cover'));
assert.ok(polish.includes('@media (orientation:portrait)'));
assert.ok(polish.includes('v3.0.0-alpha.6 — portrait-first mobile combat layout'));assert.ok(polish.includes('v3.1.0-alpha.2 — mobile combat polish'));assert.ok(polish.includes('v3.1.0-alpha.3 — combat variety + boss escalation'));
for(const m of html.matchAll(/(?:src|srcset|href)="([^"?#]+)(?:\?[^\"]*)?"/g))if(!/^https?:/.test(m[1]))assert.ok(fs.existsSync(path.join(root,m[1])),m[1]);
assert.equal(html.includes('KAEL'),false);
assert.ok(html.includes('marcel-guardian-v7-edge-clean.webp'));
assert.equal(html.includes('marcel-portrait-v27.png'),false);
assert.ok(fs.existsSync(path.join(root,'assets/hero/marcel-lantern-sprite-v1.webp')));
for(const id of ['graphicsBtn','zoomBtn','telemetryBtn','fpsOverlay','wavePreview','targetBtn','waveBanner'])assert.ok(html.includes(`id="${id}"`));
for(const tower of ['bow','cannon','mage','rift'])assert.ok(html.includes(`data-tower="${tower}"`));
check('Flying enemies bypass ground lanes and reject cannon targeting and collisions',()=>{
  t.game.enemies=[];t.game.towers=[];t.game.bullets=[];
  sandbox.DenkmalTestHooks.spawnEnemy('shadowwing');
  const e=t.game.enemies[0],hp=e.hp,m=t.game.monument;
  assert.equal(e.flying,true);
  const tower={x:e.x,y:e.y,range:1000,kind:'cannon'};
  assert.equal(t.towerTarget(tower),null);
  assert.equal(t.towerTarget({...tower,kind:'bow'}),e);
  t.game.bullets.push({kind:'cannon',x:e.x,y:e.y,vx:0,vy:0,r:60,damage:999,splash:150,life:1});
  const before=Math.hypot(e.x-m.x,e.y-m.y);t.update(.01);
  assert.equal(e.hp,hp,'cannon cannot collide with airborne targets');
  assert.ok(Math.hypot(e.x-m.x,e.y-m.y)<before,'flight approaches monument directly');
});
check('Hohensyburg has gated campaign, ground/air waves and persistent unlock',()=>{
  t.mainMenu();t.startGame(5);assert.equal(t.state,'start','level 5 requires cleared churchyard');
  sandbox.DenkmalLevels.completeLevel4();t.startGame(5);
  assert.equal(t.game.level,5);assert.equal(t.game.wave,17);assert.equal(t.game.maxTowers,11);
  assert.doesNotMatch(t.wavePreview(17),/SCHATTENFLÜGLER/);
  t.game.wave=18;assert.match(t.wavePreview(18),/SCHATTENFLÜGLER/);
  t.game.waveSpawned=0;for(let i=0;i<18;i++)t.spawnEnemy();
  const layout=sandbox.DenkmalLevels.levels[5];
  assert.ok(t.game.enemies.some(e=>e.flying));
  assert.ok(t.game.enemies.some(e=>!e.flying));
  for(const e of t.game.enemies)if(e.flying)assert.equal(e.y,layout.airGate.y);
  t.mainMenu();t.startGame(5,'endless');assert.equal(t.state,'start');
  t.startGame(6);assert.equal(t.state,'start','chapter VI remains locked before Hohensyburg completion');
  t.startGame(5);t.game.wave=20;t.endWave();
  assert.equal(t.state,'levelcomplete');assert.equal(sandbox.DenkmalLevels.level5Completed,true);
  element('nextLevelBtn').onclick();assert.equal(t.game.level,6,'regular story continues with Level 6');
});
check('Goethestraße gates, mixed waves, air origin, completion and endless unlock',()=>{
  t.mainMenu();t.startGame(6);assert.equal(t.game.level,6,'chapter VI unlock survives the preceding Level 5 test');assert.equal(t.game.wave,21);assert.equal(t.game.maxTowers,12);
  assert.match(t.wavePreview(21),/SCHATTENFLÜGLER/);assert.match(element('wavePreview').textContent,/LUFTANGRIFF/);
  t.launchWave();const heroY=t.game.hero.y;t.game.hero.y=200;t.resize(false);t.game.waveSpawned=2;assert.ok(t.threatIndicators().some(p=>p.label==='LUFTZULAUF'),'next offscreen airborne spawn points to the air corridor');t.game.hero.y=heroY;t.resize(false);t.game.waveSpawned=0;for(let i=0;i<16;i++)t.spawnEnemy();
  const definition=sandbox.DenkmalLevels.levels[6];
  for(const e of t.game.enemies){const p=e.flying?definition.airGate:definition.gates[e.gateIndex];assert.equal(e.x,p.x);assert.equal(e.y,p.y);}
  assert.equal(t.game.enemies.filter(e=>e.flying).length,4);
  assert.equal(new Set(t.game.enemies.filter(e=>!e.flying).map(e=>e.gateIndex)).size,3);
  t.mainMenu();t.startGame(6,'endless');assert.equal(t.state,'start','endless locked until completion');
  t.startGame(8);assert.equal(t.state,'start','Heven locked before Goethestraße completion');
  t.startGame(6);t.game.wave=24;t.endWave();assert.equal(t.state,'levelcomplete');assert.equal(sandbox.DenkmalLevels.level6Completed,true);
  assert.match(element('levelCompleteTitle').textContent,/GOETHESTRASSE/);
  element('nextLevelBtn').onclick();assert.equal(t.game.level,8,'Goethestraße leads to Heven');
  t.mainMenu();t.startGame(6,'endless');assert.equal(t.game.level,6);assert.equal(t.game.mode,'endless');
});
check('Westhofen gates progress, chapter opening, air pressure, completion and endless unlock',()=>{
  t.mainMenu();t.startGame(7);assert.equal(t.game.level,7,'Westhofen remains replayable');assert.ok(t.wavePreview(25).includes('GEIST'));assert.ok(!t.wavePreview(25).includes('STURMGEIST'));assert.equal(t.game.wave,25);assert.equal(t.game.essence,180);assert.equal(t.game.maxTowers,12);
  assert.equal(sandbox.DenkmalLevels.getWaveGates(7,25).join(','),'0,1');
  t.launchWave();t.game.waveSpawned=0;for(let i=0;i<16;i++)t.spawnEnemy();
  const definition=sandbox.DenkmalLevels.levels[7];
  assert.equal(t.game.enemies.filter(e=>e.flying).length,0,'wave 25 chapter opening is a pure ground attack');
  for(const e of t.game.enemies){const p=definition.gates[e.gateIndex];assert.ok(p,'enemy spawns on a defined gate');assert.equal(e.x,p.x);assert.equal(e.y,p.y);}
  assert.ok(new Set(t.game.enemies.map(e=>e.gateIndex)).size>=2,'both street corridors see pressure');
  t.mainMenu();t.startGame(7,'endless');assert.equal(t.state,'start','endless locked until Level 7 completion');
  t.startGame(7);t.game.wave=28;t.endWave();
  assert.equal(t.state,'levelcomplete');assert.equal(sandbox.DenkmalLevels.level7Completed,true);
  assert.match(element('levelCompleteTitle').textContent,/WESTHOFEN/);
  element('nextLevelBtn').onclick();assert.equal(t.game.level,3);assert.equal(t.game.mode,'campaign');
  t.startGame(7);t.game.wave=28;t.endWave();
  element('continueEndlessBtn').onclick();assert.equal(t.game.mode,'endless');assert.equal(t.state,'playing');
  assert.equal(t.game.wave,29);
  const composition=t.waveComposition(29);
  assert.ok(composition.shadowwing>0||composition.gargoyle>0||composition.stormwing>0,'endless waves keep aerial pressure');
});
check('Painted animation renderer handles ground, flying and boss enemies without changing combat state',()=>{
  for(const type of Object.keys(t.enemySpecs)){
    t.game.enemies=[];t.spawnEnemy(type);const e=t.game.enemies[0];
    assert.ok(Number.isInteger(e.visualVariant));e.x=t.game.hero.x+45;e.y=t.game.hero.y+20;e.velX=10;
    const before=JSON.stringify(e);draws.length=0;t.draw();
    assert.ok(draws.some(d=>d[0].src?.includes('assets/enemies/walk-style2.webp')),type+' uses the integrated atlas');
    assert.equal(JSON.stringify(e),before,'drawing preserves enemy hp, position and abilities');
  }
});
check('hit-stop slows the simulation instead of freezing hero input',()=>{
  const m=t.game.monument,h=t.game.hero;h.x=m.x+500;h.y=m.y+500;h.fireCd=100;
  const boss={x:m.x+50,y:m.y,type:'boss',hp:990,maxHp:1000,r:34,armor:0,phase:1,dead:false,hitKick:0,slow:0,slowFactor:1,speed:0,damage:0,attackCd:99,attackCooldown:.85,gateIndex:0,waypoint:1};
  t.game.enemies=[boss];
  const oldRandom=sandbox.Math.random;sandbox.Math.random=()=>.5;
  t.hurtEnemy(boss,10);sandbox.Math.random=oldRandom;
  const charged=t.hitStop;assert.ok(charged>0,'boss impact charges hit-stop');
  const x=h.x;listeners.keydown({code:'ArrowRight',preventDefault(){}});
  try{t.update(.016);}finally{listeners.keyup({code:'ArrowRight'});}
  assert.ok(h.x>x,'hero input keeps moving during the hit-stop beat');
  assert.ok(t.hitStop<charged,'hit-stop decays on the running clock');
});
console.log(`${tests.length} gameplay checks passed; local assets verified.\n`+tests.join('\n'));

check('Barracks keyboard, recruitment, upgrade health and sell integration',()=>{
 const slot=sandbox.DenkmalLevels.levels[1].slots[0];t.game.hero.x=slot.x-58;t.game.hero.y=slot.y;t.facing={x:1,y:0};t.game.essence=500;
 listeners.keydown({code:'Digit5'});assert.equal(t.game.selectedTower,'barracks');t.buildTower();
 t.update(.05);assert.equal(t.game.militia.length,1);const u=t.game.militia[0];u.hp=32.5;
 t.upgradeTower();t.update(.05);assert.equal(u.level,2);assert.equal(u.hp,52.5);
 t.sellTower();t.update(.05);assert.equal(t.game.militia.length,0);
});

check('Tower specializations: tier profiles, migration and distinct combat roles',()=>{
 const expected={bow:[1,2,3],cannon:[64,78,92],mage:[.58,.50,.44],rift:[2,3,4]};
 for(const kind of Object.keys(expected))for(let level=1;level<=3;level++){
  const tower={kind,level};assert.equal(t.applyTowerTier(tower),true,kind+' tier '+level+' applies');
  const value=kind==='bow'?tower.pierce:kind==='cannon'?tower.splash:kind==='mage'?tower.slow:tower.chain;
  assert.equal(value,expected[kind][level-1],kind+' tier '+level+' has its authored specialization');
  assert.equal(tower.tierProfile,level);
 }
 const old={kind:'rift',level:3};assert.equal(t.applyTowerTier(old),true,'restored legacy tower can receive tier profile');assert.equal(old.chainRange,132);
 const barracks={kind:'barracks',level:3};assert.equal(t.applyTowerTier(barracks),true,'barracks now participates in five-stage progression');
 const retired={kind:'boomerang',level:2};assert.equal(t.applyTowerTier(retired),true,'legacy boomerang saves receive the five-stage profile');
 const mage={kind:'mage',level:3};t.applyTowerTier(mage);assert.equal(mage.slowSplash,46);assert.equal(mage.slowDuration,2.2);
 for(const level of [1,2,3]){
  const cannon={kind:'cannon',level};t.applyTowerTier(cannon);
  assert.equal(t.projectileSynergy(cannon,{slow:0}).splashFactor,cannon.splashFactor);
  assert.equal(t.projectileSynergy(cannon,{slow:1}).splashFactor,cannon.splashFactor*1.25,'tier splash retains frost synergy');
  const rift={kind:'rift',level};t.applyTowerTier(rift);
  assert.equal(t.projectileSynergy(rift,{slow:1}).chain,rift.chain+1);
  assert.equal(t.projectileSynergy(rift,{slow:0}).chainRange,rift.chainRange);
 }
});
check('Tier and stat purchases commute and all five tower families reach V',()=>{
  const keys=['damage','range','fireRate','spent'];
  for(const kind of ['bow','cannon','mage','rift','barracks']){
    function build(reverse){
      const slot=sandbox.DenkmalLevels.levels[1].slots[0];
      t.game.hero.x=slot.x-58;t.game.hero.y=slot.y;t.facing={x:1,y:0};
      t.game.essence=800;t.selectTower(kind);t.buildTower();
      const tower=t.game.towers[0];
      assert.equal(tower.level,1);
      const specialize=()=>{ for(const stat of ['damage','range','speed']) assert.equal(t.upgradeTowerStat(tower,stat),true); };
      if(reverse) specialize();
      for(let level=2;level<=5;level++){
        t.upgradeTower(tower);
        assert.equal(tower.level,level);
      }
      if(!reverse) specialize();
      const values=keys.map(key=>tower[key]);
      t.sellTower(tower);
      return values;
    }
    assert.deepEqual(build(true),build(false),kind+' stats follow the purchased ranks independent of order');
  }
});
console.log('Tower specializations passed');

require('./audio-catalog.test.cjs');

require('./rift-art.test.cjs');
require('./tower-effects.test.cjs');
require('./element-towers.test.cjs');

require('./visual-polish.test.cjs');
