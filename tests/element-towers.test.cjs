const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync(require.resolve('../dist/element-towers.js'),'utf8');
function trial(search){
  const box={location:{search}};
  vm.runInNewContext(source,box);
  return box.TD2Elements;
}
for(const search of ['?elemente=0','?elemente=10','?elemente=kampagne2'])assert.equal(trial(search),undefined);
const campaignTowers=trial('');
for(const search of ['?elemente=kampagne','?balance=1','?noelemente=1','?utm_source=menu']){
  const regular=trial(search);
  assert.equal(regular.campaign,true);
  assert.equal(regular.balanceTrial,false);
  assert.equal(regular.artVersion,2);
  assert.equal(JSON.stringify(regular.specs),JSON.stringify(campaignTowers.specs));
}
assert.equal(campaignTowers.campaign,true);
assert.equal(campaignTowers.balanceTrial,false);
assert.equal(campaignTowers.artVersion,2);
assert.equal(JSON.stringify(campaignTowers.specs),JSON.stringify(trial('?elemente=2&balance=1').specs));
for(const search of ['?elemente=kampagne&elemente=1','?elemente=2&elemente=kampagne']){
  assert.equal(trial(search).campaign,false);
}
for(const version of [1,2]){
  const normal=trial('?elemente='+version);
  const boosted=trial('?balance=1&elemente='+version);
  assert.equal(boosted.artVersion,version);
  assert.equal(trial('?elemente='+version+'&balance=10').balanceTrial,false);
  for(const [kind,before,after] of [['frost',10,14],['lightning',24,24],['poison',7,10]]){
    assert.equal(normal.specs[kind].damage,before);
    assert.deepEqual({...boosted.specs[kind]},{...normal.specs[kind],damage:after});
  }
}
const {hit,tick,specs}=trial('?qa=1&elemente=1');
assert.deepEqual(Object.keys(specs),['frost','lightning','poison']);
const shot=(kind,level=1)=>({kind,level,damage:specs[kind].damage});
const enemy=x=>({x,y:0,hp:100});
const hurt=(e,d)=>{e.hp-=d;e.dead=e.hp<=0;};
const ice=enemy(0),boss=enemy(1);
const freeze=e=>hit(shot('frost'),e,[],hurt,t=>t===boss);
freeze(ice);freeze(boss);
assert.equal(boss.frozen,ice.frozen/4);
assert.ok(tick(ice,.35,hurt));
freeze(ice);
assert.equal(tick(ice,2.2,hurt),false);
freeze(ice);
assert.equal(ice.frozen,.35);
const group=[enemy(0),enemy(100),enemy(220),enemy(330)];
group[2].flying=true;
const hops=[];
hit(shot('lightning'),group[0],[...group].reverse(),hurt,null,(a,b)=>hops.push([a.x,b.x]));
assert.deepEqual(hops,[[0,100],[100,220]]);
assert.ok(group[1].hp<group[2].hp&&group[2].hp<100);
const box={};vm.runInNewContext(fs.readFileSync(require.resolve('../dist/flight-enemies.js'),'utf8'),box);
for(const kind of Object.keys(specs))assert.equal(box.FlightEnemies.canHit(shot(kind),group[2]),kind==='lightning');
const cloud=[enemy(0),enemy(60),enemy(90),group[2]];
cloud[3].x=0;
const dose=()=>hit(shot('poison',5),cloud[0],cloud);
dose();
assert.deepEqual(cloud.map(e=>e.poisonTicks),[5,5,undefined,undefined]);
tick(cloud[0],.25,hurt);dose();tick(cloud[0],.25,hurt);
assert.equal(cloud[0].poisonTicks,4);
assert.equal(cloud[0].hp,95.8);
cloud[1].hp=1;
assert.equal(tick(cloud[1],1,hurt),true);
assert.equal(cloud[1].poisonTicks,4);
console.log('Elementtürme: Testschalter, Frostschutz, Sprungfolge, Flugziele und Gift geprüft');

