/* Style 2 bow/mage/rift renderer contract and FX integration. */
'use strict';
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'../dist');
let canvases=0,draws=0;
const records=[];
function context(){
  return new Proxy({
    globalAlpha:1,
    createRadialGradient(){return {addColorStop(){}};},
    createLinearGradient(){return {addColorStop(){}};},
    drawImage(img,...args){records.push({img,args});draws++;}
  },{get:(obj,key)=>key in obj?obj[key]:()=>{},set:(obj,key,v)=>(obj[key]=v,true)});
}
const main=context(),offscreen=context();
const sandbox={Math,console,document:{createElement(tag){assert.equal(tag,'canvas');canvases++;return {width:0,height:0,getContext:()=>offscreen};}}};
vm.createContext(sandbox);
vm.runInContext(fs.readFileSync(path.join(root,'style2-towers.js'),'utf8'),sandbox,{filename:'style2-towers.js'});
const art=sandbox.Style2Towers;
assert.ok(art,'style2 bow/mage/rift module registers');
assert.equal(canvases,0,'no eager canvas allocations');
const kinds=['bow','mage','rift'],towers=new Set(),projectiles=new Set();
for(const kind of kinds){
  for(let level=1;level<=3;level++){
    assert.equal(art.drawTower(main,kind,120,140,level,false),true);
    towers.add(records.at(-1).img);
    assert.equal(art.drawProjectile(main,{kind,level,x:120,y:140,vx:300,vy:25},true),true);
    projectiles.add(records.at(-1).img);
  }
}
assert.equal(towers.size,9,'nine unique tier silhouettes');
assert.equal(projectiles.size,9,'nine unique projectile textures');
assert.equal(canvases,18,'tower and projectile sprites cached only once');
assert.equal(art.drawTower(main,'cannon',100,100,1),false,'cannon renderer remains separate');
assert.equal(art.drawProjectile(main,{kind:'boomerang',x:20,y:30}),false,'boomerang renderer remains separate');
const frames=new Set();
for(const kind of kinds)for(let level=1;level<=3;level++)for(let frame=0;frame<5;frame++){
  const p={style2Impact:true,kind,level,x:40,y:60,max:1,life:1-(frame+.1)/5};
  assert.equal(art.drawImpact(main,p),true);frames.add(records.at(-1).img);
}
assert.equal(frames.size,45,'five cached impact frames for each of nine tower tiers');
assert.equal(canvases,63,'expected upper bound for a fully warmed visual atlas');
const warm=canvases;
for(let i=0;i<70;i++){
  const kind=kinds[i%3],level=i%3+1;
  art.drawTower(main,kind,120,130,level,true);
  art.drawProjectile(main,{kind,level,x:1,y:1,vx:1,vy:0},false);
  art.drawImpact(main,{style2Impact:true,kind,level,x:1,y:1,life:.1,max:1});
}
assert.equal(canvases,warm,'no canvas allocations on warmed repeated renders');
vm.runInContext(fs.readFileSync(path.join(root,'combat-fx.js'),'utf8'),sandbox,{filename:'combat-fx.js'});
const fx=sandbox.DenkmalCombatFX,game={particles:[]};
for(const kind of kinds)for(let level=1;level<=3;level++){
  const before=game.particles.length;
  fx.burst(game,{kind,level,x:20,y:30,vx:400,vy:5,color:'#cba9e9'},true,false,false);
  const particles=game.particles.slice(before);
  assert.equal(particles.filter(p=>p.style2Impact).length,0,kind+level+' must not request old specialty atlas');
  const p=particles.find(p=>p.ring);
  assert.ok(p,'neutral impact ring remains present');
  assert.equal(p.life,p.max,'particle lifetime initialized');
  assert.equal(fx.drawParticle(main,p),true);
  assert.equal(fx.draw(main,{kind,level,x:20,y:30,vx:400,vy:0,color:'#fff',life:.7},false),undefined);
}
for(let i=0;i<500;i++)fx.burst(game,{kind:'rift',level:3,x:20,y:30,vx:10,vy:10,color:'#f0f'},true,false,true);
assert.ok(game.particles.length<=fx.MAX_PARTICLES,'existing particle budget applies to new FX');
assert.ok(game.particles.every(p=>p.max===p.life),'all burst particles begin with valid lifetimes');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const scripts=[...html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/g)].map(match=>match[1].split('?')[0]);
const towerRuntimeScripts=scripts.filter(file=>/^(?:tower-art-v5|style2-(?:v6-towers|towers|cannon|user-towers(?:-v\d+)?))\.js$/.test(file));
assert.deepEqual(towerRuntimeScripts,['style2-user-towers-v4.js','tower-art-v5.js'],'one body renderer and one independent combat FX renderer');
const runtime={URLSearchParams,location:{search:''},Date};
vm.createContext(runtime);
for(const file of towerRuntimeScripts)vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),runtime,{filename:file});
assert.equal(typeof runtime.TD2TowerArt.drawTower,'function');
assert.equal(runtime.UserStyle2Towers.drawTower,undefined,'the FX adapter must not supply a competing body renderer');
assert.equal(typeof runtime.UserStyle2Towers.drawProjectile,'function','the projectile renderer remains registered');
assert.ok(scripts.indexOf('tower-art-v5.js')<scripts.indexOf('game.js'),'canonical body renderer loads before the game');
for(const kind of kinds)for(let tier=1;tier<=5;tier++){
  assert.equal(runtime.TD2TowerArt.urlFor(kind,tier).split('?')[0],`assets/towers-v5/${kind}-${tier}.webp`);
}
assert.match(html,/combat-fx\.js\?v=particle-priority-20261122/);
const gameCode=fs.readFileSync(path.join(root,'game.js'),'utf8');
assert.match(gameCode,/TD2TowerArt\?\.drawTower\(ctx,t\.kind,t\.x,t\.y,t\.level\)/,'canonical tower renderer integrated with the actual tier');
assert.match(gameCode,/location\?\.pathname\?\.includes\('\/v4-style2-towers\/'\)/,'test-only campaign preview path');
for(const kind of kinds)assert.match(gameCode,new RegExp(kind+":\\{name:"),'existing tower balance still defined');
console.log('Style 2 towers: 9 silhouettes, 9 projectiles, 45 impacts, hot-cache rendering, capped FX passed.');
