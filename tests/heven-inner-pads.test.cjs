'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const box={Math};vm.createContext(box);
for(const file of ['persisted-state.js','levels.js'])vm.runInContext(fs.readFileSync('dist/'+file,'utf8'),box);
const lib=box.DenkmalLevels,level=lib.levels[8],c=lib.center;
lib.configureHeven('campaign');
// The campaign moved the four additional pads to the outer ring in v0.91.
const ring=[[-190,-430],[190,-430],[-380,510],[380,510]];
for(const [x,y] of ring){
 const pad=level.slots.find(s=>s.x===c.x+x&&s.y===c.y+y);
 assert.ok(pad,'tested campaign pad missing: '+x+','+y);
 assert.equal(lib.nearestSlot(pad,8,1),pad,'campaign pad is selectable');
 assert.ok(level.paths.every(p=>lib.pathDistance(pad,p)>=90),'campaign pad clear of lanes');
 assert.ok(Math.hypot(x,y)>=450,'campaign pad stays on the outer ring');
}
assert.equal(level.slots.length,17,'retain all 13 shared pads plus four tested campaign pads');
assert.equal(level.maxTowers,12,'placement choices do not increase tower limit');
console.log('Heven campaign pads: tested four positions selectable, existing choices retained, tower limit unchanged');