// Exercise the browser's real script order and a delayed tier download.
const requests=[],draws=[];
class Image{
  set src(url){this.url=url;requests.push(this);}
  finish(){this.naturalWidth=512;this.naturalHeight=512;this.onload();}
}
for(const version of [1,2]){
  requests.length=0;
  draws.length=0;
  const preview={location:{search:'?elemente='+version},Image};
  vm.runInNewContext(fs.readFileSync(require.resolve('../dist/tower-art-v5.js'),'utf8'),preview);
  const art=preview.TD2TowerArt;
  assert.equal(art.urlFor('frost',1),null);
  vm.runInNewContext(source,preview);
  assert.equal(requests.length,3,'only trial tier I is warmed');
  requests.forEach(image=>image.finish());
  const ctx={save(){},restore(){},drawImage(image,...rect){draws.push([image.url,...rect]);}};
  for(const kind of preview.TD2Elements.kinds){
    for(let level=1;level<=5;level++){
      const tower={kind,level,x:100,y:100};
      const draw=()=>preview.TD2Elements.draw(ctx,tower);
      if(level>1){
        draw();
        assert.equal(draws.at(-1)[0],art.urlFor(kind,level-1),'prior sprite retained until decoded');
        requests.at(-1).finish();
      }
      draw();
      const [url,...rect]=draws.at(-1);
      const expectedVersion=kind==='frost'?2:version;
      assert.equal(url.split('?')[0],'assets/element-towers-v'+expectedVersion+'/'+kind+'-'+level+'.webp');
      assert.deepEqual(rect,[44,113-112*488/512,112,112]);
      const bullet={kind,level,x:100,y:100,life:1.1};
      art.trackShot(bullet,.25);
      const launch=art.projectileView(bullet);
      const [dx,dy]=preview.TD2Elements.shotTips[kind][level-1];
      assert.deepEqual([launch.x,launch.y],[100+dx,100+dy]);
      assert.ok(launch.y<100&&launch.y>rect[1]);
      if(kind==='frost')assert.ok(launch.x<100,'shot starts at the left-facing dragon mouth');
      if(expectedVersion===1)assert.ok(launch.y<50);
      assert.equal(bullet.y,100,'only the artwork moves');
      bullet.life-=.26;
      assert.equal(art.projectileView(bullet),bullet);
    }
  }
  assert.equal(requests.length,15);
}
console.log('Beide Serien mit jeweils 15 Stufen, Fußpunkt, Ladeübergang und Schussursprung geprüft');

// Exercise regular play, isolated trials and the developer override.
// A trial must not unlock chapter 2 or write rewards to the regular profile.
const setupCampaign=require('./helpers/game.cjs');
for(const options of [{},{elementTrial:true},{elementTrial:true,balanceTrial:true},
  {elementCampaign:true},{elementCampaign:true,developerMode:true}]){
  const isolated=!!(options.elementTrial||options.developerMode);
  const hasElements=options.elementTrial||options.elementCampaign;
  const {box,t,saga}=setupCampaign({campaign20:true,developerMode:false,...options});
  t.startGame(1);
  if(t.state==='story')saga.continueStory();
  assert.equal(t.state,'playing');
  assert.equal(t.game.developerRun,isolated);
  for(const kind of ['frost','lightning','poison']){
    t.selectTower(kind);
    assert.equal(t.game.selectedTower,hasElements?kind:'bow');
  }
  const before=new Map(box.localStorage.data);
  t.game.wave=20;
  t.spawnEnemy('boss');
  const boss=t.game.enemies.at(-1);
  t.hurtEnemy(boss,1e7,{fixedDamage:true});
  t.hurtEnemy(boss,1e7,{fixedDamage:true});
  assert.equal(t.game.inventory.length,isolated?0:1);
  t.completeLevel();
  assert.equal(t.state,'levelcomplete');
  if(isolated)assert.deepEqual(box.localStorage.data,before);
  else{
    assert.equal(JSON.parse(box.localStorage.getItem('denkmal-progress-v2')).data.level2,true);
    assert.equal(JSON.parse(box.localStorage.getItem('denkmal-loot-v1')).profile.level2,true);
    assert.equal(box.localStorage.getItem('td2.restoration.level1'),'1');
  }
  if(options.developerMode)continue;
  t.startGame(2);
  assert.equal(t.game.level,isolated?1:2);
  if(options.elementCampaign){
    t.startGame(1,'endless');
    assert.equal(t.game.mode,'endless');
    for(const kind of campaignTowers.kinds){
      t.selectTower(kind);
      assert.equal(t.game.selectedTower,'bow');
    }
    t.startGame(1);
    t.selectTower('frost');
    assert.equal(t.game.selectedTower,'frost');
  }
}
console.log('Kampagnenabschluss und Freischaltung mit und ohne Elementtest geprüft');
