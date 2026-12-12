'use strict';
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const assert=require('node:assert/strict');
const {t,box,saga}=require('./helpers/game.cjs')();
for(const name of ['tower-art-v5','rift-shot-art']){
  vm.runInContext(fs.readFileSync(path.join(__dirname,'../dist',name+'.js'),'utf8'),box);
}
const art=box.TD2TowerArt,fx=box.DenkmalCombatFX,depth=box.Style2Phase6.depth;
let stack=0,commands=[];
const ctx=new Proxy({save(){stack++;},restore(){stack--;}},
  {get:(target,key)=>target[key]??((...args)=>{assert.ok(args.every(Number.isFinite));commands.push([key,...args]);})});
const kinds=['bow','cannon','mage','rift','barracks'];
for(const kind of kinds.slice(0,4))for(let level=1;level<=5;level++){
  const b={kind,level,x:60,y:120,vx:0,vy:430,r:4,life:1.1,color:'#ffa'};
  const before={...b},g={particles:[]};
  art.trackShot(b,.25);
  fx.burst(g,b,false,false,false);
  const flash=g.particles.find(p=>p.flash),first=art.projectileView(b);
  assert.ok(flash.anchored&&flash.y<70);
  assert.equal(flash.x,first.x);
  assert.equal(flash.y,first.y);
  assert.ok(Math.abs((flash.y-b.y)*depth-art.shotTip(kind,level)[1])<.001);
  assert.ok(g.particles.every(p=>p.x===flash.x&&p.y===flash.y));
  assert.equal(g.particles.length,kind==='cannon'?6:4);
  assert.deepEqual(b,before,'rendering does not move the simulation');
  assert.ok(fx.drawParticle(ctx,flash));
  assert.equal(stack,0);
  b.life-=.125;b.y+=.125*b.vy;
  const mid=art.projectileView(b);
  assert.ok(Math.abs(mid.y-b.y-(flash.y-before.y)/4)<.001);
  b.life-=.13;
  assert.equal(art.projectileView(b),b);
  const close={...before};
  art.trackShot(close,.009);
  close.life-=1/60;
  assert.equal(art.projectileView(close),close,'first tick hit has no lingering visual offset');
  const pierce={...before};
  art.trackShot(pierce,.3);
  pierce.hitTargets=new Set([1]);
  assert.equal(art.projectileView(pierce),pierce,'early piercing hit rejoins the actual path');
  const reduced={particles:[]};fx.burst(reduced,b,false,false,true);
  assert.equal(reduced.particles.length,3);
  assert.ok(reduced.particles.every(p=>!p.towerFlash));
  const hero={particles:[]};fx.burst(hero,{...b,heroShot:true},false,false,false);
  assert.ok(hero.particles.every(p=>!p.anchored&&p.x===b.x&&p.y===b.y));
  const impact={particles:[]};fx.burst(impact,b,true,false,false);
  assert.ok(impact.particles.every(p=>!p.anchored));
}
const packed={particles:[]};
for(let i=0;i<500;i++)fx.burst(packed,{kind:'mage',level:5,x:0,y:0,vx:0,vy:1},false,false,false);
assert.equal(packed.particles.length,fx.MAX_PARTICLES);

box.DenkmalLevels.unlock();t.startGame(2);if(t.state==='story')saga.continueStory();
const seen=[],shapes=new Set();
box.TD2TowerArt={...art,drawUpgrade(c,tower,progress,low){
  seen.push(progress);
  commands=[];art.drawUpgrade(ctx,tower,progress,low);assert.equal(stack,0);
}};
for(const kind of kinds){
  const tower={kind,x:80,y:50,level:1,spent:80};
  t.game.towers=[tower];t.game.essence=0;seen.length=0;
  t.upgradeTower(tower);t.drawTower(tower);
  assert.equal(seen.length,0,'no animation for failed payment');
  t.game.essence=1e5;
  for(let level=2;level<=5;level++){
    t.upgradeTower(tower);t.drawTower(tower);
    assert.equal(tower.level,level);
    assert.equal(seen.at(-1),0,'fresh effect on every tier');
    t.update(1/60);t.drawTower(tower);
    assert.ok(seen.at(-1)>0);
    if(level===2)shapes.add(JSON.stringify(commands));
    const progress=seen.at(-1);
    t.pauseGame();t.update(1/60);t.drawTower(tower);t.resumeGame();
    assert.equal(seen.at(-1),progress,'paused upgrade');
    const count=seen.length;
    for(let i=0;i<54;i++)t.update(1/60);
    t.drawTower(tower);
    assert.equal(seen.length,count,'expired upgrade');
    assert.ok(!Object.keys(tower).some(k=>/fx|anim/i.test(k)));
  }
  t.toggleSpeed();assert.ok([1,2].includes(t.speedMultiplier));
}
assert.equal(shapes.size,5);
console.log('Tower effects: 20 launch points, 20 upgrades, pause, budgets and unmodified physics passed');
