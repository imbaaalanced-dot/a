'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const make=require('./helpers/game.cjs');

const normal=make({developerMode:false});
assert.equal(normal.box.DenkmalTestHooks.developerAction('essence'),false);
assert.equal(normal.box.DenkmalTestHooks.developerAction('drops'),false);

const {box,t,element}=make({developerMode:true});
const hooks=box.DenkmalTestHooks;
assert.equal(Object.keys(box.DenkmalLevels.levels).length,13);
assert.match(element('menuDeveloperInfo').textContent,/Alle dreizehn Levels/);
t.startGame(2);
assert.equal(t.state,'playing');
assert.equal(hooks.developerAction('essence'),false);
t.pauseGame();
assert.equal(hooks.developerToolsAvailable(),true);
assert.equal(element('developerPanel').hidden,false);
assert.ok(Number(element('developerWave').max)>=3);
assert.ok(Number.isFinite(Number(element('developerWave').max)));
const g=t.game,initial=g.essence,first=g.wave;
assert.equal(hooks.developerAction('essence'),true);
assert.equal(g.essence,initial+500);
g.hero.hp=1;g.monument.hp=1;
assert.equal(hooks.developerAction('heal'),true);
assert.equal(g.hero.hp,g.hero.maxHp);
assert.equal(g.monument.hp,g.monument.maxHp);
assert.equal(hooks.developerAction('soul'),true);
assert.equal(g.hero.soul,100);
const total=g.waveTotal;
assert.equal(hooks.developerAction('boss'),true);
assert.equal(g.enemies.length,1);
assert.equal(g.waveTotal,total+1);
assert.equal(g.waveSpawned,1);
assert.equal(hooks.developerAction('jump',0),false);
assert.equal(hooks.developerAction('jump',1.5),false);
assert.equal(hooks.developerAction('jump',999),false);
assert.equal(hooks.developerAction('jump',2),true);
assert.equal(g.wave,first+1);
assert.equal(g.enemies.length,0);
assert.equal(g.waveSpawned,0);
assert.equal(g.waveKilled,0);
assert.equal(g.waveTotal,t.waveSize(g.wave));
t.resumeGame();
assert.equal(hooks.developerAction('heal'),false);
assert.equal(hooks.developerAction('drops'),false);
assert.equal(g.developerDrops,false);
assert.equal(g.developerLoot,null);
const originalSave=box.localStorage.getItem(box.DenkmalLoot.KEY);
t.pauseGame();
assert.equal(hooks.developerAction('drops'),true);
assert.equal(element('developerDropsBtn').textContent,'ITEMDROPS: AN');
assert.equal(hooks.developerAction('boss'),true);
t.resumeGame();
t.hurtEnemy(g.enemies[0],1e9,{fixedDamage:true});
const drops=()=>g.developerLoot.view().all.filter(i=>i.id.startsWith('boss-')||i.id.startsWith('enemy-'));
assert.equal(drops().length,1);
assert.equal(box.localStorage.getItem(box.DenkmalLoot.KEY),originalSave);
t.pauseGame();
assert.match(element('developerLootStatus').textContent,/Testbeute: 1/);
assert.equal(hooks.developerAction('drops'),true);
assert.equal(element('developerDropsBtn').textContent,'ITEMDROPS: AUS');
assert.equal(hooks.developerAction('boss'),true);
t.resumeGame();
t.hurtEnemy(g.enemies[g.enemies.length-1],1e9,{fixedDamage:true});
assert.equal(drops().length,1);
assert.equal(box.localStorage.getItem(box.DenkmalLoot.KEY),originalSave);

t.startGame(2,'endless');
assert.equal(t.game.developerDrops,false);
assert.equal(t.game.developerLoot,null);
t.pauseGame();
assert.equal(hooks.developerAction('jump',2),false);
t.resumeGame();
t.game.wave=40;t.gameOver();
assert.equal(box.localStorage.getItem('td2.endless.level2.record'),null);

// Exercise the live 20-wave planner through the final scheduled spawn.
const planned=make({developerMode:true,campaign20:true});
const dev=planned.box.DenkmalTestHooks;
planned.t.startGame(2);
planned.t.pauseGame();
dev.developerAction('jump',10);
const wave=planned.t.game;
const count=wave.waveTotal;
const expected=Array.from({length:count},(_,i)=>planned.t.enemyTypeForSpawn(wave.wave,i));
dev.developerAction('boss');
planned.t.resumeGame();
planned.t.launchWave();
planned.t.spawnEnemy();
planned.t.pauseGame();
dev.developerAction('boss');
planned.t.resumeGame();
for(let i=1;i<count;i++)planned.t.spawnEnemy();
assert.equal(wave.waveSpawned,wave.waveTotal);
assert.equal(wave.waveTotal,count+2);
assert.deepEqual(Array.from(wave.enemies,e=>e.type),['boss',expected[0],'boss',...expected.slice(1)]);
for(const enemy of wave.enemies)planned.t.hurtEnemy(enemy,1e9,{fixedDamage:true});
planned.t.update(1/60);
assert.equal(planned.t.state,'perk');
while(planned.t.state==='perk')planned.t.selectPerk(planned.t.getPerks()[0]);
planned.t.spawnEnemy();
assert.equal(wave.enemies[0].type,planned.t.enemyTypeForSpawn(wave.wave,0));
planned.t.pauseGame();
dev.developerAction('boss');
dev.developerAction('jump',1);
planned.t.resumeGame();
planned.t.spawnEnemy();
assert.equal(wave.enemies[0].type,planned.t.enemyTypeForSpawn(wave.wave,0));

