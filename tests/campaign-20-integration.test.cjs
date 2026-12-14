'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const heroSagaSource=fs.readFileSync(path.join(__dirname,'../dist/hero-saga.js'),'utf8');
const indexSource=fs.readFileSync(path.join(__dirname,'../dist/index.html'),'utf8');
assert.doesNotMatch(heroSagaSource,/Nach Welle 5|Überstehe Welle 5/,'campaign story must describe the 20-wave chapter');
assert.match(heroSagaSource,/Nach Welle 20 wird das Labyrinth freigeschaltet/);
assert.match(indexSource,/Die Grundlagen · Vier Tore · 20 Wellen/);
assert.doesNotMatch(indexSource,/Wellen (6–8|13–16|17–20|21–24|25–28)|Nach Welle (16|24|28)/,'campaign and endless labels use local 20-wave chapters');
assert.match(heroSagaSource,/wave:20,id:'ending'/,'final story beat belongs to wave 20');
const original=fs.readFileSync(path.join(__dirname,'game.test.cjs'),'utf8');
const cut=original.indexOf("if(process.env.TEST_MOBILE==='1'){");
assert.ok(cut>0,'existing game VM bootstrap must remain available');
let setup=original.slice(0,cut);
const hook="vm.runInContext(fs.readFileSync(path.join(root,'levels.js'),'utf8'),sandbox);";
assert.ok(setup.includes(hook),'planner must load before levels');
setup=setup.replace(hook,"vm.runInContext(fs.readFileSync(path.join(root,'campaign-20-wave-plan.js'),'utf8'),sandbox);"+hook);
const exportLine="source=source.replace('lootModel,drawMonument,','lootModel,drawMonument,drawEnemy,');";
assert.ok(setup.includes(exportLine));
setup=setup.replace(exportLine,"source=source.replace('lootModel,drawMonument,','lootModel,resetGame:reset,drawMonument,drawEnemy,');");
setup=setup.replace('vm.runInContext(source,sandbox);',"source=source.replace('get state(){return state}', 'get state(){return state},set state(v){state=v}');vm.runInContext(source,sandbox);");
setup=setup.replace("let source=fs.readFileSync(path.join(root,'game.js'),'utf8');","vm.runInContext(fs.readFileSync(path.join(root,'campaign-balance.js'),'utf8'),sandbox);let source=fs.readFileSync(path.join(root,'game.js'),'utf8');");
const checks=String.raw`
const T=sandbox.test, P=sandbox.DenkmalCampaign20;
assert.ok(P);
let spawns=0;
for(let level=1;level<=8;level++){
  const chapter=P.chapter(level);
  T.resetGame(level,'campaign');
  const g=T.game;
  T.state="playing";
  const hooks=sandbox.DenkmalTestHooks;
  for(let n=0;n<4;n++){
    hooks.toggleSpeed();
    assert.equal(hooks.getSpeedMultiplier(),level===1 || n%2 ? 1 : 2);
    assert.ok(hooks.simulationStepsPerFrame()<=2);
  }
  T.pauseGame();
  assert.equal(T.state,"paused");
  T.resumeGame();
  assert.equal(T.state,"playing");
  for(let wave=chapter.firstWave;wave<=chapter.lastWave;wave++){
    g.wave=wave;
    g.waveSpawned=0;
    g.waveTotal=T.waveSize(wave);
    assert.equal(g.waveTotal,P.describe(level,wave).count);
    for(let i=0;i<g.waveTotal;i++){
      T.spawnEnemy();
      // Drain the fixture after each spawn to respect the live 40-enemy cap.
      const enemy=g.enemies.pop();
      assert.ok(enemy && [enemy.x,enemy.y,enemy.hp].every(Number.isFinite) && enemy.hp>0,
        'invalid spawn in wave '+wave+' at index '+i);
      assert.equal(enemy.type,T.enemyTypeForSpawn(wave,i));
      if(i===0 && (wave-chapter.firstWave+1)%10===0){
        assert.equal(enemy.type,level===3?'uprooted':'boss');
      }
      spawns++;
    }
    assert.equal(g.waveSpawned,g.waveTotal);
  }
}
console.log('Campaign spawns verified:',spawns);
const bosses=[];
for(let level=1;level<=8;level++){
  T.startGame(1);
  T.resetGame(level,'campaign');
  const g=T.game, chapter=P.chapter(level);
  assert.equal(g.wave,chapter.firstWave,'campaign begins at the right chapter start');
  assert.equal(g.waveTotal,P.describe(level,g.wave).count,'live spawn count uses planner');
  assert.equal(T.waveSize(chapter.lastWave),P.describe(level,chapter.lastWave).count);
  assert.equal(T.enemyTypeForSpawn(chapter.firstWave+9,0),level===3?'uprooted':'boss');
  assert.equal(T.enemyTypeForSpawn(chapter.lastWave,0),level===3?'uprooted':'boss');
  const lanes=sandbox.DenkmalLevels.getWaveGates(level,chapter.firstWave,'campaign');
  assert.ok(lanes.length>=1&&lanes.length<=g.level+4,'chapter has legal entry lanes');
  assert.equal(T.wavePlan(chapter.lastWave).name.includes('BOSS'),true);
  g.wave=chapter.lastWave-1;
  T.state='playing'; // Simulate closing the opening story overlay before a wave completes.
  T.endWave();
  assert.equal(g.wave,chapter.lastWave,'chapter continues through wave 19');
  assert.notEqual(T.state,'perk','no XP earned in this fixture');
  T.startGame(1);
  T.resetGame(level,'campaign');
  const final=T.game;
  final.wave=chapter.lastWave;final.waveTotal=T.waveSize(final.wave);
  T.spawnEnemy();
  assert.equal(final.enemies[0].type,level===3?'uprooted':'boss','live spawn injects the correct chapter boss');
  bosses.push(final.enemies[0].type);
  T.state='playing';
  T.endWave();
  assert.equal(T.state,'levelcomplete','only wave 20 completes chapter');
}
assert.equal(bosses.length,8);
T.startGame(1);
T.resetGame(4,'campaign');
assert.equal(T.game.wave,61);
assert.equal(T.openingCameraBias().y,-340,'the live church chapter frames the church during initial preparation');
T.state='playing';
T.launchWave();
assert.equal(T.openingCameraBias().y,0,'starting combat restores the hero camera');
T.endWave();
assert.equal(T.game.wave,62);
assert.ok(T.game.intermission>0);
assert.equal(T.openingCameraBias().y,0,'the second build phase does not replay the establishing shot');
T.resetGame(2,'endless');
assert.equal(T.game.wave,6,'endless start wave remains legacy');
assert.equal(T.waveSize(6),23,'endless spawn count remains legacy');
T.resetGame(1,'campaign-pilot');
assert.equal(T.game.wave,1,'pilot remains legacy');
assert.equal(T.waveSize(1),9,'pilot wave count remains legacy');
console.log('TD2 integrated campaign: 8 chapters, real boss spawns, wave-20 unlock, endless and pilot isolation passed');
`;
vm.runInNewContext(setup+checks,{require,process,console,__dirname,setTimeout,clearTimeout},{filename:'campaign-20-integration.test.cjs',timeout:20000});
