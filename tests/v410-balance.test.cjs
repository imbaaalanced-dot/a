const test=require('node:test');
const assert=require('node:assert/strict');
const load=()=>import('../tools/audit-v410-balance.mjs');
test('legacy introduction retains its opening and loot bounds',async()=>{
 const {campaignOpening}=await load();const c=campaignOpening(1);
 assert.equal(c.startEssence,90);assert.equal(c.towerCosts.bow,25);
 assert.equal(c.openings.twoBow.remaining,40);assert.equal(c.openings.twoCannon.remaining,20);
 assert.equal(c.waves.length,5);assert.equal(c.waves[0].count,9);
 assert.equal(c.waves[0].bounty,18);assert.equal(c.waves[0].lootUpperBound,36);
 assert.equal(c.waves[4].types.boss||0,0,'regular fifth wave has no boss in 20-wave campaign');
 assert.ok(c.waves.every(w=>w.lootUpperBound>=0));
});
test('campaign opens in Westhofen using its own budget and first five waves',async()=>{
 const {campaignOpening}=await load();const c=campaignOpening();
 assert.equal(c.level,7);assert.equal(c.startEssence,340);
 assert.equal(c.openings.twoBow.remaining,290);
 assert.equal(c.waves[0].count,12); // v1.04 learning curve
 assert.equal(c.waves[0].bounty,24);
 assert.equal(c.waves[0].lootUpperBound,48);
 assert.equal(c.waves[3].chapterBonusOnEntry,35);
 assert.deepEqual(c.waves.map(row=>row.wave),[1,2,3,4,5]);
});
