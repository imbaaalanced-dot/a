/* Touch tower detail regression. */
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.resolve(__dirname,'../dist');
const original=fs.readFileSync(path.join(__dirname,'game.test.cjs'),'utf8');
const cut=original.indexOf("if(process.env.TEST_MOBILE==='1'){");
assert.ok(cut>0,'game VM bootstrap available');
let setup=original.slice(0,cut);
const hook="vm.runInContext(fs.readFileSync(path.join(root,'levels.js'),'utf8'),sandbox);";
setup=setup.replace(hook,"vm.runInContext(fs.readFileSync(path.join(root,'campaign-20-wave-plan.js'),'utf8'),sandbox);"+hook);
setup=setup.replace('vm.runInContext(source,sandbox);',"source=source.replace('get state(){return state}', 'get state(){return state},set state(v){state=v}');vm.runInContext(source,sandbox);");
const tooltipChecks=String.raw`
const T=sandbox.test,hooks=sandbox.DenkmalTestHooks;
sandbox.performance.now=()=>1000;
hooks.resetGame(1,'campaign');T.state='playing';
const g=hooks.getGame(),slot=sandbox.DenkmalLevels.levels[1].slots[0];
g.hero.x=slot.x-58;g.hero.y=slot.y;T.facing={x:1,y:0};g.essence=200;
hooks.hideToast();T.selectTower('bow');
const mobile=process.env.TEST_MOBILE==='1';
assert.equal(element('towerTooltip').classList.contains('hidden'),mobile,'no intrusive tower tooltip on a touch device; desktop retains pre-build details');
assert.equal(g.selectedTower,'bow');
T.buildTower();
assert.equal(g.towers.length,1,'tower successfully built');
assert.equal(g.essence,175,'tower cost unchanged');
assert.ok(element('towerTooltip').classList.contains('hidden'),'detailed tooltip disappears immediately after successful build');
assert.match(hooks.getToastState().active,/BOGENTURM ERRICHTET/,'short build confirmation retained');
T.update(.1);
assert.ok(element('towerTooltip').classList.contains('hidden'),'HUD update cannot resurrect dismissed detail');
`;
for(const value of ['1','0']){
  vm.runInNewContext(setup+tooltipChecks,{require,process:{...process,env:{...process.env,TEST_MOBILE:value}},console,__dirname,setTimeout,clearTimeout},{filename:'tower-tooltip-'+value+'.cjs',timeout:20000});
}
