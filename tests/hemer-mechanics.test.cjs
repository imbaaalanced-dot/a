const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const make=require('./helpers/game.cjs');

let enemySerial=0;
function fixture(level){
  const f=make({developerMode:true,elementCampaign:true});
  for(const name of ['deilinghofen.js','westig.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,'../dist',name),'utf8'),f.box,{filename:name});
  f.t.startGame(level);
  return f;
}
function close(actual,expected,label){
  assert.ok(Math.abs(actual-expected)<1e-8,`${label||'value'}: expected ${expected}, got ${actual}`);
}
function enemy(type,x,y,flying=false){
  return {spawnId:`hemer-test-${++enemySerial}`,x,y,prevX:x,prevY:y,velX:0,velY:0,ghostHp:100,type,hit:0,hitKick:0,attackAnim:0,attackCd:99,attackCooldown:99,attackRange:0,slow:0,slowFactor:1,enraged:false,shieldBroken:false,phase:type==='boss'?1:0,flying,r:type==='boss'?34:12,hp:100,maxHp:100,speed:0,damage:0,armor:0,focusMonument:false,gateIndex:0,waypoint:1,dead:false,miniBoss:false};
}
function bulletHit(f,kind,light){
  const {t}=f;
  t.startGame(13);
  const g=t.game,m=g.monument,e=enemy('wraith',m.x+400,m.y);
  g.wave=6;g.waveSpawned=1;g.waveTotal=1;g.intermission=0;g.spawnTimer=999;g.elapsed=10;
  g.memorialLights=[light,false,false,false];g.lightDarkIndex=-1;g.lightDarkUntil=0;
  g.hero.range=0;g.hero.fireCd=999;g.hero.hp=g.hero.maxHp=1e9;g.monument.hp=g.monument.maxHp=1e9;
  g.enemies=[e];g.towers=[];
  const bullet={kind,level:1,x:e.x,y:e.y,prevX:e.x,prevY:e.y,vx:0,vy:0,r:4,damage:0,life:1,color:'#ffffff',heroShot:false};
  if(kind==='mage')Object.assign(bullet,{slow:.58,slowDuration:1.6});
  g.bullets=[bullet];
  t.update(1/60);
  return e;
}

for(const [level,apiName] of [[13,'DenkmalDeilinghofen'],[14,'DenkmalWestig']]){
  const {t,box}=fixture(level),api=box[apiName],definition=box.DenkmalLevels.levels[level];
  close(api.spawnInterval(1),.836,'wave 1 interval');
  close(api.spawnInterval(20),.494,'wave 20 interval');
  assert.equal(api.spawnInterval(0),null);
  assert.equal(api.spawnInterval(21),null);
  for(const wave of [1,20]){
    t.startGame(level);
    const g=t.game;
    g.wave=wave;g.waveSpawned=0;g.waveTotal=1;g.intermission=0;g.spawnTimer=.001;g.hero.range=0;g.hero.fireCd=999;
    t.update(1/60);
    close(g.spawnTimer,api.spawnInterval(wave),`level ${level} wave ${wave} runtime interval`);
  }
  for(const wave of [10,20]){
    t.startGame(level);
    const g=t.game;
    g.wave=wave;g.waveSpawned=0;g.waveTotal=api.waveSize(wave);g.intermission=0;
    t.spawnEnemy();
    const boss=g.enemies[0];
    assert.equal(boss.type,'boss');
    assert.equal(boss.gateIndex,0,'boss uses gate A');
    assert.equal(boss.x,definition.gates[0].x);
    assert.equal(boss.y,definition.gates[0].y);
    close(boss.maxHp,1040*(1+(wave-1)*.17)*(wave===10?1.28:1),`level ${level} wave ${wave} boss HP`);
    if(wave===10){
      close(boss.armor,.12,'mini-boss armor');
      close(boss.speed,35*.94,'mini-boss speed');
      assert.equal(boss.miniBoss,true);
    }
  }
}

{
  const {t,box}=fixture(13),g=t.game;
  g.wave=10;g.waveSpawned=0;g.waveTotal=boxWaveSize(box,13,10);g.intermission=0;
  t.spawnEnemy();
  const boss=g.enemies[0];
  boss.hp=boss.maxHp*.3;
  t.updateEnemyPressure(boss);
  assert.equal(boss.phase,3);
  assert.equal(g.enemies.filter(e=>e.type==='wraith').length,4,'both phase transitions summon two wraiths');
}

{
  const {t,box}=fixture(14),g=t.game;
  g.wave=10;g.waveSpawned=0;g.waveTotal=boxWaveSize(box,14,10);g.intermission=0;g.echoCharge=3;
  t.spawnEnemy();
  const boss=g.enemies[0];
  boss.hp=boss.maxHp*.3;
  t.updateEnemyPressure(boss);
  assert.equal(boss.phase,3);
  assert.equal(g.echoCharge,1,'both phase transitions remove one echo charge');
  assert.equal(g.enemies.filter(e=>e.type==='wraith').length,4);
}

{
  const {t,box}=fixture(13),g=t.game,originalRandom=box.Math.random,values=[0,.999];
  g.wave=20;g.waveSpawned=0;g.waveTotal=boxWaveSize(box,13,20);g.intermission=0;g.elapsed=50;g.memorialLights=[true,true,true,true];
  t.spawnEnemy();
  const boss=g.enemies[0];
  boss.hp=boss.maxHp*.3;
  box.Math.random=()=>values.length?values.shift():.5;
  try{t.updateEnemyPressure(boss);}finally{box.Math.random=originalRandom;}
  assert.equal(boss.phase,3);
  assert.equal(g.lightDarkIndex,3,'phase three darkens a different light');
  close(g.lightDarkUntil,58,'darkened light duration');
}

{
  const {t,box}=fixture(13),g=t.game,originalRandom=box.Math.random;
  g.wave=20;g.waveSpawned=0;g.waveTotal=boxWaveSize(box,13,20);g.intermission=0;g.elapsed=50;
  g.memorialLights=[true,false,false,false];g.lightDarkIndex=0;g.lightDarkUntil=49;
  t.spawnEnemy();
  const boss=g.enemies[0];
  boss.phase=2;boss.hp=boss.maxHp*.3;
  box.Math.random=()=>0;
  try{t.updateEnemyPressure(boss);}finally{box.Math.random=originalRandom;}
  assert.equal(g.lightDarkIndex,0,'an expired dark light can be darkened again');
  close(g.lightDarkUntil,58,'renewed dark light duration');
}

{
  const {t}=fixture(13),g=t.game;
  g.wave=5;g.monumentHurtPhase=false;
  t.hemerWaveClear();
  assert.equal(g.memorialLights[0],true,'first light ignites after a clean phase');
  g.wave=10;g.monumentHurtPhase=true;
  t.hemerWaveClear();
  assert.equal(g.memorialLights[1],false,'damage prevents the next light');
  g.monumentHurtPhase=false;
  t.hemerWaveClear();
  assert.equal(g.memorialLights[1],true);
  g.wave=6;g.monumentHurtPhase=true;g.monumentHurtWave=true;
  t.hemerWaveReset();
  assert.equal(g.monumentHurtPhase,false,'a new five-wave phase resets damage tracking');
  assert.equal(g.monumentHurtWave,false);
  g.memorialLights[0]=true;g.lightDarkIndex=-1;g.lightDarkUntil=0;
  close(t.hemerSlowDuration({kind:'mage',slowDuration:1.6}),2,'light one extends magic slow');
  close(t.hemerSlowDuration({kind:'bow',slowDuration:1.6}),1.6,'other towers are unchanged');
  g.memorialLights=[false,false,true,false];g.elapsed=10;
  const m=g.monument;
  close(t.hemerSpeedFactor({type:'sapper',x:m.x+100,y:m.y}),.8,'light three slows sappers');
  close(t.hemerSpeedFactor({type:'boss',x:m.x+100,y:m.y}),.8,'light three slows bosses');
  close(t.hemerSpeedFactor({type:'wraith',x:m.x+100,y:m.y}),1,'other enemies are unchanged');
  close(t.hemerSpeedFactor({type:'sapper',x:m.x+261,y:m.y}),1,'aura range is limited');
  g.lightDarkIndex=2;g.lightDarkUntil=11;
  close(t.hemerSpeedFactor({type:'sapper',x:m.x+100,y:m.y}),1,'a darkened light is inactive');
}

{
  const {t}=fixture(13),g=t.game;
  g.memorialLights[1]=true;g.wave=6;g.elapsed=10;g.waveSpawned=0;
  t.spawnEnemy('shadowwing');
  const flying=g.enemies.at(-1);
  assert.equal(flying.flying,true);
  close(flying.slow,4,'bell affects flying enemies');
  close(g.bellUntil,14,'bell ends four seconds after wave start');
  g.elapsed=12;
  t.spawnEnemy('wraith');
  close(g.enemies.at(-1).slow,2,'late spawns receive only the remaining bell time');
}

{
  const f=fixture(13);
  close(bulletHit(f,'frost',true).frozen,.75,'light one extends frost by 0.4 seconds');
  close(bulletHit(f,'frost',false).frozen,.35,'frost base duration');
  close(bulletHit(f,'mage',true).slow,2,'light one extends magic slow in the update path');
  close(bulletHit(f,'mage',false).slow,1.6,'magic base duration');
}

{
  const {t}=fixture(14),g=t.game,m=g.monument,near=enemy('wraith',m.x+100,m.y),far=enemy('wraith',m.x+331,m.y),flying=enemy('shadowwing',m.x+100,m.y,true);
  g.intermission=0;g.elapsed=10;g.echoCharge=1;g.echoUsedWave=false;g.enemies=[near,far,flying];
  t.callMahnruf();
  close(near.slow,3,'charge one duration');
  close(near.slowFactor,.58,'charge one slow factor');
  close(far.slow,0,'forecourt range is limited');
  close(flying.slow,0,'Mahnruf affects ground enemies only');
  assert.equal(g.echoCharge,0);
  assert.equal(g.echoUsedWave,true);
  g.echoCharge=2;
  t.callMahnruf();
  close(near.slow,3,'Mahnruf works at most once per wave');
  g.echoUsedWave=false;g.echoCharge=2;g.elapsed=20;near.slow=0;near.slowFactor=1;
  t.callMahnruf();
  close(near.slow,4,'charge two duration');
  close(near.echoMarkUntil,24,'charge two damage mark duration');
  t.hurtEnemy(near,10,{fixedDamage:true});
  close(near.hp,87.5,'charge two grants the frost-combo damage multiplier');
  const sapper=enemy('sapper',m.x+100,m.y),wraith=enemy('wraith',m.x+120,m.y);
  g.enemies=[sapper,wraith];g.echoUsedWave=false;g.echoCharge=3;g.elapsed=30;
  t.callMahnruf();
  close(sapper.echoSlowUntil,35,'charge three adds five seconds of sapper slow');
  close(t.hemerSpeedFactor(sapper),.8,'charge three sapper speed factor');
  close(t.hemerSpeedFactor(wraith),1,'charge three does not add the extra slow to wraiths');
  g.wave=2;g.monumentHurtWave=false;g.echoCharge=2;g.echoBlockUntil=0;g.elapsed=40;g.echoUsedWave=true;
  t.hemerWaveClear();
  assert.equal(g.echoCharge,3,'clean waves charge echo up to three');
  assert.equal(g.echoUsedWave,false,'a new wave resets Mahnruf usage');
  g.monumentHurtWave=true;g.echoCharge=3;
  t.noteMonumentHit();
  assert.equal(g.echoCharge,0,'monument damage removes all echo charge');
  t.hemerWaveClear();
  assert.equal(g.echoCharge,0,'a damaged wave grants no charge');
  g.monumentHurtWave=false;g.echoCharge=1;g.echoBlockUntil=g.elapsed+6;
  t.hemerWaveClear();
  assert.equal(g.echoCharge,1,'the end boss blocks new charge');
  g.elapsed+=7;
  t.hemerWaveClear();
  assert.equal(g.echoCharge,2,'charging resumes after the block expires');
}

for(const [level,flag] of [[13,'level13Completed'],[14,'level14Completed']]){
  const {t,box}=fixture(level);
  for(let wave=1;wave<=20;wave++){
    const g=t.game;
    assert.equal(g.wave,wave);
    t.launchWave();
    for(let i=0;i<g.waveTotal;i++)t.spawnEnemy();
    for(const e of [...g.enemies])t.hurtEnemy(e,1e9,{fixedDamage:true});
    t.update(1/60);
    while(t.state==='perk')t.selectPerk(t.getPerks()[0]);
  }
  assert.equal(t.state,'levelcomplete',`level ${level} completes all 20 waves`);
  assert.equal(box.DenkmalLevels[flag],false,'developer runs do not write campaign progress');
}

function boxWaveSize(box,level,wave){
  return level===13?box.DenkmalDeilinghofen.waveSize(wave):box.DenkmalWestig.waveSize(wave);
}

console.log('Hemer mechanics: spawn cadence, bosses, memorial lights, Mahnruf, frost, bell, and 40 campaign waves passed.');
