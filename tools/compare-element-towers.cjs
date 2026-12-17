// Fixed fixtures for comparing attack patterns. No profile or runtime data is written.
'use strict';
const assert=require('node:assert/strict');
const setup=require('../tests/helpers/game.cjs');
const experiment=process.argv.includes('--experiment');
const kinds=experiment?['frost','poison']:['bow','mage','cannon','rift','frost','lightning','poison'];
function fixture(campaign20=false){
  const run=setup({elementTrial:true,campaign20});
  if(experiment){
    run.t.towerSpecs.frost.damage=14;
    run.t.towerSpecs.poison.damage=10;
  }
  return run;
}
const scenarios={
  single:['wraith',[0]],
  cluster:['wraith',[0,-30,30,-60,60]],
  line:['wraith',[0,100,200,300,400]],
  boss:['boss',[0]],
  air:['shadowwing',[0]]
};
function measure(kind,level,[type,offsets]){
  const {t,box,saga}=fixture();
  // Suppress random critical hits in this sandbox only.
  box.Math=Object.create(Math,{random:{value:()=>.5}});
  t.startGame(1);
  if(t.state==='story')saga.continueStory();
  const g=t.game;
  assert.equal(t.state,'playing');
  assert.ok(g.developerRun);
  g.hero.fireCd=100;
  g.intermission=100;
  g.essence=1000;
  t.selectTower(kind);
  t.buildTowerAt(box.DenkmalLevels.levels[1].slots.find(s=>!t.placementError(s)));
  const tower=g.towers[0];
  assert.equal(tower.kind,kind);
  for(let i=1;i<level;i++)t.upgradeTower(tower);
  assert.equal(tower.level,level);
  tower.targetMode='nearest';
  for(const dy of offsets){
    t.spawnEnemy(type);
    const e=g.enemies.at(-1);
    assert.equal(e.type,type);
    Object.assign(e,{x:tower.x+100,y:tower.y+dy,prevX:tower.x+100,prevY:tower.y+dy,
      speed:0,hp:100000,maxHp:100000,attackCd:100});
  }
  let frozen=0;
  const ticks=1200;
  for(let i=0;i<ticks;i++){
    if(g.enemies[0].frozen>0)frozen++;
    t.update(1/60);
  }
  assert.equal(g.enemies.length,offsets.length);
  assert.equal(g.kills,0);
  const damage=g.enemies.reduce((sum,e)=>sum+100000-e.hp,0);
  return {cost:tower.spent,dps:+(damage/20).toFixed(1),freezePct:+(100*frozen/ticks).toFixed(1)};
}
console.log('kind,tier,cost,single,cluster,line,boss,air,freezePct,bossFreezePct');
for(const kind of kinds)for(const level of [1,3,5]){
  const results=Object.values(scenarios).map(s=>measure(kind,level,s));
  assert.ok(results[0].dps>0);
  console.log([kind,level,results[0].cost,...results.map(r=>r.dps),results[0].freezePct,results[3].freezePct].join(','));
}

// Real campaign opener with its default starting budget and a stationary hero.
function opener(kind,slot){
  const {t,box,saga}=fixture(true);
  box.Math=Object.create(Math,{random:{value:()=>.5}});
  t.startGame(1);
  if(t.state==='story')saga.continueStory();
  const g=t.game;
  if(kind!=='none'){
    t.selectTower(kind);
    t.buildTowerAt(box.DenkmalLevels.levels[1].slots[slot]);
    assert.equal(g.towers[0].kind,kind);
  }
  const remaining=g.essence;
  t.launchWave();
  for(let i=0;i<1200&&g.wave===1&&t.state==='playing';i++)t.update(1/60);
  assert.equal(g.spawnSerial,9);
  assert.equal(g.kills,9);
  return {remaining,hp:g.monument.hp};
}
const slots=setup().box.DenkmalLevels.levels[1].slots;
console.log('kind,remainingEssence,minHP,meanHP,maxHP,perfect');
for(const kind of ['none',...kinds]){
  const runs=kind==='none'?[opener(kind)]:slots.map((_,i)=>opener(kind,i));
  const hp=runs.map(r=>r.hp);
  const mean=hp.reduce((a,b)=>a+b)/runs.length;
  console.log([kind,runs[0].remaining,Math.min(...hp).toFixed(1),mean.toFixed(1),
    Math.max(...hp).toFixed(1),hp.filter(v=>v===500).length].join(','));
}
