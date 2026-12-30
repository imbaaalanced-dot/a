'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const make=require('./helpers/game.cjs');
const fixture=()=>{const f=make({developerMode:false,campaign20:true});vm.runInContext(fs.readFileSync(path.join(__dirname,'../dist/blankenstein.js'),'utf8'),f.box);return f;};
const {box,t,element}=fixture(),levels=box.DenkmalLevels;
assert.equal(levels.route.at(-1),14);
assert.equal(element('level11Btn').disabled,true);
t.startGame(11);assert.equal(t.state,'start','locked castle cannot be entered directly');
assert.equal(levels.level11Completed,false);
levels.completeLevel9();t.mainMenu();assert.equal(element('level11Btn').disabled,false,'Harkortturm unlocks castle; no DEV needed');
t.startGame(11,'endless');assert.equal(t.state,'start');
element('level11Btn').onclick();assert.equal(t.state,'playing');assert.equal(t.game.level,11);assert.equal(t.game.developerRun,false);
for(let w=1;w<=20;w++){
 assert.equal(t.game.wave,w);assert.equal(element('compactWave').textContent,w+'/20');
 t.launchWave();for(let i=0;i<t.game.waveTotal;i++)t.spawnEnemy();
 assert.equal(t.game.enemies.some(e=>e.type==='boss'),[10,20].includes(w));
 for(const e of t.game.enemies)t.hurtEnemy(e,1e9,{fixedDamage:true});
 t.update(1/60);while(t.state==='perk')t.selectPerk(t.getPerks()[0]);
 if(w<20)assert.equal(levels.level11Completed,false);
}
assert.equal(t.state,'levelcomplete');assert.equal(levels.level11Completed,true);
assert.equal(box.localStorage.getItem('td2.restoration.level11'),'1');
const stored=JSON.parse(box.localStorage.getItem('denkmal-progress-v2'));assert.equal(stored.data.level9,true);assert.equal(stored.data.level11,true);
const exported=levels.exportCampaign();assert.equal(JSON.parse(exported).format,'denkmal-td2/chapter-flags/v3');
const other=fixture().box.DenkmalLevels;assert.equal(other.importCampaign(exported),true);assert.equal(other.level11Completed,true);assert.equal(other.level9Completed,true);
const old=JSON.parse(exported);delete old.flags.level11;old.format='denkmal-td2/chapter-flags/v1';assert.equal(other.importCampaign(JSON.stringify(old)),true);assert.equal(other.level11Completed,true,'legacy imports cannot revoke castle win');
element('nextLevelBtn').onclick();assert.equal(t.game.level,11);assert.equal(t.game.wave,1);
console.log('Blankenstein regular campaign: Harkort unlock, 20 waves, bosses, restoration, completion, replay, v3 transfer and legacy import passed');
