'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const make=require('./helpers/game.cjs');
const fixture=dev=>{const f=make({developerMode:dev,campaign20:true});vm.runInContext(fs.readFileSync(path.join(__dirname,'../dist/gutschede-waves.js'),'utf8'),f.box);return f;};
const normal=fixture(false);normal.t.startGame(12);assert.equal(normal.t.state,'start');assert.ok(!normal.box.DenkmalLevels.route.includes(12));
const {box,t}=fixture(true);const before=[...box.localStorage.data];t.startGame(12,'endless');assert.equal(t.state,'start');t.startGame(12);assert.equal(t.game.level,12);assert.equal(t.game.developerRun,true);
const level=box.DenkmalLevels.levels[12];assert.equal(level.paths.length,3);assert.equal(level.slots.length,12);assert.ok(level.slots.every(s=>!t.placementError(s)),level.slots.map((s,i)=>[i,t.placementError(s)]).join(';'));
for(let w=1;w<=20;w++){assert.equal(t.game.wave,w);t.launchWave();for(let i=0;i<t.game.waveTotal;i++)t.spawnEnemy();assert.equal(t.game.enemies.some(e=>e.type==='boss'),[10,20].includes(w));assert.ok(t.game.enemies.every(e=>e.gutSchedeRole));assert.ok(t.game.enemies.every(e=>w>=9||e.gateIndex!==2));for(const e of t.game.enemies)t.hurtEnemy(e,1e9,{fixedDamage:true});t.update(1/60);while(t.state==='perk')t.selectPerk(t.getPerks()[0]);}
assert.equal(t.state,'levelcomplete');assert.deepEqual([...box.localStorage.data],before);assert.ok(!box.DenkmalLevels.route.includes(12));
console.log('Gut Schede: 3 paths, 12 legal pads, 20 waves, bosses, gate C wave 9 and save isolation verified');
