'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const make=require('./helpers/game.cjs');

const normal=make({developerMode:false});
assert.equal(normal.box.DenkmalTestHooks.developerAction('essence'),false);

const {box,t,element}=make({developerMode:true});
const hooks=box.DenkmalTestHooks;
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

t.startGame(2,'endless');
t.pauseGame();
assert.equal(hooks.developerAction('jump',2),false);
t.resumeGame();
t.game.wave=40;t.gameOver();
assert.equal(box.localStorage.getItem('td2.endless.level2.record'),null);

const html=fs.readFileSync(path.join(__dirname,'../dist/index.html'),'utf8');
assert.match(html,/<details id="developerPanel" hidden/);
for(const id of ['developerEssenceBtn','developerHealBtn','developerSoulBtn','developerBossBtn','developerJumpBtn','developerWave']){
  assert.ok(html.includes('id="'+id+'"'),id);
}
console.log('developer-panel: passed');
