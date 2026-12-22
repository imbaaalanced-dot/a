'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'../dist/game.js'),'utf8');

function takeLine(name){
  const line=source.split('\n').find(line=>line.trim().startsWith('function '+name+'('));
  assert.ok(line, name+' must exist in production');
  return line;
}

const limitContext={mobileRender:true,graphicsMode:'auto'};
vm.createContext(limitContext);
vm.runInContext(takeLine('targetRenderInterval'),limitContext);
assert.equal(limitContext.targetRenderInterval(),1000/60,'mobile AUTO targets 60 FPS');
limitContext.graphicsMode='high';
assert.equal(limitContext.targetRenderInterval(),0,'explicit HIGH allows display refresh');
limitContext.graphicsMode='low';
assert.equal(limitContext.targetRenderInterval(),1000/60,'manual LOW targets 60 FPS and saves work via graphics budget');
limitContext.mobileRender=false;
assert.equal(limitContext.targetRenderInterval(),0,'desktop remains uncapped');

// Shadows are drawn once per visible object: reduce low-tier Canvas path fill count
// without changing game state or leaking Canvas draw state.
const ops=[];
const ctx={fillStyle:'#f3dfb1',save(){ops.push('save');},restore(){ops.push('restore');},beginPath(){ops.push('path');},ellipse(){ops.push('ellipse');},fill(){ops.push('fill');}};
const shadowContext={ctx,Math,lowFX:()=>true};
vm.createContext(shadowContext);
vm.runInContext(source.slice(source.indexOf('  function shadow('),source.indexOf('  const gateSurges=')),shadowContext);
shadowContext.shadow(100,200,20);
assert.equal(ops.filter(op=>op==='fill').length,1,'LOW paints one grounding shadow per enemy');
assert.deepEqual(ops.filter(op=>op==='save'||op==='restore'),[],'hot-path shadow avoids save/restore state-stack churn');
assert.equal(ctx.fillStyle,'#f3dfb1','shadow restores the previous fill style');
ops.length=0;
shadowContext.lowFX=()=>false;
shadowContext.shadow(100,200,20);
assert.equal(ops.filter(op=>op==='fill').length,2,'HIGH preserves both shadow layers');
assert.deepEqual(ops.filter(op=>op==='save'||op==='restore'),[],'hot-path shadow avoids save/restore state-stack churn');
assert.equal(ctx.fillStyle,'#f3dfb1','shadow restores the previous fill style');

// The immutable level layout must reuse the existing map-polish cache rather than
// allocating a new shallow copy on every drawn frame.
assert.match(source,/Style2Maps\?\.draw\?\.\(ctx,game\.level,camera,W\/zoom,H\/\(zoom\*viewDepth\),polishedLayoutFor\(game\.level\)\)/);
console.log('Mobile FPS render-budget and low-tier Canvas shadow tests passed.');
