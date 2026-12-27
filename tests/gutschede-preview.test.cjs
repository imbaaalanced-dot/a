'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const make=require('./helpers/game.cjs');
const fixture=dev=>{const f=make({developerMode:dev,campaign20:true});vm.runInContext(fs.readFileSync(path.join(__dirname,'../dist/gutschede-waves.js'),'utf8'),f.box);return f;};
const normal=fixture(false);normal.t.startGame(12);assert.equal(normal.t.state,'start');assert.ok(!normal.box.DenkmalLevels.route.includes(12));
const {box,t}=fixture(true);const before=[...box.localStorage.data];t.startGame(12,'endless');assert.equal(t.state,'start');t.startGame(12);assert.equal(t.game.level,12);assert.equal(t.game.developerRun,true);
const level=box.DenkmalLevels.levels[12];
const water=JSON.parse(fs.readFileSync(path.join(__dirname,'../docs/concepts/gut-schede/waterways.json'),'utf8')).waterways;
const candidate=JSON.parse(fs.readFileSync(path.join(__dirname,'../docs/concepts/gut-schede/dry-pads.json'),'utf8'));
assert.equal(candidate.adjustments.length,3);
assert.equal(JSON.stringify(level.slots.map(({x,y})=>[x,y])),JSON.stringify(candidate.pads));
assert.ok(water.some(w=>w.name==='Schnodderbach'));
const pointSegment=(p,a,b)=>{const x=b[0]-a[0],y=b[1]-a[1],t=Math.max(0,Math.min(1,((p[0]-a[0])*x+(p[1]-a[1])*y)/(x*x+y*y||1)));return Math.hypot(p[0]-a[0]-t*x,p[1]-a[1]-t*y);};
for(const pad of candidate.pads)assert.ok(water.every(w=>w.points.slice(1).every((b,i)=>pointSegment(pad,w.points[i],b)>=68)), 'pad at least 68 world px from mapped streams');
assert.equal(level.paths.length,3);assert.equal(level.slots.length,12);assert.ok(level.slots.every(s=>!t.placementError(s)),level.slots.map((s,i)=>[i,t.placementError(s)]).join(';'));
for(let w=1;w<=20;w++){assert.equal(t.game.wave,w);t.launchWave();for(let i=0;i<t.game.waveTotal;i++)t.spawnEnemy();assert.equal(t.game.enemies.some(e=>e.type==='boss'),[10,20].includes(w));assert.ok(t.game.enemies.every(e=>e.gutSchedeRole));assert.ok(t.game.enemies.every(e=>w>=9||e.gateIndex!==2));for(const e of t.game.enemies)t.hurtEnemy(e,1e9,{fixedDamage:true});t.update(1/60);while(t.state==='perk')t.selectPerk(t.getPerks()[0]);}
assert.equal(t.state,'levelcomplete');assert.deepEqual([...box.localStorage.data],before);assert.ok(!box.DenkmalLevels.route.includes(12));
console.log('Gut Schede: 3 paths, 12 legal pads, 20 waves, bosses, gate C wave 9 and save isolation verified');
