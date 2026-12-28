'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const box={};vm.createContext(box);vm.runInContext(fs.readFileSync('prototypes/gut-schede/wellenplan.js','utf8'),box);
const plan=box.GutSchedeWaveDraft;
for(let wave=1;wave<=20;wave++){
 const roles=Array.from(plan.roles(wave));
 assert.ok(roles.length>=8&&roles.length<=30);
 assert.ok(plan.name(wave));
 assert.deepEqual(Array.from(plan.gates(wave)),wave<9?[0,1]:[0,1,2]);
 for(let i=0;i<roles.length;i++){
  const e=plan.enemy(wave,i);
  assert.equal(e.role,roles[i]);
  assert.ok(['wraith','guardian','archer','boss'].includes(e.engineType));
 }
 assert.equal(plan.enemy(wave,roles.length),null);
 assert.equal(roles.filter(r=>r==='geisterhirsch').length,wave===10?1:0);
 assert.equal(roles.filter(r=>r==='waldwyrm').length,wave===20?1:0);
}
assert.equal(plan.enemy(10,0).engineType,'boss');
assert.equal(plan.enemy(20,0).role,'waldwyrm');
assert.equal(plan.enemy(0,0),null);assert.equal(plan.enemy(1,-1),null);
assert.equal(plan.enemy(1,1.5),null);assert.equal(plan.name(21),null);
assert.deepEqual(Array.from(plan.gates(21)),[]);
const copy=plan.roles(1);copy.pop();assert.equal(plan.roles(1).length,8);
console.log('gutschede-wellenplan: 20 Entwurfswellen; Engine und Balance nicht getestet');
