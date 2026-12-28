const fs=require('fs'),vm=require('vm'),assert=require('assert/strict'),path=require('path');
/* Level 8 production boot and full campaign progression with the planner loaded.
   Run: node tests/level8-boot.test.cjs */
const root=path.join(__dirname,'../dist'),elements=new Map(),listeners={},draws=[];
const context=new Proxy({drawImage(...args){draws.push(args);},createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}})}, {get:(obj,key)=>obj[key]||(()=>{})});
function element(id){
  if(elements.has(id))return elements.get(id);
  const classes=new Set();
  const e={id,style:{},dataset:{},children:[],inert:false,disabled:false,textContent:'',firstElementChild:{style:{}},classList:{add(...cs){cs.forEach(c=>classes.add(c));},remove(...cs){cs.forEach(c=>classes.delete(c));},toggle(c,b){if(b===undefined)b=!classes.has(c);b?classes.add(c):classes.delete(c);},contains:c=>classes.has(c)},focus(){document.activeElement=this;},setAttribute(k,v){this[k]=v;},getAttribute(k){return this[k]??null;},hasAttribute(k){return k==='inert'?this.inert!==false&&this.inert!==undefined:Object.hasOwn(this,k);},removeAttribute(k){if(k==='inert')this.inert=false;else delete this[k];},remove(){},querySelector(){return element(id+'Button');},addEventListener(name,fn){this[name]=fn;},appendChild(b){this.children.push(b);},getBoundingClientRect:()=>({left:0,top:0,width:sandbox.innerWidth,height:sandbox.innerHeight}),getContext:()=>context};
  e.append=(...children)=>e.children.push(...children);
  e.style.setProperty=(name,value)=>{e.style[name]=value;};
  Object.defineProperty(e,'innerHTML',{set(v){this._html=v;this.children=[];},get(){return this._html||'';}});
  elements.set(id,e);return e;
}
element('heroVoice').play=function(){this.paused=false;return Promise.resolve();};
element('heroVoice').pause=function(){this.paused=true;};
let serial=0;
const document={readyState:'complete',getElementById:element,querySelectorAll:()=>[],querySelector:()=>null,createElement:()=>element('new'+serial++),addEventListener(name,fn){listeners[name]=fn;}};
// Use the real first-visit language controller before exercising German UI text.
document.documentElement={};
const choice=element('languageChoice'),languages=['en','de'].map(lang=>Object.assign(element('choice-'+lang),{lang}));
choice.querySelectorAll=selector=>selector==='button'?languages:[];
choice.showModal=()=>{choice.open=true;};
choice.close=()=>{choice.open=false;};
const requests=[];
const sandbox={document,URLSearchParams,Image:class{complete=true;naturalWidth=1280;naturalHeight=1280;set src(v){if(v)requests.push(v);this._src=v;if((v?.includes('/kirchende/')||v?.includes('/reference-ground-v3/'))&&this.onload)queueMicrotask(()=>this.onload?.());}get src(){return this._src;}decode(){return Promise.resolve();}},Audio:class{play(){return Promise.resolve();};pause(){}},innerWidth:1280,innerHeight:800,devicePixelRatio:1,performance:{now:()=>0},requestAnimationFrame(){},matchMedia:q=>({matches:false,addEventListener(){},removeEventListener(){}}),setTimeout:()=>1,clearTimeout(){},addEventListener(name,fn){listeners[name]=fn;},localStorage:{data:new Map(),getItem(k){return this.data.get(k)||null},setItem(k,v){this.data.set(k,v)}},Math,console,navigator:{userAgent:'node',maxTouchPoints:0},history:{pushState(){},back(){},state:null},crypto:{randomUUID:()=>'test-uuid'}};
sandbox.removeEventListener=(name,fn)=>{if(listeners[name]===fn)delete listeners[name];};
sandbox.window=sandbox;sandbox.location={pathname:process.env.TEST_PREVIEW?'/v4-style2/':'/a/',search:'',href:'http://localhost/v4-style2/'};
sandbox.localStorage.setItem('td2-developer-mode-v2','disabled');
vm.createContext(sandbox);
// Boot exactly the scripts the page loads, in page order.
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const scripts=[...html.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1].split('?')[0]);
for(const s of scripts)vm.runInContext(fs.readFileSync(path.join(root,s),'utf8'),sandbox,{filename:s});
assert.equal(choice.open,true);
assert.equal(languages[0].autofocus,true);
languages[1].click();
assert.equal(choice.open,false);
assert.equal(sandbox.TD2_LANGUAGE,'de');
assert.equal(sandbox.localStorage.getItem('td2-language'),'de');
assert.ok(sandbox.DenkmalCampaign20,'20-wave planner is loaded on the live page');
const chapter=sandbox.DenkmalCampaign20.chapter(8);assert.equal(chapter.firstWave,141);assert.equal(chapter.lastWave,160);
assert.ok(sandbox.DenkmalWittenHeven&&sandbox.DenkmalWittenHevenArt,'level 8 modules loaded');
let source=fs.readFileSync(path.join(root,'game.js'),'utf8');source=source.replace(/\}\)\(\);\s*$/,`globalThis.test={startGame,mainMenu,update,draw,endWave,selectPerk,getPerks,spawnEnemy,launchWave,get game(){return game},get state(){return state}};})();`);
vm.runInContext(source,sandbox);const t=sandbox.test;
(async()=>{
const assets=sandbox.DenkmalAssets;
await assets.retain('boot-test',[7,8].map(n=>assets.levelAssets[n][0]));
if(!process.env.TEST_PREVIEW)sandbox.DenkmalLevels.completeLevel6();
t.startGame(8,'campaign');
assert.equal(t.game.level,8,'level 8 starts instead of throwing');
assert.equal(t.state,'playing');
assert.equal(t.game.wave,141,'chapter 8 uses the global 20-wave planner');
assert.equal(t.game.waveTotal,sandbox.DenkmalCampaign20.describe(8,141).count);
assert.equal(t.game.essence,360);
assert.equal(sandbox.DenkmalLevels.levels[8].slots.length,17,'campaign loads the courtyard pads');
for(let i=0;i<120;i++){t.update(1/60);if(i%4===0)t.draw();}
assert.equal(t.state,'playing','update/draw pump survives level 8');
// Drive all twenty campaign waves to completion (deterministic: spawn directly,
// clear the field, then end the wave instead of waiting for combat resolution).
for(let w=141;w<=160;w++){
  let guard=0;
  while(t.state==='playing'&&t.game.wave===w&&guard++<200){
    t.game.hero.hp=t.game.hero.maxHp=1e9;t.game.monument.hp=t.game.monument.maxHp=1e9;
    t.game.enemies.forEach(e=>{e.dead=true;});
    if(t.game.waveSpawned<t.game.waveTotal){
      t.spawnEnemy();
      if(w===141&&t.game.waveSpawned===1){
        const enemy=t.game.enemies[t.game.enemies.length-1];
        assert.equal(sandbox.DenkmalLevels.route.indexOf(8),5);
        assert.equal(enemy.type,'wraith');
        const pressure=1+5*.12;
        assert.ok(Math.abs(enemy.maxHp-54*pressure)<1e-6,'first Heven spawn receives journey HP pressure only once');
        assert.ok(Math.abs(enemy.damage-13*pressure)<1e-6,'first Heven spawn receives journey damage pressure only once');
      }
      if(guard%10===0)t.update(1/60),t.draw();
    }
    else{t.game.waveKilled=t.game.waveTotal;t.endWave();}
  }
  assert.ok(guard<200,'wave '+w+' spawn drive terminates');
  if(t.state==='perk')t.selectPerk(t.getPerks()[0]);
  if(t.state==='levelcomplete')break;
}
assert.equal(t.state,'levelcomplete','wave 160 completes level 8');
assert.equal(t.game.wave,160);
assert.match(element('levelCompleteInfo').textContent,/Harkortturm/i);
assert.equal(element('nextLevelBtn').textContent,'HARKORTTURM STARTEN');
element('continueEndlessBtn').onclick();assert.equal(t.game.mode,'endless');assert.equal(t.state,'playing');assert.equal(t.game.wave,33,'continued Heven endless retains legacy numbering');
assert.equal(sandbox.DenkmalLevels.levels[8].slots.length,17,'continuing retains the built map');
t.startGame(8,'endless');assert.equal(sandbox.DenkmalLevels.levels[8].slots.length,13,'fresh endless restores legacy pads');
// Boss wave renders without throwing.
t.startGame(8,'campaign');t.game.wave=160;t.game.waveTotal=sandbox.DenkmalCampaign20.describe(8,160).count;t.spawnEnemy('boss');
for(let i=0;i<120;i++){t.game.hero.hp=1e9;t.game.monument.hp=1e9;t.update(1/60);t.draw();}
const boss=t.game.enemies.find(e=>e.type==='boss');
assert.ok(boss,'boss spawns on wave 160');
assert.ok(boss.maxHp>0);
console.log('Level 8 boot: startGame(8) works with the 20-wave planner loaded, waves 141-160 complete, boss renders');

// The primary completion action must lead from Westhofen into Kirchende.
if(!process.env.TEST_PREVIEW){
 t.startGame(7,'campaign');
 t.game.wave=sandbox.DenkmalCampaign20.chapter(7).lastWave;
 t.endWave();
 assert.equal(t.state,'levelcomplete');
 assert.equal(element('nextLevelBtn').textContent,'KIRCHENDE STARTEN');
 element('nextLevelBtn').onclick();
 await new Promise(resolve=>setImmediate(resolve));
 assert.equal(t.game.level,3);
 assert.equal(t.game.mode,'campaign');
 assert.equal(t.game.wave,41);
}else{
 t.startGame(7,'campaign');
 t.game.wave=sandbox.DenkmalCampaign20.chapter(7).lastWave;
 t.endWave();
 assert.equal(element('nextLevelBtn').textContent,'WESTHOFEN ENDLOS');
 element('nextLevelBtn').onclick();
 assert.equal(t.game.level,7);
 assert.equal(t.game.mode,'endless');
}
console.log('Westhofen completion routes to Kirchende; locked preview keeps its endless fallback');
t.startGame(8,'campaign');t.game.wave=160;t.endWave();
element('nextLevelBtn').onclick();
assert.equal(t.game.level,8,'hold the previous scene until all chapter IX art has decoded');
await new Promise(resolve=>setImmediate(resolve));
assert.equal(t.game.level,9);assert.equal(t.game.wave,33);t.draw();t.draw();
assert.equal(sandbox.DenkmalHarkortbergArt.allocations,1);
for(const url of assets.levelAssets[9]){
 assert.equal(requests.filter(v=>v===url).length,1,url);
 assert.equal(assets.status(url),'ready');
}
assert.ok(!requests.includes(assets.levelAssets[1][0]),'no loading of the first monument');
assert.equal(sandbox.DenkmalLevels.levels[9].slots.length,15);
for(const slot of sandbox.DenkmalLevels.levels[9].slots){
 assert.equal(sandbox.DenkmalTestHooks.placementError(slot),'');
 for(const path of sandbox.DenkmalLevels.levels[9].paths)assert.ok(sandbox.DenkmalLevels.pathDistance(slot,path)>=90);
}
// Harkort is seventh in the journey; chapter pressure follows travel order.
assert.equal(sandbox.DenkmalLevels.route.indexOf(9),6);
const chapterPressure=1+6*.12;
// Exercise chapter IX through the live spawn dispatch without exceeding
// the simultaneous enemy cap or changing combat progression in the fixture.
for(const [wave,total] of [[33,44],[34,52],[35,58],[36,64]]){
 assert.equal(t.game.wave,wave);
 assert.equal(t.game.waveTotal,total);
 assert.equal(element('compactWave').textContent,(wave-32)+'/4');
 assert.equal(element('compactObjective').textContent,({33:'3 Bodenwege',34:'3 Bodenwege · Luft aus Norden',35:'2 Bodenwege · Luft aus Norden',36:'Boss über WALDWEG WEST · Luft aus Norden'})[wave]);
 assert.equal(element('mobileNextWaveBtn').textContent,wave===36?'BOSSWELLE STARTEN':`WELLE ${wave-32} STARTEN`);
 t.launchWave();
 for(let i=0;i<total;i++){
  if(i===0){
   t.game.spawnTimer=0;
   t.update(1/60);
   assert.equal(t.game.spawnTimer,[.56,.46,.40,.36][wave-33]);
   assert.equal(element('wave').textContent,String(wave-32));
   assert.equal(element('compactWave').textContent,(wave-32)+'/4');
   assert.equal(element('compactObjective').classList.contains('hidden'),true);
   const prefix=(wave===36?'BOSSWELLE ':'WELLE ')+(wave-32)+'/4 · ';
   assert.ok(element('waveBanner').textContent.startsWith(prefix),element('waveBanner').textContent);
  }else t.spawnEnemy();
  const enemy=t.game.enemies.pop();
  if(i===0){
   const hp={wraith:54,runner:38,guardian:165,archer:64,brute:125,boss:1040}[enemy.type];
   assert.ok(Math.abs(enemy.maxHp-hp*chapterPressure*(1+.17*(wave-33)))<1e-6,'local HP and chapter IX pressure');
   if(wave===36)assert.ok(Math.abs(enemy.damage-52*chapterPressure*1.21*1.08)<1e-6,'boss damage modifier applies once');
  }
  assert.ok(enemy&&Number.isFinite(enemy.x)&&Number.isFinite(enemy.y)&&enemy.hp>0);
  assert.equal(enemy.type,sandbox.DenkmalHarkortberg.enemyType(wave,i));
  assert.equal(enemy.type==='boss',wave===36&&i===0);
  assert.equal(!!enemy.flying,wave>=34&&i%8===7);
  if(wave===35&&!enemy.flying)assert.notEqual(enemy.gateIndex,2,'south gate rests');
 }
 assert.equal(t.game.waveSpawned,total);
 t.game.waveKilled=total;
 t.endWave();
 if(t.state==='perk')t.selectPerk(t.getPerks()[0]);
}
assert.equal(t.state,'levelcomplete');
assert.equal(sandbox.DenkmalLevels.level9Completed,true);
assert.match(element('nextLevelBtn').textContent,/BURG BLANKENSTEIN/);
assert.equal(element('levelComplete').classList.contains('harkort-finale'),true);
assert.equal(element('levelCompleteKicker').textContent,'KAPITEL ABGESCHLOSSEN');
assert.equal(element('harkortFinaleWaves').textContent,'4 / 4');
assert.equal(element('continueEndlessBtn').classList.contains('hidden'),false);
assert.equal(element('completeMenuBtn').textContent,'ZUR REISE');
element('continueEndlessBtn').onclick();assert.equal(t.game.mode,'endless');assert.equal(t.game.wave,37);
assert.equal(element('wave').textContent,'37','endless retains global IDs');
assert.equal(element('compactWave').textContent,'37');
element('pauseMenuBtn').onclick();
for(const url of assets.levelAssets[9])assert.equal(assets.status(url),'unrequested');
assets.release('boot-test');
})().catch(err=>{console.error(err);process.exitCode=1;});
