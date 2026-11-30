'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const box={Math};vm.createContext(box);
for(const file of ['persisted-state.js','levels.js'])vm.runInContext(fs.readFileSync('dist/'+file,'utf8'),box);
const lib=box.DenkmalLevels,level=lib.levels[8],c=lib.center;
lib.configureHeven('campaign');
const inner=[[-210,-170],[210,-170],[-210,150],[210,150]];
for(const [x,y] of inner){
 const pad=level.slots.find(s=>s.x===c.x+x&&s.y===c.y+y);
 assert.ok(pad,'tested inner pad missing: '+x+','+y);
 assert.equal(lib.nearestSlot(pad,8,1),pad,'inner pad is selectable');
 assert.ok(level.paths.every(p=>lib.pathDistance(pad,p)>=90),'inner pad clear of lanes');
 assert.ok(Math.hypot(x,y)<300,'inner pad provides direct monument coverage');
}
assert.equal(level.slots.length,17,'retain all 13 outer pads plus four tested inner pads');
assert.equal(level.maxTowers,12,'placement choices do not increase tower limit');
console.log('Heven inner pads: tested four positions selectable, existing choices retained, tower limit unchanged');
