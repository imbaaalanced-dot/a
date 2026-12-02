'use strict';
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');

const dist = path.resolve(__dirname, '../dist');
const folder = path.join(dist, 'assets/audio');
const calls = [];
const audio = { play: (key, files, options) => calls.push({ key, files, options }) };
vm.runInNewContext(fs.readFileSync(path.join(dist, 'audio-catalog.js'), 'utf8'), { DenkmalAudio: audio });

for (const name of ['gameStart','waveLaunch','waveCleared','towerBuild','towerUpgrade','towerSell',
  'enemyDie','bossSpawn','bossLoot','heroHurt','monumentHit','lootPickup','lootItem','dodge',
  'victory','defeat','uiClick','uiToggle']) assert.equal(audio.named(name), true, name);
for (const hero of ['marcel','kim']) {
  for (const event of ['step','shot','impact','hurt','dodge','ability','burst','defeat'])
    assert.equal(audio.hero(hero,event), true, hero + ' ' + event);
}
for (const kind of ['bow','cannon','mage','rift','barracks']) {
  for (const event of kind === 'barracks' ? ['impact','recruit'] : ['shot','impact']) {
    const rates = new Set(), tones = new Set(), levels = new Set();
    for (let tier = 1; tier <= 5; tier++) {
      assert.equal(audio.tower(kind,tier,event), true);
      const {files, options} = calls.at(-1);
      assert.ok(files.length >= 2 && new Set(files).size === files.length);
      rates.add(options.rate); tones.add(options.tone); levels.add(options.level);
    }
    assert.equal(rates.size, 5, kind + ' ' + event + ' pitch');
    assert.equal(tones.size, 5, kind + ' ' + event + ' filter');
    assert.equal(levels.size, 1, kind + ' ' + event + ' gain');
  }
}
for (const enemy of [{type:'wraith'},{type:'runner'},{type:'stoneguard'},{type:'archer'},{type:'sapper'},{flying:true}]) {
  for (const event of ['attack','hit','death']) assert.equal(audio.enemy(enemy,event), true);
}
for (const type of ['boss','uprooted']) {
  for (const event of ['attack','hit','spawn','warning','phase','death']) {
    assert.equal(audio.enemy({type},event), true);
    if (event === 'warning') assert.equal(calls.at(-1).options.priority, 3);
  }
}
const expected = new Set(calls.flatMap(call => call.files));
for (let level = 1; level <= 8; level++) expected.add(audio.ambience(level));
for (const name of ['menu','watch','battle','boss','victory','defeat']) expected.add('music/'+name+'.mp3');
for (const name of ['chapter3','ultimate']) expected.add('heroes/voice/'+name+'.mp3');
const shipped = new Set(fs.readdirSync(folder,{recursive:true,withFileTypes:true})
  .filter(entry => entry.isFile())
  .map(entry => path.relative(folder,path.join(entry.parentPath,entry.name)).split(path.sep).join('/')));
assert.deepEqual(shipped,expected,'every profile is served by one local file and every shipped file has an owner');
console.log(`Audio catalogue · ${shipped.size} tracks, 18 named events, 25 distinct tower profiles and 8 map assignments`);
