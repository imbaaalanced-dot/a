'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const data = JSON.parse(fs.readFileSync('docs/concepts/gut-schede/layout-kandidat.json', 'utf8'));
const source = JSON.parse(fs.readFileSync('docs/concepts/gut-schede/routen-quellen.geojson', 'utf8'));
const paths = data.paths, center = data.transform.world_center;
const distance = (a,b) => Math.hypot(a[0]-b[0],a[1]-b[1]);
function pathDistance(p,path) {
  return Math.min(...path.slice(1).map((b,i)=>{
    const a=path[i], dx=b[0]-a[0], dy=b[1]-a[1], denom=dx*dx+dy*dy;
    const t=denom?Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/denom)):0;
    return Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dy);
  }));
}
assert.deepEqual(source.features.filter(f=>f.geometry.type==='LineString').map(f=>f.properties.route),['A','B','C']);
assert.equal(paths.length,3);
for (const path of paths) {
  assert.ok(path.length>=10);
  assert.deepEqual(path.at(-1),center);
  for(const p of path) assert.ok(p.every(Number.isFinite)&&p.every(v=>v>=0&&v<=3072));
  for(let i=1;i<path.length;i++) assert.ok(distance(path[i-1],path[i])>0.1,'no zero-length segments');
}
assert.ok(paths[0][0][0]<center[0]-600 && paths[0][0][1]>center[1]);
assert.ok(paths[1][0][1]>center[1]+600);
assert.ok(paths[2][0][0]>center[0] && paths[2][0][1]<center[1]-400);
const shared = paths[0].filter(a=>paths[1].some(b=>distance(a,b)<0.02));
assert.ok(shared.length>=5,'A and B use a shared real final segment');
assert.ok(distance(shared[0],center)>100,'junction remains visibly before the objective');
assert.ok(paths[2].some(a=>distance(a,shared[0])>200),'C retains a separate approach');
assert.equal(data.pad_candidates.length,12);
for(const [i,pad] of data.pad_candidates.entries()) {
  assert.ok(pad.world.every(Number.isFinite));
  assert.ok(distance(pad.world,center)>=200);
  assert.ok(paths.every(path=>pathDistance(pad.world,path)>=89.9),'pad outside every road');
  assert.ok(paths.some(path=>pathDistance(pad.world,path)<=211),'pad close enough to an approach');
  assert.ok(pad.height_range_5x5_m<=1.2);
  for(const other of data.pad_candidates.slice(0,i)) assert.ok(distance(pad.world,other.world)>=130);
}
assert.match(data.status,/nicht im Spiel integriert/);
assert.ok(data.limitations.some(s=>s.includes('Gewässer')));
console.log('gutschede-geodata: 3 OSM routes and 12 DGM-screened candidates; visual and water checks pending');
