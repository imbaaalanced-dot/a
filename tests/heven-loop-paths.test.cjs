'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const box={Math};vm.createContext(box);
for(const file of ['persisted-state.js','levels.js'])vm.runInContext(fs.readFileSync('dist/'+file,'utf8'),box);
const lib=box.DenkmalLevels,level=lib.levels[8],c=lib.center;
lib.configureHeven('campaign');
const stair=level.hevenPlatform.stair;
assert.ok(stair.x>0,'stairs sit to the right of the memorial as in the reference view');
for(const mode of ['campaign','endless']){
 lib.configureHeven(mode);
 const mid={x:c.x+stair.x,y:c.y+(stair.top+stair.bottom)/2};
 assert.ok(lib.pathDistance(mid,level.paths[2])<10,'southern route crosses the staircase');
 const route=level.paths[2],enemy={x:route[0].x,y:route[0].y,speed:180,waypoint:1};
 for(let i=0;i<1000&&enemy.waypoint<route.length;i++)lib.advance(enemy,.05,route);
 assert.equal(enemy.waypoint,route.length,`${mode} southern route reaches the monument`);
}
lib.configureHeven('campaign');
for(const [i,side] of [[0,-1],[1,1]]){
 const route=level.paths[i],junction=route.at(-2);
 assert.ok(junction.y>=c.y+250&&Math.abs(junction.x-c.x)<1,'side road must approach memorial via the southern junction');
 assert.ok(route.some(p=>side*(p.x-c.x)>300&&p.y>c.y+100),'side road must bend around the memorial');
 assert.deepEqual(route.at(-1),c,'route reaches objective');
 const enemy={x:route[0].x,y:route[0].y,speed:180,waypoint:1};
 for(let i=0;i<1000&&enemy.waypoint<route.length;i++)lib.advance(enemy,.05,route);
 assert.equal(enemy.waypoint,route.length,'enemy reaches objective along complete route');
 assert.equal(enemy.x,c.x);assert.equal(enemy.y,c.y);
}
assert.equal(level.slots.length,17);
for(const pad of level.slots)assert.ok(level.paths.every(r=>lib.pathDistance(pad,r)>=90),'all pads clear of bent roads');
assert.equal(level.maxTowers,12);
console.log('Heven loop approaches: southern junction, complete enemy traversal, all 17 pads clear');