// Level 11 must end after its authored waves and never advance the live campaign.
const castle=make({developerMode:true,campaign20:true});
vm.runInContext(fs.readFileSync(path.join(__dirname,'../dist/blankenstein.js'),'utf8'),castle.box);
const {t:watch,box:castleBox,element:castleElement}=castle;
const layout=castleBox.DenkmalLevels.levels[11];
const castleStore=castleBox.localStorage.data;
const savedBefore=[...castleStore];
assert.equal(castleBox.DenkmalLevels.route.at(-1),14);
watch.startGame(11,'endless');
assert.equal(watch.state,'start');
watch.startGame(11);
assert.equal(watch.game.level,11);
assert.equal(watch.game.developerRun,true);
assert.equal(layout.slots.length,12);
assert.ok(layout.slots.every(slot=>!watch.placementError(slot)));
assert.equal(castleBox.DenkmalTestHooks.churchBlocks(layout.paths[0].at(-1).x,layout.paths[0].at(-1).y-70),true);
assert.equal(castleBox.DenkmalTestHooks.churchBlocks(layout.paths[0].at(-1).x,layout.paths[0].at(-1).y),false);

const castleHooks=castleBox.DenkmalTestHooks;
for(const slot of [layout.slots.at(-1),layout.slots[6]]){
  castleHooks.startAutoWalk({...slot,slot});
  for(let tick=0;tick<600&&castleHooks.getAutoWalk();tick++)watch.update(1/60);
  assert.equal(castleHooks.getAutoWalk(),null,'the hero walks around the castle');
  assert.ok(Math.hypot(watch.game.hero.x-slot.x,watch.game.hero.y-slot.y)<=72);
}

for(let number=1;number<=20;number++){
  assert.equal(watch.game.wave,number);
  assert.match(castleElement('compactWave').textContent,new RegExp('^'+number+'/20$'));
  const activeGates=castleBox.DenkmalLevels.getWaveGates(11,number,'campaign');
  assert.deepEqual(Array.from(activeGates),number===1?[0]:number<4?[0,1]:[0,1,2]);
  watch.launchWave();
  for(let i=0;i<watch.game.waveTotal;i++)watch.spawnEnemy();
  for(const enemy of watch.game.enemies){
    const origin=enemy.flying?layout.airGate:layout.gates[enemy.gateIndex];
    assert.deepEqual([enemy.x,enemy.y],[origin.x,origin.y]);
    if(enemy.flying)assert.ok(number>=9);
    if(enemy.type==='boss'){
      assert.ok(number===10||number===20);
      watch.pauseGame();
      assert.match(castleElement('bossName').textContent,number===10?/TORWÄCHTER/:/DER SCHATTEN IM TOR/);
      watch.resumeGame();
      for(const [ratio,phase] of [[.5,2],[.25,3]]){
        enemy.hp=enemy.maxHp*ratio;
        watch.updateEnemyPressure(enemy);
        assert.equal(enemy.phase,phase);
      }
    }else assert.equal(enemy.miniBoss,false);
    watch.hurtEnemy(enemy,1e9,{fixedDamage:true});
  }
  watch.update(1/60);
  while(watch.state==='perk')watch.selectPerk(watch.getPerks()[0]);
}
assert.equal(watch.state,'levelcomplete');
assert.equal(castleElement('levelCompleteTitle').textContent,'BURG BLANKENSTEIN IST SICHER');
assert.equal(castleElement('continueEndlessBtn').classList.contains('hidden'),true);
castleElement('continueEndlessBtn').onclick();
assert.equal(watch.state,'levelcomplete');
castleElement('nextLevelBtn').onclick();
assert.equal(watch.game.level,11);
assert.equal(watch.game.wave,1);
assert.deepEqual([...castleStore],savedBefore);

const html=fs.readFileSync(path.join(__dirname,'../dist/index.html'),'utf8');
assert.match(html,/<details id="developerPanel" hidden/);
for(const id of ['developerEssenceBtn','developerHealBtn','developerSoulBtn','developerBossBtn','developerJumpBtn','developerWave','developerDropsBtn','developerLootStatus']){
  assert.ok(html.includes('id="'+id+'"'),id);
}
console.log('developer-panel: passed');
