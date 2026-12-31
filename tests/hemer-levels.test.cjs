const fs=require('node:fs');
const vm=require('node:vm');
const assert=require('node:assert/strict');

const box={Math,Date,localStorage:{getItem:()=>null,setItem:()=>{}}};
vm.createContext(box);
for(const file of ['dist/persisted-state.js','dist/levels.js','dist/deilinghofen.js','dist/westig.js']){
  vm.runInContext(fs.readFileSync(file,'utf8'),box,{filename:file});
}
const campaign=box.DenkmalLevels;
const cases=[
  {id:13,name:/DEILINGHOFEN/,api:box.DenkmalDeilinghofen,first:'HÖNNETALSTRASSE',lastBoss:'DER NAMENLÖSCHER'},
  {id:14,name:/HEMER-WESTIG/,api:box.DenkmalWestig,first:'PARKWEG OST',lastBoss:'DER VERGESSENSMACHER'}
];

for(const item of cases){
  const level=campaign.levels[item.id],api=item.api;
  assert.ok(level,'level exists');
  assert.match(level.name,item.name);
  assert.equal(level.firstWave,1);
  assert.equal(level.lastWave,20);
  assert.equal(level.maxTowers,12);
  assert.equal(level.startEssence,400);
  assert.equal(level.approximate,true,'un-surveyed layout stays explicitly marked approximate');
  assert.equal(level.paths.length,3,'three ground approaches');
  assert.equal(level.gates.length,3);
  assert.equal(level.gateLabels[0],item.first);
  assert.ok(level.airGate,'separate aerial approach is defined');
  assert.equal(level.slots.length,12,'twelve authored build pads');
  for(let i=0;i<level.paths.length;i++){
    const path=level.paths[i];
    assert.ok(path.length>=5);
    assert.equal(path.at(-1).x,campaign.center.x,'all ground routes defend the memorial (x)');
    assert.equal(path.at(-1).y,campaign.center.y,'all ground routes defend the memorial (y)');
    assert.equal(path[0].x,level.gates[i].x,'gate matches route start (x)');
    assert.equal(path[0].y,level.gates[i].y,'gate matches route start (y)');
  }
  assert.deepEqual(Array.from(campaign.getWaveGates(item.id,1)),[0]);
  assert.deepEqual(Array.from(campaign.getWaveGates(item.id,3)),[0,1]);
  assert.deepEqual(Array.from(campaign.getWaveGates(item.id,6)),[0,1,2]);
  for(let wave=1;wave<=20;wave++){
    const count=api.waveSize(wave);
    assert.ok(Number.isInteger(count)&&count>=7,'every chapter wave has a finite spawn list');
    assert.ok(api.waveName(wave),'every wave has a name');
    for(let index=0;index<count;index++){
      const type=api.enemyType(wave,index);
      assert.equal(typeof type,'string');
      assert.ok(type.length>0);
    }
  }
  assert.equal(api.waveSize(0),0);
  assert.equal(api.waveSize(21),0);
  assert.equal(api.isBossWave(10),true);
  assert.equal(api.isBossWave(20),true);
  assert.equal(api.bossName(20),item.lastBoss);
  assert.equal(api.isBossWave(9),false);
  assert.ok(api.hasAirAttack(6),'aerial enemies join by wave six');
  assert.equal(api.hasAirAttack(1),false);
  assert.equal(api.waveMods(10)?.miniBoss,true);
  assert.match(api.waveMods(20)?.name,/BOSS/);
}

// Renderer modules must remain separately loadable and expose the drawing contract.
for(const [file,globalName] of [
  ['dist/deilinghofen-art.js','DenkmalDeilinghofenArt'],
  ['dist/westig-art.js','DenkmalWestigArt']
]){
  vm.runInContext(fs.readFileSync(file,'utf8'),box,{filename:file});
  const art=box[globalName];
  assert.equal(typeof art.drawGround,'function');
  assert.equal(typeof art.drawMonument,'function');
  assert.equal(typeof art.drawAirLane,'function');
  assert.equal(typeof art.release,'function');
}

// Both map and wave modules are loaded before game.js in the shipping page.
const html=fs.readFileSync('dist/index.html','utf8');
for(const file of ['deilinghofen.js','deilinghofen-art.js','westig.js','westig-art.js']){
  assert.ok(html.includes('src="'+file),'shipping page loads '+file);
}
console.log('Hemer Deilinghofen and Westig level contracts passed.');
