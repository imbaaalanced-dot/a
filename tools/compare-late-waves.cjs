'use strict';
// Each row is one isolated campaign wave. Standard and trial share all inputs
// except the two damage values being evaluated. No browser storage is touched.
const assert=require('node:assert/strict');
const setup=require('../tests/helpers/game.cjs');
const expanded=process.argv.includes('--expanded');
const compareFreeze=process.argv.includes('--freeze');
const frostSupport=compareFreeze||process.argv.includes('--frost-support');
const teams=frostSupport?[['rift','mage','frost']]:[
  ['bow','cannon','mage'],
  ['rift','mage','cannon'],
  ['frost','lightning','poison'],
  ['frost','lightning','cannon'],
  ['poison','lightning','mage']
];
function run(level,local,tier,cap,team,rotation,trial,freeze){
  const {box,t,saga}=setup({campaign20:true,developerMode:true,elementTrial:true,balanceTrial:trial});
  // The direct hit is dealt before TD2Elements.hit. Only change the status
  // in this isolated simulation, keeping the lock and boss cap for longer freezes.
  if(freeze){
    const elements=box.TD2Elements;
    assert.equal(elements.specs.frost.damage,14);
    const hit=elements.hit;
    elements.hit=(shot,target,enemies,hurt,isBoss,bolt)=>{
      if(shot.kind==='frost'&&freeze==='off')return;
      const extend=freeze==='long'&&shot.kind==='frost'&&!target.dead&&
        !(target.frostLock>0)&&!isBoss(target);
      hit(shot,target,enemies,hurt,isBoss,bolt);
      if(extend)target.frozen*=1.5;
    };
  }
  box.Math=Object.create(Math,{random:{value:()=>.5}});
  t.startGame(level);
  if(t.state==='story')saga.continueStory();
  const g=t.game;
  assert.equal(g.level,level);
  assert.ok(g.developerRun);
  const wave=g.wave+local-1;
  g.wave=wave;
  const count=g.waveTotal=t.waveSize(wave);
  const plan=box.DenkmalCampaign20.describe(level,wave);
  assert.equal(count,plan.count);
  const distance=p=>Math.hypot(p.x-g.monument.x,p.y-g.monument.y);
  const size=expanded?3*Math.floor(g.maxTowers/3):6;
  const slots=box.DenkmalLevels.levels[level].slots.filter(p=>!t.placementError(p))
    .sort((a,b)=>distance(a)-distance(b)).slice(0,size);
  cap=cap*size/6;
  g.essence=cap;
  for(const [i,p] of slots.entries()){
    const kind=team[(i+rotation)%3];
    t.selectTower(kind);
    t.buildTowerAt(p);
    const tower=g.towers[i];
    assert.equal(tower.kind,kind);
    for(let n=1;n<tier;n++)t.upgradeTower(tower);
    assert.equal(tower.level,tier);
  }
  assert.equal(g.towers.length,size);
  const cost=cap-g.essence;
  t.launchWave();
  let ticks=0,air=0,boss=false;
  while(t.state==='playing'&&g.wave===wave&&ticks<21600){
    t.update(1/60);
    ticks++;
    if(g.enemies.some(e=>e.flying))air=1;
    if(plan.boss&&g.enemies.some(e=>e.type===plan.bossType))boss=true;
  }
  assert.equal(boss,plan.boss);
  const won=g.kills===count&&g.monument.hp>0&&g.hero.hp>0;
  assert.ok(won||t.state==='gameover',[level,local,t.state,ticks,g.kills,count]);
  return [level,local,team.join('+'),rotation,freeze??(trial?'trial':'base'),cost,count,g.kills,
    Number(won),Math.max(0,g.monument.hp).toFixed(1),Math.max(0,g.hero.hp).toFixed(1),air,ticks];
}
console.log('level,wave,team,rotation,variant,cost,count,kills,won,monument,hero,air,ticks');
const levels=process.argv.slice(2).filter(s=>s!=='--expanded'&&s!=='--frost-support'&&s!=='--freeze').map(Number);
const chapters=expanded||frostSupport?[5,6,7,8]:[1,2,3,4,5,6,7,8];
for(const level of levels.length?levels:chapters){
  assert.ok(chapters.includes(level),'invalid chapter for selected comparison');
  for(const [local,tier,cap] of [[10,3,700],[16,4,1050],[20,5,1500]]){
    for(const team of teams)for(let rotation=0;rotation<3;rotation++){
      if(compareFreeze){
        const reference=run(level,local,tier,cap,team,rotation,true);
        console.log(reference.join(','));
        for(const variant of ['off','long']){
          const result=run(level,local,tier,cap,team,rotation,true,variant);
          assert.equal(reference[5],result[5]);
          console.log(result.join(','));
        }
        continue;
      }
      const base=run(level,local,tier,cap,team,rotation,false);
      console.log(base.join(','));
      if(team.includes('frost')||team.includes('poison')){
        const experiment=run(level,local,tier,cap,team,rotation,true);
        assert.equal(base[5],experiment[5]);
        console.log(experiment.join(','));
      }
    }
  }
}
